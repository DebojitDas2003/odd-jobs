// Crosstown
(() => {
// Delivery Run: one van, one map. The way that looks best rarely is, and the number on the van shows it at once.
{
  const { ODD } = globalThis;
  // Places and roads for each idea and step.
  const SIZES = [[[7, 9], [8, 12], [10, 15], [12, 19]], [[7, 8], [9, 12], [11, 15], [12, 16]], [[7, 9], [7, 11], [8, 13], [9, 15]], [[7, 9], [8, 12], [7, 10], [9, 13]], [[7, 9], [10, 15], [12, 18], [12, 19]]];
  const MARKS = ['bush', 'flower', 'bread', 'cup', 'cake', 'bell', 'clock', 'book', 'umbrella', 'coat', 'bulb', 'plate'];
  const FUEL = 6; // spare roads on the round trip levels
  const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

  // Roads that leave a place. On the money levels every road is one way.
  const ways = (l, at) => l.roads.flatMap((r, i) => (r.a === at ? [{ to: r.b, min: r.min, i }] : r.b === at && !l.oneWay ? [{ to: r.a, min: r.min, i }] : []));
  // Cost of the best trip from every place to `goal`. `settled` is false when a circle keeps paying.
  const toGoal = (l, goal, price = (r) => r.min) => {
    const d = l.spots.map(() => Infinity); d[goal] = 0;
    let moved = true;
    for (let round = 0; round <= l.spots.length && moved; round++) {
      moved = false;
      for (const r of l.roads) for (const [u, v] of l.oneWay ? [[r.a, r.b]] : [[r.a, r.b], [r.b, r.a]]) if (d[v] + price(r) < d[u] - 1e-9) { d[u] = d[v] + price(r); moved = true; }
    }
    return Object.assign(d, { settled: !moved });
  };
  const hops = (l, goal) => toGoal(l, goal, () => 1);
  const follow = (l, d, at, goal, price = (w) => w.min) => { // walks downhill along those costs
    const path = [];
    while (at !== goal) { at = ways(l, at).filter((w) => Math.abs(d[w.to] + price(w) - d[at]) < 1e-9)[0].to; path.push(at); }
    return path;
  };
  const far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

  // ---- numbers that spread from the shop, one ride at a time ----
  const spread = (l, s, i) => {
    const fresh = ways(l, i).map((w) => w.to).filter((v) => s.sign[v] === null);
    if (s.sign[i] === null || !fresh.length) return s;
    const sign = s.sign.slice(); for (const v of fresh) sign[v] = s.sign[i] + 1;
    return { ...s, sign, used: s.used + 1, last: i };
  };
  const nearestFirst = (l, s) => {
    const live = s.sign.map((_, i) => i).filter((i) => spread(l, s, i) !== s);
    return live.sort((a, b) => s.sign[a] - s.sign[b] || a - b)[0];
  };
  const tooHigh = (l, s) => { while (s.sign.includes(null)) s = spread(l, s, nearestFirst(l, s)); return s.sign.filter((v, i) => v > l.truth[i]).length; };

  // ---- painted and pencilled signs ----
  const paintSign = (l, s, i) => {
    if (s.sign[i] === null || s.paint[i]) return s;
    const t = { ...s, sign: s.sign.slice(), paint: s.paint.slice(), spoilt: s.spoilt.slice(), used: s.used + 1, last: i };
    t.paint[i] = true; t.spoilt[i] = false;
    for (const w of ways(l, i)) if (t.sign[w.to] === null || t.sign[i] + w.min < t.sign[w.to]) { t.sign[w.to] = t.sign[i] + w.min; if (t.paint[w.to]) { t.paint[w.to] = false; t.spoilt[w.to] = true; } }
    return t;
  };
  const lowestPencil = (s) => s.sign.map((_, i) => i).filter((i) => s.sign[i] !== null && !s.paint[i]).sort((a, b) => s.sign[a] - s.sign[b] || a - b)[0];
  const paintsNeeded = (l, s) => s.used + s.sign.filter((v, i) => !(s.paint[i] && v === l.truth[i])).length;

  // ---- round trips that pay ----
  const drive = (l, s, to) => {
    const w = ways(l, s.at).find((x) => x.to === to); if (!w) return s;
    const spent = s.spent + w.min, t = { ...s, at: to, spent, path: [...s.path, to], seen: s.seen.slice(), used: s.used + 1, lap: 0 };
    if (l.ring && s.seen[to] !== null && spent < s.seen[to]) t.lap = s.seen[to] - spent;
    t.seen[to] = spent;
    return t;
  };
  // Fewest more roads until some lap pays, and which way to go.
  const toLap = (l, s, limit) => {
    let line = [{ s, first: [] }];
    for (let k = 0; k <= limit; k++) {
      const hit = line.find((o) => o.s.lap > 0); if (hit) return { k, moves: hit.first };
      const next = []; for (const o of line) for (const w of ways(l, o.s.at)) next.push({ s: drive(l, o.s, w.to), first: [...o.first, w.to] });
      line = next.length > 6000 ? next.filter((o) => l.paying.some((p) => p.includes(o.s.at)) || o.first.length < 4) : next;
    }
    return null;
  };
  const rings = (l) => { // every round trip that visits no place twice
    const out = []; const go = (path, sum) => { for (const w of ways(l, path[path.length - 1])) { if (w.to === path[0]) out.push({ places: path, sum: sum + w.min }); else if (w.to > path[0] && !path.includes(w.to)) go([...path, w.to], sum + w.min); } };
    l.spots.forEach((_, i) => go([i], 0));
    return out;
  };

  // ---- asking the way ----
  const known = (l, s) => { // minutes from the shop using only the roads people have told us about
    const seen = { ...l, roads: l.roads.filter((r) => s.asked[r.a] || s.asked[r.b]) }; return toGoal(seen, l.start);
  };
  const worth = (l, s, d = known(l, s)) => l.spots.map((_, i) => i).filter((i) => !s.asked[i] && i !== l.end && d[i] < Infinity); // corners that can be asked
  const settled = (l, s) => { const d = known(l, s); return d[l.end] < Infinity && worth(l, s, d).every((i) => d[i] + l.air[i] >= d[l.end]); };
  const askNext = (l, s) => { const d = known(l, s); return worth(l, s, d).sort((a, b) => d[a] + l.air[a] - d[b] - l.air[b] || a - b)[0]; };
  const mustAsk = (l) => { const d = toGoal(l, l.start); return l.spots.map((_, i) => i).filter((i) => i !== l.start && i !== l.end && d[i] + l.air[i] < d[l.end]); };

  // Finds a place for every number so that nothing covers anything. Fails when the map is too tight.
  const placeNumbers = (l) => {
    const pills = [], hit = (a, b, w, h) => Math.abs(a[0] - b[0]) < w && Math.abs(a[1] - b[1]) < h;
    return l.roads.every((r) => {
      const a = l.spots[r.a], b = l.spots[r.b];
      for (const t of [0.5, 0.44, 0.56, 0.38, 0.62]) {
        const p = [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t];
        if (l.spots.some((q, i) => hit(p, [q.x, q.y], l.facet === 4 ? 47 : 43, l.facet === 4 ? 33 : 37) || ((i === l.start || i === l.end) && hit(p, [q.x, q.y - 26], 40, 32))) || pills.some((q) => hit(p, q, 36, 29))) continue;
        pills.push(p); r.t = t; return true;
      }
      return false;
    });
  };

  const job = {
    id: 'route',
    facets: [
      { nudge: 'Add up the whole trip, not just the first road.',
        aha: (l, s) => (s.spent > l.par ? `You took ${s.spent} min. Another mix of roads does it in ${l.par}.` : s.path.length > l.plain.roads ? `${s.path.length} roads, ${s.spent} min. With only ${l.plain.roads} roads, the best is ${l.plain.min} min.` : `${s.spent} min. You compared whole trips, not single roads.`),
        term: 'Shortest path (Dijkstra)', idea: 'The best way to a place is the best way to one of its neighbours plus one more road. Compare whole totals, because a quick first road can lead somewhere slow.',
        formula: 'best(v) = min over u of best(u) + road(u, v)', use: 'Maps and satnavs, routers inside one company network (OSPF), and the cheapest chain of flights or shipping legs.',
        breaks: 'A silly route usually means wrong or stale weights, not a broken search. Check what one road costs, and in which unit. One negative weight also breaks it.' },
      { nudge: 'Has everyone one ride away passed it on yet?',
        aha: (l, s) => { const k = s.sign.filter((v, i) => v > l.truth[i]).length; return k ? `${count(k, 'number')} came out too high. The long way round got there first.` : 'Every number is as low as it can be. Each stop heard from a nearer one.'; },
        term: 'Breadth-first search', idea: 'Visit everything one step away, then everything two steps away, and so on. The first time you reach a place is then also the shortest way to it, counted in steps.',
        formula: 'work ≈ places + roads', use: 'Fewest clicks between two pages, friends of friends, web crawlers, and filling an area in a paint tool.',
        breaks: 'Routes come out too long when a stack is used where a first in, first out queue belongs. If memory explodes, mark places when you add them, not when you take them out.' },
      { nudge: 'Which pencilled number can no other road still beat?',
        aha: (l, s) => (s.used > l.par ? `${count(s.used - l.par, 'extra coat')} of paint. A quicker way was still coming.` : `${l.par} signs, ${l.par} coats of paint. The smallest pencilled number is always final.`),
        term: 'Dijkstra: settle the nearest first', idea: 'Keep a best time so far for every place. The smallest unfinished one is final, because any other way to it would first pass through something further away.',
        formula: 'O((V + E) log V) with a priority queue', use: 'Route planners and network routers do exactly this, with a priority queue that always hands over the nearest unfinished place.',
        breaks: 'If a finished place ever gets a better time, a weight is negative or the order is wrong. Check that the queue sorts by the total so far, not by the last road.' },
      { nudge: (l) => (l.ring ? 'Add up a whole ring before you drive it.' : 'A dear road may lead to one that pays.'),
        aha: (l, s) => (l.ring ? `${count(s.lap, 'coin')} richer every lap. Drive it forever and there is no best price.` : l.purse - s.spent < l.par ? `You kept ${l.purse - s.spent}. Another way round would have left you ${l.par}.` : `You arrived with ${l.par}. What a road costs matters less than where it leads.`),
        term: 'Negative weights (Bellman-Ford)', idea: 'When some steps pay you back, the nearest place is no longer final. Go over every road up to n − 1 times. If one more round still improves something, a circle pays forever.',
        formula: 'n − 1 rounds over every road, O(V × E)', use: 'Spotting currency trades that return more than you put in, and distance-vector routing, where each router repeats what its neighbours say.',
        breaks: 'If totals keep falling on every run, there is a paying circle and no best answer exists. Find that circle first, then fix the price or limit the steps.' },
      { nudge: 'Look at the time driven and the time left, together.',
        aha: (l, s) => (s.used > l.par ? `${s.used - l.par} of your ${s.used} stops could never have been on a quicker way.` : `${count(l.par, 'stop')} to ask. The ones you skipped could not have been quicker.`),
        term: 'A* search', idea: 'Score each place by the distance covered plus a hopeful guess of what is left. Always open the lowest score. If the guess is never too high, the route found is still the best.',
        formula: 'f(n) = g(n) + h(n)', use: 'Pathfinding in games and maps, robot movement, and puzzle solvers that would otherwise try far too many positions.',
        breaks: 'A guess that is too high can give a wrong route. A guess of zero turns it back into Dijkstra, searching in every direction. Compare the guess with real distances.' },
    ],
    goal: (l) => ['Drive the parcel to the house in the least time.', 'Number every stop with its fewest rides from the shop.', 'Paint each sign once, with the quickest time from the shop.',
      l.ring ? 'Find a round trip that leaves you richer every lap.' : 'Some roads pay you. Reach the house with the most coins.', 'Find the quickest way. Ask at as few stops as you can.'][l.facet],

    make(rng, f, step) {
      const [n, links] = SIZES[f][step];
      for (;;) {
        const plan = ODD.plan(rng, { n, links, x: 46, w: 268, y: 62, h: f === 4 ? 308 : 352 });
        const l = { facet: f, spots: plan.spots, look: rng.sample(MARKS, n), start: 0, end: 1 };
        // The two places furthest apart are the shop (the upper one) and the house.
        let gap = -1; plan.spots.forEach((p, a) => plan.spots.forEach((q, b) => { if (p.y < q.y && far(p, q) > gap) { gap = far(p, q); l.start = a; l.end = b; } }));
        // Without a house the shop can stand anywhere that leaves room for its roof, so the top of the map is no hint.
        if (f === 1 || f === 2) { const open = plan.spots.map((_, i) => i).filter((i) => !plan.spots.some((q) => Math.abs(q.x - plan.spots[i].x) < 50 && q.y < plan.spots[i].y && plan.spots[i].y - q.y < 92)); if (!open.length) continue; l.start = rng.pick(open); }
        l.roads = plan.links.map((k) => ({ a: k.a, b: k.b, min: f === 1 ? 1 : f === 4 ? Math.ceil(k.len / 24) + rng.pick([0, 0, 1, 2, 4, 6]) : Math.max(2, Math.round(k.len / 24 * (0.45 + rng() * 1.9))) }));
        if (f !== 1 && !placeNumbers(l)) continue;
        const fits = [this.fitTrip, this.fitRides, this.fitSigns, step > 1 ? this.fitRing : this.fitMoney, this.fitAsk][f];
        // Good paying rings are rare and a new map is slow, so each map gets many sets of prices.
        let ok = false; for (let k = 0; k < (f === 3 && step > 1 ? 40 : 1) && !ok; k++) ok = fits.call(this, l, rng, step);
        if (!ok) continue;
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.over && status.won && status.tips === 3) continue; }
        return l;
      }
    },
    // Plays the number, paint and ask levels, with `choose` picking from the stops that can be tapped. True for three coins.
    plays(l, choose) {
      const f = l.facet, near = l.spots.map((_, i) => ways(l, i).map((w) => w.to)); let s = this.init(l);
      const can = () => (f === 4 ? (settled(l, s) ? [] : worth(l, s)) : near.map((_, i) => i).filter((i) => s.sign[i] !== null && (f === 2 ? !s.paint[i] : near[i].some((v) => s.sign[v] === null))));
      for (let open = can(); open.length && s.used < 40; open = can()) s = this.act(l, s, choose(open));
      return f === 1 ? s.sign.every((v, i) => v === l.truth[i]) : s.used <= l.par;
    },
    // Is it enough to tap top to bottom, side to side, or whatever looks nearest? It must never be.
    byEye(l) {
      const at = (i) => l.spots[i], ranks = [(i) => at(i).y * 400 + at(i).x, (i) => at(i).x * 460 + at(i).y, (i) => far(at(i), at(l.start)), ...(l.facet === 4 ? [(i) => far(at(i), at(l.end))] : [])];
      return ranks.some((rank) => this.plays(l, (can) => can.sort((a, b) => rank(a) - rank(b))[0]));
    },
    // Does tapping in any old order win more often than `most`?
    lucky(l, rng, most, tries = 48) { let good = 0; for (let k = 0; k < tries; k++) if (this.plays(l, (can) => rng.pick(can)) && ++good > most * tries) return true; return false; },
    fitTrip(l, rng, step) {
      const d = toGoal(l, l.end), best = follow(l, d, l.start, l.end), few = toGoal(l, l.end, (r) => 1000 + r.min)[l.start];
      l.par = d[l.start]; l.plain = { roads: Math.floor(few / 1000), min: few % 1000 };
      if (best.length < [2, 3, 4, 5][step] || ways(l, l.start).length < 2) return false;
      if (!step) return this.naive(l).reduce((s, a) => drive(l, s, a), this.init(l)).spent > l.par + 1;
      // Always taking the quickest road on offer must not find it either.
      let s = this.init(l);
      while (s.at !== l.end) { const free = ways(l, s.at).filter((w) => s.seen[w.to] === null).sort((a, b) => a.min - b.min)[0]; if (!free) break; s = drive(l, s, free.to); }
      return best.length > l.plain.roads && l.plain.min > l.par + 1 && !(s.at === l.end && s.spent === l.par);
    },
    fitRides(l, rng, step) {
      const d = hops(l, l.start); l.truth = [...d];
      if (Math.max(...l.truth) < [2, 3, 3, 4][step]) return false;
      let s = this.init(l); while (s.sign.includes(null)) s = spread(l, s, nearestFirst(l, s));
      if (s.used < [4, 5, 6, 7][step]) return false;
      return !(step && this.byEye(l)) && !this.lucky(l, rng, [0.8, 0.3, 0.22, 0.2][step]);
    },
    fitSigns(l, rng, step) {
      l.truth = [...toGoal(l, l.start)]; l.par = l.spots.length - 1;
      if (new Set(l.truth).size < l.truth.length) return false;
      return !(step && this.byEye(l)) && !this.lucky(l, rng, [0.7, 0.3, 0.2, 0.12][step]);
    },
    oneWays(l, rng, back, pay) {
      const from = l.spots.map((p) => far(p, l.spots[l.start]));
      l.oneWay = true;
      l.roads.forEach((r) => {
        if ((from[r.a] > from[r.b]) !== rng.chance(back)) { [r.a, r.b] = [r.b, r.a]; r.t = 1 - r.t; }
        r.min = rng.chance(pay) ? -rng.int(1, 6) : rng.int(1, 8);
      });
    },
    fitMoney(l, rng, step) {
      this.oneWays(l, rng, 0.12, 0.28);
      const d = toGoal(l, l.end); if (!d.settled || d.some((x) => x === Infinity)) return false;
      if (hops({ ...l, roads: l.roads.map((r) => ({ a: r.b, b: r.a })) }, l.start).some((x) => x === Infinity)) return false;
      const best = follow(l, d, l.start, l.end), pays = l.roads.filter((r) => r.min < 0).length, first = ways(l, l.start), took = first.find((w) => w.to === best[0]);
      if (pays < 2 || best.length < 3 + step || first.length < 2) return false;
      // The best trip opens with a road that is not the cheapest one there.
      if (step && Math.min(...first.map((w) => w.min)) === took.min) return false;
      l.purse = 24 + rng.int(0, 9); l.par = l.purse - d[l.start];
      return best.reduce((s, a) => { const t = drive(l, s, a); return { ...t, low: Math.max(s.low, t.spent) }; }, { ...this.init(l), low: 0 }).low < 20;
    },
    fitRing(l, rng, step) {
      this.oneWays(l, rng, 0.45, 0.34); l.ring = true;
      if (l.spots.some((_, i) => !ways(l, i).length) || hops({ ...l, roads: l.roads.map((r) => ({ a: r.b, b: r.a })) }, l.start).some((x) => x === Infinity)) return false;
      const all = rings(l), good = all.filter((r) => r.sum < 0), top = Math.min(...l.roads.map((r) => r.min));
      if (good.length !== 1 || all.length < 3 || good[0].places.length < 3 || good[0].sum < -4) return false;
      // The road that pays most is bait: no paying ring uses it.
      const g = good[0].places, bait = l.roads.filter((r) => r.min === top), on = (r) => g.includes(r.a) && g[(g.indexOf(r.a) + 1) % g.length] === r.b;
      if (bait.length !== 1 || on(bait[0]) || !all.some((r) => r.places.includes(bait[0].a) && r.places[(r.places.indexOf(bait[0].a) + 1) % r.places.length] === bait[0].b)) return false;
      l.paying = good.map((r) => r.places); l.par = 99;
      const best = toLap(l, this.init(l), 7); if (!best || best.k < 5 + (step > 2) || best.k > 7) return false;
      l.par = best.k;
      // Enough money for the worst trip the fuel allows.
      let worst = l.spots.map((_, i) => (i === l.start ? 0 : -Infinity)), low = 0;
      for (let k = 0; k < l.par + FUEL; k++) { const next = worst.map(() => -Infinity); l.roads.forEach((r) => { next[r.b] = Math.max(next[r.b], worst[r.a] + r.min); }); worst = next; low = Math.max(low, ...worst); }
      l.purse = low + rng.int(1, 6);
      return true;
    },
    fitAsk(l, rng, step) {
      l.air = l.spots.map((p) => Math.floor(far(p, l.spots[l.end]) / 24));
      const d = toGoal(l, l.start), must = mustAsk(l), best = follow(l, toGoal(l, l.end), l.start, l.end); l.par = must.length;
      if (best.length < 3 || !must.includes(best[best.length - 2])) return false;
      if (l.par < [2, 4, 5, 6][step] || l.par > [4, 6, 8, 8][step] || (step && l.par > l.spots.length - 4)) return false;
      if (!step) return true;
      // Neither "always nearest the shop" nor "always nearest the house" may do, by the numbers or by eye.
      let s = this.init(l); while (!settled(l, s)) s = this.act(l, s, worth(l, s).sort((a, b) => d[a] - d[b] || a - b)[0]);
      return s.used > l.par && !this.byEye(l) && !this.lucky(l, rng, 0.2);
    },
    init(l) {
      const f = l.facet, none = () => l.spots.map(() => null);
      if (f === 1) { const sign = none(); sign[l.start] = 0; return { sign, used: 0, last: null }; }
      if (f === 2) { const sign = none(); sign[l.start] = 0; return { ...paintSign(l, { sign, paint: l.spots.map(() => false), spoilt: l.spots.map(() => false), used: 0, last: null }, l.start), used: 0, last: null }; }
      if (f === 4) return { asked: l.spots.map((_, i) => i === l.start), used: 0, last: null };
      const seen = none(); seen[l.start] = 0; return { at: l.start, path: [], spent: 0, seen, used: 0, lap: 0 };
    },

    // An action is always the number of a place: drive there, pass the number on from it, paint it, or ask at it.
    act(l, s, i) {
      if (typeof i !== 'number' || !l.spots[i]) return s;
      if (l.facet === 1) return spread(l, s, i);
      if (l.facet === 2) return paintSign(l, s, i);
      if (l.facet === 4) return worth(l, s).includes(i) ? { ...s, asked: s.asked.map((x, j) => x || j === i), used: s.used + 1, last: i } : s;
      return drive(l, s, i);
    },
    status(l, s) {
      const f = l.facet;
      if (f === 1) {
        const over = !s.sign.includes(null), k = tooHigh(l, s), now = s.sign.filter((v, i) => v !== null && v > l.truth[i]).length;
        return { over, won: over, tips: k === 0 ? 3 : k === 1 ? 2 : 1, text: now ? `${now} too high` : `${s.sign.filter((v) => v !== null).length} of ${l.spots.length} numbered` };
      }
      if (f === 2) {
        const over = !s.paint.includes(false), extra = paintsNeeded(l, s) - l.par;
        return { over, won: over, tips: extra <= 0 ? 3 : extra === 1 ? 2 : 1, text: `${count(s.used, 'coat')} of paint, best is ${l.par}` };
      }
      if (f === 4) {
        const over = settled(l, s), extra = s.used + mustAsk(l).filter((i) => !s.asked[i]).length - l.par;
        return { over, won: over, tips: extra <= 0 ? 3 : extra <= 2 ? 2 : 1, text: `${count(s.used, 'stop')} asked, best is ${l.par}` };
      }
      if (l.ring) {
        const won = s.lap > 0, lost = !won && s.used >= l.par + FUEL, more = won || lost ? { k: 0 } : toLap(l, s, l.par + 3 - s.used), extra = more ? s.used + more.k - l.par : 9;
        return { over: won || lost, won, tips: lost ? 0 : extra <= 0 ? 3 : extra <= 3 ? 2 : 1, text: `${count(s.used, 'road')} driven, best is ${l.par}`, why: 'Out of fuel. Add up a whole ring before you drive it.' };
      }
      const over = s.at === l.end, total = s.spent + toGoal(l, l.end)[s.at];
      if (f === 3) { const less = l.par - (l.purse - total); return { over, won: over, tips: less <= 0 ? 3 : less <= 3 ? 2 : 1, text: `${l.purse - s.spent} coins, best is ${l.par}` }; }
      return { over, won: over, tips: total <= l.par ? 3 : total <= l.par * 1.2 ? 2 : 1, text: `${s.spent} min, best is ${l.par} min` };
    },
    solve(l, s = this.init(l)) {
      const f = l.facet, moves = [];
      if (this.status(l, s).tips !== 3) return null;
      if (l.ring) return toLap(l, s, l.par)?.moves ?? null;
      if (f === 0 || f === 3) return follow(l, toGoal(l, l.end), s.at, l.end);
      while (!this.status(l, s).over) { const i = f === 1 ? nearestFirst(l, s) : f === 2 ? lowestPencil(s) : askNext(l, s); moves.push(i); s = this.act(l, s, i); }
      return moves;
    },
    // The obvious way: fewest roads, keep going from the newest number, paint in the order they came, grab the best road here, head straight for the house.
    naive(l) {
      const f = l.facet, moves = []; let s = this.init(l);
      if (f === 0) { const d = toGoal(l, l.end, (r) => 1000 + far(l.spots[r.a], l.spots[r.b])); return follow(l, d, l.start, l.end, (w) => 1000 + far(l.spots[l.roads[w.i].a], l.spots[l.roads[w.i].b])); }
      if (l.ring) { // chase the road that pays most, then find the way back to it
        const top = l.roads.reduce((x, r) => (r.min < x.min ? r : x)), d = hops(l, top.a);
        while (!this.status(l, s).over) { const to = s.at === top.a ? top.b : ways(l, s.at).sort((a, b) => d[a.to] - d[b.to])[0].to; moves.push(to); s = drive(l, s, to); }
        return moves;
      }
      if (f === 3) { const d = hops(l, l.end); while (s.at !== l.end) { const free = ways(l, s.at).filter((w) => s.seen[w.to] === null), to = free.length ? free.sort((a, b) => a.min - b.min)[0].to : ways(l, s.at).sort((a, b) => d[a.to] - d[b.to])[0].to; moves.push(to); s = drive(l, s, to); if (moves.length > 20) break; } return moves; }
      const line = [l.start];
      while (!this.status(l, s).over) {
        let i;
        if (f === 1) { while (spread(l, s, line[line.length - 1]) === s) line.pop(); i = line[line.length - 1]; }
        if (f === 2) { s.sign.forEach((v, j) => { if (v !== null && !s.paint[j] && !line.includes(j)) line.push(j); }); i = line.find((j) => s.sign[j] !== null && !s.paint[j]); line.splice(line.indexOf(i), 1); }
        if (f === 4) i = worth(l, s).sort((a, b) => l.air[a] - l.air[b])[0];
        const t = this.act(l, s, i); if (f === 1) t.sign.forEach((v, j) => { if (v !== null && s.sign[j] === null) line.push(j); });
        moves.push(i); s = t;
      }
      return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, drives = f === 0 || f === 3, { spots } = l;
      const roads = K.g(), pills = K.g(), town = K.g(), top = K.g(); stage.append(roads, pills, town, top); pills.style.pointerEvents = 'none'; top.style.pointerEvents = 'none';
      const RINGS = ['butter', 'peach', 'sage', 'sky', 'lilac'];

      const lanes = l.roads.map((r) => {
        const a = spots[r.a], b = spots[r.b], n = K.g(), base = K.line(a.x, a.y, b.x, b.y, 'paper-d', 15), mid = K.line(a.x, a.y, b.x, b.y, 'paper', 2.4, { 'stroke-dasharray': '7 8' });
        n.append(base);
        if (l.oneWay) { // arrow heads along the road
          const len = far(a, b), dir = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
          for (let at = 34; at < len - 30; at += 15) if (Math.abs(at - len * r.t) > 21) n.append(K.path('M-3.500-4.500 2 0-3.500 4.500', 'none', { stroke: 'on', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.6, transform: `translate(${a.x + (b.x - a.x) * at / len} ${a.y + (b.y - a.y) * at / len}) rotate(${dir})` }));
        } else n.append(mid);
        roads.append(n);
        const pill = K.g(a.x + (b.x - a.x) * r.t, a.y + (b.y - a.y) * r.t);
        if (f !== 1) {
          const pays = r.min < 0, str = l.oneWay ? (pays ? `+${-r.min}` : `−${r.min}`) : r.min;
          pill.append(K.rect(-16, -12.500, 32, 25, pays ? 'butter' : 'paper', 12.500, { stroke: pays ? 'butter-d' : 'line', 'stroke-width': 1.8 }), K.text(0, 0, str, { size: 16, weight: 700, fill: 'on' }));
          pills.append(pill);
        }
        return { n, pill, paint: (fill) => { base.setAttribute('stroke', K.c(fill)); }, hide: (yes) => { const o = yes ? 0 : 1; n.style.opacity = o; pill.style.opacity = o; } };
      });
      const between = (a, b) => l.roads.findIndex((r) => (r.a === a && r.b === b) || (r.b === a && r.a === b));

      // The van carries the running total on its side.
      const van = K.g(spots[l.start].x, spots[l.start].y);
      const drawVan = (label, left = false) => {
        K.clear(van); const m = left ? -1 : 1, cab = K.el('g', { transform: `scale(${m} 1)` });
        cab.append(K.rect(-29, 9, 58, 7, 'on', 3.500, { opacity: 0.16 }), K.path('M9-11H20L28 0V11H9Z', 'sky-d'), K.path('M12-8H18.500L24.500 0H12Z', 'paper'), K.rect(-28, -19, 39, 30, 'paper', 4), K.path('M5-19H7a4 4 0 0 1 4 4V7a4 4 0 0 1-4 4H5Z', 'paper-d'), K.rect(-28, 5, 39, 6, 'peach', 2),
          K.circle(-16, 12, 6.500, 'on'), K.circle(16, 12, 6.500, 'on'), K.circle(-16, 12, 2.400, 'paper'), K.circle(16, 12, 2.400, 'paper'));
        van.append(cab); if (label !== null) van.append(K.text(-10 * m, -6.500, label, { size: 17, weight: 700, fill: 'on' }));
      };
      if (drives) top.append(van);

      const homes = spots.map((p, i) => { const n = K.g(p.x, p.y); town.append(n); return K.tap(n, () => act(i), i === l.start ? 'Shop' : i === l.end && f !== 1 && f !== 2 ? 'House' : `Stop ${i + 1}`); });
      const pad = (n, art) => n.append(K.circle(0, 3, 19, 'sage-d'), K.circle(0, 0, 19, 'sage'), K.art(art, 0, -28, 50), ...(art === 'house' ? [K.art('flag', 18, -46, 24)] : []));
      const disc = (n, i, faint) => { n.append(K.circle(0, 3, 22, 'paper-d'), K.circle(0, 0, 22, 'paper'), K.art(l.look[i], 0, 0, 30)); n.style.opacity = faint ? 0.42 : 1; };
      const ring = (n, r = 27) => n.append(K.circle(0, 0, r, 'none', { stroke: 'butter-d', 'stroke-width': 4.500 }));
      const board = (n, str, fill, more = {}, size = 21) => n.append(K.rect(-3, 14, 6, 15, 'paper-d', 2), K.rect(-23, -16, 46, 34, `${fill}-d`, 9), K.rect(-23, -19, 46, 34, fill, 9, more), K.text(0, -2, str, { size, weight: 700, fill: 'on' }));

      // The places driven so far, or only the last lap once one has paid.
      const lap = (s) => { const all = [l.start, ...s.path]; return s.lap ? all.slice(all.lastIndexOf(s.at, all.length - 2)) : all; };
      const paint = (s) => {
        const next = drives && !job.status(l, s).over ? ways(l, s.at).map((w) => w.to) : [], d = f === 4 ? known(l, s) : null, askable = f === 4 ? worth(l, s, d) : [];
        lanes.forEach((o, i) => {
          const r = l.roads[i];
          if (drives) { const all = lap(s), used = all.some((p, k) => k && between(all[k - 1], p) === i); o.paint(used ? 'butter' : 'paper-d'); }
          if (f === 1) o.paint(s.sign[r.a] !== null && s.sign[r.b] !== null && Math.abs(s.sign[r.a] - s.sign[r.b]) === 1 ? 'butter' : 'paper-d');
          if (f === 2) o.paint((s.paint[r.a] && s.sign[r.a] + r.min === s.sign[r.b]) || (s.paint[r.b] && s.sign[r.b] + r.min === s.sign[r.a]) ? 'butter' : 'paper-d');
          if (f === 4) o.hide(!s.asked[r.a] && !s.asked[r.b]);
        });
        homes.forEach((n, i) => {
          K.clear(n); n.style.opacity = 1; n.style.rotate = ''; n.append(K.circle(0, 0, 26, 'transparent'));
          if (drives) {
            if (next.includes(i)) ring(n, l.ring && s.seen[i] !== null ? 31 : 27);
            if (i === l.end && !l.ring) pad(n, 'house'); else if (i === l.start) pad(n, 'shop'); else if (!l.ring || s.seen[i] === null) disc(n, i);
            if (l.ring && s.seen[i] !== null && s.at !== i) board(n, l.purse - s.seen[i], 'sky');
          }
          if (f === 1) {
            if (s.sign[i] === null) return disc(n, i);
            const bad = s.sign[i] > l.truth[i], live = spread(l, s, i) !== s;
            if (live) ring(n, 31);
            board(n, s.sign[i], bad ? 'rose' : RINGS[s.sign[i] % 5]); if (bad) n.style.rotate = '-9deg';
            if (i === l.start) n.append(K.art('shop', 0, -32, 42));
          }
          if (f === 2) {
            if (s.sign[i] === null) return disc(n, i);
            if (s.paint[i]) board(n, s.sign[i], 'sage'); else { ring(n, 31); n.append(K.rect(-23, -18, 46, 34, s.spoilt[i] ? 'rose' : 'paper', 9, { stroke: 'line', 'stroke-width': 2.2, 'stroke-dasharray': '4 4' }), K.text(0, -1, s.sign[i], { size: 21, weight: 500, fill: 'on' })); if (s.spoilt[i]) n.style.rotate = '-8deg'; }
            if (i === l.start) n.append(K.art('shop', 0, -32, 42));
          }
          if (f === 4) {
            if (i === l.start) return pad(n, 'shop');
            if (i === l.end) { pad(n, 'house'); if (d[i] < Infinity) board(n, d[i], 'peach'); return undefined; }
            if (d[i] === Infinity) return disc(n, i, true);
            if (s.asked[i]) return board(n, d[i], 'sage');
            // Two halves: minutes driven to get here, and minutes left as the bird flies.
            n.append(K.rect(-31, -18, 62, 38, 'butter-d', 12), K.rect(-28, -16, 56, 32, 'paper', 9), K.path('M0-16H-19a9 9 0 0 0-9 9V7a9 9 0 0 0 9 9H0Z', 'peach'), K.text(-14, 0, d[i], { size: 18, weight: 700, fill: 'on' }), K.text(14, 0, l.air[i], { size: 18, weight: 500, fill: 'on' }));
          }
          return undefined;
        });
        if (drives) { const last = s.path.length > 1 ? s.path[s.path.length - 2] : l.start; van.at(spots[s.at].x, spots[s.at].y - 2); drawVan(f === 3 ? l.purse - s.spent : s.spent, s.path.length > 0 && spots[s.at].x < spots[last].x); }
      };

      if (f === 4) { // what the two halves mean
        const key = K.g(180, 428); stage.append(key);
        key.append(K.rect(-166, -21, 332, 42, 'well', 21), K.rect(-152, -13, 30, 26, 'peach', 8), K.text(-114, 0, 'min driven', { size: 15, fill: 'ink', anchor: 'start' }), K.rect(-24, -13, 30, 26, 'paper', 8, { stroke: 'line', 'stroke-width': 1.5 }), K.text(14, 0, 'min left as a bird flies', { size: 15, fill: 'ink', anchor: 'start' }));
      }
      // Shows the finished map at work: the van runs one trip along the best roads.
      const showTrip = async (path, times) => {
        top.append(van); drawVan(0); van.at(spots[l.start].x, spots[l.start].y); K.sfx('whoosh');
        let from = l.start;
        for (const to of path) { drawVan(times[to], spots[to].x < spots[from].x); lanes[between(from, to)].paint('peach'); await van.move(spots[to].x, spots[to].y, Math.min(300, 1300 / path.length)); from = to; }
        homes[from].querySelectorAll('text').forEach((n) => n.remove()); // the van shows this number now
      };
      // Drives to the stop whose number is furthest out, or else to the last one, and counts the real trip.
      const proveIt = async (s) => {
        const off = s.sign.map((v, i) => v - l.truth[i]), worst = Math.max(...off), i = worst > 0 ? off.indexOf(worst) : s.sign.indexOf(Math.max(...s.sign));
        const trip = tripTo(i, s); await showTrip(trip, l.truth);
        if (worst > 0) { paint(s); trip.forEach((to, k) => lanes[between(k ? trip[k - 1] : l.start, to)].paint('peach')); van.at(spots[i].x, spots[i].y + (spots[i].y > 390 ? -37 : 37)); top.append(van); K.sfx('no'); await homes[i].shake(320); }
      };
      const tripTo = (goal, s) => follow({ ...l, roads: f === 4 ? l.roads.filter((r) => s.asked[r.a] || s.asked[r.b]) : l.roads }, toGoal(l, goal), l.start, goal);

      return {
        async draw(s, prev, i) {
          if (!prev) return paint(s);
          const p = spots[i];
          if (drives) {
            const from = spots[prev.at], lane = between(prev.at, i), left = p.x < from.x, show = (x) => (f === 3 ? l.purse - x : x), price = s.spent - prev.spent;
            K.sfx(price < 0 ? 'coin' : 'whoosh'); lanes[lane].paint('butter'); homes.forEach((n) => n.querySelectorAll('circle[stroke-width="4.5"]').forEach((c) => c.remove()));
            const ms = Math.min(560, 240 + Math.abs(price) * 24), steps = 4, trip = van.move(p.x, p.y - 2, ms);
            for (let k = 1; k <= steps; k++) { drawVan(show(prev.spent + Math.round(price * k / steps)), left); await K.wait(ms / steps); }
            await trip; paint(s);
            if (s.lap) { K.sfx('coin'); K.float(top, p.x, p.y - 34, `+${s.lap}`); await van.pop(300); } else if (l.ring && prev.seen[i] !== null) { K.sfx('no'); await van.shake(260); }
            if (!l.ring && i === l.end) { K.sfx('place'); await homes[i].pop(240); }
            return undefined;
          }
          if (f === 1) { // the number runs down every road that has no number at its end yet
            const fresh = s.sign.map((_, j) => j).filter((j) => s.sign[j] !== null && prev.sign[j] === null); K.sfx('whoosh');
            await Promise.all(fresh.map(async (j) => { const a = K.g(p.x, p.y, K.circle(0, 0, 13, 'paper', { stroke: 'line', 'stroke-width': 1.5 }), K.text(0, 0, s.sign[j], { size: 16, weight: 700, fill: 'on' })); top.append(a); await a.move(spots[j].x, spots[j].y, 340); a.remove(); }));
            paint(s); const bad = fresh.filter((j) => s.sign[j] > l.truth[j]); K.sfx(bad.length ? 'no' : 'place');
            await Promise.all(fresh.map((j) => (bad.includes(j) ? homes[j].shake(300) : homes[j].pop(220))));
            if (this.done(s)) await proveIt(s);
            return undefined;
          }
          if (f === 2) {
            const news = s.sign.map((_, j) => j).filter((j) => s.sign[j] !== prev.sign[j]), hurt = news.filter((j) => prev.paint[j]); K.sfx('place');
            const now = { ...prev, paint: s.paint.map((x, j) => (j === i ? true : prev.paint[j])) }; paint(now); homes[i].pop(200);
            if (news.length) { await Promise.all(news.map(async (j) => { const a = K.g(p.x, p.y, K.circle(0, 0, 7, 'butter-d')); top.append(a); await a.move(spots[j].x, spots[j].y, 300); a.remove(); })); }
            paint(s); if (hurt.length) K.sfx('no');
            await Promise.all(news.map((j) => (hurt.includes(j) ? homes[j].shake(320) : homes[j].pop(180))));
            if (this.done(s)) await proveIt(s);
            return undefined;
          }
          K.sfx('place'); paint(s); await homes[i].pop(240);
          if (this.done(s)) { K.sfx('good'); await showTrip(tripTo(l.end, s), known(l, s)); }
          return undefined;
        },
        done: (s) => job.status(l, s).over,
        where: (s, i) => [{ tap: [spots[i].x, spots[i].y] }],
      };
    },
  };
  ODD.job(job);
}
})();
(() => {
// Power Lines: light every house with as little cable as you can.
{
  const { ODD } = globalThis;
  // Group leader of every place, given the cables that are up. `without` leaves one place out.
  const groups = (n, links, without = -1) => {
    const g = Array.from({ length: n }, (_, i) => i), f = (i) => (g[i] === i ? i : (g[i] = f(g[i])));
    for (const k of links) if (k.a !== without && k.b !== without) g[f(k.a)] = f(k.b);
    return g.map((_, i) => f(i));
  };
  const allLit = (l, links) => { const g = groups(l.spots.length, links), on = new Set(l.stations.map((s) => g[s])); return g.every((x) => on.has(x)); };
  const safe = (l, links) => allLit(l, links) && links.every((x) => allLit(l, links.filter((y) => y !== x)));
  const pick = (l, on) => on.map((i) => l.links[i]);
  const cost = (l, on) => on.reduce((sum, i) => sum + (l.old.includes(i) ? 0 : l.links[i].cost), 0);
  const bridgeStations = (l) => l.stations.slice(1).map((s) => ({ a: l.stations[0], b: s }));
  const weak = (l) => l.spots.map((_, i) => i).filter((i) => { if (l.stations.includes(i)) return false; const g = groups(l.spots.length, l.links, i), root = g[l.stations[0]]; return g.some((x, j) => j !== i && x !== root); });

  // Cheapest first, skipping any cable that joins houses already joined.
  const cheapest = (l) => {
    const on = l.old.slice();
    for (const i of l.links.map((_, j) => j).sort((a, b) => l.links[a].cost - l.links[b].cost)) {
      const g = groups(l.spots.length, [...pick(l, on), ...bridgeStations(l)]);
      if (!on.includes(i) && g[l.links[i].a] !== g[l.links[i].b]) on.push(i);
    }
    return on;
  };
  // Small enough to try every set of cables.
  const cheapestSafe = (l) => {
    let best = null, bestCost = Infinity; const m = l.links.length;
    for (let mask = 0; mask < 1 << m; mask++) {
      const on = []; let c = 0; for (let i = 0; i < m; i++) if (mask >> i & 1) { c += l.links[i].cost; on.push(i); }
      if (on.length >= l.spots.length && c < bestCost && safe(l, pick(l, on))) { best = on; bestCost = c; }
    }
    return best;
  };
  const SIZES = [[5, 7, 8, 9], [6, 8, 9, 9], [4, 5, 6, 6], [6, 8, 9, 9], [6, 8, 9, 9]];

  ODD.job({
    id: 'cable',
    facets: [
      { nudge: 'Shortest cable first. Skip any that closes a ring.', aha: (l) => `${l.spots.length} places, ${l.spots.length - 1} cables. A ring always has one cable too many.`,
        term: 'Minimum spanning tree', idea: 'To join everything for the least total cost, keep taking the cheapest link that connects two separate groups, and never close a loop.',
        formula: 'n places need n − 1 links', use: 'Laying out networks, wiring offices, and grouping similar items by joining the closest pairs first.',
        breaks: 'It keeps the total small but not each trip. If one user is far from everyone, check their own path as well.' },
      { nudge: 'Old cables are free. Which houses are still apart?', aha: 'You only paid to join groups that were still apart.',
        term: 'Union-find', idea: 'Keep one leader for each connected group. Two things are joined exactly when they share a leader, so a wasted link is spotted at once.',
        formula: 'each check ≈ constant time', use: 'Merging duplicate customer records, tracking friend groups, and finding which machines can reach each other.',
        breaks: 'It can only join, never split. When links are removed you have to rebuild the groups.' },
      { nudge: 'Every house needs two ways round.', aha: 'One extra cable closed the ring, and now no single cut leaves anyone dark.',
        term: 'Redundant links', idea: 'A tree is cheapest, but every link in it is a single point of failure. Closing it into a ring gives each place a second route.',
        formula: 'survives one cut: every link lies on a ring', use: 'Data centre networks, power grids and office internet lines are built with a second route on purpose.',
        breaks: 'Two routes that share one trench fail together. Check that the spare path is really separate.' },
      { nudge: 'Each house only needs one station, not all of them.', aha: (l) => `${l.stations.length} stations let you leave out the longest runs.`,
        term: 'Clustering by cheapest links', idea: 'Grow groups outward from several centres and stop before the longest links. What is left is a set of natural clusters.',
        formula: 'k centres need n − k links', use: 'Placing regional servers, grouping customers by area, and splitting a big network into zones.',
        breaks: 'One stray point between two groups can glue them together. Look at the longest link you kept.' },
      { nudge: 'Cover one house with your thumb. Does anyone go dark?', aha: 'Those houses hold the town together. Lose one and others go dark.',
        term: 'Single points of failure', idea: 'A place is critical when removing it splits the rest. In a network those are called articulation points.',
        formula: 'critical = removal leaves more than one group', use: 'Reviewing an architecture: which one service, person or cable takes others down with it?',
        breaks: 'The usual surprise is something shared and boring, such as one login service or one DNS entry. List what everything depends on.' },
    ],
    goal: (l) => ['Light every house with the least cable.', 'Some cables are already up. Finish the job cheaply.', 'Keep every house lit even if any one cable snaps.',
      `Light every house from ${l.stations.length === 2 ? 'either' : 'any'} station, with the least cable.`, `Tap the ${l.weak?.length === 1 ? 'house' : `${l.weak?.length} houses`} that would leave others dark.`][l.facet],

    make(rng, f, step) {
      const n = SIZES[f][step];
      for (;;) {
        const plan = ODD.plan(rng, { n, links: f === 4 ? n + 1 : n + 3, y: 44, h: 322 }), noise = plan.links.map(() => rng.int(0, 150));
        // Price follows length a little, so the picture is a hint but not the answer. No two prices are the same.
        const byLen = plan.links.map((_, i) => i).sort((a, b) => plan.links[a].len + noise[a] - plan.links[b].len - noise[b]);
        const l = { spots: plan.spots, links: plan.links.map((k, i) => ({ a: k.a, b: k.b, cost: byLen.indexOf(i) * 2 + 3 })), stations: rng.sample([...Array(n).keys()], f === 3 ? 2 + (step > 1) : 1), old: [], facet: f };
        if (f === 1) for (const i of rng.shuffle(l.links.map((_, j) => j))) { const g = groups(n, pick(l, l.old)); if (l.old.length < Math.floor(n / 3) && g[l.links[i].a] !== g[l.links[i].b]) l.old.push(i); }
        if (f === 4) { l.weak = weak(l); if (l.weak.length < 1 + (step > 1) || l.weak.length > 3) continue; } else {
          const best = f === 2 ? cheapestSafe(l) : cheapest(l); if (!best) continue;
          l.best = best.filter((i) => !l.old.includes(i)); l.par = cost(l, best);
        }
        // From the second step on, the obvious way must score worse.
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.won && status.tips === 3) continue; }
        return l;
      }
    },
    init: (l) => ({ on: l.old.slice(), marks: [], done: false }),

    // An action is a cable number, { house } on the last kind of job, or 'on' for the big button.
    act(l, s, a) {
      if (s.done) return s;
      if (a === 'on') return (l.facet === 4 ? s.marks.length : allLit(l, pick(l, s.on))) ? { ...s, done: true } : s;
      if (l.facet === 4) {
        if (a?.house === undefined || l.stations.includes(a.house)) return s;
        return { ...s, marks: s.marks.includes(a.house) ? s.marks.filter((x) => x !== a.house) : [...s.marks, a.house] };
      }
      if (typeof a !== 'number' || l.old.includes(a) || !l.links[a]) return s;
      return { ...s, on: s.on.includes(a) ? s.on.filter((x) => x !== a) : [...s.on, a] };
    },
    status(l, s) {
      if (l.facet === 4) {
        const right = s.marks.filter((m) => l.weak.includes(m)).length, wrong = s.marks.length - right, won = s.done && right === l.weak.length;
        return { over: s.done, won, tips: s.done ? (won ? Math.max(1, 3 - wrong) : 0) : null, text: `${s.marks.length} marked`, why: 'Someone else holds the town together. Look again.' };
      }
      const spent = cost(l, s.on), over = spent / l.par, won = s.done && (l.facet !== 2 || safe(l, pick(l, s.on)));
      return { over: s.done, won, tips: s.done && !won ? 0 : over <= 1 ? 3 : over <= 1.15 ? 2 : 1, text: `${spent} m, best is ${l.par} m`, why: 'One snapped cable left someone in the dark.' };
    },
    solve(l, s = this.init(l)) {
      if (l.facet === 4) return [...s.marks.filter((m) => !l.weak.includes(m)), ...l.weak.filter((m) => !s.marks.includes(m))].map((house) => ({ house })).concat('on');
      return [...s.on.filter((i) => !l.best.includes(i) && !l.old.includes(i)), ...l.best.filter((i) => !s.on.includes(i)), 'on'];
    },
    // The obvious way: carry on from the last house to its nearest dark neighbour. For the last kind, pick the busiest houses.
    naive(l) {
      const n = l.spots.length, all = l.spots.map((_, i) => i);
      if (l.facet === 4) { const busy = all.map((i) => l.links.filter((k) => k.a === i || k.b === i).length); return all.filter((i) => !l.stations.includes(i)).sort((a, b) => busy[b] - busy[a]).slice(0, l.weak.length).map((house) => ({ house })).concat('on'); }
      const on = l.old.slice(); let at = l.stations[0];
      if (l.facet === 2) return cheapest(l).concat('on');
      while (!allLit(l, pick(l, on))) {
        const g = groups(n, [...pick(l, on), ...bridgeStations(l)]), free = l.links.map((k, i) => ({ ...k, i })).filter((k) => g[k.a] !== g[k.b]);
        const here = free.filter((k) => k.a === at || k.b === at), lit = free.filter((k) => g[k.a] === g[l.stations[0]] || g[k.b] === g[l.stations[0]]);
        const go = here.length ? here.sort((p, q) => p.cost - q.cost)[0] : (lit.length ? lit : free)[0];
        on.push(go.i); at = go.a === at ? go.b : go.a;
      }
      return [...on.filter((i) => !l.old.includes(i)), 'on'];
    },

    view(K, stage, l, act) {
      const wires = K.g(), town = K.g(), mark = l.facet === 4; stage.append(wires, town);
      const ropes = l.links.map((k, i) => {
        const a = l.spots[k.a], b = l.spots[k.b], old = l.old.includes(i), n = K.link(a.x, a.y, b.x, b.y, { label: mark || old ? undefined : k.cost });
        if (!mark && !old) K.tap(n, () => act(i), `Cable of ${k.cost} metres`);
        wires.append(n); return n;
      });
      const homes = l.spots.map((p, i) => {
        const n = K.g(p.x, p.y); town.append(n); n.style.pointerEvents = mark ? '' : 'none';
        if (mark && !l.stations.includes(i)) K.tap(n, () => act({ house: i }), `House ${i + 1}`);
        return n;
      });
      const go = K.btn({ x: 180, y: 424, w: 160, label: mark ? 'Those ones' : 'Switch on', on: () => act('on') });
      stage.append(go);
      const house = (n, i, lit, marked) => {
        K.clear(n); n.append(K.circle(0, 0, 27, 'transparent'));
        if (l.stations.includes(i)) { n.append(K.circle(0, 3, 23, 'butter-d'), K.circle(0, 0, 23, 'butter'), K.path('M3-14-8 3H0L-3 14 8-3H0Z', 'on')); return; }
        n.append(K.art('house', 0, -2, 46), K.rect(-10, 5, 8, 8, lit ? '#ffd65c' : 'lilac-d', 1.5));
        if (marked) n.append(K.circle(0, 0, 27, 'none', { stroke: 'ink', 'stroke-width': 4 }));
      };
      const paint = (s, power = false, cut = null) => {
        const live = pick(l, s.on.filter((i) => i !== cut)), g = groups(l.spots.length, live), hot = new Set(l.stations.map((x) => g[x]));
        ropes.forEach((n, i) => { const on = s.on.includes(i) && i !== cut; if (mark) n.set({ w: 6 }); else n.set({ stroke: on ? (power && hot.has(g[l.links[i].a]) ? 'butter-d' : 'ink') : 'line', w: on ? 7 : 4, dash: on ? '' : '3 9' }); });
        homes.forEach((n, i) => house(n, i, mark || hot.has(g[i]), s.marks.includes(i)));
        go.set({ dim: mark ? !s.marks.length : !allLit(l, pick(l, s.on)) });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a !== 'on') { K.sfx(s.on.length < prev.on.length || s.marks.length < prev.marks.length ? 'soft' : 'place'); paint(s); if (a.house !== undefined) homes[a.house].pop(160); return undefined; }
          paint(s, true); K.sfx('coin'); homes.forEach((n) => n.pop()); await K.wait(420);
          if (l.facet === 2) { // a storm snaps one cable, the one that hurts most if there is one
            const bad = s.on.find((i) => !allLit(l, pick(l, s.on.filter((x) => x !== i))));
            K.sfx('no'); paint(s, true, bad ?? s.on[0]); await K.wait(900); if (bad === undefined) paint(s, true);
          }
          if (mark) for (const m of s.marks) { homes[m].fade(0.15); K.sfx('soft'); await K.wait(260); homes[m].fade(1); }
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'on' ? [180, 424] : a.house !== undefined ? [l.spots[a.house].x, l.spots[a.house].y] : ropes[a].mid }],
      };
    },
  });
}
})();
(() => {
// Burst Pipe: water runs from the tower to the town. A pipe is drawn as wide as its limit, so the picture is the sum.
{
  const { ODD } = globalThis;
  // Columns, rows, cross pipes and bridges for each idea and step. The hose levels use the number of taps.
  const SIZES = [[[2, 1, 1], [2, 2, 0, 1], [3, 2, 0, 1], [3, 2, 1, 1]], [[2, 1, 1], [2, 2, 2], [3, 2, 3], [3, 2, 4]], [[2, 1, 1], [2, 2, 2], [3, 2, 2], [3, 2, 3]], [3, 4, 5, 6], [[2, 2, 1], [3, 2, 3], [3, 3, 4], [3, 3, 6]]];
  const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const sum = (a) => a.reduce((x, y) => x + y, 0);

  // A tidy network: the tower on top, the town below. Pipes only cross where one goes over the other on a bridge.
  // On a flat map without a bridge, filling up from the left side is always best, and that takes no thought.
  const network = (rng, cols, rows, cross, bridge = 0) => {
    const xs = cols === 2 ? [82, 278] : [52, 180, 308], ys = [[204], [144, 254], [136, 205, 274]][rows - 1], spots = [{ x: 180, y: 66 }], at = (r, c) => 1 + r * cols + c, pipes = [], extra = [], twin = [], cell = bridge ? rng.int(1, cols - 1) : 0;
    ys.forEach((y) => xs.forEach((x) => spots.push({ x, y }))); spots.push({ x: 180, y: 344 });
    const town = spots.length - 1;
    for (let c = 0; c < cols; c++) { pipes.push([0, at(0, c)]); for (let r = 1; r < rows; r++) pipes.push([at(r - 1, c), at(r, c)]); pipes.push([at(rows - 1, c), town]); }
    for (let r = 0; r < rows; r++) for (let c = 1; c < cols; c++) { const down = [at(r - 1, c - 1), at(r, c)], up = [at(r - 1, c), at(r, c - 1)]; extra.push([at(r, c - 1), at(r, c)]); if (r && c === cell) twin.push(...rng.shuffle([down, up])); else if (r) extra.push(rng.chance(0.5) ? down : up); }
    // The two pipes that cross carry their number near the top end, clear of the bridge.
    return { spots, town, pipes: [...pipes, ...rng.sample(extra, cross), ...twin].map(([a, b], i, list) => ({ a, b, cap: rng.int(1, 9), ...(i < list.length - twin.length ? {} : { t: 0.27, over: i === list.length - 1 }) })) };
  };
  const joints = new WeakMap(); // the pipes at every place, worked out once for each map
  const nextTo = (l, u) => {
    if (!joints.has(l.pipes)) joints.set(l.pipes, l.spots.map((_, v) => l.pipes.flatMap((p, i) => (p.a === v ? [{ to: p.b, i, way: 1 }] : p.b === v ? [{ to: p.a, i, way: -1 }] : []))));
    return joints.get(l.pipes)[u];
  };
  // Room for more water from one end to the other. Flow is counted from a to b, so it is negative the other way.
  const room = (l, flow, i, way) => { const f = flow[i] * way; return f >= 0 ? l.pipes[i].cap - f : l.back ? l.pipes[i].cap - f : 0; };
  // The most extra water that could still go down, whatever routes are used.
  const spare = (l, flow) => {
    const n = l.spots.length, R = Array.from({ length: n }, () => Array(n).fill(0)); let extra = 0;
    l.pipes.forEach((p, i) => { R[p.a][p.b] = room(l, flow, i, 1); R[p.b][p.a] = room(l, flow, i, -1); });
    for (;;) {
      const from = Array(n).fill(-1), line = [0]; from[0] = 0;
      for (const u of line) for (let v = 0; v < n; v++) if (from[v] < 0 && R[u][v] > 0) { from[v] = u; line.push(v); }
      if (from[l.town] < 0) return extra;
      let least = Infinity; for (let v = l.town; v; v = from[v]) least = Math.min(least, R[from[v]][v]);
      for (let v = l.town; v; v = from[v]) { R[from[v]][v] -= least; R[v][from[v]] += least; } extra += least;
    }
  };
  // Every route with room, as places after the tower, widest first and then shortest.
  const routes = (l, flow) => {
    const out = [], go = (u, path, size) => { if (u === l.town) { out.push({ path, size }); return; } for (const w of nextTo(l, u)) { const r = room(l, flow, w.i, w.way); if (r > 0 && w.to && !path.includes(w.to)) go(w.to, [...path, w.to], Math.min(size, r)); } };
    go(0, [], Infinity);
    return out.sort((a, b) => b.size - a.size || a.path.length - b.path.length);
  };
  const push = (l, flow, path, size) => { const next = flow.slice(); let u = 0; for (const v of path) { const w = nextTo(l, u).find((x) => x.to === v); next[w.i] += size * w.way; u = v; } return next; };
  // Routes that bring the total to `goal`, or null when some earlier route has spoilt it.
  const reach = (l, flow, got, goal, dead = new Set()) => {
    if (got >= goal) return [];
    const key = flow.join(); if (dead.has(key) || got + spare(l, flow) < goal) return null;
    for (const r of routes(l, flow)) { const rest = reach(l, push(l, flow, r.path, r.size), got + r.size, goal, dead); if (rest) return [r, ...rest]; }
    dead.add(key); return null;
  };
  // Fewest pushes that bring in the missing litres when water may also be sent back.
  const fewest = (l, flow, missing, limit = 4) => {
    const go = (now, need, k) => {
      if (need <= 0) return [];
      const all = routes(l, now); if (!all.length || all[0].size * k < need) return null;
      for (const r of all) { if (r.size * k < need) break; const rest = go(push(l, now, r.path, r.size), need - r.size, k - 1); if (rest) return [r, ...rest]; }
      return null;
    };
    for (let k = 1; k <= limit; k++) { const found = go(flow, missing, k); if (found) return found; }
    return null;
  };

  // ---- shutting valves ----
  const wetPlaces = (l, shut) => { const wet = new Set([0]); for (const u of wet) for (const w of nextTo(l, u)) if (!shut.includes(w.i)) wet.add(w.to); return wet; };
  const turns = (l, shut) => sum(shut.map((i) => l.pipes[i].cap));
  const cuts = (l) => { // every way to split the places into a wet side and a dry side
    const mid = l.town - 1, out = [];
    for (let mask = 0; mask < 1 << mid; mask++) { const wet = (i) => i === 0 || (i !== l.town && mask >> (i - 1) & 1), shut = l.pipes.map((_, i) => i).filter((i) => !!wet(l.pipes[i].a) !== !!wet(l.pipes[i].b)); out.push({ shut, cost: turns(l, shut) }); }
    return out.sort((a, b) => a.cost - b.cost);
  };

  // ---- hoses: who could feed whom ----
  const fullPlans = (l) => { const out = [], go = (i, used) => { if (i === l.can.length) { out.push(used); return; } for (const h of l.can[i]) if (!used.includes(h)) go(i + 1, [...used, h]); }; go(0, []); return out; };
  const bestPlan = (l, pair) => fullPlans(l).map((plan) => ({ plan, moves: plan.filter((h, i) => pair[i] !== h).length })).sort((a, b) => a.moves - b.moves)[0];
  // The moves of a plan, in an order that never disturbs a hose twice.
  const inOrder = (l, pair, plan) => { let now = pair.slice(); const moves = []; for (;;) { const left = plan.map((_, i) => i).filter((i) => now[i] !== plan[i]); if (!left.length) return moves; const i = left.find((x) => now[x] < 0) ?? left[0]; moves.push({ tap: i, house: plan[i] }); now = now.map((h, j) => (j === i ? plan[i] : h === plan[i] ? -1 : h)); } };

  // ---- the biggest drop ----
  const widest = (l) => { const w = l.spots.map(() => 0); w[l.town] = 99; for (let k = 0; k < l.spots.length; k++) for (const p of l.pipes) { w[p.a] = Math.max(w[p.a], Math.min(p.cap, w[p.b])); w[p.b] = Math.max(w[p.b], Math.min(p.cap, w[p.a])); } return w; };

  const job = {
    id: 'pipes',
    facets: [
      { nudge: 'Does this route fill a pipe that another route needs?',
        aha: (l, s) => (s.got < l.par ? `${count(s.got, 'litre')}. One route got in the way of the others, ${l.par} would have fitted.` : `${l.par} litres. No route took room that another one needed.`),
        term: 'Maximum flow', idea: 'Every link has a limit, and what flows into a junction flows out again. Keep sending along routes that have room. The total is set by the whole network, not by its widest link.',
        formula: 'max flow = min cut', use: 'Traffic through road and network links, airline seats between two cities, and how much a delivery pipeline can really move.',
        breaks: 'More capacity in the wrong place changes nothing. See which links are full at the peak: only the full ones across the narrowest split matter.' },
      { nudge: 'Thin pipes are quick to shut. Do they fence the town in?',
        aha: (l, s) => (turns(l, s.shut) > l.par ? `Dry after ${turns(l, s.shut)} turns. A thinner set of pipes takes only ${l.par}.` : `${l.par} turns. That is also the most water these pipes could ever carry to town.`),
        term: 'Minimum cut', idea: 'The cheapest set of links whose removal separates start from end. It costs exactly as much as the largest flow between them, so each one proves that the other is right.',
        formula: 'min cut capacity = max flow', use: 'Finding the real bottleneck between two data centres, separating a subject from its background in a photo, and judging how easily a network splits.',
        breaks: 'If things stay slow after an upgrade, you widened a link that is not on the cut. List the saturated links: together they separate source from sink.' },
      { nudge: 'Water that came down a pipe can be pushed back up it.',
        aha: (l, s) => (s.sends > l.par ? `All ${l.most} litres, in ${s.sends} pushes. A wider way round needed only ${l.par}.` : `${count(l.par, 'push', 'pushes')}. Sending some water back made room for more.`),
        term: 'Rerouting flow (residual network)', idea: 'A bad early choice need not be undone by hand. Count water already flowing as room in the opposite direction. A new route may use that room, and the old one is rerouted by it.',
        formula: 'room back along a link = its current flow', use: 'The Ford-Fulkerson and Edmonds-Karp methods, swapping seats or shifts, and moving running jobs between machines to fit one more.',
        breaks: 'A planner that only adds and never moves gets stuck and looks full. Check whether it can shift what it has already placed before you buy more capacity.' },
      { nudge: (l) => (l.start.some((h) => h >= 0) ? 'Could a busy tap feed some other house instead?' : 'Which tap or house has the fewest choices?'),
        aha: (l, s) => (s.used > l.par ? `Every house has water. ${count(s.used - l.par, 'hose was', 'hoses were')} carried for nothing.` : l.start.some((h) => h >= 0) ? `${l.par} moves. Each busy tap made way because it had somewhere else to go.` : `${l.par} houses, ${l.par} hoses, and none had to be moved again.`),
        term: 'Bipartite matching', idea: 'Pair two groups so that each member is used once. When someone is left over, follow a chain: take a used partner, move its old mate along, and repeat until something free turns up.',
        formula: 'full match ⇔ every k houses reach ≥ k taps', use: 'Assigning drivers to rides, jobs to machines, reviewers to papers, and new people to teams.',
        breaks: 'First come, first served leaves some unmatched although a full match exists. If too many depend on the same few options, no swapping helps: add options there.' },
      { nudge: 'The narrowest pipe on the way sets the size.',
        aha: (l, s) => (s.size < l.par ? `${count(s.size, 'litre')} arrived. One narrow pipe undid all the wide ones, ${l.par} was possible.` : `${l.par} litres arrived. Only the narrowest pipe on the way counted.`),
        term: 'Widest path (bottleneck)', idea: 'Some trips are judged by their worst link, not by their sum. Take the widest links first until start and end are joined. The last one you added is the limit.',
        formula: 'width(path) = min of its links', use: 'Video quality across a network, routes for tall or heavy lorries, and transfer speed between two sites.',
        breaks: 'A download stays slow although the server has a fast line. Measure every hop: the end-to-end speed is the smallest one, often the last hop to the user.' },
    ],
    goal: (l) => ['Send as much water to town as the pipes can carry.', 'The town is flooding. Shut it off with the fewest turns.', `Water runs badly. Get all ${l.most} litres down in the fewest pushes.`,
      l.start?.some((h) => h >= 0) ? 'One house is dry. Get water to all, moving the fewest hoses.' : 'One hose for each house. Carry as few hoses as you can.', 'Get the biggest drop to town. Narrow pipes trim it.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = f === 3 ? { can: [], start: [] } : network(rng, ...SIZES[f][step]); l.facet = f;
        if (!([this.fitFlow, this.fitCut, this.fitBack, this.fitHoses, this.fitDrop][f].call(this, l, rng, step))) continue;
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.over && status.won && status.tips === 3) continue; }
        return l;
      }
    },
    // How often somebody who picks any open route ends up short of the best.
    luck(l, rng, tries = 14) {
      let good = 0;
      for (let k = 0; k < tries; k++) { let flow = l.flow, got = l.got, sends = 0; while (l.back ? got < l.most && sends <= l.par : true) { const all = routes(l, flow); if (!all.length) break; const r = rng.pick(all); flow = push(l, flow, r.path, r.size); got += r.size; sends++; } good += l.back ? got === l.most && sends <= l.par : got === l.par ? 1 : 0; }
      return good / tries;
    },
    // Straight down first and then across, or always along the left side: habits that must come up short.
    byHabit(l) {
      const x = (v) => l.spots[v].x, side = (m) => (a, b) => { for (let k = 0; k < Math.min(a.path.length, b.path.length); k++) if (x(a.path[k]) !== x(b.path[k])) return (x(a.path[k]) - x(b.path[k])) * m; return a.path.length - b.path.length; };
      const bent = (r) => (r.path.slice(0, -1).some((v) => x(v) !== x(r.path[0])) ? 1 : 0), straight = (m) => (a, b) => bent(a) - bent(b) || a.path.length - b.path.length || side(m)(a, b);
      return [straight(1), straight(-1), side(1)].some((order) => { let flow = l.flow, got = 0; for (;;) { const r = routes(l, flow).sort(order)[0]; if (!r) return got === l.par; flow = push(l, flow, r.path, r.size); got += r.size; } });
    },
    fitFlow(l, rng, step) {
      l.flow = l.pipes.map(() => 0); l.got = 0; l.par = spare(l, l.flow);
      if (l.par < 5 || l.par > 19 || (step && this.byHabit(l))) return false;
      const plan = reach(l, l.flow, 0, l.par); if (!plan || plan.length > [3, 4, 5, 5][step] || plan.length < [2, 2, 3, 3][step] || sum(plan.map((r) => r.path.length)) > 18) return false;
      return this.luck(l, rng, 24) <= [0.6, 0.35, 0.25, 0.2][step];
    },
    fitCut(l, rng, step) {
      const all = cuts(l), at = (i) => turns(l, l.pipes.map((_, j) => j).filter((j) => l.pipes[j].a === i || l.pipes[j].b === i));
      l.best = all[0].shut; l.par = all[0].cost;
      // On the later steps, shutting the thinnest first and then opening what was not needed must miss it too.
      if (step > 1) {
        const thin = l.pipes.map((_, i) => i).sort((a, b) => l.pipes[a].cap - l.pipes[b].cap), dry = (shut) => !wetPlaces(l, shut).has(l.town);
        let shut = []; while (!dry(shut)) shut.push(thin[shut.length]);
        for (const i of shut.slice().reverse()) if (dry(shut.filter((j) => j !== i))) shut = shut.filter((j) => j !== i);
        if (turns(l, shut) === l.par) return false;
      }
      // One best answer, and it lies neither at the tower nor at the town.
      return all[1].cost > l.par && l.par >= 5 && l.best.length <= 6 && (step ? at(0) > l.par + 1 && at(l.town) > l.par + 1 : l.best.length > 1);
    },
    fitBack(l, rng, step) {
      l.back = true; l.flow = l.pipes.map(() => 0); l.got = 0; l.most = spare(l, l.flow); if (l.most < 6 || l.most > 19) return false;
      // Somebody has already sent water down until no plain route is left.
      const plain = { ...l, back: false };
      for (;;) { const all = routes(plain, l.flow); if (!all.length) break; const r = rng.pick(all); l.flow = push(plain, l.flow, r.path, r.size); l.got += r.size; }
      if (l.most - l.got < 2) return false;
      const best = fewest(l, l.flow, l.most - l.got, 3); if (!best) return false;
      l.par = best.length;
      if (l.par !== [1, 1, 2, 2][step] || sum(best.map((r) => r.path.length)) > 14) return false;
      return !step || this.luck(l, rng) <= [1, 0.5, 0.4, 0.3][step];
    },
    fitHoses(l, rng, step) {
      const n = SIZES[3][step], all = [...Array(n).keys()], hidden = rng.shuffle(all);
      l.can = all.map((i) => [hidden[i]]); l.start = all.map(() => -1);
      for (let k = 0; k < n + (step > 1 ? 1 : 0); k++) { const i = rng.pick(all), h = rng.pick(all); if (!l.can[i].includes(h) && l.can[i].length < 3) l.can[i].push(h); }
      l.can.forEach((c) => c.sort((a, b) => a - b));
      if (l.can.filter((c) => c.length < 2).length > 1 || all.some((h) => l.can.filter((c) => c.includes(h)).length > 3) || fullPlans(l).length > (step > 1 ? 3 : 2)) return false;
      if (step > 1) { // one tap and one house are left over, and they cannot reach each other
        const idle = rng.pick(all), used = [];
        for (const i of rng.shuffle(all)) if (i !== idle) { const h = l.can[i].find((x) => !used.includes(x)); if (h === undefined) return false; l.start[i] = h; used.push(h); }
      }
      l.par = bestPlan(l, l.start).moves;
      return step < 2 ? true : l.par === step + 1;
    },
    fitDrop(l, rng, step) {
      l.par = widest(l)[0]; l.size = 9;
      const paths = routes({ ...l, back: false }, l.pipes.map(() => 0)), good = paths.filter((r) => r.size === l.par), shortest = Math.min(...paths.map((r) => r.path.length));
      if (l.par < 4 || l.par > 7 || good.length > 2 || good.length / paths.length > 0.25 + (step ? 0 : 0.25)) return false;
      return Math.min(...good.map((r) => r.path.length)) >= shortest + (step ? 1 + (step > 2) : 0) && paths.some((r) => r.size <= l.par - 2);
    },
    init(l) {
      if (l.facet === 1) return { shut: [], done: false };
      if (l.facet === 3) return { pair: l.start.slice(), used: 0 };
      if (l.facet === 4) return { at: 0, path: [], size: l.size };
      return { flow: l.flow.slice(), trace: [0], got: l.got, sends: 0 };
    },

    // An action is a place to run to next, { pipe } to turn a valve, 'dry' for the button, or { tap, house } for a hose.
    act(l, s, a) {
      const f = l.facet;
      if (f === 1) {
        if (s.done) return s;
        if (a === 'dry') return wetPlaces(l, s.shut).has(l.town) ? s : { ...s, done: true };
        return l.pipes[a?.pipe] ? { ...s, shut: s.shut.includes(a.pipe) ? s.shut.filter((i) => i !== a.pipe) : [...s.shut, a.pipe] } : s;
      }
      if (f === 3) return l.can[a?.tap]?.includes(a.house) && s.pair[a.tap] !== a.house ? { pair: s.pair.map((h, i) => (i === a.tap ? a.house : h === a.house ? -1 : h)), used: s.used + 1 } : s;
      if (typeof a !== 'number' || !l.spots[a]) return s;
      if (f === 4) { const w = nextTo(l, s.at).find((x) => x.to === a); return w && s.at !== l.town ? { at: a, path: [...s.path, a], size: Math.min(s.size, l.pipes[w.i].cap) } : s; }
      const tip = s.trace[s.trace.length - 1], back = s.trace.indexOf(a);
      if (back >= 0) return a === tip ? s : { ...s, trace: s.trace.slice(0, back + 1) };
      const w = nextTo(l, tip).find((x) => x.to === a); if (!w || room(l, s.flow, w.i, w.way) <= 0) return s;
      const trace = [...s.trace, a]; if (a !== l.town) return { ...s, trace };
      const size = this.fits(l, { ...s, trace });
      return { flow: push(l, s.flow, trace.slice(1), size), trace: [0], got: s.got + size, sends: s.sends + 1 };
    },
    fits(l, s) { let least = Infinity; s.trace.forEach((v, k) => { if (k) { const w = nextTo(l, s.trace[k - 1]).find((x) => x.to === v); least = Math.min(least, room(l, s.flow, w.i, w.way)); } }); return least; },
    status(l, s) {
      const f = l.facet;
      if (f === 0) {
        const over = spare(l, s.flow) === 0, tips = reach(l, s.flow, s.got, l.par) ? 3 : reach(l, s.flow, s.got, Math.ceil(l.par * 0.8)) ? 2 : 1;
        return { over, won: over, tips, text: `${count(s.got, 'litre')}, best is ${l.par}` };
      }
      if (f === 1) { const t = turns(l, s.shut); return { over: s.done, won: s.done, tips: t <= l.par ? 3 : t <= l.par * 1.25 ? 2 : 1, text: `${count(t, 'turn')}, best is ${l.par}` }; }
      if (f === 2) {
        const over = s.got === l.most, plan = over ? [] : fewest(l, s.flow, l.most - s.got, l.par + 1 - s.sends), extra = plan ? s.sends + plan.length - l.par : 9;
        return { over, won: over, tips: extra <= 0 ? 3 : extra === 1 ? 2 : 1, text: `${count(s.sends, 'push', 'pushes')}, best is ${l.par}` };
      }
      if (f === 3) { const over = !s.pair.includes(-1), extra = s.used + bestPlan(l, s.pair).moves - l.par; return { over, won: over, tips: extra <= 0 ? 3 : extra === 1 ? 2 : 1, text: `${count(s.used, 'hose')} carried, best is ${l.par}` }; }
      const over = s.at === l.town, will = Math.min(s.size, widest(l)[s.at]);
      return { over, won: over, tips: will >= l.par ? 3 : will === l.par - 1 ? 2 : 1, text: `Drop of ${s.size}, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      const f = l.facet; if (f !== 1 && this.status(l, s).tips !== 3) return null;
      if (f === 1) return [...s.shut.filter((i) => !l.best.includes(i)), ...l.best.filter((i) => !s.shut.includes(i))].map((pipe) => ({ pipe })).concat('dry');
      if (f === 3) return inOrder(l, s.pair, bestPlan(l, s.pair).plan);
      if (f === 4) { // the fewest steps that keep to pipes at least as wide as the best drop
        const from = { [s.at]: -1 }, line = [s.at]; for (const u of line) for (const w of nextTo(l, u)) if (from[w.to] === undefined && l.pipes[w.i].cap >= l.par) { from[w.to] = u; line.push(w.to); }
        const path = []; for (let v = l.town; v !== s.at; v = from[v]) path.unshift(v); return path;
      }
      const plan = f === 0 ? reach(l, s.flow, s.got, l.par) : fewest(l, s.flow, l.most - s.got), moves = plan.flatMap((r) => r.path);
      if (s.trace.length === 1) return moves;
      const same = s.trace.slice(1).every((v, i) => v === moves[i]); return same ? moves.slice(s.trace.length - 1) : [0, ...moves];
    },
    // The obvious way: the widest pipe here, the pipes next to the town, the shortest route, the first house in reach. A dead end means straight on to town.
    naive(l) {
      const f = l.facet, moves = [];
      if (f === 1) return [...l.pipes.map((_, i) => i).filter((i) => l.pipes[i].b === l.town).map((pipe) => ({ pipe })), 'dry'];
      let s = this.init(l);
      if (f === 3) {
        const tried = l.can.map(() => 0);
        while (!this.status(l, s).over && moves.length < 24) { const i = s.pair.indexOf(-1), dry = l.can[i].find((h) => !s.pair.includes(h)), a = { tap: i, house: dry ?? l.can[i][tried[i]++ % l.can[i].length] }; const t = this.act(l, s, a); if (t !== s) moves.push(a); s = t; }
        return moves;
      }
      if (f === 4) {
        const near = l.spots.map(() => Infinity); near[l.town] = 0; for (const _ of l.spots) for (const p of l.pipes) { near[p.a] = Math.min(near[p.a], near[p.b] + 1); near[p.b] = Math.min(near[p.b], near[p.a] + 1); }
        for (let stuck = false; s.at !== l.town;) {
          const all = nextTo(l, s.at), fresh = all.filter((w) => w.to && !s.path.includes(w.to)); stuck = stuck || !fresh.length;
          const to = (stuck ? all.slice().sort((a, b) => near[a.to] - near[b.to]) : fresh.sort((a, b) => l.pipes[b.i].cap - l.pipes[a.i].cap))[0].to; moves.push(to); s = this.act(l, s, to);
        }
        return moves;
      }
      while (!this.status(l, s).over && moves.length < 60) {
        const all = routes(l, s.flow), wide = (path) => room(l, s.flow, ...(({ i, way }) => [i, way])(nextTo(l, 0).find((w) => w.to === path[0])));
        const r = f === 0 ? all.sort((a, b) => wide(b.path) - wide(a.path) || a.path.length - b.path.length)[0] : all.sort((a, b) => a.path.length - b.path.length)[0];
        for (const v of r.path) { moves.push(v); s = this.act(l, s, v); }
      }
      return moves;
    },

    view(K, stage, l, act) { return l.facet === 3 ? this.viewHoses(K, stage, l, act) : this.viewPipes(K, stage, l, act); },
    // Arrow heads that drift with the water.
    stream(K, x1, y1, x2, y2, label = 0.5) {
      const len = Math.hypot(x2 - x1, y2 - y1), dir = Math.atan2(y2 - y1, x2 - x1), n = K.el('g', { opacity: 0.85 }), dx = Math.cos(dir), dy = Math.sin(dir);
      for (let at = 20; at < len - 20; at += 16) if (Math.abs(at + 6 - len * label) > 20) n.append(K.path('M-3-4 2 0-3 4', 'none', { stroke: 'paper', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: `translate(${x1 + dx * at} ${y1 + dy * at}) rotate(${dir * 180 / Math.PI})` }));
      if (!K.fast && n.animate && !globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches) n.animate([{ transform: 'translate(0, 0)' }, { transform: `translate(${dx * 16}px, ${dy * 16}px)` }], { duration: 760, iterations: Infinity });
      return n;
    },

    viewPipes(K, stage, l, act) {
      const f = l.facet, { spots, pipes, town } = l, cut = f === 1, fat = spots.length > 9 ? 1.6 : 2.3, wide = (p) => 9 + p.cap * fat;
      const under = K.g(), body = K.g(), flows = K.g(), deck = K.g(), pills = K.g(), place = K.g(), top = K.g(), foot = K.g(180, 424); stage.append(foot, under, body, flows, deck, pills, place, top); for (const n of [top, flows, deck]) n.style.pointerEvents = 'none';
      const ends = (p) => [spots[p.a].x, spots[p.a].y, spots[p.b].x, spots[p.b].y], along = (p, t) => [spots[p.a].x + (spots[p.b].x - spots[p.a].x) * t, spots[p.a].y + (spots[p.b].y - spots[p.a].y) * t], mid = (p) => along(p, p.t || 0.5);
      const rims = pipes.map((p) => { const n = K.line(...ends(p), 'line', wide(p) + 5); under.append(n); return n; });
      pipes.forEach((p) => body.append(K.line(...ends(p), 'paper', wide(p))));
      const signs = pipes.map((p, i) => {
        const n = K.g(); pills.append(n); n.face = K.g(...mid(p));
        if (cut) { n.append(K.line(...ends(p), 'transparent', 36, { class: 'hit' })); K.tap(n, () => act({ pipe: i }), `Valve, ${p.cap} turns`); }
        n.append(n.face); return n;
      });
      // The water tower and the town.
      const tower = K.g(180, 66), houses = K.g(180, 344); place.append(tower, houses);
      tower.append(K.rect(-34, -58, 68, 92, 'transparent'), K.path('M-24-14-30 14M24-14 30 14', 'none', { stroke: 'lilac-d', 'stroke-width': 6, 'stroke-linecap': 'round' }), K.circle(0, 0, 15, 'sky-d'), K.rect(-32, -42, 64, 32, 'sky', 8), K.path('M12-42H24a8 8 0 0 1 8 8V-18a8 8 0 0 1-8 8H12Z', 'sky-d'), K.path('M-36-40 0-58 36-40Z', 'rose'), K.path('M0-58 36-40H8Z', 'rose-d'));
      const nodes = spots.map((p, i) => {
        if (i === 0) return cut ? tower : K.tap(tower, () => act(0), 'Water tower');
        if (i === town) return cut ? houses : K.tap(houses, () => act(town), 'Town');
        const n = K.g(p.x, p.y); place.append(n); if (cut) n.style.pointerEvents = 'none'; return cut ? n : K.tap(n, () => act(i), `Junction ${i}`);
      });
      const drawTown = (glow, puddle) => {
        K.clear(houses); houses.append(K.rect(-74, -22, 148, 72, 'transparent'), K.el('ellipse', { cx: 0, cy: 38, rx: 92, ry: 14, fill: puddle ? 'sky-d' : 'sage-d' }), K.el('ellipse', { cx: 0, cy: 35, rx: 90, ry: 13, fill: puddle ? 'sky' : 'sage' }));
        if (glow) houses.append(K.rect(-80, -18, 160, 68, 'none', 22, { stroke: 'butter-d', 'stroke-width': 4.500 }));
        houses.append(K.art('house', -50, 16, 46), K.art('house', 50, 16, 46), K.art('house', 0, 12, 58), K.circle(0, -13, 8, 'line'), K.circle(0, -13, 5, puddle ? 'sky-d' : 'paper'));
      };
      const go = cut ? K.btn({ x: 0, y: 0, w: 170, label: 'Town is dry', on: () => act('dry') }) : null;
      const tank = (got, best) => { // the town's tank, with a mark at the best level
        K.clear(foot); const w = 300, full = Math.min(1, got / best) * (w - 12);
        foot.append(K.rect(-w / 2, -21, w, 44, 'line', 14), K.rect(-w / 2 + 3, -18, w - 6, 38, 'paper', 11)); if (full > 0) foot.append(K.rect(-w / 2 + 6, -15, Math.max(20, full), 32, 'sky', 9), K.rect(-w / 2 + 6, 7, Math.max(20, full), 10, 'sky-d', 5));
        foot.append(K.text(0, 0, `${K.num(got)} of ${best} litres`, { size: 18, weight: 700, fill: 'on' }));
      };
      if (go) foot.append(go);

      const paint = (s) => {
        const wet = cut ? wetPlaces(l, s.shut) : null, over = job.status(l, s).over, trace = s.trace || (f === 4 ? [0, ...s.path] : [0]), tip = trace[trace.length - 1];
        const open = cut || over ? [] : nextTo(l, tip).filter((w) => (f === 4 ? true : room(l, s.flow, w.i, w.way) > 0 && !trace.includes(w.to))).map((w) => w.to);
        K.clear(flows); K.clear(deck);
        pipes.forEach((p, i) => {
          const [x1, y1, x2, y2] = ends(p), w = wide(p), shut = cut && s.shut.includes(i), run = trace.some((v, k) => k && ((p.a === v && p.b === trace[k - 1]) || (p.b === v && p.a === trace[k - 1])));
          rims[i].setAttribute('stroke', K.c(run ? 'butter-d' : 'line')); rims[i].setAttribute('stroke-width', w + (run ? 11 : 5));
          let label = p.cap, fill = 'paper', arrows = null;
          if (cut && !shut && (wet.has(p.a) || wet.has(p.b))) flows.append(K.line(x1, y1, x2, y2, 'sky-d', w));
          if (f === 0 || f === 2) { const q = s.flow[i]; if (q) { flows.append(K.line(x1, y1, x2, y2, 'sky-d', Math.max(5, w * Math.abs(q) / p.cap))); arrows = q > 0 ? job.stream(K, x1, y1, x2, y2, p.t) : job.stream(K, x2, y2, x1, y1, 1 - (p.t || 0.5)); label = `${Math.abs(q)}/${p.cap}`; if (Math.abs(q) === p.cap) fill = 'sky'; } }
          if (f === 4 && run) flows.append(K.line(x1, y1, x2, y2, 'sky-d', Math.max(5, Math.min(w, 9 + s.size * fat) - 3)));
          if (p.over) { // the bridge: the middle of this pipe is drawn again, on top of the one it crosses
            const q = s.flow[i], span = [...along(p, 0.36), ...along(p, 0.66)], cut = { 'stroke-linecap': 'butt' };
            deck.append(K.line(...span, run ? 'butter-d' : 'line', w + (run ? 11 : 5), cut), K.line(...along(p, 0.34), ...along(p, 0.68), 'paper', w, cut)); if (q) deck.append(K.line(...along(p, 0.34), ...along(p, 0.68), 'sky-d', Math.max(5, w * Math.abs(q) / p.cap), cut));
          }
          if (arrows) (p.over ? deck : flows).append(arrows);
          const face = signs[i].face; K.clear(face);
          if (shut) { const a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI; face.append(K.el('g', { transform: `rotate(${a})` }, K.rect(-4.500, -30, 9, 60, 'rose-d', 4.500), K.rect(-30, -4.500, 60, 9, 'rose-d', 4.500)), K.circle(0, 2, 17, 'rose-d'), K.circle(0, 0, 17, 'rose'), K.text(0, 0, p.cap, { size: 18, weight: 700, fill: 'on' })); } else {
            const str = String(label), pw = str.length > 1 ? 40 : 28; face.append(K.rect(-pw / 2, -13, pw, 26, fill, 13, { stroke: 'line', 'stroke-width': 1.8 }), K.text(0, 0, str, { size: 16, weight: 700, fill: 'on' }));
          }
        });
        nodes.forEach((n, i) => {
          if (i === 0 || i === town) return;
          K.clear(n); n.append(K.circle(0, 0, 23, 'transparent')); if (open.includes(i)) n.append(K.circle(0, 0, 23, 'none', { stroke: 'butter-d', 'stroke-width': 5 }));
          n.append(K.circle(0, 0, 18, 'lilac-d'), K.circle(-1, -1.500, 15.500, trace.includes(i) ? 'butter' : 'lilac'), K.circle(-1, -1.500, 7, cut ? (wet.has(i) ? 'sky-d' : 'paper') : trace.includes(i) ? 'butter-d' : 'lilac-d'));
        });
        drawTown(open.includes(town), cut ? wet.has(town) : f === 4 ? over : s.got > 0);
        if (cut) go.set({ dim: wet.has(town) }); else if (f === 4) tank(over ? s.size : 0, l.par); else tank(s.got, f === 0 ? l.par : l.most);
        // The drop waits at the end of the route and shows how much will fit.
        K.clear(top); const amount = f === 4 ? s.size : trace.length > 1 ? job.fits(l, s) : null;
        if (amount && !over) top.append(drop(amount, tip));
      };
      const rest = (i) => (i === town ? [180, 334] : i ? [spots[i].x, spots[i].y - 4] : [180, 38]);
      const drop = (n, at) => { const k = 30 + n * 2; return K.g(...rest(at), K.path('M0-19Q15 0 13 8A13 12 0 0 1-13 8Q-15 0 0-19Z', 'paper', { stroke: 'paper', 'stroke-width': 7, 'stroke-linejoin': 'round', transform: `translate(0 -3) scale(${(k + 8) / 48})` }), K.art('drop', 0, -3, k + 8), K.text(0, k * 0.07, n, { size: 19, weight: 700, fill: 'on' })); };
      const lands = async (gain) => { K.sfx('coin'); K.float(top, 306, 390, `+${gain}`); await houses.pop(260); };

      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (cut) {
            paint(s); if (a === 'dry') { K.sfx('good'); return houses.pop(300); }
            K.sfx(s.shut.length > prev.shut.length ? 'place' : 'soft'); return signs[a.pipe].face.pop(180);
          }
          if (f === 4) { // the drop runs down one pipe and loses what does not fit
            paint(prev); K.sfx('whoosh'); const old = top.firstChild; await old.move(...rest(a), 320);
            const lost = prev.size - s.size; paint(s);
            if (lost) { K.sfx('no'); K.float(top, spots[a].x + 26, spots[a].y - 26, `−${lost}`, 'bad'); }
            if (a === town) await lands(s.size); else await top.firstChild.pop(180);
            return undefined;
          }
          if (s.sends === prev.sends) { K.sfx(s.trace.length > prev.trace.length ? 'tap' : 'soft'); paint(s); if (s.trace.length > 1) { const n = top.firstChild; n.at(...rest(prev.trace[prev.trace.length - 1])); await n.move(...rest(a), 200); } return undefined; }
          // A finished route: the water runs down it pipe by pipe.
          const way = [...prev.trace, a], size = s.got - prev.got; let flow = prev.flow; K.sfx('whoosh');
          const runner = drop(size, 0);
          for (let k = 1; k < way.length; k++) {
            const w = nextTo(l, way[k - 1]).find((x) => x.to === way[k]); flow = flow.map((q, i) => (i === w.i ? q + size * w.way : q));
            paint({ ...prev, flow, trace: [0] }); top.append(runner); await runner.move(...rest(way[k]), 130);
          }
          paint(s); await lands(size);
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'dry' ? [180, 424] : a.pipe !== undefined ? mid(pipes[a.pipe]) : a === 0 ? [180, 40] : a === town ? [180, 358] : [spots[a].x, spots[a].y] }],
      };
    },

    viewHoses(K, stage, l, act) {
      const n = l.can.length, gap = [0, 0, 0, 104, 82, 68, 57][n], xs = l.can.map((_, i) => 180 + (i - (n - 1) / 2) * gap), wide = Math.min(56, gap - 7), TOP = 150, ROOF = 328;
      const maybe = K.g(), hoses = K.g(), front = K.g(); stage.append(maybe, hoses, front);
      const curve = (i, h) => `M${xs[i]} ${TOP}C${xs[i]} ${TOP + 70} ${xs[h]} ${ROOF - 70} ${xs[h]} ${ROOF}`;
      const calm = () => K.fast || globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches;
      // The tower feeds one long pipe that all the taps hang from.
      const left = xs[0] - 26, long = xs[n - 1] - xs[0] + 52;
      front.append(K.path('M156 52 150 92M204 52 210 92', 'none', { stroke: 'lilac-d', 'stroke-width': 6, 'stroke-linecap': 'round' }), K.rect(173, 54, 14, 46, 'sky-d', 3), K.rect(148, 24, 64, 32, 'sky', 8), K.path('M192 24H204a8 8 0 0 1 8 8V48a8 8 0 0 1-8 8H192Z', 'sky-d'), K.path('M144 26 180 8 216 26Z', 'rose'), K.path('M180 8 216 26H188Z', 'rose-d'),
        K.rect(left, 91, long, 22, 'line', 11), K.rect(left + 2.500, 93.500, long - 5, 17, 'sky-d', 8.500), K.rect(left + 9, 96, long - 18, 4, 'sky', 2));
      let held = null, now = null;
      const taps = xs.map((x, i) => { const g = K.g(x, 128); front.append(g); return K.tap(g, () => { held = held === i ? null : i; K.sfx('tap'); paint(now); }, `Tap ${i + 1}`); });
      const homes = xs.map((x, h) => { const g = K.g(x, 384); front.append(g); return K.tap(g, () => { if (held !== null && l.can[held].includes(h)) act({ tap: held, house: h }); else { K.sfx('no'); g.shake(200); } }, `House ${h + 1}`); });

      const paint = (s) => {
        now = s; K.clear(maybe); K.clear(hoses);
        l.can.forEach((list, i) => {
          const tint = K.PASTELS[i], mine = held === i;
          for (const h of list) {
            if (s.pair[i] === h) {
              const g = K.el('g', { opacity: held === null || mine ? 1 : 0.4 }), run = K.path(curve(i, h), 'none', { stroke: 'paper', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': '5 12' });
              g.append(K.path(curve(i, h), 'none', { stroke: `${tint}-d`, 'stroke-width': 17 }), K.path(curve(i, h), 'none', { stroke: tint, 'stroke-width': 10 }), run); hoses.append(g);
              if (!calm()) run.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -17 }], { duration: 620, iterations: Infinity });
            } else maybe.append(K.path(curve(i, h), 'none', { stroke: `${tint}-d`, 'stroke-width': mine ? 6 : 3.500, 'stroke-linecap': 'round', 'stroke-dasharray': mine ? '1 11' : '1 8', opacity: held === null || mine ? 1 : 0.18 }));
          }
          const g = taps[i], idle = s.pair[i] < 0; K.clear(g);
          g.append(K.rect(-22, -24, 44, 50, 'transparent'));
          if (mine) g.append(K.rect(-24, -14, 48, 42, 'none', 14, { stroke: 'butter-d', 'stroke-width': 4.500 }));
          g.append(K.rect(-6, -18, 12, 34, 'paper-d', 3), K.rect(-9, 12, 18, 10, `${tint}-d`, 3), K.rect(-19, -3, 38, 13, `${tint}-d`, 6.500), K.rect(-19, -6, 38, 13, tint, 6.500), K.circle(0, 0, 4, 'paper'));
          if (idle) g.append(K.art('drop', 0, 33, 15));
        });
        homes.forEach((g, h) => {
          const wet = s.pair.includes(h), ask = held !== null && l.can[held].includes(h) && s.pair[held] !== h; K.clear(g);
          g.append(K.rect(-wide / 2, -52, wide, 118, 'transparent'));
          if (ask) g.append(K.rect(-wide / 2 - 1, -54, wide + 2, 122, 'none', 16, { stroke: 'butter-d', 'stroke-width': 4.500 }));
          g.append(K.art('house', 0, -26, wide)); const w = wide - 10, y = 14;
          if (wet) g.append(K.rect(-w / 2, y, w, 42, 'line', 9), K.rect(-w / 2 + 3, y + 3, w - 6, 36, 'paper', 7), K.rect(-w / 2 + 5, y + 11, w - 10, 26, 'sky', 5), K.rect(-w / 2 + 5, y + 28, w - 10, 9, 'sky-d', 4));
          else g.append(K.rect(-w / 2, y, w, 42, 'none', 9, { stroke: 'line', 'stroke-width': 2.4, 'stroke-dasharray': '4 5' }), K.text(0, y + 21, 'dry', { size: 16, fill: 'soft' }));
        });
      };
      return {
        async draw(s, prev, a) {
          held = null; if (!prev) return paint(s);
          const lost = prev.pair.indexOf(a.house); paint(s); K.sfx(lost >= 0 ? 'no' : 'place');
          await Promise.all([homes[a.house].pop(260), lost >= 0 ? taps[lost].shake(320) : null, prev.pair[a.tap] >= 0 ? homes[prev.pair[a.tap]].shake(320) : null]);
          if (!s.pair.includes(-1)) { K.sfx('good'); await Promise.all(homes.map((g) => g.pop(300))); }
          return undefined;
        },
        where: (s, a) => [{ tap: [xs[a.tap], 130] }, { tap: [xs[a.house], 366] }],
      };
    },
  };
  ODD.job(job);
}
})();
(() => {
// Morning Rush: chores joined by arrows. An arrow means "this one first".
{
  const { ODD } = globalThis;
  const ROOMS = ['Bedroom', 'Bathroom', 'Kitchen', 'Hall'];
  // [picture, what it is, room, turn]. Arrows only ever run from a lower turn to a higher one, so each of them makes sense.
  const CHORES = [
    ['clock', 'Alarm clock', 0, 0], ['bed', 'Make the bed', 0, 1], ['shirt', 'Shirt', 0, 3], ['sock', 'Socks', 0, 4], ['book', 'School book', 0, 5],
    ['tapwater', 'Wash', 1, 1], ['tub', 'Bath', 1, 2], ['flower', 'Water the flower', 1, 5], ['brush', 'Brush teeth', 1, 8],
    ['pot', 'Porridge', 2, 3], ['bread', 'Toast', 2, 4], ['cup', 'Tea', 2, 5], ['sandwich', 'Pack lunch', 2, 6], ['plate', 'Eat breakfast', 2, 7],
    ['letter', 'Post', 3, 5], ['shoe', 'Shoes', 3, 6], ['dog', 'Walk the dog', 3, 7], ['coat', 'Coat', 3, 8], ['umbrella', 'Umbrella', 3, 9], ['bag', 'Bag', 3, 10], ['key', 'Lock the door', 3, 11],
  ];
  // Things made out of other things, for the day an ingredient changes. The last part says what each of them really goes into.
  const DISHES = [['jar', 'Jam', 0, 0, 'cup cake sandwich plate'], ['drop', 'Milk', 0, 0, 'pot cup cake'], ['bread', 'Bread', 0, 0, 'sandwich plate basket'], ['pot', 'Porridge', 0, 1, 'plate menu'], ['cup', 'Milkshake', 0, 1, 'plate basket menu'],
    ['cake', 'Cake', 0, 2, 'plate basket bag menu'], ['sandwich', 'Sandwich', 0, 2, 'plate basket bag menu'], ['plate', 'Breakfast plate', 0, 3, 'menu'], ['basket', 'Picnic basket', 0, 4, 'menu'], ['bag', 'Lunch bag', 0, 4, 'menu'], ['menu', 'Menu card', 0, 5, '']];
  const INTO = Object.fromEntries(DISHES.map((d) => [d[0], d[4].split(' ')]));
  const HOUSE = { 2: [[12, 62, 336, 191], [12, 257, 336, 191]], 3: [[12, 62, 166, 191], [182, 62, 166, 191], [12, 257, 336, 191]], 4: [[12, 62, 166, 191], [182, 62, 166, 191], [12, 257, 166, 191], [182, 257, 166, 191]] };
  const USES = { 2: [0, 2], 3: [0, 1, 2], 4: [0, 1, 2, 3] }, SIGN = [78, 86, 72, 46]; // rooms in use, and how wide each name plate is
  // How much of an arrow can be seen between two tiles. Short stubs do not read as arrows.
  const shown = (p, q, w = 54, h = 54) => { const d = Math.hypot(q.x - p.x, q.y - p.y); return d - 2 * Math.min(w / 2 / Math.max(1e-6, Math.abs(q.x - p.x) / d), h / 2 / Math.max(1e-6, Math.abs(q.y - p.y) / d)) - 8; };
  const overPlate = (rooms, p, q) => HOUSE[rooms].some(([x, y], r) => { for (let t = 0; t <= 1; t += 0.02) { const X = p.x + (q.x - p.x) * t, Y = p.y + (q.y - p.y) * t; if (X > x + 2 && X < x + 10 + SIGN[USES[rooms][r]] && Y > y + 2 && Y < y + 33) return true; } return false; });

  const gapTo = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
  const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  // Joins places with straight lines that never cross and never brush past a third place. Null when they cannot all be joined.
  const weave = (rng, spots, want, fine, clear = 42, far = 250) => {
    const pairs = []; spots.forEach((p, a) => spots.forEach((q, b) => { if (b > a && fine(a, b)) pairs.push([a, b]); }));
    const kept = [];
    for (const [a, b] of rng.shuffle(pairs).sort((p, q) => Math.round((Math.hypot(spots[p[0]].x - spots[p[1]].x, spots[p[0]].y - spots[p[1]].y) - Math.hypot(spots[q[0]].x - spots[q[1]].x, spots[q[0]].y - spots[q[1]].y)) / 60))) {
      const A = spots[a], B = spots[b];
      if (Math.hypot(A.x - B.x, A.y - B.y) > far || spots.some((p, i) => i !== a && i !== b && gapTo(p, A, B) < clear)) continue;
      if (kept.some(([c, d]) => cross(A, B, spots[c], spots[d]))) continue;
      kept.push([a, b]);
    }
    const joined = (list) => { const g = spots.map((_, i) => i), f = (i) => (g[i] === i ? i : f(g[i])); list.forEach(([a, b]) => { g[f(a)] = f(b); }); return spots.every((_, i) => f(i) === f(0)); };
    if (!joined(kept)) return null;
    let out = kept; for (const l of rng.shuffle(kept)) { if (out.length <= want) break; const less = out.filter((k) => k !== l); if (joined(less)) out = less; }
    return out;
  };

  const before = (l, i) => l.links.filter((k) => k[1] === i).map((k) => k[0]);
  const after = (l, i) => l.links.filter((k) => k[0] === i).map((k) => k[1]);
  const free = (l, done, i) => !done.includes(i) && before(l, i).every((a) => done.includes(a));
  const all = (l) => l.chores.map((_, i) => i);

  // ---- 1: rooms. Shortest way to finish, as a list of chores. Staying to do what is ready never hurts, so only the next room is a choice.
  const errands = (l, s) => {
    const settle = (done, at) => { const d = done.slice(), did = []; for (let i; (i = all(l).find((j) => l.chores[j].room === at && free(l, d, j))) !== undefined;) { d.push(i); did.push(i); } return [d, did]; };
    const key = (d, at) => `${d.slice().sort((a, b) => a - b)}|${at}`, [d0, m0] = settle(s.done, s.at), seen = new Set([key(d0, s.at)]);
    let ring = [{ done: d0, at: s.at, moves: m0, walks: 0 }];
    while (ring.length) {
      const next = [];
      for (const p of ring) {
        if (p.done.length === l.chores.length) return p;
        for (const at of new Set(all(l).filter((i) => free(l, p.done, i)).map((i) => l.chores[i].room))) {
          const [d, did] = settle(p.done, at), k = key(d, at); if (seen.has(k)) continue; seen.add(k);
          next.push({ done: d, at, moves: [...p.moves, ...did], walks: p.walks + 1 });
        }
      }
      ring = next;
    }
    return null;
  };
  // ---- 2: rings. Everything that can get done, in the order it gets done.
  const flow = (l, cut) => {
    const done = [], live = l.links.filter((_, i) => !cut.includes(i));
    for (let again = true; again;) { again = false; for (const i of all(l)) if (!done.includes(i) && live.every(([a, b]) => b !== i || done.includes(a))) { done.push(i); again = true; } }
    return done;
  };
  // Does everything get done once the strings in this bit mask are gone?
  const opens = (l, gone) => { const full = (1 << l.chores.length) - 1; for (let done = 0; ;) { let held = 0; l.links.forEach(([a, b], k) => { if (!(gone >> k & 1) && !(done >> a & 1)) held |= 1 << b; }); if (!held) return true; if ((full & ~held) === done) return false; done = full & ~held; } };
  const cuts = (l, cut) => { // fewest more strings to cut
    const left = l.links.map((_, i) => i).filter((i) => !cut.includes(i)), start = cut.reduce((m, i) => m | 1 << i, 0);
    const reach = (from, picked, gone, size) => { if (!size) return opens(l, gone) ? picked : null; for (let k = from; k < left.length; k++) { const r = reach(k + 1, [...picked, left[k]], gone | 1 << left[k], size - 1); if (r) return r; } return null; };
    for (let size = 0; ; size++) { const r = reach(0, [], start, size); if (r) return r; }
  };
  // ---- 3: two people. `tail` is the longest chain from the start of a chore to the end of the morning.
  const tail = (l, i) => l.chores[i].mins + Math.max(0, ...after(l, i).map((j) => tail(l, j)));
  const ready3 = (l, s) => all(l).filter((i) => s.start[i] === null && before(l, i).every((a) => s.start[a] !== null && s.start[a] + l.chores[a].mins <= s.now));
  const finish = (l, s) => Math.max(0, ...all(l).map((i) => (s.start[i] === null ? 0 : s.start[i] + l.chores[i].mins)));
  const give = (l, s, i) => {
    const who = s.free[0] <= s.free[1] ? 0 : 1, t = { ...s, start: s.start.slice(), who: s.who.slice(), free: s.free.slice(), last: i };
    t.start[i] = s.now; t.who[i] = who; t.free[who] = s.now + l.chores[i].mins; t.now = Math.min(...t.free);
    // Nothing to do yet for whoever is free: wait for the next chore to end.
    while (t.start.some((x) => x === null) && !ready3(l, t).length) { const ends = all(l).filter((j) => t.start[j] !== null).map((j) => t.start[j] + l.chores[j].mins).filter((x) => x > t.now), at = Math.min(...ends); t.free = t.free.map((x) => Math.max(x, at)); t.now = at; }
    return t;
  };
  // Best finish still in reach, and the picks that get there. The longest chain is tried first.
  const plan3 = (l, s, stop = l.par ?? 0, memo = new Map()) => {
    if (s.start.every((x) => x !== null)) return { end: finish(l, s), moves: [] };
    const key = `${s.start.map((x, i) => (x === null ? '-' : Math.max(0, x + l.chores[i].mins - s.now)))}|${s.free.map((x) => x - s.now).sort()}|${s.now}`;
    if (memo.has(key)) return memo.get(key);
    let best = { end: Infinity, moves: null };
    for (const i of ready3(l, s).sort((a, b) => tail(l, b) - tail(l, a) || a - b)) { const r = plan3(l, give(l, s, i), stop, memo); if (r.end < best.end) best = { end: r.end, moves: [i, ...r.moves] }; if (best.end <= stop) break; }
    memo.set(key, best); return best;
  };
  // ---- 4: redo. Everything downstream of a chore.
  const touched = (l, from) => { const out = new Set(), go = (i) => after(l, i).forEach((j) => { if (!out.has(j)) { out.add(j); go(j); } }); from.forEach(go); return out; };
  // What still has to be redone, given what is wrong now, and whether something wrong sits further back.
  const wrongAll = (l, bad) => new Set([...bad, ...touched(l, bad)]);
  const nextRedo = (l, bad) => bad.filter((i) => !bad.some((j) => j !== i && touched(l, [j]).has(i)))[0];
  // ---- 5: sleeping in. Earliest and latest starts.
  const latest = (l, i) => Math.min(l.end, ...after(l, i).map((j) => latest(l, j))) - l.chores[i].mins;
  const room5 = (l, at, i) => Math.min(l.end, ...after(l, i).map((j) => at[j])) - l.chores[i].mins;

  const pickChores = (rng, pool, n) => rng.sample(pool, n).map(([art, name, room, turn]) => ({ art, name, room, turn }));
  const point = (l) => ([a, b]) => (l.chores[a].turn < l.chores[b].turn ? [a, b] : [b, a]);

  // ---- making a level, one maker for each idea. Null means "no good, try again".
  const MAKE = [
    (job, rng, step) => {
      const rooms = [2, 3, 4, 4][step], n = [5, 6, 8, 9][step], share = Array(rooms).fill(Math.floor(n / rooms)); for (let k = 0; k < n % rooms; k++) share[rooms - 1 - k]++;
      const l = { rooms, chores: [] };
      share.forEach((k, r) => {
        const [x, y, w, h] = HOUSE[rooms][r], here = [];
        pickChores(rng, CHORES.filter((c) => c[2] === USES[rooms][r]), k).forEach((c) => {
          for (let t = 0; t < 40; t++) { const p = { x: rng.int(x + 34, x + w - 34), y: rng.int(y + 68, y + h - 44) }; if (here.every((q) => Math.hypot(p.x - q.x, p.y - q.y) > 76)) { here.push({ ...c, ...p, room: r }); return; } }
        });
        l.chores.push(...here);
      });
      if (l.chores.length < n) return null;
      const links = weave(rng, l.chores, n + (step > 1 ? 1 : 0), (a, b) => l.chores[a].turn !== l.chores[b].turn && shown(l.chores[a], l.chores[b]) >= 24 && !overPlate(rooms, l.chores[a], l.chores[b]), 38); if (!links) return null;
      l.links = links.map(point(l)); l.from = 0;
      const best = errands(l, job.init(l)); l.par = best.walks;
      if (l.par < [1, 3, 4, 5][step]) return null;
      if (step > 1) { // finishing a room is not enough by itself: which room comes next has to matter
        let s = job.init(l); while (s.done.length < n) { const r = all(l).filter((i) => free(l, s.done, i)); s = job.act({ ...l, facet: 0 }, s, r.find((i) => l.chores[i].room === s.at) ?? r[0]); }
        if (s.walks <= l.par) return null;
      }
      return l;
    },
    (job, rng, step) => {
      const n = [5, 6, 7, 8][step], plan = ODD.plan(rng, { n, links: 4, y: 104, h: 300 }), chores = pickChores(rng, CHORES, n).map((c, i) => ({ ...c, ...plan.spots[i] }));
      const links = weave(rng, chores, n + [1, 2, 3, 4][step], (a, b) => shown(chores[a], chores[b]) >= 38, 42, 230); if (!links) return null;
      const mids = links.map(([a, b]) => ({ x: (chores[a].x + chores[b].x) / 2, y: (chores[a].y + chores[b].y) / 2 }));
      if (mids.some((m, i) => links.some(([a, b], j) => i !== j && gapTo(m, chores[a], chores[b]) < 22))) return null;
      for (let tries = 0; tries < 200; tries++) {
        const l = { chores, links: links.map(([a, b]) => (rng.chance(0.5) ? [a, b] : [b, a])) }, start = flow(l, []); if (start.length < 1 || start.length > n - 3) continue;
        // Some chore only waits behind the ring, so the busiest place is not always the guilty one.
        const stuck = all(l).filter((i) => !start.includes(i)), onRing = stuck.filter((i) => touched(l, [i]).has(i)); if (onRing.length === stuck.length || onRing.length < 3) continue;
        l.par = cuts(l, []).length; if (l.par !== [1, 1, 2, 2][step]) continue;
        // Of all the strings, or pairs of strings, that could be cut, only a few may do the trick.
        const live = l.links.map((_, i) => i).filter((i) => stuck.includes(l.links[i][0])), sets = l.par === 1 ? live.map((i) => 1 << i) : live.flatMap((i) => live.filter((j) => j > i).map((j) => 1 << i | 1 << j));
        if (sets.filter((m) => opens(l, m)).length / sets.length > [0.75, 0.17, 0.17, 0.09][step]) continue;
        return l;
      }
      return null;
    },
    (job, rng, step) => {
      const n = [5, 6, 7, 8][step], plan = ODD.plan(rng, { n, links: 4, x: 46, w: 268, y: 48, h: 234 }), l = { chores: pickChores(rng, CHORES, n).map((c, i) => ({ ...c, ...plan.spots[i], mins: rng.int(2, 6) })) };
      const links = weave(rng, l.chores, n - 1 + (step > 1), (a, b) => l.chores[a].turn !== l.chores[b].turn && shown(l.chores[a], l.chores[b], 60, 68) >= 26, 46); if (!links) return null;
      l.links = links.map(point(l));
      const chain = Math.max(...all(l).map((i) => tail(l, i))), total = l.chores.reduce((a, c) => a + c.mins, 0);
      if (chain > 18 || total > chain * 2 || total < chain * 1.55) return null;
      const s0 = job.init(l); if (ready3(l, s0).length < 2 || plan3(l, s0, chain).end !== chain) return null;
      l.par = chain;
      // Longest chain first has to be enough by itself, and shortest, longest, most followers or top of the board first must not be.
      const by = (rank) => { let s = s0; while (s.start.includes(null)) s = give(l, s, ready3(l, s).sort((a, b) => rank(a) - rank(b) || a - b)[0]); return finish(l, s) <= chain; };
      if (!by((i) => -tail(l, i)) || (step && [(i) => l.chores[i].mins, (i) => -l.chores[i].mins, (i) => -after(l, i).length, (i) => l.chores[i].y, (i) => i].some(by))) return null;
      return l;
    },
    (job, rng, step) => {
      const n = [5, 7, 8, 9][step], plan = ODD.plan(rng, { n, links: 4, y: 104, h: 300 }), l = { chores: pickChores(rng, DISHES, n).map((c, i) => ({ ...c, ...plan.spots[i] })) };
      const links = weave(rng, l.chores, n + [0, 2, 3, 4][step], (a, b) => (INTO[l.chores[a].art].includes(l.chores[b].art) || INTO[l.chores[b].art].includes(l.chores[a].art)) && shown(l.chores[a], l.chores[b]) >= 24); if (!links) return null;
      l.links = links.map(point(l));
      const roots = all(l).filter((i) => l.chores[i].turn === 0 && !before(l, i).length), src = roots.find((i) => { const t = touched(l, [i]).size; return t >= [3, 4, 5, 5][step] && t < n - 1; }); if (src === undefined) return null;
      l.source = src; l.par = touched(l, [src]).size;
      return l;
    },
    (job, rng, step) => {
      const n = [4, 5, 6, 7][step], folk = rng.sample([...Array(12).keys()], n), l = { chores: pickChores(rng, CHORES, n), links: [] }, ids = [...Array(n).keys()];
      const pre = ids.map(() => []), next = ids.map(() => []), near = []; let far = 0; for (let p = 0; p < n; p++) for (let q = Math.max(0, p - 2); q < Math.min(n, p + 3); q++) if (l.chores[p].turn < l.chores[q].turn) near.push(p * 10 + q);
      for (const k of rng.shuffle(near)) { const a = Math.floor(k / 10), b = k % 10, skips = Math.abs(a - b) > 1; if (l.links.length < n - 1 + (step > 1) && pre[b].length < 2 && next[a].length < 2 && (!skips || far < 2)) { l.links.push([a, b]); pre[b].push(a); next[a].push(b); far += skips; } } // few arrows skip a row, so they stay easy to follow
      if (ids.some((i) => !pre[i].length && !next[i].length)) return null;
      const order = ids.slice().sort((p, q) => l.chores[p].turn - l.chores[q].turn), back = order.slice().reverse();
      for (let tries = 0; tries < 24; tries++) { // the same arrows with other lengths, until they make a good morning
        const mins = ids.map(() => rng.int(2, 5)), first = Array(n).fill(0), late = Array(n).fill(0), deep = Array(n).fill(0);
        for (const i of order) for (const j of pre[i]) first[i] = Math.max(first[i], first[j] + mins[j]);
        const end = Math.max(...ids.map((i) => first[i] + mins[i])); if (end > 14) continue;
        for (const i of back) late[i] = Math.min(end, ...next[i].map((j) => late[j])) - mins[i];
        const par = ids.filter((i) => late[i] > first[i]).length; if (par < [2, 3, 4, 5][step] || par === n) continue;
        for (const i of back) if (late[i] > first[i]) deep[i] = 1 + Math.max(0, ...next[i].map((j) => deep[j])); // slack only teaches something when it is shared along a chain
        if (Math.max(...deep) < [2, 3, 3, 3][step]) continue;
        // Pushing in some careless order: how many pushes does it take?
        const spend = (pick) => { const at = first.slice(); for (let used = 0; ; used++) { const go = [], to = []; for (let i = 0; i < n; i++) { let stop = end; for (const j of next[i]) if (at[j] < stop) stop = at[j]; if (stop - mins[i] > at[i]) { go.push(i); to.push(stop - mins[i]); } } if (!go.length) return used; const k = pick(go); at[go[k]] = to[k]; } };
        if (step && (spend(() => 0) <= par || spend((go) => go.length - 1) <= par)) continue; // from the top or from the bottom is no way out
        // Luck must not be enough, and on the very first one some order has to go wrong, or there is nothing to notice.
        let hits = 0; const most = [40, 17, 14, 10][step]; for (let k = 0; k < 60 && hits <= most; k++) if (spend((go) => rng.int(0, go.length - 1)) <= par) hits++;
        if (hits <= most) return { ...l, chores: l.chores.map((c, i) => ({ ...c, mins: mins[i], who: folk[i] })), first, end, par };
      }
      return null;
    },
  ];

  // Would somebody tapping at random match the best more than `most` times in 60?
  const wins = (job, l, pick) => {
    let s = job.init(l);
    for (let go; (go = [...(l.facet === 1 ? l.links : l.chores).keys()].filter((i) => job.act(l, s, i) !== s)).length;) s = job.act(l, s, pick(go));
    return [() => s.walks, () => s.cut.length, () => finish(l, s), () => s.did.length, () => s.pushes][l.facet]() <= l.par;
  };
  const lucky = (job, l, rng, most) => { let hits = 0; for (let k = 0; k < 60 && hits <= most; k++) if (wins(job, l, (go) => rng.pick(go))) hits++; return hits > most; };

  ODD.job({
    id: 'morning',
    facets: [
      { nudge: 'Before you leave a room, finish everything that is ready there.',
        aha: (l, s) => (s.walks <= l.par ? 'Plenty of orders respect the arrows. This one keeps the walking down too.' : `Every arrow was respected. Another order does it in ${l.par} walks.`),
        term: 'Topological order', idea: 'When some jobs must come before others, any order that respects every arrow is valid. There are usually many, so pick one that also keeps related work together.',
        formula: 'found in O(jobs + arrows)', use: 'Build tools compiling packages, database migrations, spreadsheet cells, and starting each service after the ones it needs.',
        breaks: 'Something runs before its input exists, often only on a clean machine. Look for a dependency that was never declared and only worked by luck.' },
      { nudge: 'Walk along the arrows. Where do you come back to where you began?', aha: 'Only a string on a ring sets things free. The others were just waiting behind it.',
        term: 'Cycle detection', idea: 'Keep removing whatever waits for nothing. What remains is a ring, or stuck behind one. Break a link on the ring itself. What merely waits behind it is innocent.',
        formula: 'an order exists ⇔ there is no ring', use: 'Circular imports, packages that need each other, spreadsheet circular references, and services that each wait for the other to start.',
        breaks: 'An import that is undefined, or a start-up that hangs. Print the chain of who needs whom and look for a name that turns up twice.' },
      { nudge: 'Add up the minutes along each chain. Which chain is longest?', aha: (l) => `The longest chain takes ${l.par} min, so nobody could be ready sooner.`,
        term: 'Critical path', idea: 'With enough helpers, the finish is set by the longest chain of dependent jobs. Any delay on that chain delays everything, so give it the first free pair of hands.',
        formula: 'finish ≥ max(longest chain, work ÷ people)', use: 'Planning a release, shortening a CI pipeline, and finding what really holds up a page load.',
        breaks: 'You speed up a slow step and the total does not move. That step was not on the longest chain. Measure the chain, not the slowest step.' },
      { nudge: 'Is something further back still wrong? Then this one will go wrong again.', aha: (l) => `The change touched ${l.par} things. Once each is enough, if whatever goes into it is right first.`,
        term: 'Incremental rebuild', idea: 'Find everything downstream of the change, then redo it in dependency order. Each affected item is redone once, after all its inputs, and nothing else is touched.',
        formula: 'work = the change + all that depends on it', use: 'Build caches, spreadsheets, reactive user interfaces and materialised views all redo only the affected part.',
        breaks: 'A stale result survives because a dependency was not declared, or a half-updated value flashes by because something ran too early. Check the declared inputs first.' },
      { nudge: 'What stops this one from moving further? Start with that.', aha: 'Whatever comes after a chore decides how late it can start. So the last one moves first.',
        term: 'Slack (backward pass)', idea: 'Work backwards from the finish. A job can start as late as the earliest start of whatever waits for it, minus its own length. The room it gains is its slack.',
        formula: 'slack = latest start − earliest start', use: 'Deciding which tickets can slip without moving the release, or loading something so that it arrives just in time.',
        breaks: 'Slack is shared along a chain. If two jobs both spend it, the release slips. Recalculate after every delay.' },
    ],
    goal: (l) => ['Do every chore with the fewest walks between rooms.', 'These chores wait for each other. Cut the fewest strings.', 'Two people share the chores. Be ready as early as you can.',
      `The ${l.chores[l.source]?.name.toLowerCase()} was swapped. Put the rest right with the least work.`, 'Everyone wakes too early. Let them sleep in, with the fewest pushes.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = MAKE[f](this, rng, step); if (!l) continue;
        l.facet = f; // From the second step on, the obvious way must score worse.
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.won && status.tips === 3) continue; }
        // Tapping about must not be enough. Even the first swapped ingredient has an order that goes wrong.
        if ((step || f === 3) && f !== 1 && f < 4 && lucky(this, l, rng, [f === 3 ? 40 : 60, 12, 9, 6][step])) continue;
        return l;
      }
    },
    init: (l) => (l.rooms ? { done: [], at: l.from, walks: 0 } : l.source !== undefined ? { bad: after(l, l.source), did: [], last: null } : l.first ? { at: l.first.slice(), pushes: 0 }
      : l.chores[0].mins ? { start: l.chores.map(() => null), who: l.chores.map(() => null), free: [0, 0], now: 0, last: null } : { cut: [] }),

    // An action is the number of a chore, or of a string on the second kind of job.
    act(l, s, i) {
      if (typeof i !== 'number' || i < 0) return s;
      if (l.facet === 1) return i >= l.links.length || s.cut.includes(i) || flow(l, s.cut).includes(l.links[i][0]) ? s : { cut: [...s.cut, i] };
      if (i >= l.chores.length) return s;
      if (l.facet === 0) { if (!free(l, s.done, i)) return s; const at = l.chores[i].room; return { done: [...s.done, i], at, walks: s.walks + (at === s.at ? 0 : 1) }; }
      if (l.facet === 2) return ready3(l, s).includes(i) ? give(l, s, i) : s;
      // Redoing one thing makes whatever is made from it wrong again.
      if (l.facet === 3) return s.bad.includes(i) ? { bad: [...new Set([...s.bad.filter((j) => j !== i), ...after(l, i)])].sort((a, b) => a - b), did: [...s.did, i], last: i } : s;
      const to = room5(l, s.at, i); return to > s.at[i] ? { at: s.at.map((x, j) => (j === i ? to : x)), pushes: s.pushes + 1 } : s;
    },
    status(l, s) {
      const say = (n, one, many) => `${n} ${n === 1 ? one : many}, best is ${l.par}`, coins = (extra) => Math.max(1, 3 - Math.max(0, extra));
      if (l.facet === 0) { const over = s.done.length === l.chores.length; return { over, won: over, tips: coins(s.walks + errands(l, s).walks - l.par), text: say(s.walks, 'walk', 'walks') }; }
      if (l.facet === 1) { const over = flow(l, s.cut).length === l.chores.length; return { over, won: over, tips: coins(s.cut.length + cuts(l, s.cut).length - l.par), text: say(s.cut.length, 'cut', 'cuts') }; }
      if (l.facet === 2) { const over = !s.start.includes(null), end = plan3(l, s).end; return { over, won: over, tips: end <= l.par ? 3 : end <= l.par * 1.12 + 0.5 ? 2 : 1, text: over ? `ready at ${end} min, best is ${l.par}` : `${s.now} min gone, best is ${l.par}` }; }
      if (l.facet === 3) { const over = !s.bad.length; return { over, won: over, tips: coins(s.did.length + wrongAll(l, s.bad).size - l.par), text: say(s.did.length, 'redo', 'redos') }; }
      const left = all(l).filter((i) => s.at[i] !== latest(l, i)).length;
      return { over: !left, won: !left, tips: coins(s.pushes + left - l.par), text: say(s.pushes, 'push', 'pushes') };
    },
    solve(l, s = this.init(l)) {
      const moves = [];
      if (this.status(l, s).tips !== 3) return null;
      if (l.facet === 0) return errands(l, s).moves;
      if (l.facet === 1) return cuts(l, s.cut);
      if (l.facet === 2) return plan3(l, s).moves;
      while (!this.status(l, s).over) {
        const i = l.facet === 3 ? nextRedo(l, s.bad) : all(l).filter((j) => s.at[j] !== latest(l, j) && room5(l, s.at, j) === latest(l, j))[0];
        moves.push(i); s = this.act(l, s, i);
      }
      return moves;
    },
    // The obvious way: whatever is highest on the board and possible right now.
    naive(l) {
      const moves = []; let s = this.init(l), i;
      while (!this.status(l, s).over && moves.length < 60) {
        const high = (list) => list.sort((a, b) => l.chores[a].y - l.chores[b].y || a - b)[0];
        if (l.facet === 0) i = high(all(l).filter((j) => free(l, s.done, j)));
        if (l.facet === 1) { const done = flow(l, s.cut), live = l.links.map((_, k) => k).filter((k) => !s.cut.includes(k) && !done.includes(l.links[k][0])), waits = (j) => live.filter((k) => l.links[k][1] === j).length; i = live.sort((a, b) => waits(l.links[b][1]) - waits(l.links[a][1]) || a - b)[0]; }
        if (l.facet === 2) i = ready3(l, s)[0];
        if (l.facet === 3) i = high(s.bad.slice());
        if (l.facet === 4) { const go = all(l).filter((j) => room5(l, s.at, j) > s.at[j]); i = go.find((j) => j > (moves[moves.length - 1] ?? -1)) ?? go[0]; }
        moves.push(i); s = this.act(l, s, i);
      }
      return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, { rect: R, circle: C, path: P, line: L } = K;
      const MORE = { // pictures the kit does not have, in the same 48 by 48 box
        bed: () => [R(-21, -14, 5, 32, 'peach-d', 2), R(16, -4, 5, 22, 'peach-d', 2), R(-17, -4, 12, 9, 'paper', 3), R(-17, 2, 34, 11, 'lilac', 3), P('M2 2H14a3 3 0 0 1 3 3V10a3 3 0 0 1-3 3H2Z', 'lilac-d')],
        shirt: () => [P('M-8-16H8L21-8 15 3 11 1V18H-11V1L-15 3-21-8Z', 'rose'), P('M3-16H8L21-8 15 3 11 1V18H3Z', 'rose-d'), P('M-7-16Q0-8 7-16Z', 'paper')],
        tub: () => [C(-10, -9, 6, 'paper'), C(0, -12, 7, 'paper'), C(9, -8, 5, 'paper'), P('M-19-4H19V4a10 10 0 0 1-10 10H-9A10 10 0 0 1-19 4Z', 'sky'), P('M8-4H19V4a10 10 0 0 1-10 10H4Q9 6 8-4Z', 'sky-d'), R(-22, -7, 44, 5, 'paper-d', 2.5), R(-13, 14, 5, 5, 'soft', 1.5), R(8, 14, 5, 5, 'soft', 1.5)],
        letter: () => [R(-20, -13, 40, 28, 'peach', 3), P('M-20 12-4 0H4L20 12V13Q20 15 18 15H-18Q-20 15-20 13Z', 'peach-d'), P('M-20-11Q-20-13-18-13H18Q20-13 20-11L0 4Z', 'butter'), C(0, 1, 4, 'rose-d')],
        plate: () => [C(1, 2, 20, 'sky-d'), C(0, 0, 20, 'sky'), C(0, 0, 15, 'paper-d'), P('M-10-3Q-9-12 0-10 9-13 10-3 13 6 4 9-6 13-10 5-12 1-10-3Z', 'paper'), C(1, -1, 5, 'butter-d'), C(0, -2, 4.6, 'butter')],
        menu: () => [R(-15, -19, 31, 39, 'lilac-d', 4), R(-15, -20, 30, 38, 'lilac', 4), R(-10, -15, 20, 28, 'paper', 2), R(-5, -11, 10, 3.4, 'rose-d', 1.7), R(-7, -4, 14, 2.6, 'paper-d', 1.3), R(-7, 1, 10, 2.6, 'paper-d', 1.3), R(-7, 6, 14, 2.6, 'paper-d', 1.3)],
        brush: () => [K.el('g', { transform: 'rotate(-38)' }, R(-20, -3, 40, 7, 'sky', 3.5), R(0, 1, 20, 3, 'sky-d', 1.5), R(-19, -11, 14, 9, 'paper', 2), R(-16, -11, 2, 9, 'paper-d', 0), R(-11, -11, 2, 9, 'paper-d', 0))],
      };
      const pic = (name, x, y, size) => (MORE[name] ? K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})` }, ...MORE[name]()) : K.art(name, x, y, size));
      const badge = (x, y, kind) => K.el('g', { transform: `translate(${x} ${y})` }, C(0, 0, 10, kind === 'tick' ? 'good' : kind === 'wrong' ? 'bad' : 'ink'),
        kind === 'tick' ? P('M-4.5 0-1.5 3.5 4.5-3.5', 'none', { stroke: 'stage', 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }) : kind === 'wrong' ? [R(-1.5, -5.5, 3, 6.5, 'stage', 1.5), C(0, 4, 1.8, 'stage')] : P('M-5-2.5H4M1.5-5 4-2.5 1.5 0M5 3H-4M-1.5 .5-4 3-1.5 5.5', 'none', { stroke: 'stage', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      if (f === 4) return beds();

      const back = K.g(), ropes = K.g(), signs = K.g(), town = K.g(), folk = K.g(), lanes = K.g(), W = f === 2 ? 60 : 54, H = f === 2 ? 68 : 54;
      folk.style.pointerEvents = 'none'; stage.append(back, ropes, signs, town, folk, lanes);
      let now = null; // the state on screen

      // ---- the house ----
      const meter = K.g(180, 38);
      const wallThing = (room, x, y) => K.el('g', { transform: `translate(${x} ${y})`, opacity: 0.85 }, [
        () => [R(-16, -16, 32, 30, 'paper', 3), R(-13, -13, 26, 24, 'sky-d', 2), C(4, -4, 5, 'butter'), L(0, -13, 0, 11, 'paper', 2.5), R(-18, 12, 36, 4, 'paper-d', 2)],
        () => [R(-13, -17, 26, 32, 'paper', 13), R(-10, -14, 20, 26, 'sky', 10), P('M-5 2 4-8M-1 6 6-2', 'none', { stroke: 'paper', 'stroke-width': 2.4, 'stroke-linecap': 'round' })],
        () => [R(-18, 8, 36, 5, 'peach-d', 2), R(-15, -4, 10, 12, 'rose', 2), R(-14, -7, 8, 4, 'paper', 1), R(-3, -8, 8, 16, 'sage-d', 2), R(7, -2, 9, 10, 'lilac-d', 2)],
        () => [R(-13, -16, 26, 34, 'lilac-d', 3), R(-9, -12, 8, 11, 'sky', 1.5), R(1, -12, 8, 11, 'sky', 1.5), C(8, 5, 2, 'butter')],
      ][room]());
      if (f !== 2) {
        const rooms = l.rooms ? HOUSE[l.rooms] : [[12, 62, 336, 386]], use = l.rooms ? USES[l.rooms] : [f === 3 ? 2 : 0], paint = ['lilac', 'sky', 'butter', 'sage'];
        back.append(R(282, 4, 24, 30, 'peach-d', 4), P('M4 60 34 16Q36 12 42 12H318Q324 12 326 16L356 60Z', 'rose'), P('M300 12H318Q324 12 326 16L356 60H318Z', 'rose-d'), meter);
        rooms.forEach(([x, y, w, h], r) => {
          back.append(R(x, y, w, h, paint[use[r]], 6, { opacity: 0.24 }), R(x, y + h - 10, w, 10, 'peach-d', 3, { opacity: 0.55 }));
          for (let k = x + 14; k < x + w - 12; k += 28) back.append(R(k, y, 13, h - 10, paint[use[r]], 0, { opacity: 0.1 }));
          if (l.rooms) signs.append(R(x + 6, y + 6, K.measure(ROOMS[use[r]], 14) + 16, 23, 'paper', 6), K.text(x + 14, y + 17.5, ROOMS[use[r]], { size: 14, anchor: 'start', fill: 'on' })), back.append(wallThing(use[r], x + w - 26, y + 26));
        });
      } else {
        back.append(R(8, 326, 344, 126, 'well', 18));
      }
      const scissors = (x, y, s) => K.el('g', { transform: `translate(${x} ${y}) scale(${s})` }, P('M-3 2 9-11M3 2-9-11', 'none', { stroke: 'on', 'stroke-width': 3.2, 'stroke-linecap': 'round' }), C(-6, 7, 4.5, 'none', { stroke: 'rose-d', 'stroke-width': 3.2 }), C(6, 7, 4.5, 'none', { stroke: 'rose-d', 'stroke-width': 3.2 }));
      const pips = (used, icon) => {
        K.clear(meter); const n = Math.max(l.par, used), gap = Math.min(38, 250 / n);
        for (let k = 0; k < n; k++) { const x = (k - (n - 1) / 2) * gap; meter.append(K.el('g', { opacity: k < used ? 1 : 0.42 }, C(x, 0, 16, 'paper', k >= l.par ? { stroke: 'bad', 'stroke-width': 3 } : {}), icon(x))); }
      };
      const tallies = [(x) => pic('shoe', x, 1, 23), (x) => scissors(x, 1, 0.85), null, (x) => pic('spoon', x, 0, 28)];

      // ---- arrows ----
      const arrows = l.links.map(([a, b], i) => {
        const A = l.chores[a], B = l.chores[b], d = Math.hypot(B.x - A.x, B.y - A.y), ux = (B.x - A.x) / d, uy = (B.y - A.y) / d, reach = Math.min(W / 2 / Math.max(1e-6, Math.abs(ux)), H / 2 / Math.max(1e-6, Math.abs(uy)));
        const x1 = A.x + ux * (reach + 2), y1 = A.y + uy * (reach + 2), x2 = B.x - ux * (reach + 6), y2 = B.y - uy * (reach + 6), n = K.g(), mid = [(x1 + x2) / 2, (y1 + y2) / 2], len = Math.hypot(x2 - x1, y2 - y1) - 9;
        const line = L(x1, y1, x2 - ux * 9, y2 - uy * 9, 'soft', 5), head = P(`M${x2} ${y2}L${x2 - ux * 14 - uy * 8} ${y2 - uy * 14 + ux * 8}L${x2 - ux * 14 + uy * 8} ${y2 - uy * 14 - ux * 8}Z`, 'soft');
        if (f === 1) n.append(L(x1, y1, x2, y2, 'transparent', 38, { class: 'hit' }));
        n.append(line, head);
        n.mid = mid;
        if (f === 1) { n.knot = K.g(mid[0], mid[1], C(0, 1.5, 11.5, 'paper-d'), C(0, 0, 11.5, 'paper'), scissors(0, 0.5, 0.62)); n.append(n.knot); K.tap(n, () => act(i), `String from ${A.name} to ${B.name}`); }
        n.look = (colour, faint = 1, cut = false) => { line.setAttribute('stroke', K.c(colour)); head.setAttribute('fill', K.c(colour)); n.style.opacity = faint; if (cut) line.setAttribute('stroke-dasharray', `${len * 0.28} ${len * 0.44} ${len}`); else line.removeAttribute('stroke-dasharray'); if (n.knot) n.knot.style.opacity = cut || faint < 1 ? 0 : 1; };
        ropes.append(n); return n;
      });

      // ---- chores ----
      const cards = l.chores.map((c, i) => {
        const n = K.g(c.x, c.y); town.append(n);
        if (f !== 1) K.tap(n, async () => { if ((await act(i)) === false) grumble(i); }, f === 2 ? `${c.name}, ${c.mins} minutes` : c.name); else n.style.pointerEvents = 'none';
        n.look = (fill, mark, faint = 1) => {
          const face = K.el('g', { class: 'face' }); K.clear(n); n.append(face);
          face.append(R(-W / 2, -H / 2 + 4, W, H, `${fill}-d`, 13), R(-W / 2, -H / 2, W, H, fill, 13), R(-W / 2 + 5, -H / 2 + 5, W - 10, H - 10, 'paper', 9));
          if (f === 2) { face.append(pic(c.art, 0, -12, 31)); const bw = Math.min(9, 50 / c.mins); for (let k = 0; k < c.mins; k++) face.append(R(-c.mins * bw / 2 + k * bw + 0.8, 7, bw - 1.6, 8, 'peach-d', 2)); face.append(K.text(0, 23, `${c.mins} min`, { size: 14, fill: 'on' })); } else face.append(pic(c.art, 0, 0, 37));
          if (mark) face.append(badge(W / 2 - 4, -H / 2 + 4, mark));
          n.style.opacity = faint;
        };
        return n;
      });
      // A chore that cannot be done yet shows what it is waiting for.
      const grumble = async (i) => {
        if (!now || f === 1) return;
        const missing = f === 0 ? before(l, i).filter((a) => !now.done.includes(a)) : f === 2 ? before(l, i).filter((a) => now.start[a] === null || now.start[a] + l.chores[a].mins > now.now) : [];
        if (now.done?.includes(i) || (f === 2 && now.start[i] !== null)) return;
        cards[i].shake(); missing.forEach((a) => { cards[a].pop(300); arrows[l.links.findIndex((k) => k[0] === a && k[1] === i)].look('bad'); });
        await K.wait(520); strings(now);
      };

      // ---- people ----
      const who = l.chores.reduce((a, c) => a + c.turn, 0), stand = (i) => (f === 2 ? [l.chores[i].x - 25, l.chores[i].y - 25] : [l.chores[i].x + (l.chores[i].x > 310 ? -26 : 26), l.chores[i].y + 17]);
      const walkers = f === 1 ? [] : (f === 2 ? [0, 1] : [0]).map((k) => { const n = K.g(0, 0, K.person(who + k * 7, 0, 0, 34)); folk.append(n); return n; });
      const home = (s) => {
        if (f === 0) { const [x, y, w] = HOUSE[l.rooms][l.from]; return s.done.length ? stand(s.done[s.done.length - 1]) : [x + w - 62, y + 23]; }
        if (f === 3) return s.last === null ? stand(l.source) : stand(s.last);
        return null;
      };

      function strings(s) {
        const done = f === 0 ? s.done : f === 1 ? flow(l, s.cut) : f === 2 ? all(l).filter((i) => s.start[i] !== null && s.start[i] + l.chores[i].mins <= s.now) : [];
        l.links.forEach(([a, b], i) => {
          if (f === 1 && s.cut.includes(i)) return arrows[i].look('soft', 0.35, true);
          if (f === 3) return arrows[i].look(s.bad.includes(b) && !s.bad.includes(a) && (a === l.source || s.did.includes(a)) ? 'bad' : 'soft');
          return done.includes(a) ? arrows[i].look('sage-d', 0.75) : arrows[i].look('soft');
        });
      }
      function paint(s, shown) {
        now = s;
        if (f === 0) { pips(s.walks, tallies[0]); cards.forEach((c, i) => (s.done.includes(i) ? c.look('sage', 'tick', 0.75) : c.look(free(l, s.done, i) ? 'butter' : 'paper'))); }
        if (f === 1) { pips(s.cut.length, tallies[1]); const d = shown ?? flow(l, s.cut); cards.forEach((c, i) => (d.includes(i) ? c.look('sage', 'tick', 0.75) : c.look('paper'))); }
        if (f === 2) { const r = ready3(l, s); cards.forEach((c, i) => { const t = s.start[i]; if (t === null) c.look(r.includes(i) ? 'butter' : 'paper'); else if (t + l.chores[i].mins <= s.now || !s.start.includes(null)) c.look('sage', 'tick', 0.75); else c.look('peach'); }); laneBars(s); }
        if (f === 3) { pips(s.did.length, tallies[3]); cards.forEach((c, i) => (i === l.source ? c.look('butter', 'new') : s.bad.includes(i) ? c.look('rose', 'wrong') : c.look('sage', s.did.includes(i) ? 'tick' : undefined))); }
        strings(s);
        const h = home(s); if (h) walkers[0].at(...h);
        if (f === 2) walkers.forEach((w, k) => { const mine = all(l).filter((i) => s.who[i] === k), i = mine.sort((a, b) => s.start[b] - s.start[a])[0]; w.style.opacity = i === undefined || !s.start.includes(null) ? 0 : 1; if (i !== undefined) w.at(...stand(i)); });
      }

      // ---- two people, two rows of time ----
      const x0 = 58, span = 286, longest = Math.ceil((l.par || 1) * 1.5), unit = span / longest, laneY = [370, 422];
      function laneBars(s) {
        K.clear(lanes);
        const turn = s.start.includes(null) ? (s.free[0] <= s.free[1] ? 0 : 1) : -1, line = x0 + l.par * unit;
        laneY.forEach((y, k) => { lanes.append(R(x0, y - 21, span, 42, 'well', 8)); if (k === turn) lanes.append(C(33, y, 23, 'butter')); lanes.append(K.person(who + k * 7, 33, y, 38)); });
        all(l).forEach((i) => {
          if (s.start[i] === null) return;
          const w = l.chores[i].mins * unit, x = x0 + s.start[i] * unit, y = laneY[s.who[i]], late = s.start[i] + l.chores[i].mins > l.par, g = K.g(x + w / 2, y);
          g.append(R(-w / 2 + 1, -17, w - 2, 37, late ? 'rose-d' : 'peach-d', 7), R(-w / 2 + 1, -19, w - 2, 36, late ? 'rose' : 'peach', 7), R(-Math.min(17, w / 2 - 3), -15, Math.min(34, w - 6), 28, 'paper', 6), pic(l.chores[i].art, 0, -1, Math.min(28, w - 6))); g.id0 = i; lanes.append(g);
        });
        lanes.append(L(line, 347, line, 446, 'ink', 3, { 'stroke-dasharray': '2 7' }), K.text(line, 338, 'best', { size: 14, fill: 'ink' }));
        if (turn >= 0 && s.now > 0) lanes.append(P(`M${x0 + s.now * unit - 6} ${laneY[turn] - 28}h12l-6 8Z`, 'ink'));
      }

      return {
        async draw(s, prev, i) {
          if (!prev) return paint(s);
          if (f === 1) {
            K.sfx('tap'); paint(s, flow(l, prev.cut)); const [x, y] = arrows[i].mid, snip = K.g(x, y, scissors(0, 0, 1.6)); stage.append(snip); snip.pop(200); await K.wait(210); snip.remove();
            const was = flow(l, prev.cut), fresh = flow(l, s.cut).filter((j) => !was.includes(j));
            if (!fresh.length) { K.sfx('soft'); all(l).filter((j) => !was.includes(j)).forEach((j) => cards[j].shake(260)); await K.wait(260); return undefined; }
            for (const j of fresh) { was.push(j); K.sfx('place'); paint(s, was); cards[j].pop(150); await K.wait(110); }
            paint(s); return undefined;
          }
          if (f === 0) {
            const far = s.walks > prev.walks; K.sfx(far ? 'whoosh' : 'place'); await walkers[0].move(...stand(i), far ? 380 : 200); paint(s); if (far) meter.pop(200); await cards[i].pop(200);
            if (s.done.length === l.chores.length) { K.sfx('good'); cards.forEach((c) => c.pop(260)); await K.wait(300); }
          }
          if (f === 2) {
            const k = s.who[i]; K.sfx('place'); walkers[k].style.opacity = 1; if (!prev.who.includes(k)) walkers[k].at(33, laneY[k]);
            await walkers[k].move(...stand(i), 240); paint(s); [...lanes.children].find((n) => n.id0 === i)?.enter(240); await cards[i].pop(200);
            if (!s.start.includes(null)) { K.sfx(finish(l, s) <= l.par ? 'good' : 'soft'); await K.wait(320); }
          }
          if (f === 3) {
            K.sfx('place'); await walkers[0].move(...stand(i), 240); paint(s); cards[i].pop(200);
            const hurt = after(l, i); if (hurt.length) { K.sfx('soft'); hurt.forEach((j) => cards[j].shake(280)); } await K.wait(260);
            if (!s.bad.length) { K.sfx('good'); cards.forEach((c) => c.pop(260)); await K.wait(300); }
          }
          return undefined;
        },
        where: (s, i) => [{ tap: f === 1 ? arrows[i].mid : [l.chores[i].x, l.chores[i].y] }],
      };

      // ---- the last kind of job: a row for everybody, asleep until their chore begins ----
      function beds() {
        const n = l.chores.length, left = 58, wide = 268, u = wide / l.end, top = 66, rh = Math.min(94, 384 / n), y = (i) => top + rh * (i + 0.5) + (384 - rh * n) / 2, tall = rh - 14;
        const sky = K.g(), nets = K.g(), rows = K.g(), marks = K.g(); marks.style.pointerEvents = 'none'; stage.append(sky, rows, nets, marks); nets.style.pointerEvents = 'none';
        sky.append(R(10, 12, 340, 42, 'lilac', 21), P('M190 12H329a21 21 0 0 1 0 42H190Z', 'butter'), P('M150 12H230L190 54H110Z', 'rose'), P('M36 21a13 13 0 1 0 11 20 11 11 0 0 1-11-20Z', 'paper'), C(76, 26, 1.8, 'paper'), C(98, 41, 1.8, 'paper'), C(120, 24, 1.8, 'paper'), K.art('van', 326, 32, 40), L(left + wide + 2, 60, left + wide + 2, 450, 'ink', 3, { 'stroke-dasharray': '2 7' }));
        const lanes5 = l.chores.map((c, i) => {
          rows.append(R(12, y(i) - tall / 2, 336, tall, 'well', 12)); const quilt = K.g(0, 0), g = K.g(0, y(i)); rows.append(quilt, R(15, y(i) - tall / 2 + 5, 38, tall - 9, 'paper', 9), K.g(34, y(i) - 2, K.person(c.who, 0, 0, Math.min(46, tall - 2))));
          K.tap(g, async () => { if ((await act(i)) === false) g.shake(220); }, `${c.name}, ${c.mins} minutes`); rows.append(g);
          return { g, quilt };
        });
        const cover = (s, i) => {
          const { quilt } = lanes5[i], gap = s.at[i] * u; K.clear(quilt);
          if (gap > 0) { quilt.append(R(left - 6, y(i) - tall / 2 + 5, gap + 4, tall - 8, 'lilac', 8), R(left - 6, y(i) + tall / 2 - 11, gap + 4, 8, 'lilac-d', 4)); for (let z = 0; z < Math.min(5, Math.floor(gap / 20)); z++) quilt.append(K.text(left + 9 + z * 18, y(i) - 4 - (z % 2) * 5, 'z', { size: 15 + (z % 2) * 3, fill: 'on' })); }
        };
        const bar = (s, i) => {
          const c = l.chores[i], { g } = lanes5[i], w = c.mins * u, set = s.at[i] === latest(l, i), fill = set ? 'sage' : 'peach', face = K.el('g', { class: 'face' }); K.clear(g); g.append(face); cover(s, i);
          face.append(R(-w / 2 + 1, -tall / 2 + 4, w - 2, tall - 2, `${fill}-d`, 10), R(-w / 2 + 1, -tall / 2 + 1, w - 2, tall - 4, fill, 10), R(-Math.min(tall - 10, w - 8) / 2, -tall / 2 + 5, Math.min(tall - 10, w - 8), tall - 12, 'paper', 8), pic(c.art, 0, -1, Math.min(46, tall - 14, w - 10)));
          if (set) face.append(badge(Math.min(tall - 10, w - 8) / 2 - 1, -tall / 2 + 8, 'tick')); // beside the picture, clear of the arrows at both ends
        };
        const nets5 = (s) => {
          K.clear(nets); const tips = []; // arrow heads go on last, so that no other line hides them
          l.links.forEach(([a, b]) => {
            const x1 = left + (s.at[a] + l.chores[a].mins) * u, x2 = left + s.at[b] * u, down = y(b) > y(a) ? 1 : -1, tight = x2 - x1 < 1, xv = tight ? x1 : Math.max(x1 + 7, x2 - 9), y1 = y(a), y2 = y(b);
            nets.append(...[['stage', 8], ['ink', 2.6]].map(([paint, thick]) => P(tight ? `M${x1} ${y1 + down * (tall / 2 - 4)}V${y2 - down * (tall / 2 + 1)}` : `M${x1} ${y1}H${xv - 6}Q${xv} ${y1} ${xv} ${y1 + down * 6}V${y2 - down * 6}Q${xv} ${y2} ${xv + 4} ${y2}`, 'none', { stroke: paint, 'stroke-width': thick, 'stroke-linecap': 'round' })), C(x1, tight ? y1 + down * (tall / 2 - 4) : y1, 4.5, 'ink'));
            tips.push(P(tight ? `M${x1} ${y2 - down * (tall / 2 - 5)}l-6 ${-down * 9}h12Z` : `M${x2 + 2} ${y2}l-9-6v12Z`, 'ink'));
          });
          nets.append(...tips);
        };
        const paint5 = (s) => { all(l).forEach((i) => { bar(s, i); lanes5[i].g.at(left + (s.at[i] + l.chores[i].mins / 2) * u, y(i)); }); nets5(s); };
        return {
          async draw(s, prev, i) {
            if (!prev) return paint5(s);
            K.sfx('whoosh'); K.clear(nets); cover(s, i); await lanes5[i].g.move(left + (s.at[i] + l.chores[i].mins / 2) * u, y(i), 320); paint5(s); K.sfx(s.at[i] === latest(l, i) ? 'place' : 'soft');
            const stop = after(l, i).find((j) => s.at[j] === s.at[i] + l.chores[i].mins); if (stop !== undefined && s.at[stop] !== latest(l, stop)) await lanes5[stop].g.shake(240); else await lanes5[i].g.pop(160);
            if (all(l).every((j) => s.at[j] === latest(l, j))) { K.sfx('good'); await K.wait(320); }
            return undefined;
          },
          where: (s, i) => [{ tap: [left + (s.at[i] + l.chores[i].mins / 2) * u, y(i)] }],
        };
      }
    },
  });
}
})();
(() => {
// Barking Dogs: a line between two dogs means they growl at each other. Keep them apart with as little as possible.
{
  const { ODD } = globalThis;
  // Dogs and growling lines for each idea and step. The lead levels only use the number of dogs.
  const SIZES = [[[7, 8], [8, 11], [7, 9], [9, 12]], [[7, 8], [7, 11], [8, 13], [10, 18]], [4, 6, 7, 8], [[7, 8], [8, 11], [10, 14], [11, 16]], [[7, 8], [8, 11], [9, 12], [10, 14]]];
  const HOURS = [8, 18];
  const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const all = (l) => l.looks.map((_, i) => i);
  const foes = (l, i) => l.links.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : []));

  // ---- two walkers ----
  // Fewest swaps that end all growling when one dog is left out. Infinity when a ring of odd length is in the way.
  const swapsFor = (l, side, out) => {
    const want = {}; let total = 0; const change = [];
    for (const i of all(l)) {
      if (i === out || want[i] !== undefined) continue;
      want[i] = side[i]; const group = [i];
      for (const u of group) for (const v of foes(l, u)) { if (v === out) continue; if (want[v] === undefined) { want[v] = 1 - want[u]; group.push(v); } else if (want[v] === want[u]) return { total: Infinity }; }
      const wrong = group.filter((u) => want[u] !== side[u]), pick = wrong.length * 2 > group.length ? group.filter((u) => !wrong.includes(u)) : wrong;
      total += pick.length; change.push(...pick);
    }
    return { total, change };
  };
  const calmest = (l, s) => (l.bed ? all(l) : [null]).map((out) => { const r = swapsFor(l, s.side, out); return { out, change: r.change, moves: r.total + (out === null || out === s.bed ? 0 : 1) }; }).sort((a, b) => a.moves - b.moves)[0];
  const growls = (l, s) => l.links.filter(([a, b]) => s.side[a] === s.side[b] && a !== s.bed && b !== s.bed);

  // ---- fewest walkers ----
  const hired = (who) => [...new Set(who.filter((x) => x !== null))];
  // A full plan with k walkers that keeps everything already agreed, or null.
  const planWith = (l, who, k) => {
    const used = hired(who), pool = [...used, ...Array.from({ length: l.staff }, (_, i) => i).filter((i) => !used.includes(i))].slice(0, k); if (used.length > k) return null;
    const plan = who.slice(), go = () => {
      const open = all(l).filter((i) => plan[i] === null).map((i) => { const near = foes(l, i).map((j) => plan[j]); return { i, can: pool.filter((w) => !near.includes(w)) }; });
      if (!open.length) return true;
      const { i, can } = open.sort((a, b) => a.can.length - b.can.length || foes(l, b.i).length - foes(l, a.i).length)[0];
      const fresh = can.filter((w) => !plan.includes(w)); // walkers nobody has yet are all alike
      for (const w of can.filter((x) => plan.includes(x)).concat(fresh.slice(0, 1))) { plan[i] = w; if (go()) return true; }
      plan[i] = null; return false;
    };
    return go() ? plan : null;
  };
  // A dog that every walker's dogs growl at: nobody can take it any more.
  const stranded = (l, who) => all(l).find((i) => who[i] === null && new Set(foes(l, i).map((j) => who[j]).filter((w) => w !== null)).size === l.staff);
  const fewestWalkers = (l, who) => { for (let k = Math.max(1, hired(who).length); k <= l.staff; k++) if (planWith(l, who, k)) return k; return 99; };

  // ---- passing leads on ----
  const canFollow = (l, a, b) => l.walks[a][1] <= l.walks[b][0];
  const passes = (l, next) => all(l).flatMap((a) => (next[a] !== null ? [] : all(l).filter((b) => b !== a && !next.includes(b) && canFollow(l, a, b)).map((b) => [a, b])));
  const mostPasses = (l, next) => { // pair up as many as possible, moving earlier pairs along when needed
    const list = passes(l, next), taker = {};
    const place = (a, seen) => { for (const [x, b] of list) if (x === a && !seen.has(b)) { seen.add(b); if (taker[b] === undefined || place(taker[b], seen)) { taker[b] = a; return true; } } return false; };
    for (const a of new Set(list.map((p) => p[0]))) place(a, new Set());
    return Object.entries(taker).map(([b, a]) => ({ from: a, to: +b })).sort((p, q) => l.walks[p.from][1] - l.walks[q.from][1]);
  };
  const outAt = (l, t) => l.walks.filter(([a, b]) => a <= t && t < b).length;
  const peak = (l) => { let best = HOURS[0]; for (let t = HOURS[0]; t < HOURS[1]; t++) if (outAt(l, t) > outAt(l, best)) best = t; return best; };

  // ---- the party and the cats ----
  const biggest = (l, free) => { // most guests from the dogs still free
    if (!free.length) return [];
    const of = (i) => foes(l, i).filter((j) => free.includes(j)), one = free.find((i) => of(i).length < 2);
    const take = (i) => [i, ...biggest(l, free.filter((j) => j !== i && !of(i).includes(j)))];
    if (one !== undefined) return take(one);
    const i = free.slice().sort((a, b) => of(b).length - of(a).length)[0], yes = take(i), no = biggest(l, free.filter((j) => j !== i));
    return yes.length >= no.length ? yes : no;
  };
  const free = (l, s) => all(l).filter((i) => !s.in.includes(i) && !foes(l, i).some((j) => s.in.includes(j)));
  const cats = (l, s) => l.links.map((_, k) => k).filter((k) => !s.on.includes(l.links[k][0]) && !s.on.includes(l.links[k][1]));
  const fewestDogs = (l, s) => { const left = cats(l, s).map((k) => l.links[k]), spots = [...new Set(left.flat())], idle = biggest({ ...l, links: left }, spots); return spots.filter((i) => !idle.includes(i)); };

  const job = {
    id: 'dogs',
    facets: [
      { nudge: (l) => (l.bed ? 'Count the dogs round each growling ring. An odd ring never settles.' : 'Settle one dog. Everyone it growls at goes to the other walker.'),
        aha: (l, s) => (s.used > l.par ? l.bed ? `Quiet after ${s.used} moves. ${l.par} were enough, with the right dog in bed.` : `Quiet after ${s.used} moves. ${l.par} were enough: settle one dog and the rest follow.` : l.bed ? `${l.par} moves. With that dog in bed, no odd ring of growlers is left.` : `${l.par} moves. Once one dog is settled, every other dog follows from it.`),
        term: 'Two-colouring (bipartite check)', idea: 'Some networks split into two sides with every link running between them. Colour one item, give its neighbours the other colour, and carry on. A clash means there is a ring with an odd number of members.',
        formula: 'two sides work ⇔ no odd ring', use: 'Checking that data really forms two sides, such as buyers and sellers, before matching them, and testing whether a set of "must differ" rules can hold.',
        breaks: 'If a matching routine gives nonsense, an odd ring may have slipped in, such as a seller linked to a seller. Colour the network and print the first clash.' },
      { nudge: 'Some dogs have many enemies. What if they come last?',
        aha: (l, s) => { const k = hired(s.who).length; return k > l.par ? `${k} walkers. ${l.par} would do. Dogs with many enemies are easier to place early.` : k === 2 ? 'Two walkers. No two dogs that growl ended up together.' : l.crowd ? `${k} walkers. ${k} of these dogs all growl at each other, so fewer cannot work.` : `${k} walkers for ${l.looks.length} dogs. Nobody could do it with fewer.`; },
        term: 'Graph colouring', idea: 'Give each item a slot so that clashing items never share one. Place the ones with most clashes first, while there is still choice. The true minimum is hard to find for large sets, so good rules of thumb matter.',
        formula: 'slots ≥ size of the largest all-clashing group', use: 'Exam and meeting timetables, radio channels for nearby masts, and fitting many variables into a few processor registers.',
        breaks: 'Too many slots usually means items were placed in arrival order. Sort by number of clashes and run again. If it will not drop, look for a group that all clash.' },
      { nudge: 'When a dog comes home, who goes out next?',
        aha: (l, s) => { const k = l.looks.length - s.next.filter((x) => x !== null).length; return k > l.par ? `${k} leads. Never more than ${l.par} dogs are out together, so ${l.par} would do.` : `${k} leads for ${l.looks.length} dogs. At the busiest moment ${k} are out together.`; },
        term: 'Interval colouring', idea: 'Go through things by start time. When one begins, reuse whatever has come free, and add another only if nothing is free. The number you need is exactly the most that overlap at one moment.',
        formula: 'needed = greatest overlap', use: 'Sizing connection pools, assigning aircraft to gates, and reusing registers for values that are never needed at the same time.',
        breaks: 'A pool that runs dry means more overlap than planned, not more work in total. Plot how many are open at once, and look for ones that are never given back.' },
      { nudge: 'Which dog would turn the fewest others away?',
        aha: (l, s) => (s.in.length < l.par ? `${count(s.in.length, 'guest')}. Each one turns its enemies away, and ${l.par} could have come.` : `${l.par} guests. No bigger group of these dogs would get along.`),
        term: 'Independent set', idea: 'Choose as many items as possible with no clash between any two. Taking the one with the fewest clashes first is a good rule, not a guarantee. The exact answer gets slow as the set grows.',
        formula: 'largest clash-free set = n − smallest cover', use: 'Picking jobs that can run at the same time, ads that may share a page, or tests that do not touch the same records.',
        breaks: 'A quick pick that looks full may be far from the best. Compare it with a few random orders. If those often win, use an exact search on the small cases.' },
      { nudge: 'Which corners can stay empty if their neighbours have dogs?',
        aha: (l, s) => (s.on.length > l.par ? `Clear with ${s.on.length} dogs, but ${l.par} would do. The busiest corner is not always needed.` : `${l.par} dogs. No two empty corners share a street, so no cat is missed.`),
        term: 'Vertex cover', idea: 'Choose the fewest points so that every link touches at least one. The points left out can have no link between them. Taking both ends of each uncovered link is never worse than twice the best.',
        formula: 'smallest cover + largest independent set = n', use: 'Where to put monitors, cameras or log collectors so that every connection is seen, and which records to remove so that all conflicts vanish.',
        breaks: 'Probes at the busiest spots can still leave quiet links unseen. List the links that no probe touches. Each one needs a probe at one of its ends.' },
    ],
    goal: (l) => [l.bed ? 'One dog may stay in bed. End all growling in the fewest moves.' : 'Two walkers. Swap as few dogs as you can until nobody growls.', 'Dogs that growl need different walkers. Hire as few as you can.', 'Pass each lead on to a later dog. Use the fewest leads.', 'Invite as many dogs as you can, with no growling.', 'Clear every street of cats with as few dogs as you can.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f };
        if (f === 2) l.walks = Array.from({ length: SIZES[2][step] }, () => { const a = rng.int(HOURS[0], HOURS[1] - 2); return [a, Math.min(HOURS[1], a + rng.int(2, 5))]; });
        else {
          const [n, links] = SIZES[f][step], plan = ODD.plan(rng, { n, links, x: 44, w: 272, y: 46, h: f === 4 ? 368 : 306 });
          l.spots = plan.spots; l.links = plan.links.map((k) => [k.a, k.b]);
        }
        l.looks = (l.walks || l.spots).map(() => rng.int(0, 47));
        if (!([this.fitPairs, this.fitWalkers, this.fitLeads, this.fitParty, this.fitCats][f].call(this, l, rng, step))) continue;
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.over && status.won && status.tips === 3) continue; }
        return l;
      }
    },
    // Share of careless games, one open move at a time, that still end with three coins.
    luck(l, rng, open, tries = 16) {
      let good = 0;
      for (let k = 0; k < tries; k++) { let s = this.init(l), can; while ((can = open(s)).length) s = this.act(l, s, rng.pick(can)); if (this.status(l, s).tips === 3) good++; }
      return good / tries;
    },
    // Dogs in reading order: the habit that must not be enough on its own.
    inRows: (l) => all(l).sort((a, b) => l.spots[a].y - l.spots[b].y || l.spots[a].x - l.spots[b].x),
    // How often three coins come from always making the move that quietens most at once.
    eager(l, rng, tries = 20) {
      let good = 0;
      for (let k = 0; k < tries; k++) {
        let s = this.init(l);
        while (s.used < l.par && (growls(l, s).length || (l.bed && s.bed === null))) {
          const next = all(l).flatMap((i) => (l.bed && s.bed === null ? [{ swap: i }, { bed: i }] : [{ swap: i }])).map((a) => this.act(l, s, a)).filter((t) => t !== s).map((t) => ({ t, n: growls(l, t).length })), low = Math.min(...next.map((o) => o.n));
          s = rng.pick(next.filter((o) => o.n === low)).t;
        }
        if (!growls(l, s).length && (!l.bed || s.bed !== null)) good++;
      }
      return good / tries;
    },
    fitPairs(l, rng, step) {
      // Grow a tree through the town and give every second dog the other side, so that only a few lines spoil it.
      const n = l.looks.length, half = [0], seen = [0]; half[0] = 0;
      for (const u of seen) for (const v of rng.shuffle(foes(l, u))) if (half[v] === undefined) { half[v] = 1 - half[u]; seen.push(v); }
      const odd = rng.shuffle(l.links.filter(([a, b]) => half[a] === half[b])); l.bed = step > 1; l.side = all(l).map(() => rng.int(0, 1));
      l.links = l.links.filter(([a, b]) => half[a] !== half[b]).concat(l.bed ? odd.slice(0, step - 1) : []);
      const ones = l.side.filter(Boolean).length; if (l.links.length < n - (step ? 0 : 1) || ones < 2 || ones > n - 2) return false;
      const start = this.init(l), best = calmest(l, start); l.par = best.moves;
      if (!l.bed) return l.par === [2, 3][step] && growls(l, start).length > 1 && (step ? this.eager(l, rng) <= 0.3 : this.eager(l, rng) >= 0.6);
      const works = all(l).filter((i) => swapsFor(l, l.side, i).total < Infinity), most = Math.max(...all(l).map((i) => foes(l, i).length));
      // The dog with most enemies is the tempting one to leave at home, and the wrong one.
      return swapsFor(l, l.side, null).total === Infinity && works.length <= 3 && l.par >= step + 1 && l.par <= step + 2 && !works.some((i) => foes(l, i).length === most) && this.eager(l, rng) <= 0.3;
    },
    fitWalkers(l, rng, step) {
      l.staff = 5; l.par = fewestWalkers(l, all(l).map(() => null)); if (l.par !== [2, 3, 3, 3][step] || all(l).some((i) => !foes(l, i).length)) return false;
      l.staff = l.par + 2; const near = (a, b) => l.links.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
      l.crowd = l.par === 2 || l.links.some(([a, b]) => all(l).some((c) => near(a, c) && near(b, c)));
      // Each dog in turn goes to the first walker who can take it. How many walkers does that end up with?
      const hire = (order) => { const who = all(l).map(() => null); for (const i of order) { let w = 0; while (foes(l, i).some((j) => who[j] === w)) w++; who[i] = w; } return hired(who).length; }, enemies = (i) => foes(l, i).length;
      // Most enemies first has to work, whichever of the equals goes first. Reading order and any old order must not.
      for (let k = 0; k < 40; k++) if (hire(rng.shuffle(all(l)).sort((a, b) => enemies(b) - enemies(a))) > l.par) return false;
      if (step && hire(this.inRows(l)) <= l.par) return false;
      let good = 0; for (let k = 0; k < 24; k++) if (hire(rng.shuffle(all(l))) <= l.par) good++;
      return good <= 24 * [1, 0.5, 0.4, 0.3][step];
    },
    fitLeads(l, rng, step) {
      l.par = outAt(l, peak(l));
      if (l.par !== [2, 3, 3, 3][step] || new Set(l.walks.map(String)).size < l.walks.length || Math.min(...l.walks.map((w) => w[0])) > 9 || Math.max(...l.walks.map((w) => w[1])) < 17) return false;
      return this.luck(l, rng, (s) => passes(l, s.next).map(([from, to]) => ({ from, to }))) <= [0.8, 0.45, 0.28, 0.16][step];
    },
    fitParty(l, rng, step) {
      l.par = biggest(l, all(l)).length; if (all(l).some((i) => !foes(l, i).length)) return false;
      if (step) { let s = this.init(l); for (const i of this.inRows(l)) s = this.act(l, s, { invite: i }); if (s.in.length === l.par) return false; }
      if (l.par < [3, 4, 5, 5][step] || this.luck(l, rng, (s) => free(l, s).map((invite) => ({ invite }))) > [0.6, 0.35, 0.25, 0.2][step]) return false;
      // Friendliest first must work here, whichever of the equals is taken.
      const tried = new Map(), works = (s) => {
        const left = free(l, s), of = (i) => foes(l, i).filter((j) => left.includes(j)).length, low = Math.min(...left.map(of)), key = left.join();
        if (!tried.has(key)) tried.set(key, left.length ? left.filter((i) => of(i) === low).every((i) => works({ in: [...s.in, i] })) : s.in.length === l.par);
        return tried.get(key);
      };
      return works(this.init(l));
    },
    fitCats(l, rng, step) {
      l.par = fewestDogs(l, { on: [] }).length; if (all(l).some((i) => !foes(l, i).length)) return false;
      return l.par >= [2, 3, 4, 5][step] && (step || l.par < 4) && this.luck(l, rng, (s) => all(l).filter((i) => cats(l, s).some((k) => l.links[k].includes(i))).map((post) => ({ post }))) <= [0.5, 0.3, 0.2, 0.15][step];
    },
    init(l) { return [() => ({ side: l.side.slice(), bed: null, used: 0 }), () => ({ who: all(l).map(() => null) }), () => ({ next: all(l).map(() => null) }), () => ({ in: [] }), () => ({ on: [] })][l.facet](); },

    // Actions: { swap } or { bed } a dog, { dog, walker }, { from, to } for a lead, { invite }, { post } a dog on a corner.
    act(l, s, a) {
      const f = l.facet, has = (i) => l.looks[i] !== undefined;
      if (f === 0) {
        if (has(a.swap) && a.swap !== s.bed) return { ...s, side: s.side.map((x, i) => (i === a.swap ? 1 - x : x)), used: s.used + 1 };
        return l.bed && has(a.bed) && a.bed !== s.bed ? { ...s, bed: a.bed, used: s.used + 1 } : s;
      }
      if (f === 1) return has(a.dog) && s.who[a.dog] === null && a.walker >= 0 && a.walker < l.staff && !foes(l, a.dog).some((j) => s.who[j] === a.walker) ? { who: s.who.map((w, i) => (i === a.dog ? a.walker : w)) } : s;
      if (f === 2) return passes(l, s.next).some(([x, y]) => x === a.from && y === a.to) ? { next: s.next.map((x, i) => (i === a.from ? a.to : x)) } : s;
      if (f === 3) return free(l, s).includes(a.invite) ? { in: [...s.in, a.invite] } : s;
      return has(a.post) && !s.on.includes(a.post) ? { on: [...s.on, a.post] } : s;
    },
    status(l, s) {
      const f = l.facet, coins = (extra) => (extra <= 0 ? 3 : extra === 1 ? 2 : 1);
      if (f === 0) { const over = !growls(l, s).length && (!l.bed || s.bed !== null); return { over, won: over, tips: over ? coins(s.used - l.par) : Math.max(1, coins(s.used + calmest(l, s).moves - l.par)), text: `${count(s.used, 'move')}, best is ${l.par}` }; }
      if (f === 1 && stranded(l, s.who) !== undefined) return { over: true, won: false, tips: 0, text: `${count(hired(s.who).length, 'walker')}, best is ${l.par}`, why: 'One dog growls at a dog with every walker. Nobody can take it.' };
      if (f === 1) { const over = !s.who.includes(null); return { over, won: over, tips: coins(fewestWalkers(l, s.who) - l.par), text: `${count(hired(s.who).length, 'walker')}, best is ${l.par}` }; }
      if (f === 2) { const now = l.looks.length - s.next.filter((x) => x !== null).length, over = !passes(l, s.next).length; return { over, won: over, tips: coins(now - mostPasses(l, s.next).length - l.par), text: `${count(now, 'lead')}, best is ${l.par}` }; }
      if (f === 3) { const left = free(l, s), over = !left.length; return { over, won: over, tips: coins(l.par - s.in.length - biggest(l, left).length), text: `${count(s.in.length, 'guest')}, best is ${l.par}` }; }
      const over = !cats(l, s).length; return { over, won: over, tips: coins(s.on.length + fewestDogs(l, s).length - l.par), text: `${count(s.on.length, 'dog')}, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      if (this.status(l, s).tips !== 3) return null;
      const f = l.facet;
      if (f === 0) { const { out, change } = calmest(l, s); return [...(out === null || out === s.bed ? [] : [{ bed: out }]), ...change.map((swap) => ({ swap }))]; }
      if (f === 1) { const plan = planWith(l, s.who, l.par); return all(l).filter((i) => s.who[i] === null).sort((a, b) => foes(l, b).length - foes(l, a).length).map((dog) => ({ dog, walker: plan[dog] })); }
      if (f === 2) return mostPasses(l, s.next);
      if (f === 3) return biggest(l, free(l, s)).map((invite) => ({ invite }));
      return fewestDogs(l, s).map((post) => ({ post }));
    },
    // The obvious way: calm the loudest dog, take dogs as they come, pass the lead to the first who can have it, start with the busiest corner. Chasing the loudest can go round for ever, so after six moves it settles the rest properly.
    naive(l) {
      const f = l.facet, moves = []; let s = this.init(l);
      const loud = () => { const hot = growls(l, s).flat(); return all(l).map((i) => ({ i, n: hot.filter((x) => x === i).length })).sort((a, b) => b.n - a.n)[0].i; };
      if (f === 0 && l.bed) { const bed = all(l).sort((a, b) => foes(l, b).length - foes(l, a).length)[0]; moves.push({ bed }); s = this.act(l, s, { bed }); }
      while (!this.status(l, s).over && moves.length < 24) {
        let a;
        if (f === 0) { const { out, change } = calmest(l, s); a = moves.length < 6 ? { swap: loud() } : out !== null && out !== s.bed ? { bed: out } : { swap: change[0] }; }
        if (f === 1) { const dog = s.who.indexOf(null); let walker = 0; while (foes(l, dog).some((j) => s.who[j] === walker)) walker++; a = { dog, walker }; if (walker >= l.staff) break; }
        if (f === 2) { const [from, to] = passes(l, s.next)[0]; a = { from, to }; }
        if (f === 3) a = { invite: free(l, s)[0] };
        if (f === 4) { const left = cats(l, s).map((k) => l.links[k]).flat(); a = { post: all(l).sort((x, y) => left.filter((i) => i === y).length - left.filter((i) => i === x).length || x - y)[0] }; }
        moves.push(a); s = this.act(l, s, a);
      }
      return moves;
    },

    // A dog's face. The look number picks coat, ears and patch; the mood picks the rest.
    face(K, look, mood, size = 44, x = 0, y = 0) {
      const coat = ['peach', 'paper', 'butter', 'lilac'][look % 4], ear = coat === 'paper' ? 'peach-d' : `${coat}-d`, ears = Math.floor(look / 4) % 4, patch = Math.floor(look / 16) % 3, P = K.path, C = K.circle, mad = mood === 'mad', nap = mood === 'nap', glad = mood === 'glad';
      const up = (m) => P(`M${-14 * m}-3 ${-14.5 * m}-21 ${-3 * m}-13Z`, ear), flop = (m) => P(`M${-9 * m}-14Q${-23 * m}-16 ${-20 * m} 4 ${-15 * m} 9 ${-11 * m} 0Z`, ear), bob = (m) => C(-12 * m, -11, 7, ear);
      const eye = (m) => (nap ? P(`M${m * 6 - 3} 0Q${m * 6} 3 ${m * 6 + 3} 0`, 'none', { stroke: 'on', 'stroke-width': 1.8, 'stroke-linecap': 'round' }) : C(m * 6, -1, 2.1, 'on'));
      const n = K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})`, 'aria-hidden': 'true' });
      n.append(...[ears === 0 ? [flop(1), flop(-1)] : ears === 1 ? [up(1), up(-1)] : ears === 2 ? [bob(1), bob(-1)] : [up(1), flop(-1)]].flat(),
        K.el('ellipse', { cx: 0, cy: 1, rx: 15.5, ry: 15, fill: coat }), P('M5-13.200A15.500 15 0 0 1 5 15.200 19 19 0 0 0 5-13.200Z', `${coat}-d`, { opacity: 0.7 }),
        ...(patch ? [C(patch === 1 ? -6 : 6, -1, 5.6, ear, { opacity: 0.75 })] : []), K.el('ellipse', { cx: 0, cy: 8, rx: 8, ry: 6, fill: coat === 'paper' ? 'paper-d' : 'paper' }), eye(-1), eye(1),
        K.el('ellipse', { cx: 0, cy: 4.6, rx: 3, ry: 2.2, fill: 'on' }),
        ...(mad ? [P('M-10-7-3-4M10-7 3-4', 'none', { stroke: 'on', 'stroke-width': 2.4, 'stroke-linecap': 'round' }), P('M-5 10H5L3.400 13 1.700 10.500 0 13-1.700 10.500-3.400 13Z', 'on')] : glad ? [P('M-4.500 8.500Q0 12 4.500 8.500', 'none', { stroke: 'on', 'stroke-width': 1.7, 'stroke-linecap': 'round' }), P('M-2.500 10.300H2.500V13a2.500 2.500 0 0 1-5 0Z', 'rose-d')] : [P('M-3 10Q0 11.500 3 10', 'none', { stroke: 'on', 'stroke-width': 1.7, 'stroke-linecap': 'round' })]));
      return n;
    },
    view(K, stage, l, act) { return l.facet === 2 ? this.viewLeads(K, stage, l, act) : this.viewTown(K, stage, l, act); },

    viewTown(K, stage, l, act) {
      const f = l.facet, { spots, links } = l, MATS = ['sage', 'sky', 'butter', 'rose', 'lilac'], FOOT = 418;
      const lines = K.g(), foot = K.g(), town = K.g(), top = K.g(); stage.append(lines, foot, town, top); top.style.pointerEvents = 'none'; lines.style.pointerEvents = 'none';
      let held = f === 1 ? 0 : null, now = null; // the walker in hand, or the bed when it has been tapped
      const zones = () => [{ id: 'bed', x: 180, y: FOOT, w: 110, h: 60 }];
      const dogs = spots.map((p, i) => {
        const n = K.g(p.x, p.y), name = f === 4 ? `Corner ${i + 1}` : `Dog ${i + 1}`; town.append(n);
        const tap = () => {
          if (f === 0) return act(held === 'bed' ? { bed: i } : { swap: i });
          if (f === 1) { const foe = foes(l, i).find((j) => now.who[j] === held && now.who[i] === null); if (foe !== undefined) { n.shake(260); dogs[foe].shake(260); } return act({ dog: i, walker: held }); }
          return act(f === 3 ? { invite: i } : { post: i });
        };
        return l.bed ? K.drag(n, { zones, onDrop: () => { if (now.bed === i) return false; act({ bed: i }); return true; }, onTap: tap, label: name }) : K.tap(n, tap, name);
      });
      const tag = (n, x, y, num) => n.append(K.circle(x, y + 1.5, 10.500, 'butter-d'), K.circle(x, y, 10.500, 'butter'), K.text(x, y, num, { size: 15, weight: 700, fill: 'on' }));
      const mat = (n, fill, r = 27) => n.append(K.circle(0, 3, r, `${fill}-d`), K.circle(0, 0, r, fill));
      const crook = ([x1, y1], [x2, y2], gap = 29) => { // a jagged line for a growl
        const len = Math.hypot(x2 - x1, y2 - y1), dx = (x2 - x1) / len, dy = (y2 - y1) / len, steps = Math.max(3, Math.round((len - gap * 2) / 9)); let d = '';
        for (let k = 0; k <= steps; k++) { const t = gap + (len - gap * 2) * k / steps, off = k === 0 || k === steps ? 0 : k % 2 ? 5.500 : -5.500; d += `${k ? 'L' : 'M'}${x1 + dx * t - dy * off} ${y1 + dy * t + dx * off}`; }
        return d;
      };
      const at = (i) => [spots[i].x, spots[i].y];
      const cat = (x, y) => K.g(x, y, K.path('M-11-3-12-14-4-9H4L12-14 11-3Z', 'lilac-d'), K.el('ellipse', { cx: 0, cy: -1, rx: 11.500, ry: 9.500, fill: 'lilac-d' }), K.circle(-4.200, -2, 2.600, 'butter'), K.circle(4.200, -2, 2.600, 'butter'), K.circle(-4.200, -2, 1, 'on'), K.circle(4.200, -2, 1, 'on'), K.path('M-1.500 2H1.500L0 3.600Z', 'rose'));
      const hat = (n) => n.append(K.path('M-9-15 1-36 10-14Q0-19-9-15Z', 'rose'), K.path('M1-36 10-14Q7-16 4-16.500Z', 'rose-d'), K.circle(1, -36, 3.600, 'butter'));

      const bed = K.g(180, FOOT), staff = [];
      if (f === 0) {
        [0, 1].forEach((w) => { const g = K.g(l.bed ? 52 + w * 256 : 104 + w * 152, FOOT); foot.append(g); mat(g, MATS[w], 29); g.append(K.person(w + 1, 0, 2, 46)); tag(g, 21, 19, w + 1); staff.push(g); });
        if (!l.bed) foot.append(K.path('M158 410H202M194 402l8 8-8 8M202 428H158M166 420l-8 8 8 8', 'none', { stroke: 'soft', 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        else { foot.append(bed); K.tap(bed, () => { held = held === 'bed' ? null : 'bed'; K.sfx('tap'); paint(now); }, 'Dog bed'); }
      }
      if (f === 1) for (let w = 0; w < l.staff; w++) { const g = K.g(180 + (w - (l.staff - 1) / 2) * 66, FOOT); foot.append(K.tap(g, () => { held = w; K.sfx('tap'); paint(now); }, `Walker ${w + 1}`)); staff.push(g); }

      const paint = (s) => {
        now = s; K.clear(lines);
        const hot = f === 0 ? growls(l, s) : [], over = job.status(l, s).over, left = f === 3 ? free(l, s) : [], open = f === 4 ? cats(l, s) : [];
        links.forEach(([a, b], k) => {
          const A = at(a), B = at(b);
          if (f === 4) { const seen = !open.includes(k); lines.append(K.line(...A, ...B, seen ? 'butter' : 'paper-d', 15), K.line(...A, ...B, seen ? 'butter-d' : 'paper', 2.4, { 'stroke-dasharray': '7 8' })); if (!seen) lines.append(cat((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)); return; }
          if (f === 0 && (s.bed === a || s.bed === b)) return;
          const mad = hot.some((h) => h[0] === a && h[1] === b), done = f === 1 ? s.who[a] !== null && s.who[b] !== null : f === 3 ? !(left.includes(a) && left.includes(b)) : !mad;
          if (mad) lines.append(K.path(crook(A, B), 'none', { stroke: 'bad', 'stroke-width': 4.500, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
          else if (f === 0 || done) lines.append(K.line(...A, ...B, 'line', 3, { 'stroke-dasharray': '1 9', opacity: f === 3 ? 0.35 : 0.75 }));
          else lines.append(K.path(crook(A, B), 'none', { stroke: 'line', 'stroke-width': 3.4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
        });
        dogs.forEach((n, i) => {
          K.clear(n); n.at(...at(i)); n.style.opacity = 1; n.append(K.circle(0, 0, 28, 'transparent')); const look = l.looks[i];
          if (f === 0) {
            if (s.bed === i) { n.at(180, FOOT - 6); n.append(this.face(K, look, 'nap', 42), K.text(28, -17, 'z', { size: 18, weight: 700, fill: 'ink' })); return; }
            mat(n, MATS[s.side[i]]); n.append(this.face(K, look, hot.some((h) => h.includes(i)) ? 'mad' : 'glad', 46)); tag(n, 20, 19, s.side[i] + 1);
          }
          if (f === 1) { const w = s.who[i]; mat(n, w === null ? 'paper' : MATS[w]); n.append(this.face(K, look, w === null ? 'mad' : 'glad', 46)); if (w !== null) tag(n, 20, 19, w + 1); }
          if (f === 3) { const inside = s.in.includes(i), waits = left.includes(i); if (inside) mat(n, 'butter'); else if (waits) mat(n, 'paper'); else n.style.opacity = 0.42; n.append(this.face(K, look, inside ? 'glad' : waits ? 'calm' : 'nap', waits || inside ? 46 : 38)); if (inside) hat(n); }
          if (f === 4) { const on = s.on.includes(i); if (on) { mat(n, 'butter', 26); n.append(this.face(K, look, 'glad', 46)); } else { mat(n, 'paper', 21); n.append(K.el('g', { opacity: 0.9 }, K.el('ellipse', { cx: 0, cy: 5, rx: 6.500, ry: 5.500, fill: 'paper-d' }), K.circle(-7.500, -2, 2.800, 'paper-d'), K.circle(-2.800, -6.500, 2.800, 'paper-d'), K.circle(2.800, -6.500, 2.800, 'paper-d'), K.circle(7.500, -2, 2.800, 'paper-d'))); } }
        });
        if (l.bed) { K.clear(bed); if (held === 'bed') bed.append(K.rect(-61, -35, 122, 66, 'none', 33, { stroke: 'butter-d', 'stroke-width': 4.500 })); bed.append(K.el('ellipse', { cx: 0, cy: 8, rx: 54, ry: 20, fill: 'rose-d' }), K.el('ellipse', { cx: 0, cy: 2, rx: 54, ry: 20, fill: 'rose' }), K.el('ellipse', { cx: 0, cy: 0, rx: 41, ry: 13, fill: 'paper' })); if (s.bed === null) bed.append(K.text(0, 0, 'bed', { size: 16, fill: 'on' })); }
        if (f === 1) staff.forEach((g, w) => { K.clear(g); const mine = s.who.includes(w); g.append(K.rect(-31, -34, 62, 68, 'transparent')); if (held === w && !over) g.append(K.circle(0, 0, 33, 'none', { stroke: 'ink', 'stroke-width': 3.500 })); const inner = K.el('g', { opacity: mine || held === w ? 1 : 0.5 }); g.append(inner); mat(inner, MATS[w], 27); inner.append(K.person(w + 1, 0, 2, 44)); tag(inner, 20, 18, w + 1); });
        if (f === 3) { // the party table, one place for every guest who could come
          K.clear(foot); foot.append(K.rect(20, FOOT + 6, 320, 30, 'peach-d', 10), K.rect(20, FOOT, 320, 28, 'peach', 10)); const gap = Math.min(50, 300 / (l.par + 1)), x = (k) => 180 + (k - l.par / 2) * gap;
          for (let k = 0; k < l.par; k++) { const i = s.in[k]; if (i === undefined) foot.append(K.circle(x(k), FOOT - 6, 17, 'well', { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 5' })); else foot.append(this.face(K, l.looks[i], 'glad', 40, x(k), FOOT - 8)); foot.append(K.el('ellipse', { cx: x(k), cy: FOOT + 14, rx: 14, ry: 5, fill: 'paper' })); }
          foot.append(K.art('cake', x(l.par), FOOT - 6, 44));
        }
      };
      return {
        async draw(s, prev, a) {
          if (!prev) { if (f === 0) held = null; return paint(s); }
          const over = job.status(l, s).over;
          if (f === 0) { held = null; paint(s); K.sfx('place'); await (dogs[a.swap ?? a.bed]).pop(240); if (growls(l, s).length > growls(l, prev).length) { K.sfx('no'); await Promise.all([...new Set(growls(l, s).flat())].filter((i) => foes(l, a.swap ?? a.bed).includes(i)).map((i) => dogs[i].shake(240))); } }
          if (f === 1) { paint(s); K.sfx(hired(s.who).length > hired(prev.who).length ? 'coin' : 'place'); staff[a.walker].pop(200); await dogs[a.dog].pop(240); }
          if (f === 3) { const gone = free(l, prev).filter((i) => i !== a.invite && !free(l, s).includes(i)); paint(s); K.sfx(gone.length > 2 ? 'no' : 'place'); await Promise.all([dogs[a.invite].pop(260), ...gone.map((i) => dogs[i].shake(300))]); }
          if (f === 4) { // the cats on those streets run for it
            const ran = cats(l, prev).filter((k) => !cats(l, s).includes(k)); paint(s); K.sfx(ran.length ? 'whoosh' : 'soft'); dogs[a.post].pop(220);
            await Promise.all(ran.map(async (k) => { const [p, q] = links[k].map(at), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, len = Math.hypot(q[0] - p[0], q[1] - p[1]), c = cat(x, y); top.append(c); c.fade(0, 420); await c.move(x - (q[1] - p[1]) / len * 46, y + (q[0] - p[0]) / len * 46, 420); c.remove(); }));
          }
          if (over && !job.status(l, s).won) { const i = stranded(l, s.who); K.sfx('no'); await Promise.all([dogs[i], ...staff].map((n) => n.shake(420))); } else if (over) { // everyone goes for a walk, one group after the other
            K.sfx('good'); const parts = f === 0 ? [0, 1].map((w) => all(l).filter((i) => s.side[i] === w && i !== s.bed)) : f === 1 ? hired(s.who).map((w) => all(l).filter((i) => s.who[i] === w)) : [f === 3 ? s.in : s.on];
            for (const part of parts) await Promise.all(part.map(async (i) => { const [x, y] = at(i); await dogs[i].move(x, y - 12, 130); await dogs[i].move(x, y, 150); }));
          }
          return undefined;
        },
        where: (s, a) => (a.bed !== undefined ? [{ drag: [at(a.bed), [180, FOOT]] }] : a.dog !== undefined ? [{ tap: [staff[a.walker].x0, FOOT] }, { tap: at(a.dog) }] : [{ tap: at(a.swap ?? a.invite ?? a.post) }]),
      };
    },

    // The day as a timeline: one bar for each dog, and a string where a lead goes from one dog to the next.
    viewLeads(K, stage, l, act) {
      const n = l.looks.length, TOP = 36, high = Math.min(84, 352 / n), LEFT = 22, unit = 316 / (HOURS[1] - HOURS[0]), x = (t) => LEFT + (t - HOURS[0]) * unit, y = (i) => TOP + (352 - high * n) / 2 + high * (i + 0.5), thick = Math.min(52, high - 9);
      const back = K.g(), over = K.g(), strings = K.g(), rows = K.g(), foot = K.g(); stage.append(back, over, strings, rows, foot);
      for (let t = HOURS[0]; t <= HOURS[1]; t += 1) back.append(K.line(x(t), TOP - 4, x(t), TOP + 356, 'line', t % 2 ? 1 : 1.6, { opacity: t % 2 ? 0.18 : 0.38 }));
      const clock = K.g(); back.append(clock);
      let held = null, now = null;
      const bars = l.walks.map((w, i) => {
        const g = K.g((x(w[0]) + x(w[1])) / 2, y(i)); rows.append(g);
        return K.tap(g, () => {
          if (held !== null && held !== i && passes(l, now.next).some(([a, b]) => a === held && b === i)) return act({ from: held, to: i });
          held = held === i || !passes(l, now.next).some(([a]) => a === i) ? null : i; K.sfx(held === null ? 'no' : 'tap'); if (held === null) g.shake(200); return paint(now);
        }, `Dog ${i + 1}, out from ${w[0]} to ${w[1]}`);
      });
      const chains = (s) => { const heads = all(l).filter((i) => !s.next.includes(i)); return heads.map((h) => { const line = [h]; while (s.next[line[line.length - 1]] !== null) line.push(s.next[line[line.length - 1]]); return line; }); };
      const showTime = (t) => { K.clear(over); const k = outAt(l, t), px = x(t) + unit / 2; over.append(K.rect(px - unit / 2, TOP - 4, unit, 360, 'butter', 6, { opacity: 0.62 }), K.rect(Math.max(10, Math.min(286, px - 32)), 4, 64, 26, 'butter', 13), K.text(Math.max(42, Math.min(318, px)), 17, `${k} out`, { size: 16, weight: 700, fill: 'on' })); };
      const paint = (s) => {
        now = s; const lines = chains(s), long = lines.filter((c) => c.length > 1), tint = {}; long.forEach((c, k) => c.forEach((i) => { tint[i] = K.PASTELS[[3, 4, 1, 5, 0, 2][k % 6]]; }));
        const done = !passes(l, s.next).length, takers = held === null ? [] : passes(l, s.next).filter(([a]) => a === held).map(([, b]) => b), givers = passes(l, s.next).map(([a]) => a);
        K.clear(strings); K.clear(clock); K.clear(over); if (!done) for (let t = HOURS[0]; t <= HOURS[1]; t += 2) clock.append(K.text(x(t), 18, `${t}:00`, { size: 14, weight: 500, fill: 'soft' }));
        s.next.forEach((b, a) => { if (b === null) return; const x1 = x(l.walks[a][1]) - 5, x2 = x(l.walks[b][0]) + 5, y1 = y(a), y2 = y(b), m = (y1 + y2) / 2; strings.append(K.path(`M${x1} ${y1}C${x1 + 26} ${m} ${x2 - 26} ${m} ${x2} ${y2}`, 'none', { stroke: `${tint[a]}-d`, 'stroke-width': 6, 'stroke-linecap': 'round' })); });
        bars.forEach((g, i) => {
          const w = (l.walks[i][1] - l.walks[i][0]) * unit - 4, fill = tint[i] || 'paper', big = Math.min(46, thick + 5, w - 22); K.clear(g);
          g.append(K.rect(-w / 2, -high / 2, w, high, 'transparent'));
          if (held === i || takers.includes(i)) g.append(K.rect(-w / 2 - 3.500, -thick / 2 - 3.500, w + 7, thick + 9, 'none', 15, { stroke: held === i ? 'ink' : 'butter-d', 'stroke-width': held === i ? 3.500 : 4.500 }));
          const inner = K.el('g', { opacity: held !== null && held !== i && !takers.includes(i) ? 0.45 : 1 }); g.append(inner);
          inner.append(K.rect(-w / 2, -thick / 2 + 3, w, thick, `${fill}-d`, 12), K.rect(-w / 2, -thick / 2, w, thick, fill, 12), this.face(K, l.looks[i], 'glad', big, -w / 2 + big / 2 + 1, -1));
          // A loop at the end of the bar: this dog's lead has not been passed on yet.
          if (s.next[i] === null) inner.append(K.circle(w / 2 - 11, 0, 5.500, 'none', { stroke: givers.includes(i) ? 'on' : `${fill}-d`, 'stroke-width': 2.600 }));
        });
        K.clear(foot); foot.append(K.rect(20, 406, 320, 9, 'peach-d', 4.500), K.rect(20, 403, 320, 9, 'peach', 4.500)); // the lead rack
        const gap = 300 / n; for (let k = 0; k < n; k++) { const out = k < lines.length, cx = 180 + (k - (n - 1) / 2) * gap, c = out ? (lines[k].length > 1 ? `${tint[lines[k][0]]}-d` : 'soft') : 'line'; foot.append(K.el('g', { opacity: out ? 1 : 0.35 }, K.circle(cx, 407, 3.600, 'on'), K.path(`M${cx} 408C${cx - 14} 424 ${cx - 9} 440 ${cx} 440S${cx + 14} 424 ${cx} 408`, 'none', { stroke: c, 'stroke-width': 4.200, 'stroke-linecap': 'round', ...(out ? {} : { 'stroke-dasharray': '1 7' }) }), out ? K.rect(cx - 3, 438, 6, 9, 'on', 2) : null)); }
        if (done) showTime(peak(l));
      };
      return {
        async draw(s, prev, a) {
          held = null; if (!prev) return paint(s);
          paint(s); K.sfx('place'); await Promise.all([bars[a.from].pop(200), bars[a.to].pop(240)]);
          if (!passes(l, s.next).length) { // run the day and stop at its busiest hour
            const top = peak(l); for (let t = HOURS[0]; t < HOURS[1]; t++) { showTime(t); l.walks.forEach((w, i) => { if (w[0] === t) bars[i].pop(180); }); if (t === top) K.sfx('coin'); await K.wait(t === top ? 420 : 110); }
            showTime(top); K.sfx('good');
          }
          return undefined;
        },
        where: (s, a) => [{ tap: [x(l.walks[a.from][1]) - 16, y(a.from)] }, { tap: [x(l.walks[a.to][0]) + 20, y(a.to)] }],
      };
    },
  };
  ODD.job(job);
}
})();
