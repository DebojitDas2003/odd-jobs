// Market Square
(() => {
// Day Pack: a see-through bag where every kilo takes the same room. Get the most stars into the space there is.
{
  const { ODD } = globalThis;
  // Every picture with its own main colour, so that it never sits on a band of the same colour.
  const HUE = { radio: 'rose', book: 'sage', sandwich: 'butter', camera: 'lilac', umbrella: 'sky', cup: 'rose', cake: 'rose', shoe: 'sky', phone: '', flower: 'rose', bread: 'peach', clock: 'lilac', bell: 'butter' };
  const THINGS = Object.keys(HUE);
  let panes = 0;
  const upTo = (n) => [...Array(n).keys()];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const kilos = (l, list) => sum(list.map((i) => l.things[i].kg)), stars = (l, list) => sum(list.map((i) => l.things[i].stars));
  const starsWord = (n) => `${n} ${n === 1 ? 'star' : 'stars'}`;

  // Best way to add things that are not in the bag yet, trying every group of them.
  const bestExtra = (l, inside) => {
    const rest = upTo(l.things.length).filter((i) => !inside.includes(i)), room = l.limit - kilos(l, inside); let best = [];
    for (let m = 1; m < 1 << rest.length; m++) { const pick = rest.filter((_, k) => m >> k & 1); if (kilos(l, pick) <= room && stars(l, pick) > stars(l, best)) best = pick; }
    return best;
  };
  // Most stars for every size of bag when each thing may be used again and again.
  const ladder = (l, size, start = [0]) => { const t = start.slice(); for (let k = t.length; k <= size; k++) t[k] = Math.max(l.things.some((x) => x.kg === 1) ? 0 : t[k - 1], ...l.things.filter((x) => x.kg <= k).map((x) => t[k - x.kg] + x.stars)); return t; };
  const perKilo = (l) => upTo(l.things.length).sort((a, b) => l.things[b].stars / l.things[b].kg - l.things[a].stars / l.things[a].kg);
  // Richest jar first until the bag is full.
  const pourBest = (l, left, room) => { let got = 0; for (const i of perKilo(l)) { const kg = Math.min(left[i], room); got += kg * l.things[i].rate; room -= kg; } return got; };
  // How far apart two bags end up, and the closest that carrying more across can bring them.
  const apart = (l, over) => Math.abs(l.total - 2 * kilos(l, over));
  const closest = (l, over) => { const rest = upTo(l.things.length).filter((i) => !over.includes(i)); let best = Infinity, set = over; for (let m = 0; m < 1 << rest.length; m++) { const pick = [...over, ...rest.filter((_, k) => m >> k & 1)], d = apart(l, pick); if (d < best) { best = d; set = pick; } } return { best, set }; };

  const job = {
    id: 'bag',
    facets: [
      { nudge: 'What else would fit in the room the biggest one takes?',
        aha: (l, s) => { const got = stars(l, s.in), top = Math.max(...l.things.map((t) => t.stars)); return got < l.par ? `${starsWord(got)}, and ${l.par} would fit. One big thing can push out two good ones.` : s.in.some((i) => l.things[i].stars === top) ? `${starsWord(got)} in ${l.limit} kg. The mix counted, not each thing alone.` : `The thing with ${top} stars stayed at home, and the bag still earned ${got}.`; },
        term: '0/1 knapsack', idea: 'Each thing is in or out, and the total must stay within a limit. The most valuable thing can block a better pair. So compare both ways: the best with it, and the best without it.',
        formula: 'best(i, w) = max(best(i−1, w), vᵢ + best(i−1, w−wᵢ))', use: 'Choosing features for a release, ads for a break, or files for a limited download all have this shape.',
        breaks: 'The table grows with the size of the limit, not just the number of things. A limit counted in bytes or cents explodes, so round to coarser units first.' },
      { nudge: (l) => (l.plain ? 'How many stars is a single kilo worth in each jar?' : 'A taller block means more stars in that kilo.'),
        aha: (l, s) => (s.got >= l.par ? 'The richest kilos went in, and only one jar had to be split.' : `${starsWord(s.got)}, and ${l.par} would fit. A big jar is not always a rich one.`),
        term: 'Fractional knapsack', idea: 'When things can be split, sort them by value per unit and pour until full. At most one ends up split. Greedy is exactly right here, though it fails when things must stay whole.',
        formula: 'order by value ÷ weight', use: 'Spending a fixed budget of processor time, network traffic or ad money on whatever returns the most per unit.',
        breaks: 'The ranking is only as good as the ratio. With a start-up cost for each item, or items that cannot be split, the result can be far off.' },
      { nudge: 'A sign sits under a finished bag. Add that bag to the thing shown.',
        aha: (l, s) => { const best = ladder(l, l.limit), good = s.got.filter((v, k) => k && v === best[k]).length; return good === l.limit ? `${l.limit} bags, and each was a finished smaller one plus one thing.` : `${good} of ${l.limit} bags at their best. A weak small bag can hurt bigger ones.`; },
        term: 'Bottom-up dynamic programming', idea: 'Solve the smallest sizes first and keep every answer. Each bigger size then needs one look back for each item, so the work is sizes times items instead of every combination.',
        formula: 'work = sizes × items', use: 'Comparing two texts, laying out paragraphs and planning database joins are all filled in from small to large.',
        breaks: 'Wrong answers come from reading a cell before it is filled, or from a missing base case. Check the order of the loop and what size zero holds.' },
      { nudge: 'Empty room earns nothing. Which mix leaves the least of it?',
        aha: (l, s) => { const got = stars(l, s.in); return got >= l.par ? `Always taking the best per kilo earns ${l.big}. Your mix earned ${got}.` : `${starsWord(got)}, and ${l.par} would fit. The best thing per kilo can leave a gap.`; },
        term: 'Unbounded knapsack', idea: 'When you may take any number of each thing, value per kilo is only a guide. Close to the limit, a mix that fills the space can beat it. Let every size build on smaller sizes.',
        formula: 'best(n) = max of best(n − wᵢ) + vᵢ', use: 'Cutting steel, cloth or timber to length, loading pallets of a few types, and choosing machine sizes for a cluster.',
        breaks: 'In a one-row table, walking the sizes upwards reuses an item and walking down uses it once. If an item turns up twice by mistake, the inner loop runs the wrong way.' },
      { nudge: (l) => `Each bag should be close to ${Math.floor(l.total / 2)} kg. What adds up to that?`,
        aha: (l, s) => { const d = apart(l, s.over), w = kilos(l, s.over); return d <= l.par ? `${l.total - w} and ${w} kg. ${l.big > l.par ? `Sharing out the heaviest first ends ${l.big} kg apart.` : l.par ? 'An odd total cannot get any closer.' : 'You found the group that makes half.'}` : `${d} kg apart, and ${l.par} was possible. Look for a group that makes ${l.par ? 'nearly ' : ''}half.`; },
        term: 'Partition problem', idea: 'Splitting into equal halves means finding a group that adds up to half the total. No fast method is known for every case, but listing all reachable sums works while the numbers are small.',
        formula: 'target = total ÷ 2', use: 'Balancing files over two disks, jobs over two workers, or a test suite over two machines.',
        breaks: 'Heaviest first is quick, but the fuller side can end up a sixth above the best split. If one worker always finishes late, look for a few huge jobs.' },
    ],
    goal: (l) => [`Pack the most stars. The bag holds ${l.limit} kg.`, `Get the most stars into ${l.limit} kg. Part of a jar is fine.`, 'Get the most stars into every bag. Each builds on a smaller one.',
      `Most stars in ${l.limit} kg. Take as many of each as you like.`, 'Share the load so that both bags weigh the same, or nearly.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const n = [[3, 4, 5, 6], [3, 4, 5, 5], [2, 3, 3, 4], [2, 3, 3, 4], [4, 5, 6, 8]][f][step], pics = rng.sample(THINGS, n), l = { facet: f };
        if (f === 0) {
          l.things = pics.map((art) => ({ art, kg: rng.int(2, 5 + step), stars: rng.int(2, 9 + step) })); l.limit = rng.int([6, 8, 10, 12][step], [7, 9, 12, 14][step]);
          if (l.things.some((t) => t.kg > l.limit) || sum(l.things.map((t) => t.kg)) < l.limit * 1.35 || new Set(l.things.map((t) => t.stars)).size < n) continue;
          l.best = bestExtra(l, []).sort((a, b) => a - b); l.par = stars(l, l.best);
          // Neither the most stars first nor the best per kilo first may be enough.
          const fill = (order) => { const got = []; for (const i of order) if (kilos(l, got) + l.things[i].kg <= l.limit) got.push(i); return stars(l, got); };
          if (fill(upTo(n).sort((a, b) => l.things[b].stars - l.things[a].stars)) >= l.par || (step > 1 && fill(perKilo(l)) >= l.par) || l.best.length < 2) continue;
        }
        if (f === 1) {
          const rates = rng.sample(step < 3 ? [2, 3, 4, 5, 6, 8] : [3, 4, 5, 6, 7], n);
          l.things = pics.map((_, i) => { const kg = rng.int(2, 8); return { kg, rate: rates[i], stars: kg * rates[i] }; }); l.limit = [6, 9, 11, 13][step];
          const kg = l.things.map((t) => t.kg); if (sum(kg) < l.limit + 3 || new Set(l.things.map((t) => t.stars)).size < n) continue;
          l.par = pourBest(l, kg, l.limit); const all = perKilo(l); let room = l.limit, whole = 0; while (kg[all[whole]] <= room) room -= kg[all[whole++]];
          if (!room || whole < 1 + (step > 1)) continue;
          if (step === 3) l.plain = true; // the last one shows only the numbers
        }
        if (f === 2) {
          l.limit = 5 + step; const kg = [1, ...rng.sample([2, 3, 4, 5], n - 1).sort()]; let up = rng.int(1, 2);
          l.things = pics.map((art, i) => { if (i) up += rng.int(2, 6); return { art, kg: kg[i], stars: up }; });
          const t = ladder(l, l.limit); l.par = sum(t);
          const used = new Set(); for (let k = 1; k <= l.limit; k++) { const ways = upTo(n).filter((i) => kg[i] <= k && t[k - kg[i]] + l.things[i].stars === t[k]); if (ways.length === 1) used.add(ways[0]); }
          if (used.size < n) continue; // every thing has its moment
        }
        if (f === 3) {
          l.limit = rng.int([8, 11, 15, 18][step], [10, 14, 18, 22][step]); const kg = rng.sample([3, 4, 5, 6, 7, 8], n);
          l.things = pics.map((art, i) => ({ art, kg: kg[i], stars: Math.round(kg[i] * (1.3 + rng() * 0.8)) }));
          l.par = ladder(l, l.limit)[l.limit]; let room = l.limit; l.big = 0; for (const i of perKilo(l)) while (l.things[i].kg <= room) { room -= l.things[i].kg; l.big += l.things[i].stars; }
          if (l.big >= l.par || new Set(l.things.map((t) => t.stars)).size < n || new Set(l.things.map((t) => t.stars / t.kg)).size < n || new Set(this.solve(l)).size < 2 || this.solve(l).length < [2, 3, 3, 4][step]) continue;
        }
        if (f === 4) {
          l.things = pics.map((art) => ({ art, kg: rng.int(2, 9 + step * 2), stars: 0 })); l.total = kilos(l, upTo(n)); const { best, set } = closest(l, []); l.par = best; l.best = set.slice().sort((a, b) => a - b);
          if (best > 1 || new Set(l.things.map((t) => t.kg)).size < n - (step > 2)) continue;
          if (upTo(1 << n).filter((m) => apart(l, upTo(n).filter((i) => m >> i & 1)) === best).length > [2, 2, 2, 4][step]) continue;
        }
        if (f === 4) l.big = apart(l, this.naive(l).slice(0, -1));
        // Tapping down or up the list, over and over, must not be enough either.
        if (step && (f === 0 || f === 3) && [upTo(n), upTo(n).reverse()].some((order) => { let s = this.init(l); for (let round = 0; round < 9; round++) for (const i of order) if (!s.in.includes(i) || f === 3) s = this.act(l, s, i); return stars(l, s.in) >= l.par; })) continue;
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.won && status.tips === 3) continue; }
        return l;
      }
    },
    init: (l) => [{ in: [], done: false }, { left: l.things.map((t) => t.kg), bag: [], got: 0, room: l.limit }, { got: [0], how: [-1] }, { in: [] }, { over: [], done: false }][l.facet],

    // An action is the number of a thing (pack it, pour it, stack it, carry it across), or 'go' for the big button.
    act(l, s, i) {
      const f = l.facet; if (this.status(l, s).over) return s;
      if (i === 'go') return (f === 0 && s.in.length) || (f === 4 && s.over.length) ? { ...s, done: true } : s;
      const t = l.things[i]; if (!t) return s;
      if (f === 0 && s.in.includes(i)) return { ...s, in: s.in.filter((x) => x !== i) };
      if (f === 0 || f === 3) return kilos(l, s.in) + t.kg <= l.limit ? { ...s, in: [...s.in, i] } : s;
      if (f === 1) { const kg = Math.min(s.left[i], s.room); if (!kg) return s; return { left: s.left.map((x, k) => (k === i ? x - kg : x)), bag: [...s.bag, [i, kg]], got: s.got + kg * t.rate, room: s.room - kg }; }
      if (f === 2) { const k = s.got.length; return t.kg <= k ? { got: [...s.got, s.got[k - t.kg] + t.stars], how: [...s.how, i] } : s; }
      return { ...s, over: s.over.includes(i) ? s.over.filter((x) => x !== i) : [...s.over, i] };
    },
    status(l, s) {
      const f = l.facet, coins = (v) => (v >= l.par ? 3 : v >= l.par * 0.88 ? 2 : 1), say = (v) => `${starsWord(v)}, best is ${l.par}`;
      if (f === 0) { const now = stars(l, s.in); return { over: s.done, won: s.done, tips: s.done ? coins(now) : 3, text: say(now) }; } // taking things out is free until the zip
      if (f === 1) return { over: !s.room, won: !s.room, tips: coins(s.got + pourBest(l, s.left, s.room)), text: say(s.got) };
      if (f === 2) {
        const best = ladder(l, l.limit), over = s.got.length > l.limit, end = ladder(l, l.limit, s.got), weak = end.filter((v, k) => v < best[k]).length;
        return { over, won: over, tips: weak ? (weak < 3 ? 2 : 1) : 3, text: over ? `${l.limit - weak} of ${l.limit} bags at their best` : `${s.got.length - 1} of ${l.limit} bags packed` };
      }
      if (f === 3) { const now = stars(l, s.in), room = l.limit - kilos(l, s.in), over = !l.things.some((t) => t.kg <= room); return { over, won: over, tips: coins(now + ladder(l, room)[room]), text: say(now) }; }
      const d = apart(l, s.over);
      return { over: s.done, won: s.done, tips: !s.done || d <= l.par ? 3 : d <= l.par + 3 ? 2 : 1, text: `${d} kg apart, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      const f = l.facet, out = [];
      if (f === 0) return [...s.in.filter((i) => !l.best.includes(i)), ...l.best.filter((i) => !s.in.includes(i)), 'go'];
      if (f === 4) { const other = upTo(l.things.length).filter((i) => !l.best.includes(i)), swap = (set) => upTo(l.things.length).filter((i) => set.includes(i) !== s.over.includes(i)); return [...[swap(l.best), swap(other)].sort((a, b) => a.length - b.length)[0], 'go']; }
      if (this.status(l, s).tips < 3) return null;
      if (f === 1) { let { room } = s; for (const i of perKilo(l)) if (s.left[i] && room) { out.push(i); room -= Math.min(room, s.left[i]); } return out; }
      if (f === 2) { const t = ladder(l, l.limit); for (let k = s.got.length; k <= l.limit; k++) out.push(l.things.findIndex((x) => x.kg <= k && t[k - x.kg] + x.stars === t[k])); return out; }
      let room = l.limit - kilos(l, s.in); const t = ladder(l, room);
      for (;;) { while (room && t[room - 1] === t[room]) room--; const i = l.things.findIndex((x) => x.kg <= room && t[room - x.kg] + x.stars === t[room]); if (i < 0) return out; out.push(i); room -= l.things[i].kg; }
    },
    // The obvious way: most stars first, the fullest-looking jar first, the starriest thing that fits, the best per kilo, the heaviest to the lighter side.
    naive(l) {
      const f = l.facet, order = upTo(l.things.length).sort((a, b) => l.things[b].stars - l.things[a].stars), out = [];
      if (f === 1) return order;
      if (f === 2) return upTo(l.limit).map((k) => order.find((i) => l.things[i].kg <= k + 1));
      let room = l.limit;
      if (f === 0) { for (const i of order) if (l.things[i].kg <= room) { room -= l.things[i].kg; out.push(i); } return [...out, 'go']; }
      if (f === 3) { for (const i of perKilo(l)) while (l.things[i].kg <= room) { room -= l.things[i].kg; out.push(i); } return out; }
      let a = 0, b = 0; for (const i of upTo(l.things.length).sort((x, y) => l.things[y].kg - l.things[x].kg)) if (a <= b) a += l.things[i].kg; else { b += l.things[i].kg; out.push(i); }
      return [...out, 'go'];
    },

    view(K, stage, l, act) {
      const f = l.facet, T = K.text, n = l.things.length, tones = [], tone = (i) => tones[i], name = (i) => (f === 1 ? `Jar ${i + 1}` : `The ${l.things[i].art}`);
      const COLOURS = ['butter', 'sky', 'rose', 'lilac', 'sage', 'peach'];
      l.things.forEach((t, i) => { const free = COLOURS.filter((c) => c !== HUE[t.art]); tones.push(free.sort((a, b) => tones.filter((c) => c === a).length - tones.filter((c) => c === b).length || COLOURS.indexOf(a) - COLOURS.indexOf(b))[0]); });
      const star = (x, y, v, size = 40) => K.el('g', { transform: `translate(${x} ${y})` }, K.art('star', 0, 0, size), T(0, size * 0.04, v, { size: Math.max(13, Math.min(18, size * 0.42)), weight: 800, fill: 'on' }));
      const blocks = (x, y, k, w, h = 11) => { const b = Math.min(12, w / k); return upTo(k).map((q) => K.rect(x + q * b, y, b - 2, h, 'peach-d', 2.5)); };
      // A see-through backpack: straps, a body, a window and a flap. x,y is the middle of its foot.
      const pack = (x, foot, w, h, c = 'sage') => K.el('g', {},
        K.path(`M${x - w * 0.2} ${foot - h - 8}v-9a${w * 0.2} 14 0 0 1 ${w * 0.4} 0v9`, 'none', { stroke: `${c}-d`, 'stroke-width': Math.max(4, w * 0.055) }),
        K.rect(x - w / 2, foot - h - 9, w, h + 20, `${c}-d`, Math.min(20, w * 0.16)), K.rect(x - w / 2, foot - h - 13, w, h + 20, c, Math.min(20, w * 0.16)));

      // ---- 1, 2 and 4: one big bag and a shelf of things ---------------------------------------
      if (f === 0 || f === 1 || f === 3) {
        const go = f === 0, foot = go ? 378 : 432, H = go ? 284 : 338, u = H / l.limit, bx = 86, bw = 116, rowH = Math.min(n < 3 ? 172 : 122, (go ? 384 : 432) / n), shelfTop = 12 + ((go ? 384 : 432) - rowH * n) / 2;
        const back = K.g(), inner = K.g(), lid = K.g(), shelf = K.g(), air = K.g(), pane = K.el('g', { 'clip-path': `url(#bag-window${++panes})` }, inner);
        // Whatever drops in is only seen through the window.
        stage.append(K.el('clipPath', { id: `bag-window${panes}` }, K.rect(bx - bw / 2, foot - H, bw, H, 'paper', 6)), back, pane, lid, shelf, air);
        back.append(pack(bx, foot, 146, H), K.rect(bx - bw / 2, foot - H, bw, H, 'paper', 6));
        for (let k = 1; k < l.limit; k++) back.append(K.line(bx - bw / 2, foot - k * u, bx - bw / 2 + (k % 5 ? 9 : 18), foot - k * u, 'paper-d', 2));
        const label = K.g(bx, 28); stage.append(label);
        const rows = l.things.map((_, i) => { const g = K.g(258, shelfTop + rowH * (i + 0.5)); shelf.append(g); return K.tap(g, () => act(i), name(i)); });
        let button; if (go) { button = K.btn({ x: 180, y: 424, w: 160, label: 'Zip it up', on: () => act('go') }); stage.append(button); }
        const stack = (s) => (f === 1 ? s.bag : s.in.map((i) => [i, l.things[i].kg]));
        const jar = (i, kg, h) => { const w = h * 0.72, full = (h - 14) * (kg / 8), g = K.el('g', {}); g.append(K.rect(-w / 2, -h / 2 + 8, w, h - 8, 'well', 9, { stroke: 'line', 'stroke-width': 2 }), kg ? K.rect(-w / 2 + 3, h / 2 - 3 - full, w - 6, full, tone(i), 6) : null, K.rect(-w / 2 + 2, -h / 2, w - 4, 9, `${tone(i)}-d`, 3)); return g; };
        const band = (i, kg, own) => {
          const h = kg * u, g = K.g(0, 0), v = f === 1 ? kg * l.things[i].rate : l.things[i].stars;
          g.append(K.rect(-bw / 2 + 2, -h + 1.5, bw - 4, h - 2, `${tone(i)}-d`, 6), K.rect(-bw / 2 + 2, -h + 1, bw - 4, h - Math.min(4, h * 0.16), tone(i), 6));
          if (f !== 1 && h > 15) g.append(K.art(l.things[i].art, own ? -26 : 0, -h / 2 - 1, Math.min(46, h - 4)));
          if (own && h > 15) g.append(star(f === 1 ? 0 : 28, -h / 2 - 1, v, Math.min(42, Math.max(24, h - 2)))); return g;
        };
        const paintBag = (s, list = stack(s), last = null) => {
          K.clear(inner); let y = foot; list.forEach(([i, kg], k) => { const g = band(i, kg, !s.done && (last === null || k < list.length - 1)).at(bx, y); inner.append(g); inner.last = g; y -= kg * u; });
          return y;
        };
        const paintShelf = (s) => l.things.forEach((t, i) => {
          const g = rows[i], packed = f === 0 && s.in.includes(i), kg = f === 1 ? s.left[i] : t.kg, room = l.limit - sum(stack(s).map((x) => x[1])), fits = packed || (f === 1 ? kg > 0 && room > 0 : kg <= room);
          K.clear(g); const face = K.el('g', { class: 'face' }), w = 184, h = rowH - (f === 3 ? 16 : 8), c = tone(i); g.append(face);
          if (packed) face.append(K.rect(-w / 2, -h / 2, w, h, 'well', 14, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '6 6' }), K.el('g', { opacity: 0.4 }, K.art(t.art, -51, 0, Math.min(54, h * 0.74))), T(26, 0, 'in the bag', { size: 16, fill: 'soft' }));
          else {
            // Things that never run out lie on a small pile of the same card.
            for (const d of f === 3 ? [10, 5] : []) face.append(K.rect(-w / 2 + d, -h / 2 + 4 + d, w - 2 * d, h, 'paper-d', 14, { stroke: 'line', 'stroke-width': 1.5 }));
            face.append(K.rect(-w / 2, -h / 2 + 4, w, h, 'paper-d', 14), K.rect(-w / 2, -h / 2, w, h, 'paper', 14), K.rect(-w / 2 + 5, -h / 2 + 9, 5, h - 18, c, 2.5));
            face.append(f === 1 ? K.el('g', { transform: 'translate(-52 0)', class: 'glass' }, jar(i, kg, Math.min(74, h * 0.82))) : K.art(t.art, -51, 0, Math.min(54, h * 0.74)));
            // In a jar a block is one kilo and its height is the stars in it, so the size of the lot is what the jar earns.
            const tall = f === 1 && !l.plain ? t.rate * Math.min(5.2, (rowH / 2 - 12) / 8) : 11;
            if (kg) face.append(...(l.plain ? [] : blocks(-19, -tall - (f === 1 ? 0 : 5), kg, f === 1 ? kg * 7.25 : 58, tall)), T(-19, l.plain ? 0 : f === 1 ? 14 : 9, `${kg} kg`, { size: 17, weight: 700, fill: 'on', anchor: 'start' }), star(64, 0, f === 1 ? kg * t.rate : t.stars, 48)); else face.append(T(20, 0, 'empty', { size: 16, fill: 'on' }));
          }
          g.style.opacity = fits ? 1 : 0.4;
        });
        // Only the glass being poured from, so that the numbers beside it do not flicker.
        const jars = (i, kg) => rows[i].querySelector('.glass')?.replaceChildren(jar(i, kg, Math.min(74, (rowH - 8) * 0.82)));
        const paintLabel = (s) => { K.clear(label); label.append(T(0, 0, `${sum(stack(s).map((x) => x[1]))} of ${l.limit} kg`, { size: 20, weight: 700 })); if (button) button.set({ dim: !s.in.length || s.done }); };
        const zip = (s) => { K.clear(lid); if (s.done) lid.append(...[78, 72].map((d) => K.path(`M${bx - 73} ${foot - H + 7}q0-20 20-20h106q20 0 20 20v${d - 20}q0 26-26 26h-94q-26 0-26-26Z`, d > 75 ? 'sage-d' : 'sage')), K.rect(bx - 9, foot - H + 72, 18, 24, 'butter', 5), star(bx, foot - H + 30, stars(l, s.in), 62)); };
        const paint = (s) => { paintBag(s); paintShelf(s); paintLabel(s); zip(s); };
        return {
          async draw(s, prev, i) {
            if (!prev) return paint(s);
            if (i === 'go') { paintBag(s); zip(s); lid.at(0, -30); lid.fade(1, 0); K.sfx('whoosh'); await lid.move(0, 0, 260); K.sfx('coin'); await K.wait(300); return paint(s); }
            if (f === 1) { // a stream from the jar while the bag fills up
              const [, kg] = s.bag.at(-1), y0 = foot - (l.limit - prev.room) * u, steps = 7, x1 = rows[i].x0 - 72, y1 = rows[i].y0 - 14; K.sfx('whoosh');
              for (let k = 1; k <= steps; k++) {
                const part = (kg * k) / steps, left = prev.left.map((x, j) => (j === i ? x - part : x)), y2 = y0 - part * u, up = (64 - (y1 + y2) / 8) / 0.75; K.clear(air);
                if (k < steps) air.append(K.path(`M${x1} ${y1}C${x1 - 2} ${up} ${bx + 8} ${up} ${bx + 6} ${y2}`, 'none', { stroke: tone(i), 'stroke-width': 9, 'stroke-linecap': 'round' }));
                paintBag(s, [...prev.bag, [i, part]], true); jars(i, left[i]); await K.wait(52);
              }
              K.clear(air); paint(s); K.sfx(s.room ? 'place' : 'good'); if (!s.room) await K.wait(320); return undefined;
            }
            // Over the edge of the bag, then down behind the window; back to the shelf when it is taken out.
            const out = s.in.length < prev.in.length, shelfAt = [rows[i].x0 - 51, rows[i].y0], mouth = [bx, foot - H - 14], flying = K.g(...(out ? mouth : shelfAt), K.art(l.things[i].art, 0, 0, 46));
            K.sfx(out ? 'soft' : 'tap'); if (out) paintBag(s); else paint(s); const g = inner.last, y = g?.y0; if (!out) g.at(bx, foot - H);
            air.append(flying); await flying.move(...(out ? shelfAt : mouth), 160); K.clear(air); if (out) return paint(s);
            await g.move(bx, y, 170); K.sfx('place');
            if (f === 3 && job.status(l, s).over) await K.wait(200);
            return undefined;
          },
          where: (s, i) => [{ tap: i === 'go' ? [180, 424] : [258, shelfTop + rowH * (i + 0.5)] }],
        };
      }

      // ---- 3: a staircase of bags, each made from a smaller one -------------------------------
      if (f === 2) {
        const N = l.limit, pitch = 340 / (N + 0.72), cx = (k) => 10 + (k ? pitch * (k + 0.22) : pitch * 0.36), base = 288, u = Math.min(42, 214 / N), w = pitch - 6, inside = w - 8;
        const bagsG = K.g(), signs = K.g(), shelf = K.g(), tw = Math.min(110, 340 / n); stage.append(bagsG, signs, shelf);
        const tx = (i) => 180 + (i - (n - 1) / 2) * tw;
        const tiles = l.things.map((t, i) => { const g = K.g(tx(i), 394), W = tw - 8; shelf.append(K.tap(g, () => act(i), name(i))); g.append(K.el('g', { class: 'face' }, K.rect(-W / 2, -56, W, 116, 'paper-d', 14), K.rect(-W / 2, -60, W, 116, 'paper', 14), K.rect(-W / 2 + 10, -60, W - 20, 6, tone(i), 3), K.art(t.art, -W * 0.22, -24, 38), star(W * 0.24, -24, t.stars, 38), ...blocks(-Math.min(12, (W - 14) / t.kg) * t.kg / 2 + 1, 7, t.kg, W - 14), T(0, 36, `${t.kg} kg`, { size: 17, weight: 700, fill: 'on' }))); return g; });
        // Everything inside bag k, from the bottom up.
        const list = (s, k) => { const out = []; for (let at = k; at > 0; at -= l.things[s.how[at]].kg) out.push(s.how[at]); return out.reverse(); };
        const bands = (items) => { const g = K.g(); let y = 0; for (const i of items) { const h = l.things[i].kg * u; g.append(K.rect(-inside / 2, y - h + 1, inside, h - 1.5, `${tone(i)}-d`, 5), K.rect(-inside / 2, y - h + 1, inside, h - 4, tone(i), 5), h > 14 ? K.art(l.things[i].art, 0, y - h / 2, Math.min(inside - 2, h - 5)) : null); y -= h; } return g; };
        const paint = (s, hide = -1) => {
          [bagsG, signs].forEach(K.clear); const now = s.got.length;
          bagsG.append(K.line(10, base + 9, 350, base + 9, 'line', 3), K.rect(cx(0) - pitch * 0.26, base + 1, pitch * 0.52, 6, 'sage-d', 3), star(cx(0), base - 18, 0, 30));
          for (let k = 1; k <= N; k++) {
            const h = k * u, ready = k <= now && now <= N; const g = K.el('g', { opacity: k > now ? 0.4 : 1 }, pack(cx(k), base, w, h, k === now ? 'butter' : 'sage'), K.rect(cx(k) - inside / 2, base - h, inside, h, 'paper', 5)); bagsG.append(g);
            if (s.got[k] !== undefined && k !== hide) bagsG.append(bands(list(s, k)).at(cx(k), base), star(cx(k), base - h - 24, s.got[k], Math.min(44, pitch + 4)));
            else if (ready || k === hide) bagsG.append(T(cx(k), base - h / 2, '?', { size: 24, weight: 800, fill: 'on' }));
          }
          // A sign under a smaller bag shows which thing would go on top of it.
          if (now <= N) l.things.forEach((t, i) => { if (t.kg > now) return; const x = cx(now - t.kg); signs.append(K.path(`M${x - 6} ${base + 18}l6-7 6 7Z`, `${tone(i)}-d`), K.rect(x - 14, base + 17, 28, 26, tone(i), 8), K.art(t.art, x, base + 30, 23)); });
          tiles.forEach((g, i) => { g.style.opacity = now > N || l.things[i].kg <= now ? 1 : 0.4; });
        };
        return {
          async draw(s, prev, i) {
            if (!prev) return paint(s);
            const k = prev.got.length, from = k - l.things[i].kg; paint(s, k); K.clear(signs); K.sfx('tap');
            // The smaller bag is copied over first, then the new thing drops on top of it.
            if (from) { const copy = bands(list(prev, from)).at(cx(from), base); stage.append(copy); await copy.move(cx(k), base, 260); }
            const top = bands([i]).at(tx(i), 370); stage.append(top); await top.move(cx(k), base - from * u, 260); K.sfx('place');
            [...stage.children].slice([...stage.children].indexOf(shelf) + 1).forEach((x) => x.remove()); paint(s);
            if (s.got.length > N) { K.sfx('good'); await K.wait(300); }
            return undefined;
          },
          where: (s, i) => [{ tap: [tx(i), 394] }],
        };
      }

      // ---- 5: two bags on a balance ----------------------------------------------------------------
      const rows = n > 6 ? 4 : 3, cellH = Math.min(68, 216 / rows), SX = [94, 266], beam = K.g(), sides = [K.g(), K.g()], tags = [K.g(), K.g()], shelf = K.g(); stage.append(beam, ...sides, ...tags, shelf);
      const footY = 366, tilt = (s) => { const d = (2 * kilos(l, s.over) - l.total) / l.total; return Math.sign(d) * Math.min(18, 4 + Math.abs(d) * 22) * (d ? 1 : 0); };
      const button = K.btn({ x: 180, y: 424, w: 160, label: 'That is fair', on: () => act('go') }); stage.append(button);
      sides.forEach((g, k) => g.append(pack(0, 0, 164, 262, k ? 'sky' : 'sage'), K.rect(-74, -222, 148, 222, 'paper', 10)));
      const at = (s, i) => { const right = s.over.includes(i), mates = upTo(n).filter((x) => s.over.includes(x) === right), k = mates.indexOf(i), t = tilt(s) * (right ? 1 : -1); return [SX[+right] - 36 + (k % 2) * 72, footY - 3 - cellH * (Math.floor(k / 2) + 0.5) + t]; };
      const heavy = Math.max(...l.things.map((t) => t.kg));
      const pieces = l.things.map((t, i) => { const g = K.g(...at(job.init(l), i)), h = cellH - 6, a = 22 + 14 * (t.kg / heavy); g.append(K.el('g', { class: 'face' }, K.rect(-34, -h / 2 + 3, 68, h, `${tone(i)}-d`, 11), K.rect(-34, -h / 2, 68, h, tone(i), 11), K.art(t.art, -15, 0, Math.min(a, h - 8)), T(16, h > 50 ? -h * 0.11 : 0, t.kg, { size: h > 50 ? 20 : 22, weight: 800, fill: 'on' }), h > 50 ? T(16, h * 0.24, 'kg', { size: 14, weight: 500, fill: 'on' }) : null)); shelf.append(g); return K.tap(g, () => act(i), `${name(i)}, ${t.kg} kilos`); });
      const drawBeam = (t) => { K.clear(beam); beam.append(K.path('M168 62 180 26 192 62Z', 'line'), K.line(SX[0], 38 - t, SX[1], 38 + t, 'ink', 6), K.circle(180, 38, 7, 'butter', { stroke: 'ink', 'stroke-width': 3 }), K.line(SX[0], 38 - t, SX[0], 88 - t, 'ink', 3), K.line(SX[1], 38 + t, SX[1], 88 + t, 'ink', 3)); };
      const settle = (s, ms) => {
        const t = tilt(s), w = kilos(l, s.over), go = (g, x, y) => (ms ? g.move(x, y, ms) : g.at(x, y)); drawBeam(t);
        [l.total - w, w].forEach((kg, k) => { const y = footY + (k ? t : -t); go(sides[k], SX[k], y); go(tags[k], SX[k], y - 245); K.clear(tags[k]); tags[k].append(T(0, 0, `${kg} kg`, { size: 21, weight: 800, fill: 'on' })); });
        pieces.forEach((g, i) => go(g, ...at(s, i))); button.set({ dim: !s.over.length || s.done });
      };
      return {
        async draw(s, prev, i) {
          if (!prev) return settle(s, 0);
          if (i === 'go') { const even = apart(l, s.over) <= l.par; K.sfx(even ? 'coin' : 'no'); button.set({ dim: true }); await Promise.all(sides.map((g) => (even ? g.pop(300) : g.shake(300)))); await K.wait(200); return undefined; }
          K.sfx('tap'); shelf.append(pieces[i]); settle(s, 300); await K.wait(310); K.sfx('place'); return undefined;
        },
        where: (s, i) => [{ tap: i === 'go' ? [180, 424] : at(s, i) }],
      };
    },
  };
  ODD.job(job);
}
})();
(() => {
// Exact Change: every coin is a hop along a board of numbered squares. Land on the price in as few hops as you can.
{
  const { ODD } = globalThis;
  const ITEMS = ['cake', 'bread', 'cup', 'book', 'flower', 'shoe', 'umbrella', 'radio', 'clock', 'sock'];
  const coinsWord = (n) => `${n} ${n === 1 ? 'coin' : 'coins'}`;
  const ones = (n) => { let c = 0; for (; n; n >>= 1) c += n & 1; return c; };
  const parts = (l, n) => l.coins.filter((c) => n & c).reverse();

  // Fewest hops from every square to the price. Hopping back is only allowed when the shop gives coins back.
  const hops = (l) => {
    const far = Array(l.size + 1).fill(Infinity), todo = [l.price]; far[l.price] = 0;
    for (const at of todo) for (const c of l.coins) for (const from of l.facet === 4 ? [at - c, at + c] : [at - c]) if (from >= 0 && from <= l.size && far[from] === Infinity) { far[from] = far[at] + 1; todo.push(from); }
    return far;
  };
  const biggestFirst = (l, from = l.start) => { const out = []; let at = from; while (at < l.price) { const c = l.coins.filter((x) => x <= l.price - at).at(-1); out.push(c); at += c; } return out; };

  // Which prices a purse can pay, as one bit for each price.
  const pays = (coins) => coins.reduce((bits, c) => bits | (bits << c), 1);
  const all = (l) => 2 ** (l.size + 1) - 1;
  const full = (l, bits) => ((bits & all(l)) >>> 0) === all(l);
  // The shortest shopping list that finishes a purse.
  const topUp = (l, purse) => {
    const seek = (bits, from, left) => {
      if (full(l, bits)) return [];
      if (!left) return null;
      for (let i = from; i >= 0; i--) { const rest = seek((bits | (bits << l.coins[i])) & all(l), i, left - 1); if (rest) return [l.coins[i], ...rest]; }
      return null;
    };
    for (let n = 0; ; n++) { const list = seek(pays(purse) & all(l), l.coins.length - 1, n); if (list) return list.sort((a, b) => a - b); }
  };
  const ways = (l) => { let n = 0; const go = (bits, from, left) => { if (!left) { n += full(l, bits) ? 1 : 0; return; } for (let i = from; i >= 0; i--) go((bits | (bits << l.coins[i])) & all(l), i, left - 1); }; go(1, l.coins.length - 1, l.par); return n; };
  // Coins still to move for the customers who are left, starting from what lies on the tray.
  const moves = (l, s) => l.prices.slice(s.turn).reduce((o, p) => ({ at: p, n: o.n + ones(o.at ^ p) }), { at: s.pos, n: 0 }).n;

  const job = {
    id: 'change',
    facets: [
      { nudge: 'Which is the biggest coin that still fits?',
        aha: (l, s) => (s.used.length === l.par ? (s.used.every((c, i) => !i || c <= s.used[i - 1]) ? `The biggest coin that fits, every time. ${coinsWord(l.par)} did it.` : `${coinsWord(l.par)}, the fewest there is. The big ones covered most of the ground.`) : `${coinsWord(s.used.length)}, and ${l.par} would do. Big coins cover more ground.`),
        term: 'Greedy choice', idea: 'Take the biggest step that still fits and never look back. It is fast and simple, and for ordinary coins it always gives the fewest.',
        formula: 'next coin = largest coin ≤ what is left', use: 'Making change, Huffman coding, booking the most meetings and Dijkstra all commit to the best next step.',
        breaks: 'It is only right for some problems, and it fails quietly on the others. Compare it with brute force on small cases before you trust it.' },
      { nudge: 'Land on a marked square. One coin finishes from there.',
        aha: (l, s) => (s.used.length === l.par ? `Always taking the biggest coin would need ${l.big}. You found a way with ${l.par}.` : `${coinsWord(s.used.length)}, and ${l.par} would do. A big coin can leave an awkward gap.`),
        term: 'Coin change by dynamic programming', idea: 'When the biggest step can spoil the rest, find the best answer for every smaller amount once and build on it. The best is one coin more than the best square one coin away.',
        formula: 'best(n) = 1 + min of best(n − coin)', use: 'Splitting an order into pack sizes, breaking text into lines and comparing two files all fill in a table of smaller answers.',
        breaks: 'Plain recursion asks the same small question thousands of times and seems to hang. Store each answer, or fill the table from small to large.' },
      { nudge: (l) => (l.prices.length > 1 ? 'Leave what is already right. Which coins really have to change?' : 'Start with the biggest coin that fits. What is left then?'),
        aha: (l, s) => { const p = l.prices.at(-1), sum = `${p} is ${parts(l, p).join(' + ')} and nothing else.`; return l.prices.length > 1 && s.moved === l.par ? `${sum} Only what differed moved.` : sum; },
        term: 'Binary numbers', idea: 'Each place is worth twice the one before. With one coin of each there is exactly one way to make any amount, so a number is just a list of which coins are down.',
        formula: '13 = 8 + 4 + 1 = 1101₂', use: 'Permission flags, feature bits and subnet masks pack many yes-or-no values into one integer. XOR shows which ones differ.',
        breaks: 'One bit more than the type can hold wraps round or turns negative. JavaScript bit operators keep only 32 bits, so check the width first.' },
      { nudge: 'Look at the first dark price. Which coin reaches it and lights the most?',
        aha: (l, s) => (s.used.length === l.par ? `Each coin about doubled what you could pay. ${coinsWord(l.par)} reach ${l.size}.` : `${coinsWord(s.used.length)}, and ${l.par} would do. Look for the coin that lights the most.`),
        term: 'Powers of two cover a range', idea: 'Each new coin can at most double what you can reach. So make it one more than all the others together. That is why k coins reach 2ᵏ − 1 and no further.',
        formula: 'k coins reach at most 2ᵏ − 1', use: 'Sizing an id: 8 bits give 256 values, 32 bits give 4.3 billion. Memory allocators and histograms use sizes that double, so a few of them cover a wide range.',
        breaks: 'The range runs out and inserts start to fail. A signed 32-bit key ends at 2,147,483,647, so check how close your biggest table is.' },
      { nudge: 'Hop past the price, then take a coin back.',
        aha: (l, s) => { const back = s.used.filter((c) => c < 0).length; return s.used.length === l.par ? `${s.used.length - back} paid, ${back} back. Only paying would take ${coinsWord(l.big)}.` : `${coinsWord(s.used.length)}, and ${l.par} would do. Going past and back is often shorter.`; },
        term: 'Signed digits and balanced ternary', idea: 'Letting a digit be minus one shortens many sums: 19 is 20 − 1. With 1, 3, 9 and 27, one of each on either side reaches every amount up to 40.',
        formula: 'k weights 1, 3, 9… reach (3ᵏ − 1) / 2', use: 'Booth multiplication in processors and fast elliptic curve signatures use minus digits to skip additions.',
        breaks: 'It only pays when going back costs no more than going forward. Count the cost of an undo or a subtraction before you plan around it.' },
    ],
    goal: (l) => [l.start ? `The price is ${l.start}. Give change from ${l.price} in the fewest coins.` : `Pay ${l.price} with the fewest coins.`, `Pay ${l.price} with the fewest of these odd coins.`,
      l.prices?.length > 1 ? 'Show each price on the tray. Move as few coins as you can.' : `Show ${l.prices?.[0]} on the tray. You have one of each coin.`,
      `Buy the fewest coins that can pay every price up to ${l.size}.`, `Pay ${l.price}. The shop can give coins back. Use the fewest coins.`][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f, start: 0, item: rng.pick(ITEMS) };
        if (f === 0) {
          l.coins = [[1, 2, 5], [1, 2, 5, 10, 20], [1, 5, 10, 25], [1, 2, 5, 10, 20, 50]][step];
          const gap = step === 0 ? rng.int(6, 9) : step === 1 ? rng.int(31, 49) : step === 2 ? rng.int(56, 74) : rng.int(76, 98);
          l.price = step < 2 ? gap : 100; l.start = l.price - gap; l.size = [10, 50, 100, 100][step];
        }
        if (f === 1) {
          const [lo, hi, top, n] = [[6, 10, 6, 3], [11, 18, 10, 4], [19, 30, 13, 4], [32, 50, 18, 4]][step];
          l.coins = [1, ...rng.sample(Array.from({ length: top - 2 }, (_, i) => i + 3), n - 1).sort((a, b) => a - b)]; l.price = rng.int(lo, hi); l.size = l.price;
        }
        if (f === 2) {
          const [n, people] = [[4, 1], [4, 2], [5, 3], [6, 3]][step], top = 2 ** n - 1;
          l.coins = Array.from({ length: n }, (_, i) => 2 ** i); l.size = top; l.prices = Array.from({ length: people }, () => rng.int(Math.ceil(top * 0.3), top - 1));
          l.par = moves(l, { pos: 0, turn: 0 });
          if (new Set(l.prices).size < people || ones(l.prices[0]) < 2 || l.par > 12 || l.par < [3, 4, 7, 9][step]) continue;
          if (l.prices.some((p, i) => i && ones(p ^ l.prices[i - 1]) < 2)) continue;
        }
        if (f === 3) {
          l.size = [7, 15, 30, rng.int(24, 30)][step];
          const twos = [1, 2, 4, 8, 16].filter((c) => c <= l.size), n = step ? 7 : 5, odd = Array.from({ length: [5, 10, 16, 15][step] }, (_, i) => i + 1).filter((c) => !twos.includes(c));
          l.coins = (step < 3 ? [...twos, ...rng.sample(odd, n - twos.length)] : [1, 2, ...rng.sample([3, ...odd], 5)]).sort((a, b) => a - b);
          if (new Set(l.coins).size < n) continue;
          l.par = topUp(l, []).length;
          if (step === 3 && (l.par !== 5 || ways(l) > 3)) continue;
        }
        if (f === 4) {
          l.coins = [[1, 5, 10], [1, 5, 10, 20], [1, 3, 9, 27], rng.pick([[1, 4, 16], [1, 6, 15], [1, 7, 20], [1, 5, 12]])][step];
          l.price = step === 0 ? rng.pick([9, 14]) : rng.int(17, 48); l.size = Math.min(60, Math.ceil((l.price + l.coins.at(-1) * 0.6) / 10) * 10);
        }
        if (l.price) {
          l.par = hops(l)[l.start]; l.big = biggestFirst(l).length;
          if (f === 0 && l.par < [3, 4, 5, 6][step]) continue;
          if (f === 1 && (l.big < l.par + (step > 1 ? 2 : 1) || l.par < [2, 2, 3, 4][step] || l.par > [2, 3, 4, 5][step] || this.solve(l).filter((a) => a.pay === 1).length > 1)) continue;
          if (f === 4 && (l.big < l.par + (step === 1 ? 3 : 2) || l.par < [2, 2, 3, 4][step] || l.par > 5)) continue;
          if (f === 4 && step > 1 && this.solve(l).filter((a) => a.back).length < step - 1) continue;
        }
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.won && status.tips === 3) continue; }
        return l;
      }
    },

    // `used` is every coin in the order it was used, minus for a coin that came back.
    init: (l) => (l.facet === 2 ? { pos: 0, turn: 0, moved: 0 } : { pos: l.start, used: [] }),
    // Actions: { pay } a coin, take one { back }, { flip } a coin on or off the tray, { buy } a coin for the purse.
    act(l, s, a) {
      const kind = a && Object.keys(a)[0], c = a?.[kind];
      if (!l.coins.includes(c) || this.status(l, s).over) return s;
      if (l.facet === 2) { if (kind !== 'flip') return s; const pos = s.pos ^ c; return { pos, turn: s.turn + (pos === l.prices[s.turn] ? 1 : 0), moved: s.moved + 1 }; }
      if (l.facet === 3) return kind === 'buy' ? { ...s, used: [...s.used, c] } : s;
      if (kind !== 'pay' && !(kind === 'back' && l.facet === 4)) return s;
      const step = kind === 'back' ? -c : c, pos = s.pos + step;
      return pos < 0 || pos > (l.facet === 4 ? l.size : l.price) ? s : { pos, used: [...s.used, step] };
    },
    status(l, s) {
      const coins = (extra, slack) => (extra <= 0 ? 3 : extra <= slack ? 2 : 1);
      if (l.facet === 2) { const over = s.turn === l.prices.length, rest = over ? 0 : moves(l, s); return { over, won: over, tips: coins(s.moved + rest - l.par, 2), text: `${s.moved} moved, best is ${l.par}` }; }
      const over = l.facet === 3 ? full(l, pays(s.used)) : s.pos === l.price, rest = over ? 0 : l.facet === 3 ? topUp(l, s.used).length : hops(l)[s.pos];
      return { over, won: over, tips: coins(s.used.length + rest - l.par, 1), text: `${coinsWord(s.used.length)}, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      const out = [];
      if (l.facet === 2) { let at = s.pos; if (s.moved + moves(l, s) > l.par) return null; for (const p of l.prices.slice(s.turn)) { for (const flip of [...l.coins].reverse()) if ((at ^ p) & flip) out.push({ flip }); at = p; } return out; }
      if (l.facet === 3) { const list = topUp(l, s.used); return s.used.length + list.length > l.par ? null : list.map((buy) => ({ buy })); }
      const far = hops(l); let at = s.pos; if (s.used.length + far[at] > l.par) return null;
      while (at !== l.price) {
        const step = [...l.coins].reverse().flatMap((c) => (l.facet === 4 ? [c, -c] : [c])).find((c) => far[at + c] === far[at] - 1);
        out.push(step > 0 ? { pay: step } : { back: -step }); at += step;
      }
      return out;
    },
    // The obvious way: tens and ones, the biggest coin first, a clean tray for every customer, and one coin of each size.
    naive(l) {
      if (l.facet === 0) { const m = l.coins.includes(10) ? 10 : 2, gap = l.price - l.start; return [...Array(Math.floor(gap / m)).fill({ pay: m }), ...Array(gap % m).fill({ pay: 1 })]; }
      if (l.facet === 2) { let at = 0; return l.prices.flatMap((p) => { const out = [...parts(l, at), ...parts(l, p)].map((flip) => ({ flip })); at = p; return out; }); }
      if (l.facet === 3) { const list = []; for (let i = 0; !full(l, pays(list)); i++) list.push(l.coins[Math.min(i, l.coins.length - 1)]); return list.map((buy) => ({ buy })); }
      return biggestFirst(l).map((pay) => ({ pay }));
    },

    view(K, stage, l, act) {
      const f = l.facet, T = K.text, two = f === 2 || f === 4, tone = (c) => ['sky', 'rose', 'sage', 'lilac', 'peach', 'butter'][l.coins.indexOf(Math.abs(c)) % 6];
      const cols = f === 2 || f === 3 ? (l.size < 16 ? 4 : l.size < 31 ? 6 : 8) : l.size <= 10 || l.size === 20 ? 5 : l.size <= 18 ? 6 : l.size <= 30 ? 8 : 10;
      const rows = Math.ceil(l.size / cols), cw = Math.min(82, 340 / cols), high = two ? 228 : 250, ch = Math.min(100, high / rows), top = (two ? 100 : 92) + (high - rows * ch) / 2;
      const cell = (v) => [180 + ((v - 1) % cols - (cols - 1) / 2) * cw, top + ch * (Math.floor((v - 1) / cols) + 0.5)];
      const spot = (v) => (v ? cell(v) : [cell(1)[0] - cw / 2 + 17, top - 13]);
      const head = K.g(), grid = K.g(), pile = K.g(), till = K.g(), token = K.g(); stage.append(head, grid, till, pile, token);

      // A coin: a darker rim, a face and its value.
      const coin = (c, r, more = {}) => {
        const t = tone(c), g = K.el('g', more);
        g.append(K.circle(r * 0.05, r * 0.13, r, `${t}-d`), K.circle(0, 0, r, t), K.circle(0, 0, r * 0.78, 'none', { stroke: `${t}-d`, 'stroke-width': Math.max(1.4, r * 0.07) }), T(0, 0, c < 0 ? `−${-c}` : c, { size: Math.max(13, Math.round(r * 0.78)), weight: 800, fill: 'on' }));
        return g;
      };
      const tag = (x, y, n, w = 58) => K.el('g', { transform: `translate(${x} ${y})` }, K.path(`M${-w / 2} 0 ${-w / 2 + 13}-19H${w / 2 - 5}q5 0 5 5V17q0 5-5 5H${-w / 2 + 13}Z`, 'butter-d'), K.path(`M${-w / 2}-3 ${-w / 2 + 13}-22H${w / 2 - 5}q5 0 5 5V11q0 5-5 5H${-w / 2 + 13}Z`, 'butter'), K.circle(-w / 2 + 11, -3, 3, 'stage'), T(5, -3, n, { size: 22, weight: 800, fill: 'on' }));

      // ---- the till at the bottom ---------------------------------------------------------------
      const n = l.coins.length, pitch = (two ? 316 : 336) / n, size = (i) => Math.min(pitch / 2 - (two ? 2 : 4), two ? 23 : 31) - (n - 1 - i) * (two || n > 5 ? 0.8 : 1.6), x0 = f === 4 ? 40 : f === 2 ? 22 : 12;
      const at = (c, row = 1) => [x0 + ((f === 4 ? 308 : two ? 316 : 336) / n) * (l.coins.indexOf(c) + 0.5), two ? (row ? 422 : 364) : 399];
      if (two) till.append(K.rect(10, 342, 340, 52, f === 2 ? 'soft' : 'peach-d', 14), K.rect(10, 340, 340, 50, f === 2 ? 'line' : 'peach', 14), // a darker tray, so that every coin shows on it
        K.rect(10, 400, 340, 52, 'paper-d', 14), K.rect(10, 398, 340, 50, 'paper', 14));
      else till.append(K.rect(10, 358, 340, 92, 'paper-d', 20), K.rect(10, 354, 340, 92, 'paper', 20), ...l.coins.map((c, i) => K.circle(at(c)[0], 401, size(i) + 4, 'well')));
      if (f === 4) till.append(T(32, 366, 'pay', { size: 16, weight: 700, fill: 'on' }), T(32, 424, 'back', { size: 16, weight: 700, fill: 'on' }));
      const discs = {};
      const disc = (c, row, action, name) => { const g = K.g(...at(c, row), K.circle(0, 0, 22, 'transparent'), K.el('g', { class: 'face' }, coin(row && f === 4 ? -c : c, size(l.coins.indexOf(c))))); till.append(K.tap(g, () => act(action), name)); discs[`${c}/${row}`] = g; };
      for (const c of l.coins) {
        if (f === 4) { disc(c, 0, { pay: c }, `Pay ${c}`); disc(c, 1, { back: c }, `Take ${c} back`); } else disc(c, 1, f === 2 ? { flip: c } : f === 3 ? { buy: c } : { pay: c }, f === 2 ? `Coin of ${c}, on or off` : `Coin of ${c}`);
      }

      // ---- the squares ----------------------------------------------------------------------------
      const cells = Array.from({ length: l.size }, (_, i) => { const g = K.g(...cell(i + 1)); grid.append(g); return g; });
      const target = (s) => (f === 2 ? l.prices[Math.min(s.turn, l.prices.length - 1)] : l.price), here = (s) => (f === 3 ? -1 : s.pos);
      // Colours of the squares walked so far, one for each. A coin that comes back uncovers its squares again.
      const trail = (s) => {
        if (f === 2) return parts(l, s.pos).flatMap((c) => Array(c).fill(tone(c)));
        const out = Array(l.start).fill('paper-d'); if (f === 3) return out;
        for (const c of s.used) if (c > 0) out.push(...Array(c).fill(tone(c))); else out.length += c;
        return out;
      };
      const drawCells = (s, colours, upTo = colours.length) => {
        const goal = target(s), lit = f === 3 ? pays(s.used) : 0, small = Math.min(cw, ch) < 30;
        cells.forEach((g, i) => {
          const v = i + 1, on = f === 3 ? (lit >>> v) & 1 : v <= upTo, end = v === goal && f !== 3, mark = f === 1 && l.coins.find((c) => c === l.price - v);
          const key = `${on ? colours[i] || 'lit' : ''}/${end}/${v === here(s)}`; if (g.key === key) return; g.key = key; K.clear(g);
          const w = cw - 3, h = ch - 3, fill = f === 3 ? (on ? 'butter' : 'well') : on ? colours[i] : end ? 'butter' : 'paper';
          if (f !== 3 || on) g.append(K.rect(-w / 2, -h / 2 + 2, w, h, fill === 'paper-d' ? 'line' : `${fill}-d`, 7));
          g.append(K.rect(-w / 2, -h / 2, w, h - 1, fill, 7, end ? { stroke: 'on', 'stroke-width': 3.5 } : mark && !on ? { stroke: `${tone(mark)}-d`, 'stroke-width': 3.5 } : {}));
          if (mark && !on) g.append(K.path(`M${w / 2 - 3} ${-h / 2 + 3}h-13l13 13Z`, `${tone(mark)}-d`));
          if (v !== here(s)) g.append(T(0, 0, v, { size: small ? 14 : ch > 80 ? 25 : ch > 60 ? 21 : 17, weight: end || on ? 800 : 500, fill: f === 3 && !on ? 'soft' : 'on' }));
        });
      };
      const drawToken = (v) => { K.clear(token); if (f === 3) return; const r = Math.max(13, Math.min(ch > 60 ? 20 : 17, ch / 2)); token.append(K.circle(0, 2, r, 'on', { opacity: 0.25 }), K.circle(0, 0, r, 'on', { stroke: 'paper', 'stroke-width': 2.5 }), T(0, 0, v, { size: v > 99 ? 13 : r > 17 ? 18 : 15, weight: 800, fill: 'paper' })); };

      // ---- the top: who pays for what, and the coins used so far ----------------------------------
      const slot = (i, many) => (f === 3 ? [180 + (i - (Math.max(many, 1) - 1) / 2) * Math.min(42, 310 / many), 45] : many <= 5 ? [190 + i * 36, 38] : many === 7 || many === 8 ? [190 + (i % 4) * 36, 22 + Math.floor(i / 4) * 31] : [184 + (i % 6) * 31, many <= 6 ? 38 : 22 + Math.floor(i / 6) * 31]);
      const drawHead = (s) => {
        K.clear(head); K.clear(pile); token.style.pointerEvents = pile.style.pointerEvents = 'none';
        if (f === 2) {
          l.prices.forEach((p, i) => { const w = Math.min(150, 340 / l.prices.length), x = 180 + (i - (l.prices.length - 1) / 2) * w, now = i === s.turn; head.append(K.rect(x - w / 2 + 4, 8, w - 8, 62, now ? 'butter' : i < s.turn ? 'sage' : 'well', 16, now ? { stroke: 'on', 'stroke-width': 2.5 } : {}), K.person(l.prices[0] + i * 7, x - w * 0.22, 38, 46), T(x + w * 0.2, 39, i < s.turn ? 'done' : p, { size: i < s.turn ? 17 : 26, weight: 800, fill: i > s.turn ? 'ink' : 'on' })); });
          return;
        }
        const many = s.used.length, shown = many > 12 ? 11 : many;
        // An open purse with a clasp, or the thing on sale with its price tag (and the note when it is change).
        if (f === 3) head.append(K.path('M34 22H326Q340 22 343 38L350 66Q352 82 336 82H24Q8 82 10 66L17 38Q20 22 34 22Z', 'rose-d'), K.path('M34 18H326Q340 18 343 34L350 62Q352 78 336 78H24Q8 78 10 62L17 34Q20 18 34 18Z', 'rose'), K.rect(24, 24, 312, 42, 'paper', 14), K.rect(20, 14, 320, 8, 'butter-d', 4), K.circle(174, 10, 6.5, 'butter'), K.circle(187, 10, 6.5, 'butter-d'));
        else if (l.start) head.append(K.art(l.item, 32, 36, 46), tag(82, 39, l.start, 50), K.path('M112 36h8m-4-4 4 4-4 4', 'none', { stroke: 'soft', 'stroke-width': 2.5, 'stroke-linecap': 'round' }), K.rect(124, 24, 42, 30, 'sage-d', 5), K.rect(124, 21, 42, 30, 'sage', 5), T(145, 36, l.price, { size: 17, weight: 800, fill: 'on' }));
        else head.append(K.art(l.item, 44, 36, 56), tag(118, 39, l.price, 64));
        s.used.slice(0, shown).forEach((c, i) => pile.append(K.g(...slot(i, many), coin(c, f === 3 ? Math.min(18, 140 / many) : many <= 5 ? 17 : 14))));
        if (many > shown) pile.append(K.g(...slot(11, many), T(0, 0, `+${many - shown}`, { size: 16, weight: 700 })));
        if (!many) for (let i = 0; i < l.par; i++) pile.append(K.circle(...slot(i, l.par), f === 3 || l.par <= 5 ? 16 : 13, 'none', { stroke: f === 3 ? 'paper-d' : 'line', 'stroke-width': 1.8, 'stroke-dasharray': '3 5' }));
      };
      const drawTill = (s) => {
        for (const c of l.coins) {
          if (f === 2) { discs[`${c}/1`].at(...at(c, s.pos & c ? 0 : 1)); continue; }
          const fits = f === 3 || s.pos + c <= (f === 4 ? l.size : l.price);
          if (f === 4) { discs[`${c}/0`].style.opacity = fits ? 1 : 0.35; discs[`${c}/1`].style.opacity = s.pos >= c ? 1 : 0.35; } else discs[`${c}/1`].style.opacity = fits ? 1 : 0.35;
        }
      };
      const paint = (s) => { drawHead(s); drawCells(s, trail(s)); drawTill(s); drawToken(here(s)); token.at(...spot(Math.max(0, here(s)))); };
      // The token jumps in one arc while the squares under it change colour one after another.
      const hop = async (prev, s) => {
        const [x1, y1] = spot(prev.pos), [x2, y2] = spot(s.pos), up = s.pos > prev.pos, colours = trail(up ? s : prev), ghost = { ...s, pos: -1 }, steps = 6;
        const jump = (async () => { await token.move((x1 + x2) / 2, Math.min(y1, y2) - 20, 150); await token.move(x2, y2, 170); })();
        for (let k = 1; k <= steps; k++) { drawCells(f === 2 ? { ...ghost, turn: prev.turn } : ghost, colours, Math.round(prev.pos + ((s.pos - prev.pos) * k) / steps)); await K.wait(42); }
        await jump;
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          const c = Object.values(a)[0];
          if (f === 2) {
            K.sfx(s.pos > prev.pos ? 'place' : 'soft'); discs[`${c}/1`].move(...at(c, s.pos & c ? 0 : 1), 220); await hop(prev, s);
            if (s.turn > prev.turn) { K.sfx('coin'); drawToken(s.pos); drawCells({ ...s, turn: prev.turn }, trail(s)); await token.pop(260); }
            return paint(s);
          }
          const many = s.used.length, i = many - 1, fly = K.g(...at(c, a.back ? 1 : 0), coin(a.back ? -c : c, 18)); stage.append(fly);
          if (f === 3) {
            K.sfx('place'); await fly.move(...slot(Math.min(i, 11), many), 240); fly.remove(); drawHead(s);
            // New prices light up from low to high.
            const before = pays(prev.used), now = pays(s.used), fresh = cells.map((_, k) => k + 1).filter((v) => (now >>> v) & 1 && !((before >>> v) & 1));
            drawCells(s, []); fresh.forEach((v, k) => { cells[v - 1].style.opacity = 0; setTimeout(() => cells[v - 1].fade(1, 120), K.fast ? 0 : k * (240 / fresh.length)); });
            K.sfx(fresh.length > 3 ? 'good' : 'soft'); await K.wait(380); cells.forEach((g) => { g.style.opacity = 1; });
            if (full(l, now)) { grid.pop(300); await K.wait(320); }
            return paint(s);
          }
          K.sfx(a.back ? 'soft' : 'place'); fly.move(...slot(Math.min(i, 11), many), 280); await hop(prev, s); fly.remove(); paint(s);
          if (s.pos === l.price) { K.sfx('coin'); await token.pop(280); }
          return undefined;
        },
        where: (s, a) => [{ tap: a.pay !== undefined ? at(a.pay, f === 4 ? 0 : 1) : at(a.flip ?? a.buy ?? a.back, a.flip && s.pos & a.flip ? 0 : 1) }],
      };
    },
  };
  ODD.job(job);
}
})();
(() => {
// Booking Desk: tickets hang under the hours they need. Tap one and it drops into the hall below.
{
  const { ODD } = globalThis;
  const ARTS = ['radio', 'dog', 'camera', 'cake', 'book', 'flower', 'cup', 'umbrella', 'basket', 'bell'], TINTS = ['peach', 'sky', 'lilac'];
  const clash = (p, q) => p.a < q.b && q.a < p.b;
  const ids = (l) => l.books.map((_, i) => i);
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const worth = (l, i) => (l.facet === 2 ? l.books[i].fee : 1);

  // ---- 1 and 3: one hall. Tickets that still fit, and the best that can still be made of them.
  const fits = (l, taken) => ids(l).filter((i) => !taken.includes(i) && !taken.some((j) => clash(l.books[i], l.books[j])));
  const bestOf = (l, list) => { // skip each ticket, or take it with the best of everything that ended before it
    const by = list.slice().sort((i, j) => l.books[i].b - l.books[j].b || i - j), best = [{ total: 0, picks: [] }];
    by.forEach((i, k) => { let p = k; while (p > 0 && l.books[by[p - 1]].b > l.books[i].a) p--; const take = best[p].total + worth(l, i); best.push(take > best[k].total ? { total: take, picks: [...best[p].picks, i] } : best[k]); });
    return best[by.length];
  };
  // ---- 2: rooms. A ticket takes the first room that is free for all of its hours.
  const firstFree = (l, room, i) => { for (let r = 0; ; r++) if (!ids(l).some((j) => room[j] === r && clash(l.books[i], l.books[j]))) return r; };
  const busiest = (l) => Math.max(...l.books.map((p) => l.books.filter((q) => q.a <= p.a && p.a < q.b).length));
  // Can the rest be placed with k rooms in all? Gives the room of every ticket, or null.
  const extend = (l, room, k) => {
    if (room.some((r) => r !== null && r >= k)) return null;
    const rest = ids(l).filter((i) => room[i] === null).sort((i, j) => l.books[i].a - l.books[j].a), now = room.slice();
    const go = (n) => { if (n === rest.length) return true; const i = rest[n]; for (let r = 0; r < k; r++) { if (ids(l).some((j) => now[j] === r && clash(l.books[i], l.books[j]))) continue; now[i] = r; if (go(n + 1)) return true; now[i] = null; } return false; };
    return go(0) ? now : null;
  };
  const roomsFrom = (l, room) => { let k = Math.max(1, ...room.map((r) => (r === null ? 0 : r + 1))); while (!extend(l, room, k)) k++; return k; };
  // The most rooms a careless order can ever open, so the board has space for all of them.
  const worst = (l) => {
    const n = l.books.length, near = l.books.map((p, i) => l.books.reduce((m, q, j) => (i !== j && clash(p, q) ? m | (1 << j) : m), 0)), memo = new Map([[0, 0]]);
    const go = (left) => {
      if (memo.has(left)) return memo.get(left); let top = 0;
      const grow = (i, pick, shut) => { if (i === n) { if ((left & ~(pick | shut)) === 0) top = Math.max(top, 1 + go(left & ~pick)); return; } if (left >> i & 1 && !(shut >> i & 1)) grow(i + 1, pick | (1 << i), shut | near[i]); grow(i + 1, pick, shut); };
      grow(0, 0, 0); memo.set(left, top); return top;
    };
    return go((1 << n) - 1);
  };
  // ---- 4: signs. The start of a sign is printed, its end is chalk. Only the newest sign is still on the desk.
  const hang = (l, s, i) => {
    const { a, b } = l.books[i], last = s.signs[s.signs.length - 1], left = s.left.filter((j) => j !== i);
    if (last && a >= last[0] && a <= last[1]) return { left, signs: [...s.signs.slice(0, -1), [last[0], Math.max(last[1], b)]] };
    return s.signs.some(([x, y]) => a >= x && b <= y) ? { left, signs: s.signs } : { left, signs: [...s.signs, [a, b]] };
  };
  // From left to right, and always the ones that need no new sign first.
  const nextSign = (l, s) => { const by = s.left.slice().sort((i, j) => l.books[i].a - l.books[j].a || l.books[j].b - l.books[i].b); return by.find((i) => hang(l, s, i).signs.length === s.signs.length) ?? by[0]; };
  const signsFrom = (l, s) => { while (s.left.length) s = hang(l, s, nextSign(l, s)); return s.signs.length; };
  // ---- 5: one-hour jobs. The best fees that still fit before their deadlines, each as late as it can go.
  const seat = (l, at) => {
    const now = at.slice(), picks = [];
    for (const i of ids(l).filter((j) => !at.includes(j)).sort((p, q) => l.books[q].fee - l.books[p].fee || l.books[p].b - l.books[q].b)) for (let h = l.books[i].b - 1; h >= 0; h--) if (now[h] === null) { now[h] = i; picks.push({ job: i, hour: h }); break; }
    // A free hour is only worth something if a job can use it, so moving an earlier pick later is never needed.
    return { total: sum(now.filter((i) => i !== null).map((i) => l.books[i].fee)), picks };
  };
  const spots = (l, at) => ids(l).filter((i) => !at.includes(i)).flatMap((i) => Array.from({ length: l.books[i].b }, (_, hour) => ({ job: i, hour })).filter((m) => at[m.hour] === null));

  // The kit draws twelve different people, so nobody turns up twice.
  const guests = (rng, n) => rng.sample([...Array(12).keys()], n).map((who, i) => ({ who, art: ARTS[(who + i) % ARTS.length], tint: rng.int(0, 2) }));
  const times = (rng, n, hours, lens) => Array.from({ length: n }, () => { const len = rng.pick(lens), a = rng.int(0, hours - len); return { a, b: a + len }; });
  const different = (rng, n, hours, lens) => { const out = [], seen = new Set(); while (out.length < n) { const [b] = times(rng, 1, hours, lens), k = b.a * 20 + b.b; if (!seen.has(k)) { seen.add(k); out.push(b); } } return out; }; // no two tickets alike
  // Hangs the tickets in rows, on purpose not in the tidiest way. Null when they do not fit.
  const pin = (rng, times0, rows) => {
    const faces = guests(rng, times0.length), out = times0.map((b, i) => ({ ...faces[i], ...b, row: -1 }));
    for (const b of rng.shuffle(out)) { const free = Array.from({ length: rows }, (_, r) => r).filter((r) => !out.some((q) => q.row === r && clash(b, q))); if (!free.length) return null; b.row = rng.pick(free); }
    return new Set(out.map((b) => b.row)).size === rows ? out.sort((p, q) => p.row - q.row || p.a - q.a) : null;
  };
  // The score when tickets are taken in this order. Bit masks keep it quick, because the makers ask very often.
  const inOrder = (l, near, order) => {
    if (l.facet === 1) { const rooms = []; for (const i of order) { let r = 0; while (rooms[r] & near[i]) r++; rooms[r] = (rooms[r] || 0) | (1 << i); } return rooms.length; }
    if (l.facet === 3) { let s = { left: ids(l), signs: [] }; for (const i of order) s = hang(l, s, i); return s.signs.length; }
    let shut = 0, got = 0; for (const i of order) if (!(shut >> i & 1)) { got += worth(l, i); shut |= near[i] | 1 << i; } return got;
  };
  const closeTo = (books) => books.map((p, i) => books.reduce((m, q, j) => (i !== j && clash(p, q) ? m | (1 << j) : m), 0));
  // Plans that sound clever but miss the point: short ones first, long ones first, the best paid hour first and so on.
  const len = (b) => b.b - b.a, HABITS = [[len, (b) => b.a * 20 - len(b)], [len, (b) => -len(b), (b) => b.b], [(b) => -b.fee, (b) => -b.fee / len(b), (b) => b.b, len], [len, (b) => -len(b), (b) => b.b]];
  const byPlan = (l, near, order, rank) => inOrder(l, near, order.sort((i, j) => rank(l.books[i], near[i]) - rank(l.books[j], near[j]))) === l.par;
  // Would one of those plans match the best, or tapping at random more than `most` times in 60? Equal tickets are tried in 16 different orders.
  const tooEasy = (l, rng, most, plans) => {
    const near = closeTo(l.books), deal = () => rng.shuffle(ids(l)); let hits = 0;
    if (plans.some((rank) => byPlan(l, near, ids(l), rank))) return true; // the cheap test first
    for (let k = 0; k < 60 && hits <= most; k++) hits += inOrder(l, near, deal()) === l.par;
    return hits > most || plans.some((rank) => { let wins = 0; for (let k = 0; k < 16 && wins < 4; k++) wins += byPlan(l, near, deal(), rank); return wins > 3; });
  };
  // Hangs them so that going row by row falls short, and so do the plans when equal tickets are taken row by row.
  const hung = (l, rng, plans) => {
    for (let k = 0; k < 12; k++) { const books = pin(rng, l.books, l.rows); if (!books) continue; const near = closeTo(books), now = { ...l, books }; if (!plans || !(inOrder(now, near, ids(l)) === l.par || plans.some((rank) => byPlan(now, near, ids(l), rank)))) return now; }
    return null;
  };
  // Rooms filled from morning to evening, less a ticket here and there, so that a careless order soon leaves a gap nothing fits.
  const packed = (rng, n, hours, rooms) => { const out = []; for (let r = 0; r < rooms; r++) for (let a = 0; a < hours;) { const b = Math.min(hours, a + rng.pick([1, 2, 2, 3, 3, 4])); out.push({ a, b }); a = b; } while (out.length > n) out.splice(rng.int(0, out.length - 1), 1); return out.length === n && new Set(out.map((x) => x.a * 20 + x.b)).size === n ? out : null; };

  // One maker for each idea. The cheap checks come first. Null means "no good, try again".
  const MAKE = [
    (rng, step) => {
      const l = { facet: 0, hours: [7, 8, 9, 9][step], rows: [4, 5, 5, 6][step] }, par = [3, 4, 5, 5][step], n = [6, 8, 11, 12][step], lens = step > 1 ? [1, 2, 2, 2, 3, 3, 4] : [1, 1, 2, 2, 3, 3, 4];
      const keys = [], late = Array(l.hours + 1).fill(-1); while (keys.length < n) { const size = rng.pick(lens), a = rng.int(0, l.hours - size), k = a * 20 + size; if (!keys.includes(k)) { keys.push(k); late[a + size] = Math.max(late[a + size], a); } }
      let end = 0, most = 0; for (let h = 1; h <= l.hours; h++) if (late[h] >= end) { end = h; most++; } if (most !== par) return null; // whoever ends first, each time
      const books = keys.map((k) => ({ a: Math.floor(k / 20), b: Math.floor(k / 20) + k % 20 }));
      if (step > 2) { let busy = 0, got = 0; for (const b of books.slice().sort((p, q) => p.b - p.a - q.b + q.a || p.a - q.a)) { const m = (1 << b.b) - (1 << b.a); if (!(busy & m)) { busy |= m; got++; } } if (got === par) return null; } // short ones first, from left to right
      l.books = books; l.par = par;
      const plans = step && [...HABITS[0].slice(step > 1 ? 0 : 1), ...(step > 2 ? [(b) => len(b) * 20 + b.a] : [])]; // short ones first is only ruled out from the third step on
      return step && tooEasy(l, rng, [60, 12, 8, 6][step], plans) ? null : hung(l, rng, plans);
    },
    (rng, step) => {
      const l = { facet: 1, hours: [7, 8, 8, 9][step], rows: [3, 4, 5, 4][step] }, par = [2, 3, 3, 3][step]; l.books = packed(rng, [5, 8, 9, 9][step], l.hours, par); if (!l.books) return null;
      l.par = busiest(l); if (l.par !== par || l.books.some((b) => len(b) === l.hours) || (step && tooEasy(l, rng, [60, 14, 11, 8][step], HABITS[1]))) return null;
      l.rooms = worst(l); if (l.rooms <= par || l.rooms > par + 2 || l.rooms + l.rows > 10) return null;
      return hung(l, rng, step ? HABITS[1] : []);
    },
    (rng, step) => {
      const l = { facet: 2, hours: [6, 8, 9, 9][step], rows: [3, 4, 5, 6][step] };
      l.books = times(rng, [4, 7, 8, 10][step], l.hours, [1, 2, 2, 3, 3, 4, 5]).map((b) => ({ ...b, fee: Math.max(1, Math.min(12, (b.b - b.a) * 2 + rng.int(-2, 3))) }));
      const best = bestOf(l, ids(l)); l.par = best.total;
      if (best.picks.length < [2, 3, 3, 4][step] || (step && tooEasy(l, rng, [60, 9, 7, 6][step], HABITS[2]))) return null;
      return hung(l, rng, step && HABITS[2]);
    },
    (rng, step) => {
      // Busy stretches with a quiet hour or more between them, each made of several tickets. Three short ones cannot trip up "long ones first".
      const l = { facet: 3, hours: 9, rows: [3, 4, 5, 6][step] }, n = [5, 7, 8, 10][step], parts = [2, 2, 3, 2][step], plans = HABITS[3].filter((p, i) => parts < 3 || i !== 1), wide = Array(parts).fill(2), gaps = Array(parts + 1).fill(0).map((_, i) => (i && i < parts ? 1 : 0)), seen = new Set();
      for (let left = 9 - sum(wide) - sum(gaps); left > 0; left--) if (rng.chance(0.7)) wide[rng.int(0, parts - 1)]++; else gaps[rng.int(0, parts)]++;
      l.books = []; for (let k = 0; k < 60 && l.books.length < n; k++) { const p = k < parts * 2 ? k % parts : rng.int(0, parts - 1), from = sum(wide.slice(0, p)) + sum(gaps.slice(0, p + 1)), size = Math.min(wide[p], rng.pick([1, 1, 2, 2, 3, 4])), a = from + rng.int(0, wide[p] - size), key = a * 20 + size; if (!seen.has(key)) { seen.add(key); l.books.push({ a, b: a + size }); } }
      if (l.books.length < n) return null;
      if (!l.books.some((p) => l.books.some((q) => p !== q && p.a < q.a && q.b < p.b))) return null; // somewhere a short ticket sits inside a long one
      let s = { left: ids(l), signs: [] }; while (s.left.length) s = hang(l, s, nextSign(l, s)); l.par = s.signs.length; if (l.par !== parts) return null;
      const sizes = s.signs.map(([x, y]) => l.books.filter((p) => p.a >= x && p.b <= y).length); // a sign for a single ticket teaches nothing
      if (sizes.some((k) => k < 2) || (step && tooEasy(l, rng, [60, 7, 6, 6][step], plans))) return null;
      return hung(l, rng, step && plans);
    },
    (rng, step) => {
      const hours = [3, 4, 5, 6][step], n = [4, 5, 6, 7][step], fees = rng.sample([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], n);
      const l = { facet: 4, hours, rows: n, books: guests(rng, n).map((g, i) => ({ ...g, a: 0, b: rng.int(1, hours), fee: fees[i], row: i })) };
      if (!l.books.some((b) => b.b === hours) || l.books.filter((b) => b.b === hours).length > 2) return null;
      l.par = seat(l, Array(hours).fill(null)).total;
      // Most urgent first, and the best fee for each hour in turn, must both fall short.
      if (step) { const early = Array(hours).fill(null), turn = []; for (const b of l.books.slice().sort((p, q) => p.b - q.b || q.fee - p.fee)) { const h = early.indexOf(null); if (h >= 0 && h < b.b) early[h] = b.fee; } for (let h = 0; h < hours; h++) turn.push(l.books.filter((b) => b.b > h && !turn.includes(b)).sort((p, q) => q.fee - p.fee)[0]); if (sum(early.map((x) => x ?? 0)) >= l.par || sum(turn.map((b) => b?.fee ?? 0)) >= l.par) return null; }
      if (step) { let hits = 0; for (let k = 0; k < 40; k++) { const at = Array(hours).fill(null); for (let go; (go = spots(l, at)).length;) { const m = rng.pick(go); at[m.hour] = m.job; } hits += sum(at.map((i) => l.books[i]?.fee ?? 0)) === l.par; } if (hits > 5) return null; }
      return l;
    },
  ];

  ODD.job({
    id: 'booth',
    facets: [
      { nudge: 'Which one leaves the hall free again the soonest?', aha: (l, s) => `${s.in.length < l.par ? `The hall could hold ${l.par}` : `${l.par} bookings`}. Taking whoever ends first leaves the most room for the next.`,
        term: 'Interval scheduling', idea: 'To fit the most bookings that do not overlap, keep taking the one that ends earliest. It leaves the most time for everything after it, so no other choice can get ahead.',
        formula: 'sort by end, then one pass: O(n log n)', use: 'Packing the most meetings into one room, passes into a ground station, or shows into one channel.',
        breaks: 'Sorting by start or by length looks right and passes small tests. It fails when one early, long booking blocks several short ones. Check the sort key.' },
      { nudge: 'Go through the day from left to right.', aha: (l) => `${l.par} bookings overlap at the busiest moment, so ${l.par} rooms is the least anyone could open.`,
        term: 'Interval partitioning (sweep line)', idea: 'Go through the day in order of start time and reuse any room that is free. You never need more rooms than the largest number of bookings at one moment.',
        formula: 'rooms = most overlaps at any moment', use: 'Sizing a connection pool, finding peak concurrent users, assigning airport gates, and allocating registers in a compiler.',
        breaks: 'The count is off by one when a booking ends exactly as another starts. Handle ends before starts, and test that case.' },
      { nudge: 'Add up everyone who fits around the big payer, then compare.', aha: (l) => `The day can earn ${l.par}. A big payer has to beat everyone it pushes out, added together.`,
        term: 'Weighted interval scheduling', idea: 'Each booking gives two choices: skip it, or take it plus the best of everything that ended before it starts. Going through them by end time gives the best total.',
        formula: 'best(i) = max(best(i−1), fee + best(before i))', use: 'Choosing paid ad slots, freelance contracts, or batch jobs on one machine when each has a time window and a value.',
        breaks: 'Taking the biggest value first gives a total that looks fine but is too low. Compare with brute force on a few small cases.' },
      { nudge: 'Where does the first busy stretch begin? Start a sign there.', aha: (l) => `${l.books.length} bookings need only ${l.par} signs. From left to right, only the newest one ever has to grow.`,
        term: 'Merging intervals', idea: 'Sort by start, then compare each interval only with the last merged block. If it starts by the time that block ends, stretch the block. Otherwise begin a new one.',
        formula: 'end = max(end, next end)', use: 'Showing busy time in a calendar, joining overlapping IP ranges, and combining text highlights or the changed areas of a screen.',
        breaks: 'A short interval inside a long one shrinks the block if you copy its end instead of keeping the larger one. Test a nested pair.' },
      { nudge: 'Who can only come early? Leave those hours open for them.', aha: (l) => `The day can earn ${l.par}. A good fee placed late leaves the early hours open for others.`,
        term: 'Job sequencing with deadlines', idea: 'Take jobs from the highest fee down. Put each in the latest free slot before its deadline, and drop it if there is none. Late placement keeps early slots for urgent work.',
        formula: 'highest fee first, latest free slot ≤ deadline', use: 'Choosing which tasks to finish before a release, or which batch jobs to run tonight when not all of them fit.',
        breaks: 'Filling slots from the front looks tidy, then an urgent, well-paid job finds its only slot taken. Place from the deadline backwards.' },
    ],
    goal: (l) => ['Fit as many bookings into the hall as you can.', 'Every booking needs a room. Open as few rooms as you can.', 'Fill the hall so that the day earns the most.',
      'Put up signs for the busy hours. Use as few as you can.', 'Each job takes one hour, before its line ends. Earn the most.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = MAKE[f](rng, step); if (!l) continue;
        // From the second step on, the obvious way must score worse.
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.tips === 3) continue; }
        return l;
      }
    },
    init: (l) => (l.facet === 1 ? { room: l.books.map(() => null) } : l.facet === 3 ? { left: ids(l), signs: [] } : l.facet === 4 ? { at: Array(l.hours).fill(null) } : { in: [] }),
    moves: (l, s) => (l.facet === 1 ? ids(l).filter((i) => s.room[i] === null) : l.facet === 3 ? s.left : l.facet === 4 ? spots(l, s.at) : fits(l, s.in)),
    // Bookings kept, rooms opened, coins earned or signs printed so far.
    score: (l, s) => (l.facet === 1 ? new Set(s.room.filter((r) => r !== null)).size : l.facet === 3 ? s.signs.length : l.facet === 4 ? sum(s.at.filter((i) => i !== null).map((i) => l.books[i].fee)) : sum(s.in.map((i) => worth(l, i)))),

    // An action is the number of a ticket, or { job, hour } on the last kind of job.
    act(l, s, a) {
      if (l.facet === 4) return s.at[a?.hour] === null && l.books[a.job] && a.hour < l.books[a.job].b && !s.at.includes(a.job) ? { at: s.at.map((x, h) => (h === a.hour ? a.job : x)) } : s;
      if (!this.moves(l, s).includes(a)) return s;
      if (l.facet === 1) return { room: s.room.map((r, i) => (i === a ? firstFree(l, s.room, a) : r)) };
      return l.facet === 3 ? hang(l, s, a) : { in: [...s.in, a] };
    },
    status(l, s) {
      const over = !this.moves(l, s).length, got = this.score(l, s), many = (one, more) => `${got} ${got === 1 ? one : more}, best is ${l.par}`;
      if (l.facet === 1 || l.facet === 3) { const extra = (l.facet === 1 ? roomsFrom(l, s.room) : signsFrom(l, s)) - l.par; return { over, won: over, tips: Math.max(1, 3 - extra), text: l.facet === 1 ? many('room open', 'rooms open') : many('sign', 'signs') }; }
      const top = l.facet === 4 ? seat(l, s.at).total : got + bestOf(l, fits(l, s.in)).total;
      return { over, won: over, tips: top >= l.par ? 3 : (l.facet === 0 ? top >= l.par - 1 : top >= l.par * 0.88) ? 2 : 1, text: l.facet === 0 ? many('booking', 'bookings') : `earned ${got}, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      if (this.status(l, s).tips !== 3) return null;
      const moves = [];
      if (l.facet === 2) return bestOf(l, fits(l, s.in)).picks;
      if (l.facet === 4) return seat(l, s.at).picks;
      if (l.facet === 1) { // left to right works from a fair start; after a detour, fill the rooms one by one
        const byStart = ids(l).filter((i) => s.room[i] === null).sort((i, j) => l.books[i].a - l.books[j].a || i - j), end = byStart.reduce((x, i) => this.act(l, x, i), s);
        if (this.score(l, end) === l.par) return byStart;
        const plan = extend(l, s.room, l.par); return byStart.sort((i, j) => plan[i] - plan[j]);
      }
      while (!this.status(l, s).over) { const i = l.facet === 0 ? fits(l, s.in).sort((p, q) => l.books[p].b - l.books[q].b || l.books[q].a - l.books[p].a)[0] : nextSign(l, s); moves.push(i); s = this.act(l, s, i); }
      return moves;
    },
    // The obvious way: whoever starts first, the biggest payer, or simply the tickets as they hang.
    naive(l) {
      const moves = []; let s = this.init(l);
      while (!this.status(l, s).over) {
        const go = this.moves(l, s); let a = go[0];
        if (l.facet === 0) a = go.slice().sort((i, j) => l.books[i].a - l.books[j].a || l.books[j].b - l.books[i].b)[0];
        if (l.facet === 2) a = go.slice().sort((i, j) => l.books[j].fee - l.books[i].fee || i - j)[0];
        if (l.facet === 4) a = go.slice().sort((p, q) => l.books[q.job].fee - l.books[p.job].fee || p.hour - q.hour)[0];
        moves.push(a); s = this.act(l, s, a);
      }
      return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, { rect: R, circle: C, path: P, line: L } = K, x0 = f === 1 ? 50 : f === 4 ? 104 : 14, u = (348 - x0) / l.hours, X = (h) => x0 + h * u;
      const back = K.g(), hall = K.g(), wall = K.g(), front = K.g(); stage.append(back, hall, wall, front); front.style.pointerEvents = 'none';
      const top = 44, low = f === 1 ? top + (400 * l.rows) / (l.rows + l.rooms + 0.4) : 322, rh = (low - top) / l.rows, Y = (r) => top + rh * (r + 0.5), tall = Math.min(f === 4 ? 58 : 48, rh - 6);
      const roomH = f === 1 ? (400 * 1) / (l.rows + l.rooms + 0.4) : 0, roomY = (r) => low + roomH * 0.4 + roomH * (r + 0.5) + 4, floor = 396;

      // ---- hours along the top, with a faint line down for each ----
      back.append(R(x0 - 4, 8, 356 - x0, 26, 'paper', 13));
      for (let h = 0; h <= l.hours; h++) back.append(L(X(h), 38, X(h), f === 1 ? 452 : 440, 'line', 1.5, { opacity: 0.28 }));
      for (let h = 0; h < l.hours; h++) back.append(K.text(X(h) + u / 2, 21, ((h + 8) % 12) + 1, { size: 15, fill: 'on' }));
      if (x0 > 40) back.append(K.art('clock', x0 === 50 ? 26 : 54, 21, 27));

      // ---- the hall, or the row of rooms ----
      if (f !== 1) {
        hall.append(R(6, 336, 348, 116, 'lilac', 16, { opacity: 0.35 }), R(6, 434, 348, 18, 'peach-d', 8), R(6, 434, 348, 7, 'peach', 3));
        let scallops = ''; for (let k = 0; k < 12; k++) scallops += `M${6 + k * 29} 336h29v10a14.5 13 0 0 1-29 0Z`;
        hall.append(P(scallops, 'rose'), R(6, 332, 348, 8, 'rose-d', 4));
        if (f === 3) hall.append(L(14, 402, 346, 402, 'soft', 3, { 'stroke-dasharray': '1 8' }));
      }
      const doors = f === 1 ? Array.from({ length: l.rooms }, (_, r) => { const g = K.g(0, roomY(r)); hall.append(g); return g; }) : [];
      const drawDoor = (r, open) => {
        const g = doors[r], h = roomH - 5; K.clear(g);
        g.append(R(x0 - 2, -h / 2, 352 - x0, h, open ? 'butter' : 'well', 9, open ? { opacity: 0.55 } : {}), R(10, -h / 2, 32, h, open ? 'butter-d' : 'line', 7, open ? {} : { opacity: 0.5 }), R(13, -h / 2 + 3, 26, h - 3, open ? 'butter' : 'lilac-d', 5, open ? {} : { opacity: 0.55 }), C(34, 2, 2.2, open ? 'on' : 'paper'));
        g.append(K.text(23, 0, r + 1, { size: 15, fill: open ? 'on' : 'paper' }));
      };

      const coin = (x, y, n, r = 13) => [C(x + 1, y + 1.5, r, 'butter-d'), C(x, y, r, 'butter'), C(x, y, r - 2.5, 'none', { stroke: 'butter-d', 'stroke-width': 1.5 }), K.text(x, y, n, { size: 15, weight: 700, fill: 'on' })];
      // ---- tickets ----
      const cards = l.books.map((b, i) => {
        const w = f === 4 ? Math.min(46, u - 4) : (b.b - b.a) * u - 4, h = f === 4 ? Math.min(46, Math.max(35, tall)) : tall, t = TINTS[b.tint], n = K.g(0, 0), face = K.el('g', { class: 'face' }); n.append(R(-w / 2 - 2, -rh / 2, w + 4, rh, 'transparent', 0), face);
        if (f !== 4) back.append(R(...((x, y) => [x - w / 2 + 1, y - h / 2 + 2])((X(b.a) + X(b.b)) / 2, Y(b.row)), w - 2, h, 'none', 9, { stroke: 'line', 'stroke-width': 1.5, 'stroke-dasharray': '4 6', opacity: 0.45 }));
        face.append(R(-w / 2, -h / 2 + 4, w, h, `${t}-d`, 9), R(-w / 2, -h / 2, w, h, t, 9));
        const size = Math.min(34, h - 5), wide = w > 74;
        if (f === 2) { if (w > 58) face.append(K.person(b.who, -w / 2 + size / 2 + 4, 0, size)); face.append(...coin(w > 58 ? w / 2 - 18 : 0, 0, b.fee)); } else if (f === 4) face.append(K.person(b.who, 0, 0, Math.min(size, w - 4))); else {
          face.append(K.person(b.who, wide ? -w / 2 + size / 2 + 5 : 0, 0, Math.min(size, w - 2))); if (wide) face.append(R(w / 2 - size - 3, -size / 2, size, size, 'paper', 7), K.art(b.art, w / 2 - size / 2 - 3, 0, size - 7));
        }
        const cross = K.g(0, 0, P(`M${-w / 2 + 6} ${-h / 2 + 7}L${w / 2 - 6} ${h / 2 - 5}`, 'none', { stroke: 'ink', 'stroke-width': 3, 'stroke-linecap': 'round' })); n.append(cross); n.cross = cross;
        if (f !== 4) { K.tap(n, () => act(i), `${[1, 2].includes(b.b - b.a) ? (b.b - b.a === 1 ? 'One hour' : 'Two hours') : `${b.b - b.a} hours`} from ${((b.a + 8) % 12) + 1}${b.fee ? `, pays ${b.fee}` : ''}`); wall.append(n); } else { n.style.pointerEvents = 'none'; front.append(n); }
        return n;
      });
      const home = (i) => { const b = l.books[i]; return f === 4 ? [58, Y(i)] : [(X(b.a) + X(b.b)) / 2, Y(b.row)]; };
      const put = (s, i) => { // where a ticket is once it has been dealt with, or null while it still hangs
        if (f === 1) return s.room[i] === null ? null : [home(i)[0], roomY(s.room[i]) - 1];
        if (f === 3) return s.left.includes(i) ? null : [home(i)[0], floor];
        if (f === 4) { const h = s.at.indexOf(i); return h < 0 ? null : [X(h) + u / 2, floor + 14]; }
        return s.in.includes(i) ? [home(i)[0], floor] : null;
      };

      // ---- the last kind of job: one line per guest, a square for each hour they can still come ----
      const squares = {};
      if (f === 4) l.books.forEach((b, i) => {
        const h = Math.max(35, tall);
        back.append(R(8, Y(i) - h / 2, 88, h, 'paper', 10, { opacity: 0.6 }));
        for (let k = 0; k < b.b; k++) {
          const g = K.g(X(k) + u / 2, Y(i)), face = K.el('g', { class: 'face' }, R(-u / 2 + 2, -h / 2 + 3, u - 4, h - 2, `${TINTS[b.tint]}-d`, 8), R(-u / 2 + 2, -h / 2, u - 4, h - 2, TINTS[b.tint], 8)); g.append(R(-u / 2, -h / 2, u, h, 'transparent', 0), face);
          if (k === b.b - 1) face.append(K.art('flag', 1, 0, Math.min(28, h - 8)));
          K.tap(g, () => act({ job: i, hour: k }), `Guest ${i + 1}, pays ${b.fee}, hour ${k + 1}`); wall.append(g); squares[`${i}/${k}`] = g;
        }
      });
      const tags = f === 4 ? l.books.map((b, i) => { const g = K.g(77, Y(i), ...coin(0, 0, b.fee, 14)); front.append(g); return g; }) : [];
      const total = f === 2 || f === 4 ? K.g(f === 4 ? 54 : 180, f === 4 ? 396 : 344) : null; if (total) front.append(total);

      const signs = K.g(); if (f === 3) hall.append(signs);
      // Signs that overlap turn rose and share the height, so each needless one can be seen and counted.
      const drawSigns = (s) => {
        K.clear(signs); const meet = ([a, b], [x, y]) => a <= y && x <= b, lane = [];
        s.signs.forEach((p, k) => { const used = lane.filter((_, j) => meet(p, s.signs[j])); let r = 0; while (used.includes(r)) r++; lane.push(r); });
        s.signs.forEach((p, k) => {
          const pile = new Set([k]); for (const j of pile) s.signs.forEach((q, i) => meet(q, s.signs[j]) && pile.add(i));
          const deep = 1 + Math.max(...[...pile].map((j) => lane[j])), messy = pile.size > 1, w = (p[1] - p[0]) * u - 3, h = (47 - 4 * (deep - 1)) / deep, open = k === s.signs.length - 1, g = K.g((X(p[0]) + X(p[1])) / 2, floor - 23 + lane[k] * (h + 4) + h / 2), foot = messy ? 2 : 4, tone = messy ? 'rose' : 'butter', r = Math.min(8, h / 3);
          g.append(R(-w / 2, -h / 2 + foot, w, h - foot, `${tone}-d`, r), R(-w / 2, -h / 2, w, h - foot, tone, r), R(-w / 2, -h / 2, 7, h - foot, 'on', Math.min(3, r)));
          if (open) g.append(L(w / 2 - 5, -h / 2 + 5, w / 2 - 5, h / 2 - foot - 4, 'paper', 4, { 'stroke-dasharray': '1 7' }));
          if (w > 52 && h > 20) g.append(K.text(2, -foot / 2, 'busy', { size: 17, fill: 'on' }));
          signs.append(g);
        });
      };

      function paint(s) {
        const can = new Set(f === 4 ? [] : l.facet === 0 || l.facet === 2 ? fits(l, s.in) : ids(l));
        cards.forEach((n, i) => {
          const at = put(s, i); n.at(...(at || home(i))); n.cross.style.opacity = 0; n.style.opacity = 1; n.style.pointerEvents = '';
          if (f === 4) { n.style.pointerEvents = 'none'; n.at(...(at || [30, Y(i)])); const none = !at && !spots(l, s.at).some((m) => m.job === i); n.style.opacity = none ? 0.35 : 1; tags[i].at(...(at ? [at[0], floor - 17] : [77, Y(i)])); tags[i].style.opacity = none ? 0.35 : 1; return; }
          if (at) { n.style.pointerEvents = 'none'; if (f === 3) n.style.opacity = 0; } else if (!can.has(i)) { n.style.opacity = 0.3; n.cross.style.opacity = 1; }
        });
        if (f === 1) doors.forEach((_, r) => drawDoor(r, s.room.includes(r)));
        if (f === 3) drawSigns(s);
        if (f === 4) for (const k in squares) { const [i, h] = k.split('/').map(Number), g = squares[k], used = s.at[h] !== null, gone = s.at.includes(i); g.style.opacity = gone ? 0.12 : used ? 0.22 : 1; g.style.pointerEvents = gone || used ? 'none' : ''; }
        if (total) { K.clear(total); total.append(R(-37, -13, 74, 29, 'paper-d', 14), R(-37, -15, 74, 29, 'paper', 14), K.art('coin', -18, 0, 25), K.text(12, 0, ODD.jobs.booth.score(l, s), { size: 19, weight: 700, fill: 'on' })); }
      }

      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          const i = f === 4 ? a.job : a, n = cards[i], to = put(s, i), over = !ODD.jobs.booth.moves(l, s).length;
          K.sfx('whoosh'); n.parentNode.append(n); n.style.pointerEvents = 'none';
          if (f === 4) tags[i].move(to[0], floor - 17, 270);
          await n.move(to[0], to[1], 270);
          const was = f === 0 || f === 2 ? fits(l, prev.in).filter((j) => j !== i && !fits(l, s.in).includes(j)) : [];
          const fresh = f === 1 && !prev.room.includes(s.room[i]), printed = f === 3 && s.signs.length > prev.signs.length;
          paint(s); K.sfx(printed || fresh ? 'soft' : 'place'); if (total) total.pop(200);
          if (fresh) doors[s.room[i]].pop(200);
          if (f === 3) { const mine = [...signs.children].at(-1); await (printed ? mine.enter(220) : mine.pop(200)); } else n.pop(200);
          was.forEach((j) => cards[j].shake(260));
          await K.wait(was.length ? 240 : 170);
          if (over) { K.sfx('good'); if (f === 3) [...signs.children].forEach((g) => g.pop(280)); else cards.forEach((c, j) => put(s, j) && c.pop(280)); await K.wait(340); }
          return undefined;
        },
        where: (s, a) => [{ tap: f === 4 ? [X(a.hour) + u / 2, Y(a.job)] : home(a) }],
      };
    },
  });
}
})();
(() => {
// Stepping Stones: a cat, a river and a row of stones. What each stone is worth depends on the ones before it.
{
  const { ODD } = globalThis;
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const range = (n) => Array.from({ length: n }, (_, i) => i);

  // ---- 1: splashes. Hop up to `reach` stones ahead; the far bank is number n and costs nothing.
  const splash = (l, i) => l.stones[i]?.v ?? 0;
  const driest = (l, from) => { // least splash still to come from here, and the hops
    const n = l.stones.length, best = Array(n + 1).fill(null); best[n] = { cost: 0, hops: [] };
    for (let i = n - 1; i >= from; i--) for (let d = 1; d <= l.reach && i + d <= n; d++) { const j = i + d, c = splash(l, j) + best[j].cost; if (!best[i] || c < best[i].cost) best[i] = { cost: c, hops: [j, ...best[j].hops] }; }
    if (from >= 0) return best[from];
    let top = null; for (let j = 0; j < Math.min(l.reach, n + 1); j++) { const c = splash(l, j) + best[j].cost; if (!top || c < top.cost) top = { cost: c, hops: [j, ...best[j].hops] }; }
    return top;
  };
  // Least splash to reach each stone, filled in from the near bank.
  const reached = (l) => l.stones.reduce((out, s, i) => [...out, s.v + (i < l.reach ? 0 : Math.min(...out.slice(i - l.reach, i)))], []);
  // ---- 2: fish on lily pads. Right or down only.
  const pads = (l, r, c, memo = {}) => { const k = r * 10 + c; return memo[k] ?? (memo[k] = l.pads[r][c] + (r === l.rows - 1 && c === l.cols - 1 ? 0 : Math.max(r < l.rows - 1 ? pads(l, r + 1, c, memo) : -1, c < l.cols - 1 ? pads(l, r, c + 1, memo) : -1))); };
  const filled = (l) => { const t = []; for (let r = 0; r < l.rows; r++) { t.push([]); for (let c = 0; c < l.cols; c++) t[r].push(l.pads[r][c] + (r + c ? Math.max(t[r - 1]?.[c] ?? -1, t[r][c - 1] ?? -1) : 0)); } return t; };
  const bestWalk = (l) => { const t = filled(l), out = []; let r = l.rows - 1, c = l.cols - 1; for (;;) { out.unshift([r, c]); if (!r && !c) return out; if (!c || (r && t[r - 1][c] >= t[r][c - 1])) r--; else c--; } };
  // ---- 3: ways across. Every stone's number is the ones before it added up, and the last number is the far bank.
  const ways = (l, sunk) => { const out = []; for (let i = 0; i <= l.stones.length; i++) out.push(sunk.includes(i) ? 0 : (i < l.reach ? 1 : 0) + sum(out.slice(Math.max(0, i - l.reach), i))); return out; };
  // The far-bank number for every possible set of sunk stones (a set is a bit mask), worked out once per size.
  const TABLES = {}, bits = (m) => { let c = 0; for (; m; m &= m - 1) c++; return c; }, mask = (sunk) => sunk.reduce((m, i) => m | (1 << i), 0);
  const table = (n, reach) => TABLES[`${n}/${reach}`] ?? (TABLES[`${n}/${reach}`] = range(1 << n).map((m) => ways({ stones: range(n), reach }, range(n).filter((i) => m >> i & 1))[n]));
  const nearest = (l, sunk) => { // fewest stones to touch from here, which ones, and how many equally good answers there are
    const n = l.stones.length, now = mask(sunk); let best = null, same = 0;
    table(n, l.reach).forEach((w, m) => { if (w !== l.target) return; const d = bits(m ^ now); if (!best || d < best.d) { best = { d, m }; same = 1; } else if (d === best.d) same++; });
    return best && { touch: range(n).filter((i) => (best.m ^ now) >> i & 1), same };
  };
  // ---- 4: notebooks. How often each kitten has to work out its answer. One with a notebook does it once and then reads it out.
  const work = (l, books) => { const n = l.stones.length, w = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { const asked = i === n - 1 ? 1 : sum(range(n).filter((k) => l.asks[k].includes(i)).map((k) => w[k])); w[i] = books.includes(i) ? Math.min(1, asked) : asked; } return w; };
  const handOut = (l, books) => { // best way to give away the notebooks that are left
    let best = null; const go = (from, set) => { if (set.length === l.books) { const t = sum(work(l, set)); if (!best || t < best.total) best = { total: t, set }; return; } for (let i = from; i < l.stones.length; i++) if (!books.includes(i)) go(i + 1, [...set, i]); };
    go(0, books); return best;
  };
  // ---- 5: sun and frost. The warmest stretch, by keeping a running total and dropping it when it falls below zero.
  const warmest = (vals) => { let best = { total: -Infinity }, run = 0, from = 0; vals.forEach((v, i) => { if (run < 0) { run = 0; from = i; } run += v; if (run > best.total) best = { total: run, from, to: i }; }); return best; };
  const warmth = (l, a, b) => sum(l.stones.slice(a, b + 1).map((s) => s.v));
  const bestOff = (l, from, to) => range(l.stones.length).filter((b) => b >= to).map((b) => ({ b, total: warmth(l, from, b) })).sort((p, q) => q.total - p.total || p.b - q.b)[0];

  // Stones in a winding row, from the near bank at the bottom to the far bank at the top.
  const wind = (rng, n, { left = 44, right = 316, low = 366, high = 92, wob = 7 } = {}) => {
    const rows = n <= 4 ? 2 : n <= 9 ? 3 : 4, per = Math.ceil(n / rows), out = [];
    for (let r = 0, i = 0; r < rows; r++) {
      const here = Math.min(per, Math.ceil((n - i) / (rows - r))), y = low - (r * (low - high)) / (rows - 1);
      for (let k = 0; k < here; k++, i++) { const t = here === 1 ? 0.5 : k / (here - 1), x = left + (r % 2 ? 1 - t : t) * (right - left); out.push({ x: Math.round(Math.max(left, Math.min(right, x + rng.int(-wob, wob)))), y: Math.round(y + rng.int(-wob, wob)) }); }
    }
    return out;
  };
  // Kittens climb in two columns, so nobody's question runs behind anybody else.
  const climb = (n) => range(n).map((i) => ({ x: (n - i) % 2 ? 84 : 276, y: Math.round(372 - (i * 270) / (n - 1)) }));
  // Would somebody tapping at random match the best more than `most` times in 40?
  const lucky = (job, l, rng, most) => {
    let hits = 0;
    for (let k = 0; k < 40 && hits <= most; k++) { let s = job.init(l); for (let t = 0; t < 30 && !job.done(l, s); t++) s = job.act(l, s, rng.pick(job.moves(l, s))); hits += job.done(l, s) && job.score(l, s) === l.par; }
    return hits > most;
  };

  const MAKE = [
    (job, rng, step) => {
      const n = [5, 8, 9, 11][step], l = { facet: 0, reach: [2, 2, 3, 3][step], stones: range(n).map(() => ({ v: rng.int(1, 9) })) }; l.par = driest(l, -1).cost;
      if (step) { // neither the driest next stone nor the longest hop may win
        const go = (pick) => { let at = -1, wet = 0; while (at < n) { at = pick(range(l.reach).map((d) => at + 1 + d).filter((j) => j <= n)); wet += splash(l, at); } return wet; };
        if (go((js) => js.reduce((a, b) => (splash(l, b) <= splash(l, a) ? b : a))) <= l.par || go((js) => js[js.length - 1]) <= l.par) return null;
        // Later on, looking two hops ahead is not enough either.
        const next = (j) => (j >= n ? 0 : Math.min(...range(l.reach).map((d) => j + 1 + d).filter((k) => k <= n).map((k) => splash(l, k)))), two = (j) => splash(l, j) + next(j);
        if (step > 1 && (go((js) => js.reduce((a, b) => (two(b) <= two(a) ? b : a))) <= l.par || go((js) => js.reduce((a, b) => (two(b) < two(a) ? b : a))) <= l.par)) return null;
      }
      const at = wind(rng, n); l.stones = l.stones.map((s, i) => ({ ...at[i], ...s })); return l;
    },
    (job, rng, step) => {
      const rows = [3, 4, 5, 6][step], cols = [3, 4, 4, 5][step], l = { facet: 1, rows, cols, pads: range(rows).map(() => range(cols).map(() => rng.int(1, 9))) };
      l.pads[0][0] = 0; l.pads[rows - 1][cols - 1] = 0; l.par = pads(l, 0, 0);
      if (step) { // round the edge, or always the fuller pad next, is not enough
        const walk = (down) => { let r = 0, c = 0, got = 0; while (r < rows - 1 || c < cols - 1) { if (r < rows - 1 && (c === cols - 1 || down(r, c))) r++; else c++; got += l.pads[r][c]; } return got; }, next = (r, c) => l.pads[r + 1][c] - l.pads[r][c + 1];
        if ([() => true, () => false, (r, c) => next(r, c) > 0, (r, c) => next(r, c) >= 0].some((d) => walk(d) >= l.par)) return null;
      }
      if (step > 1) for (const lean of [0, 0.5]) { // looking two hops ahead is still not enough
        let r = 0, c = 0, got = 0; while (r < rows - 1 || c < cols - 1) { const look = (y, x, d) => (y >= rows || x >= cols ? -99 : l.pads[y][x] + (d ? Math.max(look(y + 1, x, d - 1), look(y, x + 1, d - 1), y === rows - 1 && x === cols - 1 ? 0 : -99) : 0)); if (look(r + 1, c, 1) + lean > look(r, c + 1, 1)) r++; else c++; got += l.pads[r][c]; }
        if (got >= l.par) return null;
      }
      return l;
    },
    (job, rng, step) => {
      const n = [4, 6, 7, 8][step], l = { facet: 2, reach: step === 3 ? 3 : 2, stones: wind(rng, n), par: [1, 2, 3, 3][step] };
      l.sunk = step ? rng.sample(range(n), rng.int(0, 2)).sort((a, b) => a - b) : []; // later rivers start with a stone or two under water
      l.target = rng.int(2, [8, 12, 13, 13][step]); const plan = nearest(l, l.sunk);
      return plan && plan.touch.length === l.par && plan.same <= 3 ? l : null;
    },
    (job, rng, step) => {
      const n = [6, 7, 8, 9][step], l = { facet: 3, books: [1, 2, 2, 3][step], stones: climb(n) };
      // At first everyone asks the two before them. Later some ask further back.
      l.asks = range(n).map((k) => (k === 0 ? [] : k === 1 ? [0] : !step || rng.chance(0.55) ? [k - 1, k - 2] : k > 2 ? [k - rng.int(1, 2), k - 3] : [k - 1]));
      if (range(n - 1).some((i) => !l.asks.some((a) => a.includes(i)))) return null;
      const best = handOut(l, []); l.all = sum(work(l, [])); l.par = best.total; if (l.all > 99) return null;
      if (step) { // the second biggest number is no shortcut
        for (const sign of [1, -1]) { let set = []; while (set.length < l.books) { const w = work(l, set); set = [...set, range(n).filter((i) => !set.includes(i)).sort((a, b) => w[b] - w[a] || sign * (a - b))[1]]; } if (sum(work(l, set)) === l.par) return null; }
      }
      if (step === 3) { let set = []; while (set.length < l.books) set = [...set, range(n).filter((i) => !set.includes(i)).sort((a, b) => sum(work(l, [...set, a])) - sum(work(l, [...set, b])) || a - b)[0]]; if (sum(work(l, set)) === l.par) return null; } // the biggest saving now is not always the best start
      return l;
    },
    (job, rng, step) => {
      const n = [6, 8, 10, 12][step], vals = range(n).map(() => rng.int(1, 9) * (rng.chance(0.5) ? 1 : -1)), best = warmest(vals), l = { facet: 4, par: best.total };
      const runs = range(n).flatMap((a) => range(n).filter((b) => b >= a).map((b) => sum(vals.slice(a, b + 1)))); if (runs.filter((t) => t === l.par).length > 1) return null;
      const inside = vals.slice(best.from, best.to + 1), first = vals.findIndex((v) => v > 0); if (inside.length < [2, 3, 4, 4][step] || inside.every((v) => v > 0) || best.from === first || (step && best.to === n - 1)) return null;
      if (step > 1 && !(vals.slice(0, best.from).some((v) => v > 5) && inside.filter((v) => v < 0).length > 1)) return null;
      const at = wind(rng, n, { left: 84, right: 318, low: 356, high: 58, wob: 5 }); l.stones = vals.map((v, i) => ({ ...at[i], v })); return l;
    },
  ];

  ODD.job({
    id: 'stones',
    facets: [
      { nudge: 'Pick a later stone. What is the driest way to reach just that one?', aha: 'Every stone now shows the driest way to reach it: its own splash plus the best before it.',
        term: 'Dynamic programming on a line', idea: 'The cheapest way to reach a step is its own cost plus the cheapest of the steps that lead to it. Fill these in from the start and each answer is ready when needed.',
        formula: 'best(i) = cost(i) + min(best(i−1), best(i−2))', use: 'Breaking paragraphs into lines, choosing charging stops on a route, and lining up two recordings in time.',
        breaks: 'Taking the cheapest next step looks sensible and ends up dearer. If the greedy answer fails on a small case, look for choices that build on each other like this.' },
      { nudge: 'Work back from the last pad. Which way into it is worth more?', aha: (l) => `The most is ${l.par} fish. Each pad is best reached through the better of two neighbours.`,
        term: 'Dynamic programming on a grid', idea: 'Each cell can only be entered from above or from the left. So its best total is its own value plus the better of those two, and one pass over the grid solves it.',
        formula: 'best(r, c) = v + max(best(r−1, c), best(r, c−1))', use: 'Seam carving to resize pictures, and comparing two files or DNA strands, which is the same walk over a table.',
        breaks: 'It needs a direction. If moves can also go back, cells depend on each other in circles and you need a shortest path search instead.' },
      { nudge: 'Each number adds up the ones before it. What does sinking one take away?', aha: (l) => `Exactly ${l.target} ways. Each stone's number is the ones before it, added together.`,
        term: 'Counting paths (Fibonacci)', idea: 'The ways to reach a step are the ways to reach each step that leads to it, added up. With hops of one or two that gives 1, 2, 3, 5, 8, 13.',
        formula: 'ways(n) = ways(n−1) + ways(n−2)', use: 'Counting how many passwords, routes or test cases are possible without listing them one by one.',
        breaks: 'The count grows so fast that a signed 32-bit integer overflows at the 47th Fibonacci number. A negative total is the usual sign. Use a wider type.' },
      { nudge: 'Who is asked often and also has a lot to work out?', aha: (l, s) => `${l.all} sums became ${sum(work(l, s.books))}. The answers worth keeping are asked for often and slow to work out.`,
        term: 'Memoisation', idea: 'When the same question keeps coming up, store its answer. Work then falls from exponential to one calculation per different question. If space is short, keep answers that are both frequent and costly.',
        formula: 'saving ≈ (times asked − 1) × cost', use: 'Caching function results, useMemo in React, recursive parsers, and storing an expensive query that many pages share.',
        breaks: 'A stored answer goes stale when its inputs change, or the store grows without limit. Check what the key includes and when entries are thrown away.' },
      { nudge: 'Is a cold stone worth crossing? Compare it with the sun behind it.', aha: (l, s) => (warmth(l, s.from, s.to) === l.par ? `+${l.par}. Whatever came just before your start adds up to less than nothing, so it stays out.` : `The warmest stretch gives +${l.par}. A short cold patch can be worth crossing.`),
        term: 'Maximum subarray (Kadane)', idea: 'Go along once with a running total. When it falls below zero, drop it and start fresh, because it can only drag down what follows. Remember the best total seen.',
        formula: 'run = max(x, run + x)', use: 'Finding the best stretch of days in sales or prices, and the busiest region in a signal or a log.',
        breaks: 'If every value is negative, code that starts its best at zero reports an empty stretch. Start from the first value instead.' },
    ],
    goal: (l) => ['Get the cat across with as little splashing as you can.', 'Hop right or down. Catch as many fish as you can.', `Leave exactly ${l.target} different ways across. Touch as few stones as you can.`,
      `Hand out ${l.books} ${l.books === 1 ? 'notebook' : 'notebooks'} so that the kittens do the fewest sums.`, 'Choose where to get on and off, and come out warmest.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = MAKE[f](this, rng, step); if (!l) continue;
        // From the second step on, the obvious way must score worse, and so must luck.
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if ((status.over && status.tips === 3) || lucky(this, l, rng, [40, 9, 6, 4][step])) continue; }
        return l;
      }
    },
    init: (l) => [{ at: -1, path: [] }, { r: 0, c: 0, path: [[0, 0]] }, { sunk: l.sunk ?? [], taps: 0 }, { books: [] }, { from: null, to: null, off: false }][l.facet],
    moves(l, s) {
      const n = l.stones?.length;
      if (l.facet === 0) return range(l.reach).map((d) => s.at + 1 + d).filter((j) => j <= n);
      if (l.facet === 1) return ['down', 'right'].filter((d) => (d === 'down' ? s.r < l.rows - 1 : s.c < l.cols - 1));
      if (l.facet === 2) return range(n);
      if (l.facet === 3) return range(n).filter((i) => !s.books.includes(i));
      return s.from === null ? range(n) : [...range(n).filter((i) => i > s.to), 'off'];
    },
    done: (l, s) => [() => s.at === l.stones.length, () => s.r === l.rows - 1 && s.c === l.cols - 1, () => ways(l, s.sunk).at(-1) === l.target, () => s.books.length === l.books, () => s.off][l.facet](),
    // Splashes, fish, stones touched, sums or warmth so far.
    score: (l, s) => [() => sum(s.path.map((i) => splash(l, i))), () => sum(s.path.map(([r, c]) => l.pads[r][c])), () => s.taps, () => sum(work(l, s.books)), () => (s.from === null ? 0 : warmth(l, s.from, s.to))][l.facet](),

    // An action is the number of a stone (the far bank is one more than the last), 'right' or 'down', or 'off'.
    act(l, s, a) {
      if (this.done(l, s) || !this.moves(l, s).includes(a)) return s;
      if (l.facet === 0) return { at: a, path: [...s.path, a] };
      if (l.facet === 1) { const r = s.r + (a === 'down' ? 1 : 0), c = s.c + (a === 'right' ? 1 : 0); return { r, c, path: [...s.path, [r, c]] }; }
      if (l.facet === 2) return { sunk: s.sunk.includes(a) ? s.sunk.filter((i) => i !== a) : [...s.sunk, a].sort((p, q) => p - q), taps: s.taps + 1 };
      if (l.facet === 3) return { books: [...s.books, a] };
      return a === 'off' ? { ...s, off: true } : { from: s.from ?? a, to: a, off: false };
    },
    status(l, s) {
      const over = this.done(l, s), got = this.score(l, s), f = l.facet;
      if (f === 0) { const end = got + (over ? 0 : driest(l, s.at).cost); return { over, won: over, tips: end <= l.par ? 3 : end <= l.par * 1.15 + 0.5 ? 2 : 1, text: `${got} ${got === 1 ? 'splash' : 'splashes'}, best is ${l.par}` }; }
      if (f === 1) { const end = got + pads(l, s.r, s.c) - l.pads[s.r][s.c]; return { over, won: over, tips: end >= l.par ? 3 : end >= l.par * 0.92 ? 2 : 1, text: `${got} fish, best is ${l.par}` }; }
      if (f === 2) { const extra = got + (over ? 0 : nearest(l, s.sunk).touch.length) - l.par; return { over, won: over, tips: Math.max(1, 3 - Math.max(0, Math.ceil(extra / 2))), text: `${got} touched, best is ${l.par}` }; }
      if (f === 3) { const end = handOut(l, s.books).total; return { over, won: over, tips: end <= l.par ? 3 : end <= l.par * 1.15 + 1 ? 2 : 1, text: `${got} sums, best is ${l.par}` }; }
      const end = over ? got : s.from === null ? l.par : bestOff(l, s.from, s.to).total;
      return { over, won: over, tips: end >= l.par ? 3 : end >= l.par * 0.8 ? 2 : 1, text: `warmth ${got > 0 ? '+' : got < 0 ? '−' : ''}${Math.abs(got)}, best is +${l.par}` };
    },
    solve(l, s = this.init(l)) {
      if (this.status(l, s).tips !== 3 || this.done(l, s)) return null;
      if (l.facet === 0) return driest(l, s.at).hops;
      if (l.facet === 1) { const moves = []; while (!this.done(l, s)) { const a = this.moves(l, s).sort((p, q) => { const v = (d) => pads(l, s.r + (d === 'down' ? 1 : 0), s.c + (d === 'right' ? 1 : 0)); return v(q) - v(p); })[0]; moves.push(a); s = this.act(l, s, a); } return moves; }
      if (l.facet === 2) return nearest(l, s.sunk).touch;
      if (l.facet === 3) return handOut(l, s.books).set.filter((i) => !s.books.includes(i));
      if (s.from === null) { const b = warmest(l.stones.map((x) => x.v)); return b.from === b.to ? [b.from, 'off'] : [b.from, b.to, 'off']; }
      const { b } = bestOff(l, s.from, s.to); return b > s.to ? [b, 'off'] : ['off'];
    },
    // The obvious way: the best-looking next step, every time.
    naive(l) {
      const moves = []; let s = this.init(l); const f = l.facet;
      if (f === 4) { const v = l.stones.map((x) => x.v), a = v.findIndex((x) => x > 0); let b = a; while (v[b + 1] > 0) b++; return b > a ? [a, b, 'off'] : [a, 'off']; }
      while (!this.done(l, s) && moves.length < 8 + (f < 2 ? 12 : 0)) {
        const go = this.moves(l, s); let a;
        if (f === 0) a = go.reduce((p, q) => (splash(l, q) < splash(l, p) ? q : p));
        if (f === 1) a = go.length === 1 ? go[0] : l.pads[s.r + 1][s.c] > l.pads[s.r][s.c + 1] ? 'down' : 'right';
        if (f === 2) { const off = (i) => Math.abs(ways(l, this.act(l, s, i).sunk).at(-1) - l.target); a = go.filter((i) => !moves.includes(i)).sort((p, q) => off(p) - off(q) || p - q)[0]; if (a === undefined) break; }
        if (f === 3) { const w = work(l, s.books); a = go.slice().sort((p, q) => w[q] - w[p] || p - q)[0]; }
        moves.push(a); s = this.act(l, s, a);
      }
      return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, job = ODD.jobs.stones, { rect: R, circle: C, path: P, line: L } = K, n = l.stones?.length ?? 0;
      const E = (x, y, rx, ry, fill, more = {}) => K.el('ellipse', { cx: x, cy: y, rx, ry, fill: K.c(fill), ...more });
      const still = K.fast || matchMedia('(prefers-reduced-motion: reduce)').matches;
      // One cat, any coat. Moods: awake, tired, cold.
      const cat = (size, tint = 'peach', mood = 'awake') => K.el('g', { transform: `scale(${size / 48})`, 'aria-hidden': 'true' },
        P('M10 17Q23 17 20 4', 'none', { stroke: `${tint}-d`, 'stroke-width': 5, 'stroke-linecap': 'round' }), P('M-12 20Q-13 3 0 3T12 20Z', tint), P('M4 3.6Q12 5 12 20H4Q7 10 4 3.6Z', `${tint}-d`), E(-1, 15, 5, 6, 'paper'),
        P('M-12-8-13-23-2-16Z', tint), P('M12-8 13-23 2-16Z', `${tint}-d`), P('M-10-12-10.5-18-5.5-15Z', 'rose'), E(0, -6, 13.5, 11.5, tint), P('M-3-17-2-12M2-17.5 1.5-12', 'none', { stroke: `${tint}-d`, 'stroke-width': 2.4, 'stroke-linecap': 'round' }), E(0, -2, 6, 4.2, 'paper'),
        mood === 'tired' ? P('M-8-7Q-5.5-5-3-7M3-7Q5.5-5 8-7', 'none', { stroke: 'on', 'stroke-width': 2, 'stroke-linecap': 'round' }) : [C(-5.5, -7, 1.9, 'on'), C(5.5, -7, 1.9, 'on')], P('M-1.8-4H1.8L0-2Z', 'rose-d'),
        mood === 'awake' ? P('M-3 0Q-1.5 1.5 0-1 1.5 1.5 3 0', 'none', { stroke: 'on', 'stroke-width': 1.4, 'stroke-linecap': 'round' }) : P('M-2.5 1Q0-1 2.5 1', 'none', { stroke: 'on', 'stroke-width': 1.4, 'stroke-linecap': 'round' }),
        mood === 'tired' ? P('M15-16Q18-11 15-9.5 12-11 15-16Z', 'sky-d') : null);
      const COATS = ['peach', 'lilac', 'butter', 'rose', 'sage'];
      const fish = (x, y, size, tint = 'peach') => K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})` }, P('M10 0 22-10V10Z', `${tint}-d`), P('M-20 0Q-6-15 13 0-6 15-20 0Z', tint), P('M-5 9Q5 7 13 0H-19Q-12 10-5 9Z', `${tint}-d`), C(-11, -2, 2, 'on'));
      const paw = (x, y, size, fill = 'soft') => K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})` }, E(0, 8, 11, 9, fill), C(-13, -3, 4.8, fill), C(-5, -10, 5, fill), C(5, -10, 5, fill), C(13, -3, 4.8, fill));
      const sun = (x, y, r) => [...range(8).map((k) => { const a = k * Math.PI / 4; return L(x + Math.cos(a) * r * 1.35, y + Math.sin(a) * r * 1.35, x + Math.cos(a) * r * 1.75, y + Math.sin(a) * r * 1.75, 'butter-d', r * 0.36); }), C(x, y, r, 'butter-d'), C(x - r * 0.12, y - r * 0.12, r * 0.85, 'butter')];
      const flake = (x, y, r) => range(3).map((k) => { const a = k * Math.PI / 3 + Math.PI / 6; return L(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, 'paper', r * 0.36); });

      // ---- the river ----
      const back = K.g(), under = K.g(), town = K.g(), folk = K.g(), top = K.g(); stage.append(back, under, town, folk, top); folk.style.pointerEvents = 'none';
      back.append(R(0, 0, 360, 460, 'sky-d', 0, { opacity: 0.4 }), R(0, 0, 360, 460, 'sky', 0, { opacity: 0.4 }));
      [[40, 70], [206, 64], [300, 150], [96, 158], [210, 214], [24, 236], [318, 262], [130, 300], [250, 326], [40, 388], [180, 396], [320, 396]].forEach(([x, y]) => back.append(P(`M${x - 16} ${y}q8-6 16 0t16 0`, 'none', { stroke: 'paper', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.5 })));
      const grass = (y, flip) => K.el('g', {}, P(flip ? `M0 0H360V${y - 6}Q330 ${y + 6} 296 ${y - 3}T220 ${y - 2} 140 ${y - 3} 64 ${y - 2} 0 ${y - 5}Z` : `M0 460H360V${y + 6}Q330 ${y - 6} 296 ${y + 3}T220 ${y + 2} 140 ${y + 3} 64 ${y + 2} 0 ${y + 5}Z`, 'sage-d', { transform: `translate(0 ${flip ? 4 : 0})` }), P(flip ? `M0 0H360V${y - 6}Q330 ${y + 6} 296 ${y - 3}T220 ${y - 2} 140 ${y - 3} 64 ${y - 2} 0 ${y - 5}Z` : `M0 460H360V${y + 10}Q330 ${y - 2} 296 ${y + 7}T220 ${y + 6} 140 ${y + 7} 64 ${y + 6} 0 ${y + 9}Z`, 'sage'));
      const farBank = K.g(0, 0), nearBank = K.g(0, 0); if (f !== 1) { farBank.append(grass(46, true)); nearBank.append(grass(f === 4 ? 404 : 414, false)); back.append(nearBank); }

      // ---- stones ----
      const small = f === 3 && n > 7, rx = f === 3 ? (small ? 28 : 31) : 29, ry = small ? 20 : 24;
      if (n && f !== 3) back.append(P(`M${l.stones.map((s) => `${s.x} ${s.y}`).join('L')}`, 'none', { stroke: 'paper', 'stroke-width': 5, 'stroke-dasharray': '1 11', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.8 }));
      const rock = (g, tint = 'paper', { ring, faint } = {}) => {
        const face = K.el('g', { class: 'face' }); K.clear(g); g.append(E(0, 0, rx + 3, ry + 3, 'transparent'), face); g.style.opacity = faint ?? 1;
        face.append(E(0, 9, rx + 5, ry - 2, 'sky-d', { opacity: 0.5 }), E(0, 6, rx, ry, tint === 'paper' ? 'lilac-d' : `${tint}-d`), E(0, 0, rx, ry, tint, ring ? { stroke: K.c(ring), 'stroke-width': 4.5 } : {})); return face;
      };
      const NAMES = ['Stone', '', 'Stone', 'Kitten', 'Stone'];
      const rocks = (l.stones ?? []).map((s, i) => {
        const g = K.g(s.x, s.y); town.append(g);
        return K.tap(g, async () => { if ((await act(i)) === false) mover?.shake(240); }, `${NAMES[f]} ${i + 1}${f === 0 ? `, ${s.v} splashes` : f === 4 ? `, ${s.v > 0 ? 'warm' : 'cold'} ${Math.abs(s.v)}` : ''}`);
      });

      // ---- the cat, and how it hops ----
      let mover = null, inner = null;
      if (f === 0 || f === 1 || f === 4) { inner = K.g(0, 0, cat(46)); mover = K.g(0, 0, inner); folk.append(mover); }
      const hop = async (who, body, x, y, ms = 230) => { if (!still && body.animate) body.animate([{ translate: '0 0' }, { translate: '0 -24px' }, { translate: '0 0' }], { duration: ms, easing: 'ease-in-out' }); await who.move(x, y, ms); };
      const ON = -20; // the cat sits a little above the middle of its stone

      // ---- lily pads for the grid ----
      const cell = f === 1 ? { w: 340 / l.cols, h: 372 / l.rows } : null, spot = (r, c) => [10 + cell.w * (c + 0.5), 74 + cell.h * (r + 0.5)], leaves = [];
      const basket = f === 1 || f === 0 ? K.g(180, 32) : null;
      if (f === 1) {
        for (let r = 0; r < l.rows; r++) { leaves.push([]); for (let c = 0; c < l.cols; c++) {
          const [x, y] = spot(r, c), g = K.g(x, y); town.append(g); leaves[r].push(g);
          K.tap(g, async () => { const s = ODD.now?.states?.at(-1), a = s && r === s.r + 1 && c === s.c ? 'down' : s && r === s.r && c === s.c + 1 ? 'right' : 'none'; if ((await act(a)) === false) mover.shake(240); }, r + c === 0 ? 'Start pad' : r === l.rows - 1 && c === l.cols - 1 ? 'Last pad' : `Pad with ${l.pads[r][c]} fish`);
        } }
        top.append(basket);
      }
      const pr = f === 1 ? Math.min(38, Math.min(cell.w, cell.h) / 2 - 3) : 0;
      const totals = f === 1 ? filled(l) : [], ideal = f === 1 ? bestWalk(l) : [];
      const leaf = (g, r, c, s, turned = job.done(l, s)) => {
        const face = K.el('g', { class: 'face' }), been = s.path.some(([y, x]) => y === r && x === c), open = !job.done(l, s) && ((r === s.r + 1 && c === s.c) || (r === s.r && c === s.c + 1)), lost = !been && !turned && (r < s.r || c < s.c), last = r === l.rows - 1 && c === l.cols - 1;
        K.clear(g); g.append(C(0, 0, pr + 2, 'transparent'), face); g.style.opacity = lost ? 0.3 : 1;
        const shape = `M0 0L${pr * 0.94} ${-pr * 0.34}A${pr} ${pr * 0.9} 0 1 1 ${pr * 0.5} ${-pr * 0.78}Z`;
        face.append(P(shape, been ? 'paper-d' : 'sage-d', { transform: 'translate(0 5)' }), P(shape, been ? 'paper' : 'sage', open ? { stroke: 'butter', 'stroke-width': 5, 'stroke-linejoin': 'round' } : {}));
        if (turned && !last) { // the end: every pad shows the most fish that can reach it, and the best walk is ringed
          const on = ideal.some(([y, x]) => y === r && x === c); if (on) face.append(P(shape, 'none', { stroke: 'butter-d', 'stroke-width': 4, 'stroke-linejoin': 'round' })); face.append(K.text(-pr * 0.2, pr * 0.24, totals[r][c], { size: pr > 30 ? 22 : 18, weight: 700, fill: 'on' }));
        } else if (last) face.append(K.art('flag', 0, -5, pr * 1.3)); else if (!been && l.pads[r][c]) face.append(fish(-pr * 0.32, 2, pr * 1.05, ['peach', 'rose', 'butter'][(r * 3 + c * 5) % 3]), K.text(pr * 0.42, 3, l.pads[r][c], { size: pr > 30 ? 22 : 19, weight: 700, fill: 'on' })); else if (been) face.append(paw(0, 0, pr * 0.9, 'paper-d'));
      };

      // ---- extras ----
      if (f === 0) { back.append(farBank); farBank.append(K.art('flag', 180, 22, 34), K.art('house', 62, 23, 36), K.art('flower', 300, 24, 28)); farBank.append(R(120, 0, 120, 46, 'transparent', 0)); K.tap(farBank, async () => { if ((await act(n)) === false) mover.shake(240); }, 'Far bank'); }
      const board3 = K.g(78, 26), landed = (k) => [152 + k * Math.min(26, 184 / Math.max(1, l.target - 1)), 28]; let crowd = [];
      if (f === 2) {
        back.append(farBank); top.append(board3);
        nearBank.append(K.text(348, 443, `hops of ${l.reach === 2 ? '1 or 2' : '1, 2 or 3'}`, { size: 15, anchor: 'end', fill: 'on' }));
        const gap = Math.min(24, 220 / l.target); crowd = range(l.target).map((k) => { const g = K.g(24 + k * gap, 432, cat(30, COATS[k % 5])); folk.append(g); return g; });
      }
      const mum = K.g(180, 28);
      if (f === 3) { back.append(farBank); top.append(mum);  }
      const spare = K.g(0, 0); if (f === 3) nearBank.append(spare);
      const tube = K.g(0, 0), off = f === 4 ? K.btn({ x: 200, y: 426, w: 150, h: 46, label: 'Get off', on: () => act('off') }) : null; if (f === 4) { top.append(tube, off); }
      const high = f === 4 ? Math.max(l.par, 12) * 1.15 : 1, zero = 236, scale = 150 / high;
      const drawTube = (t) => {
        K.clear(tube); const h = Math.max(-1, Math.min(1, t / high)) * 150, warm = t >= 0;
        tube.append(R(20, 62, 26, 340, 'paper-d', 13), R(20, 60, 26, 340, 'paper', 13), R(26, warm ? zero - h : zero, 14, Math.max(2, Math.abs(h)), warm ? 'rose' : 'sky-d', 6), L(16, zero, 50, zero, 'on', 3), C(33, 408, 17, warm ? 'rose-d' : 'sky-d'), C(32, 406, 17, warm ? 'rose' : 'sky'), L(14, zero - l.par * scale, 52, zero - l.par * scale, 'on', 2.5, { 'stroke-dasharray': '3 4' }));
        tube.append(K.text(32, 407, `${t > 0 ? '+' : t < 0 ? '−' : ''}${Math.abs(t)}`, { size: 16, weight: 700, fill: 'on' }));
        const g = sun(33, 34, 9); tube.append(...g);
      };

      // ---- who asks whom, drawn thicker the more often it happens ----
      const wires = f === 3 ? l.asks.flatMap((list, k) => list.map((j) => ({ k, j, n: P('', 'none', { stroke: 'ink', 'stroke-linecap': 'round' }), tip: P('M-7-8 9 0-7 8Z', 'ink', { opacity: 0.75 }) }))) : [];
      wires.forEach((w) => under.append(w.n, w.tip));
      const drawWires = (load) => wires.forEach(({ k, j, n: p, tip }) => {
        // Neighbours are joined straight, one further back curves round the outside, and two further back leans past the middle.
        const A = l.stones[k], B = l.stones[j], far = k - j, out = A.x < 180 ? -1 : 1, cx = far === 2 ? A.x + out * 88 : (A.x + B.x) / 2 + (far === 3 ? out * -14 : 0), cy = (A.y + B.y) / 2 + (far === 3 ? -12 : 0);
        const at = (m) => { const u = 1 - m; return [u * u * A.x + 2 * u * m * cx + m * m * B.x, u * u * A.y + 2 * u * m * cy + m * m * B.y]; };
        let m = 1; for (; m > 0.5; m -= 0.01) { const [x, y] = at(m); if (Math.hypot((x - B.x) / (rx + 9), (y - B.y) / (ry + 13)) > 1) break; } // the head stops just short of whoever is asked
        const [x, y] = at(m), [px, py] = at(m - 0.04), [tx, ty] = at(m - 0.05), [qx, qy] = [A.x + (cx - A.x) * (m - 0.05), A.y + (cy - A.y) * (m - 0.05)];
        p.setAttribute('d', `M${A.x} ${A.y}Q${qx} ${qy} ${tx} ${ty}`); p.setAttribute('stroke-width', 1.8 + Math.min(6, load[k] * 0.6)); p.setAttribute('opacity', 0.45);
        tip.setAttribute('transform', `translate(${x} ${y}) rotate(${Math.atan2(y - py, x - px) * 180 / Math.PI})`);
      });

      const label = (i, w) => { const t = String(w), wide = Math.max(28, K.measure(t, 17, 700) + 14), y = small ? 7 : 11; return [R(-wide / 2, y, wide, 24, 'paper', 12), K.text(0, y + 12, t, { size: 17, weight: 700, fill: 'on' })]; };
      const paintRock = {
        0: (s, i) => { const over = job.done(l, s), been = s.path.includes(i), open = !over && i > s.at && i <= s.at + l.reach, face = rock(rocks[i], over ? (been ? 'butter' : 'lilac') : been ? 'butter' : 'paper', { ring: open ? 'butter-d' : undefined, faint: !over && i < s.at && !been ? 0.45 : 1 });
          if (over) face.append(K.text(0, 0, reached(l)[i], { size: 21, weight: 700, fill: 'on' })); else if (been) face.append(paw(-10, 2, 20, 'butter-d'), K.text(9, 1, sum(s.path.filter((j) => j <= i).map((j) => splash(l, j))), { size: 19, weight: 700, fill: 'on' })); else { face.append(E(0, 3, 6 + splash(l, i) * 2.2, 4 + splash(l, i) * 1.7, 'sky', { opacity: 0.75 }), K.art('drop', -11, 0, 21), K.text(10, 1, splash(l, i), { size: 21, weight: 700, fill: 'on' })); } },
        2: (s, i, w) => { const sunk = s.sunk.includes(i); if (sunk) { K.clear(rocks[i]); rocks[i].style.opacity = 1; rocks[i].append(E(0, 0, rx, ry, 'sky-d', { opacity: 0.45 }), E(0, 0, rx, ry, 'none', { stroke: K.c('paper'), 'stroke-width': 3, 'stroke-dasharray': '5 7' }), E(0, 2, 12, 7, 'none', { stroke: K.c('paper'), 'stroke-width': 2.5, opacity: 0.8 })); } else rock(rocks[i], 'paper').append(K.text(0, 0, w[i], { size: 22, weight: 700, fill: 'on' })); },
        3: (s, i, w) => { const has = s.books.includes(i), tired = w[i] >= 5, face = rock(rocks[i], has ? 'butter' : w[i] >= 5 ? 'rose' : 'paper'); face.append(K.el('g', { transform: `translate(0 ${small ? -13 : -15})` }, cat(small ? 38 : 44, ['peach', 'lilac', 'sage'][i % 3], tired ? 'tired' : 'awake')), ...label(i, w[i])); if (has) face.append(K.el('g', { transform: 'translate(20 -8) rotate(8)' }, K.art('book', 0, 0, 27))); },
        4: (s, i) => { const v = l.stones[i].v, w = warmest(l.stones.map((x) => x.v)), missed = s.off && i >= w.from && i <= w.to, been = s.from !== null && i >= s.from && i <= s.to, past = s.from !== null && i < s.from, face = rock(rocks[i], v > 0 ? 'butter' : 'sky', { ring: been ? 'on' : undefined, faint: !missed && (past || (s.off && !been)) ? 0.4 : 1 }); if (missed && !been) face.append(E(0, 0, rx - 1, ry - 1, 'none', { stroke: K.c('on'), 'stroke-width': 3, 'stroke-dasharray': '5 5' }));
          face.append(...(v > 0 ? sun(-12, 0, 6) : flake(-13, 0, 8)), K.text(9, 1, `${v > 0 ? '+' : '−'}${Math.abs(v)}`, { size: 18, weight: 700, fill: 'on' })); },
      };
      const home = (s) => {
        if (f === 0) return s.at < 0 ? [l.stones[0].x, 424] : s.at === n ? [214, 24] : [l.stones[s.at].x, l.stones[s.at].y + ON - 8];
        if (f === 1) { const [x, y] = spot(s.r, s.c); return [x, y - 10]; }
        return s.from === null ? [92, 424] : s.off ? [92, 424] : [l.stones[s.to].x, l.stones[s.to].y + ON - 10];
      };
      const signs3 = (w) => { K.clear(board3); const t = w[n], ok = t === l.target, str = `${t} ${t === 1 ? 'way' : 'ways'}`, wide = K.measure(str, 20, 700) + 34; board3.append(R(-3, 0, 6, 22, 'peach-d', 2), R(-wide / 2, -17, wide, 34, ok ? 'butter-d' : 'peach-d', 9), R(-wide / 2, -19, wide, 33, ok ? 'butter' : 'paper', 9), K.text(0, -2, str, { size: 20, weight: 700, fill: 'on' })); };
      const mum3 = (total) => { K.clear(mum); const str = `${total} sums`, wide = K.measure(str, 19, 700) + 26; mum.append(K.el('g', { transform: 'translate(-58 -2)' }, cat(46, 'lilac')), R(-26, -14, wide, 32, 'paper-d', 14), R(-26, -16, wide, 32, 'paper', 14), P('M-24 2-34 8-20 10Z', 'paper'), K.text(-26 + wide / 2, 0, str, { size: 19, weight: 700, fill: 'on' })); };
      const spare3 = (s) => { K.clear(spare); const wide = l.books * 40 + 14; spare.append(R(180 - wide / 2, 418, wide, 38, 'paper-d', 14), R(180 - wide / 2, 416, wide, 37, 'paper', 14)); range(l.books).forEach((k) => spare.append(K.el('g', { opacity: k < s.books.length ? 0.25 : 1 }, K.art('book', 180 + (k - (l.books - 1) / 2) * 40, 435, 29)))); };
      const bag = (t) => { K.clear(basket); if (f === 1) basket.append(R(-58, -20, 116, 42, 'paper-d', 21), R(-58, -23, 116, 43, 'paper', 21), K.art('basket', -28, -2, 34), K.text(18, -1, t, { size: 23, weight: 700, fill: 'on' })); };

      function paint(s) {
        if (f === 1) { leaves.forEach((row, r) => row.forEach((g, c) => leaf(g, r, c, s))); bag(job.score(l, s)); }
        if (f === 0 || f === 4) l.stones.forEach((_, i) => paintRock[f](s, i));
        if (f === 0) { const on = s.at < n && n <= s.at + l.reach; farBank.style.opacity = 1; farBank.lit?.remove(); if (on) { farBank.lit = E(180, 23, 32, 17, 'none', { stroke: K.c('butter'), 'stroke-width': 5 }); farBank.append(farBank.lit); } }
        if (f === 2) { const w = ways(l, s.sunk); l.stones.forEach((_, i) => paintRock[2](s, i, w)); signs3(w); const done = job.done(l, s); crowd.forEach((c, k) => (done ? c.at(...landed(k)) : c.at(24 + k * Math.min(24, 220 / l.target), 432))); }
        if (f === 3) { const w = work(l, s.books); l.stones.forEach((_, i) => paintRock[3](s, i, w)); drawWires(w); mum3(sum(w)); spare3(s); }
        if (f === 4) { drawTube(job.score(l, s)); off.set({ dim: s.from === null || s.off }); }
        if (mover) mover.at(...home(s));
      }

      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          const over = job.done(l, s);
          if (f === 0) {
            K.sfx('whoosh'); if (a === n) farBank.lit?.remove(); await hop(mover, inner, ...(a === n ? [214, 24] : [l.stones[a].x, l.stones[a].y + ON - 8])); K.sfx('place');
            if (a < n) { paint(s); K.float(top, l.stones[a].x + 26, l.stones[a].y - 26, `+${splash(l, a)}`, 'on'); const drops = range(Math.min(9, splash(l, a))).map((k) => { const g = K.g(l.stones[a].x, l.stones[a].y, K.art('drop', 0, 0, 13)), t = -Math.PI * (0.12 + (0.76 * (k + 0.5)) / Math.min(9, splash(l, a))); top.append(g); g.move(l.stones[a].x + Math.cos(t) * 46, l.stones[a].y + Math.sin(t) * 38, 230); return g; }); await K.wait(200); drops.forEach((g) => g.remove()); }
            if (over) { // every stone turns over and shows the driest way to reach it
              K.sfx('good'); inner.pop(240); for (let i = 0; i < n; i++) { paintRock[0](s, i); rocks[i].pop(200); await K.wait(80); } await K.wait(260); paint(s);
            }
          }
          if (f === 1) {
            K.sfx('whoosh'); const [x, y] = spot(s.r, s.c), got = l.pads[s.r][s.c]; const half = () => { leaves.forEach((row, r) => row.forEach((g, c) => leaf(g, r, c, s, false))); bag(job.score(l, s)); }; await hop(mover, inner, x, y - 10); K.sfx('place');
            if (got) { const g = K.g(x, y, fish(0, 0, 34)); top.append(g); half(); g.move(150, 30, 260); await K.wait(230); g.remove(); basket.pop(180); } else half();
            if (over) { // the pads turn over one slanted line at a time, the way the totals are worked out
              K.sfx('good'); inner.pop(240); for (let d = 0; d < l.rows + l.cols - 1; d++) { leaves.forEach((row, r) => row.forEach((g, c) => { if (r + c === d) { leaf(g, r, c, s, true); g.pop(200); } })); await K.wait(100); } await K.wait(250);
            }
          }
          if (f === 2) {
            const w = ways(l, s.sunk), was = ways(l, prev.sunk); K.sfx(s.sunk.includes(a) ? 'soft' : 'place'); paintRock[2](s, a, w); rocks[a].pop(200); await K.wait(130);
            for (let i = a + 1; i < n; i++) if (w[i] !== was[i]) { paintRock[2](s, i, w); rocks[i].pop(200); K.sfx('tap'); await K.wait(65); } // the change runs on to every stone further along
            signs3(w); board3.pop(220); await K.wait(160);
            if (over) { // one kitten for every different way
              const all = []; const go = (i, path) => { if (i === n) { all.push(path); return; } if (i >= 0 && s.sunk.includes(i)) return; for (let d = 1; d <= l.reach && i + d <= n; d++) go(i + d, i + d < n ? [...path, i + d] : path); }; go(-1, []);
              K.sfx('good'); const step = Math.min(120, 900 / n);
              await Promise.all(crowd.map(async (c, k) => { await K.wait(k * 60); for (const i of all[k] ?? []) await c.move(l.stones[i].x + ((k % 3) - 1) * 6, l.stones[i].y - 14, step); await c.move(...landed(k), 160); })); paint(s); await K.wait(200);
            }
          }
          if (f === 3) {
            const w = work(l, s.books), was = work(l, prev.books), book = K.g(180 + (prev.books.length - (l.books - 1) / 2) * 40, 435, K.art('book', 0, 0, 29)); top.append(book); K.sfx('whoosh'); await book.move(l.stones[a].x + 20, l.stones[a].y - 8, 240); book.remove(); K.sfx('place');
            drawWires(w); for (let i = a; i >= 0; i--) if (w[i] !== was[i] || i === a) { paintRock[3](s, i, w); rocks[i].pop(200); await K.wait(55); }
            paint(s); mum.pop(220); await K.wait(200); if (over) { K.sfx('good'); rocks.forEach((r) => r.pop(260)); await K.wait(320); }
          }
          if (f === 4) {
            if (a === 'off') { K.sfx('whoosh'); paint({ ...s, off: false }); off.set({ dim: true }); await hop(mover, inner, 92, 424, 300); K.sfx('good'); paint(s); inner.pop(240); tube.pop(240); await K.wait(300); return undefined; }
            const first = prev.from === null ? a : prev.to + 1, ms = Math.min(230, 620 / (a - first + 1));
            for (let i = first; i <= a; i++) { const now = { from: s.from, to: i, off: false }; K.sfx(l.stones[i].v > 0 ? 'tap' : 'soft'); await hop(mover, inner, l.stones[i].x, l.stones[i].y + ON - 10, ms); paintRock[4](now, i); drawTube(warmth(l, s.from, i)); }
            paint(s);
          }
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'off' ? [200, 426] : f === 0 && a === n ? [180, 24] : f === 1 ? spot(s.r + (a === 'down' ? 1 : 0), s.c + (a === 'right' ? 1 : 0)) : [l.stones[a].x, l.stones[a].y] }],
      };
    },
  });
}
})();
(() => {
// Sign Repair: chunky letters on a shop sign. Fix them, slide them, cut them, wipe them, stamp them.
{
  const { ODD } = globalThis;
  const SHOPS = [['BAKERY', 'bread'], ['COFFEE', 'cup'], ['FLOWERS', 'flower'], ['CAMERAS', 'camera'], ['CLOCKS', 'clock'], ['RADIOS', 'radio'], ['BASKETS', 'basket'], ['PARCELS', 'parcel'], ['TICKETS', 'ticket'],
    ['PHONES', 'phone'], ['SOCKS', 'sock'], ['LETTERS', 'letter'], ['PLATES', 'plate'], ['BREAD', 'bread'], ['CAKES', 'cake'], ['SPOONS', 'spoon'], ['LOCKS', 'lock'], ['SHOES', 'shoe'], ['COATS', 'coat']];
  // Old sign and new sign for the rails. From the second row on, taking letters in reading order, from either end or straight down, always loses one.
  const RAILS = [[['COATS', 'SOCKS'], ['LOCKS', 'COATS']],
    [['SANDALS', 'RADIOS'], ['TROUSERS', 'PARCELS'], ['CARAVANS', 'PARCELS'], ['STICKERS', 'PARCELS'], ['CASTORS', 'RADIOS'], ['CROCKERY', 'PARCELS']],
    [['BISCUITS', 'TICKETS'], ['CASTLES', 'PLATES'], ['CRACKERS', 'PARCELS'], ['PRETZELS', 'PLATES'], ['RATTLES', 'LETTERS'], ['SPARKLER', 'PARCELS']],
    [['CRACKERS', 'CAMERAS'], ['PARASOLS', 'PARCELS'], ['PASTELS', 'PLATES'], ['CARAMELS', 'PARCELS']]];
  // Ribbons whose shortest piece sits in the middle. Unrolling it all, or pressing the two buttons blindly, mostly runs past it.
  const TAPES = [[['HAT', 'ARBHTTALT'], ['TEA', 'EYPTAAEPSA'], ['JAM', 'ATTJMMAFA'], ['PIE', 'IUZPLEEII']],
    [['HAT', 'AHCHBTTAWTA'], ['TEA', 'AENDETTATFXA'], ['PEN', 'ETZPKPPNNZESN'], ['CUP', 'PZCHCUYUPSUP']],
    [['LAMP', 'ACMDLMMPMVAGFM'], ['CAKE', 'EPKBKUCCAXAERC'], ['SOAP', 'PSLCSOOHAAPYO'], ['MILK', 'MGKYTLKIKSKMTI']],
    [['ROOM', 'MYOGOFORDRRMOHR'], ['FOOD', 'ODDTDFNFCKOFOVF'], ['BOOK', 'OWKPOTFOKKDBBOCB'], ['EGGS', 'GNUSBSEEGEFGKGPE']]];
  // Signs to squeeze. The longest repeat is wrong from the second row on, so is the commonest, and in the last row so is whatever saves most at once.
  const SIGNS = [['NUT FIG BUN NUT FIG', 'JAM PIE EGG JAM PIE', 'HAM BUN TEA HAM BUN'],
    ['JAM EGG JAM EGG NUT EGG JAM EGG', 'HAM SOUP HAM FIG HAM SOUP HAM SOUP', 'EGG PIE EGG PIE RICE PIE EGG PIE', 'EGG JAM EGG CORN EGG JAM EGG JAM'],
    ['HAM RICE EGG HAM EGG HAM RICE RICE', 'CORN CORN JAM BUN CORN BUN JAM BUN', 'SOUP HAM PIE HAM PIE SOUP SOUP HAM', 'BUN PIE SOUP SOUP PIE SOUP BUN PIE'],
    ['PIE RICE PIE RICE RICE HAM PIE JAM', 'NUT HAM NUT HAM JAM CORN HAM NUT', 'JAM NUT JAM NUT TEA NUT TEA JAM', 'NUT BUN CORN CORN BUN NUT BUN CORN']];
  const WALL = [['BREAD', 'HONEY', 'LEMON'], ['SOAP', 'CAKE', 'MILK', 'FISH', 'LAMP', 'COAT'], ['SUGAR', 'PEACH', 'COCOA'], ['BEAD', 'GOLD', 'TOYS', 'WINE']];
  const SPARE = 'KMRSWVYDLU', MARKS = 3;

  // ---- fewest fixes ---------------------------------------------------------------------------
  const grid = (a, b, step) => { // fills a table where each box looks only at its three neighbours
    const g = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_y, j) => step.start(i, j)));
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) g[i][j] = step.next(g, i, j, a[i - 1] === b[j - 1]);
    return g;
  };
  const FIX = { start: (i, j) => i + j, next: (g, i, j, same) => Math.min(g[i - 1][j - 1] + (same ? 0 : 1), g[i - 1][j] + 1, g[i][j - 1] + 1) };
  const KEEP = { start: () => 0, next: (g, i, j, same) => (same ? g[i - 1][j - 1] + 1 : Math.max(g[i - 1][j], g[i][j - 1])) };
  const fixes = (a, b) => grid(a, b, FIX)[a.length][b.length];
  const mend = (sign, want, a) => (a.do === 'take' ? sign.slice(0, a.at) + sign.slice(a.at + 1) : sign.slice(0, a.at) + want[a.at] + sign.slice(a.at + (a.do === 'change' ? 1 : 0)));

  // ---- letters that can stay ------------------------------------------------------------------
  const keepers = (a, b) => { // one best set of pairs that never cross
    const g = grid(a, b, KEEP), out = []; let i = a.length, j = b.length;
    while (i && j) { if (a[i - 1] === b[j - 1] && g[i][j] === g[i - 1][j - 1] + 1) out.unshift({ i: --i, to: --j }); else if (g[i - 1][j] >= g[i][j - 1]) i--; else j--; }
    return out;
  };

  // ---- shortest piece of ribbon ---------------------------------------------------------------
  const missing = (word, text) => { const have = [...text]; return [...word].filter((c) => { const k = have.indexOf(c); if (k < 0) return true; have.splice(k, 1); return false; }); };
  const piece = (l, from, to) => l.tape.slice(l.hits[from], l.hits[to - 1] + 1);
  const full = (l, from, to) => to > from && !missing(l.word, piece(l, from, to)).length;
  const shortest = (l, s) => { // best piece still within reach, since neither end can go back
    let best = s.best ? s.best[1] - s.best[0] : Infinity;
    for (let to = Math.max(1, s.to); to <= l.hits.length; to++) for (let from = s.from; from < to; from++) if (full(l, from, to)) best = Math.min(best, l.hits[to - 1] - l.hits[from] + 1);
    return best;
  };

  // ---- the dusty sign -------------------------------------------------------------------------
  // `can` holds one number per row: bit p is on while the word could still start at place p.
  const count = (x) => { let n = 0; for (; x; x &= x - 1) n++; return n; };
  const size = (can) => can.reduce((a, b) => a + count(b), 0);
  // What a wiped tile could say, and which starts that leaves. Every answer must rule something out.
  const answers = (word, row, c) => {
    let over = 0; const by = {};
    for (let p = 0; row >> p; p++) if (row >> p & 1 && c >= p && c < p + word.length) { over |= 1 << p; by[word[c - p]] = (by[word[c - p]] || 0) | 1 << p; }
    return over ? [['', row & ~over], ...Object.entries(by).map(([ch, bits]) => [ch, (row & ~over) | bits])].filter(([, left]) => left !== row) : [];
  };
  const books = {};
  const wipes = (word, can) => { // wipes needed from here if the sign is as unhelpful as it can be; only how the starts lie to each other matters
    const rows = can.filter(Boolean).map((x) => x / (x & -x)).sort((a, b) => b - a), book = (books[word] ??= new Map()), key = rows.join();
    if (size(rows) <= 1) return 0;
    if (book.has(key)) return book.get(key);
    let best = 99;
    rows.forEach((row, r) => {
      if (r && row === rows[r - 1]) return;
      for (let c = 0; row >> Math.max(0, c - word.length + 1); c++) {
        let worst = 0;
        for (const [, left] of answers(word, row, c)) { const next = rows.slice(); next[r] = left; if (next.some(Boolean)) worst = Math.max(worst, 1 + wipes(word, next)); if (worst >= best) break; }
        if (worst && worst < best) best = worst;
      }
    });
    book.set(key, best); return best;
  };
  const home = (can) => { const r = can.findIndex(Boolean); let p = 0; while (!(can[r] >> p & 1)) p++; return [r, p]; }; // first place the word still fits
  const under = (l, s, order) => { // the tile to wipe below the stencil, trying its letters in this order
    const [r, p] = home(s.can);
    for (const k of order) if (s.seen[r * l.cols + p + k] === undefined && answers(l.word, s.can[r], p + k).length) return r * l.cols + p + k;
    return null;
  };

  // ---- stamps ---------------------------------------------------------------------------------
  const inked = (s) => s.seq.length + s.stamps.reduce((a, x) => a + x.length + 1, 0);
  const repeats = (seq) => {
    const seen = new Set(), out = [];
    for (let n = 2; n <= seq.length / 2; n++) for (let i = 0; i + n <= seq.length; i++) { const x = seq.slice(i, i + n); if (!seen.has(x) && seq.indexOf(x, i + n) > 0) { seen.add(x); out.push(x); } }
    return out;
  };
  const stampOn = (s, x) => ({ ...s, seq: s.seq.split(x).join(String(s.stamps.length)), stamps: [...s.stamps, x] });
  const times = (seq, x) => seq.split(x).length - 1, gain = (seq, x) => times(seq, x) * (x.length - 1) - x.length - 1;
  const tightest = (l, s) => { // [cost, stamps to make] for the best way on from here
    let best = [inked(s), []]; const left = l.max - s.stamps.length;
    if (left > 0) for (const x of repeats(s.seq)) { const [c, rest] = left > 1 ? tightest(l, stampOn(s, x)) : [inked(s) - gain(s.seq, x), []]; if (c < best[0]) best = [c, [x, ...rest]]; }
    return best;
  };
  const spot = (seq, x) => ({ from: seq.indexOf(x), to: seq.indexOf(x) + x.length - 1 });

  const job = {
    id: 'typo',
    facets: [
      { nudge: 'Before you swap a letter, see what lines up if everything shifts by one.', aha: (l, s) => `${s.used} ${s.used === 1 ? 'fix' : 'fixes'}. One letter in or out can put all the rest in place.`,
        term: 'Edit distance', idea: 'The distance between two words is the fewest inserts, deletes and changes that turn one into the other. Each cell of the table needs only its three neighbours.',
        formula: 'd = min(left + 1, up + 1, diagonal + (0 or 1))', use: 'Spell checkers, fuzzy search, matching customer names that were typed slightly wrong, and comparing DNA.',
        breaks: 'Comparing every pair of long texts is slow, since cost grows with length × length. Filter by length or shared pieces first, then measure only the likely ones.' },
      { nudge: 'A letter pulled far across blocks everyone behind it.', aha: (l, s) => `${s.links.length} of ${l.old.length} old letters stayed, in the same order as before.`,
        term: 'Longest common subsequence', idea: 'The most items two lists share in the same order, gaps allowed. What is not in it was added or removed.',
        formula: 'match: diagonal + 1, else max(left, up)', use: 'git diff keeps as many shared lines as it can, in order, and shows the rest as added or removed. Android’s DiffUtil does the same for lists on screen.',
        breaks: 'A block that moved shows as deleted in one place and added in another. If a change list looks huge, check for moved blocks or changed white space.' },
      { nudge: 'Every lamp lit? See how much the left end can spare.', aha: (l, s) => `${s.best[1] - s.best[0]} letters out of ${l.tape.length}, and neither end ever had to go back.`,
        term: 'Sliding window', idea: 'Move the right end until the stretch is good enough, then pull in the left end while it stays good. Each end only moves forward, so one pass finds the best.',
        formula: 'at most 2n steps, not n²', use: 'Rate limits over the last minute, the longest run without a repeat, and finding the shortest log extract that holds every event.',
        breaks: 'It needs a rule that growing never spoils and shrinking never fixes. With negative numbers in a sum that fails, so use running totals instead.' },
      { nudge: 'Which tile under the stencil can rule out the most places at once?', aha: (l, s) => `${s.used} wipes for ${l.cols * l.rows} tiles. The far end of the word lets you skip the most.`,
        term: 'Boyer-Moore string search', idea: 'Compare the pattern from its last letter. A letter that does not fit lets the pattern jump ahead, often by its whole length, so most of the text is never read.',
        formula: 'best case ≈ n / m checks', use: 'Text editors and search tools such as grep, where a longer search word is often faster to find.',
        breaks: 'Short patterns and small alphabets give tiny jumps. For DNA or raw bits use an automaton or KMP, which never steps back in the text.' },
      { nudge: 'Long pieces save more each time. Short ones turn up more often.', aha: (l, s) => `${l.text.length} tiles became ${inked(s)}. What counts is how long a piece is times how often it comes.`,
        term: 'Dictionary compression', idea: 'Store a repeated piece once and point to it with a short tag. A piece is worth it when length times repeats beats the cost of the entry and its tags.',
        formula: 'saved = r(n − 1) − (n + 1)', use: 'zip, gzip and PNG replace repeats with short references. Columns in analytics tables store each distinct value once.',
        breaks: 'Files already compressed or encrypted have no repeats left, so they grow a little. If a payload does not shrink, check whether it was compressed before.' },
    ],
    goal: (l) => [`Make the sign say ${l.want} with the fewest fixes.`, 'Reuse the most old letters. They cannot pass each other on the rail.', `Cut the shortest piece with every letter of ${l.word}.`,
      `Find where ${l.word} is hiding. Wipe as few tiles as you can.`, `Swap repeats for ${l.max === 1 ? 'one stamp' : 'two stamps'}. Leave the fewest tiles.`][l.facet],

    make(rng, f, step) {
      const letters = 'ABCDEFGHIKLMNOPRSTUWY', mine = (k) => SHOPS.filter((_, i) => i % 4 === (step + k) % 4); // every level gets its own shops
      for (;;) {
        const l = { facet: f };
        if (f === 0) {
          [l.want, l.art] = rng.pick(mine(0)); l.sign = l.want;
          // The wind took letters out and somebody put them back wrong.
          const how = [['lose'], ['lose', 'swap'], ['lose', 'slip', 'swap'], ['slip', 'lose', 'swap', 'slip']][step];
          for (const h of how) {
            const at = rng.int(0, l.sign.length - 1), ch = rng.pick([...letters]);
            l.sign = h === 'lose' ? l.sign.slice(0, at) + l.sign.slice(at + 1) : h === 'swap' ? l.sign.slice(0, at) + ch + l.sign.slice(at + 1) : l.sign.slice(0, at) + ch + l.sign.slice(at);
          }
          l.par = fixes(l.sign, l.want); l.cols = Math.max(l.want.length, l.sign.length) + 1;
          if (l.par !== how.length || l.cols > 8 || l.sign[0] !== l.want[0] && step === 0) continue;
          if (step && this.naive(l).length < l.par + 2) continue;
        }
        if (f === 1) { [l.old, l.want] = rng.pick(RAILS[step]); [, l.art] = SHOPS.find((x) => x[0] === l.want); l.par = keepers(l.old, l.want).length; }
        if (f === 2) { [l.word, l.tape] = rng.pick(TAPES[step]); l.hits = [...l.tape].flatMap((c, i) => (l.word.includes(c) ? [i] : [])); l.par = shortest(l, this.init(l)); }
        if (f === 3) {
          l.word = rng.pick(WALL[step]); l.cols = step % 2 ? 8 : 9; l.rows = step < 2 ? 2 : 3; l.salt = rng.int(0, 99);
          l.par = wipes(l.word, this.init(l).can);
          if (this.solve(l).length !== l.par) continue; // checking the far end first must really be the best plan here
        }
        if (f === 4) { l.max = step < 2 ? 1 : 2; l.text = rng.pick(SIGNS[step]).replaceAll(' ', ''); [l.par] = tightest(l, this.init(l)); }
        return l;
      }
    },
    init: (l) => [
      () => ({ sign: l.sign, used: 0 }), () => ({ links: [], done: false }), () => ({ from: 0, to: 0, best: null }),
      () => ({ seen: {}, used: 0, can: Array(l.rows).fill((1 << (l.cols - l.word.length + 1)) - 1) }), () => ({ seq: l.text, stamps: [], done: false }),
    ][l.facet](),

    // Actions: { do, at } | { i, to } or { back } | 'out' or 'snip' | a tile number | { from, to }. 'on' is the big button.
    act(l, s, a) {
      if (l.facet === 0) {
        const { at } = a, n = s.sign.length;
        if (!(at >= 0) || (a.do !== 'take' && at >= l.want.length) || at > (a.do === 'add' ? n : n - 1)) return s;
        if (a.do === 'add' ? n >= l.cols : a.do === 'take' ? n < 2 : s.sign[at] === l.want[at]) return s;
        return { sign: mend(s.sign, l.want, a), used: s.used + 1 };
      }
      if (l.facet === 1) {
        if (s.done) return s;
        if (a === 'on') return s.links.length ? { ...s, done: true } : s;
        if (a.back !== undefined) return s.links.some((k) => k.i === a.back) ? { ...s, links: s.links.filter((k) => k.i !== a.back) } : s;
        if (l.old[a.i] === undefined || l.old[a.i] !== l.want[a.to] || s.links.some((k) => k.i === a.i && k.to === a.to)) return s;
        // Whoever is in the way falls off the rail.
        return { ...s, links: [...s.links.filter((k) => (k.i < a.i && k.to < a.to) || (k.i > a.i && k.to > a.to)), { i: a.i, to: a.to }].sort((p, q) => p.i - q.i) };
      }
      if (l.facet === 2) {
        const t = { ...s };
        if (a === 'out' && s.to < l.hits.length) t.to++; else if (a === 'snip' && s.to - s.from > 1) t.from++; else return s;
        const span = [l.hits[t.from], l.hits[t.to - 1] + 1];
        if (full(l, t.from, t.to) && (!s.best || span[1] - span[0] < s.best[1] - s.best[0])) t.best = span;
        return t;
      }
      if (l.facet === 3) {
        const r = Math.floor(a / l.cols), c = a % l.cols;
        if (!(a >= 0 && r < l.rows) || s.seen[a] !== undefined || size(s.can) <= 1) return s;
        let pick = null, worst = -1;
        for (const [ch, left] of answers(l.word, s.can[r], c)) { const can = s.can.slice(); can[r] = left; if (!can.some(Boolean)) continue; const w = wipes(l.word, can); if (w > worst) { worst = w; pick = [ch, can]; } }
        if (!pick) return s;
        const dull = [...SPARE].filter((ch) => !l.word.includes(ch));
        return { seen: { ...s.seen, [a]: pick[0] || dull[(a * 7 + l.salt) % dull.length] }, used: s.used + 1, can: pick[1] };
      }
      if (s.done) return s;
      if (a === 'on') return s.stamps.length ? { ...s, done: true } : s;
      const x = s.seq.slice(a.from, a.to + 1);
      return s.stamps.length < l.max && x.length > 1 && s.seq.split(x).length > 2 ? stampOn(s, x) : s;
    },
    status(l, s) {
      const coins = (gap) => (gap <= 0 ? 3 : gap === 1 ? 2 : 1);
      if (l.facet === 0) { const over = s.sign === l.want; return { over, won: over, tips: coins(s.used + fixes(s.sign, l.want) - l.par), text: `${s.used} ${s.used === 1 ? 'fix' : 'fixes'}, best is ${l.par}` }; }
      if (l.facet === 1) return { over: s.done, won: s.done, tips: s.done ? coins(l.par - s.links.length) : 3, text: `${s.links.length} reused, best is ${l.par}` };
      if (l.facet === 2) {
        const reach = shortest(l, s), now = s.best ? s.best[1] - s.best[0] : Infinity, over = now === l.par || (s.to === l.hits.length && now === reach);
        return { over, won: over && !!s.best, tips: reach === Infinity ? 0 : coins(reach - l.par), text: s.best ? `${now} letters, best is ${l.par}` : `No full piece yet, best is ${l.par}`, why: 'You snipped a letter off before a full piece was ready.' };
      }
      if (l.facet === 3) { const over = size(s.can) === 1; return { over, won: over, tips: coins(Math.ceil((s.used + wipes(l.word, s.can) - l.par) / 2)), text: `${s.used} ${s.used === 1 ? 'wipe' : 'wipes'}, best is ${l.par}` }; }
      const gap = (s.done ? inked(s) : tightest(l, s)[0]) - l.par;
      return { over: s.done, won: s.done, tips: coins(Math.ceil(gap / 2)), text: `${inked(s)} tiles, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      const moves = [], go = (a) => { moves.push(a); s = this.act(l, s, a); };
      if (l.facet === 0) while (s.sign !== l.want) {
        let at = 0; while (s.sign[at] === l.want[at]) at++;
        const left = fixes(s.sign, l.want), next = ['take', 'change', 'add'].map((d) => ({ do: d, at })).find((a) => { const t = this.act(l, s, a); return t !== s && fixes(t.sign, l.want) < left; });
        if (!next) return null; go(next);
      }
      if (l.facet === 1) { for (const k of keepers(l.old, l.want)) if (!s.links.some((x) => x.i === k.i && x.to === k.to)) go(k); go('on'); }
      if (l.facet === 2) { if (shortest(l, s) > l.par) return null; while (!this.status(l, s).over) go(full(l, s.from, s.to) ? 'snip' : 'out'); }
      if (l.facet === 3) while (size(s.can) > 1) go(under(l, s, [...l.word].map((_, k) => l.word.length - 1 - k)));
      if (l.facet === 4) { for (const x of tightest(l, s)[1]) go(spot(s.seq, x)); go('on'); }
      return moves;
    },
    // The obvious ways: swap each letter that looks wrong, take the first match, unroll it all, read from the left, stamp the longest piece.
    naive(l) {
      const moves = []; let s = this.init(l); const go = (a) => { moves.push(a); s = this.act(l, s, a); };
      if (l.facet === 0) { for (let i = 0; i < l.want.length; i++) if (s.sign[i] !== l.want[i]) go({ do: i < s.sign.length ? 'change' : 'add', at: i }); while (s.sign.length > l.want.length) go({ do: 'take', at: s.sign.length - 1 }); }
      if (l.facet === 1) { let after = 0; [...l.old].forEach((c, i) => { const to = l.want.indexOf(c, after); if (to >= 0) { go({ i, to }); after = to + 1; } }); go('on'); }
      if (l.facet === 2) { while (s.to < l.hits.length) go('out'); while (full(l, s.from + 1, s.to)) go('snip'); }
      if (l.facet === 3) while (size(s.can) > 1) go(under(l, s, [...l.word].map((_, k) => k)));
      if (l.facet === 4) { while (s.stamps.length < l.max) { const x = repeats(s.seq).sort((a, b) => b.length - a.length)[0]; if (!x) break; go(spot(s.seq, x)); } go('on'); }
      return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, back = K.g(), play = K.g(), top = K.g(), P = K.path, R = K.rect; stage.append(back, play, top);
      // The awning is on every sign job, so the board always reads as a shop front.
      for (let i = 0; i < 10; i++) back.append(P(`M${i * 36} 0H${i * 36 + 36}V24a18 11 0 0 1-36 0Z`, i % 2 ? 'paper' : 'rose'), P(`M${i * 36} 22V24a18 11 0 0 0 36 0V22a18 11 0 0 1-36 0Z`, i % 2 ? 'paper-d' : 'rose-d'));
      const board = (y, h, x = 10, w = 340) => back.append(R(x, y + 5, w, h, 'lilac-d', 14), R(x, y, w, h, 'lilac', 14), ...[x + 9, x + w - 9].flatMap((cx) => [K.circle(cx, y + 9, 2.4, 'lilac-d'), K.circle(cx, y + h - 9, 2.4, 'lilac-d')]));
      const letter = (x, y, w, h, ch, fill = 'paper', more = {}) => K.tile({ x, y, w, h, label: ch, fill, r: 8, size: Math.min(28, w * 0.7), ...more });
      const views = [fixing, sliding, cutting, wiping, stamping];
      return views[f]();

      // Tools at the bottom, the wanted word above, the broken sign between them.
      function fixing() {
        const pitch = Math.min(46, 330 / l.cols), X = (i) => 180 + (i - (l.cols - 1) / 2) * pitch, Y = 190, tiles = []; let tool = 'change';
        const slip = K.g(), lamps = K.g(), shop = K.g(), row = K.g(), kit = K.g(); play.append(slip, lamps, shop, row, kit); board(152, 76);
        slip.append(R(10, 50, 340, 48, 'paper-d', 10), R(10, 46, 340, 48, 'paper', 10));
        [...l.want].forEach((c, i) => { slip.append(K.text(X(i), 70, c, { size: Math.min(26, pitch * 0.66), weight: 700, fill: 'on' })); });
        const TOOLS = [['change', 'Change'], ['add', 'Squeeze in'], ['take', 'Take out']];
        const icon = (t) => (t === 'change' ? [R(-19, -13, 20, 22, 'peach', 4), R(-1, -9, 20, 22, 'sky', 4), P('M-12-18Q0-26 11-17M12-23V-16H5', 'none', { stroke: 'on', 'stroke-width': 2.6, 'stroke-linecap': 'round' })]
          : t === 'add' ? [R(-28, -9, 18, 20, 'peach', 4), R(10, -9, 18, 20, 'peach', 4), R(-8, -21, 16, 20, 'sky', 4), P('M0 1V11M-4 7 0 11 4 7', 'none', { stroke: 'on', 'stroke-width': 2.6, 'stroke-linecap': 'round' })]
            : [R(-28, -9, 18, 20, 'peach', 4), R(10, -9, 18, 20, 'peach', 4), R(-8, -6, 16, 20, 'rose', 4), P('M0-10V-21M-4-17 0-21 4-17', 'none', { stroke: 'on', 'stroke-width': 2.6, 'stroke-linecap': 'round' })]);
        const tools = Object.fromEntries(TOOLS.map(([t, name], i) => {
          const n = K.g(68 + i * 112, 404); kit.append(K.tap(n, () => { tool = t; K.sfx('tap'); paintKit(); }, name));
          return [t, n];
        }));
        const spots = K.g(); play.append(spots); let state;
        function paintKit() {
          for (const [t, name] of TOOLS) { const n = tools[t], on = t === tool; K.clear(n); n.append(K.el('g', { class: 'face' }, R(-51, -35, 102, 74, on ? 'butter-d' : 'paper-d', 16), R(-51, -39, 102, 74, on ? 'butter' : 'paper', 16, on ? { stroke: 'ink', 'stroke-width': 3 } : {}), K.el('g', { transform: 'translate(0 -8)' }, ...icon(t)), K.text(0, 22, name, { size: 15, fill: 'on' }))); }
          K.clear(spots);
          if (tool === 'add') for (let i = 0; i <= Math.min(state.sign.length, l.want.length - 1); i++) spots.append(K.circle(X(i) - pitch / 2, Y - 36, 9, 'butter', { stroke: 'on', 'stroke-width': 1.6 }), P(`M${X(i) - pitch / 2 - 4} ${Y - 36}h8m-4-4v8`, 'none', { stroke: 'on', 'stroke-width': 2 }));
          spots.style.pointerEvents = 'none'; if (tiles.end) tiles.end.style.opacity = tool === 'add' ? 1 : 0.4;
        }
        const bulb = (i, on) => { const g = K.g(X(i), 122, K.art(on ? 'bulb' : 'bulboff', 0, 0, 34)); g.style.rotate = '180deg'; return g; };
        function paint(s) {
          state = s; K.clear(row); K.clear(lamps); K.clear(shop); tiles.length = 0; tiles.end = null; lamps.all = [];
          const won = s.sign === l.want;
          [...l.want].forEach((c, i) => { const b = bulb(i, s.sign[i] === c); lamps.all.push(b); lamps.append(b); });
          for (let i = 0; i < s.sign.length; i++) { const t = letter(X(i), Y, pitch - 4, 56, s.sign[i], s.sign[i] === l.want[i] ? 'butter' : 'paper'); tiles.push(t); row.append(K.tap(t, () => act({ do: tool, at: i }), `Letter ${i + 1}, ${s.sign[i]}`)); }
          if (s.sign.length < l.want.length) { const n = s.sign.length, e = K.slot({ x: X(n), y: Y, w: pitch - 4, h: 56, r: 8 }); tiles.end = e; row.append(K.tap(e, () => act({ do: 'add', at: n }), 'The end of the sign')); }
          shop.append(R(17, 246, 222, 106, 'on', 10), R(17, 242, 222, 106, 'on', 10), R(23, 248, 210, 94, won ? 'sage' : 'sage-d', 6), R(23, 330, 210, 12, 'peach-d', 3), ...[0, 1, 2].map((k) => K.art(l.art, 66 + k * 62, 303, 54)),
            P('M27 252H84L56 286H27Z', 'paper', { opacity: 0.35 }), R(253, 242, 90, 110, 'on', 10), R(259, 248, 78, 104, won ? 'butter' : 'lilac-d', 5), won ? K.person(l.want.charCodeAt(1), 298, 312, 86) : R(270, 260, 56, 36, 'sky', 5), won ? '' : K.circle(326, 314, 4.5, 'butter'));
          paintKit();
        }
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            K.sfx(a.do === 'take' ? 'soft' : 'place'); K.clear(spots);
            const t = tiles[a.at];
            if (a.do === 'change') { t.set({ label: l.want[a.at], fill: 'butter' }); await t.pop(200); }
            if (a.do === 'add') { for (let i = a.at; i < tiles.length; i++) tiles[i].move(X(i + 1), Y, 200); await K.wait(170); const n = letter(X(a.at), Y - 44, pitch - 4, 56, l.want[a.at], 'butter'); row.append(n); await n.move(X(a.at), Y, 160); }
            if (a.do === 'take') { t.parentNode.append(t); t.move(X(a.at), Y + 120, 260); t.fade(0, 260); await K.wait(120); for (let i = a.at + 1; i < tiles.length; i++) tiles[i].move(X(i - 1), Y, 200); await K.wait(200); }
            paint(s);
            // Lamps that have just come on light up one after another.
            let lit = 0; for (let i = 0; i < l.want.length; i++) if (s.sign[i] === l.want[i] && prev.sign[i] !== l.want[i]) { lamps.all[i].pop(240); tiles[i].pop(240); lit++; await K.wait(45); }
            if (lit > 1 || s.sign === l.want) K.sfx('good'); if (s.sign === l.want) await K.wait(500);
            return undefined;
          },
          where: (s, a) => { const on = [X(a.at), Y]; return a.do === tool || a.at === s.sign.length ? [{ tap: on }] : [{ tap: [68 + TOOLS.findIndex((t) => t[0] === a.do) * 112, 404] }, { tap: on }]; },
        };
      }

      // Old letters slide down rails into the new sign.
      function sliding() {
        const wide = Math.max(l.old.length, l.want.length), pitch = Math.min(50, 326 / wide), w = pitch - 5, X = (n, i) => 180 + (i - (n - 1) / 2) * pitch, A = 92, B = 318, h = 56; back.append(R(24, 142, 312, 128, 'well', 14), K.g(180, 206, K.art(l.art, 0, 0, 92))); back.lastChild.style.opacity = 0.55;
        const at = (i) => [X(l.old.length, i), A], slot = (j) => [X(l.want.length, j), B]; let picked = null, state, tiles = [];
        board(54, 76); board(280, 76); const rails = K.g(), row = K.g(), slots = K.g(), go = K.btn({ x: 180, y: 424, w: 160, label: 'Hang it', on: () => act('on') }); play.append(rails, slots, row, go);
        const fits = (i) => [...l.want].map((c, j) => j).filter((j) => l.want[j] === l.old[i]);
        const rail = (i, j, live) => { const [x, y] = at(i), [x2, y2] = slot(j); return P(`M${x} ${y + 34}C${x} ${y + 116} ${x2} ${y2 - 116} ${x2} ${y2 - 34}`, 'none', { stroke: live ? 'ink' : 'line', 'stroke-width': live ? 5 : 3, 'stroke-linecap': 'round', ...(live ? {} : { 'stroke-dasharray': '2 9' }) }); };
        function choose(i) {
          const link = state.links.find((k) => k.i === i), to = fits(i);
          if (link && picked !== i) { picked = null; act({ back: i }); return; }
          if (!to.length) { K.sfx('no'); tiles[i].shake(); return; }
          if (to.length === 1) { act({ i, to: to[0] }); return; }
          picked = picked === i ? null : i; K.sfx('tap'); paint(state);
        }
        function paint(s) {
          state = s; K.clear(rails); K.clear(row); K.clear(slots); tiles = [];
          const held = Object.fromEntries(s.links.map((k) => [k.i, k.to])), taken = new Set(s.links.map((k) => k.to));
          [...l.old].forEach((c, i) => { const [x, y] = at(i); slots.append(R(x - w / 2, y - h / 2, w, h, 'lilac-d', 8)); if (held[i] !== undefined) rails.append(rail(i, held[i], true)); else if (picked === i) fits(i).forEach((j) => rails.append(rail(i, j, false))); });
          [...l.want].forEach((c, j) => {
            const [x, y] = slot(j), bought = s.done && !taken.has(j), aim = picked !== null && l.old[picked] === c;
            if (bought) { slots.append(letter(x, y, w, h, c, 'rose')); return; }
            const n = K.g(x, y, R(-w / 2, -h / 2, w, h, aim ? 'butter' : 'lilac-d', 8, aim ? { stroke: 'ink', 'stroke-width': 2.5 } : {}), K.text(0, 0, c, { size: Math.min(26, w * 0.66), fill: 'on' })); n.lastChild.style.opacity = aim ? 1 : 0.62; if (taken.has(j)) n.lastChild.remove();
            slots.append(K.tap(n, () => { if (picked !== null && l.old[picked] === c) { const i = picked; picked = null; act({ i, to: j }); } else K.sfx('no'); }, `Place for ${c}`));
          });
          [...l.old].forEach((c, i) => {
            const [x, y] = held[i] === undefined ? at(i) : slot(held[i]), t = letter(x, y, w, h, c, held[i] === undefined ? 'paper' : 'butter', { mark: picked === i ? 'pick' : undefined }); tiles.push(t); row.append(t);
            if (s.done) { if (held[i] === undefined) t.set({ dim: true }); return; }
            K.drag(t, { label: `Old letter ${i + 1}, ${c}`, zones: () => [...l.want].map((_, j) => ({ id: j, x: slot(j)[0], y: slot(j)[1], w, h })), onTap: () => choose(i), onDrop: (j) => { if (l.want[j] !== c || held[i] === j) return false; picked = null; act({ i, to: j }); return true; } });
          });
          go.set({ dim: !s.links.length || s.done });
        }
        return {
          async draw(s, prev, a) {
            picked = null; if (!prev) return paint(s);
            const gone = prev.links.filter((k) => !s.links.some((x) => x.i === k.i) && k.i !== a.back);
            if (a === 'on') { K.sfx('place'); paint(s); await K.wait(450); return undefined; }
            const i = a.back ?? a.i, to = a.back === undefined ? slot(a.to) : at(i); K.sfx(a.back === undefined ? 'whoosh' : 'soft'); tiles[i].parentNode.append(tiles[i]);
            const slide = tiles[i].move(...to, 260); if (gone.length) { await K.wait(150); K.sfx('no'); gone.forEach((k) => tiles[k.i].move(...at(k.i), 260)); await K.wait(110); } await slide; if (gone.length) await K.wait(150);
            paint(s); await tiles[i].pop(140); return undefined;
          },
          where: (s, a) => (a === 'on' ? [{ tap: [180, 424] }] : fits(a.i).length === 1 ? [{ tap: at(a.i) }] : [{ tap: at(a.i) }, { tap: slot(a.to) }]),
        };
      }

      // A roll of letters. Unroll on the right, snip on the left, and the shortest full piece is kept below.
      function cutting() {
        const n = l.tape.length, pitch = 320 / n, X = (k) => 20 + (k + 0.5) * pitch, Y = 206, h = 60, big = Math.min(58, 240 / l.word.length);
        const word = K.g(), strip = K.g(), keep = K.g(), btns = K.g(); play.append(word, keep, strip, btns); board(46, 92, 180 - (big * l.word.length) / 2 - 22, big * l.word.length + 44);
        const W = (i) => 180 + (i - (l.word.length - 1) / 2) * big;
        const cutter = K.g(100, 412), roller = K.g(260, 412); btns.append(K.tap(cutter, () => act('snip'), 'Snip off the left end'), K.tap(roller, () => act('out'), 'Unroll to the next useful letter'));
        const scissors = (x, y, k = 1) => K.el('g', { transform: `translate(${x} ${y}) scale(${k})` }, P('M-7 7 12-13M7 7-12-13', 'none', { stroke: 'on', 'stroke-width': 3.6, 'stroke-linecap': 'round' }), K.circle(-9, 11, 5, 'rose', { stroke: 'on', 'stroke-width': 2.6 }), K.circle(9, 11, 5, 'rose', { stroke: 'on', 'stroke-width': 2.6 }));
        const roll = (r) => { const g = K.g(); g.append(K.circle(2, 3, r, 'sky-d'), K.circle(0, 0, r, 'sky')); if (r > 9) g.append(...[0.7, 0.38].map((k) => K.circle(0, 0, r * k, 'none', { stroke: 'sky-d', 'stroke-width': Math.max(2, r * 0.1) }))); return g; };
        const cell = (k, y, hh, live = true) => { const c = l.tape[k], use = l.word.includes(c), g = K.g(X(k), y, R(-pitch / 2, -hh / 2, pitch, hh, 'sky', 0)); if (use) g.append(R(-pitch / 2 + 1.500, -hh / 2 + 6, pitch - 3, hh - 12, live ? 'butter' : 'paper', 5)); g.append(K.text(0, 0, c, { size: Math.min(22, pitch * 0.8), weight: use ? 700 : 500, fill: 'on' })); if (!use) g.lastChild.style.opacity = 0.55; return g; };
        let cells = {}, lamps = [], spool;
        const button = (g, fill, pic, name, dim) => { K.clear(g); g.append(K.el('g', { class: 'face' }, R(-70, -28, 140, 68, `${fill}-d`, 20), R(-70, -33, 140, 68, fill, 20), pic, K.text(0, 20, name, { size: 17, fill: 'on' }))); g.style.opacity = dim ? 0.4 : 1; };
        const lit = (s) => { const lack = s.to ? missing(l.word, piece(l, s.from, s.to)) : [...l.word]; return [...l.word].map((c, i) => { const same = [...l.word.slice(0, i + 1)].filter((x) => x === c).length, have = [...l.word].filter((x) => x === c).length - lack.filter((x) => x === c).length; return same <= have; }); };
        function paintWord(s) { K.clear(word); lamps = []; lit(s).forEach((on, i) => { const t = letter(W(i), 92, big - 8, 58, l.word[i], on ? 'butter' : 'paper'); t.append(K.circle(0, -39, 5.500, on ? 'butter' : 'paper-d', { stroke: 'on', 'stroke-width': 1.8 })); if (!on) t.style.opacity = 0.62; lamps.push(t); word.append(t); }); }
        function paint(s) {
          K.clear(strip); K.clear(keep); cells = {}; paintWord(s);
          strip.append(R(20, Y - h / 2, 320, h, 'well', 6));
          const a = s.to ? l.hits[s.from] : 0, b = s.to ? l.hits[s.to - 1] : -1;
          for (let k = a; k <= b; k++) { cells[k] = cell(k, Y, h); strip.append(cells[k]); }
          const left = n - 1 - b, r = left ? 13 + 22 * (left / n) : 0; spool = roll(r); spool.at(20 + (b + 1) * pitch + r - 3, Y + h / 2 - r); if (left) strip.append(spool);
          // The shelf for the best piece, drawn to the same scale.
          keep.append(K.text(180, 262, s.best ? 'Shortest full piece so far' : 'A full piece lights every lamp', { size: 16, fill: 'soft' }), R(20, 280, 320, 60, 'none', 10, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 7' }));
          if (s.best) { const [p, q] = s.best, shift = 180 - (X(p) + X(q - 1)) / 2, g = K.g(shift, 0); for (let k = p; k < q; k++) g.append(cell(k, 310, 46)); keep.append(g); keep.piece = g; }
          button(cutter, 'rose', scissors(0, -9, 0.9), 'Snip', s.to - s.from < 2); button(roller, 'sky', K.el('g', { transform: 'translate(0 -11)' }, roll(12), P('M15 11H34M29 6l5 5-5 5', 'none', { stroke: 'on', 'stroke-width': 3, 'stroke-linecap': 'round' })), 'Unroll', s.to >= l.hits.length);
        }
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            const was = lit(prev), now = lit(s);
            if (a === 'out') { K.sfx('place'); const from = prev.to ? l.hits[prev.to - 1] + 1 : 0; for (let k = from; k <= l.hits[s.to - 1]; k++) { const c = cell(k, Y, h); strip.insertBefore(c, spool); spool.move(X(k) + pitch / 2 + 14, spool.y0, 90); await K.wait(80); } }
            else { K.sfx('soft'); const cut = []; for (let k = l.hits[prev.from]; k < l.hits[s.from]; k++) if (cells[k]) cut.push(cells[k]); cut.forEach((c, i) => { c.style.rotate = `${-14 + i * 9}deg`; c.move(c.x0 - 10, Y + 74, 280); c.fade(0, 280); }); await K.wait(240); }
            paint(s); now.forEach((on, i) => { if (on && !was[i]) lamps[i].pop(220); if (!on && was[i]) lamps[i].shake(240); });
            if (s.best !== prev.best && s.best) { K.sfx('good'); await keep.piece.pop(240); } else if (now.filter(Boolean).length < was.filter(Boolean).length) { K.sfx('no'); await K.wait(160); }
            return undefined;
          },
          where: (s, a) => [{ tap: a === 'snip' ? [100, 412] : [260, 412] }],
        };
      }

      // A dusty sign and a stencil that hops to the first place where the word could still be.
      function wiping() {
        const m = l.word.length, pitch = 334 / l.cols, each = l.rows === 2 ? 196 : 134, h = l.rows === 2 ? 78 : 58, sh = l.rows === 2 ? 50 : 40, first = l.rows === 2 ? 106 : 84;
        const X = (c) => 180 + (c - (l.cols - 1) / 2) * pitch, Y = (r) => first + r * each, wall = K.g(); for (let r = 0; r < l.rows; r++) { board(Y(r) - h / 2 - 9, h + 18, 7, 346); back.append(R(X(0) - pitch / 2, Y(r) + h / 2 + 14, pitch * l.cols, sh + 2, 'well', 9)); } play.append(wall);
        const tiles = Array.from({ length: l.cols * l.rows }, (_, i) => { const t = K.tile({ x: X(i % l.cols), y: Y(Math.floor(i / l.cols)), w: pitch - 2.500, h, r: 8, size: 24 }); wall.append(K.tap(t, () => act(i), `Tile ${i % l.cols + 1} in row ${Math.floor(i / l.cols) + 1}`)); return t; });
        const strip = K.g(); strip.style.pointerEvents = 'none'; top.append(strip);
        const lay = (r, p) => [X(p) - pitch / 2, Y(r) + h / 2 + 13];
        const dress = (won) => { K.clear(strip); strip.append(P(`M4 5L${pitch / 2}-6 ${pitch - 4} 5Z`, 'butter-d'), R(0, 5, m * pitch, sh, 'butter-d', 9), R(0, 2, m * pitch, sh, 'butter', 9)); [...l.word].forEach((c, k) => { if (k) strip.append(K.line(k * pitch, 8, k * pitch, sh - 5, 'butter-d', 1.6)); strip.append(K.text((k + 0.5) * pitch, 2 + sh / 2, c, { size: 24, weight: 700, fill: 'on' })); }); strip.firstChild.style.opacity = 0; strip.style.opacity = won ? 0.25 : 1; };
        function paint(s) {
          const won = size(s.can) === 1, [r0, p0] = home(s.can);
          tiles.forEach((t, i) => {
            const r = Math.floor(i / l.cols), c = i % l.cols, here = won && r === r0 && c >= p0 && c < p0 + m; let open = false;
            for (let p = Math.max(0, c - m + 1); p <= c; p++) if (s.can[r] >> p & 1) open = true;
            const seen = s.seen[i]; t.set({ label: here ? l.word[c - p0] : seen, fill: here ? 'sage' : seen === undefined ? 'peach' : l.word.includes(seen) && open ? 'butter' : 'paper', dim: !open });
            if (!here && seen === undefined) t.firstChild.append(...[[-5, -h * 0.24, 7], [6, -h * 0.05, 8], [-4, h * 0.18, 8], [7, h * 0.28, 5]].map(([x, y, q]) => K.el('ellipse', { cx: x, cy: y, rx: q + 2, ry: q * 0.62, fill: 'paper', opacity: 0.6 })));
          });
          dress(won); strip.at(...lay(r0, p0));
        }
        return {
          async draw(s, prev, i) {
            if (!prev) return paint(s);
            K.sfx('place'); tiles[i].set({ label: s.seen[i], fill: l.word.includes(s.seen[i]) ? 'butter' : 'paper' }); await tiles[i].pop(180);
            const from = home(prev.can), to = home(s.can), jump = from[0] !== to[0] || from[1] !== to[1]; paint(s);
            if (jump) { strip.at(...lay(...from)); K.sfx('whoosh'); await strip.move(...lay(...to), 300); }
            if (size(s.can) === 1) { K.sfx('good'); for (let k = 0; k < m; k++) { tiles[to[0] * l.cols + to[1] + k].pop(260); await K.wait(70); } await K.wait(350); }
            return undefined;
          },
          where: (s, i) => [{ tap: [X(i % l.cols), Y(Math.floor(i / l.cols))] }],
        };
      }

      // Tap the first and the last letter of a piece. Every copy of it turns into one stamp.
      function stamping() {
        const per = 9, pitch = 37, rows = Math.ceil(l.text.length / per), rh = rows > 2 ? 58 : 78, h = rh - 12, X = (i) => 180 + (i % per - (per - 1) / 2) * pitch, Y = (i) => 60 + rh / 2 + Math.floor(i / per) * rh, base = 60 + rows * rh; let first = null, state, tiles = [];
        board(52, rows * rh + 14, 7, 346); const text = K.g(), box = K.g(), go = K.btn({ x: 180, y: 424, w: 160, label: 'Paint it', on: () => act('on') }); play.append(text, box, go);
        const shape = (t, k = 1) => K.el('g', { transform: `scale(${k})` }, [K.circle(0, 0, 9, 'on'), P('M0-11 11 9H-11Z', 'on'), P('M0-12 12 0 0 12-12 0Z', 'on')][t]), INK = ['sage', 'sky', 'rose'];
        const tile = (x, y, ch, w = pitch - 2.500, hh = h, mark) => { const t = /\d/.test(ch), n = letter(x, y, w, hh, t ? undefined : ch, t ? INK[+ch] : 'paper', { mark, size: 22 }); if (t) n.firstChild.append(shape(+ch)); return n; };
        function tapped(i) {
          if (first === null) { if (state.stamps.length >= l.max) { K.sfx('no'); return; } first = i; K.sfx('tap'); paint(state); return; }
          const a = Math.min(first, i), b = Math.max(first, i), x = state.seq.slice(a, b + 1); first = null;
          if (a === b) { paint(state); return; }
          if (state.seq.split(x).length < 3) { K.sfx('no'); paint(state); for (let k = a; k <= b; k++) tiles[k].shake(); K.float(top, 180, base + 24, 'only once', 'bad'); return; }
          act({ from: a, to: b });
        }
        function paint(s) {
          state = s; K.clear(text); K.clear(box); tiles = [...s.seq].map((ch, i) => { const t = tile(X(i), Y(i), ch, undefined, undefined, i === first ? 'pick' : undefined); if (i === first) t.set({ fill: 'butter' }); text.append(K.tap(t, () => tapped(i), /\d/.test(ch) ? `Stamp ${+ch + 1}` : `Letter ${ch}`)); return t; });
          const room = 392 - base - 18, kh = Math.min(64, room / l.max), k0 = base + 22 + (room - kh * l.max) / 2;
          for (let k = 0; k < l.max; k++) {
            const y = k0 + kh * (k + 0.5), x = s.stamps[k], n = x ? x.length + 1 : 0, w = Math.min(34, 270 / Math.max(6, n)), x0 = 180 - ((n + 0.6) * w) / 2 + w / 2;
            box.append(R(24, y - kh / 2 + 4, 312, kh - 8, 'well', 14));
            if (!x) { const g = K.el('g', { transform: `translate(180 ${y})` }, R(-17, -17, 34, 34, 'none', 8, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 5' })); g.append(shape(k, 0.9)); g.lastChild.style.opacity = 0.35; box.append(g); continue; }
            box.append(tile(x0, y, String(k), w - 3, 38)); [...x].forEach((ch, i) => box.append(tile(x0 + (i + 1.6) * w, y, ch, w - 3, 38))); box.append(P(`M${x0 + w * 0.68} ${y - 3}h${w * 0.24}m0 7h${-w * 0.24}`, 'none', { stroke: 'ink', 'stroke-width': 2.4 }));
          }
          go.set({ dim: s.done || !s.stamps.length });
        }
        return {
          async draw(s, prev, a) {
            first = null; if (!prev) return paint(s);
            if (a === 'on') { K.sfx('coin'); paint(s); tiles.forEach((t) => t.pop(260)); await K.wait(450); return undefined; }
            const x = s.stamps.at(-1), hits = []; for (let i = prev.seq.indexOf(x); i >= 0; i = prev.seq.indexOf(x, i + x.length)) hits.push(i);
            paint(prev); K.sfx('place'); hits.forEach((i) => { for (let k = 0; k < x.length; k++) tiles[i + k].set({ fill: INK[s.stamps.length - 1] }); }); await K.wait(260);
            hits.forEach((i) => { for (let k = 1; k < x.length; k++) { tiles[i + k].move(X(i), Y(i), 200); tiles[i + k].fade(0, 200); } }); await K.wait(200);
            // The gaps close up.
            const old = tiles; paint(s); let j = 0; for (let i = 0; i < prev.seq.length; j++) { tiles[j].at(old[i].x0, old[i].y0); tiles[j].move(X(j), Y(j), 260); i += hits.includes(i) ? x.length : 1; } K.sfx('whoosh'); await K.wait(280); return undefined;
          },
          where: (s, a) => (a === 'on' ? [{ tap: [180, 424] }] : [{ tap: [X(a.from), Y(a.from)] }, { tap: [X(a.to), Y(a.to)] }]),
        };
      }
    },
  };
  ODD.job(job);
}
})();
