// The Gardens
(() => {
// Big Party: the guest list doubles. What happens to the work?
{
  const { ODD } = globalThis;
  const range = (n) => [...Array(n).keys()], sum = (a) => a.reduce((x, y) => x + y, 0), big = (n) => n.toLocaleString('en-US'), many = (n, one) => `${big(n)} ${one}${n === 1 ? '' : 's'}`;
  const pairs = (n) => (n * (n - 1)) / 2, HUES = ['sky', 'peach', 'sage', 'lilac', 'rose'];
  const span = (min) => { // minutes in the largest unit that reads well
    const day = min / 1440, year = day / 365; if (min < 120) return `${big(Math.round(min))} min`; if (day < 2) return `${Math.round(min / 6) / 10} hours`; if (year < 2) return `${big(Math.round(day))} days`;
    return year < 1e4 ? `${big(Math.round(year))} years` : year < 1e6 ? 'thousands of years' : year < 1e9 ? 'millions of years' : year < 1e12 ? 'billions of years' : 'trillions of years';
  };
  const coins = (got, par, near) => (got <= par + 1e-9 ? 3 : got <= par * near + 1 ? 2 : 1);

  // ---- 1. one helper for each party ----------------------------------------------------------------
  const time = (h, n) => h.a * { n, nl: n * Math.log2(n), n2: n * n, '2n': 2 ** n }[h.k];
  const helpers = {
    init: (l) => ({ at: l.sizes.map(() => null) }),
    act(l, s, { who, row }) { if (!l.helpers[who] || s.at[row] !== null || s.at.includes(who)) return s; return { at: s.at.map((v, i) => (i === row ? who : v)) }; },
    total: (l, s) => sum(s.at.map((h, i) => (h === null ? 0 : time(l.helpers[h], l.sizes[i])))),
    best(l, s) { // tries every way to place the helpers that are left
      let best = { t: Infinity }; const go = (row, at, t) => { if (t >= best.t) return; if (row === at.length) { best = { t, at }; return; } if (at[row] !== null) { go(row + 1, at, t); return; } l.helpers.forEach((h, who) => { if (!at.includes(who)) go(row + 1, at.map((v, i) => (i === row ? who : v)), t + time(h, l.sizes[row])); }); };
      go(0, s.at, helpers.total(l, s)); return best;
    },
    status(l, s) { const over = !s.at.includes(null); return { over, won: over, tips: coins(helpers.best(l, s).t, l.par, 1.35), text: `${span(helpers.total(l, s))}, best is ${span(l.par)}` }; },
    solve(l, s) { const { at } = helpers.best(l, s); return range(at.length).reverse().filter((row) => s.at[row] === null).map((row) => ({ who: at[row], row })); },
    // Whoever was quickest with eight guests gets the biggest party.
    naive(l) { const order = range(l.helpers.length).sort((a, b) => time(l.helpers[a], 8) - time(l.helpers[b], 8)); return range(l.sizes.length).reverse().map((row, i) => ({ who: order[i], row })); },
    make(rng, step) {
      const kinds = [['n', 'n2'], ['n', 'n2', '2n'], ['n', 'nl', 'n2', '2n'], ['n', 'n', 'nl', 'n2', '2n']][step], sizes = [[8, 32], [8, 16, 32], [4, 8, 16, 32], [8, 16, 32, 64]][step], rate = { n: [3, 4, 5, 6, 7, 8], nl: [1, 2], n2: [0.5, 1], '2n': [0.25, 0.5, 1] };
      for (;;) {
        const l = { sizes, helpers: rng.shuffle(kinds.map((k) => ({ k, a: rng.pick(rate[k]) }))), faces: rng.sample(range(12), kinds.length) }, lines = l.helpers.filter((h) => h.k === 'n').map((h) => h.a);
        if (lines.length > 1 && lines[0] === lines[1]) continue;
        l.par = helpers.best(l, helpers.init(l)).t; const t = helpers.total(l, { at: helpers.naive(l).sort((a, b) => a.row - b.row).map((m) => m.who) });
        if (step ? coins(t, l.par, 1.35) < 3 : t > l.par || l.helpers[0].k) return l;
      }
    },
  };

  // ---- 2. screens round the horseshoe table ------------------------------------------------------------
  const screens = {
    init: () => ({ cuts: [], done: false }),
    groups: (l, cuts) => { const at = [0, ...cuts.map((c) => c + 1), l.n]; return at.slice(1).map((b, i) => [at[i], b]); },
    cost: (l, cuts) => { const g = screens.groups(l, cuts); return sum(g.map(([a, b]) => pairs(b - a))) + (l.lead ? pairs(g.length) : 0); },
    act(l, s, a) {
      if (a === 'go') return l.lead && !s.done ? { ...s, done: true } : s;
      if (typeof a !== 'number' || !(a >= 0 && a < l.n - 1) || s.done || s.cuts.includes(a) || l.held.includes(a) || (!l.lead && s.cuts.length >= l.screens)) return s;
      return { ...s, cuts: [...s.cuts, a].sort((x, y) => x - y) };
    },
    // Cheapest set of screens that keeps the ones already up: best[p][g] seats the first p guests in g groups.
    best(l, cuts) {
      const best = range(l.n + 1).map(() => []); best[0][0] = { c: 0, at: [] };
      for (let p = 1; p <= l.n; p++) if (p === l.n || !l.held.includes(p - 1)) for (let q = 0; q < p; q++) if (!cuts.some((c) => c + 1 > q && c + 1 < p)) best[q].forEach((b, g) => { const c = b.c + pairs(p - q); if (c < (best[p][g + 1]?.c ?? Infinity)) best[p][g + 1] = { c, at: p < l.n ? [...b.at, p - 1] : b.at }; });
      let top = { c: Infinity }; best[l.n].forEach((b, g) => { const c = b.c + (l.lead ? pairs(g) : 0); if ((l.lead || g === l.screens + 1) && c < top.c) top = { c, at: b.at }; }); return top;
    },
    status(l, s) { const over = l.lead ? s.done : s.cuts.length === l.screens, now = screens.cost(l, s.cuts); return { over, won: over, tips: coins(over ? now : screens.best(l, s.cuts).c, l.par, 1.2), text: `${many(now, 'clink')}, best is ${l.par}` }; },
    solve(l, s) { return s.done ? [] : [...screens.best(l, s.cuts).at.filter((c) => !s.cuts.includes(c)), ...(l.lead ? ['go'] : [])]; },
    // Split the biggest group down the middle, again and again.
    naive(l) {
      const moves = []; let s = screens.init();
      for (let k = 0; k < (l.lead ? 2 : l.screens); k++) {
        const [a, b] = screens.groups(l, s.cuts).sort((x, y) => y[1] - y[0] - (x[1] - x[0]))[0], mid = (a + b) / 2 - 1, c = range(b - a - 1).map((i) => a + i).filter((i) => !l.held.includes(i)).sort((x, y) => Math.abs(x - mid) - Math.abs(y - mid))[0];
        moves.push(c); s = screens.act(l, s, c);
      }
      return l.lead ? [...moves, 'go'] : moves;
    },
    make(rng, step) {
      for (;;) {
        const l = { n: [6, rng.pick([9, 12]), rng.int(12, 14), rng.int(12, 14)][step], screens: [1, 2, 3, 0][step], lead: step === 3, held: [], face: rng.int(0, 90) };
        if (step > 1) { const at = rng.sample(range(l.n - 1), step === 2 ? 4 : 2).sort((a, b) => a - b); if (at.some((g, i) => i && g - at[i - 1] < 2)) continue; l.held = at; }
        l.par = screens.best(l, []).c; let s = screens.init(); for (const a of screens.naive(l)) s = screens.act(l, s, a);
        if (!step || screens.status(l, s).tips < 3) return l;
      }
    },
  };

  // ---- 3. plain way or clever way -------------------------------------------------------------------------
  const washing = {
    init: () => ({ by: [] }),
    started: (l, by, i, w) => by.some((v, j) => j < i && v === w && l.eve[j] === l.eve[i]), // a start lasts for the evening
    each: (l, by) => by.map((w, i) => (washing.started(l, by, i, w) ? 0 : l.ways[w].set) + l.ways[w].each * l.jobs[i]), total: (l, s) => sum(washing.each(l, s.by)),
    act: (l, s, w) => (typeof w === 'number' && l.ways[w] && s.by.length < l.jobs.length ? { by: [...s.by, w] } : s),
    best(l, by) {
      let best = { t: Infinity }; const go = (now, t) => { const i = now.length; if (t >= best.t) return; if (i === l.jobs.length) { best = { t, by: now.slice(by.length) }; return; } l.ways.forEach((w, k) => go([...now, k], t + (washing.started(l, now, i, k) ? 0 : w.set) + w.each * l.jobs[i])); };
      go(by, washing.total(l, { by })); return best;
    },
    status(l, s) { const over = s.by.length === l.jobs.length; return { over, won: over, tips: coins(washing.best(l, s.by).t, l.par, 1.1), text: `${washing.total(l, s)} min, best is ${l.par} min` }; },
    solve: (l, s) => washing.best(l, s.by).by,
    // What suits the first party is used for every party.
    naive(l) { const w = range(l.ways.length).sort((a, b) => l.ways[a].set + l.ways[a].each * l.jobs[0] - l.ways[b].set - l.ways[b].each * l.jobs[0])[0]; return l.jobs.map(() => w); },
    step(l) { const by = []; while (by.length < l.jobs.length) by.push(range(l.ways.length).sort((a, b) => sum(washing.each(l, [...by, a])) - sum(washing.each(l, [...by, b])))[0]); return by; },
    make(rng, step) {
      for (;;) {
        const hand = { set: 0, each: rng.int(3, 5) }, tub = { set: rng.int(6, 14), each: 2 }, machine = { set: rng.int(20, 36), each: 1 };
        const eve = [[0, 1, 2], [0, 1, 2, 3, 4], [0, 0, 1, 2, 2], [0, 0, 1, 1, 2, 2]][step], l = { ways: step % 2 ? [hand, tub, machine] : [hand, machine], warm: step > 1, eve, jobs: rng.sample(range(24).slice(1), [3, 5, 5, 6][step]) }, best = washing.best(l, []); l.par = best.t;
        const tie = l.jobs.some((n) => new Set(l.ways.map((w) => w.set + w.each * n)).size < l.ways.length), got = (by) => coins(sum(washing.each(l, by)), l.par, 1.1);
        if (tie || new Set(best.by).size < l.ways.length || (step === 0 && l.jobs[0] > l.jobs[2]) || (step && got(washing.naive(l)) === 3) || (step > 1 && got(washing.step(l)) === 3)) continue;
        return l;
      }
    },
  };

  // ---- 4. a bigger shelf ---------------------------------------------------------------------------------------
  const shelves = {
    init: (l) => ({ cap: l.start, carried: 0, old: 0 }),
    act: (l, s, size) => (l.sizes.includes(size) && size > s.cap && size <= 2 * s.cap && s.cap < l.n ? { cap: size, carried: s.carried + s.cap, old: s.cap } : s),
    best(l, cap) { if (cap >= l.n) return { c: 0, by: [] }; let best = { c: Infinity, by: [] }; for (const z of l.sizes) if (z > cap && z <= 2 * cap) { const b = shelves.best(l, z); if (cap + b.c < best.c) best = { c: cap + b.c, by: [z, ...b.by] }; } return best; },
    status(l, s) { const over = s.cap >= l.n; return { over, won: over, tips: coins(s.carried + shelves.best(l, s.cap).c, l.par, 1.2), text: `${s.carried} carried, best is ${l.par}` }; },
    solve: (l, s) => shelves.best(l, s.cap).by,
    walk(l, pick) { const by = []; let cap = l.start; while (cap < l.n) { cap = pick(l.sizes.filter((z) => z > cap && z <= 2 * cap)); by.push(cap); if (cap === undefined) return null; } return by; },
    naive: (l) => shelves.walk(l, (list) => list[0]), // the next size up, every time
    make(rng, step) {
      if (step === 0) { const n = rng.int(7, 8), l = { start: 2, n, sizes: [3, 4, 5, 6, 7, 8] }; l.par = shelves.best(l, 2).c; return l; }
      for (;;) {
        const n = [0, rng.int(14, 18), rng.int(20, 24), rng.int(27, 31)][step], start = rng.int(3, 4), l = { start, n, sizes: rng.sample(range(Math.min(32, n + 5)).slice(start + 1), 8).sort((a, b) => a - b) }, all = [l.start, ...l.sizes];
        if (all.some((z, i) => i && z > 2 * all[i - 1]) || l.sizes[7] < n || l.sizes[4] > n) continue;
        l.par = shelves.best(l, start).c; const cost = (by) => coins(start + sum(by.slice(0, -1)), l.par, 1.2), large = shelves.walk(l, (list) => list[list.length - 1]);
        if (cost(shelves.naive(l)) === 3 || (step > 1 && (!large || cost(large) === 3)) || (step === 3 && shelves.best(l, start).by.length < 3)) continue;
        return l;
      }
    },
  };

  // ---- 5. drinks tables along the path ---------------------------------------------------------------------------
  const tables = {
    init: () => ({ at: [] }),
    near: (at, sq) => Math.min(sq, ...at.map((t) => Math.abs(t - sq))), total: (l, at) => sum(l.crowd.map((c) => c.k * tables.near(at, c.at))),
    act: (l, s, sq) => (typeof sq === 'number' && sq > 0 && sq < l.len && !s.at.includes(sq) && s.at.length < l.tables ? { at: [...s.at, sq] } : s),
    // Some best answer always has every table where a guest stands, so only those squares are tried.
    best(l, at) { let best = { t: Infinity }; const go = (from, now) => { if (now.length === l.tables) { const t = tables.total(l, now); if (t < best.t) best = { t, at: now.slice(at.length) }; return; } for (let i = from; i < l.crowd.length; i++) go(i + 1, [...now, l.crowd[i].at]); }; go(0, at); return best; },
    status(l, s) { const over = s.at.length === l.tables, now = tables.total(l, s.at); return { over, won: over, tips: coins(over ? now : tables.best(l, s.at).t, l.par, 1.15), text: `${many(now, 'step')}, best is ${l.par}` }; },
    solve: (l, s) => (s.at.length === l.tables ? [] : tables.best(l, s.at).at.filter((sq) => !s.at.includes(sq))),
    naive: (l) => l.crowd.slice().sort((a, b) => b.k - a.k || b.at - a.at).slice(0, l.tables).map((c) => c.at), // beside the biggest crowds
    step(l) { const at = []; while (at.length < l.tables) at.push(range(l.len).slice(1).sort((a, b) => tables.total(l, [...at, a]) - tables.total(l, [...at, b]))[0]); return at; },
    make(rng, step) {
      const len = [12, 15, 20, 25][step], crowds = [3, 5, 7, 8][step];
      for (;;) {
        const l = { len, cols: step ? 5 : 4, tables: [1, 2, 2, 3][step], crowd: rng.sample(range(len).slice(1), crowds).sort((a, b) => a - b).map((at) => ({ at, k: rng.int(1, step ? 4 : 3), who: rng.int(0, 90) })) }, best = tables.best(l, []); l.par = best.t;
        const got = (at) => coins(tables.total(l, at), l.par, 1.15); if (l.par < 4 || best.at.length < l.tables) continue;
        if ((step && got(tables.naive(l)) === 3) || (step > 1 && got(tables.step(l)) === 3) || (!step && l.crowd[2].at < 8)) continue;
        return l;
      }
    },
  };

  const PARTS = [helpers, screens, washing, shelves, tables];

  // ==== drawing =====================================================================================================
  const begin = (K) => {
    if (K.artNames.includes('growwasher')) return;
    K.addArt({
      growwasher: () => [K.rect(-18, -20, 36, 40, 'paper-d', 4), K.rect(-18, -20, 31, 40, 'paper', 4), K.circle(-3, 4, 12, 'soft'), K.circle(-3, 4, 9, 'sky'), K.path('M-12 5Q-7 0-3 5T6 5A9 9 0 0 1-12 5Z', 'sky-d'), K.circle(-12, -14, 2.2, 'rose-d'), K.rect(-6, -16, 14, 4, 'paper-d', 2)],
      growtub: () => [K.circle(-8, -9, 6, 'paper'), K.circle(4, -11, 8, 'paper'), K.circle(12, -7, 5, 'paper-d'), K.path('M-20-6H20L15 17H-15Z', 'sky'), K.path('M7-6H20L15 17H6Z', 'sky-d'), K.rect(-22, -8, 44, 5, 'sky-d', 2.5)],
      growscreen: () => [K.rect(-19, -17, 13, 34, 'lilac', 2), K.rect(-6, -20, 13, 34, 'lilac-d', 2), K.rect(7, -17, 13, 34, 'lilac', 2), K.circle(-12, -4, 3, 'paper'), K.circle(0.5, -7, 3, 'paper'), K.circle(13, -4, 3, 'paper')],
      growtable: () => [K.rect(-15, 2, 4, 17, 'peach-d', 1), K.rect(11, 2, 4, 17, 'peach-d', 1), K.rect(-21, -3, 42, 7, 'peach', 3), K.path('M-14-16H-4L-6-3H-12Z', 'rose'), K.path('M4-16H14L12-3H6Z', 'butter')],
    });
  };
  // The strip along the top always holds the running total.
  const strip = (K, stage, art) => { const words = K.g(); stage.append(K.rect(10, 10, 340, 44, 'well', 16), K.art(art, 36, 32, 36), words); return (t, right) => { K.clear(words); words.append(K.text(64, 32, t, { size: 18, weight: 700, anchor: 'start', w: right ? 170 : 276, lines: 1 })); if (right) words.append(K.text(338, 32, right, { size: 17, anchor: 'end', w: 130, lines: 1 })); }; };
  const crowdOf = (K, n, x, y, w, h) => { let cols = 1, d = 0; for (let c = 1; c <= n; c++) { const e = Math.min(w / c, h / Math.ceil(n / c), 15); if (e > d + 0.01) { d = e; cols = c; } } const rows = Math.ceil(n / cols), g = K.el('g', {}); for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), k = Math.min(cols, n - r * cols), px = x + ((i % cols) - (k - 1) / 2) * d, py = y + (r - (rows - 1) / 2) * d; g.append(K.path(`M${px - d * 0.42} ${py + d * 0.48}a${d * 0.42} ${d * 0.4} 0 0 1 ${d * 0.84} 0Z`, 'lilac-d'), K.circle(px, py - d * 0.14, d * 0.27, 'peach-d')); } return g; };

  const drawHelpers = (K, stage, l, act) => {
    const R = l.sizes.length, H = l.helpers.length, rh = Math.min(100, 226 / R), y0 = 60 + (226 - rh * R) / 2, ry = (r) => y0 + rh * (r + 0.5), say = strip(K, stage, 'clock'), rows = K.g(), cards = K.g(); stage.append(rows, cards);
    const cols = H === 4 || H === 2 ? 2 : 3, lines = Math.ceil(H / cols), cw = 344 / cols - 6, ch = lines === 1 ? 128 : 62, cx = (i) => { const r = Math.floor(i / cols), k = Math.min(cols, H - r * cols); return 180 + ((i % cols) - (k - 1) / 2) * (344 / cols); }, cy = (i) => (lines === 1 ? 382 : 348 + Math.floor(i / cols) * 68);
    let pick = null, now = null; stage.append(K.text(180, 302, 'Minutes for 2, 4 and 8 guests', { size: 15, fill: 'soft' }));
    const paint = (s) => {
      now = s; K.clear(rows); K.clear(cards); if (pick !== null && s.at.includes(pick)) pick = null;
      l.sizes.forEach((n, r) => {
        const g = K.g(0, ry(r)), h = rh - 6, who = s.at[r], free = pick !== null && who === null; rows.append(K.tap(g, () => (pick === null || who !== null ? K.sfx('no') : act({ who: pick, row: r })), `Party of ${n}`));
        g.append(K.rect(10, -h / 2, 340, h, 'well', 14, free ? { stroke: 'ink', 'stroke-width': 3 } : {}), K.text(32, 0, n, { size: 21, weight: 700 }), crowdOf(K, n, 98, 0, 88, h - 10));
        const sq = Math.min(54, h - 6); if (who === null) g.append(K.rect(176 - sq / 2, -sq / 2, sq, sq, 'stage', 11, { stroke: 'line', 'stroke-width': 2.5, 'stroke-dasharray': '5 6' })); else {
          const t = time(l.helpers[who], n), late = t > 240; g.append(K.rect(176 - sq / 2, -sq / 2, sq, sq, HUES[who], 11), K.person(l.faces[who], 176, 0, sq - 8));
          g.append(K.text(212, -9, span(t), { size: 17, anchor: 'start', fill: late ? 'bad' : 'ink', w: 132, lines: 1 }), K.rect(212, 7, 128, 11, 'paper-d', 5), K.rect(212, 7, Math.max(6, Math.min(128, (t / 240) * 128)), 11, late ? 'bad' : `${HUES[who]}-d`, 5));
        }
      });
      l.helpers.forEach((h, i) => {
        const used = s.at.includes(i), g = K.g(cx(i), cy(i)), f = K.el('g', { class: 'face' }), one = lines === 1, narrow = cols === 3; g.append(f); cards.append(K.tap(g, () => { if (used) { K.sfx('no'); return; } pick = i; K.sfx('tap'); paint(now); }, `Helper ${i + 1}`));
        f.append(K.rect(-cw / 2, -ch / 2 + 4, cw, ch, `${HUES[i]}-d`, 13), K.rect(-cw / 2, -ch / 2, cw, ch, HUES[i], 13, pick === i ? { stroke: 'ink', 'stroke-width': 3.5 } : {}), one && narrow ? K.person(l.faces[i], 0, -40, 40) : K.person(l.faces[i], -cw / 2 + (narrow ? 16 : 28), 0, narrow ? 27 : 46));
        const left = one && narrow ? -cw / 2 + 8 : -cw / 2 + (narrow ? 30 : 54), bw = (cw / 2 - 5 - left) / 3, base = ch / 2 - 18, room = one ? (narrow ? 34 : 74) : 20;
        [2, 4, 8].forEach((n, k) => { const t = time(h, n), x = left + bw * (k + 0.5), bh = Math.max(2.5, Math.min(1, t / 64) * room); f.append(K.rect(x - bw * 0.3, base - bh, bw * 0.6, bh, 'on', 3), K.text(x, base - bh - 8, big(t), { size: 14, weight: 700, fill: 'on' }), K.text(x, ch / 2 - 9, n, { size: 13, weight: 500, fill: 'on' })); });
        g.style.opacity = used ? 0.28 : 1;
      });
      say(`Total ${span(helpers.total(l, s))}`);
    };
    return {
      async draw(s, prev, a) {
        if (!prev) { pick = null; return paint(s); }
        const fly = K.g(cx(a.who), cy(a.who), K.person(l.faces[a.who], 0, 0, 46)); stage.append(fly); K.sfx('whoosh'); await fly.move(176, ry(a.row), 260); fly.remove(); paint(s);
        const late = time(l.helpers[a.who], l.sizes[a.row]) > 240; K.sfx(late ? 'no' : 'place'); await (late ? rows.children[a.row].shake(280) : K.wait(120)); return undefined;
      },
      where: (s, a) => [{ tap: [cx(a.who), cy(a.who)] }, { tap: [100, ry(a.row)] }],
    };
  };

  const drawScreens = (K, stage, l, act) => {
    const say = strip(K, stage, 'cup'), lines = K.g(), walls = K.g(), folk = K.g(), low = K.g(); stage.append(lines, walls, folk, low);
    const C = [180, 226], R = 128, turn = 300 / (l.n - 1), at = (i, r) => { const a = ((-150 + turn * i) * Math.PI) / 180; return [C[0] + r * Math.sin(a), C[1] - r * Math.cos(a)]; }, size = Math.min(52, R * turn * 0.01745 * 0.76);
    const paint = (s) => {
      [lines, walls, folk, low].forEach(K.clear); const groups = screens.groups(l, s.cuts), lead = groups.map(([a, b]) => Math.floor((a + b - 1) / 2));
      groups.forEach(([a, b], g) => { for (let i = a; i < b; i++) for (let j = i + 1; j < b; j++) lines.append(K.line(...at(i, R - 6), ...at(j, R - 6), `${['rose', 'sky', 'sage', 'peach', 'lilac', 'butter'][g % 6]}-d`, 2)); });
      if (l.lead) lead.forEach((i, x) => lead.forEach((j, y) => { if (y > x) lines.append(K.line(...at(i, R), ...at(j, R), 'ink', 3.4, { 'stroke-dasharray': '1 7' })); }));
      l.held.forEach((g) => walls.append(K.line(...at(g, R + 6), ...at(g + 1, R + 6), 'butter-d', 11)));
      for (let g = 0; g < l.n - 1; g++) {
        if (l.held.includes(g)) continue; const up = s.cuts.includes(g), [x, y] = at(g + 0.5, R + 32);
        if (up) walls.append(K.line(...at(g + 0.5, 46), ...at(g + 0.5, R + 34), 'lilac-d', 11), K.line(...at(g + 0.5, 46), ...at(g + 0.5, R + 34), 'lilac', 5));
        else if (l.lead || s.cuts.length < l.screens) walls.append(K.tap(K.g(x, y, K.circle(0, 0, 21, 'transparent'), K.circle(0, 0, 11, 'butter'), K.path('M-5 0H5M0-5V5', 'none', { stroke: 'on', 'stroke-width': 2.6, 'stroke-linecap': 'round' })), () => act(g), `Screen after guest ${g + 1}`));
      }
      range(l.n).forEach((i) => { const [x, y] = at(i, R); folk.append(K.person(l.face + i * 5, x, y, size)); if (l.lead && lead.includes(i)) folk.append(K.art('star', ...at(i, R - size * 0.42), 21)); });
      if (l.lead) low.append(K.btn({ x: 180, y: 424, w: 160, label: 'Start', on: () => act('go') }));
      else range(l.screens).forEach((k) => { const g = K.art('growscreen', 180 + (k - (l.screens - 1) / 2) * 72, 416, 58); g.setAttribute('opacity', k < l.screens - s.cuts.length ? 1 : 0.18); low.append(g); });
      say(many(screens.cost(l, s.cuts), 'clink'), many(groups.length, 'group'));
    };
    return {
      async draw(s, prev, a) {
        if (!prev) return paint(s); if (a === 'go') { K.sfx('good'); await lines.pop(300); return paint(s); }
        const d = screens.cost(l, s.cuts) - screens.cost(l, prev.cuts); K.sfx('place'); await lines.fade(0.15, 150); paint(s); lines.fade(1, 200); await K.float(stage, 180, 236, d > 0 ? `+${d}` : `−${-d}`, d > 0 ? 'bad' : 'ink'); return undefined;
      },
      where: (s, a) => [{ tap: a === 'go' ? [180, 424] : at(a + 0.5, R + 32) }],
    };
  };

  const drawWashing = (K, stage, l, act) => {
    const R = l.jobs.length, W = l.ways.length, E = l.eve[R - 1], gap = l.warm ? 12 : 0, rh = Math.min(68, (242 - gap * E) / R), y0 = 60 + (242 - rh * R - gap * E) / 2, ry = (r) => y0 + rh * (r + 0.5) + gap * l.eve[r], say = strip(K, stage, 'clock'), nights = K.g(), rows = K.g(), cards = K.g(); stage.append(nights, rows, cards);
    if (l.warm) range(E + 1).forEach((e) => { const inn = range(R).filter((r) => l.eve[r] === e), a = ry(inn[0]) - rh / 2 - 1, b = ry(inn[inn.length - 1]) + rh / 2 + 1; nights.append(K.rect(8, a, 344, b - a, 'well', 13)); });
    const cw = 344 / W - 6, cx = (i) => 180 + (i - (W - 1) / 2) * (344 / W), CY = 380, top = Math.max(...l.jobs.flatMap((n) => l.ways.map((w) => w.set + w.each * n))), px = 114 / top, arts = W === 3 ? ['tapwater', 'growtub', 'growwasher'] : ['tapwater', 'growwasher'], hues = W === 3 ? ['peach', 'sage', 'lilac'] : ['peach', 'lilac'];
    const paint = (s) => {
      K.clear(rows); K.clear(cards); const mins = washing.each(l, s.by), turn = s.by.length;
      l.jobs.forEach((n, r) => {
        const g = K.g(0, ry(r)), h = rh - 5, w = s.by[r], next = r === s.by.length; rows.append(g);
        g.append(K.rect(11, -h / 2, 338, h, l.warm ? 'transparent' : 'well', 12, next ? { stroke: 'ink', 'stroke-width': 3 } : {}), K.text(31, 0, n, { size: 20, weight: 700 }), crowdOf(K, n, 88, 0, 76, h - 8));
        const sq = Math.min(46, h - 5); if (w === undefined) { g.append(K.rect(152 - sq / 2, -sq / 2, sq, sq, 'stage', 9, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 5' })); return; }
        const work = l.ways[w].each * n * px, set = (mins[r] - l.ways[w].each * n) * px, bh = Math.min(20, h * 0.5); g.append(K.rect(152 - sq / 2, -sq / 2, sq, sq, hues[w], 9), K.art(arts[w], 152, 0, sq - 5));
        if (set) g.append(K.rect(180, -bh / 2, set, bh, 'soft', 3)); g.append(K.rect(180 + set, -bh / 2, work, bh, `${hues[w]}-d`, 3), K.text(186 + set + work, 0, `${mins[r]} min`, { size: 15, anchor: 'start' }));
      });
      l.ways.forEach((w, i) => {
        const g = K.g(cx(i), CY), f = K.el('g', { class: 'face' }), warm = turn < R && w.set > 0 && washing.started(l, s.by, turn, i); g.append(f); cards.append(K.tap(g, () => act(i), `Way ${i + 1}: ${w.set} minutes to start, ${w.each} a guest`));
        f.append(K.rect(-cw / 2, -61, cw, 130, `${hues[i]}-d`, 15), K.rect(-cw / 2, -65, cw, 130, hues[i], 15), K.art(arts[i], 0, -37, 46));
        const len = (w.set + w.each) * px + 3; let x = -len / 2; if (w.set) f.append(K.rect(x, -7, w.set * px, 16, warm ? 'none' : 'soft', 3, warm ? { stroke: 'soft', 'stroke-width': 1.6, 'stroke-dasharray': '3 3' } : {})); x += w.set * px + (w.set ? 3 : 1.5); f.append(K.rect(x, -7, w.each * px, 16, `${hues[i]}-d`, 2));
        f.append(K.text(0, 25, warm ? 'still warm' : w.set ? `start ${w.set} min` : 'no start', { size: 16, fill: 'on', w: cw - 8, lines: 1 }), K.text(0, 46, `${w.each} min a guest`, { size: 16, weight: 500, fill: 'on', w: cw - 8, lines: 1 }));
      });
      say(`${washing.total(l, s)} min so far`);
    };
    return {
      async draw(s, prev, w) { if (!prev) return paint(s); const r = prev.by.length, fly = K.g(cx(w), CY - 37, K.art(arts[w], 0, 0, 44)); stage.append(fly); K.sfx('place'); await fly.move(152, ry(r), 260); fly.remove(); paint(s); await rows.children[r].pop(180); return undefined; },
      where: (s, w) => [{ tap: [cx(w), CY] }],
    };
  };

  const drawShelves = (K, stage, l, act) => {
    const say = strip(K, stage, 'van'), room = K.g(), shop = K.g(); stage.append(room, shop); stage.append(K.text(180, 318, 'Places on each shelf. You can at most double.', { size: 15, fill: 'soft' }));
    const grid = (n, w, h, most) => { let best = [1, 0]; for (let c = 1; c <= n; c++) { const e = Math.min(w / c, h / Math.ceil(n / c), most); if (e > best[1] - 0.01) best = [c, e]; } return best; };
    const cols = l.sizes.length > 6 ? 4 : 3, sw = 344 / cols - 7, sx = (i) => 180 + ((i % cols) - (cols - 1) / 2) * (344 / cols), sy = (i) => 356 + Math.floor(i / cols) * 63;
    const cupboard = (cap, full) => {
      const [c, e] = grid(cap, 320, 220, 104), rows = Math.ceil(cap / c), w = c * e, h = rows * e, g = K.g(180, 179), boxes = []; g.append(K.rect(-w / 2 - 8, -h / 2 - 6, w + 16, h + 16, 'lilac-d', 12), K.rect(-w / 2 - 8, -h / 2 - 9, w + 16, h + 16, 'lilac', 12));
      for (let i = 0; i < cap; i++) { const x = -w / 2 + e * ((i % c) + 0.5), y = -h / 2 + e * (Math.floor(i / c) + 0.5); g.append(K.rect(x - e / 2 + 1.5, y - e / 2 + 1.5, e - 3, e - 3, 'paper', 5)); if (i < full) { const b = K.g(x, y, K.art('box', 0, 0, e * 0.86)); g.append(b); boxes.push(b); } }
      g.boxes = boxes; return g;
    };
    const paint = (s, full = Math.min(l.n, s.cap)) => {
      K.clear(room); K.clear(shop); const c = cupboard(s.cap, full); room.append(c);
      l.sizes.forEach((z, i) => {
        const can = z > s.cap && z <= 2 * s.cap && s.cap < l.n, t = K.tile({ x: sx(i), y: sy(i), w: sw, h: 52, fill: can ? 'butter' : 'paper' }), [gc, e] = grid(z, sw * 0.42, 36, 11), rows = Math.ceil(z / gc), f = t.firstChild;
        for (let k = 0; k < z; k++) f.append(K.rect(-sw * 0.2 + ((k % gc) - gc / 2) * e + 0.7, (Math.floor(k / gc) - rows / 2) * e + 0.7, e - 1.4, e - 1.4, can ? 'butter-d' : 'paper-d', 1.5));
        f.append(K.text(sw * 0.26, 0, z, { size: 21, weight: 700, fill: 'on' })); t.style.opacity = can ? 1 : 0.4; shop.append(K.tap(t, () => act(z), `Shelf with ${z} places`));
      });
      const left = l.n - full; say(left ? `${left} still to come` : 'All in', `carried ${s.carried}`); return c;
    };
    return {
      async draw(s, prev) {
        if (!prev) { paint(s); return undefined; } K.sfx('whoosh'); await room.move(-60, 0, 130); room.at(0, 0); const c = paint(s, prev.cap); K.float(stage, 180, 120, `+${prev.cap} carried`, 'bad');
        c.boxes.forEach((b, i) => { const { x0, y0 } = b; b.at(x0 - 40, y0 - 30); b.move(x0, y0, 180 + (i % 6) * 25); }); await K.wait(330); const full = paint(s).boxes.slice(prev.cap); K.sfx('place'); await Promise.all(full.map((b) => b.enter(170))); return undefined;
      },
      where: (s, z) => { const i = l.sizes.indexOf(z); return [{ tap: [sx(i), sy(i)] }]; },
    };
  };

  const drawTables = (K, stage, l, act) => {
    const say = strip(K, stage, 'shoe'), path = K.g(), cells = K.g(), C = l.cols, R = Math.ceil(l.len / C), cw = 344 / C, ch = Math.min(118, 392 / R), y0 = 60 + (392 - ch * R) / 2; stage.append(path, cells);
    const spot = (i) => { const r = Math.floor(i / C), c = i % C; return [8 + cw * ((r % 2 ? C - 1 - c : c) + 0.5), y0 + ch * (r + 0.5)]; }, w = cw - 9, h = Math.min(ch - 10, cw + 14);
    path.append(K.path(range(l.len).map((i) => `${i ? 'L' : 'M'}${spot(i).join(' ')}`).join(''), 'none', { stroke: 'line', 'stroke-width': 18, 'stroke-linejoin': 'round' }));
    const squares = range(l.len).map((i) => { const g = K.g(...spot(i)); cells.append(i ? K.tap(g, () => act(i), `Square ${i}`) : g); return g; });
    const paint = (s) => {
      squares.forEach((g, i) => {
        K.clear(g); const stops = [0, ...s.at], d = tables.near(s.at, i), from = stops.findIndex((t) => Math.abs(t - i) === d), hue = ['lilac', 'sky', 'sage', 'peach'][from], here = stops.includes(i), c = l.crowd.find((x) => x.at === i);
        g.append(K.rect(-w / 2, -h / 2 + 4, w, h, `${hue}-d`, 12), K.rect(-w / 2, -h / 2, w, h, hue, 12, here ? { stroke: 'ink', 'stroke-width': 3 } : {}));
        if (here) g.append(i ? K.art('growtable', 0, c ? -h * 0.24 : 0, c ? h * 0.44 : 44) : K.art('house', 0, 0, 46));
        if (c) { const p = Math.min(30, h * 0.42), gap = Math.min(p * 0.62, (w - 10 - p) / Math.max(1, c.k - 1)), wide = (c.k - 1) * gap + p + 3; g.append(K.rect(-wide / 2, (here ? h * 0.2 : -h * 0.15) - p * 0.5 - 1, wide, p + 1, 'paper', 8)); for (let k = 0; k < c.k; k++) g.append(K.person(c.who + k * 7, (k - (c.k - 1) / 2) * gap, here ? h * 0.2 : -h * 0.15, p)); if (!here) g.append(K.text(0, h * 0.29, many(d, 'step'), { size: 14, fill: 'on', w: w - 4, lines: 1 })); } else if (!here) g.append(K.circle(0, 0, 4.5, `${hue}-d`));
      });
      const left = l.tables - s.at.length; say(many(tables.total(l, s.at), 'step'), left ? `${many(left, 'table')} left` : 'all set');
    };
    return { async draw(s, prev, i) { paint(s); if (!prev) return undefined; K.sfx('place'); await squares[i].pop(260); return undefined; }, where: (s, i) => [{ tap: spot(i) }] };
  };

  const VIEWS = [drawHelpers, drawScreens, drawWashing, drawShelves, drawTables];
  ODD.job({
    id: 'growth',
    facets: [
      { nudge: 'Look at how fast the times climb, not at how small they start.', aha: (l) => { const n = l.sizes[l.sizes.length - 1], t = l.helpers.map((h) => time(h, n)); return `For ${n} guests one helper needs ${span(Math.min(...t))}, another ${span(Math.max(...t))}.`; },
        term: 'Growth rates, or big O', idea: 'What matters at scale is how work grows when the input doubles. Linear work doubles, n log n slightly more than doubles, n² takes four times as long, 2ⁿ squares itself. Between these, constants matter only at small sizes.',
        formula: 'n < n log n < n² < 2ⁿ for large n', use: "Choosing a sort or a join, sizing a nightly job for next year's customers, and spotting the search that will never finish.",
        breaks: 'Quick in the demo, stuck in production. Time it at three sizes, each double the last. If each run takes about four times as long, look for nested passes over the same list.' },
      { nudge: (l) => (l.lead ? 'Few groups means crowded groups. Many groups means many leaders.' : 'The most crowded group makes most of the clinks.'), aha: (l, s) => { const was = pairs(l.n), now = screens.cost(l, s.cuts); return `${now < was ? `${was} clinks became ${now}` : `Still ${now} clinks`}. Half the people make about a quarter of the pairs.`; },
        term: 'Quadratic growth of pairs', idea: 'n things make n(n − 1)/2 pairs, so twice the guests means about four times the meetings. Splitting into k equal groups leaves roughly 1/k of the pairs.',
        formula: 'n(n − 1) / 2', use: 'Links between services that all talk to each other, people in one chat channel, comparing each row with every other row, and collision checks in games.',
        breaks: 'Fine in testing, then ten times the rows takes a hundred times as long. Look for a loop inside a loop over the same list, then group the items first or use a lookup.' },
      { nudge: (l) => (l.warm ? 'Look ahead. Parties on the same evening can share a start.' : 'A slow start pays off only when the party is big enough.'), aha: (l) => { const m = l.ways[l.ways.length - 1]; return l.warm ? `One ${m.set} min start lasts the evening, so small parties together can earn it back.` : `The machine needs ${m.set} min before the first plate. Only big parties earn that back.`; },
        term: 'Crossover point', idea: 'A clever method often pays a fixed cost before it starts. Below some size the plain method wins, above it the clever one does. Sharing one set-up across many jobs moves that point down.',
        formula: 'n* = set-up ÷ time saved per item', use: 'Library sorts switch to insertion sort for short runs. Threads, GPU work and database indexes also need enough rows to repay their start-up.',
        breaks: 'A benchmark on a small input picks the wrong winner. Measure at the real size, and at double that, before choosing.' },
      { nudge: 'Every move carries all the boxes you have. Make moves rare.', aha: (l, s) => `${l.n} boxes housed, ${s.carried} carried. One place more each time would carry ${sum(range(l.n).slice(l.start))}.`,
        term: 'Amortised cost', idea: 'Growing by a fixed amount copies everything again and again, about n² work in total. Growing by a factor makes moves rare, so copying averages out to a constant per item, though one insert is sometimes slow.',
        formula: 'doubling from 1: total copies < 2n', use: 'JavaScript arrays, Java ArrayList and Go slices grow by a factor when they fill up. Hash tables do the same when they resize.',
        breaks: 'Most inserts are fast, but now and then one is very slow because everything is copied. If those spikes hurt, reserve the full capacity up front when you know the size.' },
      { nudge: 'A table in the middle of a cluster serves both sides of it.', aha: (l, s) => `${tables.total(l, [])} steps became ${tables.total(l, s.at)}. A table set up once saves steps for everyone near it.`,
        term: 'Space-time trade-off', idea: 'Work done once and kept nearby saves work each time it is needed again. Extra storage buys speed, and each further copy usually buys less. Put the few you can afford where the demand is.',
        formula: 'total time = Σ uses × cost per use', use: 'Lookup tables, memoised functions, database indexes, video keyframes and content delivery networks all store extra copies or answers to skip work later.',
        breaks: 'Prepared answers go stale, and tables nobody asks for only take room. If memory climbs while speed stays flat, check the hit rate first, then what should clear old entries.' },
    ],
    goal: (l) => [() => 'Give each party its own helper. Keep the total time low.', () => (l.lead ? 'Leaders clink with each other too. Put up screens, then start.' : `Everyone in a group clinks. Use ${many(l.screens, 'screen')} to keep clinks low.`), () => (l.warm ? 'One start lasts a whole evening. Keep the washing-up short.' : 'Wash up after each party in turn. Keep it short.'), () => `House all ${l.n} boxes. Changing shelves means carrying, so carry few.`, () => 'Set out drinks tables so guests walk as little as possible.'][l.facet](),
    make: (rng, f, step) => ({ facet: f, ...PARTS[f].make(rng, step) }),
    init: (l) => PARTS[l.facet].init(l),
    act: (l, s, a) => (a === null || a === undefined || (l.facet === 0 && typeof a !== 'object') ? s : PARTS[l.facet].act(l, s, a)),
    status: (l, s) => PARTS[l.facet].status(l, s),
    solve(l, s = this.init(l)) { return this.status(l, s).tips === 3 ? PARTS[l.facet].solve(l, s) : null; },
    naive: (l) => PARTS[l.facet].naive(l),
    view(K, stage, l, act) { begin(K); return VIEWS[l.facet](K, stage, l, act); },
  });
}
})();
(() => {
// Moving Day: boxes in stacks. Shift them, part them, weigh them and copy them, always with less work than it looks.
{
  const { ODD } = globalThis;
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

  // ---- boxes on spots. at[i] is the spot of box i, smallest box first, so the first match is the top one.
  const fits = (at, a, b) => { const i = at.indexOf(a), j = at.indexOf(b); return a !== b && i >= 0 && (j < 0 || j > i); };
  const hop = (at, a, b) => { const out = at.slice(); out[at.indexOf(a)] = b; return out; };
  const hops = (at, spots) => spots.flatMap((a) => spots.filter((b) => fits(at, a, b)).map((b) => [a, b]));
  const maps = new Map();
  const far = (goal, spots) => { // moves from every arrangement to the goal; every move can be taken back, so start at the end
    const key = `${goal}/${spots}`; if (maps.has(key)) return maps.get(key);
    const found = new Map([[goal.join(''), 0]]); let layer = [goal];
    for (let d = 1; layer.length; d++) { const next = []; for (const at of layer) for (const [a, b] of hops(at, spots)) { const t = hop(at, a, b), k = t.join(''); if (!found.has(k)) { found.set(k, d); next.push(t); } } layer = next; }
    maps.set(key, found); return found;
  };
  const range = (n) => Array.from({ length: n }, (_, i) => i);

  // ---- piles that part at one height. A pile is a string of box heights, lowest first.
  const cut = (pile, h) => { let y = 0, k = 0; while (k < pile.length && y < h) y += +pile[k++]; return y === h && k > 0 && k < pile.length ? k : 0; };
  const lifts = new Map([['', 0]]);
  const need = (piles) => {
    const kinds = [...new Set(piles.filter((p) => p.length > 1))].sort(), key = kinds.join('|'); if (lifts.has(key)) return lifts.get(key);
    let best = Infinity;
    for (let h = 1; h < Math.max(...kinds.map((p) => sum([...p].map(Number)))); h++) {
      if (!kinds.some((p) => cut(p, h))) continue;
      best = Math.min(best, 1 + need(kinds.flatMap((p) => { const k = cut(p, h); return k ? [p.slice(0, k), p.slice(k)] : [p]; })));
    }
    lifts.set(key, best); return best;
  };
  const kindsOf = (l, piles) => piles.map((p) => p.map((b) => l.tall[b]).join(''));
  const height = (l, pile) => sum(pile.map((b) => l.tall[b]));
  const gaps = (l, s) => range(Math.max(1, ...s.piles.map((p) => height(l, p)))).filter((h) => kindsOf(l, s.piles).some((p) => cut(p, h)));

  // ---- two sorted stacks. In row i the left box is heavier up to lo[i], lighter from hi[i], and unknown between.
  const weigh = (lo, hi, i, j, left) => (left ? [lo.map((v, r) => (r >= i ? Math.max(v, j + 1) : v)), hi] : [lo, hi.map((v, r) => (r <= i ? Math.min(v, j) : v))]);
  const open = (lo, hi) => sum(lo.map((v, i) => Math.max(0, hi[i] - v)));
  const looks = new Map();
  const worst = (lo, hi) => { // weighings still needed when every answer is the least helpful one
    const key = `${lo}/${hi}`; if (looks.has(key)) return looks.get(key);
    let best = open(lo, hi) ? Infinity : 0;
    for (let i = 0; i < lo.length; i++) for (let j = lo[i]; j < hi[i]; j++) {
      const a = worst(...weigh(lo, hi, i, j, true)); if (a + 1 >= best) continue;
      best = Math.min(best, 1 + Math.max(a, worst(...weigh(lo, hi, i, j, false))));
    }
    looks.set(key, best); return best;
  };

  // ---- growing a pile by copies
  const offers = (l, made) => [...new Set(l.any ? [1, ...made.slice(-7)] : [1, made[made.length - 1]])];
  const reach = (l, made, d) => {
    const c = made[made.length - 1]; if (c === l.n) return true;
    if (!d || c * 2 ** d < l.n) return false;
    return offers(l, made).reverse().some((a) => c + a <= l.n && reach(l, [...made, c + a], d - 1));
  };
  const copies = (l, made) => { let d = 0; while (!reach(l, made, d)) d++; return d; };

  const spotsOf = (l) => range(l.spots);
  const left = (l, s) => {
    if (l.facet === 0 || l.facet === 2) return far(l.goal, spotsOf(l)).get(s.at.join(''));
    if (l.facet === 1) return need(kindsOf(l, s.piles));
    if (l.facet === 3) return worst(s.lo, s.hi);
    return copies(l, s.made);
  };
  const options = (l, s) => {
    if (l.facet === 0 || l.facet === 2) return hops(s.at, spotsOf(l));
    if (l.facet === 1) return gaps(l, s);
    if (l.facet === 3) return s.lo.flatMap((v, i) => range(l.cols).filter((j) => j >= v && j < s.hi[i]).map((j) => i * l.cols + j));
    return offers(l, s.made).filter((a) => s.made[s.made.length - 1] + a <= l.n);
  };
  const finish = (l, s) => { // the shortest way home from here
    const moves = [];
    for (let togo = left(l, s); togo > 0; togo = left(l, s)) { const a = options(l, s).find((o) => left(l, job.act(l, s, o)) < togo); moves.push(a); s = job.act(l, s, a); }
    return moves;
  };

  const job = {
    id: 'boxes',
    facets: [
      { nudge: 'Before the biggest box can move, all the others must share one spot.', aha: (l) => `Small ones aside, big one across, small ones back. The fewest here is ${l.par}.`,
        term: 'Tower of Hanoi', idea: 'To move n boxes, move the n − 1 above to the spare spot, move the big one, then move the n − 1 back on top. The same plan solves every smaller stack. Each extra box doubles the moves, plus one.',
        formula: 'T(n) = 2T(n − 1) + 1 = 2ⁿ − 1', use: 'Any routine that calls itself twice on a job one smaller grows this way, such as trying every subset of a list. Thirty items already means about a billion calls.',
        breaks: 'It passes tests with 10 items and hangs with 40. Look for two calls on n − 1: that is 2ⁿ time, and a faster machine will not save it.' },
      { nudge: (l) => (l.step === 3 ? 'Count the boxes on each side of a gap, not how high they reach.' : 'One lift works on every pile at once. Keep the tallest pile short.'),
        aha: (l, s) => `${l.tall.length} boxes on their own after ${many(s.used, 'lift')}. One lift parts every pile it can reach.`,
        term: 'Divide and conquer', idea: 'Split the job in the middle, then split every part again. When all the parts are worked on at once, each round halves what is left, so the number of rounds grows very slowly.',
        formula: 'rounds = ⌈log₂ n⌉', use: 'Merge sort, parallel sums and map-reduce jobs all split work this way. With enough workers, a million items need about 20 rounds.',
        breaks: 'Adding workers stops helping when one part is much bigger than the rest. Compare how long each part takes: the biggest one sets the finish time.' },
      { nudge: (l) => (l.step === 3 ? 'Keep the small boxes out of the way so the big ones can trade.' : 'Park a few small boxes on one spot and leave them there a while.'),
        aha: (l) => `Three spots would need ${l.three} moves. The fourth brings it down to ${l.par}.`,
        term: 'Frame–Stewart: space for time', idea: 'Extra room to set things down cuts the work sharply. With four spots, park a small group, move the rest using three spots, then bring the group back. Choosing the group size well is the whole trick.',
        formula: 'F(n) = min over k of 2F(k) + 2ⁿ⁻ᵏ − 1', use: 'Extra working room buys speed in the same way: saving results already worked out, sorting with a bigger buffer, or adding a lookup table so a slow search becomes a quick one.',
        breaks: 'Each extra bit of room helps less than the last, and room costs too. If a job stops getting faster with more memory, look for another limit, such as disk or network.' },
      { nudge: (l) => (l.step === 3 ? 'One stack is short. Try skipping ahead in the long one.' : 'Weigh the lightest two. Whichever wins, a whole line is settled.'),
        aha: (l, s) => (s.used < l.rows * l.cols ? `${l.rows * l.cols} pairs settled with ${s.used} weighings. The order inside each stack gave you the rest.` : 'You weighed every pair. The order inside each stack can settle many for you.'),
        term: 'Counting inversions while merging', idea: 'Two sorted halves can be joined by comparing only their front items. When the right front is smaller, it is smaller than everything still waiting on the left, so all those out-of-order pairs are counted at once.',
        formula: 'n²/4 pairs, at most n − 1 comparisons', use: 'Measuring how far two rankings disagree, such as search results before and after a change. The same step is the heart of merge sort and of the merge join in SQL engines.',
        breaks: 'Comparing every pair is quick for 1,000 items but means 500 billion checks for a million. If the count looks wrong, check that both halves are sorted by the same rule.' },
      { nudge: (l) => (l.any ? 'An earlier pile can be copied again. Which one would help twice?' : 'Work back from the end. Which pile, copied, gets you there?'),
        aha: (l, s) => `${l.n} boxes in ${many(s.used, 'step')}. One at a time would take ${l.n - 1}.`,
        term: 'Exponentiation by squaring', idea: 'The boxes are an exponent: squaring a power doubles it, and one more multiply adds one. Read the target in binary: every digit after the first is a double, and each 1 among them is also an add.',
        formula: '⌊log₂ n⌋ + (ones in binary n) − 1 steps', use: 'Raising numbers to huge powers in RSA and Diffie-Hellman, jumping far ahead in a random number generator, and finding the millionth Fibonacci number with matrices.',
        breaks: 'A power routine that hangs on big exponents is multiplying one at a time. Nor is doubling always the shortest: x¹⁵ takes 6 multiplications this way, but 5 if you reuse x³.' },
    ],
    goal: (l) => [l.step === 3 ? 'Gather them all at the house. Big never goes on small.' : 'Stack them all at the house. Big never goes on small.',
      'Get every box on its own in the fewest lifts.',
      l.step === 3 ? 'Swap the two stacks. Big never goes on small.' : 'Four spots now. Stack them at the house, never big on small.',
      'Find the heavier box in every pair. Weigh as little as you can.',
      `Make exactly ${l.n} boxes in the fewest steps.`][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f, step };
        if (f === 0) {
          l.n = [2, 3, 4, 5][step]; l.spots = 3; l.goal = Array(l.n).fill(2);
          l.start = step < 3 ? Array(l.n).fill(0) : range(l.n).map(() => rng.int(0, 2));
        }
        if (f === 1) {
          if (step < 3) {
            const sizes = [[4], [8], [8, rng.int(5, 7)]][step]; let b = 0;
            l.tall = Array(sum(sizes)).fill(1); l.piles = rng.shuffle(sizes.map((n) => range(n).map(() => b++)));
          } else {
            let b = 0; l.tall = [];
            l.piles = range(2).map(() => { const pile = [], full = rng.int(7, 9); let y = 0; while (y < full) { const t = Math.min(full - y, rng.pick([1, 1, 1, 2, 2, 3])); l.tall.push(t); pile.push(b++); y += t; } return pile; });
            if (l.piles.some((p) => p.length < 4 || p.length > 6)) continue;
          }
        }
        if (f === 2) {
          l.n = [3, 4, 5, 5][step]; l.spots = 4;
          if (step < 3) { l.start = Array(l.n).fill(0); l.goal = Array(l.n).fill(3); } else {
            l.start = range(l.n).map(() => (rng.chance(0.5) ? 0 : 3)); l.goal = l.start.map((c) => 3 - c);
            const first = l.start.filter((c) => !c).length; if (first < 2 || first > 3) continue;
          }
          l.three = far(l.goal, [0, 1, 3]).get(l.start.join(''));
        }
        if (f === 3) { [l.rows, l.cols] = [[2, 2], [3, 3], [4, 4], [7, 2]][step]; l.side = rng.int(0, 1); }
        if (f === 4) { l.n = rng.pick([[6, 7, 10], [11, 13, 14, 19, 22], [23, 27, 29, 30, 37, 43, 45, 46], [15, 23, 27, 30, 31, 39]][step]); l.any = step === 3; }
        l.par = left(l, job.init(l));
        if (f === 0 && step === 3 && (l.par < 10 || l.par > 16)) continue;
        if (f === 2 && step === 3 && (l.par < 9 || l.par > 15)) continue;
        if (step) {
          if (ODD.runLevel(job, l, job.naive(l)).status.tips === 3) continue;
          // Uneven boxes: parting at half the height must not be good enough either.
          if (f === 1 && step === 3) {
            let s = job.init(l), used = 0;
            while (s.piles.length) { const mid = Math.max(...s.piles.map((p) => height(l, p))) / 2; s = job.act(l, s, gaps(l, s).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid))[0]); used++; }
            if (used <= l.par || l.par > 4) continue;
          }
        }
        return l;
      }
    },
    init: (l) => [
      () => ({ at: l.start, used: 0 }),
      () => ({ piles: l.piles, free: [], used: 0 }),
      () => ({ at: l.start, used: 0 }),
      () => ({ lo: Array(l.rows).fill(0), hi: Array(l.rows).fill(l.cols), seen: [], used: 0, tip: 0 }),
      () => ({ made: [1], used: 0 })][l.facet](),

    // An action is [from, to], a height, a pair of boxes, or the number of boxes to add.
    act(l, s, a) {
      const used = s.used + 1;
      if (l.facet === 0 || l.facet === 2) {
        if (!Array.isArray(a) || !a.every((c) => Number.isInteger(c) && c >= 0 && c < l.spots) || !fits(s.at, a[0], a[1])) return s;
        return { at: hop(s.at, a[0], a[1]), used };
      }
      if (!Number.isInteger(a) || a < 0) return s;
      if (l.facet === 1) {
        if (!gaps(l, s).includes(a)) return s;
        const parts = s.piles.flatMap((p) => { const k = cut(p.map((b) => l.tall[b]).join(''), a); return k ? [p.slice(0, k), p.slice(k)] : [p]; });
        return { piles: parts.filter((p) => p.length > 1), free: [...s.free, ...parts.filter((p) => p.length === 1).flat()], used };
      }
      if (l.facet === 3) {
        const i = Math.floor(a / l.cols), j = a % l.cols; if (i >= l.rows || j < s.lo[i] || j >= s.hi[i]) return s;
        // The scale gives the answer that leaves the most to do, and it always agrees with what is known.
        const yes = weigh(s.lo, s.hi, i, j, true), no = weigh(s.lo, s.hi, i, j, false), more = worst(...yes) - worst(...no) || open(...yes) - open(...no) || (l.side ? 1 : -1);
        const [lo, hi] = more > 0 ? yes : no;
        return { lo, hi, seen: [...s.seen, a], used, tip: more > 0 ? -1 : 1 };
      }
      const c = s.made[s.made.length - 1]; if (!offers(l, s.made).includes(a) || c + a > l.n) return s;
      return { made: [...s.made, c + a], used };
    },
    status(l, s) {
      const togo = left(l, s), over = togo === 0, waste = s.used + togo - l.par, slack = l.facet === 0 || l.facet === 2 ? Math.max(2, Math.round(l.par * 0.3)) : 1;
      return { over, won: over, tips: waste <= 0 ? 3 : waste <= slack ? 2 : 1, text: `${many(s.used, ['move', 'lift', 'move', 'weighing', 'step'][l.facet])}, best is ${l.par}` };
    },
    solve: (l, s = job.init(l)) => (s.used + left(l, s) > l.par ? null : finish(l, s)),
    // The obvious way, one kind for each job: see below.
    naive(l) {
      let s = job.init(l); const moves = [], go = (a) => { moves.push(a); s = job.act(l, s, a); };
      if (l.facet === 0) { // park the first box on the handy spot, then carry on well
        const togo = left(l, s), slip = hops(s.at, spotsOf(l)).find(([a, b]) => left(l, job.act(l, s, [a, b])) >= togo);
        if (slip) go(slip);
        return [...moves, ...finish(l, s)];
      }
      if (l.facet === 2) { // never touch the extra spot
        const map = far(l.goal, [0, 1, 3]);
        for (let d = map.get(s.at.join('')); d > 0; d--) go(hops(s.at, [0, 1, 3]).find(([a, b]) => map.get(hop(s.at, a, b).join('')) < d));
        return moves;
      }
      while (left(l, s) > 0) {
        if (l.facet === 1) { const top = s.piles.slice().sort((p, q) => height(l, q) - height(l, p))[0]; go(height(l, top.slice(0, -1))); } // one box off the tallest pile
        else if (l.facet === 3) { const i = s.lo.findIndex((v, r) => v < s.hi[r]); go(i * l.cols + s.hi[i] - 1); } // along each line from the left
        else go(Math.max(...options(l, s))); // copy as much as fits
      }
      return moves;
    },
    view: (K, stage, l, act) => [spotsView, liftView, spotsView, scaleView, copyView][l.facet](K, stage, l, act),
  };

  // A cardboard box with a strip of tape, drawn around 0,0.
  const crate = (K, w, h, fill = 'peach') => K.el('g', {}, K.rect(-w / 2, -h / 2 + 3, w, h, `${fill}-d`, 6), K.rect(-w / 2, -h / 2, w, h, fill, 6), K.rect(w * 0.2, -h / 2, w * 0.3, h, `${fill}-d`, 6),
    K.rect(-w * 0.1, -h / 2, w * 0.2, h * 0.42, 'paper', 2));

  function spotsView(K, stage, l, act) {
    const wide = 344 / l.spots, cx = (c) => 8 + wide * (c + 0.5), FLOOR = 434, TOP = 104, bh = Math.min(wide * 0.72, 300 / l.n), swap = l.facet === 2 && l.step === 3;
    const bw = (i) => wide * 0.42 + ((wide - 18) - wide * 0.42) * (i / (l.n - 1)), colour = (i) => (swap ? (l.start[i] ? 'peach' : 'sky') : K.PASTELS[(i * 5 + 4) % 6]);
    const rank = (at, i) => at.filter((c, j) => c === at[i] && j > i).length, yOf = (at, i) => FLOOR - bh * (rank(at, i) + 0.5);
    let cur = null, sel = null, busy = false;
    const head = K.g(), floor = K.g(), pile = K.g(); stage.append(head, floor, pile);
    const plates = range(l.spots).map((c) => {
      const rect = K.rect(-wide / 2 + 3, TOP, wide - 6, FLOOR - TOP + 12, 'well', 16), g = K.g(cx(c), 0, rect), home = l.goal.includes(c);
      if (home) {
        head.append(K.rect(cx(c) - wide / 2 + 3, 12, wide - 6, 84, swap ? (c ? 'sky' : 'peach') : 'butter', 16), K.art('house', cx(c), 54, 72));
        range(l.n).filter((i) => l.goal[i] === c).forEach((i) => g.append(K.rect(-bw(i) / 2, yOf(l.goal, i) - bh / 2 + 1, bw(i), bh - 5, 'none', 6, { stroke: swap ? (c ? 'sky-d' : 'peach-d') : 'line', 'stroke-width': 2, 'stroke-dasharray': '5 6' })));
      } else head.append(K.art(c === 0 && l.facet === 0 && l.step === 3 ? 'flower' : ['van', 'bush', 'flower'][c], cx(c), 56, c ? 60 : 74));
      floor.append(K.tap(g, () => pick(c), `Spot ${c + 1}`));
      return rect;
    });
    const boxes = range(l.n).map((i) => {
      const b = K.g(0, 0, crate(K, bw(i), bh - 5, colour(i))); pile.append(b);
      return K.drag(b, { label: `Box ${i + 1}`, onTap: () => pick(cur.at[i]), zones: () => range(l.spots).map((c) => ({ id: c, x: cx(c), y: (TOP + FLOOR) / 2, w: wide - 6, h: FLOOR - TOP })),
        onDrop: (c) => { const a = cur.at[i]; if (busy || !fits(cur.at, a, c)) return false; act([a, c]); return true; } });
    });
    const glow = () => plates.forEach((r, c) => { const ok = sel !== null && fits(cur.at, sel, c); r.setAttribute('stroke', K.c(ok ? 'butter-d' : 'none')); r.setAttribute('stroke-width', 4); });
    const rest = (i, ms) => boxes[i].move(cx(cur.at[i]), yOf(cur.at, i), ms);
    function pick(c) {
      if (busy) return;
      const i = cur.at.indexOf(sel === null ? c : sel);
      if (sel === null) { if (i < 0) return; sel = c; K.sfx('tap'); boxes[i].move(cx(c), yOf(cur.at, i) - 16, 120); glow(); return; }
      const from = sel; sel = null; glow();
      if (from === c) { rest(i, 120); K.sfx('soft'); return; }
      if (!fits(cur.at, from, c)) { rest(i, 120); boxes[i].shake(); K.sfx('no'); return; }
      act([from, c]);
    }
    const settle = () => boxes.forEach((b, i) => { b.at(cx(cur.at[i]), yOf(cur.at, i)); b.style.pointerEvents = cur.at.indexOf(cur.at[i]) === i ? '' : 'none'; });
    return {
      async draw(s, prev, a) {
        cur = s; sel = null; glow();
        if (!prev) { busy = false; settle(); return; }
        busy = true;
        const i = s.at.findIndex((c, k) => c !== prev.at[k]), b = boxes[i]; pile.append(b); K.sfx('tap');
        const high = Math.min(b.y0, yOf(s.at, i)) - 26;
        await b.move(b.x0, high, 110); await b.move(cx(a[1]), high, 190); await rest(i, 130); K.sfx('place');
        busy = false; settle();
        if (left(l, s) === 0) { K.sfx('good'); boxes.forEach((x) => x.pop(260)); await K.wait(300); }
      },
      where: (s, [a, b]) => { const i = s.at.indexOf(a), t = hop(s.at, a, b); return [{ tap: [cx(a), yOf(s.at, i)] }, { tap: [cx(b), yOf(t, i)] }]; },
    };
  }

  function liftView(K, stage, l, act) {
    const u = Math.min(80, 336 / Math.max(...l.piles.map((p) => height(l, p)))), FLOOR = 438, HUE = ['peach', 'sky'];
    const inside = K.g(), yard = K.g(), fork = K.g(0, 0, K.rect(62, -4, 290, 8, 'ink', 4)), bands = K.g();
    stage.append(K.rect(10, FLOOR, 340, 7, 'line', 3), inside, yard, fork, bands); fork.style.opacity = 0;
    const boxes = l.tall.map((t, b) => {
      const g = K.g(), hue = HUE[l.piles.findIndex((p) => p.includes(b))]; g.style.pointerEvents = 'none'; yard.append(g);
      g.size = (w) => { K.clear(g); g.append(crate(K, w, t * u - 5, hue)); };
      return g;
    });
    const spots = (s) => { // where each box stands: [middle, width, height off the floor]
      const out = {}, each = 280 / Math.max(1, s.piles.length), w = Math.min(150, each - 8);
      s.piles.forEach((p, k) => { let y = 0; p.forEach((b) => { out[b] = [72 + each * (k + 0.5), FLOOR - (y + l.tall[b] / 2) * u, w]; y += l.tall[b]; }); });
      return out;
    };
    const paint = (s) => {
      const at = spots(s); fork.style.opacity = 0;
      boxes.forEach((g, b) => { if (at[b]) { g.size(at[b][2]); g.at(at[b][0], at[b][1]); g.style.transition = 'none'; g.style.opacity = 1; } else g.style.opacity = 0; });
      K.clear(inside); inside.append(K.art('house', 46, 46, 72));
      const row = Math.min(10, l.tall.length), pitch = Math.min(52, 256 / row), z = l.tall.length > row ? 20 : Math.min(44, pitch - 4), lift = l.tall.length > row ? 13 : 0;
      l.tall.forEach((_, k) => { const x = 92 + pitch * ((k % row) + 0.5), y = 47 + (k < row ? -lift : lift); inside.append(k < s.free.length ? K.el('g', { transform: `translate(${x} ${y})` }, crate(K, z, z - 1, HUE[l.piles.findIndex((p) => p.includes(s.free[k]))])) : K.rect(x - z / 2 + 1, y - z / 2 + 1, z - 2, z - 2, 'none', 5, { stroke: 'line', 'stroke-width': 1.5, 'stroke-dasharray': '3 4' })); });
      K.clear(bands);
      gaps(l, s).forEach((h) => {
        const grip = K.tile({ x: 34, y: 0, w: 46, h: Math.min(44, u - 5), fill: 'butter', r: 10, depth: 3 });
        grip.append(K.path('M-10 0H9M3-6l7 6-7 6', 'none', { stroke: 'on', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        bands.append(K.tap(K.g(0, FLOOR - h * u, K.rect(8, -u / 2, 344, u, 'transparent', 0), K.line(64, 0, 350, 0, 'soft', 2, { 'stroke-dasharray': '2 7' }), grip), () => act(h), `Lift at height ${h}`));
      });
    };
    return {
      async draw(s, prev, h) {
        if (!prev) { paint(s); return; }
        const was = spots(prev), now = spots(s), line = FLOOR - h * u; K.clear(bands); K.sfx('whoosh');
        fork.at(0, line); fork.style.opacity = 1;
        const above = prev.piles.flatMap((p) => { const k = cut(p.map((b) => l.tall[b]).join(''), h); return k ? p.slice(k) : []; });
        above.forEach((b) => boxes[b].move(was[b][0], was[b][1] - 16, 150)); await K.wait(170);
        fork.style.opacity = 0;
        boxes.forEach((g, b) => {
          if (now[b]) { g.size(now[b][2]); g.move(now[b][0], now[b][1], 300); } else if (was[b]) { g.move(60, 50, 300); g.fade(0, 320); }
        });
        await K.wait(330); paint(s); K.sfx(s.piles.length ? 'place' : 'good');
      },
      where: (s, h) => [{ tap: [34, FLOOR - h * u] }],
    };
  }

  function scaleView(K, stage, l, act) {
    const X = 88, Y = 102, cw = 262 / l.cols, ch = 346 / l.rows, bx = Math.min(46, ch - 6), by = 46;
    const col = (j) => X + cw * (l.cols - 1 - j + 0.5), row = (i) => Y + ch * (i + 0.5); // the light end of the top stack is on the right
    const turned = (x, y, str) => K.el('g', { transform: `translate(${x} ${y}) rotate(-90)` }, K.text(0, 0, str, { size: 14, fill: 'soft' }));
    stage.append(K.text(X + 2, 16, 'heavy', { size: 14, fill: 'soft', anchor: 'start' }), K.text(348, 16, 'light', { size: 14, fill: 'soft', anchor: 'end' }), K.path(`M${X + 46} 9V23L${312} 16Z`, 'line'),
      turned(15, Y + 18, 'light'), turned(15, Y + ch * l.rows - 22, 'heavy'), K.path(`M8 ${Y + ch * l.rows - 46}H22L15 ${Y + 40}Z`, 'line'));
    const tops = range(l.cols).map((j) => { const g = K.g(col(j), 60, crate(K, Math.min(60, cw - 8), by, 'peach')); stage.append(g); return g; });
    const sides = range(l.rows).map((i) => { const g = K.g(54, row(i), crate(K, 46, bx, 'sky')); stage.append(g); return g; });
    // A little balance in the corner tips to the heavier side.
    const beam = K.g(46, 52); stage.append(K.path('M46 52 36 84H56Z', 'soft'), beam);
    const tilt = (d) => { K.clear(beam); beam.append(K.el('g', { transform: `rotate(${d * 16})` }, K.line(-26, 0, 26, 0, 'soft', 5), K.rect(-34, -19, 17, 17, 'sky', 4), K.rect(17, -19, 17, 17, 'peach', 4)), K.circle(0, 0, 4, 'ink')); };
    const cells = range(l.rows).map((i) => range(l.cols).map((j) => { const t = K.tile({ x: col(j), y: row(i), w: cw - 6, h: ch - 9, r: 10 }); stage.append(K.tap(t, () => act(i * l.cols + j), `Left ${i + 1} against top ${j + 1}`)); return t; }));
    const known = (s, i, j) => (j < s.lo[i] ? -1 : j >= s.hi[i] ? 1 : 0);
    const dress = (s, i, j) => {
      const k = known(s, i, j), t = cells[i][j]; t.set({ fill: k < 0 ? 'sky' : k > 0 ? 'peach' : 'paper', mark: s.seen.includes(i * l.cols + j) ? 'pick' : undefined });
      const z = Math.min(1.3, ch / 60); // the arrow points at the heavier box
      if (k) t.firstChild.append(K.path('M0 10V-9M-7-2 0-10 7-2', 'none', { transform: `scale(${z}) rotate(${k < 0 ? -90 : 0})`, stroke: 'on', 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      else t.firstChild.append(K.circle(0, 0, 3.5, 'paper-d'));
    };
    const paint = (s) => { tilt(s.tip); cells.forEach((r, i) => r.forEach((_, j) => dress(s, i, j))); };
    return {
      async draw(s, prev, a) {
        if (!prev) { paint(s); return; }
        const i = Math.floor(a / l.cols), j = a % l.cols; K.sfx('place'); sides[i].pop(240); tops[j].pop(240); tilt(s.tip); dress(s, i, j); await cells[i][j].pop(240);
        // What that one weighing settles spreads outwards.
        const more = range(l.rows).flatMap((r) => range(l.cols).map((c) => [r, c])).filter(([r, c]) => known(s, r, c) && !known(prev, r, c) && (r !== i || c !== j)).sort((p, q) => Math.abs(p[0] - i) + Math.abs(p[1] - j) - Math.abs(q[0] - i) - Math.abs(q[1] - j));
        for (const [r, c] of more) { dress(s, r, c); cells[r][c].pop(200); await K.wait(Math.min(70, 340 / more.length)); }
        if (left(l, s) === 0) { K.sfx('good'); await K.wait(300); }
        paint(s);
      },
      where: (s, a) => [{ tap: [col(a % l.cols), row(Math.floor(a / l.cols))] }],
    };
  }

  function copyView(K, stage, l, act) {
    const W = 332, H = l.any ? 226 : 246, TOP = 54; let cols = 1, z = 0;
    for (let c = 2; c <= 12; c++) { const each = Math.min(W / c, H / Math.ceil(l.n / c)); if (each > z) { z = each; cols = c; } }
    z = Math.min(z, 96); const rows = Math.ceil(l.n / cols), top = TOP + (H - rows * z) / 2;
    const cell = (k) => { const r = Math.floor(k / cols), wide = Math.min(cols, l.n - r * cols); return [180 + ((k % cols) - (wide - 1) / 2) * z, top + (rows - 1 - r + 0.5) * z]; };
    const title = K.g(180, 28), frame = K.g(), pile = K.g(), shelf = K.g(); stage.append(title, frame, pile, shelf);
    range(l.n).forEach((k) => { const [x, y] = cell(k); frame.append(K.rect(x - z / 2 + 2, y - z / 2 + 2, z - 4, z - 4, 'well', 6, { stroke: 'line', 'stroke-width': 1.5, 'stroke-dasharray': '4 5' })); });
    if (l.any) stage.append(K.text(180, 304, 'Every pile you make can be copied again', { size: 15, weight: 500, fill: 'soft' }));
    const box = (k, hue) => { const [x, y] = cell(k), g = K.g(x, y, crate(K, z - 5, z - 7, hue)); pile.append(g); return g; };
    const heap = (n, w, h) => { // a small picture of a pile
      let c = 1, e = 0; for (let k = 1; k <= 8; k++) { const each = Math.min(w / k, h / Math.ceil(n / k)); if (each > e) { e = each; c = k; } } e = Math.min(e, 38);
      const r = Math.ceil(n / c);
      return range(n).map((k) => { const y = Math.floor(k / c), wide = Math.min(c, n - y * c); return K.rect(((k % c) - wide / 2) * e + 0.8, (r / 2 - y - 1) * e + 0.8, e - 1.6, e - 1.6, 'peach-d', Math.min(5, e / 4)); });
    };
    const shelfAt = (s) => { const list = l.any ? offers(l, s.made).sort((a, b) => a - b) : [1, s.made[s.made.length - 1]], w = Math.min(l.any ? 104 : 160, 340 / list.length); return list.map((v, k) => ({ v, x: 180 + (k - (list.length - 1) / 2) * w, w: w - (l.any ? 5 : 10) })); };
    const SY = l.any ? 384 : 380, SH = l.any ? 128 : 134;
    const head = (n) => { K.clear(title); title.append(K.text(0, 0, `${n} of ${l.n} boxes`, { size: 22, weight: 700 })); };
    const paint = (s) => {
      const c = s.made[s.made.length - 1]; head(c); K.clear(pile); range(c).forEach((k) => box(k, 'peach')); K.clear(shelf);
      shelfAt(s).forEach(({ v, x, w }, k) => {
        const fitsIn = c + v <= l.n, all = !l.any && k === 1, t = K.tile({ x, y: SY, w, h: SH, fill: fitsIn ? 'butter' : 'paper', r: 12, dim: !fitsIn });
        t.append(K.g(0, l.any ? -14 : -20, ...heap(v, w - 12, l.any ? 74 : 64)), K.text(0, SH / 2 - (l.any ? 22 : 40), `+${v}`, { size: w < 44 ? 17 : 21, weight: 700, fill: 'on' }));
        if (!l.any) t.append(K.text(0, SH / 2 - 17, all ? 'copy them all' : 'one more box', { size: 16, weight: 500, fill: 'on' }));
        shelf.append(K.tap(t, () => { if (fitsIn) act(v); else { K.sfx('no'); t.shake(); } }, all ? 'Copy them all' : `Add ${v}`));
      });
    };
    return {
      async draw(s, prev, a) {
        if (!prev) { paint(s); return; }
        const from = prev.made[prev.made.length - 1], to = s.made[s.made.length - 1], step = Math.max(1, Math.ceil(a / 8)); K.sfx(a > 1 ? 'whoosh' : 'place');
        for (let k = from; k < to; k += step) { for (let m = k; m < Math.min(to, k + step); m++) box(m, 'butter').enter(180); head(Math.min(to, k + step)); await K.wait(Math.min(90, 420 / Math.ceil(a / step))); }
        await K.wait(140); paint(s);
        if (to === l.n) { K.sfx('good'); await K.wait(300); }
      },
      where: (s, a) => { const list = shelfAt(s), at = list.filter((o) => o.v === a).pop(); return [{ tap: [at.x, SY] }]; },
    };
  }

  ODD.job(job);
}
})();
(() => {
// Hedge Trim: a hedge that branches from one trunk, small to the left, large to the right. Keep it low, tidy and well watered.
{
  const { ODD } = globalThis;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const levels = (n) => (n < 1 ? 0 : Math.floor(Math.log2(n)) + 1); // rows needed for n bushes

  // A hedge is { root, L, R }. Bushes are numbered by size, so number i also stands i-th from the left.
  const grow = (order, n) => {
    const t = { root: -1, L: Array(n).fill(-1), R: Array(n).fill(-1) };
    for (const k of order) {
      if (t.root < 0) { t.root = k; continue; }
      let at = t.root; for (;;) { const side = k < at ? t.L : t.R; if (side[at] < 0) { side[at] = k; break; } at = side[at]; }
    }
    return t;
  };
  const survey = (t) => {
    const n = t.L.length, depth = Array(n).fill(0), up = Array(n).fill(-1);
    const go = (i, d, p) => { if (i < 0) return; depth[i] = d; up[i] = p; go(t.L[i], d + 1, i); go(t.R[i], d + 1, i); };
    go(t.root, 1, -1); return { depth, up, tall: Math.max(0, ...depth) };
  };

  // ---- planting: the lowest the hedge can still end up
  const lowest = (n, order) => {
    const { depth, tall } = survey(grow(order, n)), set = [-1, ...order.slice().sort((a, b) => a - b), n]; let best = tall;
    for (let k = 1; k < set.length; k++) { const a = set[k - 1], b = set[k]; if (b - a > 1) best = Math.max(best, Math.max(depth[a] ?? 0, depth[b] ?? 0) + levels(b - a - 1)); }
    return best;
  };

  // ---- turning: bush c changes places with the one below it
  const turn = (t, c) => {
    const p = survey(t).up[c]; if (!(p >= 0)) return null;
    const L = t.L.slice(), R = t.R.slice(), g = survey(t).up[p];
    if (L[p] === c) { L[p] = R[c]; R[c] = p; } else { R[p] = L[c]; L[c] = p; }
    if (g >= 0) { if (L[g] === p) L[g] = c; else R[g] = c; }
    return { root: g < 0 ? c : t.root, L, R };
  };
  const shapeKey = (t) => `${t.L}/${t.R}`, turnMaps = new Map();
  const turnsFrom = (n, high) => { // turns needed from every shape
    const key = `${n},${high}`; if (turnMaps.has(key)) return turnMaps.get(key);
    const all = new Map(), first = grow(range(n), n), list = [first]; all.set(shapeKey(first), []);
    for (const t of list) for (let c = 0; c < n; c++) { const u = turn(t, c); if (!u) continue; const k = shapeKey(u); all.get(shapeKey(t)).push(k); if (!all.has(k)) { all.set(k, []); list.push(u); } }
    const out = new Map(); let layer = list.filter((t) => survey(t).tall <= high).map(shapeKey); layer.forEach((k) => out.set(k, 0));
    for (let d = 1; layer.length; d++) { const next = []; for (const k of layer) for (const m of all.get(k)) if (!out.has(m)) { out.set(m, d); next.push(m); } layer = next; }
    turnMaps.set(key, out); return out;
  };

  // ---- waiting: place 0 is at the gate, and place i stands behind place (i - 1) / 2
  const front = (i) => (i - 1) >> 1;
  const inOrder = (at) => at.every((v, i) => !i || at[front(i)] > v);
  const trade = (at, i) => { const out = at.slice(); [out[i], out[front(i)]] = [at[front(i)], at[i]]; return out; };
  const nextUp = (at) => [at[at.length - 1], ...at.slice(1, -1)]; // the front one leaves and the last one takes the place
  const swapMaps = new Map();
  const swapsFrom = (n, calls) => { // swaps needed from every line-up; with two calls the first one leads into a second round
    const key = `${n},${calls}`; if (swapMaps.has(key)) return swapMaps.get(key);
    const out = new Map(), wait = [], put = (at, d) => { (wait[d] = wait[d] || []).push(at); };
    const all = (at, rest) => { if (!rest.length) { if (inOrder(at)) put(at, calls > 1 ? swapsFrom(n - 1, calls - 1).get(nextUp(at).join('')) : 0); return; } for (const v of rest) all([...at, v], rest.filter((x) => x !== v)); };
    all([], range(n));
    for (let d = 0; d < wait.length; d++) for (const at of wait[d] || []) { const k = at.join(''); if (out.has(k)) continue; out.set(k, d); for (let i = 1; i < n; i++) { const t = trade(at, i); if (!out.has(t.join(''))) put(t, d + 1); } }
    swapMaps.set(key, out); return out;
  };

  // ---- walking: which bush may be watered next, and the shortest way to do them all
  const ready = (card, t, i, wet, x) => {
    if (wet[x]) return false;
    if (card === 0) return wet.every((w, k) => w || k >= x); // smallest to largest
    if (card === 1) return i.up[x] < 0 || !!wet[i.up[x]]; // the one below first
    if (card === 2) return [t.L[x], t.R[x]].every((c) => c < 0 || wet[c]); // those above first
    return wet.every((w, k) => w || i.depth[k] >= i.depth[x]); // row by row
  };
  const route = (i, a, b) => { // bushes passed on the way from a to b, with -1 for the ground
    const down = [], back = []; let x = a, y = b; const d = (k) => (k < 0 ? 0 : i.depth[k]);
    while (x !== y) { if (d(x) >= d(y)) { x = i.up[x]; down.push(x); } else { back.unshift(y); y = i.up[y]; } }
    return [...down, ...back];
  };
  const walks = new Map();
  const walkFrom = (l, card, at, wet) => {
    const base = `${shapeKey(l.tree)}/${card}`; if (!walks.has(base)) { if (walks.size > 40) walks.clear(); walks.set(base, new Map()); }
    const memo = walks.get(base), i = survey(l.tree);
    const go = (from, done) => {
      if (done.every(Boolean)) return 0;
      const k = `${from}:${done.join('')}`; if (memo.has(k)) return memo.get(k); let best = Infinity;
      for (let x = 0; x < l.n; x++) if (ready(card, l.tree, i, done, x)) best = Math.min(best, route(i, from, x).length + go(x, done.map((w, m) => (m === x ? 1 : w))));
      memo.set(k, best); return best;
    };
    return go(at, wet);
  };

  // ---- meeting: slides needed until all are together, when nobody slides past the first shared fork
  const slides = (i, at) => {
    let set = [...new Set(at)], n = 0;
    while (set.length > 1) { const high = set.reduce((a, b) => (i.depth[b] > i.depth[a] ? b : a)); set = [...new Set(set.map((x) => (x === high ? i.up[x] : x)))]; n++; }
    return n;
  };

  const left = (l, s) => {
    if (l.facet === 0) return l.n - s.order.length;
    if (l.facet === 1) return turnsFrom(l.n, l.high).get(shapeKey(s));
    if (l.facet === 2) return inOrder(s.at) && !s.calls ? 0 : swapsFrom(s.at.length, s.calls).get(s.at.join(''));
    if (l.facet === 3) return walkFrom(l, l.step, s.at, s.wet);
    return slides(survey(l.tree), s.at);
  };
  const options = (l, s) => (l.facet === 2 ? range(s.at.length).slice(1) : l.facet === 3 ? range(l.n).filter((x) => ready(l.step, l.tree, survey(l.tree), s.wet, x)) : l.facet === 4 ? [...new Set(s.at)] : range(l.n));

  const job = {
    id: 'hedge', hidden: true,
    facets: [
      { nudge: (l) => (l.step === 3 ? 'Look at each gap on its own. Which is the middle one there?' : 'Which one has about as many smaller ones as larger ones? Plant that first.'),
        aha: (l, s) => `${l.n} bushes, ${survey(grow(s.order, l.n)).tall} high. Starting from the middle keeps both sides short.`,
        term: 'Binary search tree', idea: 'Smaller keys go left, larger keys go right. The order you insert them decides the shape: middle values first give a low, wide tree, while sorted order gives one long branch.',
        formula: 'best height = ⌈log₂(n + 1)⌉, worst = n', use: 'Sorted maps such as TreeMap in Java and std::map in C++ keep their keys in a search tree, so finding, adding and removing take only a few steps.',
        breaks: 'Insert keys that are already sorted into a plain tree and every lookup slows to a full scan. Check the insertion order, or use a tree that balances itself.' },
      { nudge: 'Find the bush with the middle number. It wants to be lower down.',
        aha: (l, s) => `${many(s.used, 'turn')} took it from ${l.tall} high to ${survey(s).tall}. Small to large never changed.`,
        term: 'Tree rotation', idea: 'A rotation swaps a parent with its child and hands one branch across. Heights change, but every smaller key stays on the left and every larger key on the right, so searching still works.',
        formula: 'one rotation = 3 child links changed, O(1)', use: 'AVL and red-black trees do this after an insert or a delete to stay short. Most sorted maps in standard libraries rely on it.',
        breaks: 'Keys vanish after a rotation when the middle branch was not handed over, or when the grandparent still points at the old child. Check those two links first.' },
      { nudge: (l) => (l.step > 1 ? 'Start with the small groups furthest from the gate.' : 'When both behind are more urgent, the more urgent of the two steps up.'),
        aha: (l, s) => (l.calls ? `${many(s.used, 'swap')}, and both were called in the right order.` : `${many(s.used, 'swap')}. Now nobody stands behind someone less urgent.`),
        term: 'Binary heap (priority queue)', idea: 'Every parent outranks its children, so the top item is always the most urgent. New items join at the end and swap up. When the top leaves, the last item takes its place and swaps down with the more urgent child.',
        formula: 'add or take ≤ ⌊log₂ n⌋ swaps, build < n swaps', use: 'Job schedulers, timers and shortest-path searches all ask for the most urgent item next. PriorityQueue in Java and heapq in Python are binary heaps.',
        breaks: 'Items come out in the wrong order when a priority changes while the item is inside. Remove it and add it again, or swap it up or down straight away.' },
      { nudge: (l) => ['The card shows it: left side, the bush itself, right side.', 'Where do you want to be when the last one is done?', 'Finish one side completely before you cross over.', 'You may start each row from either end.'][l.step],
        aha: (l, s) => ['Left side, the bush itself, then the right side. That is size order.', `${many(s.used, 'step')}. Leaving the longest branch for last saves the walk back.`,
          `${many(s.used, 'step')}. Finishing one side before the other saves crossing twice.`, `Row by row took ${many(s.used, 'step')}. Branch by branch could take ${l.deep}.`][l.step],
        term: 'Tree traversals', idea: 'Left, self, right gives sorted order. Self first suits copying. Children first suits deleting and adding up totals. Level by level visits everything near the root before anything deeper.',
        formula: 'each node once: O(n) time', use: 'Printing a folder listing, adding up folder sizes from the inside out, laying out nested views on a screen, and finding the nearest match with a level-by-level search.',
        breaks: 'Deleting a parent before its children loses the only link to them. And a very deep tree can overflow the call stack: switch to a stack or queue of your own.' },
      { nudge: 'Look at how high each one is. Which one surely has to come down?',
        aha: (l, s) => (s.used <= l.par ? `They met after ${many(s.used, 'slide')}, at the first spot all their paths share.` : `They met after ${many(s.used, 'slide')}. The first spot they share was only ${many(l.par, 'slide')} away.`),
        term: 'Lowest common ancestor', idea: 'Move the deeper one toward the root until both are level, then move both together. The first node they share is the lowest common ancestor, and the path between them runs through it.',
        formula: 'dist(a, b) = depth(a) + depth(b) − 2 · depth(lca)', use: 'git merge-base finds the best common ancestor of two branches. React finds the one two elements share to decide which of them the pointer has left or entered.',
        breaks: 'A merge full of strange conflicts often has a very old common ancestor. Check it with git merge-base first, then bring the main branch in more often.' },
    ],
    goal: (l) => [l.step === 3 ? 'Two are planted already. Keep the hedge under the string.' : 'Plant them all under the string. Small goes left, large goes right.',
      'Tap a bush to bring it down. Get the hedge under the string.',
      l.calls ? 'Call two in, most urgent first. Higher numbers sit nearer the gate.' : 'On every branch, higher numbers sit nearer the gate. Fewest swaps.',
      ['Water them from smallest to largest. Walk as little as you can.', 'Water each bush after the one below it. Walk as little as possible.', 'Water each bush after all those above it. Walk as little as possible.', 'Water row by row from the ground up. Walk as little as possible.'][l.step],
      l.step ? 'Leaves hide the branches. Get the snails together in the fewest slides.' : 'Get the snails together in the fewest slides. They only slide down.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f, step };
        if (f === 0) { l.n = [3, 6, 7, 9][step]; l.start = step === 3 ? rng.sample(range(l.n), 2) : []; l.tray = rng.shuffle(range(l.n).filter((k) => !l.start.includes(k))); }
        if (f === 1) { l.n = [3, 5, 6, 7][step]; l.high = levels(l.n); l.start = grow(rng.shuffle(range(l.n)), l.n); l.tall = survey(l.start).tall; }
        if (f < 2) { const v = rng.sample(range(29), l.n).sort((a, b) => a - b); l.vals = v.map((x) => 11 + x * 3 + rng.int(0, 1)); }
        if (f === 2) {
          const n = step ? 7 : 6; l.calls = step === 3 ? 2 : 0; l.start = rng.shuffle(range(n)); l.vals = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], n).sort((a, b) => a - b); l.who = rng.sample(range(24), n);
          const ok = (i) => l.start[front(i)] > l.start[i];
          if (step === 0 && !(ok(1) && ok(2) && ok(3) && ok(4))) continue; // someone new joined at the end
          if (step === 1 && !(ok(3) && ok(4) && ok(5) && ok(6) && l.start[0] < l.start[3])) continue; // the front one left, the last one took the place
        }
        if (f === 3) { l.n = [5, 7, 7, 8][step]; l.tree = grow(rng.shuffle(range(l.n)), l.n); const x = l.tree.root / (l.n - 1), tall = survey(l.tree).tall; if (x < 0.27 || x > 0.73 || tall < (step ? 4 : 3) || tall > 5) continue; }
        if (f === 4) {
          l.n = [7, 10, 11, 12][step]; l.tree = grow(rng.shuffle(range(l.n)), l.n); l.snails = rng.sample(range(l.n), [2, 2, 3, 4][step]); l.noUndo = step > 0;
          const i = survey(l.tree), d = l.snails.map((x) => i.depth[x]); if (i.tall !== [4, 6, 6, 6][step] || Math.min(...d) < 2) continue;
          if (step === 1 && Math.max(...d) - Math.min(...d) < 2) continue;
          // In the last one, one snail already sits where all the paths meet. Moving it is the trap.
          if (step === 3 && !l.snails.some((x) => l.snails.every((y) => { let z = y; while (z >= 0 && z !== x) z = i.up[z]; return z === x; }))) continue;
        }
        const s = job.init(l); l.par = f === 0 ? lowest(l.n, l.start) : left(l, s);
        if (f === 0 && step === 3 && l.par !== 4) continue;
        if (f === 1 && l.par !== step + 1) continue;
        if (f === 2 && (step < 3 ? l.par !== [2, 2, 4][step] : l.par < 5)) continue;
        if (f === 3 && step === 3) { l.deep = walkFrom(l, 1, -1, Array(l.n).fill(0)); if (l.deep >= l.par) continue; }
        if (f === 4 && l.par < [3, 4, 6, 6][step]) continue;
        if (step) {
          if (ODD.runLevel(job, l, job.naive(l)).status.tips === 3) continue;
          if (f === 0 || f === 4) { // tapping about must hardly ever be good enough
            let lucky = 0;
            for (let k = 0; k < 40; k++) { let t = s; for (let m = 0; m < 24 && !job.status(l, t).over && job.status(l, t).tips === 3; m++) t = job.act(l, t, rng.pick(f ? options(l, t) : l.tray)); if (job.status(l, t).over && job.status(l, t).tips === 3) lucky++; }
            if (lucky > 4) continue;
          }
        }
        return l;
      }
    },
    init: (l) => [() => ({ order: l.start }), () => ({ ...l.start, used: 0 }), () => ({ at: l.start, calls: l.calls, gone: [], used: 0 }), () => ({ at: -1, wet: Array(l.n).fill(0), used: 0 }), () => ({ at: l.snails, slid: [], used: 0 })][l.facet](),

    // An action is the bush, the place or the seedling that was tapped.
    act(l, s, a) {
      if (!Number.isInteger(a) || a < 0) return s;
      if (l.facet === 0) return a >= l.n || s.order.includes(a) ? s : { order: [...s.order, a] };
      if (l.facet === 1) { const t = a < l.n && left(l, s) ? turn(s, a) : null; return t ? { ...t, used: s.used + 1 } : s; }
      if (l.facet === 2) {
        if (!a || a >= s.at.length || !left(l, s)) return s;
        const t = { at: trade(s.at, a), calls: s.calls, gone: s.gone, used: s.used + 1 };
        while (t.calls && inOrder(t.at)) { t.calls--; t.gone = [...t.gone, t.at[0]]; if (t.calls) t.at = nextUp(t.at); }
        return t;
      }
      const i = survey(l.tree); if (a >= l.n) return s;
      if (l.facet === 3) {
        if (s.wet[a]) return s;
        const ok = ready(l.step, l.tree, i, s.wet, a); if (!ok && s.at === a) return s;
        return { at: a, wet: ok ? s.wet.map((w, k) => (k === a ? 1 : w)) : s.wet, used: s.used + route(i, s.at, a).length };
      }
      if (!s.at.includes(a) || i.up[a] < 0 || !left(l, s)) return s;
      return { at: s.at.map((x) => (x === a ? i.up[a] : x)), slid: [...s.slid, a], used: s.used + 1 };
    },
    status(l, s) {
      const over = left(l, s) === 0;
      if (l.facet === 0) { const best = lowest(l.n, s.order); return { over, won: over, tips: Math.max(1, 3 - (best - l.par)), text: `${survey(grow(s.order, l.n)).tall} high, best is ${l.par}` }; }
      const waste = s.used + left(l, s) - l.par;
      return { over, won: over, tips: waste <= 0 ? 3 : waste <= (l.facet === 3 ? 3 : 1) ? 2 : 1, text: `${many(s.used, ['', 'turn', 'swap', 'step', 'slide'][l.facet])}, best is ${l.par}` };
    },
    solve(l, s = job.init(l)) {
      if (job.status(l, s).tips < 3) return null;
      const moves = [];
      while (left(l, s) > 0) { const a = options(l, s).find((o) => { const t = job.act(l, s, o); return t !== s && job.status(l, t).tips === 3 && (l.facet === 0 || left(l, t) < left(l, s)); }); moves.push(a); s = job.act(l, s, a); }
      return moves;
    },
    // The obvious way: first in the tray, the tall side by the trunk, the first wrong pair, from the left, or by turns.
    naive(l) {
      if (l.facet === 0) return l.tray.slice();
      let s = job.init(l), k = 0; const moves = [];
      while (left(l, s) > 0) {
        let a;
        if (l.facet === 1) {
          const tall = (x) => (x < 0 ? 0 : 1 + Math.max(tall(s.L[x]), tall(s.R[x])));
          a = moves.length < 6 ? (tall(s.L[s.root]) >= tall(s.R[s.root]) ? s.L : s.R)[s.root] : range(l.n).find((c) => { const t = turn(s, c); return t && turnsFrom(l.n, l.high).get(shapeKey(t)) < left(l, s); });
        }
        if (l.facet === 2) a = s.at.findIndex((v, i) => i && v > s.at[front(i)]);
        if (l.facet === 3) {
          const { depth } = survey(l.tree), list = options(l, s);
          // One: always the left branch. Two: the highest ones first. Three: each row from the left.
          if (l.step === 1) { const last = s.at < 0 ? [] : list.filter((x) => route(survey(l.tree), s.at, x).length === 1); a = last[0] ?? list.sort((x, y) => depth[y] - depth[x])[0]; } else a = l.step === 2 ? list.sort((x, y) => depth[y] - depth[x] || x - y)[0] : list[0];
        }
        if (l.facet === 4) { do { a = s.at[k++ % s.at.length]; } while (a === l.tree.root); }
        moves.push(a); s = job.act(l, s, a);
      }
      return moves;
    },
    view: (K, stage, l, act) => [hedgeView, hedgeView, gateView, waterView, snailView][l.facet](K, stage, l, act),
  };

  // ---- pictures -------------------------------------------------------------------------------
  const leafy = (K, fill) => [K.circle(-12, 4, 13, fill), K.circle(12, 4, 13, `${fill}-d`), K.circle(0, -7, 16, fill), K.circle(0, 6, 14, fill), K.circle(0, 0, 24, 'transparent')];
  const xOf = (l, i) => { const side = l.facet < 2 ? 47 : 38; return side + i * ((360 - side * 2) / (l.n - 1)); }; // clear of the posts that hold the string
  // Branches and trunk between the places given by at(i).
  const wood = (K, layer, t, i, at, ground, show = () => true) => {
    K.clear(layer); if (t.root < 0) return;
    const [rx, ry] = at(t.root); layer.append(K.line(rx, ry, rx, ground, 'peach-d', 15));
    i.up.forEach((p, c) => { if (p < 0 || !show(c)) return; const [x, y] = at(c), [px, py] = at(p); layer.append(K.path(`M${px} ${py}C${px} ${(py + y) / 2} ${x} ${(py + y) / 2} ${x} ${y}`, 'none', { stroke: 'peach-d', 'stroke-width': Math.max(6, 14 - i.depth[c] * 1.8), 'stroke-linecap': 'round' })); });
  };
  const soil = (K, y) => K.rect(10, y, 340, 8, 'sage-d', 4);

  // Planting and turning share one picture: the hedge under its string.
  function hedgeView(K, stage, l, act) {
    const plant = l.facet === 0, BASE = plant ? 296 : 386, GROUND = plant ? 342 : 432, high = plant ? l.par : l.high;
    const cord = K.g(), limbs = K.g(), leaves = K.g(), tray = K.g(); stage.append(soil(K, GROUND), cord, limbs, leaves, tray);
    const treeOf = (s) => (plant ? grow(s.order, l.n) : s);
    const plan = (s) => { const t = treeOf(s), i = survey(t), rows = plant ? Math.max(high + 1, i.tall) : Math.max(l.tall, i.tall), gap = Math.min(112, (BASE - 40) / (rows - 1)); return { t, i, gap, at: (k) => [xOf(l, k), BASE - (i.depth[k] - 1) * gap] }; };
    const bushes = range(l.n).map((k) => { const g = K.g(); leaves.append(g); return plant ? g : K.tap(g, () => { if (cur.root === k) { K.sfx('no'); g.shake(); } else act(k); }, `Bush ${l.vals[k]}`); });
    let cur = null;
    const dress = (k, over) => { const g = bushes[k]; K.clear(g); g.append(...leafy(K, over ? 'rose' : 'sage'), K.text(0, 1, l.vals[k], { size: 18, weight: 700, fill: 'on' })); };
    const string = (gap) => { const y = BASE - (high - 1) * gap - Math.min(gap / 2, 38); K.clear(cord); cord.append(K.rect(10, y - 8, 7, GROUND - y + 8, 'peach-d', 3), K.rect(343, y - 8, 7, GROUND - y + 8, 'peach-d', 3), K.line(14, y, 346, y, 'ink', 3, { 'stroke-dasharray': '9 7' })); };
    const seats = l.tray?.length, seat = (k) => { const w = Math.min(76, 344 / seats); return [180 + (l.tray.indexOf(k) - (seats - 1) / 2) * w, 404, w - 5]; };
    const paintTray = (s) => {
      K.clear(tray); if (!plant) return;
      l.tray.forEach((k) => {
        const [x, y, w] = seat(k); if (s.order.includes(k)) { tray.append(K.slot({ x, y, w: w - 2, h: 82 })); return; }
        const t = K.tile({ x, y, w, h: 84, r: 10 }), up = 14 + 24 * (k / (l.n - 1)); // a taller sprout for a larger number
        t.append(K.line(0, 12, 0, 12 - up, 'sage-d', 4), K.el('ellipse', { cx: -6, cy: 12 - up, rx: 7, ry: 4.5, fill: 'sage' }), K.el('ellipse', { cx: 6, cy: 10 - up, rx: 7, ry: 4.5, fill: 'sage-d' }), K.text(0, 27, l.vals[k], { size: 19, weight: 700, fill: 'on' }));
        tray.append(K.tap(t, () => act(k), `Seedling ${l.vals[k]}`));
      });
    };
    const paint = (s) => { const p = plan(s); string(p.gap); wood(K, limbs, p.t, p.i, p.at, GROUND); bushes.forEach((g, k) => { const in_ = p.i.depth[k] > 0; g.style.display = in_ ? '' : 'none'; if (in_) { dress(k, p.i.depth[k] > high); g.at(...p.at(k)); } }); paintTray(s); };
    const glide = async (a, b, t, i, ms) => { // slide everything, branches included, from one plan to the next
      for (let q = 1; q <= 14; q++) {
        const e = 1 - (1 - q / 14) ** 2, at = (k) => { const [x, y] = a.at(k), [u, v] = b.at(k); return [x + (u - x) * e, y + (v - y) * e]; };
        wood(K, limbs, t, i, at, GROUND); i.depth.forEach((d, k) => { if (d) bushes[k].at(...at(k)); }); await K.wait(ms / 14);
      }
    };
    return {
      async draw(s, prev, k) {
        cur = s; if (!prev) { paint(s); return; }
        const was = plan(prev), now = plan(s);
        if (!plant) { K.sfx('whoosh'); await glide(was, now, now.t, now.i, 360); paint(s); await bushes[k].pop(160); if (!left(l, s)) { K.sfx('good'); await K.wait(300); } return; }
        paintTray(s); K.sfx('tap');
        if (was.gap !== now.gap) { string(now.gap); await glide(was, { at: (x) => [xOf(l, x), BASE - (was.i.depth[x] - 1) * now.gap] }, was.t, was.i, 120); }
        const path = [k]; while (now.i.up[path[0]] >= 0) path.unshift(now.i.up[path[0]]);
        const g = bushes[k], [x, y] = seat(k); dress(k, now.i.depth[k] > high); g.style.display = ''; g.at(x, y); leaves.append(g);
        // It climbs from the trunk, turning left past a larger one and right past a smaller one.
        const ms = Math.min(120, 520 / (path.length + 1)); await g.move(now.at(path[0])[0], GROUND - 6, ms); for (const p of path) { const [px, py] = now.at(p); await g.move(px, py - (p === k ? 0 : 12), ms); }
        paint(s); K.sfx(now.i.depth[k] > high ? 'no' : 'place'); await (now.i.depth[k] > high ? g.shake(200) : g.pop(160));
        if (!left(l, s)) { K.sfx('good'); await K.wait(300); }
      },
      where: (s, k) => [{ tap: plant ? seat(k).slice(0, 2) : plan(s).at(k) }],
    };
  }

  // People waiting along the branches, the gate at the foot of the trunk.
  function gateView(K, stage, l, act) {
    const place = (i) => { const row = levels(i + 1) - 1, k = i + 1 - 2 ** row; return [[180], [98, 262], [52, 137, 223, 308]][row][k] !== undefined ? [[[180], [98, 262], [52, 137, 223, 308]][row][k], [326, 196, 66][row]] : [180, 0]; };
    const limbs = K.g(), crowd = K.g(), seats = K.g(); let cur = null;
    stage.append(soil(K, 440), limbs, seats, crowd);
    // The gate, open, with a path through it.
    stage.insertBefore(K.el('g', {}, K.rect(112, 392, 136, 50, 'lilac', 10), K.rect(118, 398, 124, 44, 'paper', 8), K.rect(102, 384, 12, 60, 'lilac-d', 4), K.rect(246, 384, 12, 60, 'lilac-d', 4)), limbs);
    const sign = K.text(180, 421, 'gate', { size: 18, fill: 'on' });
    const folk = range(l.vals.length).map((r) => {
      const g = K.g(0, 0, K.circle(0, 3, 38, 'sage-d'), K.circle(0, 0, 38, 'sage'), K.person(l.who[r], -5, -2, 56), K.circle(24, 21, 17, 'butter-d'), K.circle(24, 19, 17, 'butter'), K.text(24, 19, l.vals[r], { size: 23, weight: 700, fill: 'on' })); crowd.append(g);
      return K.tap(g, () => { const i = cur.at.indexOf(r); if (i > 0 && !cur.gone.includes(r)) act(i); else { K.sfx('no'); g.shake(); } }, `Urgency ${l.vals[r]}`);
    });
    const branches = (s) => {
      K.clear(limbs); limbs.append(K.line(180, 326, 180, 396, 'peach-d', 16), sign);
      s.at.forEach((v, i) => {
        if (!i) return; const [x, y] = place(i), [px, py] = place(front(i)), wrong = v > s.at[front(i)];
        limbs.append(K.path(`M${px} ${py}C${px} ${(py + y) / 2} ${x} ${(py + y) / 2} ${x} ${y}`, 'none', { stroke: wrong ? 'bad' : 'peach-d', 'stroke-width': wrong ? 9 : 11, 'stroke-linecap': 'round', ...(wrong ? { 'stroke-dasharray': '4 13' } : {}) }));
      });
    };
    const doorway = (s, r) => [282 + s.gone.indexOf(r) * 45, 408];
    const settle = (s) => folk.forEach((g, r) => { const out = s.gone.includes(r); g.style.scale = out ? '0.6' : ''; g.at(...(out ? doorway(s, r) : place(s.at.indexOf(r)))); });
    return {
      async draw(s, prev, i) {
        cur = s; if (!prev) { branches(s); settle(s); return; }
        const up = prev.at[i], down = prev.at[front(i)]; crowd.append(folk[up]); K.sfx('whoosh');
        const mid = { ...prev, at: trade(prev.at, i) };
        folk[up].move(...place(front(i)), 260); await folk[down].move(...place(i), 260); branches(mid);
        if (s.gone.length > prev.gone.length) { // the front one goes through the gate, and the last one takes the place
          K.sfx('coin'); const out = s.gone[s.gone.length - 1]; folk[out].style.scale = '0.6'; await folk[out].move(...doorway(s, out), 220);
          if (s.calls) await folk[s.at[0]].move(...place(0), 220);
        }
        branches(s); settle(s); if (!left(l, s)) { K.sfx('good'); await K.wait(300); }
      },
      where: (s, i) => [{ tap: place(i) }],
    };
  }

  function waterView(K, stage, l, act) {
    const BASE = 366, GROUND = 432, i = survey(l.tree), gap = Math.min(112, (BASE - 44) / (i.tall - 1)), at = (k) => (k < 0 ? [xOf(l, l.tree.root), GROUND + 4] : [xOf(l, k), BASE - (i.depth[k] - 1) * gap]);
    const limbs = K.g(), leaves = K.g(); stage.append(soil(K, GROUND), limbs, leaves); wood(K, limbs, l.tree, i, at, GROUND);
    const bushes = range(l.n).map((k) => { const g = K.g(...at(k)); leaves.append(g); return K.tap(g, () => act(k), `Bush ${k + 1}`); });
    const can = K.g(0, 0, K.path('M7 3 19-11 23-8 10 12Z', 'sky-d'), K.line(17, -13, 25, -7, 'sky-d', 4), K.path('M-11-1Q-24 4-11 11', 'none', { stroke: 'sky-d', 'stroke-width': 4 }), K.path('M-8-6Q-2-19 6-6', 'none', { stroke: 'sky-d', 'stroke-width': 4 }), K.rect(-13, -7, 23, 22, 'sky', 5), K.rect(3, -7, 7, 22, 'sky-d', 4)); can.style.pointerEvents = 'none'; stage.append(can);
    const by = (k) => { const [x, y] = at(k); return k < 0 ? [x - 2, y - 20] : [x + 4, y - 25]; };
    // The card: a tiny hedge numbered in the order it wants.
    const side = l.tree.root / (l.n - 1) > 0.5 ? 60 : 300, tiny = l.step === 3 ? [[0, 30, 1], [-20, 2, 2], [20, 2, 2], [-31, -27, 3], [31, -27, 3]] : [[0, 22, [2, 1, 2][l.step]], [-24, -16, [1, 2, 1][l.step]], [24, -16, [3, 2, 1][l.step]]];
    const card = K.tile({ x: side, y: 382, w: 100, h: 92, r: 12 }); tiny.slice(1).forEach(([x, y], k) => { const [px, py] = tiny[k > 1 ? k - 1 : 0]; card.append(K.line(px, py, x, y, 'peach-d', 5)); });
    tiny.forEach(([x, y, n]) => card.append(K.circle(x, y, l.step === 3 ? 12 : 14, 'sage'), K.text(x, y, n, { size: 17, weight: 700, fill: 'on' }))); stage.append(card);
    const dress = (s, k) => { const g = bushes[k], wet = s.wet[k], now = l.step && ready(l.step, l.tree, i, s.wet, k); K.clear(g); g.append(...leafy(K, wet ? 'sage' : now ? 'butter' : 'paper')); if (wet) g.append(K.art('drop', 0, 0, 24)); };
    const paint = (s) => { bushes.forEach((_, k) => dress(s, k)); can.at(...by(s.at)); };
    return {
      async draw(s, prev, k) {
        if (!prev) { paint(s); return; }
        const path = route(i, prev.at, k); K.sfx('tap');
        for (const p of path) { await can.move(...by(p), Math.min(150, 560 / path.length)); K.buzz(4); }
        if (s.wet[k]) { K.sfx('place'); paint(s); await bushes[k].pop(180); } else { K.sfx('no'); K.float(stage, at(k)[0], at(k)[1] + 34, 'not yet'); await bushes[k].shake(260); }
        if (!left(l, s)) { K.sfx('good'); await K.wait(300); }
      },
      where: (s, k) => [{ tap: at(k) }],
    };
  }

  function snailView(K, stage, l, act) {
    const BASE = 372, GROUND = 436, i = survey(l.tree), gap = (BASE - 58) / (i.tall - 1), at = (k) => [xOf(l, k), BASE - (i.depth[k] - 1) * gap], fog = l.step > 0;
    // One big hedge with a faint line for each height.
    const puffs = [...range(7).map((k) => [36 + k * 48, 34, 26]), ...range(6).flatMap((k) => [[30, 80 + k * 58, 22], [330, 80 + k * 58, 22]]), ...range(6).map((k) => [48 + k * 53, 396, 20])];
    const limbs = K.g(), knots = K.g(), herd = K.g(), rx = at(l.tree.root)[0];
    stage.append(soil(K, GROUND), K.line(rx, 396, rx, GROUND, 'peach-d', 18), ...puffs.map(([x, y, r]) => K.circle(x, y, r, 'sage')), K.rect(26, 28, 308, 372, 'sage', 26), ...range(i.tall).map((d) => K.line(24, BASE - d * gap, 336, BASE - d * gap, 'sage-d', 2, { 'stroke-dasharray': '2 8' })), limbs, knots, herd);
    const SHELL = ['rose', 'sky', 'lilac', 'peach'];
    let cur = null;
    const snails = l.snails.map((_, k) => {
      const c = SHELL[k], g = K.g(0, 0, K.circle(0, 0, 24, 'transparent'), K.line(14, -4, 11, -15, 'on', 2.4), K.line(18, -4, 20, -15, 'on', 2.4), K.path('M-22 16Q-20 9-12 9H7Q11 9 11 2V-3a5 5 0 0 1 10 0V7q0 9-9 9Z', 'butter'), K.circle(-4, -2, 14, `${c}-d`), K.circle(-5, -3, 13, c), K.circle(-5, -3, 7.5, 'none', { stroke: `${c}-d`, 'stroke-width': 3 }), K.circle(-5, -3, 2.4, `${c}-d`));
      herd.append(g); return K.tap(g, () => { if (cur.at[k] === l.tree.root) { K.sfx('no'); g.shake(); } else act(cur.at[k]); }, `Snail ${k + 1}`);
    });
    const spot = (s, k) => { const [x, y] = at(s.at[k]), same = range(s.at.length).filter((m) => s.at[m] === s.at[k]), q = same.indexOf(k) - (same.length - 1) / 2; return [x + q * 22, y - 8 - Math.abs(q) * 4]; };
    const paint = (s) => {
      const known = new Set(fog ? [...l.snails, ...s.slid, ...s.slid.map((x) => i.up[x])] : range(l.n)), used = new Set(s.slid);
      wood(K, limbs, l.tree, i, at, fog && !known.has(l.tree.root) ? at(l.tree.root)[1] : 400, (c) => !fog || used.has(c)); if (fog && !known.has(l.tree.root)) limbs.firstChild.remove();
      K.clear(knots); known.forEach((k) => knots.append(K.circle(...at(k), 15, 'sage-d'), K.circle(at(k)[0], at(k)[1] - 1, 12, 'paper')));
      snails.forEach((g, k) => g.at(...spot(s, k)));
    };
    return {
      async draw(s, prev, a) {
        cur = s; if (!prev) { paint(s); return; }
        K.sfx('whoosh'); const now = range(s.at.length).map((k) => spot(s, k)), held = snails.map((g) => [g.x0, g.y0]); paint(s);
        snails.forEach((g, k) => { g.at(...held[k]); g.move(...now[k], 320); }); await K.wait(330);
        if (!left(l, s)) { K.sfx('good'); snails.forEach((g) => g.pop(260)); await K.wait(320); } else if (new Set(s.at).size < new Set(prev.at).size) K.sfx('place');
      },
      where: (s, a) => [{ tap: spot(s, s.at.indexOf(a)) }],
    };
  }

  ODD.job(job);
}
})();
(() => {
// Garden Maze: walk it, fill it, trim it, dye it, search it. Going wrong is fine, going over the same ground is not.
{
  const { ODD } = globalThis;
  const range = (n) => [...Array(n).keys()];
  const coins = (total, par, slack) => (total <= par ? 3 : total <= par + slack ? 2 : 1);
  const play = (R, l, moves) => moves.reduce((s, m) => (R.over(l, s) ? s : R.act(l, s, m)), R.init(l));

  // ---- 1. The hedge walk. No rings, so there is one way between any two squares. --------------------------------
  const MW = 5, MH = 6;
  const rooted = (l) => { // parent and depth of every square, seen from the gate
    const up = {}, deep = { [l.gate]: 0 }, order = [l.gate], next = {};
    for (const [a, b] of l.paths) { (next[a] ||= []).push(b); (next[b] ||= []).push(a); }
    for (const c of order) for (const o of next[c] || []) if (deep[o] === undefined) { deep[o] = deep[c] + 1; up[o] = c; order.push(o); }
    return { up, deep, order };
  };
  const route = (t, a, b) => {
    const head = [a], tail = [b];
    while (a !== b) { if (t.deep[a] >= t.deep[b]) { a = t.up[a]; head.push(a); } else { b = t.up[b]; tail.push(b); } }
    return [...head, ...tail.reverse().slice(1)];
  };
  // Fewest steps still to come: every path in and out, less the way that is never walked back.
  const walkLeft = (l, at, left) => {
    if (!left.length && (!l.home || at === l.gate)) return 0;
    const t = rooted(l), ends = new Set([at, ...left, ...(l.home ? [l.gate] : [])]), below = {};
    let used = 0;
    for (const c of t.order.slice().reverse()) {
      below[c] = (below[c] || 0) + (ends.has(c) ? 1 : 0);
      if (c === l.gate) continue;
      if (below[c] && below[c] < ends.size) used += 1;
      below[t.up[c]] = (below[t.up[c]] || 0) + below[c];
    }
    return 2 * used - (l.home ? t.deep[at] : Math.max(...left.map((f) => route(t, at, f).length - 1)));
  };
  const walk = {
    make(rng, step) {
      const all = range(MW * MH).flatMap((c) => [...(c % MW < MW - 1 ? [[c, c + 1]] : []), ...(c + MW < MW * MH ? [[c, c + MW]] : [])]);
      for (;;) {
        const g = range(MW * MH), top = (x) => { while (g[x] !== x) x = g[x]; return x; }, open = [];
        for (const [a, b] of rng.shuffle(all)) if (top(a) !== top(b)) { g[top(a)] = top(b); open.push([a, b]); }
        const gate = MW * (MH - 1) + rng.int(0, MW - 1), home = step < 3, t = rooted({ gate, paths: open });
        const ends = range(MW * MH).filter((c) => t.deep[c] >= 3 && open.filter((p) => p.includes(c)).length === 1), want = [3, 4, 5, 6][step];
        if (ends.length < want) continue;
        const flowers = rng.sample(ends, want), keep = new Set(flowers.flatMap((c) => route(t, gate, c)));
        const l = { gate, home, paths: open.filter((p) => p.every((c) => keep.has(c))), flowers };
        l.par = walkLeft(l, gate, flowers);
        if (l.paths.length < [9, 12, 15, 16][step]) continue;
        if (step && play(walk, l, walk.naive(l)).steps < l.par + 2) continue;
        return l;
      }
    },
    init: (l) => ({ at: l.gate, left: l.flowers.slice(), steps: 0, walks: {} }),
    act(l, s, c) {
      if (c === s.at || !(s.left.includes(c) || (l.home && c === l.gate))) return s;
      const t = rooted(l), way = route(t, s.at, c), walks = { ...s.walks };
      way.slice(1).forEach((b, i) => { const k = t.up[b] === way[i] ? b : way[i]; walks[k] = (walks[k] || 0) + 1; });
      return { at: c, left: s.left.filter((f) => f !== c), steps: s.steps + way.length - 1, walks };
    },
    over: (l, s) => !s.left.length && (!l.home || s.at === l.gate),
    tips: (l, s) => coins(s.steps + walkLeft(l, s.at, s.left), l.par, Math.max(2, l.par * 0.12)),
    text: (l, s) => `${s.steps} steps, best is ${l.par}`,
    moves: (l, s) => (s.left.length ? s.left : [l.gate]),
    naive(l) { // whichever flower is nearest now
      const t = rooted(l), left = l.flowers.slice(), out = []; let at = l.gate;
      while (left.length) { left.sort((a, b) => route(t, at, a).length - route(t, at, b).length || a - b); at = left.shift(); out.push(at); }
      return l.home ? [...out, l.gate] : out;
    },
    view(K, stage, l, act) {
      const spot = (c) => [52 + (c % MW) * 64, 48 + Math.floor(c / MW) * 71], t = rooted(l), used = new Set(l.paths.flat()), [gx, gy] = spot(l.gate);
      stage.append(K.rect(10, 10, 340, 440, 'sage', 22));
      for (const c of range(MW * MH)) if (!used.has(c)) { const [x, y] = spot(c); stage.append(K.el('g', { opacity: 0.38 }, K.circle(x - 11, y + 5, 11, 'sage-d'), K.circle(x + 11, y + 6, 11, 'sage-d'), K.circle(x, y - 6, 13, 'sage-d'))); }
      const lay = (dy, fill, w) => { for (const [a, b] of l.paths) { const [x, y] = spot(a), [p, q] = spot(b); stage.append(K.line(x, y + dy, p, q + dy, fill, w)); } stage.append(K.line(gx, gy + dy, gx, 424, fill, w)); };
      lay(4, 'sage-d', 44); lay(0, 'paper', 42);
      const mud = K.g(), string = K.g(), beds = K.g(), gate = K.g(gx, gy);
      stage.append(mud, string, K.rect(gx - 30, 416, 9, 34, 'peach-d', 3), K.rect(gx + 21, 416, 9, 34, 'peach-d', 3), K.rect(gx - 34, 440, 68, 9, 'peach', 4), gate, beds);
      const who = K.g(gx, gy, K.person(3, 0, 0, 40)); who.setAttribute('pointer-events', 'none'); stage.append(who);
      if (l.home) K.tap(gate, () => act(l.gate), 'The gate');
      const plots = l.flowers.map((c, i) => { const n = K.g(...spot(c)); beds.append(n); return K.tap(n, () => act(c), `Flower ${i + 1}`); });
      const trail = (walks) => {
        K.clear(mud); K.clear(string);
        for (const k in walks) {
          const [x, y] = spot(+k), [p, q] = spot(t.up[k]), flat = y === q ? 1 : 0, n = walks[k];
          if (n > 2) { mud.append(K.line(x, y, p, q, 'peach-d', 34)); for (const u of [0.25, 0.5, 0.75]) mud.append(K.circle(x + (p - x) * u + (flat ? 0 : 9), y + (q - y) * u + (flat ? 9 : 0), 3.5, 'soft'), K.circle(x + (p - x) * u - (flat ? 5 : 10), y + (q - y) * u - (flat ? 10 : 5), 2.6, 'soft')); }
          for (const side of n > 1 ? [-6, 6] : [0]) string.append(K.line(x + (flat ? 0 : side), y + (flat ? side : 0), p + (flat ? 0 : side), q + (flat ? side : 0), 'lilac-d', 4.5));
        }
      };
      const paint = (s) => {
        trail(s.walks); who.at(...spot(s.at));
        K.clear(gate); gate.append(K.circle(0, 0, 25, l.home && !s.left.length && s.at !== l.gate ? 'butter' : 'transparent'));
        plots.forEach((n, i) => { K.clear(n); n.append(K.circle(0, 0, 25, 'transparent'), s.left.includes(l.flowers[i]) ? K.art('flower', 0, 0, 50) : K.circle(0, 12, 4, 'sage')); });
      };
      return {
        async draw(s, prev, c) {
          if (!prev) return paint(s);
          const way = route(t, prev.at, c), walks = { ...prev.walks }, ms = Math.max(36, Math.min(110, 600 / way.length));
          for (let i = 1; i < way.length; i++) {
            const k = t.up[way[i]] === way[i - 1] ? way[i] : way[i - 1]; walks[k] = (walks[k] || 0) + 1;
            await who.move(...spot(way[i]), ms); trail(walks);
          }
          K.sfx(c === l.gate ? 'place' : 'good'); paint(s);
          return undefined;
        },
        where: (s, c) => [{ tap: spot(c) }],
      };
    },
  };

  // ---- 2. Statues tied on one string: only the last one can come off. ----------------------------------------
  const clash = (r, c, q, k) => c === k || Math.abs(c - k) === Math.abs(r - q);
  const free = (put, c) => put.every((k, q) => !clash(put.length, c, q, k));
  const fits = (n, put) => put.length === n || range(n).some((c) => free(put, c) && fits(n, [...put, c]));
  const sound = (n, put) => { let p = put.length; while (!fits(n, put.slice(0, p))) p--; return p; }; // how many can stay
  const lawn = {
    make(rng, step) {
      const n = [4, 5, 6, 7][step], k = [0, 3, 4, 5][step], back = step;
      for (;;) {
        const put = [];
        while (put.length < k) { const o = range(n).filter((c) => free(put, c)); if (!o.length) break; put.push(rng.pick(o)); }
        if (put.length < k || (step === 3 && !range(n).some((c) => free(put, c)))) continue;
        const keep = sound(n, put); if (k - keep !== back) continue;
        const l = { n, start: put, keep, par: k - keep + n - keep };
        if (step && (lawn.naive(l).length <= l.par || lawn.naive(l).length > 70)) continue;
        return l;
      }
    },
    init: (l) => ({ put: l.start.slice(), moves: 0 }),
    act(l, s, c) { // a column to stand the next statue in, or -1 to lift the last one
      if (c === -1) return s.put.length && s.put.length < l.n ? { put: s.put.slice(0, -1), moves: s.moves + 1 } : s;
      if (!(c >= 0 && c < l.n) || s.put.length >= l.n || !free(s.put, c)) return s;
      return { put: [...s.put, c], moves: s.moves + 1 };
    },
    over: (l, s) => s.put.length === l.n,
    tips(l, s) { const p = sound(l.n, s.put); return coins(s.moves + s.put.length - p + l.n - p, l.par, 2); },
    text: (l, s) => `${s.moves} ${s.moves === 1 ? 'move' : 'moves'}, best is ${l.par}`,
    moves: (l) => [-1, ...range(l.n)],
    naive(l) { // first free square from the left, and one step back when there is none
      const put = l.start.slice(), out = []; let from = 0;
      while (put.length < l.n && out.length < 400) {
        const c = range(l.n).find((x) => x >= from && free(put, x));
        if (c === undefined) { from = put.length ? put.pop() + 1 : 0; if (from) out.push(-1); } else { put.push(c); out.push(c); from = 0; }
      }
      return out;
    },
    view(K, stage, l, act) {
      const n = l.n, size = 332 / n, left = 14, top = 20, mid = (r, c) => [left + size * (c + 0.5), top + size * (r + 0.5)];
      const statue = (s) => K.el('g', { transform: `scale(${s / 48})` }, K.rect(-14, 13, 28, 8, 'paper-d', 2), K.path('M-10 13Q-14-4-5-6H5Q14-4 10 13Z', 'lilac'), K.path('M2-6H5Q14-4 10 13H3Z', 'lilac-d'), K.circle(0, -13, 8, 'lilac'), K.path('M1-21A8 8 0 0 1 1-5Q6-13 1-21Z', 'lilac-d'));
      let now = null;
      stage.append(K.rect(left - 4, top - 4, 340, 340, 'sage-d', 14));
      const beds = range(n * n).map((i) => {
        const r = Math.floor(i / n), c = i % n, t = K.tile({ x: mid(r, c)[0], y: mid(r, c)[1], w: size - 4, h: size - 4, depth: 0, r: 8, fill: 'sage' });
        stage.append(K.tap(t, () => act(r === now.put.length ? c : r === now.put.length - 1 && c === now.put[r] ? -1 : -9), `Row ${r + 1}, square ${c + 1}`));
        return t;
      });
      const top2 = K.g(); top2.setAttribute('pointer-events', 'none');
      const tray = K.g(180, 408); stage.append(K.rect(14, 378, 332, 64, 'well', 18), tray, top2);
      const paint = (s) => {
        now = s; K.clear(top2); K.clear(tray);
        const row = s.put.length, stuck = row < n && !range(n).some((c) => free(s.put, c));
        beds.forEach((t, i) => {
          const r = Math.floor(i / n), c = i % n, here = s.put[r] === c, seen = !here && s.put.some((k, q) => (q === r ? true : clash(r, c, q, k)));
          t.set({ fill: here ? 'paper' : r === row && !seen ? 'butter' : r === row && stuck ? 'rose' : 'sage', dim: seen && !(r === row && stuck) });
          if (seen) t.firstChild.append(K.path('M-7-7 7 7M7-7-7 7', 'none', { stroke: 'soft', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
          if (r === row && !seen) t.firstChild.append(K.circle(0, 0, 7, 'butter-d'));
        });
        if (row > 1) top2.append(K.path(`M${s.put.map((c, r) => mid(r, c).join(' ')).join('L')}`, 'none', { stroke: 'lilac-d', 'stroke-width': 3, 'stroke-dasharray': '2 7', 'stroke-linecap': 'round' }));
        s.put.forEach((c, r) => {
          const g = K.g(...mid(r, c), statue(size * 0.86)); top2.append(g);
          if (r === row - 1 && row < n) g.append(K.circle(size * 0.34, -size * 0.32, 11, 'butter'), K.path(`M${size * 0.34} ${-size * 0.32 + 6}v-11m-5 5l5-5 5 5`, 'none', { stroke: 'on', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        });
        range(n - row).forEach((i) => tray.append(K.g((i - (n - row - 1) / 2) * 46, 2, statue(46))));
        if (row === n) tray.append(K.path('M-16 0-4 12 18-12', 'none', { stroke: 'good', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      };
      return {
        async draw(s, prev, c) {
          paint(s); if (!prev) return undefined;
          if (c < 0) { K.sfx('soft'); return K.wait(160); }
          K.sfx('place');
          // It looks along every line it can see.
          const r = s.put.length - 1, [x, y] = mid(r, c), look = K.g();
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
            const len = Math.min(dx > 0 ? n - 1 - c : dx < 0 ? c : 9, dy > 0 ? n - 1 - r : dy < 0 ? r : 9);
            if (len > 0) look.append(K.line(x, y, x + dx * len * size, y + dy * len * size, 'lilac-d', 5, { opacity: 0.55 }));
          }
          top2.prepend(look); await K.wait(240); await look.out(160);
          return undefined;
        },
        where: (s, c) => [{ tap: c < 0 ? mid(s.put.length - 1, s.put[s.put.length - 1]) : mid(s.put.length, c) }],
      };
    },
  };

  // ---- 3. The climbing rose: snip low, and everything above comes away. ---------------------------------------
  const vine = (l) => { const kids = l.stems.map(() => []), sum = [0]; l.stems.forEach((s, i) => { if (i) { kids[s.up].push(i); sum[i] = sum[s.up] + s.need; } }); return { kids, sum }; };
  const buds = (l, cut) => { // buds still on each stem: those that can open, and those that never will
    const { kids, sum } = vine(l), on = [], live = l.stems.map(() => 0), dry = live.slice();
    l.stems.forEach((s, i) => { on[i] = !i || (on[s.up] && !cut.includes(i)); });
    for (let i = l.stems.length - 1; i > 0; i--) { if (on[i] && !kids[i].length) (sum[i] <= l.water ? live : dry)[i] += 1; live[l.stems[i].up] += live[i]; dry[l.stems[i].up] += dry[i]; }
    return { kids, sum, on, live, dry };
  };
  const lowest = (b) => { const out = [], go = (i) => { if (!b.dry[i]) return; if (i && !b.live[i]) out.push(i); else b.kids[i].forEach(go); }; go(0); return out; };
  const rose = {
    make(rng, step) {
      const tips = [6, 7, 8, 8][step], deep = [2, 3, 3, 4][step];
      for (;;) {
        const stems = [{ up: -1, need: 0 }];
        const add = (up, t, left) => {
          const c = left === 1 ? t : Math.min(t, rng.int(2, 3)), at = [...rng.sample(range(t - 1).map((i) => i + 1), c - 1).sort((a, b) => a - b), t];
          at.map((v, i) => v - (i ? at[i - 1] : 0)).forEach((p) => { const i = stems.push({ up, need: rng.int(1, p > 1 ? (step ? 5 : 9) : 6) }) - 1; if (p > 1) add(i, p, left - 1); });
        };
        add(0, tips, deep);
        const l = { stems, water: step ? rng.int(6, 13) : rng.int(5, 8), wet: step === 0, noUndo: true }, b = buds(l, []), low = lowest(b);
        if (b.kids.some((k) => k.length > 3) || b.live[0] < 2 || low.length !== [2, 3, 3, 3][step] || b.dry[0] - low.length < [2, 2, 2, 3][step]) continue;
        const late = low.filter((i) => b.sum[i] <= l.water).length; // stems that look fine until you add what is still to come
        if (step < 2 ? late : late < step - 1) continue;
        l.par = low.length; l.dry = b.dry[0];
        return l;
      }
    },
    init: () => ({ cut: [], snips: 0, lost: 0 }),
    act(l, s, i) {
      if (!(i > 0 && i < l.stems.length)) return s;
      const b = buds(l, s.cut); if (!b.on[i] || b.live[i] + b.dry[i] === 0) return s;
      return { cut: [...s.cut, i], snips: s.snips + 1, lost: s.lost + b.live[i] };
    },
    over: (l, s) => { const b = buds(l, s.cut); return !b.dry[0] || !b.live[0]; },
    won: (l, s) => buds(l, s.cut).live[0] > 0,
    tips: (l, s) => { const b = buds(l, s.cut); return !b.live[0] ? 0 : s.lost ? 1 : coins(s.snips + lowest(b).length, l.par, 1); },
    text: (l, s) => `${s.snips} ${s.snips === 1 ? 'snip' : 'snips'}, best is ${l.par}`,
    moves: (l) => range(l.stems.length),
    naive: (l) => { const { kids, sum } = vine(l); return range(l.stems.length).filter((i) => i && !kids[i].length && sum[i] > l.water); }, // one bad bud at a time
    view(K, stage, l, act) {
      const { kids, sum } = vine(l), deepOf = (i) => (i ? 1 + deepOf(l.stems[i].up) : 0), deep = Math.max(...l.stems.map((_, i) => deepOf(i))), tips = range(l.stems.length).filter((i) => i && !kids[i].length);
      const gap = Math.min(54, 336 / tips.length), size = Math.min(44, gap - 3), xs = [];
      for (let i = l.stems.length - 1; i >= 0; i--) xs[i] = kids[i].length ? (xs[kids[i][0]] + xs[kids[i][kids[i].length - 1]]) / 2 : 180 + (tips.indexOf(i) - (tips.length - 1) / 2) * gap;
      xs[0] = 180;
      const spot = (i) => [xs[i], 402 - (deepOf(i) * 316) / deep];
      stage.append(K.rect(10, 10, 340, 440, 'well', 20));
      for (const x of range(5)) stage.append(K.line(44 + x * 68, 22, 44 + x * 68, 398, 'line', 2, { opacity: 0.35 }));
      for (const y of range(5)) stage.append(K.line(22, 46 + y * 80, 338, 46 + y * 80, 'line', 2, { opacity: 0.35 }));
      const plant = K.g(); stage.append(plant);
      stage.append(K.path('M146 412H214L207 448H153Z', 'peach'), K.path('M190 412H214L207 448H188Z', 'peach-d'), K.rect(140, 400, 80, 14, 'peach', 5));
      // The can, with the drops it gives to each bud.
      stage.append(K.g(66, 420, K.path('M22-2 40-20 45-15 24 14Z', 'sky-d'), K.path('M-22-8Q-44-6-24 14', 'none', { stroke: 'sky-d', 'stroke-width': 6 }), K.rect(-26, -22, 50, 46, 'sky', 8), K.rect(-26, -26, 50, 9, 'sky-d', 4), K.text(-1, 5, l.water, { size: 25, weight: 700, fill: 'on' })));
      const bud = (open, dry) => (open ? K.el('g', {}, ...range(5).map((k) => K.circle(8 * Math.sin(k * 1.257), -8 * Math.cos(k * 1.257), 7, 'rose')), K.circle(0, 0, 5.5, 'butter'))
        : K.el('g', {}, K.path('M0-14Q11-3 6 8H-6Q-11-3 0-14Z', dry ? 'paper-d' : 'rose'), K.path('M0-14Q11-3 6 8H1Q5-3 0-14Z', dry ? 'soft' : 'rose-d'), K.path('M-9 0Q-7 11 0 11T9 0Q5 5 0 4T-9 0Z', dry ? 'soft' : 'sage-d')));
      const parts = [];
      for (let i = l.stems.length - 1; i > 0; i--) {
        const [x, y] = spot(i), [p, q] = spot(l.stems[i].up), g = K.g(), stem = K.path(`M${p} ${q}C${p} ${(y + q) / 2} ${x} ${(y + q) / 2} ${x} ${y}`, 'none', { stroke: 'sage-d', 'stroke-width': 8, 'stroke-linecap': 'round' });
        const top = K.g(x, y - size / 2 - 13), disc = K.tile({ x, y, w: size, h: size, r: size / 2, depth: 3, fill: 'sky', label: l.stems[i].need, size: 19 });
        g.append(stem, top, K.tap(disc, () => act(i), `Stem ${i}, ${l.stems[i].need} drops`)); plant.append(g); parts[i] = { g, stem, top, disc };
      }
      const paint = (s) => {
        const b = buds(l, s.cut), end = rose.over(l, s);
        parts.forEach((o, i) => {
          o.g.style.display = b.on[i] ? '' : 'none'; if (!b.on[i]) return;
          const wet = sum[i] <= l.water;
          o.stem.setAttribute('stroke', K.c(end || l.wet ? (wet ? 'sky-d' : 'peach-d') : 'sage-d')); o.disc.set({ fill: l.wet && !wet ? 'peach' : 'sky' });
          K.clear(o.top); if (!kids[i].length) o.top.append(bud(end && wet, l.wet && !wet));
        });
      };
      return {
        async draw(s, prev, i) {
          if (!prev) return paint(s);
          const was = buds(l, prev.cut), down = range(l.stems.length).filter((j) => { for (let k = j; k > 0; k = l.stems[k].up) if (k === i) return was.on[j]; return false; });
          K.sfx(s.lost > prev.lost ? 'no' : 'whoosh');
          for (const j of down) if (!kids[j].length && sum[j] <= l.water) { K.clear(parts[j].top); parts[j].top.append(bud(true)); }
          if (s.lost > prev.lost) K.float(stage, Math.max(70, Math.min(290, xs[i])), Math.max(60, spot(i)[1] - 40), 'could flower', 'bad');
          await Promise.all(down.map((j) => { parts[j].g.fade(0, 440); return parts[j].g.move(0, 90, 440); }));
          paint(s); if (rose.over(l, s) && s.lost < l.stems.length) { K.sfx('good'); await K.wait(300); }
          return undefined;
        },
        where: (s, i) => [{ tap: spot(i) }],
      };
    },
  };

  // ---- 4. The ponds: a drop of dye runs through every joined square of one colour. ----------------------------
  const PW = 6, PH = 7;
  const beside = (c) => [...(c % PW ? [c - 1] : []), ...(c % PW < PW - 1 ? [c + 1] : []), ...(c >= PW ? [c - PW] : []), ...(c < PW * (PH - 1) ? [c + PW] : [])];
  const patch = (touch, pink, p) => { // all patches joined to p, as bits
    const same = (pink >> p) & 1 ? pink : ~pink, todo = [p]; let seen = 1 << p;
    while (todo.length) for (let m = touch[todo.pop()] & same & ~seen; m; m &= m - 1) { const b = 31 - Math.clz32(m & -m); seen |= 1 << b; todo.push(b); }
    return seen;
  };
  const flips = (touch, pink) => { const out = []; let done = 0; touch.forEach((_, p) => { if ((done >> p) & 1) return; const c = patch(touch, pink, p); done |= c; out.push(pink ^ c); }); return out; };
  // With two colours it is best to keep dropping in one spot: each drop takes in the next ring of patches. The last drop must leave it blue.
  const dropsLeft = (touch, pink) => {
    let done = 0, total = 0;
    for (let p = 0; p < touch.length; p++) {
      if ((done >> p) & 1) continue;
      let pool = 0, least = Infinity;
      for (let v = p; v < touch.length; v++) {
        if (v > p && !((pool >> v) & 1)) continue;
        let area = patch(touch, pink, v), rim = area, k = 0;
        for (;;) {
          let near = 0; for (let m = rim; m; m &= m - 1) near |= touch[31 - Math.clz32(m & -m)];
          near &= ~area; if (!near) break;
          rim = 0; while (near) { const q = patch(touch, pink, 31 - Math.clz32(near & -near)); rim |= q; near &= ~q; }
          area |= rim; k += 1;
        }
        pool = area; least = Math.min(least, k + (k % 2 === ((pink >> v) & 1) ? 0 : 1));
      }
      done |= pool; total += least;
    }
    return total;
  };
  const pond = {
    make(rng, step) {
      const all = range(PW * PH);
      for (;;) {
        const cell = all.map(() => -1);
        if (!step) {
          for (const p of range(4)) {
            const near = (c) => all.some((o) => cell[o] >= 0 && cell[o] !== p && Math.abs((o % PW) - (c % PW)) < 2 && Math.abs(Math.floor(o / PW) - Math.floor(c / PW)) < 2);
            let spots = all.filter((c) => cell[c] < 0 && !near(c));
            for (let k = rng.int(4, 7); k > 0 && spots.length; k--) { const c = rng.pick(spots); cell[c] = p; spots = all.filter((o) => cell[o] < 0 && !near(o) && beside(o).some((q) => cell[q] === p)); }
          }
          if (range(4).some((p) => cell.filter((v) => v === p).length < 4)) continue;
          return { cell, touch: [0, 0, 0, 0], pink: 15, par: 4, patches: 4 };
        }
        const seeds = rng.sample(all, [12, 15, 22][step - 1]).map((c) => ({ x: c % PW, y: Math.floor(c / PW), pink: rng.chance(0.55) })), dry = new Set(rng.sample(all, rng.int(3, 5)));
        const tint = all.map((c) => { let best = null, far = 99; for (const s of seeds) { const d = Math.abs(s.x - (c % PW)) + Math.abs(s.y - Math.floor(c / PW)) + rng() * 0.8; if (d < far) { far = d; best = s; } } return best.pink; });
        let n = 0; const start = [];
        for (const c of all) {
          if (dry.has(c) || cell[c] >= 0) continue;
          const todo = [c]; cell[c] = n; start.push(tint[c]);
          while (todo.length) for (const o of beside(todo.pop())) if (!dry.has(o) && cell[o] < 0 && tint[o] === tint[c]) { cell[o] = n; todo.push(o); }
          n += 1;
        }
        const pinks = start.filter(Boolean).length;
        if (n > [9, 11, 17][step - 1] || pinks < [4, 5, 7][step - 1]) continue;
        const touch = range(n).map(() => 0); all.forEach((c) => beside(c).forEach((o) => { if (cell[c] >= 0 && cell[o] >= 0 && cell[c] !== cell[o]) touch[cell[c]] |= 1 << cell[o]; }));
        const pink = start.reduce((m, v, i) => m | (v ? 1 << i : 0), 0), par = dropsLeft(touch, pink);
        if (par !== step + 1 || pinks < par + 2) continue;
        if (step === 3) { // joining the most at once must not be enough
          let m = pink, k = 0; const parts = (v) => flips(touch, v).length;
          while (m && k < 9) { m = parts(m) === 1 ? 0 : flips(touch, m).sort((a, b) => parts(a) - parts(b))[0]; k += 1; }
          if (k <= par) continue;
        }
        return { cell, touch, pink, par, patches: pinks };
      }
    },
    init: (l) => ({ pink: l.pink, drops: 0 }),
    act: (l, s, c) => (l.cell[c] >= 0 ? { pink: s.pink ^ patch(l.touch, s.pink, l.cell[c]), drops: s.drops + 1 } : s),
    over: (l, s) => s.pink === 0,
    tips: (l, s) => coins(s.drops + dropsLeft(l.touch, s.pink), l.par, 1),
    text: (l, s) => `${s.drops} ${s.drops === 1 ? 'drop' : 'drops'}, best is ${l.par}`,
    moves: (l) => range(l.touch.length).map((p) => l.cell.indexOf(p)),
    naive: (l) => range(l.touch.length).filter((p) => (l.pink >> p) & 1).map((p) => l.cell.indexOf(p)), // each pink patch by itself
    view(K, stage, l, act) {
      const S = 56, spot = (c) => [40 + (c % PW) * S, 62 + Math.floor(c / PW) * S], isPink = (s, c) => ((s.pink >> l.cell[c]) & 1) === 1;
      stage.append(K.rect(6, 28, 348, 404, 'sage-d', 20));
      const cells = l.cell.map((p, c) => {
        const g = K.g(...spot(c)); stage.append(g);
        if (p < 0) { g.append(K.art('bush', 0, 0, 56)); return null; }
        return K.tap(g, () => act(c), `Water, row ${Math.floor(c / PW) + 1}, square ${(c % PW) + 1}`);
      });
      const banks = K.g(); banks.setAttribute('pointer-events', 'none'); stage.append(banks);
      const tint = (c, pink) => {
        const g = cells[c]; K.clear(g); g.append(K.rect(-28.5, -28.5, 57, 57, pink ? 'rose' : 'sky', 0));
        if (pink) g.append(...[[-10, -8], [9, -2], [-4, 11]].map(([x, y]) => K.circle(x, y, 4, 'rose-d')));
        else g.append(K.path('M-16-4q4-5 8 0t8 0 8 0M-8 9q4-5 8 0t8 0', 'none', { stroke: 'sky-d', 'stroke-width': 3, 'stroke-linecap': 'round' }));
      };
      const shore = (s) => { // a bank wherever two squares are not joined
        K.clear(banks);
        const kind = (c) => (l.cell[c] < 0 ? 'grass' : isPink(s, c) ? 'pink' : 'blue');
        l.cell.forEach((p, c) => {
          const [x, y] = spot(c), draw = (d) => banks.append(K.path(d, 'none', { stroke: 'stage', 'stroke-width': 5, 'stroke-linecap': 'round' }));
          if (c % PW < PW - 1 && kind(c) !== kind(c + 1)) draw(`M${x + 28} ${y - 28}v56`);
          if (c < PW * (PH - 1) && kind(c) !== kind(c + PW)) draw(`M${x - 28} ${y + 28}h56`);
        });
      };
      const paint = (s) => { l.cell.forEach((p, c) => { if (p >= 0) tint(c, isPink(s, c)); }); shore(s); };
      return {
        async draw(s, prev, c) {
          if (!prev) return paint(s);
          K.sfx(isPink(s, c) ? 'tap' : 'whoosh');
          const seen = new Set([c]); let ring = [c];
          while (ring.length) { // the dye spreads one square at a time
            ring.forEach((o) => tint(o, isPink(s, o))); await K.wait(45);
            ring = [...new Set(ring.flatMap(beside))].filter((o) => !seen.has(o) && l.cell[o] >= 0 && isPink(prev, o) === isPink(prev, c)); ring.forEach((o) => seen.add(o));
          }
          paint(s); if (!s.pink) { K.sfx('good'); await K.wait(250); }
          return undefined;
        },
        where: (s, c) => [{ tap: spot(c) }],
      };
    },
  };

  // ---- 5. Friends on the lawn: each tap, one of them looks one step further all around. ------------------------
  const GW = 8, GH = 10;
  const reach = (l, from) => {
    const d = Array(GW * GH).fill(99), todo = [from], shut = new Set(l.hedge); d[from] = 0;
    for (const c of todo) for (const o of [c % GW ? c - 1 : -1, c % GW < GW - 1 ? c + 1 : -1, c - GW, c + GW]) if (o >= 0 && o < GW * GH && !shut.has(o) && d[o] === 99) { d[o] = d[c] + 1; todo.push(o); }
    return d;
  };
  const ground = (ds, r) => { let n = 0; for (let c = 0; c < GW * GH; c++) for (let i = 0; i < r.length; i++) if (ds[i][c] <= r[i]) { n += 1; break; } return n; };
  const met = (l, ds, r) => {
    const pair = (i, j) => ds[i][l.who[j]] <= r[i] + r[j];
    return l.who.length === 2 ? pair(0, 1) : pair(0, 1) + pair(0, 2) + pair(1, 2) > 1;
  };
  // Least ground in the end, if nobody can take back what they have trampled.
  const leastGround = (l, ds, r) => {
    const far = (i, j) => ds[i][l.who[j]]; let best = Infinity;
    if (met(l, ds, r)) return ground(ds, r);
    for (let a = r[0]; a <= r[0] + 14; a++) {
      if (l.who.length === 2) { best = Math.min(best, ground(ds, [a, Math.max(r[1], far(0, 1) - a)])); continue; }
      for (let b = r[1]; b <= r[1] + 12; b++) {
        const x = far(0, 2) - a, y = far(1, 2) - b;
        best = Math.min(best, ground(ds, [a, b, Math.max(r[2], a + b >= far(0, 1) ? Math.min(x, y) : Math.max(x, y))]));
      }
    }
    return best;
  };
  const search = (l, ds, pick) => { const r = l.who.map(() => 0); for (let k = 0; !met(l, ds, r) && k < 60; k++) r[pick(r, k)] += 1; return r; };
  const friends = {
    make(rng, step) {
      const n = step === 3 ? 3 : 2;
      for (;;) {
        const spots = rng.shuffle(range(GW * GH)), l = { who: spots.slice(0, n), hedge: spots.slice(n, n + [8, 18, 22, 18][step]), faces: rng.sample(range(12), n) };
        const ds = l.who.map((c) => reach(l, c)), far = l.who.flatMap((_, i) => l.who.slice(i + 1).map((c) => ds[i][c]));
        const [lo, hi] = [[6, 7], [7, 9], [9, 12], [6, 11]][step]; if (far.some((d) => d < lo || d > hi)) continue;
        l.par = leastGround(l, ds, l.who.map(() => 0));
        const cost = (pick) => ground(ds, search(l, ds, pick)); l.solo = Math.min(...l.who.map((_, i) => cost(() => i)));
        const thin = (r) => { const more = r.map((_, i) => ground(ds, r.map((v, j) => v + (i === j ? 1 : 0)))); return more.indexOf(Math.min(...more)); };
        if (l.solo < l.par * (n > 2 ? 1.25 : 1.4)) continue;
        if (step && l.who.some((_, i) => cost((r, k) => (k + i) % n) <= l.par)) continue; // taking turns is not enough
        if ((step === 1 || step === 2) && cost(thin) > l.par) continue;
        if (step === 2) { const r = search(l, ds, thin); if (Math.abs(r[0] - r[1]) < 3) continue; }
        return l;
      }
    },
    init: (l) => ({ r: l.who.map(() => 0) }),
    act(l, s, i) {
      if (!(i >= 0 && i < l.who.length)) return s;
      const d = reach(l, l.who[i]); if (!d.includes(s.r[i] + 1)) return s;
      return { r: s.r.map((v, j) => v + (i === j ? 1 : 0)) };
    },
    over: (l, s) => met(l, l.who.map((c) => reach(l, c)), s.r),
    tips: (l, s) => coins(leastGround(l, l.who.map((c) => reach(l, c)), s.r), l.par, l.par * 0.14),
    text: (l, s) => `${ground(l.who.map((c) => reach(l, c)), s.r)} squares trampled, best is ${l.par}`,
    moves: (l) => range(l.who.length),
    naive: (l) => { const ds = l.who.map((c) => reach(l, c)), go = (i) => Array(Math.max(...ds[i].filter((d) => d < 99))).fill(i); return go(0); }, // one looks, the rest wait
    view(K, stage, l, act) {
      const S = 42, spot = (c) => [33 + (c % GW) * S, 41 + Math.floor(c / GW) * S], TINT = ['lilac', 'peach', 'sky'], ds = l.who.map((c) => reach(l, c)), shut = new Set(l.hedge);
      let now = null; const owner = (s, c) => ds.findIndex((d, i) => d[c] <= s.r[i]);
      const beds = range(GW * GH).map((c) => {
        const t = K.tile({ x: spot(c)[0], y: spot(c)[1], w: S - 3, h: S - 3, r: 8, depth: 0, fill: 'sage' }); stage.append(t);
        if (shut.has(c)) { t.set({ fill: 'sage-d' }); t.append(K.art('bush', 0, 0, 38)); } else t.addEventListener('click', () => { const o = owner(now, c); if (o >= 0) act(o); });
        return t;
      });
      const way = K.g(), dots = K.g(); way.setAttribute('pointer-events', 'none'); dots.setAttribute('pointer-events', 'none'); stage.append(dots, way);
      const men = l.who.map((c, i) => { const g = K.g(...spot(c), K.circle(0, 0, 21, `${TINT[i]}-d`), K.person(l.faces[i], 0, 0, 38)); stage.append(g); return K.tap(g, () => act(i), `Friend ${i + 1}`); });
      const paint = (s) => {
        now = s; K.clear(dots); K.clear(way); const end = met(l, ds, s.r);
        beds.forEach((t, c) => {
          if (shut.has(c)) return; const o = owner(s, c); t.set({ fill: o < 0 ? 'sage' : TINT[o] });
          if (o < 0 && !end) { const next = ds.map((d, i) => i).filter((i) => ds[i][c] === s.r[i] + 1); next.forEach((i, k) => dots.append(K.circle(spot(c)[0] + (k - (next.length - 1) / 2) * 13, spot(c)[1], 5.5, `${TINT[i]}-d`))); }
        });
        if (!end) return;
        // Draw the way they found to each other.
        l.who.forEach((_, i) => l.who.forEach((b, j) => {
          if (j <= i || ds[i][b] > s.r[i] + s.r[j]) return;
          const meet = range(GW * GH).filter((c) => ds[i][c] + ds[j][c] === ds[i][b])[0], pts = []; let c = b; pts.push(spot(c));
          while (c !== l.who[i]) { c = [c % GW ? c - 1 : -1, c % GW < GW - 1 ? c + 1 : -1, c - GW, c + GW].find((o) => o >= 0 && ds[i][o] === ds[i][c] - 1); pts.push(spot(c)); }
          if (meet !== undefined) way.append(K.path(`M${pts.map((p) => p.join(' ')).join('L')}`, 'none', { stroke: 'butter', 'stroke-width': 11, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        }));
      };
      return {
        async draw(s, prev, i) {
          if (!prev) return paint(s);
          K.sfx('place'); paint(s);
          const fresh = range(GW * GH).filter((c) => ds[i][c] === s.r[i]); await Promise.all([men[i].pop(200), ...fresh.map((c) => beds[c].pop(200))]);
          if (met(l, ds, s.r)) { K.sfx('good'); await Promise.all(men.map((m) => m.pop(320))); await K.wait(250); }
          return undefined;
        },
        where: (s, i) => [{ tap: spot(l.who[i]) }],
      };
    },
  };

  const RULES = [walk, lawn, rose, pond, friends];
  ODD.job({
    id: 'maze',
    facets: [
      { nudge: 'Clear everything down one path before you cross back.', aha: (l) => (l.home ? `${l.par / 2} squares of path. In once and out once is enough.` : 'Every path is walked in and out except the last, so the longest goes last.'),
        term: 'Depth-first search', idea: 'Go as deep as you can, then step back to the last fork that still has something new. Every path is walked once in and once out, so nothing is missed and nothing is repeated.',
        formula: 'steps, ending at the start = 2 × paths', use: 'Listing every file in nested folders, spotting circular imports, and garbage collectors marking everything that is still reachable.',
        breaks: 'It never ends when links form a ring and visited places are not marked. On very deep input the call stack overflows. Check the visited set first, then the depth.' },
      { nudge: 'Look down the lawn for a row that is already hopeless.', aha: (l) => (l.keep ? `The first ${l.keep} statues were fine. Only what came after them had to change.` : 'On a lawn this small, a corner is never a good place to start.'),
        term: 'Backtracking', idea: 'Build the answer one choice at a time. When nothing fits next, undo the latest choice and try its other options. Go back only as far as the choice that caused the trouble.',
        formula: 'choose → check → undo', use: 'Sudoku solvers, timetables, regular expression matching, and package managers looking for versions that work together.',
        breaks: 'It can take exponential time. A short regular expression with nested repeats can freeze a server. Look for a repeat inside a repeat, and check the tightest rule first.' },
      { nudge: 'Add the drops from the pot upwards. Where do they run out?', aha: (l) => `${l.dry} hopeless buds, but ${l.par} low snips are enough.`,
        term: 'Pruning a search', idea: 'When a half-made choice already breaks the limit, everything that grows from it is hopeless too, so drop it there. If even the cheapest way to finish is too much, drop it sooner still.',
        formula: 'stop when cost so far + least to come > limit', use: 'Chess engines (alpha-beta), route planners and database query planners drop options that can no longer beat the best one found.',
        breaks: 'If the guess for what is still to come is too high, the right answer gets cut off. Check that the guess is never more than the true cost.' },
      { nudge: (l) => (l.touch.some(Boolean) ? 'Could one drop join several pink patches together?' : 'One drop runs through every joined square.'),
        aha: (l) => (l.touch.some(Boolean) ? `${l.patches} pink patches, yet ${l.par} drops are enough once they are joined.` : `${l.cell.filter((c) => c >= 0).length} squares of water but only ${l.par} ponds, so ${l.par} drops are enough.`),
        term: 'Flood fill', idea: 'Start at one square and spread to every matching neighbour until nothing new is left. That is one patch. Each fresh start is another patch, and patches that join count as one.',
        formula: 'work ∝ squares, each visited once', use: 'The paint bucket tool, Minesweeper opening empty areas, counting islands on a map, and finding which machines are cut off from a network.',
        breaks: 'Patches come out split or merged: check whether diagonal neighbours should count. The queue swells with repeats: mark a square when you add it, not when you take it out.' },
      { nudge: 'A wide ring tramples more than a narrow one.', aha: (l) => `One searching alone tramples at least ${l.solo} squares. Searching from every side needs only ${l.par}.`,
        term: 'Bidirectional search', idea: 'A search gets wider with every step. Two short searches that meet cover far less than one long one, and growing whichever side is narrower keeps the total low.',
        formula: '2 × b^(d/2) instead of b^d', use: 'Shortest routes on road maps, the chain of friends between two people, and puzzle solvers that know both the start and the finish.',
        breaks: 'When steps have different costs, the first meeting point may not be on the shortest route. Keep going until the two search distances add up to at least the best route found.' },
    ],
    goal: (l) => [l.home ? 'Pick every flower and come back to the gate in the fewest steps.' : 'Pick every flower in the fewest steps. You can stop at the last.',
      l.start?.length ? 'Finish the lawn in the fewest moves. No statue may see another.' : 'Put a statue in every row. No statue may see another.',
      `Each bud gets ${l.water} drops. Stems drink them. Snip what can never flower.`, l.touch?.some(Boolean) ? 'A drop flips a whole patch. Turn all the water blue in the fewest.' : 'Turn all the water blue with the fewest drops of dye.',
      `${l.who?.length === 3 ? 'Three' : 'Two'} friends look for each other. Trample as few squares as you can.`][l.facet],
    make: (rng, f, step) => ({ facet: f, ...RULES[f].make(rng, step) }),
    init: (l) => RULES[l.facet].init(l),
    act: (l, s, a) => RULES[l.facet].act(l, s, a),
    status(l, s) {
      const R = RULES[l.facet], over = R.over(l, s), won = over && (!R.won || R.won(l, s));
      return { over, won, tips: R.tips(l, s), text: R.text(l, s), why: 'Nothing that could flower is left. Snip only the hopeless stems.' };
    },
    solve(l, s = this.init(l)) {
      const R = RULES[l.facet], out = []; if (R.tips(l, s) < 3) return null;
      while (!R.over(l, s)) {
        let next = null; const a = R.moves(l, s).find((m) => { next = R.act(l, s, m); return next !== s && R.tips(l, next) === 3; });
        if (a === undefined) return null;
        out.push(a); s = next;
      }
      return out;
    },
    naive: (l) => RULES[l.facet].naive(l),
    view: (K, stage, l, act) => RULES[l.facet].view(K, stage, l, act),
  });
}
})();
(() => {
// Fairground: chance, seen many times. Wheels, crowds, a passing line, beans and long waits.
{
  const { ODD } = globalThis;
  const range = (n) => [...Array(n).keys()];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const coins = (total, par, slack) => (total <= par ? 3 : total <= par + slack ? 2 : 1);
  const run = (R, l, moves) => moves.reduce((s, m) => (R.over(l, s) ? s : R.act(l, s, m)), R.init(l));
  // A wheel: slices of [share, fill, label], turning about its middle.
  const wheel = (K, r, parts, line = 2) => {
    const all = sum(parts.map((p) => p[0])), g = K.el('g', {}, K.circle(0, 0, r, 'paper-d')); let at = 0;
    const on = (t, k) => [k * Math.sin(t * Math.PI * 2), -k * Math.cos(t * Math.PI * 2)];
    for (const [share, fill] of parts) { const a = at / all, b = (at + share) / all, [x, y] = on(a, r), [p, q] = on(b, r); g.append(K.path(`M0 0L${x} ${y}A${r} ${r} 0 ${b - a > 0.5 ? 1 : 0} 1 ${p} ${q}Z`, fill, { stroke: 'stage', 'stroke-width': line, 'stroke-linejoin': 'round' })); at += share; }
    at = 0; for (const [share, , label] of parts) { if (label !== undefined) { const [x, y] = on((at + share / 2) / all, r * (share / all > 0.12 ? 0.6 : 0.74)); g.append(K.text(x, y, label, { size: share / all > 0.12 ? 18 : 15, weight: 700, fill: 'on' })); } at += share; }
    return g;
  };
  const spin = (K, g, ms) => { if (!K.fast && g.animate) g.animate([{ rotate: '0deg' }, { rotate: '720deg' }], { duration: ms, easing: 'cubic-bezier(.2,.7,.3,1)' }); return K.wait(ms); };

  // ---- 1. Stalls: a strip is twelve goes, and over the day each of the twelve pegs comes up as often as any other. -
  const pays = (b) => sum(b.slices.map((p) => p.prize * p.pegs)), gain = (b) => pays(b) - 12 * b.price, top = (b) => Math.max(...b.slices.map((p) => p.prize));
  const half = (v) => String(Math.round(v * 2) / 2);
  const stalls = {
    make(rng, step) {
      const n = step ? 6 : 4, strips = [2, 3, 0, 0][step], CUTS = [[6, 3, 3], [8, 2, 2], [6, 4, 2], [9, 3], [10, 2], [4, 4, 2, 2], [7, 3, 2], [5, 5, 2], [8, 4]];
      for (;;) {
        const l = { strips, stalls: range(n).map((i) => { for (;;) {
          const jackpot = i < (step ? 2 : 1), parts = step === 3 ? rng.pick(CUTS) : Array(jackpot ? rng.pick([4, 6]) : rng.pick([2, 3, 4, 6])).fill(0).map((_, k, a) => 12 / a.length);
          const small = parts.indexOf(Math.min(...parts)), slices = parts.map((pegs, k) => ({ pegs, prize: jackpot ? (k === (step === 3 ? small : 0) ? rng.int(13, 24) : rng.int(0, 1)) : rng.int(step === 3 && pegs > 5 ? 1 : 2, 9) }));
          const b = { slices: step === 3 ? rng.shuffle(slices) : slices, price: step > 1 ? rng.int(2, 6) : 0 };
          if (pays(b) % 6 === 0 && pays(b) <= 96 && (step < 2 || gain(b))) return b;
        } }) };
        const each = l.stalls.map(gain), by = each.slice().sort((a, b) => b - a), big = l.stalls.reduce((a, b) => (top(b) > top(a) ? b : a));
        if (l.stalls.filter((b) => top(b) === top(big)).length > 1) continue;
        if (step < 2 ? by[strips - 1] === by[strips] || gain(big) >= by[strips - 1] : by.filter((v) => v > 0).length !== 3 || gain(big) > 0) continue;
        if (l.stalls.some((b, i) => l.stalls.some((c, j) => j > i && JSON.stringify(b) === JSON.stringify(c)))) continue;
        l.stalls = rng.shuffle(l.stalls); l.par = step < 2 ? sum(by.slice(0, strips)) : sum(by.filter((v) => v > 0));
        l.big = [top(big), pays(big) / 12, big.price, Math.max(...l.stalls.map(pays)) / 12];
        if (step && stalls.tips(l, run(stalls, l, stalls.naive(l))) === 3) continue;
        return l;
      }
    },
    init: () => ({ done: [], home: false }),
    act(l, s, i) {
      if (i === -1) return l.strips || s.home ? s : { ...s, home: true };
      return i >= 0 && i < l.stalls.length && !s.done.includes(i) ? { ...s, done: [...s.done, i] } : s;
    },
    got: (l, s) => sum(s.done.map((i) => gain(l.stalls[i]))),
    over: (l, s) => (l.strips ? s.done.length >= l.strips : s.home),
    tips(l, s) {
      const rest = s.home ? [] : l.stalls.filter((_, i) => !s.done.includes(i)).map(gain).sort((a, b) => b - a), end = stalls.got(l, s) + sum(l.strips ? rest.slice(0, l.strips - s.done.length) : rest.filter((v) => v > 0));
      return end >= l.par ? 3 : end >= l.par * 0.8 ? 2 : 1;
    },
    text: (l, s) => `${stalls.got(l, s)} marbles won, best is ${l.par}`,
    moves: (l) => [...range(l.stalls.length), -1].filter((i) => i < 0 || l.strips || gain(l.stalls[i]) > 0),
    naive: (l) => { const by = range(l.stalls.length).sort((a, b) => top(l.stalls[b]) - top(l.stalls[a]) || a - b); return l.strips ? by.slice(0, l.strips) : [...by.slice(0, 3), -1]; }, // the biggest prizes
    view(K, stage, l, act) {
      const n = l.stalls.length, rows = n / 2, paid = !l.strips, from = paid ? 40 : 80, to = paid ? 394 : 450, rh = (to - from) / rows, h = rh - 8, R = Math.min(h / 2 - 8, 53);
      const spot = (i) => [i % 2 ? 266 : 94, from + rh * (Math.floor(i / 2) + 0.5)], TINT = ['peach', 'sky', 'sage', 'butter', 'rose'];
      stage.append(K.text(180, 22, 'A strip is 12 goes. Every peg comes up equally often.', { size: 14, weight: 500, fill: 'soft', w: 340, lines: 1 }));
      const strips = K.g(180, 57); stage.append(strips);
      const cards = l.stalls.map((b, i) => {
        const c = K.g(...spot(i)), base = K.g(), disc = K.g(-78 + R, 3), jar = K.g(59, 0); stage.append(c);
        const pegs = range(12).map((k) => K.circle((R - 3) * Math.sin(((k + 0.5) * Math.PI) / 6), -(R - 3) * Math.cos(((k + 0.5) * Math.PI) / 6), 2.6, 'on'));
        disc.append(wheel(K, R, b.slices.map((p, k) => [p.pegs, p.prize < 2 ? 'paper-d' : TINT[(k + i) % 5], p.prize])), ...pegs);
        c.append(base, disc, K.path(`M${-78 + R - 7} ${-R - 3}h14l-7 13Z`, 'on'), jar);
        return { c: K.tap(c, () => act(i), `Stall ${i + 1}`), base, disc, jar };
      });
      if (paid) stage.append(K.btn({ x: 180, y: 422, w: 160, label: 'Go home', on: () => act(-1) }));
      // The jar shows what one go pays on average, against the mark for what it costs.
      const pour = (i, part, s) => {
        const b = l.stalls[i], { jar } = cards[i], H = h - (paid ? 56 : 44), y0 = h / 2 - (paid ? 27 : 14), tall = (v) => Math.min(H - 3, (v / 8) * (H - 6)), v = gain(b); K.clear(jar);
        jar.append(K.rect(-17, y0 - H, 34, H, 'well', 7, { stroke: 'line', 'stroke-width': 2.5 }));
        if (part) jar.append(K.rect(-15, y0 - 1.5 - tall((pays(b) / 12) * part), 30, tall((pays(b) / 12) * part), v < 0 ? 'rose-d' : 'sky-d', 5));
        if (paid) jar.append(K.line(-20, y0 - 1.5 - tall(b.price), 20, y0 - 1.5 - tall(b.price), 'on', 3.5), K.text(0, h / 2 - 13, `pay ${b.price}`, { size: 14, fill: 'on' }));
        if (part === 1 && s) jar.append(K.text(0, -h / 2 + 15, v > 0 ? `+${v}` : `${v}`.replace('-', '−'), { size: 17, weight: 700, fill: 'on' }));
      };
      const paint = (s) => {
        cards.forEach(({ base }, i) => { const on = s.done.includes(i), w = 166; K.clear(base); base.append(K.rect(-w / 2, -h / 2 + 4, w, h, 'paper-d', 16), K.rect(-w / 2, -h / 2, w, h, 'paper', 16, on ? { stroke: gain(l.stalls[i]) > 0 ? 'good' : 'bad', 'stroke-width': 3.5 } : {})); pour(i, on ? 1 : 0, s); });
        K.clear(strips); range(l.strips).forEach((k) => { const t = K.g((k - (l.strips - 1) / 2) * 54, 0, K.art('ticket', 0, 0, 48)); t.style.opacity = k < l.strips - s.done.length ? 1 : 0.2; strips.append(t); });
      };
      return {
        async draw(s, prev, i) {
          if (!prev) return paint(s);
          if (i < 0) { K.sfx('good'); paint(s); return K.wait(200); }
          K.sfx('whoosh'); const turn = spin(K, cards[i].disc, 600);
          for (const k of range(8)) { await K.wait(70); pour(i, (k + 1) / 8); }
          await turn; paint(s); K.sfx(gain(l.stalls[i]) > 0 ? 'coin' : 'no');
          return undefined;
        },
        where: (s, i) => [{ tap: i < 0 ? [180, 422] : spot(i) }],
      };
    },
  };

  // ---- 2. Coats: everyone takes any peg. Each pair in a tent of D pegs clashes once in D nights. ----------------
  const NIGHTS = 24, pairs = (n) => (n * (n - 1)) / 2;
  const clashes = (l, at) => sum(l.tents.map((d, t) => (pairs(at[t]) * NIGHTS) / d));
  const leastClash = (l, at, k) => {
    let layer = [at]; for (const g of l.groups.slice(k)) { const seen = new Map(); for (const a of layer) l.tents.forEach((_, t) => { const b = a.map((v, i) => v + (i === t ? g : 0)); seen.set(b.join(), b); }); layer = [...seen.values()]; }
    return Math.min(...layer.map((a) => clashes(l, a)));
  };
  const coats = {
    make(rng, step) {
      for (;;) {
        const tents = rng.shuffle([[[12, 12]], [[24, 12], [24, 8], [24, 6]], [[24, 12, 6], [24, 12, 8], [24, 24, 8]], [[24, 12, 12], [24, 12, 8], [24, 12, 6]]][step].flatMap((x, _, a) => (x === a[0] ? [rng.pick(a)] : []))[0]);
        const groups = step === 3 ? rng.shuffle([[3, 3, 2, 2, 1], [3, 2, 2, 2, 1, 1], [4, 2, 2, 2, 1], [4, 3, 2, 1, 1], [3, 3, 2, 1, 1, 1]][rng.int(0, 4)]) : Array([6, 7, 9][step]).fill(1);
        const l = { tents, groups, who: rng.int(0, 60) }; l.par = leastClash(l, tents.map(() => 0), 0);
        const cost = (moves) => clashes(l, run(coats, l, moves).at), least = (moves = []) => { const s = run(coats, l, moves); return moves.length === groups.length ? moves : least([...moves, range(tents.length).sort((a, b) => clashes(l, coats.act(l, s, a).at) - clashes(l, coats.act(l, s, b).at))[0]]); };
        if (step && (cost(coats.naive(l)) <= l.par || cost(groups.map((_, i) => i % tents.length)) <= l.par || cost(groups.map((_, i) => (i + 1) % tents.length)) <= l.par)) continue;
        if (step === 3 && cost(least()) <= l.par) continue; // putting each family where it hurts least now is not enough
        return l;
      }
    },
    init: (l) => ({ at: l.tents.map(() => 0), in: [] }),
    act: (l, s, t) => (t >= 0 && t < l.tents.length && s.in.length < l.groups.length ? { at: s.at.map((v, i) => v + (i === t ? l.groups[s.in.length] : 0)), in: [...s.in, t] } : s),
    over: (l, s) => s.in.length === l.groups.length,
    tips: (l, s) => coins(leastClash(l, s.at, s.in.length), l.par, Math.max(2, l.par * 0.2)),
    text: (l, s) => `${clashes(l, s.at)} clashes in ${NIGHTS} nights, best is ${l.par}`,
    moves: (l) => range(l.tents.length),
    naive: (l) => l.groups.map(() => l.tents.indexOf(Math.max(...l.tents))), // the big tent has pegs for all of them
    view(K, stage, l, act) {
      const T = l.tents.length, pitch = 344 / T, w = pitch - 8, cx = (t) => 8 + pitch * (t + 0.5), total = sum(l.groups), lead = l.groups.map((_, k) => sum(l.groups.slice(0, k))), mid = 242, size = T > 2 ? 29 : 38, rr = Math.min(w / 2 - 19, 56);
      const tents = l.tents.map((d, t) => {
        const g = K.g(cx(t), 0); stage.append(g);
        g.append(K.rect(-w / 2, 50, w, 306, 'paper-d', 12), K.rect(-w / 2, 46, w, 306, 'paper', 12), K.path(`M${-w / 2 - 3} 60L0 10L${w / 2 + 3} 60Z`, 'peach'), K.path(`M0 10L${w / 2 + 3} 60H${w / 6}Z`, 'peach-d'), K.path(`M0 10L${-w / 6} 60H${w / 6}Z`, 'butter'));
        const cols = d === 8 ? 4 : 6, gap = Math.min((w - 12) / 6, 22);
        g.append(K.rect((-gap * 6) / 2, 70, gap * 6, 78, 'well', 8));
        range(d).forEach((i) => { const x = ((i % cols) - (cols - 1) / 2) * gap, y = 110 + (Math.floor(i / cols) - (d / cols - 1) / 2) * 18; g.append(K.circle(x, y - 3, 4.2, 'peach-d'), K.path(`M${x} ${y - 1}v5q0 4 5 2`, 'none', { stroke: 'peach-d', 'stroke-width': 2.8, 'stroke-linecap': 'round' })); });
        g.append(K.text(0, 161, `${d} pegs`, { size: 15, weight: 500, fill: 'on' }), K.circle(0, mid + 8, Math.min(w / 2 - 14, 58), 'none', { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 7' }));
        const crowd = K.g(); g.append(crowd); K.tap(g, () => act(t), `Tent with ${d} pegs`);
        return crowd;
      });
      const line = K.g(); stage.append(K.rect(8, 366, 344, 82, 'well', 18), line);
      const step = Math.min(44, 326 / total), px = (k) => 180 + (k - (total - 1) / 2) * step, tall = Math.min(46, step + 4);
      const paint = (s) => {
        tents.forEach((g, t) => {
          K.clear(g); const men = s.in.flatMap((x, k) => (x === t ? range(l.groups[k]).map((j) => lead[k] + j) : [])), n = men.length, r = n < 2 ? 0 : Math.min(rr, 16 + n * 9);
          const pt = (i) => [r * Math.sin((i / n) * 2 * Math.PI), mid - r * Math.cos((i / n) * 2 * Math.PI)];
          for (const i of range(n)) for (const j of range(i)) g.append(K.line(...pt(i), ...pt(j), 'rose-d', 1.2 * (NIGHTS / l.tents[t]), { opacity: 0.75 }));
          men.forEach((m, i) => g.append(K.person(l.who + m, ...pt(i), size)));
          const c = (pairs(n) * NIGHTS) / l.tents[t]; g.append(K.text(0, 336, `${c} ${c === 1 ? 'clash' : 'clashes'}`, { size: 16, fill: 'on', w: w - 6, lines: 1 }));
        });
        K.clear(line);
        l.groups.forEach((g, k) => {
          if (k < s.in.length) return; const a = px(lead[k]), b = px(lead[k] + g - 1), next = k === s.in.length;
          if (next || g > 1) line.append(K.rect(a - step / 2 + 1.5, 378, b - a + step - 3, 58, next ? 'butter' : 'paper', 12));
          for (const j of range(g)) line.append(K.person(l.who + lead[k] + j, px(lead[k] + j), 408, tall));
        });
      };
      return {
        async draw(s, prev, t) {
          paint(s); if (!prev) return undefined;
          K.sfx(s.at[t] > l.groups[s.in.length - 1] ? 'place' : 'tap'); await tents[t].pop(240);
          if (s.in.length === l.groups.length) { K.sfx('good'); await K.wait(250); }
          return undefined;
        },
        where: (s, t) => [{ tap: [cx(t), 236] }],
      };
    },
  };

  // ---- 3. One winner from a line that walks past. The wheel says how likely the newest are to take the star. ------
  const people = (l, k) => [...l.start, ...l.come.slice(0, k).flat()];
  const spread = (l, s) => { const w = people(l, s.k), v = s.share.map((x, i) => x / w[i]); return [Math.max(...v), Math.min(...v)]; };
  const star = {
    make(rng, step) {
      const small = (a, b) => { const g = (x, y) => (y ? g(y, x % y) : x), d = g(a, b); return [a / d, b / d]; };
      for (;;) {
        const one = (n) => Array(n).fill(1), l = { par: 1, tickets: step === 3 };
        if (step === 0) { l.start = [1]; l.come = [[1], [1], [1]]; }
        if (step === 1) { l.start = [1]; l.come = rng.shuffle([[1], [1], [1, 1], [1, 1]]); }
        if (step === 2) { l.start = one(rng.int(2, 3)); l.come = range(4).map(() => one(rng.int(1, 3))); }
        if (step === 3) { l.start = [rng.int(1, 2)]; l.come = range(4).map(() => [rng.int(1, 3)]); }
        const need = l.come.map((c, k) => { const f = [sum(c), sum(people(l, k + 1))]; return step > 1 ? small(...f) : f; }), all = sum(people(l, 4)), len = people(l, 4).length;
        if (all > 10 || (step > 1 && all < 8) || new Set(need.map(([a, b]) => a / b)).size < l.come.length) continue;
        if (step > 1 && !l.come.some((c, k) => need[k][1] !== sum(people(l, k + 1)))) continue; // one wheel has fewer slices than there are tickets
        l.wheels = []; const add = ([a, b]) => { if (l.wheels.length < (step ? 6 : 5) && a < b && !l.wheels.some(([p, q]) => p * b === a * q)) l.wheels.push([a, b]); };
        need.forEach(add); add([1, 2]); l.come.forEach((c, k) => add(small(sum(c), sum(people(l, k))))); [[1, 3], [1, 5], [1, 4], [2, 5], [1, 6], [3, 4]].forEach(add);
        if (l.come.length > 4 || len > 10) continue;
        l.wheels.sort((x, y) => y[0] / y[1] - x[0] / x[1]);
        return l;
      }
    },
    init: (l) => ({ k: 0, share: l.start.map((w) => w / sum(l.start)) }),
    act(l, s, i) {
      if (!(i >= 0 && i < l.wheels.length) || s.k >= l.come.length) return s;
      const p = l.wheels[i][0] / l.wheels[i][1], c = l.come[s.k];
      return { k: s.k + 1, share: [...s.share.map((v) => v * (1 - p)), ...c.map((w) => (p * w) / sum(c))] };
    },
    over: (l, s) => s.k === l.come.length,
    tips(l, s) { // the most even end still possible
      const go = (k, hi, lo) => (k === l.come.length ? hi / lo : Math.min(...l.wheels.map(([a, b]) => { const p = a / b, v = p / sum(l.come[k]); return go(k + 1, Math.max(hi * (1 - p), v), Math.min(lo * (1 - p), v)); })));
      const r = go(s.k, ...spread(l, s)); return r < 1.0001 ? 3 : r < 1.7 ? 2 : 1;
    },
    text(l, s) { const [hi, lo] = spread(l, s), r = hi / lo; return `${s.share.length} ${s.share.length === 1 ? 'person' : 'people'}${star.over(l, s) || r > 1.0001 ? '' : ' so far'}, ${r < 1.0001 ? 'all level' : `luckiest has ${Math.round(r * 10) / 10} times the chance`}`; },
    moves: (l) => range(l.wheels.length),
    naive: (l) => l.come.map(() => l.wheels.findIndex(([a, b]) => a * 2 === b)), // toss a coin every time
    view(K, stage, l, act) {
      const W = sum(people(l, 9)), n = people(l, 9).length, u = Math.min(64, (290 - n * 4) / W), base = 296, even = 200, px = base - even, m = l.wheels.length, R = Math.min(27, 340 / m / 2 - 2), wx = (i) => 180 + (i - (m - 1) / 2) * (340 / m);
      const room = K.g(); stage.append(K.rect(8, 40, 344, 256, 'well', 18), room);
      stage.append(K.art('star', 32, 24, 34), K.text(56, 24, l.tickets ? 'One star. Each ticket is a chance.' : 'One star, and only one winner.', { size: 15, weight: 500, fill: 'soft', anchor: 'start' }));
      stage.append(K.rect(8, 378, 344, 72, 'well', 18));
      const discs = l.wheels.map(([a, b], i) => { const g = K.g(wx(i), 414, K.circle(0, 0, R + 1, 'transparent'), wheel(K, R, range(b).map((k) => [1, k < a ? 'butter' : 'lilac']), 1.6)); stage.append(g); return K.tap(g, () => act(i), `Wheel, ${a} in ${b}`); });
      // Water in each jar: that person's chance, against an even share for the crowd standing there.
      const show = (k, share) => {
        const w = people(l, k), all = sum(w), wide = sum(w.map((t) => t * u)) + (w.length - 1) * 4, fresh = k ? w.length - l.come[k - 1].length : 99; let x = 205 - wide / 2; K.clear(room);
        w.forEach((t, i) => {
          const jw = t * u, c = x + jw / 2, h = Math.min(246, ((share[i] ?? 0) / t) * all * px), isNew = i >= fresh && share[i] === undefined || (i >= fresh && share.fresh);
          room.append(K.rect(x, 48, jw, base - 48, isNew ? 'butter' : 'paper', 7, { opacity: isNew ? 0.55 : 0.6 }));
          if (h > 1) room.append(K.rect(x + 2, base - h, jw - 4, h, 'sky-d', 5));
          room.append(K.person(i + 2, c, 320, Math.min(42, u + 8)));
          if (l.tickets) for (const j of range(t)) room.append(K.art('ticket', c + (j - (t - 1) / 2) * Math.min(22, u - 2), 356, 21));
          x += jw + 4;
        });
        room.append(K.line(58, even, 350, even, 'on', 3, { 'stroke-dasharray': '3 8' }), K.text(32, even, 'even', { size: 16, fill: 'ink' }));
      };
      const paint = (s) => show(Math.min(s.k + 1, l.come.length), s.share);
      return {
        async draw(s, prev, i) {
          if (!prev) return paint(s);
          K.sfx('whoosh'); spin(K, discs[i], 420);
          const from = [...prev.share, ...l.come[prev.k].map(() => 0)];
          for (const k of range(9)) { const mix = s.share.map((v, j) => from[j] + ((v - from[j]) * (k + 1)) / 9); mix.fresh = true; show(s.k, mix); await K.wait(46); }
          const [hi, lo] = spread(l, s); K.sfx(hi / lo < 1.0001 ? 'good' : 'no'); await K.wait(240); paint(s);
          return undefined;
        },
        where: (s, i) => [{ tap: [wx(i), 414] }],
      };
    },
  };

  // ---- 4. Beans on hidden ponds: the pink band is how far off the size may be. --------------------------------
  const needs = (p, more = 0) => Math.max(0, Math.ceil(p.had * (p.off / p.want) ** 2 - 1e-9) - p.had - more);
  const beans = {
    make(rng, step) {
      const n = [3, 4, 5, 6][step], bags = [5, 8, 10, 12][step], goal = [2, 3, 3, 4][step], HAD = [[1], [1], [1, 2, 4], [1, 2, 3, 4]][step];
      for (;;) {
        const l = { bags, par: goal, ponds: range(n).map(() => { const off = rng.int(2, 8); return { had: rng.pick(HAD), off, want: rng.int(1, off - 1), tilt: rng.int(0, 9) }; }) };
        const need = l.ponds.map((p) => needs(p)), by = need.slice().sort((a, b) => a - b), used = sum(by.slice(0, goal));
        if (used > bags || used < bags - 1 || used + by[goal] <= bags || by[n - 1] > 24 || new Set(need).size < Math.min(n - 1, 4) || by[0] < 1 || (step && by[0] > 3)) continue;
        if (new Set(l.ponds.map((p) => `${p.off}/${p.want}`)).size < n) continue;
        const got = (rank) => { let left = bags, k = 0; for (const p of l.ponds.slice().sort((a, b) => rank(a) - rank(b))) { if (needs(p) > left) break; left -= needs(p); k += 1; } return k; };
        if (step === 0 && !l.ponds.some((p) => p.off === 2 * p.want)) continue;
        if (step && (got((p) => p.off - p.want) >= goal || beans.tips(l, run(beans, l, beans.naive(l))) === 3)) continue; // the smallest gap is not the cheapest
        if (step === 3 && got((p) => p.off / p.want) >= goal) continue; // nor is the smallest ratio, when some have had many bags already
        return l;
      }
    },
    init: (l) => ({ more: l.ponds.map(() => 0), left: l.bags }),
    act: (l, s, i) => (i >= 0 && i < l.ponds.length && s.left > 0 && needs(l.ponds[i], s.more[i]) > 0 ? { more: s.more.map((v, j) => v + (i === j ? 1 : 0)), left: s.left - 1 } : s),
    done: (l, s) => l.ponds.filter((p, i) => !needs(p, s.more[i])).length,
    over(l, s) { const open = l.ponds.map((p, i) => needs(p, s.more[i])).filter(Boolean); return !open.length || Math.min(...open) > s.left; },
    won: (l, s) => beans.done(l, s) > 0,
    tips(l, s) {
      let left = s.left, k = beans.done(l, s); for (const v of l.ponds.map((p, i) => needs(p, s.more[i])).filter(Boolean).sort((a, b) => a - b)) if (v <= left) { left -= v; k += 1; } else break;
      return k ? Math.max(1, 3 - l.par + k) : 0;
    },
    text: (l, s) => `${beans.done(l, s)} sharp enough, best is ${l.par}`,
    moves: (l) => range(l.ponds.length),
    naive(l) { let left = l.bags; const out = []; l.ponds.forEach((p, i) => { for (let k = needs(p); k > 0 && left > 0; k--, left--) out.push(i); }); return out; }, // one pond after another
    view(K, stage, l, act) {
      const n = l.ponds.length, long = n < 4, rows = long ? n : Math.ceil(n / 2), from = 58, rh = (452 - from) / rows, h = rh - 8, R = Math.min((h - 46) / 2, 48), W = long ? 340 : 166, bar = W - 24, unit = bar / 8, bagSize = long ? 27 : 17;
      const spot = (i) => [long || (n % 2 && i === n - 1) ? 180 : i % 2 ? 266 : 94, from + rh * ((long ? i : Math.floor(i / 2)) + 0.5) - 2];
      const sack = (s, x, y) => K.el('g', { transform: `translate(${x} ${y}) scale(${s / 24})` }, K.path('M-6-5Q-11 4-8 11H8Q11 4 6-5Z', 'peach'), K.path('M1-5H6Q11 4 8 11H3Q6 3 1-5Z', 'peach-d'), K.path('M-6-11Q0-7 6-11L4-5H-4Z', 'butter'));
      const shelf = K.g(180, 28); stage.append(K.rect(10, 6, 340, 44, 'well', 14), shelf);
      const cards = l.ponds.map((p, i) => { const g = K.g(...spot(i)); stage.append(g); return K.tap(g, () => act(i), `Pond ${i + 1}`); });
      const one = (i, more, k = 1) => { // k runs from 0 to 1 while a bag lands
        const p = l.ponds[i], g = cards[i], bags = p.had + more, off = p.off * Math.sqrt(p.had / (bags - 1 + k)), done = !needs(p, more) && k === 1; K.clear(g);
        const w = W, pond = K.g(-w / 2 + R + 14, -h / 2 + R + 11), r = R - 9, dots = Math.round((bags - 1 + k) * 7), y = h / 2 - 17;
        g.append(K.rect(-w / 2, -h / 2 + 4, w, h, 'paper-d', 16), K.rect(-w / 2, -h / 2, w, h, 'paper', 16, done ? { stroke: 'good', 'stroke-width': 4 } : {}), pond);
        pond.append(K.circle(0, 0, r, 'sky'), K.circle(0, 0, r, 'none', { stroke: 'rose-d', 'stroke-width': Math.max(2, off * 3), opacity: 0.55 }));
        for (const d of range(dots)) { const any = (k) => Math.abs(Math.sin(d * k + p.tilt * 3.7 + 1) * 43758.5453) % 1, a = any(12.9898) * 6.2832, q = Math.sqrt(any(78.233)) * (R + 3); pond.append(K.circle(q * Math.cos(a), q * Math.sin(a), 1.9, 'on')); }
        const room = w - 2 * R - 26, per = Math.max(2, Math.floor(room / bagSize)), lines = Math.ceil(bags / per);
        range(bags).forEach((b) => g.append(sack(bagSize, w / 2 - 8 - room + (room - per * bagSize) / 2 + bagSize * 0.6 + (b % per) * bagSize, -h / 2 + R + 11 + (Math.floor(b / per) - (lines - 1) / 2) * (bagSize + 1))));
        if (done) g.append(K.circle(w / 2 - 14, -h / 2 + 14, 12, 'sage'), K.path(`M${w / 2 - 20} ${-h / 2 + 14}l5 5 8-10`, 'none', { stroke: 'on', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        // The band laid flat: it has to fit inside the green part.
        g.append(K.rect(-bar / 2, y - 9, bar, 18, 'paper-d', 4), K.rect(-bar / 2, y - 9, p.want * unit, 18, 'sage', 4), K.rect(-bar / 2, y - 5, off * unit, 10, 'rose-d', 3));
        for (const t of range(9)) g.append(K.line(-bar / 2 + t * unit, y - 9, -bar / 2 + t * unit, y + 9, 'on', t === p.want ? 3.5 : 1, t === p.want ? {} : { opacity: 0.45 }));
      };
      const paint = (s) => { l.ponds.forEach((_, i) => one(i, s.more[i])); K.clear(shelf); range(l.bags).forEach((b) => { const t = sack(27, (b - (l.bags - 1) / 2) * 27, 0); if (b >= s.left) t.setAttribute('opacity', 0.18); shelf.append(t); }); };
      return {
        async draw(s, prev, i) {
          if (!prev) return paint(s);
          K.sfx('tap'); for (const k of range(7)) { one(i, s.more[i], (k + 1) / 7); await K.wait(42); }
          paint(s); if (!needs(l.ponds[i], s.more[i])) { K.sfx('good'); await cards[i].pop(220); }
          return undefined;
        },
        where: (s, i) => [{ tap: spot(i) }],
      };
    },
  };

  // ---- 5. The long line: a helper takes minutes off one wait. The rope counts heads, not minutes. ----------------
  const waits = (l, s) => l.waits.map((w, i) => Math.max(1, w - l.off * s.help[i]));
  const leastHelp = (l, now) => { // fewest helpers so that every rope has its heads under it
    const [low, high] = [l.ropes[0], l.ropes[l.ropes.length - 1]], cost = (v, at) => Math.max(0, Math.ceil((v - at) / l.off)); let best = { '0,0': 0 };
    for (const v of now) {
      const next = {}, put = (a, b, c) => { const k = `${Math.min(a, low.need)},${Math.min(b, high.need)}`; if (!(next[k] <= c)) next[k] = c; };
      for (const k in best) { const [a, b] = k.split(',').map(Number), c = best[k]; put(a + (v <= low.at), b + (v <= high.at), c); put(a + (cost(v, high.at) >= cost(v, low.at)), b + 1, c + cost(v, high.at)); put(a + 1, b + 1, c + cost(v, low.at)); }
      best = next;
    }
    return best[`${low.need},${high.need}`];
  };
  const line = {
    make(rng, step) {
      for (;;) {
        const l = { off: [3, 2, 3, 3][step], ropes: [[{ at: 5, need: 5 }], [{ at: 6, need: 5 }], [{ at: 7, need: 9 }], [{ at: 4, need: 5 }, { at: 10, need: 9 }]][step] }, at = l.ropes[0].at;
        const mix = [[[6, 8], [6, 8], [6, 9], [9, 14], [9, 14], [11, 17], [12, 18]], [[7, 8], [7, 11], [9, 12], [9, 12], [11, 15], [12, 18], [13, 19]], [[4, 7], [5, 7], [8, 10], [8, 10], [8, 13], [11, 13], [14, 17]], [[5, 7], [5, 9], [6, 10], [8, 12], [11, 14], [11, 16], [12, 17]]][step];
        l.waits = [rng.int(2, at), rng.int(2, at), ...rng.shuffle([...mix.map(([a, b]) => rng.int(a, b)), rng.int(21, 24)])];
        l.par = leastHelp(l, l.waits); if (l.par < [3, 4, 6, 7][step] || l.par > [3, 6, 8, 10][step]) continue;
        const used = line.naive(l).length; if (used <= l.par + 2 || used > 25) continue;
        return l;
      }
    },
    init: (l) => ({ help: l.waits.map(() => 0), used: 0 }),
    act: (l, s, i) => (i >= 0 && i < l.waits.length && waits(l, s)[i] > l.ropes[0].at ? { help: s.help.map((v, j) => v + (i === j ? 1 : 0)), used: s.used + 1 } : s),
    over: (l, s) => { const now = waits(l, s); return l.ropes.every((r) => now.filter((v) => v <= r.at).length >= r.need); },
    tips: (l, s) => coins(s.used + leastHelp(l, waits(l, s)), l.par, l.par > 5 ? 2 : 1),
    text: (l, s) => `${s.used} ${s.used === 1 ? 'helper' : 'helpers'}, best is ${l.par}`,
    moves: (l) => range(l.waits.length),
    naive(l) { let s = line.init(l); const out = []; while (!line.over(l, s) && out.length < 60) { const now = waits(l, s), i = now.indexOf(Math.max(...now)); out.push(i); s = line.act(l, s, i); } return out; }, // the longest wait first
    view(K, stage, l, act) {
      const U = 12.4, base = 400, x = (i) => 27 + i * 34, two = l.ropes.length > 1, head = K.g(), bars = K.g(), ropes = K.g(); stage.append(bars, ropes, head); ropes.setAttribute('pointer-events', 'none');
      const posts = l.waits.map((_, i) => { const g = K.g(x(i), 0); bars.append(g); return K.tap(g, () => act(i), `Person ${i + 1}`); });
      const pill = (px, y, at) => K.g(px, y, K.rect(-24, -11, 48, 22, 'butter', 11), K.text(0, 0, `${at} min`, { size: 14, fill: 'on' }));
      stage.append(K.line(12, base + 3, 348, base + 3, 'line', 4));
      l.ropes.forEach((r, k) => { const y = base - r.at * U - 1; ropes.append(K.line(12, y + 2, 348, y + 2, 'butter-d', 5), K.line(12, y, 348, y, 'butter', 4), pill(37, y - 15, r.at)); });
      const paint = (s, gone) => {
        const now = waits(l, s), avg = Math.round(sum(now) / now.length * 10) / 10; K.clear(head);
        l.ropes.forEach((r, k) => {
          const y = two ? 20 + k * 30 : 26, lit = Math.min(r.need, now.filter((v) => v <= r.at).length); head.append(pill(37, y, r.at));
          range(r.need).forEach((b) => head.append(K.art(b < lit ? 'bulb' : 'bulboff', 80 + b * 29, y, two ? 28 : 32)));
        });
        head.append(K.text(13, two ? 80 : 60, `average ${avg} min`, { size: 15, weight: 500, fill: 'soft', anchor: 'start' }), K.text(347, two ? 80 : 60, `a helper saves ${l.off} min`, { size: 15, weight: 500, fill: 'soft', anchor: 'end' }));
        posts.forEach((g, i) => {
          K.clear(g); const under = now[i] <= l.ropes[0].at, mid = two && !under && now[i] <= l.ropes[1].at;
          g.append(K.rect(-17, 96, 34, 350, 'transparent', 0));
          for (const b of range(now[i] + (gone?.i === i ? gone.n : 0))) g.append(K.rect(-12, base - (b + 1) * U, 24, U - 2, b >= now[i] ? 'paper-d' : under ? 'sage' : mid ? 'sky' : 'peach', 3.5));
          g.append(K.person(i * 3 + 1, 0, base + 26, 36));
        });
      };
      return {
        async draw(s, prev, i) {
          if (!prev) return paint(s);
          K.sfx('tap'); const cut = waits(l, prev)[i] - waits(l, s)[i];
          for (let n = cut; n > 0; n--) { paint(s, { i, n }); await K.wait(70); }
          paint(s); const lit = (q) => sum(l.ropes.map((r) => Math.min(r.need, waits(l, q).filter((v) => v <= r.at).length)));
          if (lit(s) > lit(prev)) { K.sfx('good'); await posts[i].pop(200); }
          if (line.over(l, s)) await K.wait(300);
          return undefined;
        },
        where: (s, i) => [{ tap: [x(i), 390] }],
      };
    },
  };

  const RULES = [stalls, coats, star, beans, line];
  ODD.job({
    id: 'fair',
    facets: [
      { nudge: 'Count how many pegs each prize covers, not only how big it is.', aha: (l) => (l.strips ? `The ${l.big[0]} prize works out at ${half(l.big[1])} a go. The best stall pays ${half(l.big[3])}.` : `The ${l.big[0]} prize works out at ${half(l.big[1])} a go, and each go costs ${l.big[2]}.`),
        term: 'Expected value', idea: 'Multiply each outcome by how often it comes up, then add them. That is what one go is worth over many goes. A rare big prize can be worth less than a small sure one.',
        formula: 'E = Σ chance × value', use: 'Deciding whether to retry, cache or prefetch: the chance that it helps times the time it saves, against what it costs every time.',
        breaks: 'An average hides rare ruin. The choice with the best average can still take the service down once a year, so look at the worst case as well.' },
      { nudge: 'Count the strings. Every pair in a tent is a chance to clash.', aha: (l, s) => { const all = pairs(sum(l.groups)), now = sum(s.at.map(pairs)); return now < all ? `All in one tent makes ${all} pairs. Shared out like this it is ${now}.` : `All in one tent makes ${all} pairs, and every pair can clash.`; },
        term: 'The birthday problem', idea: 'Clashes grow with the number of pairs, not the number of people. 23 people make 253 pairs, which is enough for a shared birthday more often than not.',
        formula: 'expected clashes = n(n − 1) / 2D', use: 'Sizing random ids and hashes. With 32-bit random ids the odds of a duplicate reach one half at about 77,000 rows.',
        breaks: 'Rare duplicate key errors that grow with the square of the row count. Check how many random bits the id has. Twice the rows needs two more bits.' },
      { nudge: 'How much must each full jar give up to reach the line?', aha: (l) => { const all = sum(people(l, 9)); return l.tickets ? `With ${all} tickets in all, each ticket needs just 1 chance in ${all}.` : `With ${all} people, the newest needs just 1 chance in ${all}, like everyone else.`; },
        term: 'Reservoir sampling', idea: 'Keep one item. When item number k arrives, swap it in with chance 1 in k. However long the line turns out to be, every item has been equally likely to be the one you hold.',
        formula: 'swap in item k with chance 1 / k', use: 'Sampling log lines or events from a stream too long to store, or picking a random row while reading a file once.',
        breaks: 'A fixed chance favours whatever came last. If your samples are all recent, check that the chance shrinks as the count grows, and that the count starts at 1.' },
      { nudge: 'Watch how much the second bag helps, then the third.', aha: 'Half the band takes four times the bags. A third of it takes nine times.',
        term: 'Monte Carlo estimation', idea: 'Try at random many times and count the hits. The typical error shrinks with the square root of the number of tries, so half the error costs four times the work.',
        formula: 'typical error = σ / √n', use: 'Sizing A/B tests and polls, risk models, and path-traced images, where half the grain takes four times the samples.',
        breaks: 'Answers that jump between runs mean too few samples. Print the standard error beside the answer. A biased way of sampling stays wrong however many you take.' },
      { nudge: 'The rope counts heads. Who is only just above it?', aha: (l) => (l.ropes.length > 1 ? 'The middle and the slow end are separate numbers. The giant wait counts for neither.' : l.ropes[0].need === 5 ? `Half the line is within ${l.ropes[0].at} min. The giant wait never had to change.` : `Nine in ten are within ${l.ropes[0].at} min. One giant wait does not change that.`),
        term: 'Percentiles, not averages', idea: 'Sort the values and read one off by its place. Half are at or below p50, and 95 in 100 are at or below p95. One giant value drags the average but hardly moves these.',
        formula: 'p95 = smallest value with ≥ 95% at or below it', use: 'Response times: p50 is the usual visitor, p95 is the slow tail. Service targets are set on these rather than on the average.',
        breaks: 'The average looks fine while users complain. Plot p50 and p95 beside it, and never average the p95 of several machines. Merge the raw counts instead.' },
    ],
    goal: (l) => [l.strips ? `You have ${l.strips} strips of tickets. Win the most marbles.` : 'Each go costs marbles. Go home with as many as you can.',
      `Coats land on any peg. Place ${l.groups?.some((g) => g > 1) ? 'the families' : 'everyone'} so the fewest share one.`,
      l.tickets ? 'People walk up one by one. Give every ticket the same chance.' : 'People keep walking up. Give everyone the same chance of the star.',
      'Bags of beans measure ponds. Get the most pink bands in the green.',
      l.ropes?.length > 1 ? 'Half under the low rope, nine in ten under the high. Fewest helpers.' : `Get ${l.ropes?.[0].need === 5 ? 'half the line' : 'nine in ten'} under the rope with the fewest helpers.`][l.facet],
    make: (rng, f, step) => ({ facet: f, ...RULES[f].make(rng, step) }),
    init: (l) => RULES[l.facet].init(l),
    act: (l, s, a) => RULES[l.facet].act(l, s, a),
    status(l, s) {
      const R = RULES[l.facet], over = R.over(l, s), won = over && (!R.won || R.won(l, s));
      return { over, won, tips: over && !won ? 0 : R.tips(l, s), text: R.text(l, s), why: 'The beans ran out too soon. Start with a pond that is nearly there.' };
    },
    solve(l, s = this.init(l)) {
      const R = RULES[l.facet], out = []; if (R.tips(l, s) < 3) return null;
      while (!R.over(l, s)) {
        let next = null; const a = R.moves(l, s).find((m) => { next = R.act(l, s, m); return next !== s && R.tips(l, next) === 3; });
        if (a === undefined) return null;
        out.push(a); s = next;
      }
      return out;
    },
    naive: (l) => RULES[l.facet].naive(l),
    view: (K, stage, l, act) => RULES[l.facet].view(K, stage, l, act),
  });
}
})();
