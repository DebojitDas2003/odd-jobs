// Old Kitchen
(() => {
// Small Counter: a few jars fit up here, the rest live in the cellar. Every wrong guess is another walk down the stairs.
{
  const { ODD } = globalThis;
  const NAMES = ['jam', 'honey', 'mint', 'salt', 'plums', 'beans', 'flour'], TINT = ['rose', 'butter', 'sage', 'sky', 'lilac', 'peach', 'paper'];
  const LEAF = 2; // minutes to set up one place on the counter; a trip takes one
  const PARTS = [['Morning', 'Evening'], ['Morning', 'Noon', 'Evening'], ['Morning', 'Noon', 'Evening'], ['Morning', 'Noon', 'Evening']];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const least = (list, f) => list.reduce((b, x) => (f(x) < f(b) ? x : b), list[0]);
  const nextUse = (orders, jar, at) => { const i = orders.indexOf(jar, at); return i < 0 ? 999 : i; };

  // Jars that have to leave when every order is known: always the one wanted furthest away.
  const trips = (orders, at, on) => {
    on = on.slice(); let n = 0;
    for (let i = at; i < orders.length; i++) if (!on.includes(orders[i])) { n++; on[on.indexOf(least(on, (j) => -nextUse(orders, j, i)))] = orders[i]; }
    return n;
  };
  // The same with sticky jars, which cost a wash before they may leave. Small enough to try everything.
  const chores = (l, at, on, sticky, seen = new Map()) => {
    let i = at; sticky = sticky.slice();
    for (; i < l.orders.length && on.includes(l.orders[i]); i++) if (l.messy[i] && !sticky.includes(l.orders[i])) sticky.push(l.orders[i]);
    if (i === l.orders.length) return sticky.length;
    const key = `${i}|${on.slice().sort()}|${sticky.sort()}`; if (seen.has(key)) return seen.get(key);
    const best = Math.min(...on.map((j, k) => { const next = on.slice(); next[k] = l.orders[i]; return 1 + (sticky.includes(j) ? 1 : 0) + chores(l, i, next, sticky.filter((x) => x !== j), seen); }));
    seen.set(key, best); return best;
  };
  // A stretch of orders on a counter of this size, where the jar untouched the longest goes back. Returns what each order did.
  const stretch = (orders, size) => {
    const on = Array(size).fill(null), last = {}, log = [];
    orders.forEach((j, i) => {
      if (!on.includes(j)) { const k = on.includes(null) ? on.indexOf(null) : on.indexOf(least(on, (x) => last[x])); log.push({ spot: k, out: on[k] }); on[k] = j; } else log.push(null);
      last[j] = i;
    });
    return { log, trips: log.filter(Boolean).length, on };
  };
  const minutes = (orders, size) => size * LEAF + stretch(orders, size).trips;
  const bestSize = (orders) => least([1, 2, 3, 4, 5, 6], (n) => minutes(orders, n));

  const job = {
    id: 'counter', hidden: true, // two of the ideas hide the orders to come, so trying again brings new ones
    facets: [
      { nudge: 'Look along the orders. Which jar will nobody want for a while?', aha: (l, s) => `${s.trips} trips. The jar nobody wants for the longest is the safest one to send down.`,
        term: 'Belady’s best replacement', idea: 'When you know what comes next, throw out the item whose next use is furthest away. When every fetch costs the same, no rule needs fewer.',
        formula: 'evict the item with the latest next use', use: 'Real systems cannot see ahead, so this is the yardstick: replay a log of requests and compare your cache with the best possible.',
        breaks: 'It needs the whole future. If a simulated cache seems to beat it, the simulation is wrong, often by not counting the first loads.' },
      { nudge: 'Dust settles on a jar that nobody touches.', aha: (l, s) => `${s.trips} trips. What was wanted lately is mostly wanted again soon.`,
        term: 'Least recently used (LRU)', idea: 'The past stands in for the future: what was used lately will probably be used again soon. So drop the item that has been untouched for the longest.',
        formula: 'evict the item with the oldest last use', use: 'Browser caches, image caches in apps, and Redis with an LRU policy, which samples a few keys instead of sorting them all.',
        breaks: 'A cycle one item longer than the cache misses every time, and one big scan pushes out everything useful. Compare the hit rate during batch jobs.' },
      { nudge: 'One odd order is not a habit. Count the chalk marks.', aha: (l, s) => `${s.trips} trips. Jars with many marks earned their place, however dusty they got.`,
        term: 'Least frequently used (LFU)', idea: 'Count how often each item is wanted, not only when. A long run of things nobody will ask for again then passes through a single place.',
        formula: 'evict the item with the fewest uses', use: 'Database buffer pools and caches such as TinyLFU mix how often with how recently, so a nightly report does not flush the popular pages.',
        breaks: 'Yesterday’s favourites keep high counts and never leave. Let counts fade, for example by halving all of them now and then.' },
      { nudge: 'How many other jars come up before the same one is wanted again?', aha: (l, s) => `${s.spent} minutes. The jars in use at one time set the size, not the whole list.`,
        term: 'Working set and thrashing', idea: 'A program uses a small set of pages at any one time. Give it that many and it runs well. Give it one fewer and it may fetch on nearly every step.',
        formula: 'W(t, τ) = distinct pages used in the last τ steps', use: 'Setting memory limits for containers, database buffer pools and image caches. Plot misses against size and look for the bend.',
        breaks: 'Sudden slowness with a busy disk and an idle processor is the sign. Look at page faults or cache misses before you add processors.' },
      { nudge: 'A jar can get stickier and stickier. It is still one wash.', aha: (l, s) => `${sum(l.messy.map(Number))} sticky uses, ${s.washes} ${s.washes === 1 ? 'wash' : 'washes'}. A jar only has to be clean when it leaves.`,
        term: 'Write-back and dirty pages', idea: 'Keep changes in the fast place and write them back once, when the item leaves. Ten changes then cost one write, and unchanged items leave for free.',
        formula: 'writes = dirty evictions + final flush', use: 'Operating systems delay file writes this way, and databases keep changed pages in memory until a checkpoint.',
        breaks: 'A crash loses whatever was not written back yet. Call fsync, or keep a write-ahead log, for anything you have promised to save.' },
    ],
    goal: (l) => ['Serve every order with the fewest trips to the cellar.', 'The next orders are hidden, but people have habits. Fewest trips.', 'Chalk marks show how often each jar was wanted. Fewest trips.',
      'Choose how long the counter is each time. Least minutes in all.', 'Fewest trips and washes. The mouse only lets clean jars down.'][l.facet],

    make(rng, f, step) {
      const all = (n) => [...Array(n).keys()];
      for (;;) {
        const l = { facet: f };
        if (f === 3) {
          // Three kinds of stretch: a round that repeats, a taste that drifts, and favourites with odd ones in between.
          const kinds = [['round', 'round'], ['round', 'drift', 'round'], ['drift', 'odd', 'round'], ['odd', 'drift', 'once']][step], pool = rng.sample(all(7), 6); l.jars = pool; l.parts = [];
          for (const kind of kinds) {
            const m = rng.shuffle(all(6)); let o = [];
            if (kind === 'round') { const w = rng.int(3, step ? 5 : 4); for (let i = 0; i < 12; i++) o.push(m[i % w]); }
            if (kind === 'drift') { const w = rng.int(2, 3); for (let i = 0; i < 12; i++) o.push(m[(Math.floor(i / 6) * w + (i % 6) % w) % 6]); }
            if (kind === 'odd') { const w = rng.int(2, 3); let odd = w; while (o.length < 12) o = [...o, ...m.slice(0, w), m[odd]], odd = odd === 5 ? w : odd + 1; o = o.slice(0, 12); }
            if (kind === 'once') for (let i = 0; i < 12; i++) o.push(m[i % 6]);
            l.parts.push(o);
          }
          l.par = sum(l.parts.map((o) => minutes(o, bestSize(o))));
          const sizes = l.parts.map(bestSize), next = l.parts.every((o, i) => all(6).every((n) => n + 1 === sizes[i] || minutes(o, n + 1) > minutes(o, sizes[i])));
          if (!next || new Set(sizes).size < 2) continue;
          if (step && sum(l.parts.map((o) => minutes(o, new Set(o).size))) < l.par + 3) continue;
          return l;
        }
        const [room, kinds, n, seen] = [[[2, 4, 7, 0], [3, 5, 10, 0], [3, 6, 12, 0], [4, 7, 14, 0]], [[2, 4, 10, 3], [3, 5, 14, 5], [3, 6, 14, 5], [4, 7, 16, 4]], [[2, 4, 10, 3], [3, 6, 14, 3], [3, 6, 15, 3], [3, 7, 16, 3]], null, [[2, 4, 7, 0], [3, 5, 9, 0], [3, 5, 11, 0], [3, 6, 12, 0]]][f][step];
        l.jars = rng.sample(all(7), kinds); l.room = room; l.seen = seen; if (f === 1 || f === 2) l.noUndo = true; // taking a move back would show the hidden orders
         l.orders = []; l.marks = Array(kinds).fill(0);
        let near = rng.sample(all(kinds), room); l.start = near.slice();
        if (f === 2 && step) { // a newcomer catches on and passes an old favourite that has faded, then strangers drop in
          const [fav, fading, odd, star, ...rest] = rng.shuffle(all(kinds)); l.start = rng.shuffle([fav, fading, odd]); l.marks[fav] = rng.int(3, 6); l.marks[fading] = 1;
          l.orders = [...rng.shuffle([fav, fading, odd]), star, fav, star, fav, star];
          while (l.orders.length < n) { const r = rng(), who = r < 0.32 ? fav : r < 0.58 ? star : rng.pick(rest); if (who !== l.orders[l.orders.length - 1]) l.orders.push(who); }
        } else if (f === 2) { // a favourite, and one place left for everybody else
          const order = rng.shuffle(all(kinds)), fav = order.slice(0, room - 1), odd = order.slice(room - 1); l.start = rng.shuffle([...fav, odd[0]]);
          fav.forEach((j) => { l.marks[j] = rng.int(3, 6); }); l.marks[odd[0]] = 1;
          for (let i = 0; i < n; i++) l.orders.push(rng.pick((rng.chance(i < seen ? 1 : 0.45) ? fav : odd).filter((j) => j !== l.orders[i - 1])) ?? odd[0]);
        } else if (f === 1) { // tastes drift: a jar that has faded only comes back after everything that was still in use
          const owed = {}; l.orders = near.slice(0, seen);
          while (l.orders.length < n) {
            const i = l.orders.length, back = all(kinds).filter((j) => !near.includes(j) && !owed[j]?.length); let j = rng.pick(near.filter((x) => x !== l.orders[i - 1]));
            if (i >= seen && back.length && (i === seen || rng.chance(0.45))) { const old = least(near, (x) => l.orders.lastIndexOf(x)); near = near.filter((x) => x !== old); owed[old] = near.slice(); j = rng.pick(back); near.push(j); }
            for (const k in owed) owed[k] = owed[k].filter((x) => x !== j);
            l.orders.push(j);
          }
        } else for (let i = 0; i < n; i++) {
          if (rng.chance(0.5)) { near = near.slice(); near[rng.int(0, room - 1)] = rng.pick(all(kinds).filter((j) => !near.includes(j))); } // somebody wants something new
          l.orders.push(rng.pick(near.filter((j) => j !== l.orders[i - 1])));
        }
        l.messy = l.orders.map(() => f === 4 && rng.chance(0.62));
        if (l.start.includes(l.orders[seen]) || new Set(l.orders).size < kinds) continue;
        const s0 = this.init(l); l.par = this.rest(l, s0);
        if (l.par < [3, 4, 4, 5][step] || l.par > [5, 7, 9, 11][step]) continue;
        // The rule this kind of job is about must be a best choice at every step. From the second level on, no lazy habit and hardly any lucky run may match it.
        const spots = all(room), mark = (s, k) => s.used[s.on[k]], dust = (s, k) => s.last[s.on[k]], cost = (t) => t.trips + t.washes + this.rest(l, t);
        const dustiest = (s) => least(spots, (k) => dust(s, k)), rarest = (s) => least(spots, (k) => mark(s, k) * 100 + dust(s, k)), rule = [null, dustiest, rarest][f];
        let s = s0, fair = true;
        while (rule && fair && s.at < n) { const left = spots.map((k) => cost(this.away(l, s, k))), low = mark(s, rarest(s)), top = Math.min(...left); fair = spots.every((k) => left[k] === top || (f === 1 ? k !== rule(s) : mark(s, k) > low)); s = this.away(l, s, rule(s)); }
        if (!fair) continue;
        if (step) {
          const walk = (pick) => { let t = s0; for (let i = 0; t.at < n; i++) t = this.away(l, t, pick(t, i)); return t.trips + t.washes; };
          const habits = [...spots.flatMap((p) => [() => p, (t, i) => (i + p) % room]), (t) => least(spots, (k) => -dust(t, k)), dustiest, rarest, ...(f ? [] : [(t) => least(spots, (k) => l.orders.slice(t.at).filter((j) => j === t.on[k]).length)])];
          if (habits.some((h) => h !== rule && walk(h) <= l.par) || ODD.runLevel(this, l, this.naive(l)).status.tips === 3) continue;
          // Later sticky levels also punish picking the jar wanted furthest away without looking at the mess.
          if (f === 4 && step > 1 && walk((t) => least(spots, (k) => -nextUse(l.orders, t.on[k], t.at))) <= l.par) continue;
          const seenAt = new Map(), blind = (t) => { // how often somebody choosing blindly would do as well as the best
            if (t.at >= n) return 1; const key = `${t.at}|${t.on.slice().sort()}|${t.sticky.slice().sort()}`;
            if (!seenAt.has(key)) { const next = spots.map((k) => this.away(l, t, k)), left = next.map(cost), top = Math.min(...left); seenAt.set(key, sum(next.map((x, k) => (left[k] === top ? blind(x) : 0))) / room); }
            return seenAt.get(key);
          };
          if (blind(s0) > [[0.08, 0.06, 0.04], [0.12, 0.1, 0.08], [0.2, 0.1, 0.05], null, [0.15, 0.05, 0.03]][f][step - 1]) continue;
        }
        return l;
      }
    },

    // Serves whoever can be served from the counter, up to the first order that is missing.
    serve(l, s) {
      const t = { ...s, last: s.last.slice(), used: s.used.slice(), sticky: s.sticky.slice(), closing: [] };
      while (t.at < l.orders.length && t.on.includes(l.orders[t.at])) {
        const j = l.orders[t.at]; t.last[j] = t.at; t.used[j]++; if (l.messy[t.at] && !t.sticky.includes(j)) t.sticky.push(j); t.at++;
      }
      if (t.at === l.orders.length) { t.closing = t.sticky; t.washes += t.sticky.length; t.sticky = []; } // everything is washed at closing time
      return t;
    },
    init(l) {
      if (l.facet === 3) return { part: 0, size: 0, spent: 0, log: [] };
      const last = l.jars.map((_, j) => (l.start.includes(j) ? l.start.indexOf(j) - l.room : -9)), used = l.marks.slice();
      l.orders.slice(0, l.seen).forEach((j, i) => { last[j] = i; used[j]++; });
      return { at: l.seen, on: l.start.slice(), trips: 0, washes: 0, last, used, sticky: [], closing: [] };
    },
    rest: (l, s) => (s.at >= l.orders.length ? 0 : l.facet === 4 ? chores(l, s.at, s.on, s.sticky) : trips(l.orders, s.at, s.on)),

    away(l, s, k) { return this.act(l, s.sticky.includes(s.on[k]) ? this.act(l, s, { wash: k }) : s, { down: k }); }, // washed first when it must be

    // Actions: { down: place } sends a jar to the cellar, { wash: place } cleans it, { size } sets the counter, 'open' starts the stretch.
    act(l, s, a) {
      if (l.facet === 3) {
        if (s.part >= l.parts.length) return s;
        if (a === 'open') return s.size ? { part: s.part + 1, size: 0, spent: s.spent + minutes(l.parts[s.part], s.size), log: [...s.log, s.size] } : s;
        return a.size >= 1 && a.size <= 6 && a.size !== s.size ? { ...s, size: a.size } : s;
      }
      if (s.at >= l.orders.length) return s;
      if (a.wash !== undefined) return s.sticky.includes(s.on[a.wash]) ? { ...s, washes: s.washes + 1, sticky: s.sticky.filter((j) => j !== s.on[a.wash]) } : s;
      if (s.on[a.down] === undefined || s.sticky.includes(s.on[a.down])) return s;
      const on = s.on.slice(); on[a.down] = l.orders[s.at];
      return this.serve(l, { ...s, on, trips: s.trips + 1 });
    },
    status(l, s) {
      const coins = (gap) => (gap <= 0 ? 3 : gap === 1 ? 2 : 1);
      if (l.facet === 3) {
        const over = s.part >= l.parts.length, gap = s.spent + sum(l.parts.slice(s.part).map((o) => minutes(o, bestSize(o)))) - l.par;
        return { over, won: over, tips: coins(Math.ceil(gap / 3)), text: `${s.spent} min, best is ${l.par} min` };
      }
      const over = s.at >= l.orders.length, spent = s.trips + s.washes, many = (n, w) => `${n} ${w}${n === 1 ? '' : w === 'wash' ? 'es' : 's'}`;
      return { over, won: over, tips: coins(spent + this.rest(l, s) - l.par), text: l.facet === 4 ? `${many(s.trips, 'trip')}, ${many(s.washes, 'wash')}, best is ${l.par}` : `${many(s.trips, 'trip')}, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      const moves = [];
      if (this.status(l, s).tips < 3) return null;
      if (l.facet === 3) { for (let p = s.part; p < l.parts.length; p++) { const n = bestSize(l.parts[p]); if (p > s.part || s.size !== n) moves.push({ size: n }); moves.push('open'); } return moves; }
      while (!this.status(l, s).over) {
        const worth = (k) => { const t = this.act(l, { ...s, sticky: s.sticky.filter((j) => j !== s.on[k]) }, { down: k }); return (s.sticky.includes(s.on[k]) ? 1 : 0) + t.trips + t.washes + this.rest(l, t); };
        const k = least(s.on.map((_, i) => i), (i) => worth(i) * 1000 + (l.facet === 2 ? s.used[s.on[i]] : l.facet === 1 ? s.last[s.on[i]] : -nextUse(l.orders, s.on[i], s.at) / 1000));
        if (s.sticky.includes(s.on[k])) { moves.push({ wash: k }); s = this.act(l, s, { wash: k }); }
        moves.push({ down: k }); s = this.act(l, s, { down: k });
      }
      return moves;
    },
    // The obvious ways: the jar that has stood there longest goes, the dustiest goes, a place for every jar on the list, wash whatever is sticky.
    naive(l) {
      const moves = []; let s = this.init(l); const go = (a) => { moves.push(a); s = this.act(l, s, a); };
      if (l.facet === 3) { for (const o of l.parts) { go({ size: new Set(o).size }); go('open'); } return moves; }
      const line = l.start.slice(); // in order of arrival
      while (s.at < l.orders.length) {
        if (l.facet === 4) for (const j of s.sticky) go({ wash: s.on.indexOf(j) });
        const j = l.facet === 2 ? least(s.on, (x) => s.last[x]) : l.facet === 4 ? least(s.on, (x) => -nextUse(l.orders, x, s.at)) : line.shift();
        line.push(l.orders[s.at]); go({ down: s.on.indexOf(j) });
      }
      return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, P = K.path, R = K.rect, C = K.circle, L = K.line, oval = (cx, cy, rx, ry, fill, more = {}) => K.el('ellipse', { cx, cy, rx, ry, fill, ...more });
      const kinds = l.jars.length, sizing = f === 3, spots = sizing ? 6 : l.room, hidden = f === 1 || f === 2;
      // What is in each jar, drawn small enough for a ticket and large enough for a label.
      const ICON = [
        () => [P('M0 11Q-11 2-9.500-4-6-9 0-6 6-9 9.500-4 11 2 0 11Z', 'rose-d'), P('M-6-6 0-11 6-6 0-3Z', 'sage-d'), C(-3, 0, 1.3, 'paper'), C(3, 0, 1.3, 'paper'), C(0, 5, 1.3, 'paper')],
        () => [oval(-4, -6, 4, 6, 'sky'), oval(4, -6, 4, 6, 'sky'), oval(0, 3, 10, 7, 'butter-d'), P('M-3-3V9M3-3V9', 'none', { stroke: 'on', 'stroke-width': 2.6 }), C(8, 2, 1.3, 'on')],
        () => [P('M-9 9Q-11-9 10-10 10 10-9 9Z', 'sage-d'), P('M-9 9 4-4M-2 2V-4M-2 2H4', 'none', { stroke: 'paper', 'stroke-width': 1.800 })],
        () => [P('M-5-10 1-5V3L-5 7-11 3V-5Z', 'sky-d'), P('M5-3 10 1V7L5 11 0 7V1Z', 'sky-d'), P('M-5-10 1-5-5-1-11-5Z', 'paper'), P('M5-3 10 1 5 4 0 1Z', 'paper')],
        () => [P('M0-10Q4-4 0 0', 'none', { stroke: 'sage-d', 'stroke-width': 2.4 }), C(-4, 3, 7, 'lilac-d'), C(5, 4, 6, 'lilac-d'), C(-6, 1, 2, 'paper')],
        () => [K.el('g', { transform: 'rotate(-35)' }, oval(-1, -5, 9, 5, 'peach-d'), L(-5, -6, 1, -6, 'paper', 1.800)), K.el('g', { transform: 'rotate(25)' }, oval(2, 6, 9, 5, 'peach-d'), L(-2, 5, 4, 5, 'paper', 1.800))],
        () => [L(0, 11, 0, -8, 'butter-d', 2.2), ...[[-4, 4, -40], [4, 4, 40], [-4, -2, -40], [4, -2, 40], [0, -8, 0]].map(([x, y, a]) => oval(0, 0, 3, 5, 'butter-d', { transform: `translate(${x} ${y}) rotate(${a})` }))],
      ];
      const icon = (j, x, y, size) => K.el('g', { transform: `translate(${x} ${y}) scale(${size / 24})` }, ...ICON[l.jars[j]]());

      // ---- room -----------------------------------------------------------------------------------
      const back = K.g(), rail = K.g(), front = K.g(), glow = K.g(), shelf = K.g(), pads = K.g(), floor = K.g(), top = K.g(); stage.append(back, rail, front, shelf, floor, pads, top);
      const orders = (part) => (sizing ? l.parts[Math.min(part, l.parts.length - 1)] : l.orders), count = orders(0).length, lines = count > 7 ? 2 : 1, per = Math.ceil(count / lines), pitch = Math.min(lines === 1 ? 50 : 56, 340 / per), tw = pitch - 6, th = lines === 1 ? 62 : 44;
      const TX = (i) => 180 + (i % per - (per - 1) / 2) * pitch, TY = (i) => (lines === 1 ? 58 : 37 + Math.floor(i / per) * 54);
      const grow = lines === 1 ? 1.35 : 1, cp = Math.min(82 * grow, 328 / spots), jw = 54, jh = 74, tall = Math.min(grow, (cp - 3) / jw), CX = (k) => 180 + (k - (spots - 1) / 2) * cp, CY = 219 - (jh / 2) * tall, deep = sizing ? 365 : 446;
      const sp = Math.min(78, 330 / kinds), small = Math.min(sizing ? 0.84 : 0.95, (sp - 5) / jw), SX = (j) => 180 + (j - (kinds - 1) / 2) * sp, SY = sizing ? 325 : 333;
      for (let i = 0; i < lines; i++) back.append(L(0, 13 + i * 54, 360, 13 + i * 54, 'soft', 2));
      back.append(R(10, 285, 340, deep - 285, 'lilac-d', 16), ...[[24, 296, 40], [84, 296, 52], [238, 296, 44], [292, 296, 42]].map(([x, y, w]) => R(x, y, w, 5, 'lilac', 2.5, { opacity: 0.35 })), R(18, SY + jh * small / 2 - 1, 324, 8, 'peach-d', 3));
      const wood = (x, w) => [R(x, 228, w, 48, 'peach-d', 6), R(x, 219, w, 13, 'peach', 5), R(x, 229, w, 3, 'on', 0, { opacity: 0.18 })];
      if (!sizing) back.append(...wood(8, 344));

      function jar(j) {
        const c = TINT[l.jars[j]], d = `${c}-d`, n = K.g(SX(j), SY), body = K.el('g'); n.append(body);
        n.look = (dust = 0, sticky = false) => {
          K.clear(body);
          body.append(R(-jw / 2, -jh / 2 + 11, jw, jh - 11, c, 12), P(`M${jw / 2 - 14} ${-jh / 2 + 11}h2a12 12 0 0 1 12 12v${jh - 35}a12 12 0 0 1-12 12h-8q6-30 6-${jh - 11}Z`, d), R(-jw / 2 + 5, -jh / 2, jw - 10, 13, d, 4), R(-jw / 2 + 5, -jh / 2, jw - 18, 5, c, 2.5), R(-jw / 2 + 5, -11, jw - 10, 36, 'paper', 6), icon(j, 0, 7, 27));
          if (dust > 1) { const h = Math.min(15, dust * 2.2), w = jw - 8; body.append(P(`M${-w / 2} ${-jh / 2 + 3}Q${-w / 2} ${-jh / 2 - h} ${-w / 5} ${-jh / 2 - h * 0.7}Q0 ${-jh / 2 - h * 1.4} ${w / 5} ${-jh / 2 - h * 0.6}Q${w / 2} ${-jh / 2 - h} ${w / 2} ${-jh / 2 + 3}Z`, 'paper-d')); if (dust > 4) body.append(P(`M${-jw / 2} -20l12-6M${-jw / 2} -12Q-22-17-20-24M${-jw / 2} -8Q-17-14-15-25`, 'none', { stroke: 'paper-d', 'stroke-width': 1.6 })); }
          if (sticky) body.append(P(`M${-jw / 2 + 3} ${-jh / 2 + 9}H${jw / 2 - 3}V-8q-4 8-8 0V-16q-5-5-8 0V4q-5 9-10 0V-14q-4-5-7 0V-4q-5 8-9 0V-16q-5-4-6 0Z`, 'on', { opacity: 0.82 }), C(-12, -17, 1.800, 'paper'), C(9, -12, 1.800, 'paper'));
          return n;
        };
        return n.look();
      }
      const jars = l.jars.map((_, j) => { const n = jar(j); shelf.append(n); n.style.pointerEvents = 'none'; return n; });
      const ghosts = l.jars.map((_, j) => { const g = K.g(SX(j), SY, R(-jw * small / 2, -jh * small / 2 + 6, jw * small, jh * small - 6, 'none', 9, { stroke: 'lilac', 'stroke-width': 1.800, 'stroke-dasharray': '4 5' })); back.append(g); return g; });
      const put = (j, spot) => { const n = jars[j], home = spot < 0; n.at(home ? SX(j) : CX(spot), home ? SY : CY); n.style.scale = home ? small : tall; ghosts[j].style.opacity = home ? 0 : 1; };
      const slide = (j, spot, ms = 280) => { const n = jars[j], home = spot < 0, done = n.move(home ? SX(j) : CX(spot), home ? SY : CY, ms); if (n.style.transition !== 'none') n.style.transition += `, scale ${ms}ms`; n.style.scale = home ? small : tall; return done; };

      // ---- orders ---------------------------------------------------------------------------------
      let tickets = [];
      function hang(part, at) {
        K.clear(rail); tickets = orders(part).map((j, i) => {
          const secret = hidden && i > at, n = K.g(TX(i), TY(i)), c = secret ? 'paper' : TINT[l.jars[j]], now = i === at;
          n.append(R(-tw / 2, -th / 2 + 3, tw, th, `${c}-d`, 8), R(-tw / 2, -th / 2, tw, th, c, 8, now ? { stroke: 'ink', 'stroke-width': 3.500 } : {}), R(-3, -th / 2 - 6, 6, 12, 'peach-d', 2));
          if (secret) n.append(K.text(0, 3, '?', { size: 20, fill: 'on' })); else n.append(C(0, 3, Math.min(tw, th) / 2 - 4, 'paper'), icon(j, 0, 3, Math.min(25, tw * 0.62)));
          if (!sizing && l.messy[i]) n.append(P(`M${-tw / 2} ${th / 2 - 7}V${th / 2}q3 9 7 1q4-4 6 0q3 14 8 1q4-5 7-1q3 9 6 1q3-3 ${tw - 34} 0V${th / 2 - 7}Z`, 'on'));
          n.style.opacity = i < at ? (hidden ? 0.6 : 0.28) : 1; if (secret) n.style.opacity = 0.75; rail.append(n); return n;
        });
      }
      const pip = (x, y, size, kind) => { // a footprint for a trip, a drop for a wash, a dashed ring for one still to spare
        const g = K.g(x, y); g.style.scale = size; g.append(kind ? C(0, 0, 11, kind === 'late' ? 'rose' : kind === 'wash' ? 'sky' : 'butter') : C(0, 0, 10, 'none', { stroke: 'lilac', 'stroke-width': 2, 'stroke-dasharray': '3 4' }));
        if (kind === 'wash') g.append(P('M0-7Q6 1 5 3A5 4.600 0 0 1-5 3Q-6 1 0-7Z', 'sky-d')); else if (kind) g.append(oval(-3.500, 1, 2.5, 4.2, 'on'), oval(3.500, -2, 2.5, 4.2, 'on'), C(-3.500, 7, 1.700, 'on'), C(3.500, 4, 1.700, 'on'));
        return g;
      };
      return sizing ? choosing() : swapping();

      // ---- send one down, fetch one up --------------------------------------------------------------
      function swapping() {
        const age = (s, j) => s.at - 1 - s.last[j], mouse = K.g(318, 396); floor.append(mouse);
        if (f === 4) mouse.append(P('M12 6Q26 8 24-6', 'none', { stroke: 'rose-d', 'stroke-width': 3, 'stroke-linecap': 'round' }), oval(2, 3, 15, 10, 'paper-d'), C(-4, -8, 6, 'paper-d'), C(-4, -8, 3, 'rose'), C(-13, 3, 2, 'rose-d'), C(-7, 0, 1.700, 'on'));
        const bill = K.g(); floor.append(bill);
        const tally = (n, x) => { const g = K.el('g'), w = 5.500; for (let i = 0; i < n; i++) { const b = Math.floor(i / 5), q = i % 5, end = (n - 1) % 5, wide = Math.floor((n - 1) / 5) * 27 + (end < 4 ? end : 3) * w, x0 = x - wide / 2 + b * 27; g.append(q < 4 ? L(x0 + q * w, 236, x0 + q * w, 248, 'paper', 2.4) : L(x0 - 4, 246, x0 + 4 * w - 2, 238, 'paper', 2.4)); } return g; };
        const marks = K.g(); front.append(marks);
        const foot = (s) => { K.clear(bill);
          const n = Math.max(l.par, s.trips + s.washes), gap = Math.min(34, (f === 4 ? 250 : 270) / n), x0 = 180 - ((n - 1) / 2) * gap - (f === 4 ? 20 : 0); // room for the mouse
          for (let i = 0; i < n; i++) bill.append(pip(x0 + i * gap, 409, Math.min(1.25, gap / 26), i >= s.trips + s.washes ? null : i >= l.par ? 'late' : i < s.trips ? 'trip' : 'wash'));
        };
        function paint(s) {
          hang(0, s.at); K.clear(marks); K.clear(pads); K.clear(glow);
          jars.forEach((n, j) => { const k = s.on.indexOf(j); put(j, k); n.look(k < 0 || f === 4 || f === 0 ? 0 : age(s, j), s.sticky.includes(j)); });
          s.on.forEach((j, k) => { if (f === 2) marks.append(tally(s.used[j], CX(k))); });
          foot(s);
          if (s.at >= l.orders.length) return;
          const want = l.orders[s.at]; glow.append(R(SX(want) - (jw * small) / 2 - 5, SY - (jh * small) / 2 - 5, jw * small + 10, jh * small + 10, 'butter', 13)); shelf.append(glow, jars[want]); // in front of its neighbours
          s.on.forEach((j, k) => {
            const dirty = s.sticky.includes(j), pad = K.g(CX(k), 0), y = f === 2 ? 263 : 254;
            pad.append(R(-cp / 2 + 2, 134, cp - 4, dirty ? 84 : 144, 'transparent', 0), dirty ? '' : P(`M-11 ${y - 7}H11L0 ${y + 7}Z`, 'butter', { stroke: 'on', 'stroke-width': 1.600, 'stroke-linejoin': 'round' }));
            pads.append(K.tap(pad, () => { if (dirty) { K.sfx('no'); jars[j].shake(); K.float(top, CX(k), 140, 'too sticky', 'bad'); mouse.shake(); } else act({ down: k }); }, `Send the ${NAMES[l.jars[j]]} down`));
            if (!dirty) return;
            const tap = K.g(CX(k), 253); tap.append(K.el('g', { class: 'face' }, R(-27, -17, 54, 40, 'sky-d', 12), R(-27, -21, 54, 40, 'sky', 12), R(-15, -9, 30, 18, 'butter', 5), R(-15, 4, 30, 6, 'butter-d', 3), C(-7, -3, 2, 'butter-d'), C(1, 1, 1.700, 'butter-d'), C(7, -4, 2, 'butter-d'), C(15, -12, 4, 'paper'), C(9, -15, 2.4, 'paper')));
            pads.append(K.tap(tap, () => act({ wash: k }), `Wash the ${NAMES[l.jars[j]]} jar`));
          });
        }
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            if (a.wash !== undefined) { K.sfx('soft'); const n = jars[prev.on[a.wash]]; paint(s); [[-20, -30], [18, -22], [-10, 6], [22, 12]].forEach(([x, y]) => { const b = K.g(CX(a.wash) + x, CY + y, C(0, 0, 7, 'paper'), C(-2, -2, 2, 'sky')); top.append(b); b.move(b.x0, b.y0 - 26, 420); b.out(420); }); await n.pop(300); return undefined; }
            const out = prev.on[a.down], want = l.orders[prev.at]; K.clear(pads); K.clear(glow); K.sfx('whoosh');
            jars[out].look(); slide(out, -1); ghosts[want].style.opacity = 1; ghosts[out].style.opacity = 0; await slide(want, a.down); foot({ ...prev, trips: s.trips });
            const each = Math.min(150, 520 / (s.at - prev.at));
            for (let i = prev.at; i < s.at; i++) { // the orders that can now be served, one after another
              const j = l.orders[i]; if (hidden) { hang(0, i); } K.sfx('place'); tickets[i].move(TX(i), TY(i) - 7, 90); jars[j].move(jars[j].x0, CY - 12, 80); await K.wait(each * 0.6); jars[j].move(jars[j].x0, CY, 80); tickets[i].fade(hidden ? 0.6 : 0.28, 90); if (l.messy[i]) jars[j].look(0, true); await K.wait(each * 0.4);
            }
            if (s.closing.length) { for (const j of s.closing) { K.sfx('soft'); jars[j].look(); jars[j].pop(160); await K.wait(150); } }
            paint(s); if (s.at >= l.orders.length) { K.sfx('good'); s.on.forEach((j) => jars[j].shake(260)); await K.wait(360); }
            return undefined;
          },
          where: (s, a) => [{ tap: a.wash !== undefined ? [CX(a.wash), 252] : [CX(a.down), CY] }],
        };
      }

      // ---- choose how many places to open, then watch the stretch ------------------------------------
      function choosing() {
        const bill = K.g(), title = K.g(), go = K.btn({ x: 180, y: 424, w: 150, label: 'Open', on: () => act('open') }), names = PARTS[l.step]; stage.insertBefore(bill, top); stage.append(title, go);
        title.append(R(26, 415, 30, 6, 'peach', 3), R(26, 420, 30, 14, 'peach-d', 3), K.text(81, 424, `${LEAF} min`, { size: 15, fill: 'soft' }), pip(284, 424, 1.1, 'trip'), K.text(320, 424, '1 min', { size: 15, fill: 'soft' })); // what each thing costs
        const wide = 336 / l.parts.length;
        const leaves = (n) => { K.clear(front); for (let k = 0; k < 6; k++) { const x = CX(k) - cp / 2 + 1; if (k < n) front.append(...wood(x, cp - 2), K.text(CX(k), 254, `${LEAF} min`, { size: 14, fill: 'on' })); else front.append(R(x, 140, cp - 2, 136, 'none', 10, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 6' })); } };
        // One bar per stretch: minutes for places, then minutes for trips.
        const bars = (s) => { K.clear(bill); names.forEach((name, p) => { const x = 12 + p * wide, size = s.log[p], y = 371; bill.append(R(x + 3, y, wide - 6, 22, 'well', 6)); if (size === undefined) { bill.append(K.text(x + wide / 2, y + 11, name, { size: 14, fill: p === s.part ? 'ink' : 'soft' })); return; } const t = minutes(l.parts[p], size), u = (wide - 44) / 24, a = size * LEAF * u; bill.append(R(x + 6, y + 4, a, 14, 'peach', 3), R(x + 7 + a, y + 4, (t - size * LEAF) * u, 14, 'butter', 3), K.text(x + wide - 20, y + 11, t, { size: 15, fill: 'ink' })); }); };
        function paint(s) {
          const over = s.part >= l.parts.length, part = over ? s.part - 1 : s.part, size = over ? s.log[part] : s.size; hang(part, over ? 99 : -1); leaves(size); bars(s); K.clear(pads); go.set({ dim: !s.size });
          const end = over ? stretch(l.parts[part], size).on : []; jars.forEach((_, j) => put(j, end.indexOf(j)));
          for (let k = 0; k < 6; k++) { const pad = K.g(CX(k), 208, R(-cp / 2, -68, cp, 136, 'transparent', 0)); if (k >= size && !over) pad.append(P('M-9 0H9M0-9V9', 'none', { stroke: 'soft', 'stroke-width': 3.4, 'stroke-linecap': 'round' })); pads.append(K.tap(pad, () => act({ size: k + 1 }), `${k + 1} ${k ? 'places' : 'place'} on the counter`)); }
        }
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            if (a !== 'open') { K.sfx(s.size > prev.size ? 'place' : 'soft'); return paint(s); }
            const list = l.parts[prev.part], run = stretch(list, prev.size), each = 2100 / list.length; K.clear(pads); go.set({ dim: true });
            for (let i = 0; i < list.length; i++) {
              const step = run.log[i], j = list[i]; tickets[i].move(TX(i), TY(i) - 6, each * 0.4);
              if (step) { K.sfx('soft'); if (step.out !== null) { slide(step.out, -1, each * 0.8); ghosts[step.out].style.opacity = 0; } ghosts[j].style.opacity = 1; K.float(top, CX(step.spot), 146, '+1', 'ink'); await slide(j, step.spot, each * 0.85); await K.wait(each * 0.15); } else { K.sfx('place'); await jars[j].pop(each * 0.7); }
              tickets[i].fade(0.28, 80);
            }
            await K.wait(260); K.sfx(minutes(list, prev.size) <= minutes(list, bestSize(list)) ? 'good' : 'no'); paint(s); if (s.part < l.parts.length) { tickets.forEach((t) => t.enter(200)); await K.wait(200); }
            return undefined;
          },
          where: (s, a) => [{ tap: a === 'open' ? [180, 424] : [CX(a.size - 1), 200] }],
        };
      }
    },
  };
  ODD.job(job);
}
})();
(() => {
// One Cook: one pan, many orders. Tap who to cook for next. Waiting is what costs you.
{
  const { ODD } = globalThis;
  const DISH = ['sandwich', 'cake', 'pot', 'bread', 'cup', 'plate'];
  const SLICE = 2;
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  // Cost so far, by kind of job: total wait, wait times people, worst lateness, or first bites.
  const cost = (l, s) => {
    const each = l.orders.map((o, i) => (s.end[i] === null ? null : s.end[i] - o.at));
    if (l.facet === 2) return sum(l.orders.map((o, i) => (each[i] ?? 0) * o.people));
    if (l.facet === 3) return Math.max(0, ...l.orders.map((o, i) => (s.end[i] === null ? 0 : s.end[i] - o.by)));
    if (l.facet === 4) return sum(s.first.map((t) => t ?? 0));
    return sum(each.map((t) => t ?? 0));
  };
  // The pick that theory makes at this moment.
  const best = (l, s) => {
    const here = l.orders.map((o, i) => i).filter((i) => s.left[i] > 0 && l.orders[i].at <= s.now);
    const rank = { 0: (i) => s.left[i], 1: (i) => s.left[i], 2: (i) => l.orders[i].mins / l.orders[i].people, 3: (i) => l.orders[i].by, 4: (i) => (s.first[i] === null ? 0 : 100) + Math.min(SLICE, s.left[i]) }[l.facet];
    return here.sort((a, b) => rank(a) - rank(b) || a - b)[0];
  };

  const job = {
    id: 'onecook',
    facets: [
      { nudge: 'Who can you get out of the way fastest?', aha: 'Quick ones first. Everyone behind a short order waits less.',
        term: 'Shortest job first', idea: 'Each minute of the current job is a minute of waiting for everyone behind it. Doing short jobs first keeps that total as small as it can be.',
        formula: 'total wait = Σ finish times', use: 'Printer lines, background jobs and support tickets all feel faster when small ones are not stuck behind big ones.',
        breaks: 'Long jobs can wait forever if short ones keep arriving. Give every job a rising priority as it ages.' },
      { nudge: 'Someone new came in. Is their order shorter than what is left?', aha: 'You put a long order down when a shorter one walked in.',
        term: 'Shortest remaining time first', idea: 'When a new job arrives, compare it with what is left of the current one, not with its full length. Pause the current job if the new one is shorter.',
        formula: 'run the job with the least time left', use: 'Web servers that send small files first, and operating systems that keep your typing smooth while a big task runs.',
        breaks: 'Pausing is not free. If switching costs more than it saves, the machine spends its time swapping instead of working.' },
      { nudge: 'Big tables count for more. Weigh people against minutes.', aha: 'Fewest minutes per person goes first. That is the fair trade.',
        term: 'Weighted scheduling', idea: 'When some jobs matter more, sort by time divided by importance. The smallest ratio goes first.',
        formula: 'order by minutes ÷ weight', use: 'Deciding what to build next: value against effort is this same sum. So is choosing which customer outage to fix first.',
        breaks: 'It fails when everything is marked urgent. If all weights are equal, you are back to shortest first.' },
      { nudge: 'Ignore how long each one takes. Who needs it soonest?', aha: 'Soonest promise first. If that order runs late, every order does.',
        term: 'Earliest deadline first', idea: 'To keep the worst delay as small as possible, always work on the job with the nearest deadline, however long it is.',
        formula: 'minimise max(finish − deadline)', use: 'Audio and video playback, where each frame has a deadline, and planning releases with fixed dates.',
        breaks: 'When there is more work than time, it makes everything a little late. Drop something early instead.' },
      { nudge: 'Give everyone a little before anyone gets it all.', aha: 'A little for everyone first. Nobody sat with an empty plate.',
        term: 'Round robin', idea: 'Give each job a short turn, then move to the next. Nothing finishes first, but everything starts soon.',
        formula: 'first response ≤ (n − 1) × turn length', use: 'How one processor runs dozens of apps at once, and how a shared server stays responsive for every user.',
        breaks: 'Turns that are too short waste time on switching. Turns that are too long bring back the long wait.' },
    ],
    goal: (l) => ['Cook for everyone with the least waiting.', 'More guests will walk in. Keep the waiting low.', 'Bigger tables grumble more. Keep the grumbling low.',
      'Each guest has a time to leave. Keep everyone close to it.', 'Get everyone a first bite soon.'][l.facet],

    make(rng, f, step) {
      const n = [[4, 5, 6, 6], [3, 4, 5, 6], [4, 5, 6, 6], [4, 5, 6, 6], [3, 4, 5, 6]][f][step];
      for (;;) {
        const mins = f === 4 ? Array.from({ length: n }, () => rng.int(3, 6)) : rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], n);
        const l = { facet: f, orders: mins.map((m, i) => ({ mins: m, dish: rng.int(0, DISH.length - 1), who: rng.int(0, 90), at: 0, people: 1, by: 0 })) };
        if (f === 1) { let t = 0; l.orders.forEach((o, i) => { if (i > (step > 1 ? 1 : 0)) { t += rng.int(1, 4); o.at = t; } }); }
        if (f === 2) l.orders.forEach((o) => { o.people = rng.int(1, 5); });
        if (f === 3) { let t = 0; rng.shuffle(l.orders).forEach((o) => { t += o.mins; o.by = Math.max(o.mins, t + rng.int(-3, 1)); }); }
        const top = ODD.runLevel(job, l, job.solve(l)); l.par = cost(l, top.last);
        if (step) { const { status } = ODD.runLevel(job, l, job.naive(l)); if (status.tips === 3) continue; }
        if (f === 3 && new Set(l.orders.map((o) => o.by)).size < n) continue;
        return l;
      }
    },
    init: (l) => ({ now: 0, left: l.orders.map((o) => o.mins), end: l.orders.map(() => null), first: l.orders.map(() => null), pan: null, ran: 0 }),

    // An action is the number of the guest to cook for. The cook goes on until it is ready, or something new happens.
    act(l, s, i) {
      if (!(s.left[i] > 0) || l.orders[i].at > s.now) return s;
      const comes = l.orders.map((o) => o.at).filter((t) => t > s.now), stop = comes.length ? Math.min(...comes) - s.now : Infinity;
      const ran = Math.min(s.left[i], stop, l.facet === 4 ? SLICE : Infinity), t = { ...s, left: s.left.slice(), end: s.end.slice(), first: s.first.slice(), now: s.now + ran, pan: i, ran };
      t.left[i] -= ran; if (t.first[i] === null) t.first[i] = s.now;
      if (!t.left[i]) t.end[i] = t.now;
      // Nobody here yet: the clock runs on to the next guest.
      if (!l.orders.some((o, j) => t.left[j] > 0 && o.at <= t.now)) { const later = l.orders.filter((o, j) => t.left[j] > 0).map((o) => o.at); if (later.length) t.now = Math.min(...later); }
      return t;
    },
    status(l, s) {
      const over = s.left.every((x) => x === 0) || (l.facet === 4 && s.first.every((x) => x !== null));
      // The coins show the best result still within reach.
      let end = s; while (!end.left.every((x) => x === 0) && !(l.facet === 4 && end.first.every((x) => x !== null))) end = this.act(l, end, best(l, end));
      const got = cost(l, end), slack = Math.max(l.facet === 3 ? 2 : 1, l.par * 0.12);
      return { over, won: over, tips: got <= l.par ? 3 : got <= l.par + slack ? 2 : 1,
        text: over ? `${cost(l, s)} ${['min of waiting', 'min of waiting', 'grumbles', 'min late at worst', 'min to first bites'][l.facet]}, best is ${l.par}` : `${s.now} min gone` };
    },
    solve(l, s = this.init(l)) {
      const moves = [];
      while (!this.status(l, s).over) { const i = best(l, s); moves.push(i); s = this.act(l, s, i); }
      return moves;
    },
    // The obvious way: first come, first served, and finish what you start.
    naive(l) {
      const moves = []; let s = this.init(l), at = null;
      while (!this.status(l, s).over) { const here = l.orders.map((_, i) => i).filter((i) => s.left[i] > 0 && l.orders[i].at <= s.now); at = s.left[at] > 0 ? at : here[0]; moves.push(at); s = this.act(l, s, at); }
      return moves;
    },

    view(K, stage, l, act) {
      const n = l.orders.length, cols = n <= 4 ? 2 : 3, rows = Math.ceil(n / cols), cw = cols === 2 ? 150 : 114, ch = rows === 1 ? 178 : 160;
      const spot = (i) => { const r = Math.floor(i / cols), wide = Math.min(cols, n - r * cols); return [180 + ((i % cols) - (wide - 1) / 2) * cw, 116 + ch * (r + 0.5)]; };
      const stove = K.g(180, 54), room = K.g(); stage.append(stove, room);
      stove.append(K.rect(-164, -40, 328, 84, 'well', 18));
      const clock = K.g(-118, 0), panFood = K.g(70, -12), note = K.g(-46, 0); stove.append(clock, K.rect(24, 6, 92, 16, 'on', 8), K.rect(112, 8, 42, 9, 'line', 4), panFood, note);
      const cards = l.orders.map((o, i) => {
        const [x, y] = spot(i), c = K.g(x, y); room.append(c);
        return K.tap(c, () => act(i), `Guest ${i + 1}, ${o.mins} minutes`);
      });
      const paint = (s) => {
        K.clear(clock); clock.append(K.art('clock', 0, 0, 58));
        K.clear(note); note.append(K.text(0, 0, `${s.now} min`, { size: 22, weight: 700 }));
        l.orders.forEach((o, i) => {
          const c = cards[i], here = o.at <= s.now, gone = s.end[i] !== null, fed = l.facet === 4 && s.first[i] !== null; K.clear(c);
          const w = cw - 10, h = ch - 14, face = K.el('g', { class: 'face' }); c.append(face);
          if (!here) { face.append(K.rect(-w / 2, -h / 2, w, h, 'none', 16, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 7' }), K.text(0, 0, `in at ${o.at} min`, { size: 16, fill: 'soft', w: w - 16 })); c.style.opacity = 0.8; return; }
          c.style.opacity = gone ? 0.42 : 1;
          face.append(K.rect(-w / 2, -h / 2 + 4, w, h, 'paper-d', 16), K.rect(-w / 2, -h / 2, w, h, gone || fed ? 'sage' : 'paper', 16));
          const extra = o.people > 1 ? Math.min(2, o.people - 1) : 0;
          for (let k = extra; k >= 0; k--) face.append(K.person(o.who + k * 3, -w / 4 + 4 + k * 11, -h / 2 + 32 - k * 2, 42));
          face.append(K.art(DISH[o.dish], w / 4 + 2, -h / 2 + 32, 38));
          // One block per minute of cooking.
          const per = Math.min(9, o.mins), bw = Math.min(14, (w - 16) / per);
          for (let k = 0; k < o.mins; k++) face.append(K.rect(-((o.mins * bw) / 2) + k * bw + 1, -h / 2 + 62, bw - 2, 16, k < o.mins - s.left[i] ? 'paper-d' : 'peach-d', 3));
          const line = l.facet === 2 ? `${o.people} ${o.people === 1 ? 'person' : 'people'}` : l.facet === 3 ? `leaves at ${o.by}` : null;
          face.append(K.text(0, -h / 2 + 97, gone ? 'done' : `${s.left[i]} min`, { size: 18, weight: 700, fill: 'on' }));
          if (line) face.append(K.text(0, -h / 2 + 120, line, { size: 16, weight: 500, fill: 'on', w: w - 8, lines: 1 }));
          else if (gone || fed) face.append(K.text(0, -h / 2 + 120, gone ? `at ${s.end[i]} min` : 'has a bite', { size: 15, weight: 500, fill: 'on', w: w - 8, lines: 1 }));
        });
      };
      return {
        async draw(s, prev, i) {
          if (!prev) { K.clear(panFood); if (s.pan !== null && !this.done) panFood.append(K.art(DISH[l.orders[s.pan].dish], 0, 0, 40)); return paint(s); }
          K.clear(panFood); panFood.append(K.art(DISH[l.orders[i].dish], 0, 0, 40)); panFood.pop(160); K.sfx('place');
          // The clock ticks once per minute of cooking.
          for (let m = 1; m <= s.ran; m++) {
            const half = { ...prev, now: prev.now + m, left: prev.left.map((x, j) => (j === i ? x - m : x)) };
            await K.wait(Math.max(70, 420 / s.ran)); paint(m === s.ran ? s : half);
          }
          if (s.left[i] === 0) { K.sfx('good'); await cards[i].pop(200); }
          return undefined;
        },
        where: (s, i) => [{ tap: spot(i) }],
      };
    },
  };
  ODD.job(job);
}
})();
(() => {
// Shared Spoons: cooks round one table hold some tools and wait for others. Keep the table from jamming.
{
  const { ODD } = globalThis;
  const sum = (a) => a.reduce((x, y) => x + y, 0), range = (n) => Array.from({ length: n }, (_, i) => i), plus = (a, b) => a.map((x, k) => x + b[k]);

  const fits = ([spoons, pots = 0]) => spoons * 16 + pots * 26 <= 94; // the tools of one cook must fit on a mat

  // ---- idea 1: who can finish with what lies on the table -------------------------------------
  // A cook takes what is missing. Anything the table lacks comes from next door and then stays on the table.
  const serve = (l, s, i) => {
    const c = l.cooks[i], gap = c.want.map((w, k) => Math.max(0, w - s.free[k]));
    return { free: s.free.map((f, k) => f + gap[k] + c.have[k]), lent: plus(s.lent, gap), done: [...s.done, i] };
  };
  // Fewest tools borrowed by the end of the day, and who to serve now to get there.
  const leastLent = (l, start) => {
    const memo = new Map();
    const go = (s) => {
      const left = range(l.cooks.length).filter((i) => !s.done.includes(i)); if (!left.length) return [sum(s.lent), null];
      const key = `${left}|${s.lent}`; if (memo.has(key)) return memo.get(key);
      const ready = left.find((i) => l.cooks[i].want.every((w, k) => w <= s.free[k])); // finishing never hurts
      let best = [Infinity, null];
      for (const i of ready === undefined ? left : [ready]) { const [c] = go(serve(l, s, i)); if (c < best[0]) best = [c, i]; }
      memo.set(key, best); return best;
    };
    return go(start);
  };

  // ---- idea 2: a ring of cooks, each waiting for the next --------------------------------------
  // Everyone who can finish does, and hands their tool on, until nobody else can.
  const settle = (l, dropped, done) => {
    const out = done.slice(), free = (j) => dropped.includes(j) || out.includes(j);
    for (let more = true; more;) { more = false; l.cooks.forEach((c, i) => { if (!out.includes(i) && c.wants.every(free) && (dropped.includes(i) || c.wants.length)) { out.push(i); more = true; } }); }
    return out;
  };
  // Cheapest set of cooks who must still let go.
  const cheapestDrop = (l, s) => {
    const left = range(l.cooks.length).filter((i) => !s.done.includes(i) && !s.dropped.includes(i)); let best = [Infinity, null, 0];
    for (let m = 0; m < 1 << left.length; m++) {
      const pick = left.filter((_, k) => m >> k & 1), c = sum(pick.map((i) => l.cooks[i].mins)); if (c > best[0]) continue;
      if (settle(l, [...s.dropped, ...pick], s.done).length === l.cooks.length) best = c === best[0] ? [c, best[1], best[2] + 1] : [c, pick, 1];
    }
    return best;
  };
  const inRing = (l, i, done, dropped) => { // can you get from this cook back to this cook by following the arms?
    const seen = new Set(), todo = l.cooks[i].wants.slice();
    while (todo.length) { const j = todo.pop(); if (j === i) return true; if (seen.has(j) || done.includes(j) || dropped.includes(j)) continue; seen.add(j); todo.push(...l.cooks[j].wants); }
    return false;
  };

  // ---- idea 3: which tool each cook grabs first ------------------------------------------------
  const hands = (l, flip) => l.cooks.map((c, i) => ((c.first === 1) !== flip.includes(i) ? [c.b, c.a] : [c.a, c.b]));
  // The shortest ring of cooks where each one's second tool is the next one's first, or null.
  const findRing = (h) => {
    let best = null;
    h.forEach((_, start) => {
      const walk = (path) => { if (best && path.length >= best.length) return; const want = h[path[path.length - 1]][1]; if (want === h[start][0] && path.length > 1) { best = path; return; } h.forEach((x, i) => { if (i > start && x[0] === want && !path.includes(i)) walk([...path, i]); }); };
      walk([start]);
    });
    return best;
  };
  const wrongWay = (l) => range(l.cooks.length).filter((i) => { const [x, y] = hands(l, [])[i]; return l.tags[x] > l.tags[y]; });

  // ---- idea 4: lend now, or not yet ------------------------------------------------------------
  const full = (l, s, i) => s.have[i].every((h, k) => h >= l.cooks[i].need[k]);
  const cannotFinish = (l, s) => { // the cooks who are left over when everybody who can finish has done so
    let free = s.free.slice(), left = range(l.cooks.length).filter((i) => !s.done.includes(i));
    for (;;) { const i = left.find((c) => l.cooks[c].need.every((n, k) => n - s.have[c][k] <= free[k])); if (i === undefined) return left; free = plus(free, s.have[i]); left = left.filter((c) => c !== i); }
  };
  const allCanFinish = (l, s) => !cannotFinish(l, s).length;
  const answer = (l, s, a) => {
    if (s.stuck || !s.line.length) return s;
    const [c, k] = s.line[0], rest = s.line.slice(1);
    if (a === 'wait') return rest.length ? { ...s, line: [...rest, s.line[0]], waits: s.waits + 1 } : s;
    if (a !== 'lend' || !s.free[k]) return s;
    const t = { ...s, line: rest, free: s.free.map((f, j) => f - (j === k ? 1 : 0)), have: s.have.map((h, i) => (i === c ? h.map((x, j) => x + (j === k ? 1 : 0)) : h)) };
    if (full(l, t, c)) { t.free = plus(t.free, t.have[c]); t.done = [...s.done, c]; }
    t.stuck = !allCanFinish(l, t);
    return t;
  };
  // Fewest more times to say not yet, and the next answer on that way.
  const fewestWaits = (l, start) => {
    if (start.stuck) return [Infinity, null];
    let ring = [[start, null]]; const seen = new Set();
    for (let waits = 0; waits < 12 && ring.length; waits++) {
      const later = [];
      for (const todo = ring; todo.length;) {
        const [s, first] = todo.pop(), key = `${s.line.join(';')}|${s.done}`; if (seen.has(key)) continue; seen.add(key);
        if (!s.line.length) return [waits, first];
        const yes = answer(l, s, 'lend'), no = answer(l, s, 'wait');
        if (yes !== s && !yes.stuck) todo.push([yes, first ?? 'lend']); if (no !== s) later.push([no, first ?? 'wait']);
      }
      ring = later;
    }
    return [Infinity, null];
  };

  // How somebody plays who only counts: one is always kept back, unless it is the very last one a cook needs.
  const keepOneBack = (l, s) => {
    while (s.line.length && !s.stuck && s.waits < 9) { const [c, k] = s.line[0], last = l.cooks[c].need.every((n, j) => n - s.have[c][j] === (j === k ? 1 : 0)), t = s.free[k] && (last || sum(s.free) > 1) ? answer(l, s, 'lend') : answer(l, s, 'wait'); if (t === s) break; s = t; }
    return !s.stuck && !s.line.length ? s.waits : Infinity;
  };

  // ---- idea 5: how many may sit down -----------------------------------------------------------
  // They jam when everyone can hold all but their last spoon and nothing is left on the table.
  const canJam = (l, seats) => sum(seats.map((i) => l.guests[i].need - 1)) >= l.pile;
  const smallFirst = (l) => { const out = []; for (const i of range(l.guests.length).sort((a, b) => l.guests[a].need - l.guests[b].need || a - b)) if (!canJam(l, [...out, i])) out.push(i); return out; };

  // ---- where everyone sits ---------------------------------------------------------------------
  const MATS = { 3: [[180, 62], [286, 284], [74, 284]], 4: [[76, 78], [284, 78], [284, 302], [76, 302]], 5: [[180, 58], [296, 160], [252, 318], [108, 318], [64, 160]] };
  const ASK = { 3: [[70, 58], [290, 58], [180, 252]], 4: [[70, 58], [290, 58], [290, 238], [70, 238]] };
  const RING = { 3: [[180, 64], [294, 356], [66, 356]], 5: [[180, 62], [306, 178], [258, 390], [102, 390], [54, 178]], 6: [[108, 62], [252, 62], [310, 230], [252, 398], [108, 398], [50, 230]] };
  const inner = ([x, y], by = x < 60 || x > 300 ? 0.52 : 0.42) => [x + (180 - x) * by, y + (228 - y) * by];
  // An arm bends from the tool a cook holds to the one they want. Two who want each other's get an arm on either side.
  const armOf = (l, i, j) => {
    const at = RING[l.cooks.length], [px, py] = inner(at[i]), [qx, qy] = inner(at[j]), dx = qx - px, dy = qy - py, len = Math.hypot(dx, dy), pair = l.cooks[j].wants.includes(i), mx = (px + qx) / 2, my = (py + qy) / 2;
    const bend = pair ? 30 : Math.min(26, len * 0.18) * ((180 - mx) * -dy + (228 - my) * dx < 0 ? -1 : 1), cx = mx - dy / len * bend, cy = my + dx / len * bend;
    const off = (x, y, d) => { const l2 = Math.hypot(cx - x, cy - y); return [x + (cx - x) / l2 * d, y + (cy - y) / l2 * d]; };
    return { from: off(px, py, 21), bend: [cx, cy], to: off(qx, qy, 25) };
  };
  const along = ({ from, bend, to }) => range(13).map((k) => { const t = k / 12, u = 1 - t; return [0, 1].map((d) => u * u * from[d] + 2 * u * t * bend[d] + t * t * to[d]); });
  const tangled = (l) => { // how often arms cross, and whether one brushes past somebody else's tool
    const at = RING[l.cooks.length], arms = l.cooks.flatMap((c, i) => c.wants.map((j) => ({ i, j, path: along(armOf(l, i, j)) }))), side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    if (arms.some(({ i, j, path }) => at.some((spot, k) => { const [x, y] = inner(spot); return k !== i && k !== j && path.some((p) => Math.hypot(p[0] - x, p[1] - y) < 27); }))) return Infinity;
    const cut = (p, q) => p.slice(1).some((b, m) => q.slice(1).some((d, k) => side(p[m], b, q[k]) * side(p[m], b, d) < 0 && side(q[k], d, p[m]) * side(q[k], d, b) < 0));
    return arms.reduce((n, { path }, x) => n + arms.slice(x + 1).filter((o) => cut(path, o.path)).length, 0);
  };
  const hub = (rim) => { const r = rim === 3 ? 152 : rim === 4 ? 168 : 148, turn = rim === 4 ? -45 : -90, cy = rim === 3 ? 226 : rim === 4 ? 196 : 204; return [...range(rim).map((i) => { const a = (turn + i * 360 / rim) * Math.PI / 180; return [180 + r * Math.cos(a), cy + r * Math.sin(a)]; }), [180, cy]]; };

  const job = {
    id: 'spoons',
    facets: [
      { nudge: 'Who could finish with only what lies on the table?', aha: (l, s) => `${l.cooks.length} cooks, ${sum(s.lent) || 'nothing'} borrowed. Each one left more tools for the next.`,
        term: 'Safe state (banker’s algorithm)', idea: 'A situation is safe when some order lets everyone finish. Look for one who can finish with what is free, take back everything they held, then look again.',
        formula: 'safe: each need ≤ free + already returned', use: 'Sizing a connection pool or a worker’s disk and memory budget, so that jobs which already hold some can always get the rest.',
        breaks: 'It needs every job to state its largest claim up front, which real ones rarely do. If work stops while the pool is used up, list who holds a connection and waits for a second.' },
      { nudge: 'Follow the arms round. Someone outside the ring cannot free it.', aha: (l, s) => `You broke every ring of waiting. It cost ${sum(s.dropped.map((i) => l.cooks[i].mins))} minutes of cooking.`,
        term: 'Deadlock detection and victim choice', idea: 'A deadlock is a ring in which everyone holds something the next one needs. It never clears by itself. Cancel the member of the ring whose lost work is cheapest.',
        formula: 'ring of waits ⇔ deadlock (one copy of each)', use: 'PostgreSQL and MySQL look for these rings, cancel one transaction and let the rest go on. The cancelled one has to be run again.',
        breaks: 'You see “deadlock detected” errors, or requests hanging at zero CPU. Read which two statements the error names, compare their lock order, and make sure the client retries.' },
      { nudge: 'Read the number on the tool each cook grabs first.', aha: (l, s) => (wrongWay(l).every((i) => s.flip.includes(i)) && s.flip.length === wrongWay(l).length ? 'Everyone takes the lower number first now, so a ring can never close.' : 'No ring of hands can close now, so nobody waits for ever.'),
        term: 'Lock ordering', idea: 'Give every lock a fixed rank and always take the lower rank first. A ring would need someone reaching from high back to low, and nobody does that any more.',
        formula: 'always lock min(a, b), then max(a, b)', use: 'Moving money between two accounts: lock the smaller account id first, whichever way the money goes. The same goes for updating many rows in id order.',
        breaks: 'One forgotten path that takes them the other way brings the hang back, usually only under load. Take a thread dump and look for two threads holding each other’s lock.' },
      { nudge: 'If you lend this one, can anybody still fill every gap?', aha: (l, s) => `Everyone finished. You said not yet ${s.waits === 1 ? 'once' : `${s.waits} times`}, before the table could run dry.`,
        term: 'Deadlock avoidance', idea: 'Something being free is not reason enough to hand it out. Grant a request only if, afterwards, there is still an order in which everybody finishes. Otherwise let it wait.',
        formula: 'grant only if the next state is safe', use: 'Admission control: a scheduler keeps a job waiting although some memory is free, because starting it would leave running jobs unable to finish.',
        breaks: 'Too strict and capacity sits idle, too loose and jobs hang half done. If tasks stall while each holds part of what it needs, reserve the full amount at the start.' },
      { nudge: 'Picture everyone holding all but their last spoon.', aha: (l, s) => `${s.seats.length} guests, ${l.pile} spoons. Even with each one short, a spoon was left.`,
        term: 'Counting semaphore', idea: 'Limit how many may start at once. If the most greedy sharing still leaves one item over, someone can always finish, and then the others follow.',
        formula: 'no jam if Σ(need − 1) < supply', use: 'Capping workers so a pool cannot run dry: with 10 connections and jobs that hold 2 at a time, at most 9 jobs may run.',
        breaks: 'Everything freezes at the same traffic level each time, with the pool fully used and the machine idle. Compare pool size with workers × (connections each − 1) + 1.' },
    ],
    goal: (l) => ['Let every cook finish. Borrow as little as you can from next door.', 'Everyone is stuck. Get them all cooking and lose the fewest minutes.', 'Make sure nobody can get stuck. Change as few first grabs as you can.',
      'Let everyone finish, and say not yet as rarely as you can.', 'Seat as many guests as you can, with no way to get stuck.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = this.draft(rng, f, step); if (!l) continue;
        l.facet = f;
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.won && status.tips === 3) continue; }
        return l;
      }
    },
    // One random try at a level. Gives nothing back when it is dull, tangled or too easy.
    draft(rng, f, step) {
      const who = rng.sample(range(12), 10);
      if (f === 0) {
        const n = [3, 4, 5, 5][step], kinds = step > 1 ? 2 : 1, some = (hi) => range(kinds).map(() => rng.int(0, hi));
        const cook = (i) => { for (;;) { const c = { who: who[i], have: some(kinds === 1 ? 3 : 2), want: some(kinds === 1 ? 4 : 3) }; if (sum(c.want) && sum(c.have) && fits(plus(c.have, c.want))) return c; } };
        const l = { free: kinds === 1 ? [rng.int(1, 2)] : some(2), cooks: range(n).map(cook) };
        if (sum(l.free) + sum(l.cooks.flatMap((c) => c.have)) > 12 || (step > 1 && l.cooks.filter((c) => c.want.every((w, k) => w <= l.free[k])).length > 1)) return null;
        const start = this.init({ ...l, facet: 0 }); l.par = leastLent(l, start)[0]; if (l.par !== (step === 3 ? 1 : 0)) return null;
        const good = range(n).filter((i) => leastLent(l, serve(l, start, i))[0] === l.par).length;
        if (good > (step ? 2 : 1)) return null;
        if (step && sum(range(n).reverse().reduce((s, i) => serve(l, s, i), start).lent) === l.par) return null; // nor may going round the other way
        // On the hardest level, helping whoever misses least must not be enough either.
        if (step === 3) { let s = start; while (s.done.length < n) s = serve(l, s, range(n).filter((i) => !s.done.includes(i)).sort((a, b) => sum(l.cooks[a].want) - sum(l.cooks[b].want))[0]); if (sum(s.lent) === l.par || good > 1) return null; }
        return l;
      }
      if (f === 1) {
        const n = [3, 5, 6, 6][step], mins = rng.sample([2, 3, 4, 5, 6, 7, 8, 9], n);
        const l = { cooks: range(n).map((i) => ({ who: who[i], mins: mins[i], wants: [step ? rng.pick(range(n).filter((j) => j !== i)) : (i + 1) % n] })) };
        if (step === 2) { const p = rng.shuffle(range(n)); [[0, 1], [1, 2], [2, 0], [3, 4], [4, 3]].forEach(([a, b]) => { l.cooks[p[a]].wants = [p[b]]; }); } // two rings and one onlooker
        if (step === 3) for (const i of rng.sample(range(n), 2)) { const j = rng.int(0, n - 1); if (j !== i && !l.cooks[i].wants.includes(j)) l.cooks[i].wants.push(j); }
        const best = cheapestDrop(l, { done: [], dropped: [] }), ringed = range(n).filter((i) => inRing(l, i, [], []));
        l.par = best[0];
        if (step && (best[2] !== 1 || tangled(l) > (step === 3 ? 1 : 0))) return null;
        if (step === 1 && ringed.length !== 3) return null;
        // On the hardest level one cook sits in two rings, and is dearer than the cheapest one in either.
        if (step === 3) { let s = { done: [], dropped: [] }; while (s.done.length < n) { const i = range(n).filter((c) => !s.done.includes(c) && !s.dropped.includes(c) && inRing(l, c, s.done, s.dropped)).sort((a, b) => mins[a] - mins[b])[0]; const dropped = [...s.dropped, i]; s = { dropped, done: settle(l, dropped, s.done) }; } if (sum(s.dropped.map((i) => mins[i])) === l.par) return null; }
        return l;
      }
      if (f === 2) {
        const rim = [3, 4, 4, 5][step], hubbed = step > 0, spokes = [0, 3, 4, 5][step], par = [1, 1, 2, 2][step], tools = rim + (hubbed ? 1 : 0);
        const pairs = [...range(rim).map((i) => [i, (i + 1) % rim]), ...rng.sample(range(rim), spokes).map((i) => [i, rim])];
        const tags = step ? rng.shuffle(range(tools).map((i) => i + 1)) : [1, 2, 3], l = { rim, tags, cooks: pairs.map(([a, b], i) => ({ who: who[i], a, b, first: tags[a] < tags[b] ? 0 : 1 })), par };
        for (const i of rng.sample(range(pairs.length), par)) l.cooks[i].first = 1 - l.cooks[i].first;
        if (!step) l.cooks.forEach((c) => { c.first = 0; });
        // Following the numbers must be the best there is, and almost nothing else may do as well.
        const n = pairs.length; let ways = 0;
        for (let m = 0; m < 1 << n; m++) { const flip = range(n).filter((i) => m >> i & 1); if (flip.length <= par && !findRing(hands(l, flip))) { if (flip.length < par) return null; ways++; } }
        return step && ways > (step === 1 ? 1 : 2) ? null : l;
      }
      if (f === 3) {
        const n = [3, 3, 4, 4][step], kinds = step === 3 ? 2 : 1, most = [5, 7, 8, 9][step];
        const cooks = range(n).map((i) => { const need = range(kinds).map(() => (kinds === 1 ? rng.int(2, 4) : rng.int(0, 2))); return { who: who[i], need, have: need.map((x) => rng.int(0, Math.min(2, x))) }; });
        if (cooks.some((c) => sum(c.need) < 2 || !fits(c.need) || !sum(c.need.map((x, k) => x - c.have[k])))) return null;
        const l = { facet: 3, cooks, free: range(kinds).map(() => rng.int(1, 2)), line: rng.shuffle(cooks.flatMap((c, i) => c.need.flatMap((x, k) => range(x - c.have[k]).map(() => [i, k])))) };
        if (l.line.length > most || l.line.length < most - 1) return null;
        const start = this.init(l); if (!allCanFinish(l, start)) return null;
        l.par = fewestWaits(l, start)[0]; if (l.par < (step > 1 ? 2 : 1) || l.par > [1, 2, 3, 3][step] || (step && keepOneBack(l, start) === l.par)) return null;
        // Lending whenever it is safe has to be the best there is.
        let s = start; while (s.line.length && s.waits < 9) { const yes = answer(l, s, 'lend'); s = yes !== s && !yes.stuck ? yes : answer(l, s, 'wait'); }
        if (s.waits !== l.par || s.line.length) return null;
        s = start; while (s.line.length && !s.stuck && s.waits < 9) { const yes = answer(l, s, 'lend'); s = yes !== s ? yes : answer(l, s, 'wait'); }
        return s.stuck ? l : null;
      }
      const n = [5, 6, 6, 7][step], pile = [4, 11, 8, 10][step], l = { pile, guests: range(n).map((i) => ({ who: who[i], need: step < 2 ? step + 2 : rng.int(2, step + 2) })) };
      l.par = smallFirst(l).length;
      if (step) { // a full set for each, and then one guest more for luck, must not be the answer
        let room = pile, full1 = 0; for (const need of l.guests.map((g) => g.need).sort((a, b) => a - b)) if (need <= room) { room -= need; full1++; }
        if (full1 + 1 >= l.par) return null;
      }
      if (step > 1) { // taking people as they come must fall short, or their needs would not matter
        const asTheyCome = range(n).reduce((out, i) => (canJam(l, [...out, i]) ? out : [...out, i]), []);
        if (asTheyCome.length === l.par || l.par < 4 || l.par === n || new Set(l.guests.map((g) => g.need)).size < 3) return null;
      }
      return l;
    },

    init(l) {
      if (l.facet === 0) return { free: l.free.slice(), lent: l.free.map(() => 0), done: [] };
      if (l.facet === 1) return { dropped: [], done: [] };
      if (l.facet === 2) return { flip: [], jams: 0, ring: null, over: false };
      if (l.facet === 3) return { free: l.free.slice(), have: l.cooks.map((c) => c.have.slice()), line: l.line.map((x) => x.slice()), done: [], waits: 0, stuck: false };
      return { seats: [], jams: 0, stuck: false, over: false };
    },

    // An action is the number of a person, 'lend' or 'wait' when someone asks, or 'go' for the big button.
    act(l, s, a) {
      const f = l.facet, n = (l.cooks || l.guests).length, person = Number.isInteger(a) && a >= 0 && a < n;
      if (f === 0) return person && !s.done.includes(a) ? serve(l, s, a) : s;
      if (f === 1) { if (!person || s.done.includes(a) || s.dropped.includes(a)) return s; const dropped = [...s.dropped, a]; return { dropped, done: settle(l, dropped, s.done) }; }
      if (f === 3) return answer(l, s, a);
      if (s.over) return s;
      if (f === 2) {
        if (person) return { ...s, ring: null, flip: s.flip.includes(a) ? s.flip.filter((x) => x !== a) : [...s.flip, a] };
        if (a !== 'go' || s.ring) return s;
        const ring = findRing(hands(l, s.flip));
        return ring ? { ...s, ring, jams: s.jams + 1 } : { ...s, over: true };
      }
      if (person) return { ...s, stuck: false, seats: s.seats.includes(a) ? s.seats.filter((x) => x !== a) : [...s.seats, a] };
      if (a !== 'go' || !s.seats.length || s.stuck) return s;
      return canJam(l, s.seats) ? { ...s, stuck: true, jams: s.jams + 1 } : { ...s, over: true };
    },
    status(l, s) {
      const f = l.facet, coins = (extra, soft = 1) => (extra <= 0 ? 3 : extra <= soft ? 2 : 1), jams = s.jams ? `, ${s.jams} ${s.jams === 1 ? 'jam' : 'jams'}` : '';
      if (f === 0) { const over = s.done.length === l.cooks.length, end = leastLent(l, s)[0]; return { over, won: over, tips: coins(end - l.par), text: `${sum(s.lent)} borrowed, best is ${l.par}` }; }
      if (f === 1) { const over = s.done.length === l.cooks.length, lost = sum(s.dropped.map((i) => l.cooks[i].mins)); return { over, won: over, tips: coins(lost + cheapestDrop(l, s)[0] - l.par, 2), text: `${lost} min lost, best is ${l.par}` }; }
      if (f === 2) return { over: s.over, won: s.over, tips: coins(s.jams + Math.max(0, s.flip.length - l.par)), text: `${s.flip.length} changed, best is ${l.par}${jams}` };
      if (f === 3) return { over: s.stuck || !s.line.length, won: !s.stuck, tips: s.stuck ? 0 : coins(s.waits + fewestWaits(l, s)[0] - l.par), text: `${s.waits} not yet, best is ${l.par}`, why: 'That left too little on the table for everyone to finish.' };
      return { over: s.over, won: s.over, tips: coins(s.jams + (s.over ? l.par - s.seats.length : 0)), text: `${s.seats.length} seated, ${s.over ? `best is ${l.par}` : `${l.pile} spoons`}${jams}` };
    },
    solve(l, s = this.init(l)) {
      const f = l.facet, moves = [];
      if (f === 0) { while (s.done.length < l.cooks.length) { const [, i] = leastLent(l, s); moves.push(i); s = serve(l, s, i); } return moves; }
      if (f === 1) return cheapestDrop(l, s)[1];
      if (f === 2) { const want = wrongWay(l); return s.jams ? null : [...s.flip.filter((i) => !want.includes(i)), ...want.filter((i) => !s.flip.includes(i)), 'go']; }
      if (f === 3) { while (s.line.length) { const [, a] = fewestWaits(l, s); if (!a) return null; moves.push(a); s = answer(l, s, a); } return moves; }
      const want = smallFirst(l); return s.jams ? null : [...s.seats.filter((i) => !want.includes(i)), ...want.filter((i) => !s.seats.includes(i)), 'go'];
    },
    // The obvious way: round the table in order, the cheapest cook first, try it and see, lend whatever is there, one full set of spoons each.
    naive(l) {
      const f = l.facet, moves = []; let s = this.init(l);
      if (f === 0) return range(l.cooks.length);
      if (f === 1) return range(l.cooks.length).sort((a, b) => l.cooks[a].mins - l.cooks[b].mins);
      if (f === 2) { for (let k = 0; k < 12 && !s.over; k++) { const a = s.ring ? s.ring.find((i) => !s.flip.includes(i)) ?? s.ring[0] : 'go'; moves.push(a); s = this.act(l, s, a); } return moves; }
      if (f === 3) { while (s.line.length && !s.stuck && moves.length < 30) { const a = s.free[s.line[0][1]] ? 'lend' : 'wait'; moves.push(a); s = this.act(l, s, a); } return moves; }
      let room = l.pile; l.guests.forEach((g, i) => { if (g.need <= room) { room -= g.need; moves.push(i); } });
      return [...moves, 'go'];
    },

    view(K, stage, l, act) {
      const f = l.facet, n = (l.cooks || l.guests).length, put = (g, ...kids) => { g.append(...kids.flat().filter(Boolean)); return g; };
      // ---- pictures of our own: more tools, a cook's hat, a cross scribble ----
      const own = {
        spoon: () => [K.rect(-2.7, -4, 5.4, 25, 'sky-d', 2.7), K.el('ellipse', { cx: 0, cy: -11, rx: 8.4, ry: 11, fill: 'sky-d' }), K.el('ellipse', { cx: -1.2, cy: -12, rx: 5.4, ry: 8, fill: 'sky' })],
        knife: () => [K.path('M-4-21Q9-15 8 3H-4Z', 'sky'), K.path('M3-18Q9-12 8 3H3Z', 'sky-d'), K.rect(-5, 3, 9, 18, 'lilac-d', 3)],
        pan: () => [K.line(6, 6, 17, 17, 'soft', 6), K.circle(-4, -4, 15, 'on'), K.circle(-5, -5, 10.5, 'lilac-d')],
        whisk: () => [K.rect(-3, 4, 6, 17, 'rose-d', 3), ...[4, 8.5].map((rx) => K.el('ellipse', { cx: 0, cy: -8, rx, ry: 12, fill: 'none', stroke: 'lilac-d', 'stroke-width': 2.6 })), K.line(0, -20, 0, 4, 'lilac-d', 2.6)],
      };
      const TOOLS = ['spoon', 'pot', 'knife', 'pan', 'whisk', 'cup', 'jar', 'plate'];
      const tool = (name, x, y, size, ghost) => { const g = own[name] ? K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})` }, ...own[name]()) : K.art(name, x, y, size); if (ghost) g.setAttribute('opacity', 0.3); return g; };
      const chef = (who, x, y, size, hat = true) => K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})` }, K.person(who), hat && [K.path('M-10-15V-20A6.500 6.500 0 0 1-8-32 8 8 0 0 1 8-32 6.500 6.500 0 0 1 10-20V-15Z', 'paper', { stroke: 'paper-d', 'stroke-width': 2, 'stroke-linejoin': 'round' }), K.path('M4-35A8 8 0 0 1 8-32 6.500 6.500 0 0 1 10-20V-15H5Z', 'paper-d')]);
      const DISH = ['cake', 'sandwich', 'bread', 'cup'], dish = (who, x, y, size) => K.el('g', {}, K.path(`M${x - 5} ${y - size * 0.52}q4-4 0-8t0-8M${x + 5} ${y - size * 0.52}q4-4 0-8t0-8`, 'none', { stroke: 'sage-d', 'stroke-width': 2.4, 'stroke-linecap': 'round' }), K.art(DISH[who % 4], x, y, size));
      const cross = (x, y) => K.el('g', {}, K.circle(x, y, 12, 'rose'), K.path(`M${x - 7} ${y + 2}q2-8 4-1t4-1 4-1q1-4 2 2`, 'none', { stroke: 'on', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      const table = (cx, cy, r, ry = r) => put(K.g(cx, cy), K.el('ellipse', { cx: 0, cy: 7, rx: r, ry, fill: 'peach-d' }), K.el('ellipse', { cx: 0, cy: 0, rx: r, ry, fill: 'peach' }), K.el('ellipse', { cx: 0, cy: 0, rx: r - 9, ry: ry - 9, fill: 'none', stroke: 'peach-d', 'stroke-width': 1.5, opacity: 0.6 }));
      const air = K.g(); air.style.pointerEvents = 'none';
      const fly = async (name, from, to, size = 30, ms = 220) => { const g = put(K.g(...from), tool(name, 0, 0, size)); air.append(g); await g.move(...to, ms); g.remove(); };
      const mat = (w, h, fill, mark) => [K.rect(-w / 2, -h / 2 + 4, w, h, `${fill}-d`, 14), K.rect(-w / 2, -h / 2, w, h, fill, 14, mark ? { stroke: mark, 'stroke-width': 3.5 } : {})];

      // ---- ideas 1 and 4: gaps on every mat, spare tools in the middle ----
      if (f === 0 || f === 3) {
        const spots = (f ? ASK : MATS)[n], mid = f ? [180, n === 3 ? 126 : 148] : [180, n === 3 ? 202 : n === 5 ? 196 : 190], KIND = ['spoon', 'pot'], SIZE = [36, 27], WIDE = [16, 26], big = f === 0 && n < 5 ? 1.16 : 1;
        const row = K.g(180, 340), tray = K.g(), hatch = K.g(180, 418);
        stage.append(table(...mid, f ? 104 : n === 3 ? 128 : 116));
        const seats = l.cooks.map((c, i) => { const g = K.g(...spots[i]); if (f === 0) K.tap(g, () => act(i), `Cook ${i + 1} still needs ${sum(c.want)}`); return g; });
        stage.append(tray, ...seats, f ? row : hatch);
        const lend = f && K.btn({ x: 264, y: 424, w: 148, label: 'Lend it', on: () => act('lend') }), wait = f && K.btn({ x: 96, y: 424, w: 148, label: 'Not yet', fill: 'paper', on: () => act('wait') });
        if (f) stage.append(wait, lend);
        stage.append(air);
        const places = (free) => { // where each spare tool lies
          const all = free.flatMap((x, k) => range(x).map(() => k)), grow = all.length <= 3 ? 1.5 : all.length <= 6 ? 1.25 : 1, per = all.length > 6 ? 4 : Math.max(1, Math.min(3, all.length)), rows = Math.ceil(all.length / per);
          return all.map((k, i) => { const r = Math.floor(i / per), wide = Math.min(per, all.length - r * per); return { k, size: SIZE[k] * grow, at: [mid[0] + (i % per - (wide - 1) / 2) * 30 * grow, mid[1] + (r - (rows - 1) / 2) * 36 * grow] }; });
        };
        const paintTray = (free) => { K.clear(tray); places(free).forEach((p) => tray.append(tool(KIND[p.k], ...p.at, p.size))); if (!sum(free)) tray.append(K.text(...mid, 'none left', { size: 16, weight: 500, fill: 'on' })); };
        // Solid tools are in hand, faint ones are still missing.
        const paintSeat = (i, have, gaps, look) => {
          const g = seats[i], c = l.cooks[i]; K.clear(g);
          const face = K.el('g', { transform: `scale(${big})` }), things = [...have.flatMap((x, k) => range(x).map(() => [k, false])), ...gaps.flatMap((x, k) => range(x).map(() => [k, true]))], wide = sum(things.map(([k]) => WIDE[k]));
          put(face, mat(100, 88, look === 'done' ? 'sage' : look === 'asks' ? 'butter' : 'paper', look === 'stuck' ? 'rose-d' : null), chef(c.who, look === 'done' ? -20 : 0, look === 'done' ? 8 : -9, look === 'done' ? 48 : 40)); let x = -wide / 2;
          for (const [k, ghost] of things) { if (ghost) face.append(K.rect(x + 1, 13, WIDE[k] - 2, 28, 'none', 5, { stroke: 'line', 'stroke-width': 1.4, 'stroke-dasharray': '3 3' })); face.append(tool(KIND[k], x + WIDE[k] / 2, 27, SIZE[k] - 5, ghost)); x += WIDE[k]; }
          if (look === 'done') face.append(dish(c.who, 24, 10, 38));
          if (look === 'stuck') face.append(cross(34, -30));
          g.append(K.el('g', { class: 'face' }, face));
        };
        const paint = (s) => {
          paintTray(s.free);
          if (f === 0) {
            l.cooks.forEach((c, i) => (s.done.includes(i) ? paintSeat(i, [], [], 'done') : paintSeat(i, c.have, c.want)));
            const lent = s.lent.flatMap((x, k) => range(x).map(() => k)), few = Math.min(lent.length, 7);
            K.clear(hatch); put(hatch, K.rect(-150, -30, 300, 62, lent.length ? 'rose' : 'well', 16), K.person(90, -118, 0, 44), K.text(lent.length ? -42 : 20, 0, lent.length ? 'lent you' : 'next door, tools to lend', { size: 16, weight: 500, fill: lent.length ? 'on' : 'soft' }), range(few).map((i) => tool(KIND[lent[i]], 12 + i * 21, 1, SIZE[lent[i]] - 2)));
            return;
          }
          const lost = s.stuck ? cannotFinish(l, s) : [];
          l.cooks.forEach((c, i) => (s.done.includes(i) ? paintSeat(i, [], [], 'done') : paintSeat(i, s.have[i], c.need.map((x, k) => x - s.have[i][k]), s.stuck && lost.includes(i) ? 'stuck' : s.line[0]?.[0] === i ? 'asks' : null)));
          K.clear(row); let x = -(s.line.length * 35 + 14) / 2;
          s.line.forEach(([c, k], i) => { const w = i ? 33 : 48, h = i ? 48 : 62; row.append(put(K.g(x + w / 2, 0), K.rect(-w / 2, -h / 2 + 3, w, h, i ? 'paper-d' : 'butter-d', 9), K.rect(-w / 2, -h / 2, w, h, i ? 'paper' : 'butter', 9), chef(l.cooks[c].who, 0, i ? -7 : -8, i ? 25 : 32, false), tool(KIND[k], 0, i ? 13 : 18, i ? 20 : 25))); x += w + 2; });
          lend.set({ dim: s.stuck || !s.line.length || !s.free[s.line[0][1]] }); wait.set({ dim: s.stuck || s.line.length < 2 });
        };
        const home = (i) => [spots[i][0], spots[i][1] + 27];
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            if (f === 0) {
              const c = l.cooks[a], gap = s.lent.map((x, k) => x - prev.lent[k]), own0 = c.want.map((w, k) => w - gap[k]), rest = prev.free.map((x, k) => x - own0[k]);
              const from = c.want.flatMap((_, k) => places(prev.free).filter((p) => p.k === k).slice(rest[k])); paintTray(rest); K.sfx(sum(gap) ? 'no' : 'place');
              await Promise.all([...from.map((p) => fly(KIND[p.k], p.at, home(a))), ...gap.flatMap((x, k) => range(x).map((j) => fly(KIND[k], [180 + j * 20, 410], home(a), 34)))]);
              paintSeat(a, plus(c.have, c.want), c.want.map(() => 0)); await seats[a].pop(170); K.sfx('good');
              const back = plus(c.have, c.want); paintSeat(a, [], [], 'done');
              await Promise.all(back.flatMap((x, k) => { const to = places(s.free).filter((p) => p.k === k).slice(-x || Infinity); return to.map((p) => fly(KIND[k], home(a), p.at)); }));
              paint(s); return undefined;
            }
            const [c, k] = prev.line[0];
            if (a === 'wait') { K.sfx('soft'); paint(s); await seats[c].shake(220); return undefined; }
            const from = places(prev.free).filter((p) => p.k === k).pop(); paintTray(prev.free.map((x, j) => x - (j === k ? 1 : 0))); K.sfx('place');
            await fly(KIND[k], from.at, home(c));
            if (s.done.length > prev.done.length) {
              paintSeat(c, l.cooks[c].need, l.cooks[c].need.map(() => 0)); await seats[c].pop(160); K.sfx('good'); paintSeat(c, [], [], 'done');
              await Promise.all(l.cooks[c].need.flatMap((x, j) => range(x).map((i) => fly(KIND[j], home(c), [mid[0] + i * 14 - 14, mid[1]]))));
            }
            paint(s);
            if (s.stuck) { K.sfx('no'); await Promise.all(cannotFinish(l, s).map((i) => seats[i].shake(340))); await K.wait(300); }
            return undefined;
          },
          where: (s, a) => [{ tap: a === 'lend' ? [264, 424] : a === 'wait' ? [96, 424] : spots[a] }],
        };
      }

      // ---- idea 2: every arm reaches for a tool in front of somebody else ----
      if (f === 1) {
        const spots = RING[n], arms = K.g(), things = K.g(); stage.append(table(180, 228, n === 3 ? 132 : 128, n === 3 ? 140 : 156), arms, things);
        const seats = l.cooks.map((c, i) => { const g = K.g(...spots[i]); stage.append(g); return K.tap(g, () => act(i), `Cook ${i + 1}, ${c.mins} minutes of work so far`); });
        stage.append(air);
        const paint = (s, done = s.done) => {
          K.clear(arms); K.clear(things);
          l.cooks.forEach((c, i) => {
            const gone = done.includes(i), let_go = s.dropped.includes(i), [x, y] = spots[i], [tx, ty] = inner(spots[i]);
            if (!gone && !let_go) arms.append(K.line(x, y, tx, ty, 'butter', 13));
            if (!gone && !let_go) for (const j of c.wants) {
              const { from, bend, to: [ex, ey] } = armOf(l, i, j), al = Math.hypot(ex - bend[0], ey - bend[1]), ux = (ex - bend[0]) / al, uy = (ey - bend[1]) / al;
              arms.append(K.path(`M${from}Q${bend} ${ex - ux * 8} ${ey - uy * 8}`, 'none', { stroke: 'on', 'stroke-width': 4.5, 'stroke-linecap': 'round' }), K.path(`M${ex} ${ey}L${ex - ux * 14 - uy * 8} ${ey - uy * 14 + ux * 8} ${ex - ux * 14 + uy * 8} ${ey - uy * 14 - ux * 8}Z`, 'on', { stroke: 'on', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
            }
            things.append(K.circle(tx, ty + 3, 21, gone || let_go ? 'sage-d' : 'paper-d'), K.circle(tx, ty, 21, gone || let_go ? 'sage' : 'paper'), tool(TOOLS[i], tx, ty, 32));
            const g = seats[i]; K.clear(g); const face = K.el('g', { class: 'face' });
            put(face, mat(84, 86, gone ? 'sage' : let_go ? 'rose' : 'paper'), gone ? [chef(c.who, -17, 8, 44), dish(c.who, 21, 10, 34)] : [chef(c.who, 0, -7, 42), let_go ? K.text(0, 30, 'starts over', { size: 15, fill: 'on', w: 80, lines: 1 }) : [K.rect(-37, 19, 74, 20, 'peach', 10), K.text(0, 29, `${c.mins} min in`, { size: 15, fill: 'on' })]].flat(), !gone && !let_go && cross(29, -29)); g.append(face);
          });
        };
        return {
          async draw(s, prev, i) {
            if (!prev) return paint(s);
            K.sfx('no'); paint(s, prev.done); K.float(stage, spots[i][0], spots[i][1] - 20, `−${l.cooks[i].mins} min`, 'bad'); await seats[i].shake(260);
            const fresh = s.done.slice(prev.done.length), pace = Math.min(230, (s.done.length === n ? 1500 : 430) / Math.max(1, fresh.length)); // the last cascade may take its time
            for (let k = 0; k < fresh.length; k++) { paint(s, s.done.slice(0, prev.done.length + k + 1)); K.sfx('place'); await seats[fresh[k]].pop(pace); }
            if (!fresh.length) seats.forEach((g, j) => { if (!s.done.includes(j) && j !== i) g.shake(260); });
            if (s.done.length === n) { K.sfx('good'); await K.wait(260); }
            return undefined;
          },
          where: (s, i) => [{ tap: spots[i] }],
        };
      }

      // ---- idea 3: numbered tools, and cooks who grab one before the other ----
      if (f === 2) {
        const at = hub(l.rim), arms = K.g(), mids = l.cooks.map((c) => [(at[c.a][0] + at[c.b][0]) / 2, (at[c.a][1] + at[c.b][1]) / 2]);
        stage.append(table(180, at[l.rim][1], l.rim === 3 ? 122 : 134), arms);
        l.tags.forEach((t, i) => { const [x, y] = at[i]; stage.append(put(K.g(x, y), K.circle(0, 3, 26, 'sky-d'), K.circle(0, 0, 26, 'paper', { stroke: 'sky-d', 'stroke-width': 2 }), tool(TOOLS[i === l.rim ? 1 : i ? i + 1 : 0], -5, 2, 36), K.circle(15, -15, 13, 'on'), K.text(15, -15, t, { size: 18, weight: 700, fill: 'butter' }))); });
        const seats = l.cooks.map((c, i) => { const g = K.g(...mids[i]); stage.append(g); return K.tap(g, () => act(i), `Cook ${i + 1}, grabs the other tool first`); });
        const go = K.btn({ x: 180, y: 424, w: 160, label: 'Dinner time', on: () => act('go') }); stage.append(go);
        const paint = (s, eaten = s.over ? l.cooks.length : 0) => {
          K.clear(arms);
          hands(l, s.flip).forEach(([one, two], i) => {
            const bad = s.ring?.includes(i), [x, y] = mids[i], to = (p, d) => { const dx = at[p][0] - x, dy = at[p][1] - y, len = Math.hypot(dx, dy); return [x + dx * (len - d) / len, y + dy * (len - d) / len]; }, h = to(one, 27), w = to(two, 30), r = l.cooks.length < 4 ? 32 : 24;
            arms.append(K.line(x, y, ...w, bad ? 'bad' : 'on', 3, { 'stroke-dasharray': '2 8' }), K.line(x, y, ...h, bad ? 'rose-d' : 'butter-d', 14), K.line(x, y, ...h, bad ? 'rose' : 'butter', 10), K.circle(...h, 8, bad ? 'rose' : 'butter', { stroke: bad ? 'rose-d' : 'butter-d', 'stroke-width': 2.4 }));
            const g = seats[i], ate = i < eaten, moved = s.flip.includes(i); K.clear(g);
            g.append(put(K.el('g', { class: 'face' }), K.circle(0, 3, r, ate ? 'sage-d' : bad ? 'rose-d' : 'paper-d'), K.circle(0, 0, r, ate ? 'sage' : bad ? 'rose' : 'paper', moved ? { stroke: 'on', 'stroke-width': 3.5 } : {}), chef(l.cooks[i].who, 0, r * 0.2, r * 1.36), bad && cross(r - 6, 6 - r)));
          });
          go.set({ dim: !!s.ring || s.over });
        };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            if (a !== 'go') { K.sfx('tap'); paint(s); await seats[a].pop(170); return undefined; }
            if (s.ring) { K.sfx('no'); paint(s); await Promise.all(s.ring.map((i) => seats[i].shake(380))); await K.wait(260); return undefined; }
            for (let k = 1; k <= l.cooks.length; k++) { paint(s, k); K.sfx('place'); await seats[k - 1].pop(Math.min(200, 1300 / l.cooks.length)); }
            K.sfx('good'); await K.wait(200); return undefined;
          },
          where: (s, a) => [{ tap: a === 'go' ? [180, 424] : mids[a] }],
        };
      }

      // ---- idea 5: guests on a bench, stools round the table, one pile of spoons ----
      const cy = 150, stool = range(n).map((i) => { const a = (-90 + i * 360 / n) * Math.PI / 180; return [180 + 134 * Math.cos(a), cy + 104 * Math.sin(a)]; }), gapX = Math.min(62, 328 / n), bench = (i) => [180 + (i - (n - 1) / 2) * gapX, 336];
      const spotOf = (s, i) => { const k = s.seats.indexOf(i); return k < 0 ? bench(i) : stool[k]; }, pile = K.g();
      stage.append(table(180, cy, 96, 74), K.rect(12, 296, 336, 84, 'well', 18), stool.map(([x, y]) => K.el('g', {}, K.circle(x, y + 4, 21, 'lilac-d'), K.circle(x, y, 21, 'lilac'))).reduce((g, x) => put(g, x), K.g()), pile);
      const folk = l.guests.map((g, i) => { const p = K.g(...bench(i)); stage.append(p); return K.tap(p, () => act(i), `Guest ${i + 1} needs ${g.need} spoons`); });
      const go = K.btn({ x: 180, y: 424, w: 160, label: 'Dinner time', on: () => act('go') }); stage.append(go, air);
      const paintPile = (left) => { K.clear(pile); const per = left > 10 ? 6 : left > 5 ? 5 : Math.max(1, left), rows = Math.ceil(left / per); range(left).forEach((i) => { const r = Math.floor(i / per), wide = Math.min(per, left - r * per); pile.append(tool('spoon', 180 + (i % per - (wide - 1) / 2) * 25, cy + (r - (rows - 1) / 2) * 46, 44)); }); };
      // `held` is how many spoons this guest has in hand, the rest of their need stays faint.
      const paintGuest = (i, held, look) => { const g = folk[i], { need, who } = l.guests[i], step = Math.min(11, 38 / need), w = Math.max(42, need * step + 6); K.clear(g); g.append(put(K.el('g', { class: 'face' }), K.circle(0, 0, 23, 'transparent'), K.person(who, 0, -8, 42), K.rect(-w / 2, 12, w, 28, `${look === 'done' ? 'sage' : look === 'stuck' ? 'rose' : 'paper'}-d`, 9), K.rect(-w / 2, 10, w, 28, look === 'done' ? 'sage' : look === 'stuck' ? 'rose' : 'paper', 9), range(need).map((k) => tool('spoon', (k - (need - 1) / 2) * step, 24, 26, k >= held)), look === 'stuck' && cross(17, -22), !look && [K.circle(-14, -22, 11, 'on'), K.text(-14, -22, need, { size: 16, weight: 700, fill: 'butter' })])); };
      const sharedOut = (s) => { let left = l.pile; return s.seats.map((i) => { const x = Math.min(left, l.guests[i].need - 1); left -= x; return x; }); };
      const paint = (s) => {
        const got = s.stuck ? sharedOut(s) : []; paintPile(l.pile - sum(got));
        l.guests.forEach((g, i) => { const k = s.seats.indexOf(i); folk[i].at(...spotOf(s, i)); paintGuest(i, k >= 0 && s.stuck ? got[k] : 0, k >= 0 && s.over ? 'done' : k >= 0 && s.stuck ? 'stuck' : null); });
        go.set({ dim: !s.seats.length || s.stuck || s.over });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a !== 'go') { K.sfx(s.seats.length > prev.seats.length ? 'place' : 'soft'); const to = l.guests.map((_, i) => spotOf(s, i)); if (prev.stuck) { paintPile(l.pile); s.seats.concat(a).forEach((i) => paintGuest(i, 0)); } await Promise.all(folk.map((g, i) => g.move(...to[i], 260))); paint(s); return undefined; }
          // Everyone grabs all but their last spoon at the same moment: the worst that can happen.
          const got = sharedOut(s); K.sfx('whoosh'); paintPile(l.pile - sum(got));
          await Promise.all(s.seats.flatMap((i, k) => range(got[k]).map((j) => fly('spoon', [180 + j * 12 - 12, cy], [stool[k][0], stool[k][1] + 24], 34, 300))));
          s.seats.forEach((i, k) => paintGuest(i, got[k]));
          if (s.stuck) { await K.wait(160); K.sfx('no'); paint(s); await Promise.all(s.seats.map((i) => folk[i].shake(380))); await K.wait(260); return undefined; }
          await K.wait(180); // whoever is one short takes what is left, eats, and frees a handful
          for (const [k, i] of s.seats.entries()) { paintGuest(i, l.guests[i].need, 'done'); K.sfx('place'); await folk[i].pop(Math.min(220, 1300 / s.seats.length)); if (!k) paintPile(l.pile - sum(got) + got[0]); }
          paint(s); K.sfx('good'); await K.wait(160); return undefined;
        },
        where: (s, a) => [{ tap: a === 'go' ? [180, 424] : spotOf(s, a) }],
      };
    },
  };
  ODD.job(job);
}
})();
(() => {
// Two Clerks: one paper total, and more than one person who looks at it, does a sum and writes it back.
{
  const { ODD } = globalThis;
  const sum = (a) => a.reduce((x, y) => x + y, 0), range = (n) => Array.from({ length: n }, (_, i) => i), swap = (a, i, v) => a.map((x, j) => (j === i ? v : x));

  // ---- idea 1: you decide whose turn it is -----------------------------------------------------
  // Every sale is two steps: look at the total, then write the new one. The slip keeps what was seen.
  const turn = (l, s, c) => {
    const at = s.pos[c]; if (!(at < l.sales[c].length * 2)) return s;
    return at % 2 ? { total: s.slip[c] + l.sales[c][(at - 1) / 2], pos: swap(s.pos, c, at + 1), slip: swap(s.slip, c, null) } : { ...s, pos: swap(s.pos, c, at + 1), slip: swap(s.slip, c, s.total) };
  };
  const missing = (l, s) => l.start + sum(l.sales.map((list, c) => sum(list.slice(0, Math.floor(s.pos[c] / 2))))) - s.total;
  // The most that can still be missing at closing time, and whose turn leads there.
  const mostMissing = (l, start) => {
    const memo = new Map();
    const go = (s) => {
      const key = JSON.stringify(s); if (memo.has(key)) return memo.get(key);
      let best = [-1, null];
      for (const c of [0, 1]) { const t = turn(l, s, c); if (t !== s) { const [m] = go(t); if (m > best[0]) best = [m, c]; } }
      if (best[1] === null) best = [missing(l, s), null];
      memo.set(key, best); return best;
    };
    return go(start);
  };

  // ---- idea 2: which steps go under the key ----------------------------------------------------
  // A clerk keeps the key for as long as the steps under it follow each other without a break.
  const clean = (l) => ({ pos: [0, 0], totals: l.papers.map((p) => p.start), slip: [0, 0] });
  const play = (l, s, c) => {
    const step = l.jobs[c][s.pos[c]], t = { pos: swap(s.pos, c, s.pos[c] + 1), totals: s.totals, slip: s.slip };
    if (step.k === 'look') t.slip = swap(s.slip, c, s.totals[step.p]);
    if (step.k === 'add') t.slip = swap(s.slip, c, s.slip[c] + step.v);
    if (step.k === 'write') t.totals = swap(s.totals, step.p, s.slip[c]);
    return t;
  };
  const shouldBe = (l) => l.papers.map((p, i) => p.start + sum(l.jobs.flat().filter((x) => x.k === 'add' && x.p === i).map((x) => x.v)));
  // The order of steps that does the most damage, or null when no order can do any.
  const worstOrder = (l, keys) => {
    const right = shouldBe(l), seen = new Set(), holds = (s, c) => s.pos[c] > 0 && keys[c].includes(s.pos[c] - 1) && keys[c].includes(s.pos[c]);
    let worst = null, most = 0;
    const go = (s, path) => {
      const key = `${s.pos}|${s.totals}|${s.slip}`; if (seen.has(key)) return; seen.add(key);
      const moves = [0, 1].filter((c) => s.pos[c] < l.jobs[c].length && !(keys[c].includes(s.pos[c]) && holds(s, 1 - c)));
      if (!moves.length) { const harm = sum(s.totals.map((t, i) => Math.abs(t - right[i]))); if (harm > most) { most = harm; worst = path; } return; }
      for (const c of moves) go(play(l, s, c), [...path, c]);
    };
    go(clean(l), []);
    return worst;
  };
  // From looking at a paper to writing on it, whenever the other clerk writes on that paper too.
  const mustLock = (l) => l.jobs.map((job, c) => {
    const out = []; let from = null;
    job.forEach((x, i) => { if (x.k === 'look') from = i; if (x.k === 'write' && l.jobs[1 - c].some((y) => y.k === 'write' && y.p === x.p)) for (let j = from; j <= i; j++) out.push(j); });
    return out;
  });

  // ---- idea 3: what to do while the other one has the key --------------------------------------
  // A step is done before taking the key (-1), with the key (0), or after giving it back (1).
  // Nobody greets after the sale or gives change before it. The other spare jobs can go on either side.
  const CORE = ['look', 'add', 'write'], CYCLE = { look: [0, -1], write: [0, 1], hello: [0, -1], change: [0, 1] }, cycle = (k) => CYCLE[k] || [0, -1, 1];
  // Every spare step on the side its clerk prefers, or on the only side it can go.
  const spareTo = (l, sides) => l.jobs.map((job, c) => job.map((x) => (CORE.includes(x.k) ? 0 : cycle(x.k).includes(sides[c]) ? sides[c] : -sides[c])));
  const dayOf = (l, zone) => {
    const part = (c, z) => sum(l.jobs[c].map((x, i) => (zone[c][i] === z ? x.mins : 0))), rows = [0, 1].map((c) => ({ pre: part(c, -1), key: part(c, 0), post: part(c, 1), wait: 0 }));
    const first = rows[1].pre < rows[0].pre ? 1 : 0, a = rows[first], b = rows[1 - first]; // whoever asks first gets the key
    if (a.key && b.key) b.wait = Math.max(0, a.pre + a.key - b.pre);
    return { rows, end: Math.max(...rows.map((r) => r.pre + r.wait + r.key + r.post)) };
  };
  const keepsMoney = (l, zone) => l.jobs.every((job, c) => job.every((x, i) => !CORE.includes(x.k) || zone[c][i] === 0));
  const tapsTo = (l, from, to) => l.jobs.flatMap((job, c) => job.flatMap((x, i) => { const w = cycle(x.k), n = (w.indexOf(to[c][i]) - w.indexOf(from[c][i]) + w.length) % w.length; return Array(n).fill(c * 10 + i); }));
  // How short the day can be, for each clerk who could have the key first. `lazy` means that some shortest day still has a step under the key that has no business there.
  const shortest = (l) => {
    const [mine, yours] = l.jobs.map((job) => job.filter((x) => !CORE.includes(x.k)).reduce((ways, { k, mins }) => ways.flatMap(([a, held, b, z]) => cycle(k).map((side) => (side < 0 ? [a + mins, held, b, z] : side ? [a, held, b + mins, z] : [a, held + mins, b, true]))), [[0, sum(job.filter((x) => CORE.includes(x.k)).map((x) => x.mins)), 0, false]]));
    const by = [Infinity, Infinity]; let end = Infinity, lazy = false;
    for (const p of mine) for (const q of yours) { const first = q[0] < p[0] ? 1 : 0, [a, b] = first ? [q, p] : [p, q], t = Math.max(a[0] + a[1] + a[2], b[0] + b[1] + b[2] + Math.max(0, a[0] + a[1] - b[0])), z = p[3] || q[3]; by[first] = Math.min(by[first], t); if (t < end) { end = t; lazy = z; } else if (t === end) lazy = lazy || z; }
    return { end, lazy, by };
  };
  // Every sensible day, keeping the shortest that takes the fewest taps from here.
  const bestDay = (l, zone) => {
    let best = null; const z = l.jobs.map((job) => job.map(() => 0)), loose = l.jobs.flatMap((job, c) => job.map((x, i) => [c, i, x.k])).filter(([, , k]) => !CORE.includes(k));
    const go = (n) => {
      if (n < loose.length) { const [c, i, k] = loose[n]; for (const side of cycle(k)) { z[c][i] = side; go(n + 1); } return; }
      const { end } = dayOf(l, z), taps = tapsTo(l, zone, z).length; if (!best || end < best.end || (end === best.end && taps < best.taps)) best = { end, taps, zone: z.map((x) => x.slice()) };
    };
    go(0); return best;
  };

  // ---- idea 4: no key, but a slip is worthless once a note it used has changed -----------------
  const writeUp = (l, s, i) => ({ done: [...s.done, i], torn: [...s.torn, ...range(l.clerks.length).filter((j) => j !== i && !s.done.includes(j) && !s.torn.includes(j) && l.clerks[j].reads.some((p) => l.clerks[i].writes.includes(p)))] });
  const fewestTorn = (l, start) => {
    const memo = new Map();
    const go = (s) => {
      if (s.done.length === l.clerks.length) return [s.torn.length, null];
      const key = range(l.clerks.length).map((i) => (s.done.includes(i) ? 2 : 0) + (s.torn.includes(i) ? 1 : 0)).join(''); if (memo.has(key)) return memo.get(key);
      let best = [Infinity, null]; for (const i of range(l.clerks.length)) if (!s.done.includes(i)) { const [n] = go(writeUp(l, s, i)); if (n < best[0]) best = [n, i]; }
      memo.set(key, best); return best;
    };
    return go(start);
  };

  // ---- idea 5: readers share the room, a writer needs it empty ---------------------------------
  // `slots` is the day so far. Readers who follow each other go in together, so only the slowest one counts.
  const enter = (l, s, i) => {
    const p = l.people[i], left = l.people.map((_, j) => j).filter((j) => j !== i && !s.done.includes(j)), last = s.slots[s.slots.length - 1];
    if (s.done.includes(i)) return s;
    if (p.pen) return left.some((j) => !l.people[j].pen && l.people[j].note === s.note) ? s : { note: p.note, done: [...s.done, i], slots: [...s.slots, { who: [i], mins: p.mins, pen: true }] };
    if (p.note !== null && p.note !== s.note) return s;
    return { ...s, done: [...s.done, i], slots: last && !last.pen ? [...s.slots.slice(0, -1), { who: [...last.who, i], mins: Math.max(last.mins, p.mins), pen: false }] : [...s.slots, { who: [i], mins: p.mins, pen: false }] };
  };
  const spent = (s) => sum(s.slots.map((x) => x.mins));
  const byHabit = (l, s, rank) => { // always the first in line, by some simple rule, who can go in
    for (;;) { const i = range(l.people.length).filter((j) => enter(l, s, j) !== s).sort((a, b) => rank(l.people[a]) - rank(l.people[b]) || a - b)[0]; if (i === undefined) return spent(s); s = enter(l, s, i); }
  };
  const shortestDay = (l, start) => {
    const memo = new Map();
    const go = (s) => { // least time from here on, and who goes in next
      if (s.done.length === l.people.length) return [0, null];
      const last = s.slots[s.slots.length - 1], key = `${s.done.slice().sort()}|${s.note}|${last && !last.pen ? last.mins : 0}`; if (memo.has(key)) return memo.get(key);
      let best = [Infinity, null];
      for (const i of range(l.people.length)) { const t = enter(l, s, i); if (t === s) continue; const n = spent(t) - spent(s) + go(t)[0]; if (n < best[0]) best = [n, i]; }
      memo.set(key, best); return best;
    };
    const [more, next] = go(start); return [spent(start) + more, next];
  };

  const FILL = ['hello', 'wrap', 'sweep', 'change', 'phone'], GOODS = ['bread', 'cake', 'cup', 'jar', 'sandwich', 'flower'];
  const sale = (p, v) => [{ k: 'look', p }, { k: 'add', p, v }, { k: 'write', p }];

  const job = {
    id: 'till',
    facets: [
      { nudge: 'Let one clerk look, then keep them waiting while the other works.', aha: (l, s) => `£${missing(l, s)} gone. Someone wrote down a sum that began with an old total.`,
        term: 'Race condition (lost update)', idea: 'Reading a value, changing it and writing it back are separate steps. If someone else writes in between, your write starts from an old value and wipes theirs out.',
        formula: 'read → (another write) → write = lost update', use: 'Two requests load the same balance, add to it in app code and save. The same happens to counters, stock levels and documents that are saved whole.',
        breaks: 'Totals drift under load and never in tests. Look for a read followed by a save of a value worked out in the app. Let the database do it: SET x = x + 1.' },
      { nudge: 'What if the other clerk walks in between two steps?', aha: (l, s) => `${sum(s.keys.map((k) => k.length))} steps under the key. Nobody can slip in between a look and its writing.`,
        term: 'Critical section', idea: 'From the read until the write that depends on it, nobody else may touch the value. One lock must cover that whole stretch, and everyone who writes the value must take it.',
        formula: 'lock · read · change · write · unlock', use: 'A mutex around shared state, or SELECT … FOR UPDATE that is held from the read until the commit.',
        breaks: 'Locking the read and the write separately protects nothing. If updates still vanish, check that every code path takes the same lock and keeps it from read to write.' },
      { nudge: 'What could a clerk do while the other one has the key?', aha: (l, s) => `${dayOf(l, s.zone).end} minutes. Only the look, the sum and the writing need the key.`,
        term: 'Short lock hold times', idea: 'Only one at a time gets past a lock, so its length sets the pace for everyone. Do slow work that needs no shared value before taking it or after giving it back.',
        formula: 'most locks per second = 1 ÷ hold time', use: 'Call other services, send mail and render files outside the database transaction. Prepare first, then lock, update and commit.',
        breaks: 'Requests line up while the processor is nearly idle. Find the longest open transaction and look for a network call or a slow loop inside it.' },
      { nudge: 'Whose writing would spoil nobody’s slip?', aha: (l, s) => (s.torn.length ? `${l.clerks.length} prices written, ${s.torn.length} torn. A slip tears when a note it used changes.` : `${l.clerks.length} prices written, none torn. Everyone wrote while their slip was still true.`),
        term: 'Optimistic locking (compare and swap)', idea: 'Take no lock. Remember what you read, and write only if it is still the same. If it has changed, read again and redo the work. Fast when clashes are rare.',
        formula: 'UPDATE … WHERE id = ? AND version = ?', use: 'Version columns in an ORM, ETag with If-Match on a web API, and the compare-and-swap instruction behind atomic counters.',
        breaks: 'When many writers want one row, most work is thrown away and tried again. Count the retries. If they climb with traffic, take a real lock or split the row.' },
      { nudge: 'Readers do not mind company. Who could go in with the slowest one?', aha: (l, s) => `${l.people.length} people in ${spent(s)} minutes. A group of readers costs only its slowest one.`,
        term: 'Readers–writer lock', idea: 'Readers do not disturb each other, so they may share. A writer needs everyone out. Grouping reads between writes saves the most time.',
        formula: 'time = Σ slowest reader per group + Σ writers', use: 'RwLock or ReentrantReadWriteLock around settings that are read all the time and changed now and then. Databases call them shared and exclusive locks.',
        breaks: 'If new readers keep slipping in, the writer waits for ever. If each read is tiny, this lock can be slower than a plain one. Measure both.' },
    ],
    goal: (l) => ['You are the gremlin. Make as much money vanish as you can.', 'Put as few steps as you can under the key, and lose no money.', 'Make the day as short as you can without losing any money.',
      'Get every new price written, and tear as few slips as you can.', 'Get everyone through soonest. Readers share the room, a writer needs it alone.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = this.draft(rng, f, step); if (!l) continue;
        l.facet = f;
        if (step || f === 3) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.won && status.tips === 3) continue; }
        return l;
      }
    },
    // One random try at a level, or nothing when it is dull.
    draft(rng, f, step) {
      const who = rng.sample(range(12), 8);
      if (f === 0) {
        const [a, b] = [[1, 1], [2, 1], [2, 2], [3, 2]][step], pounds = rng.sample([2, 3, 4, 5, 6, 7, 8, 9], a + b), l = { who: who.slice(0, 2), start: rng.int(11, 30), sales: [pounds.slice(0, a), pounds.slice(a)] };
        if (rng.chance(0.5)) l.sales.reverse();
        l.par = mostMissing(l, { total: l.start, pos: [0, 0], slip: [null, null] })[0];
        return l;
      }
      if (f === 1) {
        const fill = rng.shuffle(FILL).map((k) => ({ k })), v = rng.sample([2, 3, 4, 5, 6, 7, 8, 9], 4), l = { who: who.slice(0, 2), papers: [{ start: rng.int(11, 30) }] };
        if (step === 0) l.jobs = [[fill[0], ...sale(0, v[0])], [...sale(0, v[1]), fill[1]]];
        if (step === 1) { const [x, y, z] = sale(0, v[0]), mid = rng.chance(0.5) ? [x, fill[1], y, z] : [x, y, fill[1], z]; l.jobs = [[fill[0], ...mid, fill[2]], [fill[3], ...sale(0, v[1]), fill[4]]]; }
        if (step === 2) l.jobs = [[...sale(0, v[0]), fill[0], ...sale(0, v[1])], [fill[1], ...sale(0, v[2]), fill[2]]];
        if (step === 3) { l.papers.push({ start: rng.int(8, 19) }); l.jobs = [[...sale(0, v[0]), fill[0], ...sale(1, -1)], [{ k: 'look', p: 0 }, fill[1], ...sale(1, -2), fill[2]]]; } // only one of them ever writes on the first paper
        if (step && rng.chance(0.5)) l.jobs.reverse();
        l.par = sum(mustLock(l).map((k) => k.length));
        return l;
      }
      if (f === 2) {
        const kinds = step ? FILL : ['wrap', 'sweep', 'phone'], extras = rng.shuffle([[1, 1], [2, 2], [2, 3], [3, 3]][step]).map((n) => rng.sample(kinds, n).map((k) => ({ k, mins: rng.int(step ? 2 : 3, 5) }))), top = [2, 3, 5, 6][step];
        const jobs = extras.map((more) => { const n = more.length, [x, y, z] = [{ k: 'look', mins: 1 }, { k: 'add', mins: rng.int(1, top) }, { k: 'write', mins: 1 }]; return n < 2 ? [x, y, more[0], z] : [more[0], x, y, more[1], z, ...more.slice(2)]; });
        const l = { who: who.slice(0, 2), jobs }, { end, lazy, by } = shortest(l), day = (...sides) => dayOf(l, spareTo(l, sides)).end; l.par = end; l.long = dayOf(l, jobs.map((j) => j.map(() => 0))).end;
        // No spare step may hide under the key. On the third level only the right clerk may go first, on the fourth only the left one.
        if (lazy || l.long > 30 || (step > 1 && (step === 2 ? by[0] - by[1] : by[1] - by[0]) < step - 1)) return null;
        return step && (day(-1, -1) <= end || day(1, 1) <= end) ? null : l; // everything beforehand or everything afterwards must not be enough
      }
      if (f === 3) {
        const n = [3, 4, 5, 6][step], notes = [3, 4, 4, 5][step], goods = rng.sample(GOODS, notes);
        const l = { goods, prices: range(notes).map(() => rng.int(2, 6)), clerks: range(n).map((i) => { const w = rng.int(0, notes - 1); return { who: who[i], writes: [w], reads: rng.sample(range(notes).filter((p) => p !== w || rng.chance(0.3)), rng.int(1, 2)).sort(), price: rng.int(7, 9) }; }) };
        if (new Set(l.clerks.map((c) => `${c.reads}>${c.writes}`)).size < n) return null;
        const start = this.init({ facet: 3 }); l.par = fewestTorn(l, start)[0];
        const good = range(n).filter((i) => fewestTorn(l, writeUp(l, start, i))[0] === l.par).length;
        return l.par !== [0, 0, 1, 1][step] || good > 2 - (step > 1) || l.clerks.every((c) => !c.reads.some((p) => l.clerks.some((d) => d !== c && d.writes.includes(p)))) ? null : l;
      }
      const [readers, writers] = [[3, 1], [4, 2], [5, 2], [6, 2]][step], goods = rng.sample(GOODS, writers + 1);
      const people = [...range(readers).map(() => ({ pen: false, note: step === 0 || rng.chance(0.4) ? null : rng.int(0, writers), mins: rng.int(1, 7) })), ...range(writers).map((w) => ({ pen: true, note: w + 1, mins: rng.int(1, 3) }))];
      const l = { goods, people: rng.shuffle(people).map((p, i) => ({ ...p, who: who[i] })) }; if (step === 0 && (l.people[0].pen || l.people[3].pen)) return null;
      if (step && (l.people.filter((p) => !p.pen && p.note === null).length < Math.min(2, step) || l.people.filter((p) => !p.pen && p.note !== null).length < 2)) return null;
      const start = this.init({ facet: 4 }); l.par = shortestDay(l, start)[0];
      if (step && [(p) => (p.pen ? 1 : 0), (p) => (p.pen ? 0 : 1), (p) => p.mins].some((rank) => byHabit(l, start, rank) === l.par)) return null;
      return l;
    },

    init(l) {
      return [() => ({ total: l.start, pos: [0, 0], slip: [null, null] }), () => ({ keys: [[], []], tries: 0, order: null, over: false }), () => ({ zone: l.jobs.map((j) => j.map(() => 0)), tries: 0, broke: false, over: false }),
        () => ({ done: [], torn: [] }), () => ({ note: 0, done: [], slots: [] })][l.facet]();
    },

    // An action is a clerk or guest number, clerk x 10 + step for a step, or 'go' for the big button.
    act(l, s, a) {
      const f = l.facet; if (f === 0) return a === 0 || a === 1 ? turn(l, s, a) : s;
      if (f === 3) return Number.isInteger(a) && l.clerks[a] && !s.done.includes(a) ? writeUp(l, s, a) : s;
      if (f === 4) return Number.isInteger(a) && l.people[a] ? enter(l, s, a) : s;
      if (s.over) return s;
      const c = Math.floor(a / 10), i = a % 10, there = a !== 'go' && l.jobs[c]?.[i];
      if (f === 1) {
        if (there) return { ...s, order: null, keys: swap(s.keys, c, s.keys[c].includes(i) ? s.keys[c].filter((x) => x !== i) : [...s.keys[c], i].sort((x, y) => x - y)) };
        if (a !== 'go' || s.order) return s;
        const order = worstOrder(l, s.keys); return order ? { ...s, order, tries: s.tries + 1 } : { ...s, over: true };
      }
      if (there) { const w = cycle(l.jobs[c][i].k); return { ...s, broke: false, zone: swap(s.zone, c, swap(s.zone[c], i, w[(w.indexOf(s.zone[c][i]) + 1) % w.length])) }; }
      if (a !== 'go' || s.broke) return s;
      return keepsMoney(l, s.zone) ? { ...s, over: true } : { ...s, broke: true, tries: s.tries + 1 };
    },
    status(l, s) {
      const f = l.facet, coins = (extra, soft = 1) => (extra <= 0 ? 3 : extra <= soft ? 2 : 1);
      if (f === 0) { const over = s.pos.every((p, c) => p === l.sales[c].length * 2), most = mostMissing(l, s)[0], got = missing(l, s); return { over, won: got > 0, tips: most <= 0 ? 0 : most >= l.par ? 3 : most >= l.par * 0.7 ? 2 : 1, text: `£${got} missing, most is £${l.par}`, why: 'Every sale was counted. Nothing went missing.' }; }
      const tried = s.tries ? `, lost money ${s.tries === 1 ? 'once' : `${s.tries} times`}` : '';
      if (f === 1) { const n = sum(s.keys.map((k) => k.length)); return { over: s.over, won: s.over, tips: Math.max(1, 3 - s.tries - Math.ceil(Math.max(0, n - l.par) / 2)), text: `${n} under the key, best is ${l.par}` }; }
      if (f === 2) { const { end } = dayOf(l, s.zone); return { over: s.over, won: s.over, tips: Math.max(1, coins(s.over ? end - l.par : 0, 2) - s.tries), text: `${end} min, best is ${l.par}${tried}` }; }
      if (f === 3) { const over = s.done.length === l.clerks.length; return { over, won: over, tips: coins(fewestTorn(l, s)[0] - l.par), text: `${s.torn.length} torn, best is ${l.par}` }; }
      const over = s.done.length === l.people.length; return { over, won: over, tips: coins(shortestDay(l, s)[0] - l.par, 2), text: `${spent(s)} min, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      const f = l.facet, moves = [], follow = (next) => { while (!this.status(l, s).over) { const a = next(s); if (a === null) return null; moves.push(a); s = this.act(l, s, a); } return moves; };
      if (f === 0) return follow((x) => mostMissing(l, x)[1]);
      if (f === 3) return follow((x) => fewestTorn(l, x)[1]);
      if (f === 4) return follow((x) => shortestDay(l, x)[1]);
      if (s.tries) return null;
      if (f === 1) { const want = mustLock(l); return [...[0, 1].flatMap((c) => [...s.keys[c].filter((i) => !want[c].includes(i)), ...want[c].filter((i) => !s.keys[c].includes(i))].map((i) => c * 10 + i)), 'go']; }
      return [...tapsTo(l, s.zone, bestDay(l, s.zone).zone), 'go'];
    },
    // The obvious way: take turns, lock only the steps that touch the paper and then everything, do the till first and the rest later, go down the line.
    naive(l) {
      const f = l.facet, all = l.jobs?.flatMap((j, c) => j.map((x, i) => [c * 10 + i, x.k]));
      if (f === 0) return range(12).map((i) => i % 2);
      if (f === 1) return [...all.filter(([, k]) => k === 'look' || k === 'write').map(([a]) => a), 'go', ...all.filter(([, k]) => k !== 'look' && k !== 'write').map(([a]) => a), 'go'];
      if (f === 2) return [...tapsTo(l, this.init(l).zone, spareTo(l, [1, 1])), 'go'];
      if (f === 3) return range(l.clerks.length);
      const moves = []; let s = this.init(l); while (s.done.length < l.people.length) { const i = range(l.people.length).find((j) => enter(l, s, j) !== s); if (i === undefined) break; moves.push(i); s = enter(l, s, i); } return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, put = (g, ...kids) => { g.append(...kids.flat().filter(Boolean)); return g; };
      // ---- pictures of our own ----
      const at = (x, y, size, ...kids) => K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})` }, ...kids);
      const eye = (x, y, size) => at(x, y, size, K.path('M-21 0Q0-19 21 0 0 19-21 0Z', 'paper', { stroke: 'on', 'stroke-width': 3.5, 'stroke-linejoin': 'round' }), K.circle(0, 0, 7, 'sky-d'), K.circle(0, 0, 3.4, 'on'));
      const pen = (x, y, size) => at(x, y, size, K.path('M-17 18-12 5 8-15 16-7-4 13Z', 'rose', { stroke: 'on', 'stroke-width': 3, 'stroke-linejoin': 'round' }), K.path('M-17 18-14 9-8 15Z', 'on'), K.path('M12-11 16-7-4 13-8 9Z', 'rose-d'));
      const broom = (x, y, size) => at(x, y, size, K.line(12, -20, -4, 4, 'peach-d', 4), K.path('M-10-2 2 7-4 20-20 10Z', 'butter'), K.path('M-4 3 2 7-4 20-11 15Z', 'butter-d'));
      const plus = (x, y, size) => at(x, y, size, K.circle(0, 0, 19, 'peach', { stroke: 'on', 'stroke-width': 3 }), K.path('M-9 0H9M0-9V9', 'none', { stroke: 'on', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      const key = (x, y, size) => at(x, y, size, K.circle(0, 0, 24, 'on'), K.circle(-7, -6, 6.5, 'none', { stroke: 'butter', 'stroke-width': 5 }), K.path('M-2-1 12 13M8 9 3 14M12 13 8 17', 'none', { stroke: 'butter', 'stroke-width': 5, 'stroke-linecap': 'round' }));
      const gremlin = (x, y, size) => at(x, y, size, K.path('M-12-8-24-19-19 2ZM12-8 24-19 19 2Z', 'sage-d'), K.path('M-17 20Q-19-15 0-15T17 20Z', 'sage'), K.path('M5-14Q18-8 17 20H8Q13 2 5-14Z', 'sage-d'), K.circle(-6, -3, 5, 'butter'), K.circle(7, -3, 5, 'butter'), K.circle(-5, -2, 2.2, 'on'), K.circle(8, -2, 2.2, 'on'), K.path('M-8 7Q1 14 10 6L7 12 4 9 1 13-2 10-5 12Z', 'paper', { stroke: 'on', 'stroke-width': 1.6, 'stroke-linejoin': 'round' }));
      const air = K.g(); air.style.pointerEvents = 'none';
      const fly = async (piece, from, to, ms = 240) => { const g = put(K.g(...from), piece); air.append(g); await g.move(...to, ms); g.remove(); };
      // The paper total: a page on a clip, with a number that everybody trusts.
      const page = (x, y, w, h) => { const g = K.g(x, y); g.set = (text, bad, art) => { K.clear(g); return put(g, K.rect(-w / 2, -h / 2 + 5, w, h, bad ? 'rose-d' : 'paper-d', 8), K.rect(-w / 2, -h / 2, w, h, bad ? 'rose' : 'paper', 8), K.rect(-w * 0.18, -h / 2 - 6, w * 0.36, 12, 'lilac-d', 4), art && K.art(art, -w / 2 + 20, 3, 28), K.text(art ? 14 : 0, 4, text, { size: h > 70 ? 36 : 25, weight: 700, fill: 'on' })); }; return g; };

      // ---- idea 1: two big clerks, tap one to let them take their next step ----
      if (f === 0) {
        const X = [94, 266], paper = page(180, 58, 142, 84), pot = K.g(0, 418), sides = X.map((x, c) => { const g = K.g(x, 240); return K.tap(g, () => act(c), `${c ? 'Right' : 'Left'} clerk takes the next step`); });
        stage.append(paper, ...sides, pot, air);
        const slipAt = (c) => [X[c] + 38, 170];
        const paint = (s) => {
          paper.set(`£${s.total}`);
          sides.forEach((g, c) => {
            const list = l.sales[c], now = s.pos[c], end = now >= list.length * 2, writes = now % 2 === 1, cur = list[Math.floor(now / 2)]; K.clear(g);
            put(g, put(K.el('g', { class: 'face' }), K.rect(-78, -116, 156, 250, end ? 'sage-d' : 'paper-d', 18), K.rect(-78, -121, 156, 250, end ? 'sage' : 'paper', 18), K.person(l.who[c], -34, -68, 72),
              s.slip[c] === null ? K.rect(4, -100, 66, 58, 'none', 8, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 5' }) : [K.rect(4, -97, 66, 58, 'butter-d', 8), K.rect(4, -100, 66, 58, 'butter', 8), K.text(37, -82, `£${s.slip[c]}`, { size: 21, weight: 700, fill: 'on' }), K.text(37, -59, `+ £${cur}`, { size: 17, fill: 'on' })],
              list.map((v, i) => { const done = i * 2 + 1 < now, x = (i - (list.length - 1) / 2) * 49; return [K.rect(x - 22, -24, 44, 32, end ? 'paper' : done ? 'sage' : i * 2 <= now ? 'peach' : 'paper-d', 8), K.text(done ? x - 8 : x, -8, `+${v}`, { size: 18, weight: 700, fill: 'on' }), done && K.path(`M${x + 6} -8l4 5 7-10`, 'none', { stroke: 'on', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })]; }).flat(),
              end ? [K.art('house', 0, 50, 62), K.text(0, 98, 'gone home', { size: 18, fill: 'on' })] : [K.rect(-62, 24, 124, 90, writes ? 'rose-d' : 'sky-d', 16), K.rect(-62, 20, 124, 90, writes ? 'rose' : 'sky', 16), (writes ? pen : eye)(0, 50, 50), K.text(0, 92, writes ? `writes £${s.slip[c] + cur}` : 'looks', { size: 18, weight: 700, fill: 'on', w: 116, lines: 1 })]));
          });
          const gone = missing(l, s); K.clear(pot); put(pot, K.rect(14, -30, 332, 62, 'well', 20), gremlin(54, 0, 54), gone > 0 ? range(gone).map((i) => K.art('coin', 100 + i * Math.min(20, 150 / gone), 0, 28)) : K.text(212, 0, 'nothing missing yet', { size: 17, weight: 500, fill: 'soft' }), gone > 0 && K.text(306, 0, `£${gone}`, { size: 26, weight: 700, fill: 'ink' }));
        };
        return {
          async draw(s, prev, c) {
            if (!prev) return paint(s);
            const wrote = s.pos[c] % 2 === 0, now = missing(l, s) - missing(l, prev);
            if (!wrote) { K.sfx('tap'); await fly(K.text(0, 0, `£${prev.total}`, { size: 28, weight: 700 }), [180, 60], slipAt(c), 260); paint(s); await sides[c].pop(120); return undefined; }
            K.sfx('place'); await fly(put(K.g(), K.rect(-33, -20, 66, 40, 'butter', 8), K.text(0, 0, `£${s.total}`, { size: 21, weight: 700, fill: 'on' })), slipAt(c), [180, 60], 260);
            paper.set(`£${s.total}`, now > 0); paper.pop(160);
            if (now > 0) { K.sfx('coin'); await Promise.all(range(Math.min(now, 8)).map((i) => fly(K.art('coin', 0, 0, 28), [150 + i * 9, 70 + (i % 3) * 8], [110 + i * 18, 416], 300))); } else await K.wait(140);
            paint(s); return undefined;
          },
          where: (s, c) => [{ tap: [X[c], 285] }],
        };
      }

      // ---- ideas 2 and 3: a column of steps for each clerk ----
      if (f === 1 || f === 2) {
        const X = [97, 263], WORD = f === 1 ? { hello: 'Says hello', wrap: 'Wraps it', sweep: 'Sweeps up', change: 'Gives change', phone: 'On the phone', look: 'Looks', write: 'Writes' } : { look: 'Looks', add: 'Adds up', write: 'Writes', hello: 'Greets', wrap: 'Wraps', sweep: 'Sweeps', change: 'Change', phone: 'Phones' };
        const icon = (k, x, y, z) => (k === 'look' ? eye(x, y, z) : k === 'write' ? pen(x, y, z) : k === 'sweep' ? broom(x, y, z) : k === 'add' ? plus(x, y, z * 0.9) : K.art({ hello: 'flower', wrap: 'parcel', change: 'bag', phone: 'phone' }[k], x, y, z));
        const rows = Math.max(...l.jobs.map((j) => j.length)), top = f === 1 ? 86 : 84, high = f === 1 ? 304 : 236, rowH = Math.min(f === 1 ? 62 : 48, high / rows), y0 = (n) => top + Math.min(high - rowH * rows, 18) / 2 + rowH * (n + 0.5);
        const papers = f === 1 ? l.papers.map((p, i) => page(180 + (i - (l.papers.length - 1) / 2) * 100, 40, l.papers.length > 1 ? 92 : 112, 54)) : [], back = K.g(), day = K.g(), front = K.g(), hung = K.g(); hung.style.pointerEvents = 'none';
        stage.append(...papers, K.person(l.who[0], 42, 42, 60), K.person(l.who[1], 318, 42, 60), back, front, hung, day);
        const say = (x) => (l.papers?.length > 1 ? (x.k === 'look' ? `Looks at ${x.p ? 'jars' : 'till'}` : x.k === 'write' ? `Writes ${x.p ? 'jars' : 'till'}` : x.k === 'add' && x.p ? `Takes off ${-x.v}` : x.k === 'add' ? `Adds £${x.v}` : WORD[x.k]) : x.k === 'add' && f === 1 ? `Adds £${x.v}` : WORD[x.k]);
        const w = 146, h = rowH - 6, tiles = l.jobs.map((j, c) => j.map((x, i) => { const g = K.g(X[c], y0(i)); front.append(g); return K.tap(g, () => act(c * 10 + i), `${say(x)}${x.mins ? `, ${x.mins} minutes` : ''}`); }));
        const face = (c, i, fill, word) => { const g = tiles[c][i], x = l.jobs[c][i], z = Math.min(30, h * 0.8); K.clear(g); put(g, put(K.el('g', { class: 'face' }), K.rect(-w / 2, -h / 2 + 3, w, h - 1, `${fill}-d`, 10), K.rect(-w / 2, -h / 2, w, h - 1, fill, 10), x.p && x.k === 'add' ? K.art('jar', -w / 2 + 22, 0, z) : icon(x.k, -w / 2 + 22, 0, z), K.text(-w / 2 + 40, 0, word || say(x), { size: 16, fill: 'on', anchor: 'start', w: x.mins ? 58 : 100, lines: 1 }), x.mins && K.text(w / 2 - 8, 0, `${x.mins} min`, { size: 15, weight: 500, fill: 'on', anchor: 'end' }))); };
        const go = K.btn({ x: 180, y: 424, w: 160, label: 'Open the shop', on: () => act('go') }); stage.append(go, air);

        if (f === 1) {
          const right = shouldBe(l), unit = (p, v) => (p ? v : `£${v}`), show = (totals, check) => papers.forEach((p, i) => p.set(unit(i, totals[i]), check && totals[i] !== right[i], l.papers.length > 1 ? ['coin', 'jar'][i] : null));
          const paint = (s, now = null) => {
            K.clear(back); K.clear(hung);
            l.jobs.forEach((j, c) => {
              // Steps under the key that follow each other share one plate, with the key hanging on it.
              for (let i = 0; i < j.length; i++) if (s.keys[c].includes(i) && !s.keys[c].includes(i - 1)) { let e = i; while (s.keys[c].includes(e + 1)) e++; const x = X[c]; back.append(K.rect(x - w / 2 - 7, y0(i) - rowH / 2 - 2, w + 14, rowH * (e - i + 1) + 4, 'butter-d', 14)); hung.append(key(x + (c ? 1 : -1) * (w / 2 + 4), y0(i) - rowH / 2 + 4, 24)); }
              j.forEach((x, i) => face(c, i, now && now.c === c && now.i === i ? 'sky' : s.keys[c].includes(i) ? 'butter' : 'paper', now && now.c === c && now.i === i ? now.word : null));
            });
            go.set({ dim: !!s.order || s.over });
          };
          const still = (s) => { show(s.order ? s.order.reduce((t, c) => play(l, t, c), clean(l)).totals : s.over ? right : l.papers.map((p) => p.start), !!s.order); paint(s); };
          return {
            async draw(s, prev, a) {
              if (!prev) return still(s);
              if (a !== 'go') { K.sfx(s.keys[0].length + s.keys[1].length > prev.keys[0].length + prev.keys[1].length ? 'place' : 'soft'); still(s); await tiles[Math.floor(a / 10)][a % 10].pop(120); return undefined; }
              // The gremlin's order if there is one, otherwise one clerk after the other as far as the key allows.
              const order = s.order || [...l.jobs[0].map(() => 0), ...l.jobs[1].map(() => 1)], ms = Math.min(200, 1750 / order.length); let t = clean(l);
              for (const c of order) {
                const i = t.pos[c], x = l.jobs[c][i]; t = play(l, t, c);
                paint(s, { c, i, word: x.k === 'look' ? `Sees ${unit(x.p, t.slip[c])}` : x.k === 'add' ? `Makes it ${unit(x.p, t.slip[c])}` : x.k === 'write' ? `Writes ${unit(x.p, t.slip[c])}` : say(x) }); show(t.totals);
                K.sfx(x.k === 'write' ? 'place' : 'tap'); if (x.k === 'write') papers[x.p].pop(ms); await K.wait(ms);
              }
              still(s);
              if (s.order) { K.sfx('no'); t.totals.forEach((v, i) => { if (v !== right[i]) { const gap = Math.abs(right[i] - v); K.float(stage, 180 + (i - (l.papers.length - 1) / 2) * 100, 92, i ? `${gap} wrong` : `£${gap} gone`, 'bad'); } }); await Promise.all(papers.map((p, i) => (t.totals[i] === right[i] ? K.wait(0) : p.shake(340)))); await K.wait(260); } else K.sfx('coin');
              return undefined;
            },
            where: (s, a) => [{ tap: a === 'go' ? [180, 424] : [X[Math.floor(a / 10)], y0(a % 10)] }],
          };
        }

        // ---- idea 3: above the plate is before the key, on it is with the key, below it is afterwards ----
        const sheet = page(180, 40, 112, 54); stage.insertBefore(sheet, back);
        const lineUp = (s, c) => { const j = l.jobs[c].map((_, i) => i); return [-1, 0, 1].flatMap((z) => j.filter((i) => s.zone[c][i] === z)); }, spotY = (s, c, i) => y0(lineUp(s, c).indexOf(i));
        const px = 296 / l.long, barY = [342, 372];
        const paint = (s, gone = Infinity) => {
          const { rows: bars, end } = dayOf(l, s.zone); sheet.set(s.broke ? 'wrong' : `${end} min`, s.broke); K.clear(back); K.clear(day); K.clear(hung);
          l.jobs.forEach((j, c) => {
            const held = lineUp(s, c).filter((i) => s.zone[c][i] === 0), x = X[c];
            if (held.length) { const a = spotY(s, c, held[0]), b = spotY(s, c, held[held.length - 1]); back.append(K.rect(x - w / 2 - 7, a - rowH / 2 - 1, w + 14, b - a + rowH + 2, 'butter-d', 14)); hung.append(key(x + (c ? 1 : -1) * (w / 2 + 4), a - rowH / 2 + 4, 24)); }
            j.forEach((q, i) => face(c, i, s.zone[c][i] === 0 ? 'butter' : s.broke && CORE.includes(q.k) ? 'rose' : 'paper'));
          });
          // The same day drawn to scale: plain work, waiting for the key, work with the key.
          day.append(K.rect(12, 322, 336, 74, 'well', 14));
          bars.forEach((r, c) => {
            day.append(K.person(l.who[c], 28, barY[c], 26)); let t = 0;
            for (const [len, kind] of [[r.pre, 'sky'], [r.wait, 'wait'], [r.key, 'butter'], [r.post, 'sky']]) { const show = Math.min(len, gone - t); if (show * px > 3) day.append(kind === 'wait' ? K.rect(46 + t * px + 1, barY[c] - 10, show * px - 2, 20, 'none', 6, { stroke: 'rose-d', 'stroke-width': 2, 'stroke-dasharray': '4 4' }) : K.rect(46 + t * px + 1, barY[c] - 11, show * px - 2, 22, kind, 6)); if (kind === 'wait' && show * px > 44) day.append(K.text(46 + (t + show / 2) * px, barY[c], 'waits', { size: 14, weight: 500, fill: 'ink' })); if (kind === 'butter' && show * px > 20) day.append(key(46 + (t + show / 2) * px, barY[c], 17)); t += len; }
          });
          const e = 46 + Math.min(end, gone) * px; day.append(K.line(e + 2, 328, e + 2, 390, s.broke ? 'bad' : 'ink', 3));
          go.set({ dim: s.broke || s.over });
        };
        const place = (s) => tiles.forEach((list, c) => list.forEach((g, i) => g.at(X[c], spotY(s, c, i))));
        return {
          async draw(s, prev, a) {
            if (!prev) { place(s); return paint(s); }
            if (a !== 'go') { K.sfx('place'); paint(s); await Promise.all(tiles.flatMap((list, c) => list.map((g, i) => (g.y0 === spotY(s, c, i) ? K.wait(0) : g.move(X[c], spotY(s, c, i), 220))))); return undefined; }
            const { end } = dayOf(l, s.zone), ticks = Math.min(end, 24); for (let t = 1; t <= ticks; t++) { paint({ ...s, broke: false }, end * t / ticks); await K.wait(1300 / ticks); }
            paint(s); K.sfx(s.broke ? 'no' : 'coin'); if (s.broke) { K.float(stage, 180, 92, 'money gone', 'bad'); await sheet.shake(380); await K.wait(350); } else await sheet.pop(260);
            return undefined;
          },
          where: (s, a) => [{ tap: a === 'go' ? [180, 424] : [X[Math.floor(a / 10)], spotY(s, Math.floor(a / 10), a % 10)] }],
        };
      }

      // ---- idea 4: price notes on the wall, and slips that used them ----
      if (f === 3) {
        const n = l.clerks.length, cols = n === 4 ? 2 : 3, rows = Math.ceil(n / cols), cw = cols === 2 ? 170 : 114, ch = rows === 1 ? 308 : 172, m = l.goods.length, nx = (p) => 180 + (p - (m - 1) / 2) * Math.min(84, 344 / m);
        const spot = (i) => { const r = Math.floor(i / cols), wide = Math.min(cols, n - r * cols); return [180 + (i % cols - (wide - 1) / 2) * cw, (rows === 1 ? 274 : 278) + (r - (rows - 1) / 2) * ch]; };
        stage.append(K.rect(8, 8, 344, 82, 'well', 18)); const notes = l.goods.map((_, p) => { const g = K.g(nx(p), 50); stage.append(g); return g; });
        const cards = l.clerks.map((c, i) => { const g = K.g(...spot(i)); stage.append(g); return K.tap(g, () => act(i), `Clerk ${i + 1} writes the ${c.writes.map((p) => l.goods[p])} price`); }); stage.append(air);
        const priceOf = (s, p) => { const last = s.done.filter((i) => l.clerks[i].writes.includes(p)).pop(); return last === undefined ? l.prices[p] : l.clerks[last].price; };
        const paintNote = (s, p) => { const g = notes[p], fresh = s.done.some((i) => l.clerks[i].writes.includes(p)); K.clear(g); put(g, K.rect(-29, -30, 58, 66, fresh ? 'butter-d' : 'paper-d', 7), K.rect(-29, -34, 58, 66, fresh ? 'butter' : 'paper', 7), K.circle(0, -34, 4.5, 'rose-d'), K.art(l.goods[p], 0, -9, 36), K.text(0, 20, `£${priceOf(s, p)}`, { size: 17, weight: 700, fill: 'on' })); };
        const paintCard = (s, i) => {
          const g = cards[i], c = l.clerks[i], done = s.done.includes(i), torn = s.torn.includes(i) && !done, W = cw - 10, H = ch - 12, big = rows === 1 ? 1.5 : cols === 2 ? 1.12 : 1, fill = done ? 'sage' : torn ? 'rose' : 'paper', zig = `L${W / 2} -4 ${W * 0.3} 6 ${W * 0.12} -6 ${-W * 0.08} 7 ${-W * 0.28} -5 ${-W / 2} 5Z`; K.clear(g);
          const y1 = H * 0.05, y2 = H * 0.33, strip = rows === 1 ? 60 : 40, ex = -W / 2 + (cols === 2 ? 34 : 22), size = (many) => (cols === 2 ? 36 : rows === 1 && many === 1 ? 40 : 28), px = (k, many) => 14 + (k - (many - 1) / 2) * (size(many) + 2);
          put(g, put(K.el('g', { class: 'face' }), torn
            // A torn slip: the top half has slipped to one side.
            ? [K.rect(-W / 2, -H / 2, W, H, 'transparent'), K.g(-3, -4, K.path(`M${-W / 2} ${-H / 2}H${W / 2}${zig}`, fill)), K.path(`M${-W / 2} 11 ${-W * 0.28} 1 ${-W * 0.08} 13 ${W * 0.12} 0 ${W * 0.3} 12 ${W / 2} 2V${H / 2}H${-W / 2}Z`, `${fill}-d`), K.person(c.who, 0, -H * 0.27, rows === 1 ? 84 : 46 * big), eye(-W / 2 + 22, H * 0.2, 26), K.text(10, H * 0.2, 'looks again', { size: 15, fill: 'on', w: W - 46, lines: 2 }), pen(-W / 2 + 26, H * 0.39, 24), K.art(l.goods[c.writes[0]], 14, H * 0.38, 28)]
            : [K.rect(-W / 2, -H / 2 + 4, W, H, `${fill}-d`, 14), K.rect(-W / 2, -H / 2, W, H, fill, 14), K.person(c.who, 0, -H * 0.27, rows === 1 ? 88 : 50 * big), done ? [K.art(l.goods[c.writes[0]], 0, H * 0.12, rows === 1 ? 60 : 46), K.text(0, H * 0.36, 'written', { size: 17, fill: 'on' })] : [K.rect(-W / 2 + 7, y1 - strip / 2, W - 14, strip, 'sky', 9), eye(ex, y1, 25), c.reads.map((p, k) => K.art(l.goods[p], px(k, c.reads.length), y1, size(c.reads.length))), K.rect(-W / 2 + 7, y2 - strip / 2, W - 14, strip, 'butter', 9), pen(ex, y2, 25), c.writes.map((p) => K.art(l.goods[p], px(0, 1), y2, size(1)))].flat()].flat()));
        };
        const paint = (s) => { l.goods.forEach((_, p) => paintNote(s, p)); l.clerks.forEach((_, i) => paintCard(s, i)); };
        return {
          async draw(s, prev, i) {
            if (!prev) return paint(s);
            const c = l.clerks[i], [x, y] = spot(i), again = prev.torn.includes(i);
            if (again) { K.sfx('tap'); await Promise.all(c.reads.map((p) => fly(eye(0, 0, 32), [x, y], [nx(p), 50], 200))); }
            K.sfx('place'); await Promise.all(c.writes.map((p) => fly(pen(0, 0, 38), [x, y + 40], [nx(p), 50], 230)));
            paintCard(s, i); c.writes.forEach((p) => { paintNote(s, p); notes[p].pop(200); });
            const hit = s.torn.filter((j) => !prev.torn.includes(j)); if (hit.length) { K.sfx('no'); hit.forEach((j) => paintCard(s, j)); await Promise.all(hit.map((j) => cards[j].shake(300))); } else await K.wait(200);
            paint(s); if (s.done.length === n) { K.sfx('good'); await K.wait(200); } return undefined;
          },
          where: (s, i) => [{ tap: spot(i) }],
        };
      }

      // ---- idea 5: one small room with the note on its wall ----
      const n = l.people.length, cols = n <= 4 ? 2 : n <= 6 ? 3 : 4, cw = 344 / cols, ch = 131, spot = (i) => { const r = Math.floor(i / cols); return [180 + (i % cols - (Math.min(cols, n - r * cols) - 1) / 2) * cw, 254 + r * ch]; };
      const room = K.g(), day = K.g(), px = 316 / sum(l.people.map((p) => p.mins)); stage.append(K.rect(10, 8, 340, 108, 'lilac-d', 16), K.rect(16, 14, 328, 96, 'lilac', 11), K.rect(16, 94, 328, 16, 'peach-d', 6), room, day);
      const cards = l.people.map((p, i) => { const g = K.g(...spot(i)); stage.append(g); return K.tap(g, () => act(i), `${p.pen ? 'Writer' : 'Reader'}, ${p.mins} minutes`); }); stage.append(air);
      const seatX = (k, many) => 128 + (k + 0.5) * Math.min(48, 208 / many);
      const paint = (s) => {
        const last = s.slots[s.slots.length - 1]; K.clear(room); K.clear(day);
        put(room, K.rect(30, 26, 74, 66, 'paper-d', 6), K.rect(30, 22, 74, 66, last?.pen ? 'butter' : 'paper', 6), K.circle(67, 23, 4.5, 'rose-d'), K.art(l.goods[s.note], 67, 55, 48));
        if (last) last.who.forEach((i, k) => put(room, K.person(l.people[i].who, seatX(k, last.who.length), 72, 54), last.pen && pen(seatX(k, 1) + 34, 66, 32))); else room.append(K.text(232, 58, 'nobody in yet', { size: 17, weight: 500, fill: 'on' }));
        // The day so far, to scale. Readers who share the room are stacked, so the slowest one sets the length.
        day.append(K.rect(10, 124, 340, 54, 'well', 12)); let x = 22;
        for (const b of s.slots) { const w = b.mins * px - 2, h = Math.min(18, 42 / b.who.length); if (b.pen) day.append(K.rect(x, 130, w, 42, 'butter', 6), w > 20 ? pen(x + w / 2, 151, 22) : K.g()); else { day.append(K.rect(x, 130, w, 42, 'none', 6, { stroke: 'sky-d', 'stroke-width': 1.5, 'stroke-dasharray': '3 4' })); b.who.forEach((i, k) => day.append(K.rect(x, 130 + k * h + (42 - h * b.who.length) / 2, l.people[i].mins * px - 2, h - 2, 'sky', 3))); } x += w + 2; }
        if (!s.slots.length) day.append(K.text(180, 151, 'the day so far', { size: 16, weight: 500, fill: 'soft' }));
        l.people.forEach((p, i) => {
          const g = cards[i], done = s.done.includes(i), W = cw - 8, H = ch - 10, shut = !done && enter(l, s, i) === s, fill = done ? 'sage' : p.pen ? 'butter' : 'paper', wide = Math.min(12, (W - 12) / p.mins); K.clear(g); g.style.opacity = done ? 0.6 : shut ? 0.5 : 1;
          put(g, put(K.el('g', { class: 'face' }), K.rect(-W / 2, -H / 2 + 4, W, H, `${fill}-d`, 13), K.rect(-W / 2, -H / 2, W, H, fill, 13), K.person(p.who, cols === 4 ? -W / 4 + 1 : -W / 5, -H / 2 + 31, cols === 4 ? 40 : 48), (p.pen ? pen : eye)(cols === 4 ? W / 4 : W / 5, -H / 2 + 30, 30),
            p.note === null ? K.text(0, 11, 'any note', { size: 15, weight: 500, fill: 'on', w: W - 4, lines: 1 }) : K.art(l.goods[p.note], 0, 11, 34), range(p.mins).map((k) => K.rect((k - p.mins / 2) * wide + 1, H / 2 - 31, wide - 2, 8, p.pen ? 'butter-d' : 'sky-d', 2)), K.text(0, H / 2 - 12, `${p.mins} min`, { size: 15, fill: 'on' })));
        });
      };
      return {
        async draw(s, prev, i) {
          if (!prev) return paint(s);
          const p = l.people[i], last = s.slots[s.slots.length - 1], from = spot(i), k = last.who.indexOf(i); K.sfx(p.pen ? 'place' : 'tap');
          // Whoever cannot share the room has to leave it first.
          if (last.who.length === 1 && prev.slots.length) { await room.fade(0.25, 90); }
          await fly(K.person(p.who, 0, 0, 54), [from[0], from[1] - 30], [seatX(k, last.who.length), 72], 260); room.fade(1, 80);
          paint(s); if (p.pen) K.sfx('good'); await cards[i].pop(140);
          if (s.done.length === n) { K.sfx('coin'); await K.wait(250); }
          return undefined;
        },
        where: (s, i) => [{ tap: spot(i) }],
      };
    },
  };
  ODD.job(job);
}
})();
(() => {
// Parking Lot: scooters, cars, vans and coaches on a kerb that is never quite long enough.
{
  const { ODD } = globalThis;
  const LONG = 12; // every street and every ferry deck is twelve spaces long
  const BAYS = [2, 3, 4, 6, 12];
  const all = (n) => [...Array(n).keys()], sum = (a) => a.reduce((x, y) => x + y, 0);
  const least = (list, f) => list.reduce((b, x) => (f(x) < f(b) ? x : b), list[0]);

  // Free stretches of kerb, street by street, left to right.
  const gaps = (rows, cars) => all(rows).flatMap((r) => {
    const out = []; let c = 0;
    for (const v of [...cars.filter((x) => x.r === r).sort((a, b) => a.c - b.c), { c: LONG, len: 0 }]) { if (v.c > c) out.push({ r, c, len: v.c - c }); c = v.c + v.len; }
    return out;
  });

  // ---- a space for everyone ---------------------------------------------------------------------
  const most = (free, line, at) => { // how many of the line can still be parked; only the lengths of the gaps matter
    if (at >= line.length) return 0;
    const fit = [...new Set(free)].filter((g) => g >= line[at]);
    if (!fit.length) return most(free, line, at + 1);
    return 1 + Math.max(...fit.map((g) => { const next = free.slice(); next[next.indexOf(g)] = g - line[at]; return most(next, line, at + 1); }));
  };
  const blind = (free, line, at) => { // how often everybody still gets a space if each one takes any gap that is long enough
    if (at >= line.length) return 1;
    const fit = free.map((g, i) => i).filter((i) => free[i] >= line[at]);
    return fit.length ? sum(fit.map((i) => blind(free.map((g, j) => (j === i ? g - line[at] : g)), line, at + 1))) / fit.length : 0;
  };
  const turnAway = (l, s) => { // whoever fits nowhere drives on
    const longest = Math.max(0, ...gaps(l.rows, s.cars).map((g) => g.len)); let { next, away } = s;
    while (next < l.line.length && l.line[next] > longest) { away++; next++; }
    return { ...s, next, away };
  };

  // ---- make one long gap ------------------------------------------------------------------------
  const places = (rows, cars, i) => { // both ends of every gap that is long enough once this one is lifted out
    const v = cars[i], seen = new Set([`${v.r},${v.c}`]);
    return gaps(rows, cars.filter((_, j) => j !== i)).filter((g) => g.len >= v.len).flatMap((g) => [{ r: g.r, c: g.c }, { r: g.r, c: g.c + g.len - v.len }]).filter((p) => !seen.has(`${p.r},${p.c}`) && seen.add(`${p.r},${p.c}`));
  };
  const known = new WeakMap();
  const pushes = (l, cars) => { // cheapest way to a gap for the coach: { cost, moves }, trying light loads first
    const name = (list) => list.map((v) => `${v.r}.${v.c}.${v.len}`).sort().join(), book = known.get(l.streets) || new Map(), first = cars.map((v) => `${v.r}.${v.c}.${v.len}`).join(); known.set(l.streets, book);
    if (book.has(first)) return book.get(first);
    const wait = [[{ cars, moves: [] }]], seen = new Set(); let found = null;
    for (let cost = 0; cost < 16 && !found; cost++) for (const s of wait[cost] || []) {
      const key = name(s.cars); if (seen.has(key)) continue; seen.add(key);
      if (gaps(l.rows, s.cars).some((g) => g.len >= l.need)) { found = { cost, moves: s.moves }; break; }
      s.cars.forEach((v, i) => { for (const p of places(l.rows, s.cars, i)) (wait[cost + v.len] ??= []).push({ cars: s.cars.map((x, j) => (j === i ? { ...x, ...p } : x)), moves: [...s.moves, { i, ...p }] }); });
    }
    book.set(first, found ?? { cost: 99, moves: [] }); return book.get(first);
  };

  // ---- bays of one length -----------------------------------------------------------------------
  const lost = (loads, bay) => sum(loads.map((n) => Math.ceil(n / bay) * (bay + 1) - n)); // one space for each post, plus what stays empty
  const bestBay = (loads) => least(BAYS, (b) => lost(loads, b));

  // ---- whose car is it --------------------------------------------------------------------------
  const reached = (l, gone = []) => { const on = [l.office]; for (const a of on) for (const k of l.links) if (k.a === a && !gone.includes(k.b) && !on.includes(k.b)) on.push(k.b); return on; };

  // ---- ferry decks ------------------------------------------------------------------------------
  const used = (l, lanes) => lanes.map((x) => sum(x.map((i) => l.items[i])));
  const fewest = (l, lanes) => { // fewest lanes in the end, from here
    const left = l.items.map((n, i) => ({ n, i })).filter(({ i }) => !lanes.some((x) => x.includes(i))).map((x) => x.n).sort((a, b) => b - a); let best = Infinity;
    const go = (k, load) => {
      const now = load.filter(Boolean).length; if (now >= best) return;
      if (k === left.length) { best = now; return; }
      const tried = new Set(); load.forEach((x, j) => { if (x + left[k] <= LONG && !tried.has(x)) { tried.add(x); const next = load.slice(); next[j] += left[k]; go(k + 1, next); } });
    };
    go(0, used(l, lanes)); return best;
  };
  const board = (l, order, lanes = all(l.lanes).map(() => [])) => { // each into the first lane with room
    const moves = []; lanes = lanes.map((x) => x.slice());
    for (const i of order) { const k = used(l, lanes).findIndex((x) => x + l.items[i] <= LONG); if (k < 0) break; lanes[k].push(i); moves.push({ i, lane: k }); }
    return moves;
  };

  const job = {
    id: 'parking',
    facets: [
      { nudge: 'Would a smaller gap do? Somebody long may be further back.', aha: (l, s) => `${l.line.length - s.away} of ${l.line.length} parked. A small one in a big gap costs a long one its place.`,
        term: 'Best fit and fragmentation', idea: 'Put each request in the smallest hole that is big enough, so that large holes stay whole for large requests. Free space left in useless bits is called external fragmentation.',
        formula: 'a request fits only if largest hole ≥ size', use: 'Memory allocators keep free blocks grouped by size, so that a close fit is found quickly.',
        breaks: 'Best fit leaves slivers too small to use. If an allocation fails although plenty is free, compare the largest free block with the total.' },
      { nudge: 'Where is the least weight standing in the way?', aha: (l, s) => `${s.moved} tonnes moved. The room was there all along, only in bits.`,
        term: 'Compaction', idea: 'When free space is scattered, moving a few blocks turns many holes into one. Moving takes time in proportion to size, so move as little as you can.',
        formula: 'cost ∝ bytes moved', use: 'Garbage collectors that slide live objects together, VACUUM FULL in PostgreSQL, and defragmenting a hard disk.',
        breaks: 'Every reference to a moved block must be updated, and work often stops meanwhile. Look for pauses that line up with compaction runs.' },
      { nudge: 'Count the posts you would need, then the spaces left empty.', aha: (l, s) => `${s.lost} spaces lost. Short bays need many posts, long bays stay half empty.`,
        term: 'Paging and page size', idea: 'Cut memory into equal pages and any free page will do, so scattered space stops mattering. Small pages need more table entries, large pages waste more of their last one.',
        formula: 'best page ≈ √(2 × average size × entry size)', use: 'Virtual memory often uses 4 KB pages, with 2 MB huge pages for large databases. File systems choose a block size the same way.',
        breaks: 'Many tiny files can fill a disk long before their sizes add up to it. Compare size on disk with real size, then check the block size.' },
      { nudge: 'Start at the office and follow the arrows. Who is never reached?', aha: 'A car that only other lost cars know about is lost too.',
        term: 'Mark and sweep garbage collection', idea: 'Start from the roots, follow every reference and mark what you reach. Whatever has no mark can never be used again, so it is freed, even when it forms a ring.',
        formula: 'garbage = everything − reachable from the roots', use: 'JavaScript, Java and Go free memory by tracing like this. Plain reference counting misses rings, which is why Python adds a cycle collector.',
        breaks: 'A leak is something still reachable that nobody needs, such as a forgotten listener. Compare two heap snapshots and look at what keeps growing.' },
      { nudge: 'Which ones are the hardest to find a place for?', aha: (l, s) => `${s.lanes.filter((x) => x.length).length} decks. Long ones fit in the fewest places, so they go first.`,
        term: 'Bin packing', idea: 'Fitting items into the fewest bins has no known fast exact method. Taking the largest first, and putting each in the first bin with room, comes close to the best.',
        formula: 'largest first ≤ 11/9 × best + 6/9', use: 'Placing containers on servers, virtual machines on hosts, and files on discs of a fixed size.',
        breaks: 'With two limits at once, such as processor and memory, one runs out while the other sits idle. Check which resource is stranded.' },
    ],
    goal: (l) => ['Find a space for everyone in the line. Nobody can move later.', `Make ${l.need} spaces in a row for the coach. Heavy ones push hard.`, 'Pick a bay length. Posts and empty spaces are both lost room.',
      'Tow every car that no trail of arrows from the office leads to.', 'Get everyone on the ferry using as few decks as you can.'][l.facet],

    make(rng, f, step) {
      const fill = (rows, sizes, room) => all(rows).flatMap((r) => { // vehicles along each street with gaps between them
        const out = []; let c = rng.int(0, room);
        while (c < LONG) { const len = Math.min(rng.pick(sizes), LONG - c); out.push({ r, c, len }); c += len + rng.int(0, room); }
        return out;
      });
      for (;;) {
        const l = { facet: f };
        if (f === 0) {
          l.rows = step < 2 ? 2 : 3; l.streets = fill(l.rows, [1, 2, 3, 4], step ? 6 : 5); l.line = Array.from({ length: [3, 4, 5, 6][step] }, () => rng.int(1, 6)); l.par = l.line.length;
          const free = gaps(l.rows, l.streets).map((g) => g.len);
          if (free.length < 3 || free.length > [3, 4, 6, 6][step] || sum(l.line) < sum(free) * [0.5, 0.75, 0.75, 0.8][step] || Math.max(...l.line) < 4 || new Set(l.line).size < 3 || l.streets.length < l.rows * 2) continue;
          if (ODD.runLevel(this, l, this.solve(l) || []).last.away || most(free, l.line, 0) < l.par) continue;
          let s = this.init(l), close = true; // the closest fit must be good enough all the way
          while (close && s.next < l.par) { const g = least(gaps(l.rows, s.cars).filter((x) => x.len >= l.line[s.next]), (x) => x.len); s = this.act(l, s, { r: g.r, c: g.c }); close = !s.away; }
          if (!close) continue;
          if (step) { // the first, the last and the widest gap must all go wrong, and guessing nearly always
            const lazy = (pick) => { let t = this.init(l); while (t.next < l.par) { const g = pick(gaps(l.rows, t.cars).filter((x) => x.len >= l.line[t.next])); t = this.act(l, t, { r: g.r, c: g.c }); } return t.away; };
            if ([(g) => g[0], (g) => g[g.length - 1], (g) => least(g, (x) => -x.len)].some((pick) => !lazy(pick)) || blind(free, l.line, 0) > [0.3, 0.12, 0.06][step - 1]) continue;
          }
        }
        if (f === 1) {
          l.rows = 2; l.need = [4, 5, 6, 7][step]; l.streets = fill(2, [1, 2, 2, 3, 4], 3); const free = gaps(2, l.streets).map((g) => g.len), top = Math.max(...free);
          if (l.streets.length < 5 || l.streets.length > 8 || top >= l.need || sum(free) < l.need + 2) continue;
          const best = pushes(l, l.streets); l.par = best.cost;
          if (l.par < [1, 2, 3, 4][step] || l.par > 9 || best.moves.length < [1, 1, 2, 2][step]) continue;
          if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (!status.over || status.tips === 3) continue; }
        }
        if (f === 2) {
          const kind = { short: () => rng.int(1, 4), mid: () => rng.int(4, 8), long: () => rng.int(8, 12), mix: () => rng.pick([rng.int(1, 3), rng.int(7, 11)]) };
          l.days = [['short', 'mid'], ['mid', 'short', 'long'], ['mix', 'long', 'mid'], ['mix', 'mid', 'mix']][step].map((k) => Array.from({ length: 3 }, kind[k]));
          const picks = l.days.map(bestBay); l.par = sum(l.days.map((d) => lost(d, bestBay(d))));
          // Each day has one clear best length, and the days do not all agree.
          if (l.days.some((d, i) => sum(d) > 27 || BAYS.some((b) => b !== picks[i] && lost(d, b) <= lost(d, picks[i])) || new Set(d).size < 2) || new Set(picks).size < 2) continue;
          if (step && sum(l.days.map((d) => lost(d, BAYS.find((b) => b >= Math.max(...d))))) < l.par + 3) continue;
          if (step && BAYS.some((b) => sum(l.days.map((d) => lost(d, b))) < l.par + 2)) continue;
        }
        if (f === 3) {
          const n = [6, 8, 9, 9][step], plan = ODD.plan(rng, { n, links: n + [0, 2, 3, 4][step], x: 46, y: 54, w: 268, h: 312, jitter: 0.4 });
          l.spots = plan.spots; l.office = least(all(n), (i) => l.spots[i].y * 2 + Math.abs(l.spots[i].x - 180)); l.looks = rng.shuffle(all(n));
          if (plan.links.some((k) => { const p = l.spots[k.a], q = l.spots[k.b]; return Math.max(Math.abs(p.x - q.x) - 66, Math.abs(p.y - q.y) - 48) < 24; })) continue; // too close to see an arrow between them
          const arrows = () => { // drawing the map is the slow part, so each map gets a dozen tries at its arrows
            l.links = plan.links.map((k) => (k.b === l.office || (k.a !== l.office && rng.chance(0.5)) ? { a: k.b, b: k.a } : { a: k.a, b: k.b }));
            const live = reached(l); l.lost = all(n).filter((i) => !live.includes(i)); l.par = l.lost.length;
            if (l.par < [2, 3, 3, 4][step] || live.length < [3, 4, 4, 4][step] || l.links.filter((k) => k.a === l.office).length === live.length - 1) return false; // some trails go on past the first car
            if (step > 1 && !l.links.some((k) => l.lost.includes(k.a) && live.includes(k.b))) return false;
            return !step || ODD.runLevel(this, l, this.naive(l)).status.tips < 3; // some of the lost cars must point at each other in a ring
          };
          if (!all(12).some(arrows)) continue;
        }
        if (f === 4) {
          const decks = [2, 3, 3, 4][step], parts = [2, 2, 3, 3][step]; l.items = []; l.lanes = Math.min(5, decks + 2);
          for (let k = 0; k < decks; k++) { let left = LONG - (rng.chance(0.75) ? 0 : 1); for (let p = parts > 2 ? rng.int(2, 3) : 2; p > 1; p--) { const n = rng.int(2, Math.max(2, Math.min(8, left - 2 * (p - 1)))); l.items.push(n); left -= n; } l.items.push(left); }
          l.items = rng.shuffle(l.items); if (Math.max(...l.items) > 8 || new Set(l.items).size < 3 || l.items.length > 10) continue;
          // Largest first must reach the best. In any other order, from the front, from the back or smallest first, it takes a deck more.
          const order = this.bySize(l), decksFor = (list, snug) => { const load = []; for (const i of list) { const fit = all(load.length).filter((k) => load[k] + l.items[i] <= LONG), k = snug ? least(fit, (x) => -load[x]) : fit[0]; if (k === undefined) load.push(l.items[i]); else load[k] += l.items[i]; } return load.length; };
          if (decksFor(order) !== decks || Math.ceil(sum(l.items) / LONG) !== decks) continue; l.par = decks;
          if (step && [all(l.items.length), order.slice().reverse(), all(l.items.length).reverse()].some((list) => decksFor(list) === decks || decksFor(list, true) === decks)) continue;
          if (step && all(100).filter(() => decksFor(rng.shuffle(order)) === decks).length > [0, 40, 24, 16][step]) continue;
        }
        return l;
      }
    },
    bySize: (l) => all(l.items.length).sort((a, b) => l.items[b] - l.items[a] || a - b),
    init: (l) => [() => turnAway(l, { cars: l.streets, next: 0, away: 0 }), () => ({ cars: l.streets, moved: 0 }), () => ({ day: 0, bay: 0, lost: 0 }), () => ({ gone: [], wrong: [], done: false }), () => ({ lanes: all(l.lanes).map(() => []) })][l.facet](),

    // Actions: { r, c } parks, { i, r, c } pushes, { bay } or 'park', { tow } or 'on', { i, lane } drives on to the ferry.
    act(l, s, a) {
      if (l.facet === 0) {
        const len = l.line[s.next]; if (len === undefined || !gaps(l.rows, s.cars).some((g) => g.r === a.r && g.c === a.c && g.len >= len)) return s;
        return turnAway(l, { ...s, cars: [...s.cars, { r: a.r, c: a.c, len, who: s.next }], next: s.next + 1 });
      }
      if (l.facet === 1) {
        if (!s.cars[a.i] || this.status(l, s).over || !places(l.rows, s.cars, a.i).some((p) => p.r === a.r && p.c === a.c)) return s;
        return { cars: s.cars.map((v, j) => (j === a.i ? { ...v, r: a.r, c: a.c } : v)), moved: s.moved + s.cars[a.i].len };
      }
      if (l.facet === 2) {
        if (s.day >= l.days.length) return s;
        if (a === 'park') return s.bay ? { day: s.day + 1, bay: 0, lost: s.lost + lost(l.days[s.day], s.bay), last: s.bay } : s;
        return BAYS.includes(a.bay) && a.bay !== s.bay ? { ...s, bay: a.bay } : s;
      }
      if (l.facet === 3) {
        if (s.done) return s;
        if (a === 'on') return s.gone.length + s.wrong.length ? { ...s, done: true } : s;
        if (a.tow === l.office || !l.spots[a.tow] || s.gone.includes(a.tow) || s.wrong.includes(a.tow)) return s;
        return l.lost.includes(a.tow) ? { ...s, gone: [...s.gone, a.tow] } : { ...s, wrong: [...s.wrong, a.tow] };
      }
      if (l.items[a.i] === undefined || !s.lanes[a.lane] || s.lanes.some((x) => x.includes(a.i)) || used(l, s.lanes)[a.lane] + l.items[a.i] > LONG) return s;
      return { lanes: s.lanes.map((x, k) => (k === a.lane ? [...x, a.i] : x)) };
    },
    status(l, s) {
      const coins = (gap) => (gap <= 0 ? 3 : gap === 1 ? 2 : 1);
      if (l.facet === 0) { const over = s.next >= l.line.length, parked = s.next - s.away; return { over, won: over, tips: coins(l.par - parked - most(gaps(l.rows, s.cars).map((g) => g.len), l.line, s.next)), text: `${parked} parked, best is ${l.par}` }; }
      if (l.facet === 1) { const over = gaps(l.rows, s.cars).some((g) => g.len >= l.need); return { over, won: over, tips: coins(Math.ceil((s.moved + (over ? 0 : pushes(l, s.cars).cost) - l.par) / 2)), text: `${s.moved} tonnes moved, best is ${l.par}` }; }
      if (l.facet === 2) { const over = s.day >= l.days.length; return { over, won: over, tips: coins(Math.ceil((s.lost + sum(l.days.slice(s.day).map((d) => lost(d, bestBay(d)))) - l.par) / 2)), text: `${s.lost} spaces lost, best is ${l.par}` }; }
      if (l.facet === 3) return { over: s.done, won: s.done, tips: coins(s.wrong.length + (s.done ? l.par - s.gone.length : 0)), text: `${s.gone.length} towed` };
      const best = fewest(l, s.lanes), now = s.lanes.filter((x) => x.length).length, over = best === Infinity || sum(s.lanes.map((x) => x.length)) === l.items.length;
      return { over, won: over && best < Infinity, tips: best === Infinity ? 0 : coins(best - l.par), text: `${now} ${now === 1 ? 'deck' : 'decks'}, best is ${l.par}`, why: 'Somebody is left on the quay. Try the long ones first.' };
    },
    solve(l, s = this.init(l)) {
      const moves = []; if (this.status(l, s).tips < 3) return null;
      if (l.facet === 0) while (s.next < l.line.length) {
        const free = gaps(l.rows, s.cars), left = most(free.map((g) => g.len), l.line, s.next), len = l.line[s.next];
        const g = free.filter((x) => x.len >= len).sort((x, y) => x.len - y.len).find((x) => { const t = this.act(l, s, { r: x.r, c: x.c }); return t.next - t.away - (s.next - s.away) + most(gaps(l.rows, t.cars).map((y) => y.len), l.line, t.next) === left; });
        moves.push({ r: g.r, c: g.c }); s = this.act(l, s, moves[moves.length - 1]);
      }
      if (l.facet === 1) return pushes(l, s.cars).moves;
      if (l.facet === 2) for (let d = s.day; d < l.days.length; d++) { const b = bestBay(l.days[d]); if (d > s.day || s.bay !== b) moves.push({ bay: b }); moves.push('park'); }
      if (l.facet === 3) return [...l.lost.filter((i) => !s.gone.includes(i)).map((tow) => ({ tow })), 'on'];
      if (l.facet === 4) while (!this.status(l, s).over) { // largest first, but only where the best is still possible
        const i = this.bySize(l).find((x) => !s.lanes.some((k) => k.includes(x))), lane = all(l.lanes).find((k) => { const t = this.act(l, s, { i, lane: k }); return t !== s && fewest(l, t.lanes) === l.par; });
        moves.push({ i, lane }); s = this.act(l, s, { i, lane });
      }
      return moves;
    },
    // The obvious ways: the first gap that is big enough, shove everything along one street, one bay per load, tow what nobody points at, first come first aboard.
    naive(l) {
      const moves = []; let s = this.init(l); const go = (a) => { moves.push(a); s = this.act(l, s, a); };
      if (l.facet === 0) while (s.next < l.line.length) { const g = gaps(l.rows, s.cars).find((x) => x.len >= l.line[s.next]); go({ r: g.r, c: g.c }); }
      if (l.facet === 1) {
        const room = (r) => sum(gaps(l.rows, s.cars).filter((g) => g.r === r).map((g) => g.len)), r = room(1) > room(0) ? 1 : 0;
        for (const i of all(s.cars.length).filter((j) => s.cars[j].r === r)) { const to = sum(s.cars.filter((v, j) => j < i && v.r === r).map((v) => v.len)); if (s.cars[i].c !== to && !this.status(l, s).over) go({ i, r, c: to }); }
        if (!this.status(l, s).over) for (const a of pushes(l, s.cars).moves) go(a);
      }
      if (l.facet === 2) for (const d of l.days) { go({ bay: BAYS.find((b) => b >= Math.max(...d)) }); go('park'); }
      if (l.facet === 3) { for (;;) { const i = all(l.spots.length).find((x) => x !== l.office && !s.gone.includes(x) && !s.wrong.includes(x) && !l.links.some((k) => k.b === x && !s.gone.includes(k.a))); if (i === undefined) break; go({ tow: i }); } go('on'); }
      if (l.facet === 4) return board(l, all(l.items.length));
      return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, U = 28, X = (c) => 12 + c * U, P = K.path, R = K.rect, C = K.circle, L = K.line, hues = ['sky', 'rose', 'butter', 'sage', 'lilac', 'peach'];
      const back = K.g(), road = K.g(), pads = K.g(), top = K.g(); stage.append(back, road, pads, top);
      const wheel = (x, r = 6) => [C(x, -r, r, 'on'), C(x, -r, r * 0.4, 'paper')];
      // A vehicle with its left end at 0 and its wheels on 0. It has one window for each space it takes.
      function ride(len, c, more = {}) {
        const w = len * U, d = `${c}-d`, n = K.g(), g = K.el('g', { class: 'face' }), { tag = len, k = 1, mark } = more; if (k !== 1) g.setAttribute('transform', `scale(${k})`); n.append(g);
        const glass = 'paper', plate = (x, y, fill = 'on') => (tag === '' ? '' : K.text(x, y, tag, { size: Math.max(16, 14 / k), weight: 700, fill }));
        if (len === 1) g.append(...wheel(7, 5.500), ...wheel(21, 5.500), P('M6-9H13L16-14H19L16-28', 'none', { stroke: d, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), P('M3-12Q3-18 12-18V-9H4Z', c), L(12, -28, 19, -30, 'soft', 3), R(3, -21, 10, 4, 'soft', 2), plate(14, -39, 'ink'));
        else if (len === 2) g.append(P('M12-20 18-34H38L46-20Z', d), P('M16-21 20-31H27V-21Z', glass), P('M30-21V-31H36L42-21Z', glass), R(2, -23, 52, 18, c, 6), P('M40-23H48a6 6 0 0 1 6 6V-11a6 6 0 0 1-6 6H40Z', d), ...wheel(14), ...wheel(42), plate(27, -14));
        else if (len === 3) g.append(R(2, -42, 56, 37, c, 5), P('M56-34H68L82-20V-5H56Z', d), P('M60-30H67L76-20H60Z', glass), R(8, -37, 19, 11, glass, 3), R(31, -37, 19, 11, glass, 3), ...wheel(17), ...wheel(65), plate(30, -16));
        else { const p = (w - 16) / len; g.append(R(2, -45, w - 4, 40, c, 8), P(`M${w - 14} -45h4a8 8 0 0 1 8 8v24a8 8 0 0 1-8 8h-4Z`, d), R(2, -12, w - 12, 4, d, 0), ...all(len).map((i) => R(8 + i * p, -40, p - 4, 13, glass, 3)), ...wheel(20), ...wheel(w - 20), ...(len > 5 ? wheel(w - 36) : []), plate(w / 2, -20)); }
        if (mark) g.append(R(-1, -50, w + 2, 54, 'none', 9, { stroke: 'ink', 'stroke-width': 3 }));
        return n;
      }
      const scenery = (y) => back.append(...[['bush', 98, 26], ['house', 38, 56], ['shop', 322, 56], ['bush', 270, 26]].map(([a, x, size]) => { const n = K.art(a, x, y - size / 2 + 3, size); n.setAttribute('opacity', 0.5); return n; }));
      const street = (y, parent = back) => { parent.append(R(12, y - 54, LONG * U, 54, 'well', 6), R(8, y, 344, 9, 'soft', 4)); for (let i = 0; i <= LONG; i++) parent.append(L(X(i), y + 2, X(i), y + 7, 'paper', 2)); };
      const pad = (x, y, w, h, fn, label) => { const wide = Math.max(38, w); return K.tap(K.g(x, y, R((w - wide) / 2, -h, wide, h, 'transparent', 6)), fn, label); };
      const button = (label, on) => { const b = K.btn({ x: 180, y: 424, w: 160, label, on }); top.append(b); return b; };
      return [parking, pushing, painting, towing, sailing][f]();

      // The line waits at the top, the first in line pulls forward, and the streets are below.
      function parking() {
        const Y = l.rows === 2 ? [280, 400] : [236, 324, 412], G = 144, hue = (i) => hues[i % 6], start = (len) => 180 - (len * U) / 2; let now, waiting = [];
        Y.forEach((y) => street(y)); scenery(G); back.append(R(10, 10, 340, 52, 'well', 14), R(0, G, 360, 12, 'soft', 0), ...all(9).map((i) => R(10 + i * 41, G + 5, 22, 2.5, 'paper', 1)));
        function queue(s) { waiting.forEach((n) => n.remove()); let x = 324; const rest = all(l.line.length).slice(s.next + 1), k = Math.min(0.62, 292 / (sum(rest.map((i) => l.line[i])) * U + rest.length * 8 + 1)); waiting = rest.map((i) => { x -= l.line[i] * U * k + 8; const n = ride(l.line[i], hue(i), { k }); n.at(x, 54); road.append(n); return n; }); const shift = (x - 18) / 2; waiting.forEach((n) => n.at(n.x0 - shift, 54)); if (rest.length > 1) { const next = P('M334 28l8 8-8 8', 'none', { stroke: 'soft', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); road.append(next); waiting.push(next); } } // the arrow points to the end the line moves off from
        function paint(s) {
          K.clear(road); K.clear(pads); waiting = []; now = null;
          for (const v of s.cars) { const n = ride(v.len, v.who === undefined ? 'paper' : hue(v.who), { tag: v.who === undefined ? '' : v.len }); n.at(X(v.c), Y[v.r]); road.append(n); }
          queue(s); if (s.next >= l.line.length - 1) road.append(K.text(180, 36, s.next < l.line.length ? 'last one' : s.away ? `${s.away} drove on` : 'everyone has a space', { size: 16, fill: 'soft' })); if (s.next >= l.line.length) return;
          const len = l.line[s.next]; now = ride(len, hue(s.next)); now.at(start(len), G + 2); road.append(now);
          for (const g of gaps(l.rows, s.cars)) {
            const fits = g.len >= len, hole = R(X(g.c) + 2, Y[g.r] - 50, g.len * U - 4, 48, 'none', 8, { stroke: fits ? 'ink' : 'line', 'stroke-width': 2, 'stroke-dasharray': '5 6' }), num = K.text(X(g.c) + (g.len * U) / 2, Y[g.r] - 26, g.len, { size: 17, fill: fits ? 'ink' : 'soft' });
            const p = pad(X(g.c), Y[g.r], g.len * U, 60, () => { if (fits) act({ r: g.r, c: g.c }); else { K.sfx('no'); now.shake(); } }, `Gap of ${g.len} in street ${g.r + 1}`); if (!fits) hole.style.opacity = 0.5; road.append(hole, num); pads.append(p);
          }
          road.append(now);
        }
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            const v = now; K.sfx('whoosh'); K.clear(pads); await v.move(X(a.c), Y[a.r] - 58, 260); await v.move(X(a.c), Y[a.r], 140); K.sfx('place');
            for (let i = prev.next + 1; i < s.next; i++) { // nobody has room for this one any more
              queue({ next: i }); const n = ride(l.line[i], hue(i)); n.at(start(l.line[i]), G + 2); road.append(n); K.sfx('no'); K.float(top, 180, 84, 'no room', 'bad'); await n.shake(260); n.move(380, G + 2, 360); await K.wait(280);
            }
            paint(s); if (s.next >= l.line.length && !s.away) { K.sfx('good'); await K.wait(300); }
            return undefined;
          },
          where: (s, a) => { const g = gaps(l.rows, s.cars).find((x) => x.r === a.r && x.c === a.c); return [{ tap: [X(a.c) + (g.len * U) / 2, Y[a.r] - 26] }]; },
        };
      }

      // The coach waits. Tap a vehicle, then tap where to push it.
      function pushing() {
        const Y = [276, 404], G = 140, hue = (v) => hues[(v.len + 1) % 6]; let picked = null, state, nodes = [];
        Y.forEach((y) => street(y)); scenery(G); back.append(R(0, G, 360, 12, 'soft', 0), ...all(9).map((i) => R(10 + i * 41, G + 5, 22, 2.5, 'paper', 1)));
        const coach = ride(l.need, 'butter'), park = () => coach.at(180 - (l.need * U) / 2, G + 2); top.append(coach); park();
        back.append(R(12, 16, 336, 42, 'well', 14), K.text(180, 37, `needs ${l.need} spaces in a row`, { size: 17, fill: 'ink' }));
        // The two ends of a gap get one half each to tap on.
        const zones = (cars, i) => gaps(l.rows, cars.filter((_, j) => j !== i)).filter((g) => g.len >= cars[i].len).flatMap((g) => { const spare = g.len - cars[i].len, half = g.len / 2; return spare ? [{ r: g.r, c: g.c, x: g.c, w: half }, { r: g.r, c: g.c + spare, x: g.c + half, w: half }] : [{ r: g.r, c: g.c, x: g.c, w: g.len }]; }).filter((z) => z.r !== cars[i].r || z.c !== cars[i].c);
        function paint(s) {
          state = s; K.clear(road); K.clear(pads); nodes = s.cars.map((v, i) => { const n = ride(v.len, hue(v), { mark: picked === i }); n.at(X(v.c), Y[v.r] - (picked === i ? 5 : 0)); return n; });
          const over = job.status(l, s).over; if (!over) for (const g of gaps(l.rows, s.cars)) road.append(K.text(X(g.c) + (g.len * U) / 2, Y[g.r] - 26, g.len, { size: 16, fill: 'soft' })); road.append(...nodes);
          if (over) { const g = gaps(l.rows, s.cars).find((x) => x.len >= l.need); coach.at(X(g.c) + ((g.len - l.need) * U) / 2, Y[g.r]); return; }
          park();
          s.cars.forEach((v, i) => pads.append(pad(X(v.c), Y[v.r], v.len * U, 58, () => { picked = picked === i ? null : i; K.sfx('tap'); paint(state); }, `Vehicle of ${v.len} in street ${v.r + 1}`)));
          if (picked === null) return;
          const v = s.cars[picked], list = zones(s.cars, picked); if (!list.length) { nodes[picked].shake(); K.sfx('no'); }
          for (const z of list) { road.append(R(X(z.c) + 3, Y[z.r] - 48, v.len * U - 6, 46, 'butter', 8, { opacity: 0.4 }), R(X(z.c) + 3, Y[z.r] - 48, v.len * U - 6, 46, 'none', 8, { stroke: 'ink', 'stroke-width': 2, 'stroke-dasharray': '5 6' })); const go = { i: picked, r: z.r, c: z.c }; pads.append(pad(X(z.x), Y[z.r], z.w * U, 58, () => { picked = null; act(go); }, `Push it to space ${z.c + 1} in street ${z.r + 1}`)); }
          road.append(nodes[picked]);
        }
        return {
          async draw(s, prev, a) {
            picked = null; if (!prev) return paint(s);
            const v = prev.cars[a.i], n = nodes[a.i]; K.clear(pads); K.sfx('soft'); road.append(n);
            const slide = n.move(X(a.c), Y[a.r], 160 + v.len * 60); K.float(top, X(a.c) + (v.len * U) / 2, Y[a.r] - 62, `+${v.len}`, 'ink'); await slide;
            if (job.status(l, s).over) { const g = gaps(l.rows, s.cars).find((x) => x.len >= l.need), x = X(g.c) + ((g.len - l.need) * U) / 2; K.sfx('whoosh'); await coach.move(x, Y[g.r] - 60, 380); await coach.move(x, Y[g.r], 180); K.sfx('good'); await K.wait(250); }
            paint(s); return undefined;
          },
          where(s, a) { const v = s.cars[a.i], z = zones(s.cars, a.i).find((x) => x.r === a.r && x.c === a.c); return [{ tap: [X(v.c) + (v.len * U) / 2, Y[v.r] - 26] }, { tap: [X(z.x) + (z.w * U) / 2, Y[z.r] - 26] }]; },
        };
      }

      // Loads come as chains of carts that can be uncoupled between bays.
      function painting() {
        const Y = [170, 242, 314], kit = K.g(), paintwork = K.g(), days = K.g(), u = 17; back.append(R(10, 10, 340, 92, 'well', 14)); Y.forEach((y) => street(y)); stage.insertBefore(paintwork, road); stage.append(kit); top.append(days);
        const go = button('Park them', () => act('park')); let carts = [];
        const cart = (c, k = 1) => { const n = K.g(), g = K.el('g', { transform: `scale(${k})` }); g.append(R(2, -27, U - 4, 21, c, 5), P(`M${U - 9} -27h2a5 5 0 0 1 5 5v11a5 5 0 0 1-5 5h-2Z`, `${c}-d`), C(8, -5, 4.500, 'on'), C(U - 8, -5, 4.500, 'on')); n.append(g); return n; };
        const bayAt = (b, i) => ({ r: Math.floor((i * b) / LONG), c: (i * b) % LONG }), post = (x, y) => K.g(x, y, R(-2, -38, 4, 38, 'on', 2), C(0, -40, 9, 'butter', { stroke: 'on', 'stroke-width': 2 }), K.text(0, -40, 'P', { size: 13, weight: 700, fill: 'on' }));
        const lines = (b) => { K.clear(paintwork); if (b) Y.forEach((y) => { for (let c = 0; c < LONG; c += b) paintwork.append(R(X(c) + 1.500, y - 53, b * U - 3, 51, 'none', 5, { stroke: 'ink', 'stroke-width': 2.4 })); }); };
        const waiting = (d, b) => { // a chosen length uncouples the carts where the posts would come
          carts = []; const tall = [38, 68, 96];
          l.days[d].forEach((n, k) => { const cut = (i) => (b ? Math.floor(i / b) * 7 : 0), wide = n * u + cut(n - 1), x0 = 180 - wide / 2; carts.push(all(n).map((i) => { const c = cart(hues[k * 2], u / U); c.at(x0 + i * u + cut(i), tall[k] - 4); road.append(c); return c; })); road.append(K.text(180 + wide / 2 + 14, tall[k] - 13, n, { size: 16, fill: 'soft' })); });
        };
        function paint(s) {
          const over = s.day >= l.days.length, d = over ? s.day - 1 : s.day, b = over ? s.last : s.bay; K.clear(road); lines(b); K.clear(kit); K.clear(days);
          if (over) { settle(d, b); bill(d, b); } else waiting(d, b);
          BAYS.forEach((n, i) => { const x = 40 + i * 70, on = b === n, t = K.g(x, 364), cells = Math.min(n, 12), cw = Math.min(8, 46 / cells); t.append(K.el('g', { class: 'face' }, R(-31, -24, 62, 52, on ? 'butter-d' : 'paper-d', 12), R(-31, -28, 62, 52, on ? 'butter' : 'paper', 12, on ? { stroke: 'ink', 'stroke-width': 3 } : {}), K.text(0, -12, n, { size: 19, weight: 700, fill: 'on' }), ...all(cells).map((k) => R(-cells * cw / 2 + k * cw + 0.500, 4, cw - 1, 12, 'on', 1.500, { opacity: 0.55 })))); kit.append(K.tap(t, () => act({ bay: n }), `Bays of ${n}`)); if (over) t.style.opacity = 0.4; });
          l.days.forEach((_, i) => days.append(C(34 + i * 22, 424, 7, i < s.day ? 'butter-d' : 'none', { stroke: 'soft', 'stroke-width': 2 })));
          go.set({ dim: !s.bay });
        }
        // Where every cart, post and empty space ends up.
        function plan(d, b) { let bay = 0; return l.days[d].map((n, k) => all(Math.ceil(n / b)).map((j) => { const { r, c } = bayAt(b, bay++), full = Math.min(b, n - j * b); return { k, r, c, from: j * b, full, empty: b - full }; })); }
        const empty = (x, y) => K.g(x, y, R(3, -24, U - 6, 20, 'rose', 5, { opacity: 0.85 }), P('M9-19 19-9M19-19 9-9', 'none', { stroke: 'on', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
        const finish = (p) => { const y = Y[p.r]; road.append(...all(p.empty).map((e) => empty(X(p.c + p.full + e), y)), post(X(p.c) + 4, y)); };
        const bill = (d, b) => { const n = plan(d, b).flat(); road.append(K.text(180, 56, `${n.length} posts and ${sum(n.map((p) => p.empty))} empty`, { size: 18 })); };
        const settle = (d, b) => plan(d, b).flat().forEach((p) => { for (let i = 0; i < p.full; i++) { const c = cart(hues[p.k * 2]); c.at(X(p.c + i), Y[p.r]); road.append(c); } finish(p); });
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            if (a !== 'park') { K.sfx('place'); const was = carts.map((x) => x.map((c) => c.x0)); paint(s); carts.forEach((x, k) => x.forEach((c, i) => { const to = c.x0; c.at(was[k][i], c.y0); c.move(to, c.y0, 200); })); await K.wait(200); return undefined; }
            const list = plan(prev.day, prev.bay).flat(), each = Math.min(190, 1900 / list.length); go.set({ dim: true });
            for (const p of list) {
              K.sfx('soft'); const moving = carts[p.k].slice(p.from, p.from + p.full); 
              moving.forEach((c, i) => { c.firstChild.setAttribute('transform', 'scale(1)'); road.append(c); c.move(X(p.c + i), Y[p.r], each * 1.4); }); await K.wait(each); finish(p);
            }
            const cost = lost(l.days[prev.day], prev.bay); road.querySelectorAll(':scope > text').forEach((n) => n.remove()); bill(prev.day, prev.bay); K.sfx(prev.bay === bestBay(l.days[prev.day]) ? 'good' : 'no'); K.float(top, 310, 418, `+${cost}`, 'ink'); await K.wait(950); paint(s); return undefined;
          },
          where: (s, a) => [{ tap: a === 'park' ? [180, 424] : [40 + BAYS.indexOf(a.bay) * 70, 364] }],
        };
      }

      // Arrows show who has the ticket for whom. Tap a car to tow it.
      function towing() {
        const go = button('All clear', () => act('on')), n = l.spots.length, k = 0.92; let nodes = [], cords = [];
        const cord = (e) => { const a = l.spots[e.a], b = l.spots[e.b], d = Math.hypot(b.x - a.x, b.y - a.y), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d, s = e.a === l.office ? 34 : 30, t = Math.min(40 / Math.max(0.01, Math.abs(ux)), 32 / Math.max(0.01, Math.abs(uy))), x1 = a.x + ux * s, y1 = a.y + uy * s, x2 = b.x - ux * t, y2 = b.y - uy * t, g = K.g(); g.line = L(x1, y1, x2 - ux * 6, y2 - uy * 6, 'line', 4); g.head = P(`M${x2} ${y2}L${x2 - ux * 13 - uy * 8} ${y2 - uy * 13 + ux * 8}L${x2 - ux * 13 + uy * 8} ${y2 - uy * 13 - ux * 8}Z`, 'line'); g.append(g.line, g.head); g.dye = (c) => { g.line.setAttribute('stroke', K.c(c)); g.head.setAttribute('fill', K.c(c)); }; return g; };
        function paint(s, lit = []) {
          K.clear(road); K.clear(pads); cords = l.links.map((e) => { const g = cord(e); if (s.gone.includes(e.a) || s.gone.includes(e.b)) g.style.display = 'none'; if (lit.includes(e.a) && lit.includes(e.b)) g.dye('butter-d'); road.append(g); return g; });
          nodes = l.spots.map((p, i) => {
            const g = K.g(p.x, p.y); road.append(g);
            if (i === l.office) { g.append(C(0, 0, 33, 'butter'), K.art('shop', 0, -4, 46), K.text(0, 24, 'office', { size: 13, weight: 700, fill: 'on' })); return g; }
            if (s.gone.includes(i)) { g.append(R(-32, -24, 64, 46, 'none', 10, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 6' })); g.style.opacity = 0.6; return g; }
            const missed = s.done && l.lost.includes(i), len = 2; g.append(R(-33, -25, 66, 48, lit.includes(i) ? 'butter' : missed ? 'rose' : 'well', 11), L(-22, 17, 22, 17, 'soft', 2.5));
            const car = ride(len, hues[l.looks[i] % 6], { tag: '', k }); car.at(-len * U * k / 2, 16); car.style.pointerEvents = 'none'; g.append(car);
            if (s.wrong.includes(i)) g.append(C(27, -20, 10, 'sage'), P('M22-20 26-16 32-24', 'none', { stroke: 'on', 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
            if (missed) g.append(R(-20, -43, 40, 21, 'rose-d', 10), K.text(0, -32, 'lost', { size: 14, weight: 700, fill: 'on' }));
            if (!s.done && !s.wrong.includes(i)) K.tap(g, () => act({ tow: i }), `Tow car ${i + 1}`);
            return g;
          });
          go.set({ dim: s.done || !(s.gone.length + s.wrong.length) });
        }
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s, s.done ? reached(l) : []);
            if (a === 'on') { // the office reads its list, and every trail lights up in turn
              const lit = [l.office]; paint(s, lit); go.set({ dim: true });
              for (let ring = [l.office]; ring.length;) { ring = [...new Set(l.links.filter((e) => ring.includes(e.a) && !lit.includes(e.b)).map((e) => e.b))]; if (!ring.length) break; lit.push(...ring); K.sfx('place'); paint(s, lit); ring.forEach((i) => nodes[i].pop(200)); await K.wait(330); }
              K.sfx(s.gone.length === l.par && !s.wrong.length ? 'good' : 'no'); paint(s, reached(l)); await K.wait(300); return undefined;
            }
            const i = a.tow, g = nodes[i];
            if (s.wrong.length > prev.wrong.length) { // somebody still has a ticket for this one
              K.sfx('no'); const owner = K.g(l.spots[i].x + (l.spots[i].x > 180 ? -34 : 34), l.spots[i].y - 26, K.person(i * 5 + 2, 0, 0, 44)); top.append(owner); g.shake(); await owner.enter(200); K.float(top, owner.x0, owner.y0 - 22, 'mine', 'bad'); await K.wait(420); owner.out(160); paint(s); return undefined;
            }
            K.sfx('whoosh'); l.links.forEach((e, j) => { if (e.a === i || e.b === i) cords[j].fade(0, 160); });
            const hook = K.g(l.spots[i].x + 44, l.spots[i].y, P('M-20 10H-14', 'none', { stroke: 'on', 'stroke-width': 4 }), K.art('van', 8, 0, 42)); top.append(hook); await K.wait(120); hook.move(430, l.spots[i].y, 420); g.move(386, l.spots[i].y, 420); await K.wait(400); hook.remove(); paint(s); return undefined;
          },
          where: (s, a) => [{ tap: a === 'on' ? [180, 424] : [l.spots[a.tow].x, l.spots[a.tow].y] }],
        };
      }

      // The ferry is cut open to show its decks. Everybody waits on the quay below, drawn smaller.
      function sailing() {
        const rh = l.lanes > 4 ? 48 : 56, top0 = 28, Y = all(l.lanes).map((i) => top0 + (i + 1) * rh - 3), hull = top0 + l.lanes * rh, k = sum(l.items) > 40 ? 0.64 : 0.75, small = (n) => n * U * k; let picked = null, state, nodes = {}, spots = {}, room = [];
        back.append(R(140, 3, 28, 26, 'rose', 4), R(140, 8, 28, 6, 'on', 0), R(186, 9, 74, 20, 'butter', 5), ...[193, 210, 227, 244].map((x) => R(x, 13, 11, 8, 'paper', 2)), P(`M4 ${top0 - 4}H356V${hull}Q352 ${hull + 20} 330 ${hull + 20}H30Q8 ${hull + 20} 4 ${hull}Z`, 'lilac-d'),
          ...all(9).map((i) => C(36 + i * 36, hull + 8, 4.500, 'paper')), P(`M0 ${hull + 17}${'q15 -8 30 0t30 0'.repeat(6)}V${hull + 30}H0Z`, 'sky-d'), R(0, hull + 28, 360, 460 - hull - 28, 'well', 0), R(0, hull + 28, 360, 5, 'soft', 0));
        const lanes = K.g(), crowd = K.g(); back.append(lanes, crowd);
        // The quay keeps everybody's own place, so nothing jumps about.
        const rows = []; l.items.forEach((n, i) => { let r = rows.find((x) => sum(x.map((j) => small(l.items[j]) + 6)) + small(n) <= 340); if (!r) rows.push(r = []); r.push(i); });
        const free = 448 - hull - 36, qh = Math.min(56, free / rows.length); rows.forEach((r, j) => { let x = 180 - (sum(r.map((i) => small(l.items[i]) + 6)) - 6) / 2; r.forEach((i) => { spots[i] = [x, hull + 36 + (free - qh * rows.length) / 2 + (j + 1) * qh - 5]; x += small(l.items[i]) + 6; }); });
        const spot = (s, i) => { const d = s.lanes.findIndex((x) => x.includes(i)); return d < 0 ? spots[i] : [X(sum(s.lanes[d].slice(0, s.lanes[d].indexOf(i)).map((j) => l.items[j]))), Y[d]]; };
        const waits = (s, i) => !s.lanes.some((x) => x.includes(i));
        function paint(s) {
          state = s; K.clear(road); K.clear(pads); K.clear(lanes); nodes = {}; const load = used(l, s.lanes), over = job.status(l, s).over; if (picked === null || !waits(s, picked)) picked = all(l.items.length).find((i) => waits(s, i)) ?? null;
          Y.forEach((y, d) => { // a deck in use has its lights on
            const fits = picked !== null && load[d] + l.items[picked] <= LONG; lanes.append(R(12, y - rh + 5, LONG * U, rh - 5, load[d] ? 'butter' : 'paper-d', 6)); if (!load[d]) lanes.lastChild.setAttribute('opacity', 0.62);
            for (let c = 1; c < LONG; c++) lanes.append(L(X(c), y - 5, X(c), y, 'on', 1.6, { opacity: 0.35 }));
            room[d] = K.text(X(load[d]) + ((LONG - load[d]) * U) / 2, y - 22, LONG - load[d], { size: 16, fill: 'on' }); if (load[d] < LONG && (load[d] || !over)) lanes.append(room[d]);
            if (!over) lanes.append(pad(12, y + 1, LONG * U, rh - 4, () => { if (fits) act({ i: picked, lane: d }); else { K.sfx('no'); nodes[picked]?.shake(); } }, `Deck ${d + 1}, ${LONG - load[d]} free`));
          });
          K.clear(crowd); if (over && !all(l.items.length).some((i) => waits(s, i))) all(4).forEach((i) => crowd.append(K.person(l.items[0] + i * 3, 105 + i * 50, (hull + 36 + 448) / 2, 46))); // people wave from the quay
          l.items.forEach((n, i) => {
            const here = waits(s, i), v = ride(n, hues[(n + 1) % 6], { mark: here && i === picked && !over, k: here ? k : 1 }); v.at(...spot(s, i)); nodes[i] = v; road.append(v); if (!here) { v.style.pointerEvents = 'none'; return; }
            v.insertBefore(R(0, -39, Math.max(small(n), 36), 42, 'transparent', 0), v.firstChild); if (over) return;
            K.drag(v, { label: `Vehicle of ${n}`, zones: () => Y.map((y, d) => ({ id: d, x: X(0) + 10, y: y - 10, w: LONG * U * 2, h: rh - 4 })), onTap: () => { picked = i; K.sfx('tap'); paint(state); }, onDrop: (d) => { if (load[d] + n > LONG) return false; act({ i, lane: d }); return true; } });
          });
        }
        return {
          async draw(s, prev, a) {
            if (!prev) { picked = null; return paint(s); }
            const old = nodes[a.i], v = ride(l.items[a.i], hues[(l.items[a.i] + 1) % 6]); v.at(...spots[a.i]); old.replaceWith(v); nodes[a.i] = v; room[a.lane].remove(); K.sfx('whoosh'); road.append(v); await v.move(...spot(s, a.i), 320); K.sfx('place'); picked = null; paint(s); const st = job.status(l, s);
            if (st.over && st.won) { K.sfx('good'); await K.wait(200); for (const i in nodes) { nodes[i].pop(180); await K.wait(45); } } else if (st.over) { for (const i of all(l.items.length)) if (waits(s, i)) nodes[i].shake(); await K.wait(350); }
            return undefined;
          },
          where(s, a) { const p = [spots[a.i][0] + small(l.items[a.i]) / 2, spots[a.i][1] - 16], lane = { tap: [X(LONG) - 20, Y[a.lane] - 20] }; return picked === a.i ? [lane] : [{ tap: p }, lane]; },
        };
      }
    },
  };
  ODD.job(job);
}
})();
