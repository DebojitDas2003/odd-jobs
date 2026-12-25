// Post Office
(() => {
// Torn Letters: a picture travels to Gran in pieces, by pigeon. The sky is slow, and the wind takes some.
{
  const { ODD } = globalThis;
  const sum = (a) => a.reduce((x, y) => x + y, 0), range = (n) => [...Array(n).keys()];

  // ---- 1. Late or lost: pieces land in a line; ask again only for the ones that will never come -------------------
  const LAG = 3; // minutes until a copy that was asked for can land
  // Birds of one colour keep their order. So a hole is certain once a later piece of its colour has landed, or none are left.
  const certain = (l, s, h) => s.seen.some((p) => p > h && l.lane[p] === l.lane[h]) || !s.line.some((b) => b && !b.copy && l.lane[b.p] === l.lane[h]);
  const holes = (l, s) => range(l.n).filter((i) => !s.got.includes(i));
  const late = {
    make(rng, step) {
      const n = [6, 8, 8, 10][step], lanes = step ? 2 : 1, gone = [1, 1, 2, 2][step], twice = [0, 0, 1, 1][step];
      for (;;) {
        const lane = range(n).map(() => rng.int(0, lanes - 1)), lost = rng.sample(range(n), gone).sort((a, b) => a - b), sent = range(n).filter((i) => !lost.includes(i)), again = rng.sample(sent, twice);
        const left = range(lanes).map((c) => sent.filter((i) => lane[i] === c).flatMap((i) => (again.includes(i) ? [i, i] : [i])));
        if ((!step && (lost[0] < 1 || lost[0] > 2)) || left.some((q) => q.length < 3 || q[q.length - 1] === q[q.length - 2])) continue;
        const line = [], quick = rng.int(0, lanes - 1);
        while (left.some((q) => q.length)) { const c = lanes === 1 ? 0 : !left[quick].length ? 1 - quick : !left[1 - quick].length ? quick : rng.chance(0.68) ? quick : 1 - quick; line.push(left[c].shift()); }
        const l = { n, lane, lost, line, scene: rng.int(0, 3), who: rng.int(0, 90) }; l.par = this.status(l, this.play(l).last).cost;
        // No waiting about in the best plan, and both easy habits cost more: asking at every gap, and asking only at the very end.
        if (step < 3 && l.par !== line.length + gone) continue;
        const wait = this.play(l, (s, h) => !s.line.length).last, eager = this.play(l, (s, h) => s.got.some((p) => p > h)).last;
        if (wait.t < l.par + 1 || (step && eager.t < l.par + (step > 1 ? 2 : 1))) continue;
        return { ...l, noUndo: true };
      }
    },
    init: (l) => ({ t: 0, line: l.line.map((p) => ({ p, copy: false })), got: [], seen: [], asked: [], bin: 0, last: null, spare: 0 }),
    act(l, s, a) {
      if (a === 'next') {
        if (!s.line.length) return s;
        const [b, ...line] = s.line, t = { ...s, line, t: s.t + 1, last: b, spare: 0 };
        if (b && !b.copy) t.seen = [...s.seen, b.p];
        if (b) { if (s.got.includes(b.p)) t.bin = s.bin + 1; else t.got = [...s.got, b.p]; }
        // The picture is whole: birds still on their way have to be let in all the same.
        if (t.got.length === l.n) { t.t += line.length; t.spare = line.filter(Boolean).length; t.bin += t.spare; t.line = []; }
        return t;
      }
      const h = a?.ask; if (!(h >= 0 && h < l.n) || s.got.includes(h) || s.asked.includes(h)) return s;
      let line = s.line.slice();
      if (!certain(l, s, h) && !line.some((b) => b && !b.copy && b.p === h)) { // a guess never pays: that piece turns out to be on its way after all
        const mine = line.filter((b) => b && !b.copy && l.lane[b.p] === l.lane[h]).map((b) => b.p), swap = mine.find((p) => p > h) ?? mine[mine.length - 1];
        line = line.map((b) => (b && !b.copy && b.p === swap ? { p: h, copy: false } : b));
      }
      while (line.length < LAG - 1) line.push(null);
      return { ...s, line: [...line, { p: h, copy: true }], asked: [...s.asked, h] };
    },
    play(l, when = (s, h) => certain(l, s, h), s = this.init(l)) {
      const moves = [];
      while (s.got.length < l.n) { const h = holes(l, s).find((i) => !s.asked.includes(i) && (!s.line.length || when(s, i))), a = h === undefined ? 'next' : { ask: h }; moves.push(a); s = this.act(l, s, a); }
      return { moves, last: s };
    },
    status(l, s) {
      const over = s.got.length === l.n, cost = over ? s.t : this.play(l, undefined, s).last.t, off = l.par ? cost - l.par : 0;
      return { over, won: over, cost, tips: off <= 0 ? 3 : off === 1 ? 2 : 1, text: `${s.t} min, best is ${l.par} min` };
    },
    solve(l, s) { return this.play(l, undefined, s).moves; },
    naive(l) { return this.play(l, (s, h) => s.got.some((p) => p > h)).moves; },
  };

  // ---- 2. Fill the round trip: enough birds that the desk never waits ----------------------------------------------
  const need = (r) => Math.ceil(r.len / r.pace); // part of a bird is a whole bird
  const lap = {
    make(rng, step) {
      const sets = [[[4, 1], [5, 1]], [[8, 2], [9, 3], [10, 2]], [[5, 1], [6, 1], [8, 2], [9, 3], [8, 4], [10, 2]], [[4, 1], [6, 2], [8, 2], [9, 3], [8, 4], [5, 1], [10, 2], [7, 2], [9, 2], [10, 3], [7, 3]]][step], many = [1, 1, 2, 3][step];
      for (;;) {
        const roads = rng.sample(sets, many).map(([len, pace]) => ({ len, pace }));
        if (step === 3 && roads.filter((r) => r.len % r.pace).length !== 1) continue;
        if (many > 1 && (new Set(roads.map(need)).size < 2 || new Set(roads.map((r) => r.pace)).size < many || sum(roads.map(need)) > 12)) continue;
        // On a wide board the longest lap must not be the one that needs the most birds.
        if (many > 1) { const far = Math.max(...roads.map((r) => r.len)), most = Math.max(...roads.map(need)); if (roads.some((r) => r.len === far && need(r) === most)) continue; }
        return { roads, par: sum(roads.map(need)), scene: rng.int(0, 3), who: rng.int(0, 90) };
      }
    },
    init: (l) => ({ w: l.roads.map(() => 0), seen: l.roads.map(() => ''), runs: 0, ok: false }),
    act(l, s, a) {
      if (a === 'go') {
        if (s.w.some((w) => !w)) return s;
        const seen = l.roads.map((r, i) => (s.w[i] < need(r) ? 'few' : s.w[i] > need(r) ? 'many' : 'right'));
        return { ...s, seen, runs: s.runs + 1, ok: seen.every((x) => x === 'right') };
      }
      const r = l.roads[a?.road], w = r && s.w[a.road] + a.d; if (!r || !(Math.abs(a.d) === 1) || w < 0 || w > r.len) return s;
      return { ...s, w: s.w.map((x, i) => (i === a.road ? w : x)), seen: s.seen.map((x, i) => (i === a.road ? '' : x)) };
    },
    status(l, s) {
      const wrong = s.runs - (s.ok ? 1 : 0), birds = sum(s.w);
      return { over: s.ok, won: s.ok, tips: Math.max(1, 3 - wrong), text: wrong ? `${birds} birds, ${wrong} false ${wrong === 1 ? 'start' : 'starts'}` : `${birds} ${birds === 1 ? 'bird' : 'birds'}` };
    },
    solve: (l, s) => [...l.roads.flatMap((r, i) => Array.from({ length: Math.abs(need(r) - s.w[i]) }, () => ({ road: i, d: need(r) > s.w[i] ? 1 : -1 }))), 'go'],
    // The obvious way: one bird each, and one more wherever a desk still waits.
    naive(l) {
      const moves = [], w = l.roads.map(() => 0);
      while (w.some((x, i) => x !== need(l.roads[i]))) { w.forEach((x, i) => { if (x < need(l.roads[i])) { w[i]++; moves.push({ road: i, d: 1 }); } }); moves.push('go'); }
      return moves;
    },
  };

  // ---- 3. Send again: what must go again depends on how much the reader can hold --------------------------------------
  // Pieces land in number order. One that comes too early waits on the shelf if there is room, and is gone if there is none.
  const TRIP = 3; // minutes for one go, on top of a minute for every bird
  const land = ({ up, held }, i, room) => {
    if (i < up || held.includes(i)) return { up, held, fate: 'had' };
    if (i > up) return held.length < room ? { up, held: [...held, i], fate: 'shelf' } : { up, held, fate: 'drop' };
    let to = up + 1; while (held.includes(to)) to++;
    return { up: to, held: held.filter((x) => x > to), fate: 'place' };
  };
  // Every landing of one go. The first go also brings in the birds that were in the air already.
  const landings = (l, s, pick) => {
    let friends = s.friends;
    const list = [...(s.goes ? [] : range(l.n).map((i) => ({ i, first: true }))), ...pick.slice().sort((a, b) => a - b).map((i) => ({ i, first: false }))];
    const steps = list.map(({ i, first }) => { const out = friends.map((f, k) => (first && l.readers[k].lost.includes(i) ? { ...f, fate: 'wind' } : land(f, i, l.readers[k].room))); friends = out.map(({ up, held }) => ({ up, held })); return { i, first, out }; });
    return { steps, friends };
  };
  const lacks = (l, friends) => range(l.n).filter((i) => friends.some((f) => i >= f.up && !f.held.includes(i)));
  const still = (l, s) => lacks(l, s.goes ? s.friends : landings(l, s, []).friends);
  const again = {
    make(rng, step) {
      const n = [6, 7, 8, 8][step];
      for (;;) {
        const rooms = [[n], [0], [2], rng.sample([0, 1, 2, 3, n], 2)][step], readers = rooms.map((room) => ({ room, lost: rng.sample(range(n), step === 2 ? 3 : 2).sort((a, b) => a - b) }));
        const l = { n, readers, scene: [1, 3, 0, 2][step], who: rng.int(0, 90) }, each = readers.map((r) => lacks(l, landings({ ...l, readers: [r] }, { friends: [{ up: 0, held: [] }], goes: 0 }, []).friends)), all = still(l, this.init(l)), from = Math.min(...readers.map((r) => r.lost[0]));
        if (readers.some(({ lost }) => lost[0] === 0 || lost.some((v, i) => i && v === lost[i - 1] + 1))) continue;
        // Neither "only what the wind took" nor "everything after the first gap" may do in the later ones.
        const took = range(n).filter((i) => readers.some((r) => r.lost.includes(i))); if (step && took.length >= all.length) continue;
        if (step === 1 && (from > 2 || readers[0].lost[1] === n - 1)) continue;
        if (step > 1 && all.length >= n - from) continue;
        if (step === 2 && (from > 2 || readers[0].lost[1] > from + 3)) continue;
        if (step === 3 && (!rooms.some((r) => r > 0 && r < n) || all.length > 5 || each.some((x) => x.length === all.length))) continue;
        return { ...l, par: TRIP + all.length, noUndo: true };
      }
    },
    init: (l) => ({ pick: [], goes: 0, t: 0, friends: l.readers.map(() => ({ up: 0, held: [] })) }),
    act(l, s, a) {
      if (a === 'send') return s.pick.length ? { pick: [], goes: s.goes + 1, t: s.t + TRIP + s.pick.length, friends: landings(l, s, s.pick).friends } : s;
      const i = a?.pick; if (!(i >= 0 && i < l.n)) return s;
      return { ...s, pick: s.pick.includes(i) ? s.pick.filter((x) => x !== i) : [...s.pick, i] };
    },
    status(l, s) {
      const left = still(l, s).length, off = s.t + (left ? TRIP + left : 0) - l.par;
      return { over: !left, won: !left, tips: off <= 0 ? 3 : off <= TRIP ? 2 : 1, text: s.goes ? `${s.t} min, best is ${l.par} min` : s.pick.length ? `${s.pick.length} picked` : 'Nothing picked yet' };
    },
    solve(l, s) { const want = still(l, s); return [...range(l.n).filter((i) => want.includes(i) !== s.pick.includes(i)).map((pick) => ({ pick })), 'send']; },
    // The obvious way: send what the wind took, and then whatever is still missing.
    naive(l) {
      const first = [...range(l.n).filter((i) => l.readers.some((r) => r.lost.includes(i))).map((pick) => ({ pick })), 'send'], s = first.reduce((x, a) => this.act(l, x, a), this.init(l));
      return this.status(l, s).over ? first : [...first, ...this.solve(l, s)];
    },
  };

  // ---- 4. Can you hear me: say everything with the fewest birds; an answer and a question can share one -------------
  const ROOM = 2;
  const open = (l, done) => l.lines.map((_, i) => i).filter((i) => !done.includes(i) && (l.lines[i].after < 0 || done.includes(l.lines[i].after)));
  const loads = (list) => { if (list.length <= ROOM) return [list]; const out = []; list.forEach((a, i) => list.slice(i + 1).forEach((b) => out.push([a, b]))); return out; };
  // Fewest flights from here, trying every load. There are at most 256 positions.
  const flights = (l, done) => {
    const key = (d) => d.slice().sort((a, b) => a - b).join(), seen = new Set([key(done)]); let ring = [{ done, path: [] }];
    while (ring.length) {
      const wider = [];
      for (const at of ring) {
        if (at.done.length === l.lines.length) return at.path;
        for (const side of [0, 1]) { const ready = open(l, at.done).filter((i) => l.lines[i].side === side); if (ready.length) for (const set of loads(ready)) { const d = [...at.done, ...set], k = key(d); if (!seen.has(k)) { seen.add(k); wider.push({ done: d, path: [...at.path, set] }); } } }
      }
      ring = wider;
    }
    return null;
  };
  // Fills each bird with whatever is written first on the pad.
  const topFirst = (l) => { const path = []; let done = [], side = 0; while (done.length < l.lines.length) { const set = l.order.filter((i) => open(l, done).includes(i) && l.lines[i].side === side).slice(0, ROOM); if (set.length) { path.push(set); done = [...done, ...set]; } side = 1 - side; } return path; };
  const TALK = { 0: [['What time?', 'At five', 'See you then'], ['Which cake?', 'Lemon', 'I will bake it'], ['Is it cold?', 'Bring a coat', 'Will do']], 1: [['Who is coming?', 'All of us', 'Lovely'], ['Need a lift?', 'Yes please', 'I will drive'], ['Any news?', 'A new puppy', 'How sweet']] };
  const NEWS = [['Dog says hello', 'We saw a fox', 'It rained a lot'], ['The roses are out', 'The cat is fat', 'I found my hat']];
  const greet = {
    make(rng, step) {
      for (let round = 0; ; round++) {
        const lines = [{ side: 0, after: -1, say: 'Can you hear me?', hue: 0 }, { side: 1, after: 0, say: 'I hear you', hue: 0 }, { side: 1, after: -1, say: 'Can you hear me?', hue: 1 }, { side: 0, after: 2, say: 'I hear you', hue: 1 }];
        const chain = (side, len, hue) => rng.pick(TALK[side]).slice(0, len).forEach((say, i) => lines.push({ side: (side + i) % 2, after: i ? lines.length - 1 : side ? 3 : 1, say, hue }));
        const news = (side) => lines.push({ side, after: -1, say: rng.pick(NEWS[side]), hue: 4 });
        if (step === 1) chain(0, 2, 2);
        if (step === 2) { chain(0, 2, 2); news(1); }
        if (step === 3) { if (rng.chance(0.5)) { chain(0, 3, 2); news(1); } else { chain(1, 2, 2); news(0); news(1); } }
        const l = { lines, order: step > 1 ? rng.shuffle(range(lines.length)) : range(lines.length), who: rng.int(0, 90) };
        if ([0, 1].some((c) => lines.filter((x) => x.side === c).length > 4)) continue;
        l.par = flights(l, []).length;
        if (step > 1 && topFirst(l).length <= l.par) continue;
        return l;
      }
    },
    init: () => ({ done: [], load: [], birds: 0, last: null }),
    act(l, s, a) {
      if (a === 'fly') return s.load.length ? { done: [...s.done, ...s.load], load: [], birds: s.birds + 1, last: { side: l.lines[s.load[0]].side, set: s.load } } : s;
      const i = a?.line; if (!open(l, s.done).includes(i)) return s;
      if (s.load.includes(i)) return { ...s, load: s.load.filter((x) => x !== i) };
      const mine = s.load.filter((x) => l.lines[x].side === l.lines[i].side);
      return mine.length >= ROOM ? s : { ...s, load: [...mine, i] };
    },
    status(l, s) {
      const over = s.done.length === l.lines.length, off = s.birds + flights(l, s.done).length - l.par;
      return { over, won: over, tips: off <= 0 ? 3 : off === 1 ? 2 : 1, text: `${s.birds} ${s.birds === 1 ? 'bird' : 'birds'}, best is ${l.par}` };
    },
    solve(l, s) {
      const moves = []; let load = s.load;
      for (const set of flights(l, s.done)) {
        const same = load.length && l.lines[load[0]].side === l.lines[set[0]].side;
        if (same) load.filter((i) => !set.includes(i)).forEach((line) => moves.push({ line }));
        set.filter((i) => !(same && load.includes(i))).forEach((line) => moves.push({ line })); moves.push('fly'); load = [];
      }
      return moves;
    },
    naive: (l) => (l.step > 1 ? topFirst(l) : range(l.lines.length).reduce((path) => [...path, [open(l, path.flat())[0]]], [])).flatMap((set) => [...set.map((line) => ({ line })), 'fly']),
  };

  // ---- 5. How big a piece: every piece needs an envelope, and rain ruins the biggest one ----------------------------
  const pieces = (row, cuts) => { const at = [0, ...cuts.slice().sort((a, b) => a - b), row.len]; return at.slice(1).map((x, i) => ({ from: at[i], size: x - at[i] })); };
  const weight = (l, row, cuts) => { const p = pieces(row, cuts), big = Math.max(...p.map((x) => x.size)); return row.len + p.length * l.env + row.drops * (big + l.env); };
  // The best set of cuts that still contains the ones already made.
  const finest = (l, row, cuts) => {
    const free = range(row.len).filter((i) => i > 0 && !cuts.includes(i)); let best = null, low = Infinity;
    for (let mask = 0; mask < 1 << free.length; mask++) { const c = [...cuts, ...free.filter((_, i) => mask >> i & 1)], w = weight(l, row, c); if (w < low || (w === low && c.length < best.length)) { low = w; best = c; } }
    return { low, best };
  };
  const total = (l, s) => sum(l.rows.map((r, i) => weight(l, r, s.cuts[i])));
  const cut = {
    make(rng, step) {
      const many = [1, 1, 2, 3][step];
      for (;;) {
        const rows = Array.from({ length: many }, () => ({ len: rng.int(step ? 7 : 6, step ? 9 : 6), drops: step === 0 ? 1 : rng.pick(step === 1 ? [2, 3, 4] : [0, 1, 2, 3, 5]), scene: rng.int(0, 3) }));
        const l = { env: step === 0 ? 1 : rng.int(1, 4), rows, who: rng.int(0, 90) }, best = rows.map((r) => finest(l, r, []));
        l.par = sum(best.map((b) => b.low));
        const parts = best.map((b) => b.best.length + 1); if (step === 0 && parts[0] !== 2 && parts[0] !== 3) continue;
        if (step === 1 && parts[0] < 3) continue;
        if (many > 1 && (new Set(rows.map((r) => r.drops)).size < many || new Set(parts).size < many || new Set(rows.map((r) => r.scene)).size < many || Math.max(...parts) < 3 || !parts.includes(many === 3 ? 1 : 2) || sum(parts) > 12)) continue;
        if (step) {
          // Halving, then halving again, must not be good enough, nor may cutting everything small.
          if (ODD.runLevel(this, l, this.naive(l)).status.tips === 3 || total(l, { cuts: rows.map((r) => range(r.len).slice(1)) }) < l.par + 3) continue;
          if (step === 1 && weight(l, rows[0], [Math.floor(rows[0].len / 2)]) < l.par + 2) continue;
        }
        return l;
      }
    },
    init: (l) => ({ cuts: l.rows.map(() => []), sent: false }),
    act(l, s, a) {
      if (s.sent) return s;
      if (a === 'send') return { ...s, sent: true };
      const row = l.rows[a?.row]; if (!row || !(a.at > 0 && a.at < row.len) || s.cuts[a.row].includes(a.at)) return s;
      return { ...s, cuts: s.cuts.map((c, i) => (i === a.row ? [...c, a.at] : c)) };
    },
    status(l, s) {
      const low = s.sent ? total(l, s) : sum(l.rows.map((r, i) => finest(l, r, s.cuts[i]).low)), off = low - l.par;
      return { over: s.sent, won: s.sent, tips: off <= 0 ? 3 : off <= Math.max(1, l.par * 0.04) ? 2 : 1, text: `${total(l, s)} g, best is ${l.par} g` };
    },
    solve: (l, s) => [...l.rows.flatMap((r, row) => finest(l, r, s.cuts[row]).best.filter((x) => !s.cuts[row].includes(x)).sort((a, b) => a - b).map((at) => ({ row, at }))), 'send'],
    // The obvious way: the same everywhere, halves and then halves again.
    naive: (l) => [...l.rows.flatMap((r, row) => [Math.floor(r.len / 2), Math.floor(r.len / 4), Math.floor(r.len * 0.75)].map((at) => ({ row, at }))), 'send'],
  };

  const PARTS = [late, lap, again, greet, cut];

  // ---- drawing --------------------------------------------------------------------------------------------------------
  const pigeon = (K, col, { size = 48, flip = false, carry = null } = {}) => {
    const n = K.el('g', { transform: `scale(${(flip ? -1 : 1) * size / 48} ${size / 48})` });
    n.append(K.line(-2, 11, -3, 17, 'peach-d', 2.4), K.line(4, 11, 3, 17, 'peach-d', 2.4), K.path('M-22-1-8-5-5 9-20 6Z', `${col}-d`), K.el('ellipse', { cx: 0, cy: 3, rx: 13.5, ry: 10, fill: col }), K.path('M4-4Q6-13 11-14L16-5 9 5Z', col),
      K.circle(11, -9, 7, col), K.path('M-12-2Q0-7 6 2 0 11-16 7Z', `${col}-d`), K.path('M17-11 23.500-8.500 17-6Z', 'butter-d'), K.circle(12.500, -10, 1.700, 'on'));
    if (carry) n.append(K.rect(11, -4, 19, 15, 'paper-d', 2), K.rect(10, -5, 19, 15, 'paper', 2), carry === 'round' ? K.circle(19.500, 2.500, 4.200, `${col}-d`) : carry === 'point' ? K.path('M19.500-2.500 24.500 6.500H14.500Z', `${col}-d`) : K.path('M10-4 19.500 3 29-4', 'none', { stroke: `${col}-d`, 'stroke-width': 1.800 }));
    return n;
  };
  const SCENES = [['sky', 'sage', 'sage-d', [['house', 0.2, 0.9], ['bush', 0.44, 0.6], ['dog', 0.66, 0.62], ['flower', 0.87, 0.6]]], ['peach', 'butter', 'sky-d', [['umbrella', 0.2, 0.95], ['basket', 0.45, 0.55], ['drop', 0.64, 0.4], ['flag', 0.86, 0.85]]],
    ['lilac', 'sage', 'lilac-d', [['shop', 0.22, 0.95], ['van', 0.58, 0.7], ['bush', 0.87, 0.7]]], ['rose', 'peach', 'rose-d', [['cake', 0.18, 0.75], ['cup', 0.42, 0.62], ['bread', 0.64, 0.62], ['flower', 0.88, 0.8]]]];
  const scene = (K, i, w, h) => {
    const [sky, land, far, things] = SCENES[i];
    return K.el('g', {}, K.rect(0, 0, w, h, sky, 0), K.circle(w * 0.33, h * 0.24, h * 0.13, 'butter'), K.el('ellipse', { cx: w * 0.72, cy: h * 0.2, rx: h * 0.22, ry: h * 0.07, fill: 'paper' }), K.el('ellipse', { cx: w * 0.77, cy: h * 0.15, rx: h * 0.13, ry: h * 0.07, fill: 'paper' }),
      K.path(`M0 ${h * 0.66}Q${w * 0.2} ${h * 0.38} ${w * 0.45} ${h * 0.6}T${w} ${h * 0.5}V${h}H0Z`, far), K.path(`M0 ${h * 0.78}Q${w * 0.3} ${h * 0.64} ${w * 0.6} ${h * 0.76}T${w} ${h * 0.72}V${h}H0Z`, land), ...things.map(([a, x, s]) => K.art(a, x * w, h * 0.66, h * 0.56 * s)));
  };
  let uid = 0;
  // A picture torn into a grid. piece(i) gives one piece with ragged sides, placed where it belongs.
  const album = (K, { x, y, w, h, n, cols, pic }) => {
    const rows = Math.ceil(n / cols), cw = w / cols, ch = h / rows, box = (i) => ({ x: x + (i % cols) * cw, y: y + Math.floor(i / cols) * ch, w: cw, h: ch });
    const wob = (key, k) => (((key * 7 + k * 5) % 5) - 2) * 1.4;
    const side = (x1, y1, x2, y2, key, flat) => range(6).map((k) => { const f = k / 6, o = flat || !k ? 0 : wob(key, k), up = x1 === x2; return `${x1 + (x2 - x1) * f + (up ? o : 0)} ${y1 + (y2 - y1) * f + (up ? 0 : o)}`; });
    const outline = (i) => {
      const b = box(i), c = i % cols, r = Math.floor(i / cols), R = b.x + cw, B = b.y + ch, back = (list, px, py) => [`${px} ${py}`, ...list.slice(1).reverse()];
      return `M${[...side(b.x, b.y, R, b.y, 40 + r * 10 + c, !r), ...side(R, b.y, R, B, r * 10 + c + 1, c === cols - 1), ...back(side(b.x, B, R, B, 50 + r * 10 + c, r === rows - 1), R, B), ...back(side(b.x, b.y, b.x, B, r * 10 + c, !c), b.x, B)].join('L')}Z`;
    };
    const piece = (i) => { const id = `torn${++uid}`, b = box(i), pic1 = scene(K, pic, w, h); pic1.setAttribute('transform', `translate(${x} ${y})`); return K.g(0, 0, K.el('clipPath', { id }, K.path(outline(i), 'on')), K.el('g', { 'clip-path': `url(#${id})` }, pic1), K.path(outline(i), 'none', { stroke: 'paper', 'stroke-width': 1.6, opacity: 0.75 }), K.rect(b.x, b.y, 1, 1, 'none')); };
    return { box, piece, mid: (i) => { const b = box(i); return [b.x + b.w / 2, b.y + b.h / 2]; }, back: () => K.el('g', {}, K.rect(x - 7, y - 3, w + 14, h + 14, 'paper-d', 10), K.rect(x - 7, y - 7, w + 14, h + 14, 'paper', 10), K.rect(x, y, w, h, 'well', 3)) };
  };
  const HUES = ['sky', 'rose', 'butter', 'sage', 'paper'];

  const views = [
    // Late or lost
    (K, stage, l, act) => {
      const cols = { 6: 3, 8: 4, 10: 5 }[l.n], rows = l.line.length + l.lost.length > 6 ? 2 : 1, wire = rows === 1 ? [318, 380, 380] : [256, 326, 382], pic = album(K, { x: 20, y: 20, w: 320, h: rows === 1 ? 216 : 180, n: l.n, cols, pic: l.scene });
      const under = K.g(), over = K.g(), wires = K.g(), birds = K.g(), sky = K.g(); over.style.pointerEvents = 'none'; stage.append(pic.back(), under, over, wires, birds, sky);
      const spot = (i) => { const r = Math.floor(i / 6), c = i % 6; return [r % 2 ? 315 - c * 54 : 45 + c * 54, wire[r]]; };
      for (let r = 0; r < rows; r++) wires.append(K.line(18, wire[r] + 18, 342, wire[r] + 18, 'line', 2.5));
      if (rows > 1) wires.append(K.path(`M342 ${wire[0] + 18}Q358 ${(wire[0] + wire[1]) / 2 + 18} 342 ${wire[1] + 18}`, 'none', { stroke: 'line', 'stroke-width': 2.5 }));
      const go = K.btn({ x: 180, y: 424, w: 150, label: 'Let one land', on: () => act('next') }), bin = K.g(316, 418), pile = K.g(316, 402); stage.append(K.person(l.who, 42, 418, 58), pile, bin, go); bin.append(K.art('basket', 0, 4, 54));
      const bird = (b) => (b ? pigeon(K, b.copy ? 'sage' : l.lane[b.p] ? 'rose' : 'sky', { size: 46, carry: b.copy ? 'letter' : l.lane[b.p] ? 'point' : 'round' }) : K.circle(0, 14, 4, 'soft'));
      const seat = (b, i) => { const n = K.g(...spot(i), K.rect(-26, -26, 52, 52, 'transparent')); if (Math.floor(i / 6) % 2 === 0 && b) n.append(K.el('g', { transform: 'scale(-1 1)' }, bird(b))); else n.append(bird(b)); return n; };
      const paint = (s, from = 0) => {
        K.clear(under); K.clear(over); K.clear(birds); K.clear(pile);
        range(l.n).forEach((i) => {
          if (s.got.includes(i)) return over.append(pic.piece(i));
          const b = pic.box(i), [x, y] = pic.mid(i), rose = l.lane[i], asked = s.asked.includes(i), col = rose ? 'rose' : 'sky', n = K.g(x, y);
          n.append(K.rect(-b.w / 2 + 3, -b.h / 2 + 3, b.w - 6, b.h - 6, asked ? 'sage' : col, 8, { stroke: `${asked ? 'sage' : col}-d`, 'stroke-width': 2.5, 'stroke-dasharray': '6 6' }), K.text(0, -9, i + 1, { size: 24, weight: 700, fill: 'on' }));
          n.append(asked ? K.text(0, 20, 'asked', { size: 15, fill: 'on' }) : rose ? K.path('M0 12 8 26H-8Z', 'rose-d') : K.circle(0, 19, 7, 'sky-d'));
          return under.append(K.tap(n, () => act({ ask: i }), `Ask again for piece ${i + 1}`));
        });
        const nodes = s.line.slice(0, 18).map((b, i) => { const n = seat(b, i); if (from) n.at(...spot(i + from)); birds.append(n); return n; });
        if (nodes.length && !from) { const f = K.tap(K.g(...spot(0), K.rect(-26, -26, 52, 52, 'transparent')), () => act('next'), 'Let the first bird land'); birds.append(f); }
        range(Math.min(5, s.bin)).forEach((i) => pile.append(K.el('g', { transform: `rotate(${i * 23 - 40})` }, K.rect(-9, -18, 15, 18, i % 2 ? 'paper-d' : 'paper', 2))));
        go.set({ dim: !s.line.length, label: s.line.length && !s.line[0] ? 'Wait a minute' : 'Let one land' });
        return nodes;
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return void paint(s);
          if (a !== 'next') { // a note goes off, and the copy joins the end of the line
            K.sfx('whoosh'); const note = K.g(...pic.mid(a.ask), K.art('letter', 0, 0, 34)); paint(s); sky.append(note); await note.move(...spot(Math.min(17, s.line.length - 1)), 420); note.remove(); return undefined;
          }
          const front = seat(prev.line[0], 0); paint({ ...s, got: prev.got, bin: prev.bin, line: [] }); sky.append(front);
          const nodes = paint({ ...s, got: prev.got, bin: prev.bin }, 1); nodes.forEach((n, i) => n.move(...spot(i), 260));
          const b = prev.line[0], fresh = b && !prev.got.includes(b.p);
          if (b) { await front.move(...(fresh ? pic.mid(b.p) : [316, 392]), 300); K.sfx(fresh ? 'place' : 'no'); } else await K.wait(260);
          front.remove(); paint(s);
          if (fresh) await over.lastChild.enter(160); else if (b) { K.float(sky, 300, 380, 'had it', 'bad'); await bin.shake(220); }
          if (s.got.length === l.n) { if (s.spare) { K.sfx('no'); K.float(sky, 286, 380, `${s.spare} not needed`, 'bad'); await bin.shake(300); } K.sfx('good'); await over.pop(320); }
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'next' ? [180, 424] : pic.mid(a.ask) }],
      };
    },

    // Fill the round trip
    (K, stage, l, act) => {
      const k = l.roads.length, pitch = [0, 200, 164, 114][k], bw = [0, 190, 112, 78][k], far = Math.max(...l.roads.map((r) => r.len)), foot = 312, topY = 56;
      const cx = (i) => 180 + (i - (k - 1) / 2) * pitch, high = (r) => 130 + (foot - topY - 130) * (k === 1 ? 1 : (r.len - 4) / Math.max(1, far - 4));
      // Points along a rounded track: from the desk up the left side, over the top and down the right side.
      const point = (r, i, u) => {
        const h = high(r), rad = bw / 2, side = h - 2 * rad, arc = (Math.PI * rad) / 2, all = 4 * arc + 2 * side; let d = (((u % 1) + 1) % 1) * all; const x = cx(i), y0 = foot;
        if (d < arc) return [x - rad * Math.sin(d / rad), y0 - rad + rad * Math.cos(d / rad)]; d -= arc;
        if (d < side) return [x - rad, y0 - rad - d]; d -= side;
        if (d < 2 * arc) return [x - rad * Math.cos(d / rad), y0 - rad - side - rad * Math.sin(d / rad)]; d -= 2 * arc;
        if (d < side) return [x + rad, y0 - rad - side + d]; d -= side;
        return [x + rad * Math.cos(d / rad), y0 - rad + rad * Math.sin(d / rad)];
      };
      const ground = K.g(), flock = K.g(), top = K.g(), signs = K.g(); stage.append(ground, flock, top, signs);
      const size = [0, 46, 40, 34][k], puff = (x, y, z) => K.el('g', { transform: `translate(${x} ${y}) scale(${z})`, opacity: 0.8 }, K.el('ellipse', { cx: 0, cy: 0, rx: 26, ry: 9, fill: 'paper' }), K.el('ellipse', { cx: 6, cy: -7, rx: 14, ry: 9, fill: 'paper' }));
      ground.append(K.path('M10 330Q90 290 180 312T350 304V340Q350 346 344 346H16Q10 346 10 340Z', 'sage'), K.path('M10 338Q120 316 230 332T350 326V340Q350 346 344 346H16Q10 346 10 340Z', 'sage-d'));
      if (k === 1) ground.append(puff(52, 70, 1), puff(312, 110, 1.2), puff(168, 128, 0.8), K.art('bush', 40, 300, 50), K.art('flower', 76, 312, 34), K.art('bush', 322, 296, 56), K.art('flower', 284, 314, 34)); else if (k === 2) ground.append(puff(180, 60, 0.9), K.art('flower', 180, 300, 34));
      const homes = l.roads.map((r, i) => {
        const x = cx(i), h = high(r), wide = Math.min(104, pitch - 8);
        ground.append(K.rect(x - bw / 2, foot - h, bw, h, 'none', bw / 2, { stroke: 'line', 'stroke-width': 3, 'stroke-dasharray': '1 0', opacity: 0.5 }));
        range(r.len).forEach((j) => ground.append(K.circle(...point(r, i, (j + 0.5) / r.len), 7, 'line')));
        top.append(K.art('house', x, foot - h - 26, 44));
        const desk = K.tile({ x, y: foot + 16, w: wide, h: 32, fill: 'peach', r: 9, label: r.pace === 1 ? '1 a minute' : `1 every ${r.pace} min`, size: 15 }); top.append(desk);
        for (const d of [-1, 1]) { const b = K.tile({ x: x + d * 25, y: 372, w: 44, h: 42, r: 21, fill: 'paper', label: d > 0 ? '+' : '−', size: 26 }); top.append(K.tap(b, () => act({ road: i, d }), `${d > 0 ? 'One more bird' : 'One bird less'} on road ${i + 1}`)); }
        return desk;
      });
      const go = K.btn({ x: 180, y: 426, w: 150, h: 46, label: 'Start', on: () => act('go') }); stage.append(go);
      const bird = (r, i, u) => { const p = point(r, i, u), n = K.g(...p), up = (((u % 1) + 1) % 1) < 0.5 && u !== 0; n.append(pigeon(K, HUES[i % 2], { size, flip: !up, carry: up ? 'letter' : null })); return n; };
      const sign = (r, i, w, word, col) => { const y = foot - high(r) / 2; signs.append(K.text(cx(i), y - 16, w, { size: 34, weight: 700 }), word ? K.text(cx(i), y + 22, word, { size: 15, weight: 600, fill: col, w: bw - 24, lines: 2 }) : K.text(cx(i), y + 14, w === 1 ? 'bird' : 'birds', { size: 15, weight: 500, fill: 'soft' })); };
      const paint = (s) => {
        K.clear(flock); K.clear(signs);
        l.roads.forEach((r, i) => {
          const v = s.seen[i], run = v !== '';
          // Before a start the birds stand in line behind the desk. After one they hang where they were flying.
          for (let j = s.w[i] - 1; j >= 0; j--) flock.append(bird(r, i, !run ? -(j + 0.5) / r.len : j < need(r) ? (j * r.pace + 0.5) / r.len : -((j - need(r)) * 0.35 + 0.2) / r.len));
          sign(r, i, s.w[i], { few: 'desk waits', many: 'birds wait', right: 'desk busy' }[v], v === 'right' ? 'good' : 'bad');
          homes[i].set({ fill: v === 'few' ? 'rose' : v === 'right' ? 'sage' : 'peach' });
        });
        go.set({ dim: s.w.some((w) => !w) });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a !== 'go') { K.sfx(a.d > 0 ? 'place' : 'soft'); paint(s); return undefined; }
          K.clear(flock); K.sfx('whoosh');
          const beat = 125, sim = l.roads.map((r, i) => ({ r, i, last: -99, line: range(s.w[i]).map(() => { const n = bird(r, i, 0); flock.append(n); return { n, u: 0 }; }), out: [] }));
          sim.forEach((m) => m.line.forEach((b, j) => b.n.at(...point(m.r, m.i, -j * 0.35 / m.r.len))));
          for (let t = 0; t < Math.min(17, far + 6); t++) {
            for (const m of sim) {
              for (const b of m.out) b.u += 1; m.line.push(...m.out.filter((b) => b.u >= m.r.len)); m.out = m.out.filter((b) => b.u < m.r.len);
              const due = t - m.last >= m.r.pace; if (due && m.line.length) { const b = m.line.shift(); b.u = 0; m.out.push(b); m.last = t; homes[m.i].set({ fill: 'peach' }); } else if (due) homes[m.i].set({ fill: 'rose' });
              for (const b of m.out) { b.n.replaceChildren(pigeon(K, HUES[m.i % 2], { size, flip: b.u * 2 >= m.r.len, carry: b.u * 2 < m.r.len ? 'letter' : null })); b.n.move(...point(m.r, m.i, (b.u + 0.5) / m.r.len), beat); }
              m.line.forEach((b, j) => b.n.move(...point(m.r, m.i, -(j * 0.35) / m.r.len), beat));
            }
            await K.wait(beat);
          }
          K.sfx(s.ok ? 'good' : 'no'); paint(s); if (s.ok) await Promise.all([...flock.children].map((n) => n.pop(300)));
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'go' ? [180, 426] : [cx(a.road) + a.d * 25, 372] }],
      };
    },

    // Send again
    (K, stage, l, act) => {
      const two = l.readers.length > 1, z = two ? 0.8 : 1, cols = Math.ceil(l.n / 2), pitch = Math.min(106, 332 / cols), ALL = l.n;
      const topY = (k) => (two ? 7 + k * 120 : 14), pics = l.readers.map((r, k) => album(K, { x: 20, y: topY(k) + (two ? 74 : 114), w: 320, h: two ? 38 : 104, n: l.n, cols: l.n, pic: l.scene }));
      const back = K.g(), art = K.g(), shelf = K.g(), air = K.g(), desk = K.g(), sky = K.g(); stage.append(back, art, shelf, air, desk, sky);
      const row = (k) => topY(k) + (two ? 51 : 78), faceY = (k) => topY(k) + (two ? 16 : 22), perch = (k, j) => [342 - (two ? 13 : 18) - (l.readers[k].room - 1 - j) * (two ? 28 : 40), faceY(k)];
      const slip = (i, col = 'paper', w = 26) => K.el('g', {}, K.rect(-w / 2, -9, w, 20, `${col}-d`, 4), K.rect(-w / 2, -11, w, 20, col, 4), K.text(0, -1, i + 1, { size: 17, weight: 700, fill: 'on' }));
      const flier = (i, k) => K.g(0, 0, K.el('g', { transform: `scale(${z})` }, K.el('g', { transform: 'translate(0 -9)' }, pigeon(K, HUES[k], { size: 38 })), K.el('g', { transform: 'translate(0 13)' }, slip(i))));
      const blown = (i) => K.g(0, 0, K.el('g', { transform: `scale(${z})` }, K.path('M-17-13q9-8 17-1t17-3M-13 21q9-7 15-1t13-3', 'none', { stroke: 'line', 'stroke-width': 3, 'stroke-linecap': 'round' }), K.el('g', { transform: `translate(0 3) rotate(${i % 2 ? 16 : -16})` }, slip(i, 'rose'))));
      l.readers.forEach((r, k) => {
        const says = r.room === ALL ? 'I keep every piece' : r.room ? `Room for ${r.room} early ${r.room > 1 ? 'ones' : 'one'}` : 'No room for early ones';
        back.append(K.person(l.who + k * 4, two ? 30 : 38, faceY(k), two ? 36 : 48), K.text(two ? 56 : 70, faceY(k), says, { size: two ? 16 : 18, anchor: 'start' }), pics[k].back());
        range(l.n).forEach((i) => { const [x, y] = pics[k].mid(i); back.append(K.text(x, y, i + 1, { size: two ? 15 : 20, fill: 'on', opacity: 0.7 })); });
        if (r.room && r.room < ALL) { const w = two ? 24 : 34, a = perch(k, 0)[0] - w / 2 - 4, b = perch(k, r.room - 1)[0] + w / 2 + 4, y = faceY(k) + (two ? 13 : 17); range(r.room).forEach((j) => { const [x, py] = perch(k, j); back.append(K.rect(x - w / 2, py - w * 0.42, w, w * 0.82, 'well', 5, { stroke: 'line', 'stroke-width': 1.8, 'stroke-dasharray': '4 4' })); }); back.append(K.rect(a, y, b - a, 5, 'peach-d', 2.5)); }
      });
      const spot = (i) => { const r = Math.floor(i / cols), many = r ? l.n - cols : cols; return [180 + ((i % cols) - (many - 1) / 2) * pitch, 291 + r * 70]; };
      desk.append(K.rect(10, 253, 340, 147, 'well', 18));
      const tiles = range(l.n).map((i) => {
        const [x, y] = spot(i), n = K.g(x, y), tw = pitch - 8, th = 60, a = album(K, { x: -tw / 2 - (i * tw), y: -th / 2, w: tw * l.n, h: th, n: l.n, cols: l.n, pic: l.scene });
        n.append(K.rect(-tw / 2, -th / 2, tw, th, 'transparent'), K.el('g', { class: 'face' }, K.rect(-tw / 2, -th / 2 + 4, tw, th, 'paper-d', 6), a.piece(i))); n.tick = K.g(0, 0); n.append(n.tick); desk.append(K.tap(n, () => act({ pick: i }), `Piece ${i + 1}`));
        n.mark = (on) => { K.clear(n.tick); if (on) n.tick.append(K.rect(-tw / 2 + 1, -th / 2 + 1, tw - 2, th - 2, 'none', 6, { stroke: 'on', 'stroke-width': 4 })); n.tick.append(K.circle(0, 0, 16, on ? 'butter' : 'paper'), K.text(0, 0, i + 1, { size: 19, weight: 700, fill: 'on' })); if (on) n.tick.append(K.circle(tw / 2 - 9, -th / 2 + 9, 10, 'sage-d'), K.path(`M${tw / 2 - 14} ${-th / 2 + 9}l4 4 6-8`, 'none', { stroke: 'paper', 'stroke-width': 2.6 })); };
        return n;
      });
      const go = K.btn({ x: 180, y: 427, w: 126, h: 44, label: 'Send', on: () => act('send') });
      stage.append(K.art('clock', 32, 427, 34), K.text(80, 427, `${TRIP} min a go`, { size: 15, w: 46 }), K.g(272, 429, pigeon(K, 'sky', { size: 36 })), K.text(320, 427, '1 min each', { size: 15, w: 48 }), go);
      let fly = [];
      const show = (friends) => { // what everybody holds: in the picture, or waiting on the shelf
        K.clear(art); K.clear(shelf);
        friends.forEach(({ up, held }, k) => { const keeps = l.readers[k].room === ALL; range(l.n).forEach((i) => { if (i < up || (keeps && held.includes(i))) art.append(pics[k].piece(i)); }); if (!keeps) held.forEach((i, j) => shelf.append(K.g(...perch(k, j), K.el('g', { transform: `scale(${two ? 0.88 : 1.2})` }, slip(i, 'paper', 24))))); });
      };
      const paint = (s) => {
        show(s.friends); K.clear(air); fly = l.readers.map(() => []); const have = s.goes ? range(l.n).filter((i) => !still(l, s).includes(i)) : [];
        if (!s.goes) l.readers.forEach((r, k) => range(l.n).forEach((i) => { const n = r.lost.includes(i) ? blown(i) : flier(i, k); n.at(pics[k].mid(i)[0], row(k)); air.append(n); fly[k][i] = n; }));
        tiles.forEach((n, i) => { n.mark(s.pick.includes(i)); n.style.opacity = have.includes(i) ? 0.42 : 1; }); go.set({ dim: !s.pick.length });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a !== 'send') { K.sfx(s.pick.length > prev.pick.length ? 'place' : 'soft'); paint(s); return undefined; }
          K.sfx('whoosh'); const { steps } = landings(l, prev, prev.pick), late = l.readers.map(() => []);
          // The wind carries its pieces off while the new birds go up and join the end of the line.
          const up = l.readers.flatMap((r, k) => [...(prev.goes ? [] : r.lost.map((i) => { const n = fly[k][i]; n.fade(0, 260); return n.move(n.x0 + 40, n.y0 - 26, 260); })), ...prev.pick.map((i) => { const n = flier(i, k); n.at(...spot(i)); sky.append(n); late[k][i] = n; return n.move(pics[k].mid(i)[0], row(k) - (prev.goes || r.lost.includes(i) ? 0 : two ? 14 : 22), 300); })]);
          tiles.forEach((n) => n.mark(false)); await Promise.all(up); let told = false;
          for (const { i, first, out } of steps) {
            if (out.every((o) => o.fate === 'wind')) continue;
            await Promise.all(out.map(async (o, k) => {
              if (o.fate === 'wind') return; const n = (first ? fly : late)[k][i], [x, y] = pics[k].mid(i);
              if (o.fate === 'place' || (o.fate === 'shelf' && l.readers[k].room === ALL)) await n.move(x, y, 105); else if (o.fate === 'shelf') await n.move(...perch(k, o.held.length - 1), 105); else { if (!told) { told = true; K.sfx('no'); K.float(sky, Math.max(44, Math.min(316, x)), y, o.fate === 'had' ? 'had it' : 'no room', 'bad'); } n.fade(0, 200); await n.move(x, y + 26, 105); }
              n.remove();
            }));
            show(out); K.sfx('tap');
          }
          K.clear(sky); paint(s); if (!still(l, s).length) { K.sfx('good'); await art.pop(280); }
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'send' ? [180, 427] : spot(a.pick) }],
      };
    },

    // Can you hear me
    (K, stage, l, act) => {
      const W = 136, H = 46, mine = [0, 1].map((c) => l.order.filter((i) => l.lines[i].side === c));
      // Your lines are at the bottom, Gran's at the top. Two columns beside the person.
      const place = (i) => { const c = l.lines[i].side, j = mine[c].indexOf(i), n = mine[c].length, rows = Math.ceil(n / 2), r = Math.floor(j / 2); return [134 + (j % 2) * 142, (c ? 70 : 342) + (r - (rows - 1) / 2) * 56]; };
      const cardY = 206;
      stage.append(K.rect(10, 12, 340, 116, 'well', 18), K.rect(10, 284, 340, 116, 'well', 18));
      const faces = K.g(), pad = K.g(), bird = K.g(180, cardY); stage.append(faces, bird, pad);
      const go = K.btn({ x: 180, y: 428, w: 150, h: 46, label: 'Let it fly', on: () => act('fly') }); stage.append(go);
      const slot = (j) => [180 + (j - 0.5) * 146, 222];
      const tiles = l.lines.map((q, i) => { const t = K.tile({ x: 0, y: 0, w: W, h: H, r: 12, fill: HUES[q.hue], label: q.say, size: 16 }); pad.append(K.tap(t, () => act({ line: i }), q.say)); return t; });
      const spot = (s, i) => (s.load.includes(i) ? slot(s.load.indexOf(i)) : place(i));
      const lamps = [K.g(37, 342), K.g(37, 70)]; faces.append(...lamps);
      const paint = (s, move = false) => {
        const ready = open(l, s.done);
        l.lines.forEach((q, i) => {
          const said = s.done.includes(i), t = tiles[i], [x, y] = spot(s, i); t.set({ fill: HUES[q.hue], label: q.say, mark: undefined, dim: said }); if (move) t.move(x, y, 220); else t.at(x, y);
          if (said) t.firstChild.append(K.circle(W / 2 - 8, -H / 2 + 6, 10, 'sage-d'), K.path(`M${W / 2 - 13} ${-H / 2 + 6}l4 4 6-8`, 'none', { stroke: 'paper', 'stroke-width': 2.6 }));
          else if (!ready.includes(i)) { t.style.opacity = 0.62; t.firstChild.replaceChildren(K.rect(-W / 2, -H / 2, W, H, 'none', 12, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 6' }), K.text(0, 0, q.say, { size: 16, fill: 'ink', w: W - 10 }), K.circle(-W / 2 + 4, -H / 2 + 4, 8, HUES[q.hue], { stroke: 'line', 'stroke-width': 1.5 })); }
        });
        // A person who has been told "I hear you" knows that the line works, and lights up.
        [0, 1].forEach((c) => { const sure = s.done.includes(c ? 3 : 1), heard = s.done.includes(c ? 0 : 2); K.clear(lamps[c]); lamps[c].append(K.circle(0, 1, 23, sure && heard ? 'butter' : 'none', { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': sure && heard ? '1 0' : '4 5' }), K.person(l.who + c * 4, 0, 0, 40)); });
        K.clear(bird); const side = s.load.length ? l.lines[s.load[0]].side : 0;
        bird.append(K.rect(-152, -14, 304, 62, 'paper-d', 16), K.rect(-152, -18, 304, 62, 'paper', 16), ...[0, 1].map((j) => K.rect((j - 0.5) * 146 - W / 2, 16 - H / 2, W, H, 'well', 12, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 6' })), K.el('g', { transform: 'translate(0 -40)' }, pigeon(K, 'lilac', { size: 62 })));
        if (s.load.length) bird.append(K.path(side ? 'M70-50v18m-7-7 7 7 7-7' : 'M70-32v-18m-7 7 7-7 7 7', 'none', { stroke: 'ink', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
        go.set({ dim: !s.load.length });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a !== 'fly') { K.sfx(s.load.length < prev.load.length ? 'soft' : 'place'); paint(s, true); await K.wait(220); return undefined; }
          K.sfx('whoosh'); const up = s.last.side === 0, dy = up ? -110 : 110; bird.move(180, cardY + dy, 400); await Promise.all(s.last.set.map((i) => { const [x, y] = tiles[i].x0 !== undefined ? [tiles[i].x0, tiles[i].y0] : place(i); return tiles[i].move(x, y + dy, 400); }));
          K.sfx('good'); const woke = open(l, s.done).filter((i) => !open(l, prev.done).includes(i)); bird.at(180, cardY); paint(s); if (woke.length) await Promise.all(woke.map((i) => tiles[i].pop(240)));
          if (s.done.length === l.lines.length) await Promise.all(lamps.map((n) => n.pop(320)));
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'fly' ? [180, 428] : spot(s, a.line) }],
      };
    },

    // How big a piece
    (K, stage, l, act) => {
      const k = l.rows.length, tall = 372 / k, H = k === 1 ? 124 : k === 2 ? 66 : 46, cw = (r) => Math.min(k === 1 ? 48 : 38, 324 / r.len), left = (r) => 180 - (cw(r) * r.len) / 2, y = (i) => 10 + tall * i + (k === 1 ? 214 : k === 2 ? 98 : 66), cloudY = (i) => y(i) - H / 2 - (k === 1 ? 82 : k === 2 ? 42 : 28);
      const strips = K.g(), taps = K.g(), posts = K.g(), clouds = K.g(), top = K.g(); clouds.style.pointerEvents = 'none'; stage.append(strips, posts, taps, clouds, top);
      const env = K.g(66, 424, K.art('letter', -22, 0, 34), K.text(14, 0, `${l.env} g`, { size: 17 })), square = K.g(298, 424, K.rect(-34, -13, 26, 26, 'sky', 4), K.path('M-34 4Q-22-6-8 3V9a4 4 0 0 1-4 4H-30a4 4 0 0 1-4-4Z', 'sage'), K.text(14, 0, '1 g', { size: 17 }));
      const go = K.btn({ x: 180, y: 424, w: 130, label: 'Send', on: () => act('send') }); stage.append(env, square, go);
      const big = (r, cuts) => pieces(r, cuts).reduce((a, b) => (b.size > a.size ? b : a)), aim = (r, cuts) => Math.max(k === 1 ? 76 : 46, Math.min(k === 1 ? 284 : 314, left(r) + (big(r, cuts).from + big(r, cuts).size / 2) * cw(r)));
      const sky = l.rows.map((r, i) => {
        const n = K.g(aim(r, []), cloudY(i)), z = k === 1 ? 2.3 : k === 2 ? 1.2 : 0.95, face = K.el('g', { transform: `scale(${z})` }); n.append(face);
        if (!r.drops) face.append(K.circle(0, 0, 13, 'butter'), ...range(8).map((a) => K.line(17 * Math.cos(a * 0.785), 17 * Math.sin(a * 0.785), 21 * Math.cos(a * 0.785), 21 * Math.sin(a * 0.785), 'butter-d', 3)));
        else face.append(...range(r.drops).map((j) => K.path(`M${(j - (r.drops - 1) / 2) * 11} 13q4.500 6 0 10q-4.500-4 0-10Z`, 'sky-d')), K.path('M-26 9a9 9 0 0 1 2-18 13 13 0 0 1 24-5 10 10 0 0 1 17 6 8.500 8.500 0 0 1 7 17Z', 'lilac-d'), K.path('M-26 7a9 9 0 0 1 2-17 13 13 0 0 1 24-4 10 10 0 0 1 15 6 8.500 8.500 0 0 1 5 15Z', 'lilac'));
        clouds.append(n); return n;
      });
      const paint = (s, wet = false, move = false) => {
        K.clear(strips); K.clear(posts); K.clear(taps);
        l.rows.forEach((r, i) => {
          const c = cw(r), x0 = left(r), parts = pieces(r, s.cuts[i]), hit = r.drops ? big(r, s.cuts[i]) : null;
          for (const p of parts) {
            const id = `torn${++uid}`, a = x0 + p.from * c + (p.from ? 2.5 : 0), w = p.size * c - (p.from ? 2.5 : 0) - (p.from + p.size < r.len ? 2.5 : 0), z = scene(K, r.scene, c * r.len, H); z.setAttribute('transform', `translate(${x0} ${y(i) - H / 2})`);
            strips.append(K.rect(a, y(i) - H / 2 + 4, w, H, 'paper-d', 5), K.el('clipPath', { id }, K.rect(a, y(i) - H / 2, w, H, 'on', 5)), K.el('g', { 'clip-path': `url(#${id})` }, z));
            if (p === hit || (hit && p.from === hit.from)) strips.append(K.rect(a, y(i) - H / 2, w, H, wet ? 'sky-d' : 'none', 5, { stroke: 'sky-d', 'stroke-width': 4, ...(wet ? { 'fill-opacity': 0.65 } : {}) }));
            const e = Math.min(k === 3 ? 26 : k === 2 ? 34 : 46, c * p.size - 4), ey = y(i) + H / 2 + (k === 3 ? 18 : k === 2 ? 24 : 32); posts.append(K.art('letter', a + w / 2, ey, e));
            for (let j = 0; hit && p.from === hit.from && j < r.drops && wet; j++) posts.append(K.art('letter', a + w / 2 + (j + 1) * 7, ey + (j + 1) * 3, e));
          }
          range(r.len).slice(1).forEach((at) => {
            if (s.cuts[i].includes(at)) return; const x = x0 + at * c;
            const n = K.g(x, y(i), K.rect(-c / 2, -H / 2 - 4, c, H + 8, 'transparent'), K.line(0, -H / 2 + 5, 0, H / 2 - 5, 'paper', 3, { 'stroke-dasharray': '1 8' })); taps.append(K.tap(n, () => act({ row: i, at }), `Cut picture ${i + 1} after square ${at}`));
          });
          if (r.drops) { if (move) sky[i].move(aim(r, s.cuts[i]), cloudY(i), 300); else sky[i].at(aim(r, s.cuts[i]), cloudY(i)); }
        });
        go.set({ dim: s.sent });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s, s.sent);
          if (a !== 'send') { K.sfx('tap'); paint(s, false, true); await K.wait(300); return undefined; }
          K.sfx('soft'); await Promise.all(sky.map((n, i) => (l.rows[i].drops ? n.shake(320) : K.wait(0)))); paint(s, true); K.sfx('no'); await K.wait(520);
          K.sfx('whoosh'); await strips.enter(260);
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'send' ? [180, 424] : [left(l.rows[a.row]) + a.at * cw(l.rows[a.row]), y(a.row)] }],
      };
    },
  ];

  ODD.job({
    id: 'letters',
    facets: [
      { nudge: (l) => (l.step ? 'Birds of one colour never overtake each other.' : 'The birds never overtake each other. Which number got skipped?'), aha: (l) => `${l.lost.length} of ${l.n} pieces never came. The numbers showed you which.`,
        term: 'Sequence numbers and gaps', idea: 'Every piece carries its number, so the receiver can restore the order, drop copies and see gaps. A gap may only mean late, so wait for proof of loss before asking again.',
        formula: 'TCP proof of loss: 3 duplicate ACKs', use: 'TCP numbers every byte. Video calls, multipart uploads and message streams number their parts for the same reason.',
        breaks: 'Many retransmissions with little real loss usually means packets arrive out of order. Compare the DSACK and reordering counters in netstat -s, or read a capture, before blaming the link.' },
      { nudge: 'How many pieces leave the desk before the first bird is back?', aha: (l) => (l.roads.length === 1 ? `${l.roads[0].len} minutes there and back, a piece every ${l.roads[0].pace === 1 ? 'minute' : l.roads[0].pace}. ${l.par} birds fill the road.` : 'Long trips need more birds. Slow desks need fewer.'),
        term: 'Bandwidth-delay product', idea: 'A sender must keep enough unanswered data on the road to cover a whole round trip. Less leaves the link idle. More only waits in a queue somewhere.',
        formula: 'window = rate × round-trip time', use: 'TCP window size, HTTP/2 flow control, and how many requests to keep in flight to a far-away API.',
        breaks: 'A fast link to a far place moves data slowly, while nearby copies are quick. Compare the window, or the number of parallel requests, with rate × round trip.' },
      { nudge: (l) => (l.readers.length > 1 ? 'What does each friend still lack? One bird serves both.' : l.readers[0].room === l.n ? 'She keeps whatever lands. What will be missing?' : 'Follow the birds in, one by one. Where does each piece go?'),
        aha: (l) => (l.readers.length > 1 ? 'One bird serves both friends, so two lists became one.' : l.readers[0].room === l.n ? 'She kept the rest, so only the gaps had to go again.' : l.readers[0].room ? `The shelf held ${l.readers[0].room} early ones. Whatever came after them had to go again.` : 'She had no room for early ones, so everything after the gap went again.'),
        term: 'Selective repeat and go-back-N', idea: 'What you must resend depends on how much the receiver can hold. With room for early pieces, only the gaps go again. With none, everything after the first gap does. The room it has left is the receive window.',
        formula: 'go-back-N resends up to N, selective repeat resends 1', use: 'TCP selective acknowledgements, resumable uploads that list finished parts, and consumers that restart from the last committed offset.',
        breaks: 'One lost part sets off a flood of repeats. Check whether selective acknowledgement is on, or whether your upload restarts from zero instead of from the missing part.' },
      { nudge: 'One bird can carry an answer and a question together.', aha: (l) => `${l.par} birds are enough for ${l.lines.length} lines. An answer and a question can share one.`,
        term: 'Three-way handshake', idea: 'Each side must learn that it can hear and be heard. That takes four messages, but the middle two travel together, so three are enough. The first request can follow the third at once.',
        formula: 'SYN, SYN-ACK, ACK: one round trip before data', use: 'Every TCP connection opens this way. TLS 1.3 saves a round trip by sending its key share in the very first message.',
        breaks: 'Every call is slow by the same amount, however small it is. Count the round trips before the first byte, and reuse connections instead of opening new ones.' },
      { nudge: 'Every cut costs an envelope. The rain costs the biggest piece.', aha: (l) => (l.rows.length > 1 ? 'The wetter the row, the smaller the pieces. Dry rows want few envelopes.' : 'Too few cuts lose more paper. Too many need more envelopes.'),
        term: 'Packet size trade-off', idea: 'Every piece pays for a header, and a damaged piece is sent again whole. Big pieces waste more on loss, small ones waste more on headers. The best size lies between.',
        formula: 'best size ≈ √(header size ÷ error rate)', use: 'Choosing an MTU, an upload chunk size, a batch size for inserts, or a frame length on a noisy radio link.',
        breaks: 'Small requests pass but large transfers stall. Suspect an MTU mismatch: ping with the do-not-fragment flag at growing sizes, then lower the size.' },
    ],
    goal: (l) => ['Finish the picture soon. Ask again only for pieces that are lost.', `Keep ${l.roads?.length > 1 ? 'every' : 'the'} desk busy with no spare birds. A dot is a minute.`,
      l.readers?.length > 1 ? 'Two friends, one sky. Finish both pictures in the fewest minutes.' : 'The wind took some pieces. Pick what to send again, in the fewest minutes.', 'Say everything with the fewest birds. A bird carries two lines.',
      'Keep the post light. Rain ruins the biggest piece, which goes again.'][l.facet],
    make: (rng, f, step) => ({ facet: f, step, ...PARTS[f].make(rng, step) }),
    init: (l) => PARTS[l.facet].init(l),
    act: (l, s, a) => PARTS[l.facet].act(l, s, a),
    status(l, s) { const { over, won, tips, text } = PARTS[l.facet].status(l, s); return { over, won, tips, text }; },
    solve(l, s = this.init(l)) { return PARTS[l.facet].solve(l, s); },
    naive: (l) => PARTS[l.facet].naive(l),
    view: (K, stage, l, act) => views[l.facet](K, stage, l, act),
  });
}
})();
(() => {
// On-Ramp: lamps let cars on to one busy road. Too many and it is full, too few and it is empty.
{
  const { ODD } = globalThis;
  const sum = (a) => a.reduce((x, y) => x + y, 0), range = (n) => [...Array(n).keys()], same = (a) => a.every((x) => x === a[0]);
  const HUES = ['sky', 'rose', 'butter', 'sage'];
  const each = (n, how, ms) => Promise.all([...n.children].map((c) => c[how]?.(ms))); // every piece moves on the spot

  // ---- 1. One more, or half: climb slowly, cut deep, and stay under the roof -----------------------------------------------
  // `roof` is how many cars the road can take in each minute. Too many is a jam: nobody gets on, and the lamps drop to half.
  const halve = (on) => on.map((x) => Math.max(1, Math.floor(x / 2)));
  const turn = (l, s, a) => {
    const up = s.on.map((x) => x + 1), want = a === 'more' ? up : halve(s.on), jam = sum(want) > l.roof[s.t], on = jam ? halve(s.on) : want;
    return { t: s.t + 1, on, cars: s.cars + (jam ? 0 : sum(on)), past: [...s.past, jam ? { jam: want } : { on }] };
  };
  const most = (l, s, memo = new Map()) => { // most cars that can still get on from here
    if (s.t === l.roof.length) return { cars: 0, a: null };
    const k = `${s.t}:${s.on}`; if (memo.has(k)) return memo.get(k);
    let best = { cars: -1, a: null };
    for (const a of ['more', 'half']) { const t = turn(l, { ...s, cars: 0, past: [] }, a), c = t.cars + most(l, t, memo).cars; if (c > best.cars) best = { cars: c, a }; }
    memo.set(k, best); return best;
  };
  const climb = {
    make(rng, step) {
      const T = [8, 10, 10, 12][step], k = step > 1 ? 2 : 1, high = k > 1 ? 14 : 8;
      for (;;) {
        const roof = []; while (roof.length < T) { const h = rng.int(k > 1 ? 5 : 3, high), n = rng.int(2, step === 0 ? 5 : 4); for (let i = 0; i < n && roof.length < T; i++) roof.push(h); }
        const l = { roof, start: k > 1 ? rng.shuffle([rng.int(1, 2), rng.int(6, 8)]) : [rng.int(1, 3)] }; if (sum(l.start) > roof[0] || roof[0] - sum(l.start) < k) continue;
        if (roof.some((h, i) => i && h !== roof[i - 1] && Math.abs(h - roof[i - 1]) < 2) || new Set(roof).size < 2) continue;
        l.par = most(l, this.init(l)).cars; const best = ODD.runLevel(this, l, this.solve(l, this.init(l))).last; if (best.past.some((p) => p.jam)) continue;
        // Climbing until something stops you must cost cars. In the later ones, so must cutting only when the roof is right there.
        const late = ODD.runLevel(this, l, this.play(l, (s) => sum(s.on) + k > l.roof[s.t])).last, blind = ODD.runLevel(this, l, this.naive(l)).last;
        if (blind.cars > l.par - 3 || (step && late.cars >= l.par) || (step === 0 && late.cars < l.par)) continue;
        return l;
      }
    },
    init: (l) => ({ t: 0, on: l.start, cars: 0, past: [] }),
    act: (l, s, a) => (s.t < l.roof.length && (a === 'more' || a === 'half') ? turn(l, s, a) : s),
    play(l, cut) { const moves = []; let s = this.init(l); while (s.t < l.roof.length) { const a = cut(s) ? 'half' : 'more'; moves.push(a); s = turn(l, s, a); } return moves; },
    status(l, s) {
      const over = s.t === l.roof.length, off = l.par - s.cars - most(l, s).cars;
      return { over, won: over, tips: off <= 0 ? 3 : off <= Math.max(2, l.par * 0.08) ? 2 : 1, text: `${s.cars} cars on, best is ${l.par}` };
    },
    solve(l, s) { const moves = []; while (s.t < l.roof.length) { const { a } = most(l, s); moves.push(a); s = turn(l, s, a); } return moves; },
    naive(l) { return this.play(l, () => false); },
  };

  // ---- 2. A fair share: lift the lowest first, and stop where a stretch of road is full ---------------------------------
  const used = (l, on, b) => sum(on.map((x, i) => (l.ramps[i].uses.includes(b) ? x : 0)));
  const canGo = (l, on, i) => on[i] < l.ramps[i].want && l.ramps[i].uses.every((b) => used(l, on, b) < l.room[b]);
  const lift = (l, on, last = false) => { // one more car for whoever has the fewest and can still take one
    const free = on.map((_, i) => i).filter((i) => canGo(l, on, i)); if (!free.length) return -1; const low = Math.min(...free.map((i) => on[i])), tie = free.filter((i) => on[i] === low); return last ? tie[tie.length - 1] : tie[0];
  };
  const levelled = (l, from, last) => { const on = from.slice(); for (let i; (i = lift(l, on, last)) >= 0;) on[i]++; return on; };
  // How often would somebody who taps anywhere end up fair by luck?
  const luck = (l, on = l.from, memo = new Map()) => {
    if (on.some((x, i) => x > l.fair[i])) return 0; const free = on.map((_, i) => i).filter((i) => canGo(l, on, i)); if (!free.length) return 1;
    const k = on.join(); if (!memo.has(k)) memo.set(k, sum(free.map((i) => luck(l, on.map((x, j) => (j === i ? x + 1 : x)), memo))) / free.length); return memo.get(k);
  };
  // A driver grumbles as soon as somebody else has taken a place that was theirs.
  const grumbles = (l, on, i) => on[i] < l.fair[i] && l.ramps[i].uses.some((b) => sum(on.map((x, j) => (l.ramps[j].uses.includes(b) ? Math.max(x, l.fair[j]) : 0))) > l.room[b]);
  const share = {
    make(rng, step) {
      const uses = [[[0], [0], [0]], [[0], [0], [0], [0]], [[0], [0, 1], [1]], rng.pick([[[0], [0], [0, 1], [1]], [[0], [0, 1], [1], [1]]])][step], uneven = step > 0;
      for (;;) {
        const l = { room: step < 2 ? [[rng.int(6, 8)], [rng.int(10, 14)]][step] : [rng.int(4, 7), rng.int(5, 9)], ramps: uses.map((u) => ({ uses: u, want: rng.int(1, 7) })) };
        l.from = l.ramps.map((r) => (uneven ? rng.int(0, Math.min(4, r.want)) : 0)); if (l.room.some((c, b) => used(l, l.from, b) > c - 3)) continue;
        l.fair = levelled(l, l.from, false); if (l.fair.join() !== levelled(l, l.from, true).join()) continue;
        const moves = sum(l.fair) - sum(l.from); if (moves < 5 || moves > 10 || l.room.some((c, b) => used(l, l.fair, b) < c)) continue;
        const over = (list) => { let on = l.from.slice(); for (const i of list) if (canGo(l, on, i)) on[i]++; return sum(on.map((x, i) => Math.max(0, x - l.fair[i]))); };
        const inTurn = range(40).map((k) => k % uses.length), row = range(uses.length).flatMap((i) => Array(9).fill(i));
        if (over(row) < 2 || over(row.slice().reverse()) < 1 || (uneven && over(inTurn) < 1)) continue;
        if (!l.fair.some((x, i) => x < l.ramps[i].want) || (step < 2 && !l.fair.some((x, i) => x === l.ramps[i].want))) continue;
        if ((step === 2 && new Set(l.fair).size < 2) || (step === 3 && (new Set(l.fair).size < 3 || moves < 7)) || luck(l) > [0.3, 0.1, 0.2, 0.13][step]) continue;
        return { ...l, uneven, who: rng.int(0, 90) };
      }
    },
    init: (l) => ({ on: l.from }),
    act: (l, s, a) => (a?.ramp >= 0 && a.ramp < l.ramps.length && canGo(l, s.on, a.ramp) ? { on: s.on.map((x, i) => (i === a.ramp ? x + 1 : x)) } : s),
    status(l, s) {
      const over = !s.on.some((_, i) => canGo(l, s.on, i)), off = sum(s.on.map((x, i) => Math.max(0, x - l.fair[i]))), left = sum(l.room.map((c, b) => c - used(l, s.on, b))), cross = s.on.filter((_, i) => grumbles(l, s.on, i)).length;
      return { over, won: over, tips: off === 0 ? 3 : off === 1 ? 2 : 1, text: cross ? `${cross} ${cross === 1 ? 'driver grumbles' : 'drivers grumble'}` : over ? 'Nobody grumbles' : `${left} ${left === 1 ? 'place' : 'places'} left on the road` };
    },
    solve(l, s) { const moves = [], on = s.on.slice(); for (let i; (i = lift(l, on)) >= 0;) { on[i]++; moves.push({ ramp: i }); } return moves; },
    // The obvious way: clear one ramp before the next. When some cars are on already, one each in turn.
    naive: (l) => (l.uneven ? range(40).map((k) => ({ ramp: k % l.ramps.length })) : l.ramps.flatMap((_, ramp) => Array.from({ length: 9 }, () => ({ ramp })))),
  };

  // ---- 3. Saved-up passes: quiet minutes pay for the rush, but a full jar spills ------------------------------------------
  // Red cars go by themselves whenever there is a pass. The player decides when a van may take one.
  const minute = (l, s) => {
    let jar = Math.min(l.jar, s.jar + 1), red = s.red; const t = s.t + 1, spilt = s.jar + 1 > l.jar, came = l.rush.find((r) => r.at === t)?.cars || 0;
    red += came; const went = Math.min(red, jar); jar -= went; red -= went;
    return { ...s, t, jar, red, went, spilt, cost: s.cost + red };
  };
  const finished = (l, s) => s.t >= l.end || (!s.vans && !s.red && !l.rush.some((r) => r.at > s.t));
  const bill = (l, s) => s.cost + s.vans;
  // Cheapest end from here and the first step towards it.
  const cheapest = (l, s, memo = new Map()) => {
    if (finished(l, s)) return { cost: s.vans, go: null };
    const k = [s.t, s.jar, s.vans, s.red].join(); if (memo.has(k)) return memo.get(k);
    const t = minute(l, { ...s, cost: 0 }); let best = { cost: t.cost + cheapest(l, t, memo).cost, go: 'minute' };
    if (s.vans && s.jar) { const c = cheapest(l, { ...s, vans: s.vans - 1, jar: s.jar - 1 }, memo).cost; if (c <= best.cost) best = { cost: c, go: 'van' }; }
    memo.set(k, best); return best;
  };
  const jar = {
    make(rng, step) {
      for (;;) {
        const end = [5, 6, 7, 8][step], times = rng.sample(range(end - 2).map((x) => x + 2), [1, 1, 2, 2][step]).sort((a, b) => a - b);
        const l = { end, jar: [3, 3, 3, 4][step], start: 0, rush: times.map((at) => ({ at, cars: rng.int(2, step === 3 ? 4 : 3) })), vans: 0 }; l.start = rng.int(1, l.jar);
        if (times.some((x, i) => i && x - times[i - 1] < 2)) continue;
        const need = sum(l.rush.map((r) => r.cars)); l.vans = l.start + end - 1 - need - (step ? 0 : 1); if (l.vans < 2 || l.vans > 5) continue;
        if (cheapest(l, this.init(l)).cost) continue;
        const eager = ODD.runLevel(this, l, this.naive(l)).last, lazy = ODD.runLevel(this, l, range(end).flatMap((t) => (t < times[times.length - 1] ? ['minute'] : ['van', 'van', 'van', 'minute']))).last;
        if (bill(l, eager) < (step ? 2 : 1) || (step && bill(l, lazy) < 1)) continue;
        return { ...l, par: 0 };
      }
    },
    init: (l) => ({ t: 0, jar: l.start, vans: l.vans, red: 0, went: 0, spilt: false, cost: 0 }),
    act(l, s, a) { return a === 'van' && s.vans && s.jar ? { ...s, vans: s.vans - 1, jar: s.jar - 1, went: 0, spilt: false } : a === 'minute' ? minute(l, s) : s; },
    status(l, s) {
      const over = finished(l, s), cost = s.cost + cheapest(l, s).cost;
      return { over, won: over, tips: cost <= 0 ? 3 : cost <= 2 ? 2 : 1, text: over ? `${s.cost} min of waiting, ${s.vans} ${s.vans === 1 ? 'van' : 'vans'} left` : `Minute ${s.t} of ${l.end}` };
    },
    solve(l, s) { const moves = []; while (!finished(l, s)) { const { go } = cheapest(l, s); moves.push(go); s = this.act(l, s, go); } return moves; },
    naive(l) { const moves = []; let s = this.init(l); while (!finished(l, s)) { const a = s.vans && s.jar ? 'van' : 'minute'; moves.push(a); s = this.act(l, s, a); } return moves; },
  };

  // ---- 4. Spread the waits: every driver waits their own share of the time you call -----------------------------------------
  const MOST = 8;
  const slot = (l, i, w) => Math.floor((l.share[i] * w) / 100);
  const bump = (l, left, w) => left.filter((i) => left.some((j) => j !== i && slot(l, i, w) === slot(l, j, w)));
  const spread = (l, left, memo = new Map()) => {
    if (!left.length) return { cost: 0, w: 0 };
    const k = left.join(); if (memo.has(k)) return memo.get(k);
    let best = { cost: Infinity, w: 0 };
    for (let w = 1; w <= MOST; w++) { const b = bump(l, left, w); if (b.length < left.length) { const c = w + spread(l, b, memo).cost; if (c < best.cost) best = { cost: c, w }; } }
    memo.set(k, best); return best;
  };
  const once = (l) => range(MOST).map((x) => x + 1).find((w) => !bump(l, range(l.share.length), w).length);
  const wait = {
    make(rng, step) {
      const n = [3, 4, 5, 6][step];
      for (;;) {
        const l = { share: range(n).map(() => rng.int(2, 97)) }; if (l.share.some((a, i) => l.share.some((b, j) => i !== j && Math.abs(a - b) < 4))) continue;
        const best = spread(l, range(n)), one = once(l); if (best.cost > 12 || !one) continue;
        if (step === 0 ? one > 5 || best.cost !== one || one < 3 : one <= best.cost) continue;
        if (step && best.w < 3) continue;
        return { ...l, par: best.cost };
      }
    },
    init: (l) => ({ left: range(l.share.length), w: 1, t: 0, ran: 0, up: [] }),
    act(l, s, a) {
      if (a === 'go') { const left = bump(l, s.left, s.w); const up = s.left.filter((i) => !left.includes(i)).sort((i, j) => slot(l, i, s.w) - slot(l, j, s.w)); return { left, w: s.w, t: s.t + s.w, ran: s.w, up: [...s.up, ...up] }; }
      return a?.w > 0 && a.w <= MOST && a.w !== s.w ? { ...s, w: a.w, ran: 0 } : s;
    },
    status(l, s) {
      const over = !s.left.length, off = s.t + spread(l, s.left).cost - l.par;
      return { over, won: over, tips: off <= 0 ? 3 : off <= 2 ? 2 : 1, text: `${s.t} min, best is ${l.par} min` };
    },
    solve(l, s) { const moves = []; while (s.left.length) { const { w } = spread(l, s.left); for (const a of w === s.w ? ['go'] : [{ w }, 'go']) { moves.push(a); s = this.act(l, s, a); } } return moves; },
    // The obvious way: the shortest time in which nobody bumps at all.
    naive: (l) => [{ w: once(l) }, 'go'],
  };

  // ---- 5. How long a waiting lane: it only has to last until the next cars come ------------------------------------------------
  const PLACES = 7;
  const day = (r, len) => {
    let line = 0, idle = 0, waited = 0, through = 0; const trace = [];
    r.come.forEach((n, t) => { const away = Math.max(0, line + n - len); line = Math.min(len, line + n); const go = t % r.pace === 0, moved = go && line > 0; if (moved) { line--; through++; } else if (go) idle++; waited += line; trace.push({ line, moved, away, idle: go && !moved }); });
    return { idle, waited, through, trace };
  };
  const right = (r) => range(PLACES).map((x) => x + 1).find((len) => day(r, len).idle === 0);
  const lane = {
    make(rng, step) {
      const many = step > 1 ? 2 : 1, end = [9, 12, 12, 12][step];
      for (;;) {
        const lanes = range(many).map((k) => {
          const pace = many > 1 && k === 1 ? 2 : 1, come = Array(end).fill(0); let t = 0;
          while (t < end) { come[t] = rng.int(2, 6); t += rng.int(2, 5) + (pace > 1 ? 1 : 0); }
          return { pace, come };
        });
        const l = { lanes, best: lanes.map(right) };
        if (l.best.some((b, i) => !b || b < 2 || b > 6 || day(lanes[i], PLACES).waited < day(lanes[i], b).waited + 5 || day(lanes[i], b + 1).waited === day(lanes[i], b).waited)) continue;
        if (many > 1 && (l.best[0] === l.best[1] || (step === 3 && l.best[1] < 3))) continue;
        // The later ones are not just the longest gap: an early rush has to help out a thin one.
        const gap = (r) => { const at = [...r.come.map((n, i) => (n ? i : -1)).filter((i) => i >= 0), end]; return Math.ceil(Math.max(...at.slice(1).map((x, i) => x - at[i])) / r.pace); };
        if (step % 2 && !l.best.some((b, i) => b !== gap(lanes[i]))) continue;
        if (step === 0 && l.best[0] !== gap(lanes[0])) continue;
        return l;
      }
    },
    init: (l) => ({ len: l.lanes.map(() => PLACES), seen: l.lanes.map(() => ''), runs: 0, ok: false }),
    act(l, s, a) {
      if (a === 'go') { const seen = s.len.map((x, i) => (x < l.best[i] ? 'idle' : x > l.best[i] ? 'long' : 'right')); return { ...s, seen, runs: s.runs + 1, ok: seen.every((x) => x === 'right') }; }
      return l.lanes[a?.lane] && a.len > 0 && a.len <= PLACES && a.len !== s.len[a.lane] ? { ...s, len: s.len.map((x, i) => (i === a.lane ? a.len : x)), seen: s.seen.map((x, i) => (i === a.lane ? '' : x)) } : s;
    },
    status(l, s) {
      const wrong = s.runs - (s.ok ? 1 : 0), best = sum(l.lanes.map((r, i) => day(r, l.best[i]).waited)), waited = sum(l.lanes.map((r, i) => day(r, s.len[i]).waited));
      return { over: s.ok, won: s.ok, tips: Math.max(1, 3 - wrong), text: s.runs && s.seen.every(Boolean) ? `${waited} min of waiting, best is ${best}` : s.runs ? `${wrong} ${wrong === 1 ? 'day' : 'days'} tried` : 'No day tried yet' };
    },
    solve: (l, s) => [...l.best.map((len, i) => ({ lane: i, len })).filter((a) => s.len[a.lane] !== a.len), 'go'],
    // The obvious way: more room is better, so start with the longest and take off as little as possible.
    naive(l) { const moves = ['go'], len = l.lanes.map(() => PLACES); while (len.some((x, i) => x !== l.best[i])) { len.forEach((x, i) => { if (x > l.best[i]) { len[i]--; moves.push({ lane: i, len: len[i] }); } }); moves.push('go'); } return moves; },
  };

  const PARTS = [climb, share, jar, wait, lane];

  // ---- drawing -----------------------------------------------------------------------------------------------------------
  const car = (K, col, size = 40, { light = false, flip = false } = {}) => K.el('g', { transform: `scale(${(flip ? -1 : 1) * size / 44} ${size / 44})` }, light ? K.rect(-5, -17, 9, 5, 'sky-d', 2) : null, K.path('M-13-5-8-13H7L14-5Z', 'paper'), K.path('M-1-13H7L14-5H-1Z', 'paper-d'), K.rect(-21, -6, 42, 14, col, 6), K.path('M4-6H15a6 6 0 0 1 6 6V2a6 6 0 0 1-6 6H4Z', `${col}-d`),
    ...(light ? [K.rect(-13, -2, 9, 3, 'paper', 1), K.rect(-10, -5, 3, 9, 'paper', 1)] : []), K.circle(-11, 9, 5, 'on'), K.circle(11, 9, 5, 'on'), K.circle(-11, 9, 1.8, 'paper'), K.circle(11, 9, 1.8, 'paper'));
  const tarmac = (K, x, y, w, h, dash = true) => K.el('g', {}, K.rect(x, y, w, h, 'line', 10), dash ? K.line(x + 12, y + h / 2, x + w - 12, y + h / 2, 'paper', 2.5, { 'stroke-dasharray': '10 12', opacity: 0.65 }) : null);
  const lampPost = (K, x, y, green, size = 1) => K.el('g', { transform: `translate(${x} ${y}) scale(${size})` }, K.rect(-2.5, 12, 5, 24, 'soft', 2), K.rect(-10, -18, 20, 34, 'on', 6), K.circle(0, -9, 6, green ? 'soft' : 'rose'), K.circle(0, 7, 6, green ? 'sage' : 'soft'));
  // A stretch of road with a bay for every car it can hold.
  const bays = (K, { x, y, w, n, rows = 2, pitch = 34 }) => { const per = Math.ceil(n / rows), step = Math.min(pitch, (w - 14) / per); return { at: (i) => [x + w / 2 + ((i % per) - ((Math.floor(i / per) === rows - 1 && n % per ? n - per * (rows - 1) : per) - 1) / 2) * step, y + 24 + Math.floor(i / per) * 34], step, h: 14 + rows * 34 }; };

  const views = [
    // One more, or half
    (K, stage, l, act) => {
      const T = l.roof.length, k = l.start.length, cw = 336 / T, x = (t) => 12 + cw * (t + 0.5), foot = 372, unit = Math.min(38, 296 / (Math.max(...l.roof) + 1.4)), size = Math.min(cw - 3, unit * 1.62), y = (h) => foot - h * unit;
      const back = K.g(), next = K.g(), cars = K.g(), sky = K.g(), roofs = K.g(); stage.append(back, next, cars, roofs, sky); roofs.style.pointerEvents = 'none';
      // The roof: a bridge that comes down where the road has less room.
      let d = 'M10 10H350'; for (let t = T - 1; t >= 0; t--) d += `V${y(l.roof[t]) - 6}H${12 + cw * t}`; d += 'H10Z';
      roofs.append(K.path(d, 'lilac-d'), K.path(d, 'lilac', { transform: 'translate(0 -7)' }), K.rect(0, 0, 360, 10, 'stage', 0));
      l.roof.forEach((h, t) => { if (t && h === l.roof[t - 1]) return; let n = 1; while (l.roof[t + n] === h) n++; const mx = 12 + cw * (t + n / 2), my = Math.max(26, y(h) - 28); roofs.append(K.text(mx, my, h, { size: 19, weight: 700, fill: 'on' })); });
      back.append(K.rect(10, foot, 340, 14, 'line', 5));
      const more = K.btn({ x: 98, y: 424, w: 156, h: 48, label: k > 1 ? 'One more each' : 'One more', fill: 'butter', on: () => act('more') }), half = K.btn({ x: 262, y: 424, w: 156, h: 48, label: k > 1 ? 'Half each' : 'Half', fill: 'butter', on: () => act('half') }); stage.append(more, half);
      const column = (on, t, jam) => { const g = K.g(x(t), 0); let h = 0; on.forEach((n, i) => range(n).forEach(() => { const c = K.g(0, y(h) - unit * 0.42, car(K, HUES[i], size)); if (jam) c.style.rotate = `${(h * 37) % 26 - 13}deg`; g.append(c); h++; })); return g; };
      const paint = (s) => {
        K.clear(cars); K.clear(next);
        s.past.forEach((p, t) => { if (p.on) cars.append(column(p.on, t)); else { const g = K.g(x(t), foot - 26, K.circle(0, 0, Math.min(15, cw / 2 - 1), 'rose'), K.path('M-5-5 5 5M5-5-5 5', 'none', { stroke: 'on', 'stroke-width': 4, 'stroke-linecap': 'round' })); cars.append(g); } });
        if (s.t < T) { // the two heights the next minute could have
          const up = sum(s.on) + k, down = sum(halve(s.on)), bad = up > l.roof[s.t], w = cw - 4; next.append(K.rect(12 + cw * s.t, 14, cw, foot - 14, 'butter', 6, { 'fill-opacity': 0.45 }), K.rect(x(s.t) - w / 2, y(up), w, up * unit, bad ? 'rose' : 'none', 6, { stroke: bad ? 'bad' : 'ink', 'stroke-width': 2.4, 'stroke-dasharray': '5 5', 'fill-opacity': 0.6 }), K.rect(x(s.t) - w / 2, y(down), w, down * unit, 'none', 6, { stroke: 'ink', 'stroke-width': 2.4 }));
        }
        more.set({ dim: s.t >= T }); half.set({ dim: s.t >= T });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          const p = s.past[s.t - 1], g = column(p.on || p.jam, s.t - 1, !!p.jam); K.clear(next); g.at(x(s.t - 1), 60 + (p.on ? 0 : 0)); g.style.opacity = 0; sky.append(g); K.sfx(p.jam ? 'no' : a === 'more' ? 'place' : 'whoosh');
          g.fade(1, 120); await g.move(x(s.t - 1), 0, 210);
          if (p.jam) { K.float(sky, Math.max(40, Math.min(320, x(s.t - 1))), 250, 'jam', 'bad'); await g.shake(320); await g.fade(0, 160); }
          g.remove(); paint(s); if (s.t === T) { K.sfx('good'); await each(cars, 'pop', 280); }
          return undefined;
        },
        where: (s, a) => [{ tap: [a === 'more' ? 98 : 262, 424] }],
      };
    },

    // A fair share
    (K, stage, l, act) => {
      const n = l.ramps.length, two = l.room.length > 1, roads = l.room.map((c, b) => bays(K, { x: two ? 10 + b * 175 : 10, y: 12, w: two ? 165 : 340, n: c, rows: 2, pitch: 40 })), pitch = n === 3 ? 108 : 84, cx = (i) => 180 + (i - (n - 1) / 2) * pitch, gapY = 30, wait = [];
      const back = K.g(), cars = K.g(), lanes = K.g(), folk = K.g(), sky = K.g(); stage.append(back, cars, lanes, folk, sky); lanes.style.pointerEvents = 'auto';
      const wide = Math.min(76, pitch - 10);
      l.room.forEach((c, b) => { back.append(tarmac(K, two ? 10 + b * 175 : 10, 12, two ? 165 : 340, roads[b].h, false)); range(c).forEach((i) => { const [x, y] = roads[b].at(i); back.append(K.rect(x - roads[b].step / 2 + 2, y - 14, roads[b].step - 4, 28, 'none', 7, { stroke: 'paper', 'stroke-width': 1.6, 'stroke-dasharray': '4 5', opacity: 0.7 })); }); });
      if (two) back.append(K.rect(171, 28, 18, 50, 'line', 0));
      l.ramps.forEach((r, i) => { for (const b of r.uses) { const tx = two ? Math.max(28 + b * 175, Math.min(157 + b * 175, r.uses.length > 1 ? (b ? 197 : 163) : cx(i))) : cx(i); back.append(K.line(cx(i), 142, tx, 94, 'line', 15)); } });
      const spot = (i, j) => [cx(i), 162 + j * gapY];
      l.ramps.forEach((r, i) => { const t = K.g(cx(i), 260, K.rect(-wide / 2, -124, wide, 246, 'transparent', 12)); lanes.append(K.tap(t, () => act({ ramp: i }), `Let a car on from ramp ${i + 1}`)); back.append(K.rect(cx(i) - wide / 2, 136, wide, 246, 'line', 12)); });
      const paint = (s) => {
        K.clear(cars); K.clear(folk); const count = l.room.map(() => 0);
        l.ramps.forEach((r, i) => {
          wait[i] = range(r.want - s.on[i]).map((j) => { const c = K.g(...spot(i, j), car(K, HUES[i], 48)); if (!canGo(l, s.on, i)) c.style.opacity = 0.5; cars.append(c); return c; });
          for (const b of r.uses) range(s.on[i]).forEach(() => cars.append(K.g(...roads[b].at(count[b]++), car(K, HUES[i], Math.min(35, roads[b].step - 4)))));
          const cross = grumbles(l, s.on, i), g = K.g(cx(i), 418, K.person(l.who + i * 3, -14, 0, 50), K.circle(24, 0, 16, cross ? 'rose' : 'paper'), K.text(24, 0, s.on[i], { size: 20, weight: 700, fill: 'on' })); g.cross = cross; folk.append(g);
          if (cross) g.append(K.path('M6-20l5-6m2 10 8-3', 'none', { stroke: 'bad', 'stroke-width': 3, 'stroke-linecap': 'round' }));
        });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          const i = a.ramp, r = l.ramps[i]; K.sfx('place'); wait[i].forEach((c, j) => (j ? c.move(cx(i), c.y0 - gapY, 300) : c.remove()));
          const fly = r.uses.map((b) => { const n = K.g(...spot(i, 0), car(K, HUES[i], 44)); sky.append(n); return n.move(...roads[b].at(used(l, prev.on, b)), 340).then(() => n.remove()); });
          await Promise.all(fly); paint(s);
          const over = !s.on.some((_, j) => canGo(l, s.on, j)), cross = s.on.map((_, j) => grumbles(l, s.on, j)), worse = cross.map((x, j) => x && (over || !grumbles(l, prev.on, j)));
          if (worse.some(Boolean)) { K.sfx('no'); await Promise.all([...folk.children].map((g, j) => (worse[j] ? g.shake(340) : null))); } else if (over && !cross.some(Boolean)) { K.sfx('good'); await each(folk, 'pop', 340); }
          return undefined;
        },
        where: (s, a) => [{ tap: [cx(a.ramp), 260] }],
      };
    },

    // Saved-up passes
    (K, stage, l, act) => {
      const x0 = 66, cw = Math.min(52, 244 / l.end), at = (t) => x0 + 22 + t * cw;
      const back = K.g(), reds = K.g(), vans = K.g(), jarG = K.g(180, 334), sky = K.g(), side = K.g(); stage.append(back, reds, vans, jarG, side, sky);
      back.append(tarmac(K, 10, 14, 340, 124), tarmac(K, 10, 178, 340, 64, false), K.rect(10, 14, 48, 228, 'line', 10), K.path('M34 214V46m-10 10 10-10 10 10', 'none', { stroke: 'paper', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.8 }));
      const go = K.btn({ x: 180, y: 426, w: 168, h: 46, label: 'Next minute', on: () => act('minute') }); stage.append(go);
      const row = (m, j) => 76 + (j - (m - 1) / 2) * 29;
      const vanAt = (j) => [100 + j * 54, 210];
      const pass = () => K.el('g', {}, K.circle(1, 2, 14, 'sage-d'), K.circle(0, 0, 14, 'sage'), K.path('M0 7V-6m-5 5 5-5 5 5', 'none', { stroke: 'on', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      const bead = (j) => [(l.jar % 2 && j === l.jar - 1 ? 0 : (j % 2) - 0.5) * 38, 34 - Math.floor(j / 2) * 36];
      const paint = (s, jarNow = s.jar) => {
        K.clear(reds); K.clear(vans); K.clear(jarG); K.clear(side);
        range(l.end + 1).forEach((t) => { const m = t - s.t; if (m >= 0) reds.append(K.text(at(m), 160, m ? t : 'now', { size: 15, weight: m ? 500 : 700, fill: m ? 'soft' : 'ink' })); });
        l.rush.filter((r) => r.at > s.t).forEach((r) => range(r.cars).forEach((j) => { const c = K.g(at(r.at - s.t), row(r.cars, j), car(K, 'rose', Math.min(40, cw + 2), { light: true, flip: true })); c.at0 = r.at; reds.append(c); }));
        range(s.red).forEach((j) => reds.append(K.g(at(0) + (j > 3 ? 20 : 0), row(Math.min(4, s.red), j % 4), car(K, 'rose', 40, { light: true, flip: true }))));
        range(s.vans).forEach((j) => { const v = K.g(...vanAt(j), K.rect(-26, -26, 52, 52, 'transparent'), K.el('g', { transform: 'scale(-1 1)' }, K.art('van', 0, 0, 48))); vans.append(K.tap(v, () => act('van'), 'Let a van on')); });
        jarG.append(K.rect(-46, -44, 92, 100, 'paper-d', 16), K.rect(-48, -46, 92, 100, 'paper', 16), K.rect(-54, -56, 104, 13, 'lilac', 6));
        range(l.jar).forEach((j) => { const [x, y] = bead(j); jarG.append(K.circle(x - 2, y - 6, 14, 'none', { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 5' })); if (j < jarNow) { const b = pass(); b.setAttribute('transform', `translate(${x - 2} ${y - 6})`); jarG.append(b); } });
        side.append(K.art('clock', 62, 316, 66), K.text(62, 366, `${s.t} of ${l.end} min`, { size: 17 }), K.art('tapwater', 296, 306, 60), K.text(296, 356, '1 pass a minute', { size: 16, w: 96 }));
        vans.style.opacity = s.jar ? 1 : 0.55; go.set({ dim: finished(l, s) });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a === 'van') { K.sfx('place'); const v = K.g(...vanAt(0), K.el('g', { transform: 'scale(-1 1)' }, K.art('van', 0, 0, 48))); const b = bead(prev.jar - 1), p = K.g(178 + b[0], 328 + b[1], pass()); paint(s); sky.append(v, p); await p.move(104, 206, 200); p.remove(); await v.move(34, 210, 140); await v.move(34, -30, 240); v.remove(); return undefined; }
          // A pass drips in, everything on the red lane moves one minute closer, and red cars go while there are passes.
          const p = K.g(296, 322, pass()); sky.append(p); const slide = [...reds.children].map((n) => (n.move ? n.move(n.x0 - cw, n.y0, 260) : null));
          const spare = bead(Math.min(prev.jar, l.jar - 1)); await Promise.all([p.move(180 + spare[0], 268, 260), ...slide]);
          if (s.spilt) { K.sfx('no'); K.float(sky, 180, 262, 'spilt', 'bad'); await Promise.all([p.move(104, 396, 240), p.fade(0, 240)]); } else await p.move(180 + spare[0] - 2, 334 + spare[1] - 6, 120);
          p.remove(); paint({ ...s, red: s.red + s.went }, Math.min(l.jar, prev.jar + 1));
          if (s.went) { K.sfx('good'); const m = s.red + s.went, list = range(s.went).map((j) => { const c = K.g(at(0), row(Math.min(4, m), j % 4), car(K, 'rose', 40, { light: true, flip: true })); sky.append(c); return c; }); paint(s); await Promise.all(list.map(async (c, j) => { await c.move(34, c.y0, 130 + j * 40); await c.move(34, -30, 220); c.remove(); })); }
          paint(s); if (s.red) { K.sfx('no'); K.float(sky, at(0) + 30, 60, 'waits', 'bad'); await each(reds, 'shake', 240); }
          if (finished(l, s) && !bill(l, s)) K.sfx('good');
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'van' ? vanAt(0) : [180, 426] }],
      };
    },

    // Spread the waits
    (K, stage, l, act) => {
      const n = l.share.length, cw = 40, x0 = 20, top = 124, rh = Math.min(84, 264 / n), cx = (m) => x0 + cw * (m + 0.5), y = (i) => top + rh * (i + 0.5);
      const back = K.g(), grid = K.g(), heads = K.g(), cars = K.g(), up = K.g(), sky = K.g(); stage.append(back, grid, heads, up, cars, sky);
      back.append(tarmac(K, 10, 12, 340, 52));
      const tabs = range(MOST).map((m) => { const t = K.tile({ x: cx(m), y: 96, w: cw - 2, h: 38, r: 9, depth: 3, label: m + 1, size: 19 }); t.append(K.rect(-cw / 2, -22, cw, 50 + rh * n, 'transparent')); heads.append(K.tap(t, () => act({ w: m + 1 }), `Call ${m + 1} ${m ? 'minutes' : 'minute'}`)); return t; });
      const go = K.btn({ x: 180, y: 424, w: 150, label: 'Call it out', on: () => act('go') }); stage.append(go);
      const nodes = range(n).map((i) => { const c = K.g(cx(0), y(i), car(K, HUES[i % 4], 38)); cars.append(c); return c; });
      const paint = (s, w = s.w) => {
        K.clear(grid); K.clear(up); const crash = bump(l, s.left, w);
        range(MOST).forEach((m) => { const on = m < w, bad = on && crash.some((i) => slot(l, i, w) === m); grid.append(K.rect(x0 + m * cw + 1, top - 4, cw - 2, rh * n + 8, bad ? 'rose' : on ? 'butter' : 'none', 7, on ? { 'fill-opacity': bad ? 0.75 : 0.55 } : { stroke: 'line', 'stroke-width': 1.5, 'stroke-dasharray': '3 7', opacity: 0.6 })); });
        tabs.forEach((t, m) => t.set({ fill: m < w ? 'butter' : 'paper', mark: m === w - 1 ? 'pick' : undefined }));
        nodes.forEach((c, i) => { const here = s.left.includes(i); c.style.opacity = here ? 1 : 0; if (here) c.at(cx(slot(l, i, w)), y(i)); });
        s.up.forEach((i, j) => up.append(K.g(40 + j * 50, 38, car(K, HUES[i % 4], 38)))); go.set({ dim: !s.left.length });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a !== 'go') { // the band stretches and every car slides to its own share of it
            K.sfx('tap'); paint(s); nodes.forEach((c, i) => { if (s.left.includes(i)) { c.at(cx(slot(l, i, prev.w)), y(i)); c.move(cx(slot(l, i, s.w)), y(i), 260); } }); await K.wait(270); return undefined;
          }
          const beat = Math.min(200, 1300 / s.ran); let done = prev.up.length;
          for (let m = 0; m < s.ran; m++) {
            const here = prev.left.filter((i) => slot(l, i, prev.w) === m), hand = K.rect(x0 + m * cw + 1, top - 4, cw - 2, rh * n + 8, 'none', 7, { stroke: 'ink', 'stroke-width': 3 }); sky.append(hand);
            if (here.length === 1) { K.sfx('place'); nodes[here[0]].move(40 + done++ * 50, 38, 280); } else if (here.length > 1) { K.sfx('no'); here.forEach((i) => nodes[i].shake(240)); K.float(sky, Math.max(50, Math.min(310, cx(m))), y(here[here.length - 1]) + 34, 'bump', 'bad'); }
            await K.wait(beat); hand.remove();
          }
          await K.wait(160); paint(s); if (!s.left.length) { K.sfx('good'); await each(up, 'pop', 300); }
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'go' ? [180, 424] : [cx(a.w - 1), 96] }],
      };
    },

    // How long a waiting lane
    (K, stage, l, act) => {
      const many = l.lanes.length, tall = many === 1 ? 380 : 190, T = l.lanes[0].come.length, cw = 320 / T, pw = 39, laneX = (j) => 56 + j * pw + pw / 2;
      const timeY = (i) => 14 + i * tall + (many === 1 ? 182 : 82), laneY = (i) => 14 + i * tall + (many === 1 ? 286 : 130), high = many === 1 ? 172 : 80, cs = Math.min(many === 1 ? 36 : 22, cw - 1), pile = Math.min(cs * 0.76, (high - 10) / 6);
      const back = K.g(), cars = K.g(), taps = K.g(), top = K.g(), sky = K.g(); stage.append(back, cars, taps, top, sky);
      const lamps = l.lanes.map(() => K.g()); lamps.forEach((n) => top.append(n));
      const go = K.btn({ x: 180, y: 426, w: 150, h: 46, label: 'Run the day', on: () => act('go') }); stage.append(go);
      l.lanes.forEach((r, i) => {
        const y = timeY(i), h = high; back.append(K.rect(12, y - h, 336, h + 4, 'well', 12), K.line(20, y, 340, y, 'line', 2.5));
        r.come.forEach((n, t) => { back.append(K.line(20 + (t + 0.5) * cw, y, 20 + (t + 0.5) * cw, y + 5, 'line', 2)); range(n).forEach((j) => back.append(K.g(20 + (t + 0.5) * cw, y - cs * 0.36 - j * pile, car(K, HUES[(t + i) % 4], cs, { flip: true })))); });
        back.append(K.text(many === 1 ? 20 : 60, y + (many === 1 ? 24 : 16), 'morning', { size: 14, weight: 500, fill: 'soft', anchor: 'start' }), K.text(340, y + (many === 1 ? 24 : 16), r.pace === 1 ? 'the lamp lets 1 go a minute' : `the lamp lets 1 go every ${r.pace} min`, { size: 14, weight: 500, fill: 'soft', anchor: 'end' }));
        range(PLACES).forEach((j) => { const n = K.g(laneX(j), laneY(i), K.rect(-pw / 2, -26, pw, 52, 'transparent')); taps.append(K.tap(n, () => act({ lane: i, len: j + 1 }), `Room for ${j + 1} on lane ${i + 1}`)); });
      });
      const cone = () => K.el('g', {}, K.path('M-9 12 0-14 9 12Z', 'peach-d'), K.path('M-6 3-3.500-4h7L6 3Z', 'paper'), K.rect(-12, 10, 24, 5, 'peach-d', 2));
      const paint = (s, now = null) => {
        K.clear(cars);
        l.lanes.forEach((r, i) => {
          const y = laneY(i), len = s.len[i], v = s.seen[i], d = day(r, len);
          cars.append(K.rect(12, y - 22, 46 + len * pw, 44, 'line', 9)); range(PLACES).forEach((j) => cars.append(K.rect(laneX(j) - pw / 2 + 2, y - 16, pw - 4, 32, 'none', 6, { stroke: j < len ? 'paper' : 'line', 'stroke-width': 1.6, 'stroke-dasharray': '4 5', opacity: j < len ? 0.8 : 0.5 })));
          cars.append(K.g(laneX(len - 1) + pw / 2 + 7, y, cone()));
          const line = now === null ? (v ? d.trace[T - 1].line : 0) : d.trace[now].line; range(line).forEach((j) => cars.append(K.g(laneX(j), y, car(K, HUES[(j + i) % 4], 36, { flip: true }))));
          if (now !== null) range(Math.min(d.trace[now].away, PLACES - len)).forEach((j) => { const c = K.g(laneX(len + j) + 14, y, car(K, HUES[(j + i) % 4], 30)); c.style.opacity = 0.4; cars.append(c); });
          K.clear(lamps[i]); const idle = now !== null ? d.trace[now].idle : v === 'idle'; lamps[i].append(lampPost(K, 34, y - 10, !idle, 0.95));
          const word = now !== null || !v ? null : v === 'idle' ? `lamp stood idle ${d.idle} min` : `${d.through} cars through, ${d.waited} min of waiting`;
          if (word) cars.append(K.text(180, y + (many === 1 ? 46 : 36), word, { size: 16, weight: 700, fill: v === 'right' ? 'good' : 'bad' }));
        });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a !== 'go') { K.sfx('tap'); paint(s); return undefined; }
          for (let t = 0; t < T; t++) { // the hand moves over the day while the lane fills and drains
            const hands = l.lanes.map((r, i) => { const h = K.rect(20 + t * cw, timeY(i) - high + 2, cw, high, 'butter', 6, { 'fill-opacity': 0.25, stroke: 'butter-d', 'stroke-width': 2.5 }); sky.append(h); return h; });
            paint(s, t); if (l.lanes.some((r, i) => day(r, s.len[i]).trace[t].idle)) K.sfx('no'); else K.sfx('tap'); await K.wait(135); hands.forEach((h) => h.remove());
          }
          paint(s); K.sfx(s.ok ? 'good' : 'no'); await (s.ok ? each(cars, 'pop', 280) : K.wait(120));
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'go' ? [180, 426] : [laneX(a.len - 1), laneY(a.lane)] }],
      };
    },
  ];

  ODD.job({
    id: 'ramp',
    facets: [
      { nudge: 'How low is the roof a few minutes from now?', aha: (l, s) => (l.start.length > 1 ? `They began at ${l.start[0]} and ${l.start[1]}, and ended at ${s.on[0]} and ${s.on[1]}. Halving evens things out.` : 'A jam loses the whole minute. Halving in time only loses part of it.'),
        term: 'Additive increase, multiplicative decrease', idea: 'Adding the same amount to every sender keeps the gap between them. Halving shrinks it. Slow growth and sharp cuts, repeated, bring senders who never talk to each other to equal shares.',
        formula: 'no loss: w + 1, loss: w ÷ 2', use: 'Classic TCP congestion control (Reno), and adaptive limits that probe how many requests a service can take at once.',
        breaks: 'Throughput climbs and drops like a saw and never fills a long fast link. Check the loss rate and round-trip time, then try CUBIC or BBR.' },
      { nudge: (l) => (l.room.length > 1 ? 'A driver stuck at one bridge cannot use the other. Who still can?' : 'Who has the fewest cars on the road right now?'), aha: 'Lift the lowest first. Whoever is done or stuck steps aside for the rest.',
        term: 'Max-min fairness', idea: 'Raise everyone together. When someone has all they asked for, or sits on a full link, freeze them and keep raising the rest. Nobody can gain without taking from someone who has less.',
        formula: 'Σ min(demand, level) = capacity', use: 'Fair queueing in routers, sharing CPU between containers, and dividing an API quota between tenants.',
        breaks: 'One heavy user slows everyone. Look at use per tenant, not the total, and cap at the fair level instead of serving in order of arrival.' },
      { nudge: 'Count the red cars that are coming. How many passes will drip in first?', aha: 'Save what the rush will need and spend the rest before the jar spills.',
        term: 'Token bucket', idea: 'Tokens drip in at a steady rate and pile up to a limit. Each request spends one. Quiet time becomes credit, so a short burst passes at once while the long-run rate stays capped.',
        formula: 'most in t seconds = bucket size + rate × t', use: 'API rate limits, CPU and disk burst credits in the cloud, and traffic shaping in routers.',
        breaks: 'It runs fast, then suddenly drops to a flat rate. The credit ran out. Graph the tokens that are left, and size the bucket for the real burst.' },
      { nudge: 'It is fine if two cars bump, as long as the rest get away.', aha: (l) => (l.step ? `${l.par} minutes is enough. A few bumps cost less than one very long wait.` : `${l.par} minutes is enough. Any longer leaves minutes that nobody uses.`),
        term: 'Backoff with jitter', idea: 'After a clash everyone waits a random time before trying again. The range should match the number of callers. Nobody can count them, so the range doubles after each failure.',
        formula: 'wait = random(0, min(cap, base × 2ⁿ))', use: 'Retrying API calls, clients that reconnect after an outage, Ethernet and Wi-Fi sending, and retries after a lock conflict.',
        breaks: 'After an outage, load comes back in spikes at regular intervals. Retries without randomness have lined up. Add jitter and a cap, and limit the number of retries.' },
      { nudge: 'The lane only has to last until the next cars come.', aha: 'A longer lane moves not one car more. It only makes them wait.',
        term: 'Bufferbloat', idea: 'A buffer only has to cover the gaps between arrivals. Once the slowest link is always busy, extra buffer adds delay and moves nothing more.',
        formula: 'delay = queue length ÷ drain rate', use: 'Home routers, socket buffers, thread pool queues and message consumers all need a limit on how much may wait.',
        breaks: 'Calls stutter whenever a big upload runs, though speed tests look fine. Ping while the link is loaded. If the delay jumps, shorten the queue or use fq_codel.' },
    ],
    goal: (l) => [l.start?.length > 1 ? 'Get the most cars under the bridge. Each minute both grow, or both halve.' : 'Get the most cars under the bridge. Each minute: one more, or half.', l.room?.length > 1 ? 'Share both roads so nobody grumbles. One ramp uses both.' : 'Share the road so nobody grumbles. Tap a ramp to let a car on.', 'Never keep a red car waiting, and get every van on the road.',
      'Call out a waiting time. Cars that share a minute bump.', `Find the shortest ${l.lanes?.length > 1 ? 'lanes that keep both lamps' : 'lane that keeps the lamp'} busy all day.`][l.facet],
    make: (rng, f, step) => ({ facet: f, step, ...PARTS[f].make(rng, step) }),
    init: (l) => PARTS[l.facet].init(l),
    act: (l, s, a) => PARTS[l.facet].act(l, s, a),
    status: (l, s) => PARTS[l.facet].status(l, s),
    solve(l, s = this.init(l)) { return PARTS[l.facet].solve(l, s); },
    naive: (l) => PARTS[l.facet].naive(l),
    view: (K, stage, l, act) => views[l.facet](K, stage, l, act),
  });
}
})();
(() => {
// Sorting Office: letters find their way by how their number begins, and a sign can stand for a whole block.
{
  const { ODD } = globalThis;
  const sum = (a) => a.reduce((x, y) => x + y, 0), range = (n) => [...Array(n).keys()];
  const each = (n, how, ms) => Promise.all([...n.children].map((c) => c[how]?.(ms))); // every piece moves on the spot
  const HUES = ['rose', 'sky', 'butter', 'sage', 'lilac', 'peach'], PICS = ['bell', 'umbrella', 'star', 'cup', 'shoe', 'cake'];

  // ---- 1. The first sign that fits takes the letter, so the exact ones have to hang first ------------------------------
  const fits = (sign, num) => num.startsWith(sign);
  const drops = (l, order) => l.letters.map((n) => order.findIndex((b) => fits(l.signs[b], n.num))); // place in the row, per letter
  const allRight = (l, order) => l.letters.every((n) => order[order.findIndex((b) => fits(l.signs[b], n.num))] === n.bag);
  const swapped = (order, a, b) => order.map((x, i) => (i === a ? order[b] : i === b ? order[a] : x));
  const swaps = (l, from) => { // fewest swaps until every letter drops right
    const seen = new Set([from.join('')]); let ring = [{ order: from, path: [] }];
    while (ring.length) {
      const wider = [];
      for (const s of ring) { if (allRight(l, s.order)) return s.path; for (let a = 0; a < from.length; a++) for (let b = a + 1; b < from.length; b++) { const order = swapped(s.order, a, b), k = order.join(''); if (!seen.has(k)) { seen.add(k); wider.push({ order, path: [...s.path, { a, b }] }); } } }
      ring = wider;
    }
    return null;
  };
  const exact = {
    make(rng, step) {
      const n = [3, 4, 5, 6][step];
      for (;;) {
        const heads = rng.sample([2, 3, 4, 5, 6, 7, 8], step ? 2 : 1).map(String), signs = step > 1 ? ['', ...heads] : heads.slice();
        while (signs.length < n) { const base = rng.pick(signs.filter((s) => s && s.length < 3)), next = base + rng.int(1, 9); if (!signs.includes(next)) signs.push(next); }
        const longest = (num) => signs.reduce((best, s, i) => (fits(s, num) && (best < 0 || s.length > signs[best].length) ? i : best), -1);
        const letters = [], add = (bag) => { for (let t = 0; t < 60; t++) { let num = signs[bag]; while (num.length < 4) num += rng.int(1, 9); if (longest(num) === bag && !letters.some((x) => x.num === num)) { letters.push({ num, bag }); return; } } };
        range(n).forEach(add); if (step) add(rng.int(0, n - 1)); if (letters.length < n + (step ? 1 : 0)) continue;
        const l = { signs, letters: rng.shuffle(letters), order: rng.shuffle(range(n)) }; l.par = swaps(l, l.order).length; if (l.par < [1, 1, 2, 2][step] || l.par > 4) continue;
        if (step && this.naive(l).length <= l.par) continue;
        // Sorting the whole row by length is more work than it needs.
        const row = l.order.slice(); let tidy = 0; if (step > 1) { for (let i = 0; i < n; i++) { let m = i; for (let j = i; j < n; j++) if (signs[row[j]].length > signs[row[m]].length) m = j; if (m !== i) { [row[i], row[m]] = [row[m], row[i]]; tidy++; } } if (tidy <= l.par) continue; }
        return l;
      }
    },
    init: (l) => ({ order: l.order, used: 0 }),
    act: (l, s, a) => (a?.a >= 0 && a.b >= 0 && a.a !== a.b && a.a < s.order.length && a.b < s.order.length ? { order: swapped(s.order, a.a, a.b), used: s.used + 1 } : s),
    status(l, s) {
      const over = allRight(l, s.order), off = s.used + swaps(l, s.order).length - l.par;
      return { over, won: over, tips: off <= 0 ? 3 : off === 1 ? 2 : 1, text: `${s.used} ${s.used === 1 ? 'swap' : 'swaps'}, best is ${l.par}` };
    },
    solve: (l, s) => swaps(l, s.order),
    // The obvious way: take the first letter in the wrong bag and swap that bag with the right one.
    naive(l) { const moves = []; let order = l.order; while (!allRight(l, order) && moves.length < 20) { const at = drops(l, order), k = l.letters.findIndex((n, i) => order[at[i]] !== n.bag), a = { a: at[k], b: order.indexOf(l.letters[k].bag) }; moves.push(a); order = swapped(order, a.a, a.b); } return moves; },
  };

  // ---- 2. One big sign for most, small ones nearer the door for the exceptions ---------------------------------------------
  // Blocks are numbered from the top: block i splits into 2i and 2i + 1, and the houses are n to 2n - 1.
  const above = (hung, i) => { for (let k = i; k; k >>= 1) if (hung[k] >= 0) return hung[k]; return -1; };
  // Fewest more signs from here, with what already hangs left up.
  const paint = (l, hung) => {
    const memo = new Map(), kinds = range(l.vans);
    const go = (i, over) => {
      const k = i * 8 + over + 1; if (memo.has(k)) return memo.get(k);
      const now = hung[i] >= 0 ? hung[i] : over; let best = { cost: Infinity, van: -1 };
      if (i >= l.n) best = now === l.want[i - l.n] ? { cost: 0, van: -1 } : { cost: 1, van: l.want[i - l.n] };
      else { best = { cost: go(2 * i, now).cost + go(2 * i + 1, now).cost, van: -1 }; for (const v of kinds) if (v !== now) { const c = 1 + go(2 * i, v).cost + go(2 * i + 1, v).cost; if (c < best.cost) best = { cost: c, van: v }; } }
      memo.set(k, best); return best;
    };
    const list = [], walk = (i, over) => { const b = go(i, over), now = b.van >= 0 ? b.van : hung[i] >= 0 ? hung[i] : over; if (b.van >= 0) list.push({ at: i, van: b.van }); if (i < l.n) { walk(2 * i, now); walk(2 * i + 1, now); } };
    walk(1, -1); return { cost: go(1, -1).cost, moves: list.sort((a, b) => a.at - b.at) };
  };
  const uniform = (l, skip = -1) => { const out = [], go = (i) => { let a = i, b = i; while (a < l.n) { a *= 2; b = 2 * b + 1; } const part = l.want.slice(a - l.n, b - l.n + 1); if (part.every((v) => v === part[0])) { if (part[0] !== skip) out.push({ at: i, van: part[0] }); return; } go(2 * i); go(2 * i + 1); }; go(1); return out; };
  const cover = {
    make(rng, step) {
      const n = step < 2 ? 8 : 16, vans = [2, 3, 2, 3][step];
      for (;;) {
        const l = { n, vans, want: Array(n).fill(0) }; let tries = [2, 4, 5, 7][step];
        while (tries--) { const size = rng.pick(n === 8 ? [1, 2, 4] : [1, 2, 2, 4, 8]), at = rng.int(0, n / size - 1) * size, v = rng.int(0, vans - 1); for (let i = 0; i < size; i++) l.want[at + i] = v; }
        if (new Set(l.want).size < vans) continue;
        l.par = paint(l, Array(2 * n).fill(-1)).cost; if (l.par < [2, 3, 4, 5][step] || l.par > [3, 4, 6, 7][step]) continue;
        const plain = uniform(l).length; if (step && plain < l.par + (step > 1 ? 2 : 1)) continue;
        // For the last one, picking the most common van as the big sign is not enough either.
        if (step === 3 && range(vans).some((v) => l.want.filter((w) => w === v).length === Math.max(...range(vans).map((u) => l.want.filter((w) => w === u).length)) && 1 + uniform(l, v).length <= l.par)) continue;
        return l;
      }
    },
    init: (l) => ({ hung: Array(2 * l.n).fill(-1), used: 0 }),
    act: (l, s, a) => (a?.at > 0 && a.at < 2 * l.n && a.van >= 0 && a.van < l.vans && s.hung[a.at] !== a.van ? { hung: s.hung.map((x, i) => (i === a.at ? a.van : x)), used: s.used + 1 } : s),
    status(l, s) {
      const over = l.want.every((v, i) => above(s.hung, l.n + i) === v), off = s.used + paint(l, s.hung).cost - l.par;
      return { over, won: over, tips: off <= 0 ? 3 : off === 1 ? 2 : 1, text: `${s.used} ${s.used === 1 ? 'sign' : 'signs'}, best is ${l.par}` };
    },
    solve: (l, s) => paint(l, s.hung).moves,
    naive: (l) => uniform(l),
  };

  // ---- 3. Names that begin the same way share their beads --------------------------------------------------------------------
  const FAMILIES = ['ANN ANNA ANNE ANITA ANDY ANDREA ANTON', 'BEN BENNY BELLA BETH BETTY BERT BERTA', 'CARL CARLA CARLO CARLOS CARA CARMEN CAROL', 'DAN DANA DANNY DANIEL DAVE DAVID', 'JOE JOEL JOAN JOANNA JON JONAS JOSE JOSIE', 'MARC MARCO MARCUS MARIA MARIE MARK MARTA MARTIN MAX', 'SAM SAMIR SAMMY SARA SANDRA SASHA', 'TOM TOMAS TONY TIM TIMO TINA TESS TESSA'].map((f) => f.split(' '));
  const beads = (names) => new Set(names.flatMap((n) => range(n.length).map((i) => n.slice(0, i + 1))));
  const extra = (have, name) => { let k = 0; for (let i = 1; i <= name.length; i++) if (!have.has(name.slice(0, i))) k++; return k; };
  const mostNames = (l, hung) => { // the largest set that still fits, as a list to hang in turn
    let best = hung; const go = (list, have, from) => { if (list.length > best.length) best = list; for (let i = from; i < l.names.length; i++) if (!hung.includes(i) && have.size + extra(have, l.names[i]) <= l.beads) { const more = new Set(have); for (let k = 1; k <= l.names[i].length; k++) more.add(l.names[i].slice(0, k)); go([...list, i], more, i + 1); } };
    go(hung, beads(hung.map((k) => l.names[k])), 0); return best.slice(hung.length);
  };
  // How often would somebody who hangs any name that fits end up with the most names?
  const luck = (l, hung = [0], memo = new Map()) => {
    const k = hung.slice().sort((a, b) => a - b).join(); if (memo.has(k)) return memo.get(k);
    const have = beads(hung.map((i) => l.names[i])), can = range(l.names.length).filter((i) => !hung.includes(i) && have.size + extra(have, l.names[i]) <= l.beads), p = can.length ? sum(can.map((i) => luck(l, [...hung, i], memo))) / can.length : +(hung.length === l.par);
    memo.set(k, p); return p;
  };
  const share = {
    make(rng, step) {
      const n = [5, 7, 8, 9][step];
      for (;;) {
        const fam = rng.sample(FAMILIES, [2, 2, 3, 3][step]), names = []; while (names.length < n) { const w = rng.pick(fam[names.length % fam.length]); if (!names.includes(w)) names.push(w); }
        const l = { names: rng.shuffle(names), beads: rng.int([6, 7, 10, 12][step], [9, 10, 13, 15][step]) }; if (beads([l.names[0]]).size > l.beads - 3) continue;
        l.par = 1 + mostNames(l, [0]).length; if (l.par < [3, 4, 5, 5][step] || l.par > n - 1) continue;
        const by = (cost) => { const hung = [0]; for (;;) { const have = beads(hung.map((k) => l.names[k])), can = range(n).filter((i) => !hung.includes(i) && have.size + extra(have, l.names[i]) <= l.beads); if (!can.length) return hung.length; hung.push(can.reduce((a, b) => (cost(b, have) < cost(a, have) ? b : a))); } };
        if (by((i) => i) >= l.par || (step && by((i) => l.names[i].length) >= l.par)) continue;
        if (step > 1 && by((i, have) => extra(have, l.names[i])) >= l.par) continue;
        if (luck(l) > [0.51, 0.31, 0.21, 0.15][step]) continue;
        return l;
      }
    },
    init: () => ({ hung: [0] }),
    act(l, s, a) { const have = beads(s.hung.map((k) => l.names[k])); return l.names[a?.name] && !s.hung.includes(a.name) && have.size + extra(have, l.names[a.name]) <= l.beads ? { hung: [...s.hung, a.name] } : s; },
    status(l, s) {
      const have = beads(s.hung.map((k) => l.names[k])), over = !l.names.some((w, i) => !s.hung.includes(i) && have.size + extra(have, w) <= l.beads), off = l.par - s.hung.length - mostNames(l, s.hung).length;
      return { over, won: over, tips: off <= 0 ? 3 : off === 1 ? 2 : 1, text: `${s.hung.length} ${s.hung.length === 1 ? 'name' : 'names'} up, best is ${l.par}` };
    },
    solve: (l, s) => mostNames(l, s.hung).map((name) => ({ name })),
    // The obvious way: short names need few beads, so hang the shortest first.
    naive(l) { const moves = []; let s = this.init(l); for (;;) { const can = range(l.names.length).filter((name) => this.act(l, s, { name }) !== s); if (!can.length) return moves; const a = { name: can.reduce((x, y) => (l.names[y].length < l.names[x].length ? y : x)) }; moves.push(a); s = this.act(l, s, a); } },
  };

  // ---- 4. Ask from the lowest desk you still remember, before its candle burns out ----------------------------------------------
  // Every question takes a minute. An answer is a candle that burns for l.town or l.street minutes.
  const ask = (l, s, i) => {
    const { street } = l.letters[i], town = l.streets[street], stops = []; let { t } = s; const towns = s.towns.slice(), streets = s.streets.slice();
    const at = (desk) => { t += 1; if (desk === 'head') towns[town] = t + l.town; if (desk === 'town') streets[street] = t + l.street; stops.push({ desk, t, towns: towns.slice(), streets: streets.slice() }); };
    if (streets[street] <= t) { if (towns[town] <= t) at('head'); at('town'); } at('street');
    return { next: { t, towns, streets, left: s.left.filter((x) => x !== i), done: i }, stops };
  };
  const fewest = (l, s, memo = new Map()) => {
    if (!s.left.length) return { cost: 0, i: -1 };
    const live = (a) => a.map((x) => Math.max(0, x - s.t)).join(), k = `${s.left}|${live(s.towns)}|${live(s.streets)}`; if (memo.has(k)) return memo.get(k);
    let best = { cost: Infinity, i: -1 }; for (const i of s.left) { const { next } = ask(l, s, i), c = next.t - s.t + fewest(l, next, memo).cost; if (c < best.cost) best = { cost: c, i }; }
    memo.set(k, best); return best;
  };
  const inOrder = (l, list) => list.reduce((s, i) => ask(l, s, i).next, chain.init(l)).t;
  const chain = {
    make(rng, step) {
      const streets = [[0, 0], [0, 0, 1], [0, 0, 1, 1], [0, 0, 1, 1, 1]][step], n = [4, 5, 6, 6][step];
      for (;;) {
        const l = { streets, town: rng.int([6, 5, 4, 4][step], [8, 8, 7, 7][step]), street: rng.int(2, [4, 4, 4, 5][step]), letters: range(n).map(() => ({ street: rng.int(0, streets.length - 1), door: rng.int(1, 29) })) };
        if (l.street >= l.town || new Set(l.letters.map((x) => x.street)).size < streets.length || new Set(l.letters.map((x) => `${x.street}/${x.door}`)).size < n) continue;
        const given = inOrder(l, range(n)), floor = n + streets.length + new Set(streets).size; // no plan can beat one question for every desk and letter
        const key = (i) => [l.streets[l.letters[i].street], l.letters[i].street], piles = range(n).sort((a, b) => key(a)[0] - key(b)[0] || key(a)[1] - key(b)[1]);
        if ((step && given < floor + 2) || (step === 3 && inOrder(l, piles) <= floor)) continue;
        l.par = fewest(l, this.init(l)).cost; if (step ? given < l.par + 2 : given > l.par + 2 || given === l.par) continue;
        // Tidy piles, one street after another, are not the whole answer in the later ones.
        if (step === 3 && inOrder(l, piles) <= l.par) continue;
        return l;
      }
    },
    init: (l) => ({ t: 0, towns: l.streets.map(() => 0), streets: l.streets.map(() => 0), left: range(l.letters.length), done: -1 }),
    act: (l, s, a) => (s.left.includes(a?.letter) ? ask(l, s, a.letter).next : s),
    status(l, s) {
      const over = !s.left.length, off = s.t + fewest(l, s).cost - l.par;
      return { over, won: over, tips: off <= 0 ? 3 : off <= 1 ? 2 : 1, text: `${s.t} ${s.t === 1 ? 'question' : 'questions'}, best is ${l.par}` };
    },
    solve(l, s) { const moves = []; while (s.left.length) { const { i } = fewest(l, s); moves.push({ letter: i }); s = ask(l, s, i).next; } return moves; },
    naive: (l) => l.letters.map((_, letter) => ({ letter })),
  };

  // ---- 5. Blocks of 1, 2, 4 and 8: one big block wastes plots, small ones need more signs ---------------------------------------------
  const spanOf = (l, i) => { let a = i, b = i; while (a < l.n) { a *= 2; b = 2 * b + 1; } return [a - l.n, b - l.n]; };
  const sizeOf = (l, i) => { const [a, b] = spanOf(l, i); return b - a + 1; };
  const hits = (l, held, i) => { const [a, b] = spanOf(l, i); return l.taken.some((p) => p >= a && p <= b) || held.some((c, k) => c >= 0 && (() => { const [x, y] = spanOf(l, k); return x <= b && y >= a; })()); };
  const has = (l, held, c) => sum(held.map((x, i) => (x === c ? sizeOf(l, i) : 0)));
  // Fewest more signs from here. For every block: which clubs can be served inside it, and how cheaply.
  let book = { sig: '', seen: new Map() };
  const layout = (l, held) => {
    const need = l.clubs, sig = `${l.n}/${need}`; if (book.sig !== sig) book = { sig, seen: new Map() };
    const look = (i) => `${held[i]}${i < l.n ? `(${look(2 * i)},${look(2 * i + 1)})` : l.taken.includes(i - l.n) ? 'x' : ''}`;
    const go = (i) => {
      const k = look(i); if (book.seen.has(k)) return book.seen.get(k);
      const size = sizeOf(l, i), out = [], put = (e) => { if (!out.some((o) => o.cost <= e.cost && o.v.every((x, c) => x >= e.v[c]))) out.push(e); };
      if (size <= 8 && !k.includes('x')) need.forEach((x, c) => put({ v: need.map((_, j) => (j === c ? Math.min(x, size) : 0)), cost: held[i] === c ? 0 : 1, club: c }));
      if (size > 8) { // the whole street: only a pair of halves that serves everybody is any use
        let best = null; for (const a of go(2)) for (const b of go(3)) if ((!best || a.cost + b.cost < best.cost) && need.every((x, c) => a.v[c] + b.v[c] >= x)) best = { v: need, cost: a.cost + b.cost, a, b };
        book.seen.set(k, [best]); return [best];
      }
      if (i < l.n) { const p = go(2 * i), q = go(2 * i + 1); for (const a of p) for (const b of q) put({ v: a.v.map((x, c) => Math.min(need[c], x + b.v[c])), cost: a.cost + b.cost, a, b }); } else put({ v: need.map(() => 0), cost: 0 });
      const best = out.filter((e, m) => !out.some((o, j) => j !== m && o.cost <= e.cost && o.v.every((x, c) => x >= e.v[c]) && (o.cost < e.cost || o.v.some((x, c) => x > e.v[c]) || j < m))); book.seen.set(k, best); return best;
    };
    const top = go(1).filter((e) => e.v.every((x, c) => x === need[c])).sort((x, y) => x.cost - y.cost)[0], list = [], walk = (e, i) => { if (e.club !== undefined) list.push({ at: i, club: e.club }); else if (e.a) { walk(e.a, 2 * i); walk(e.b, 2 * i + 1); } };
    walk(top, 1); return { cost: top.cost, list };
  };
  const plots = {
    make(rng, step) {
      for (;;) {
        const n = step ? 16 : 8, k = [3, 3, 4, 3][step], l = { n, taken: [], clubs: range(k).map(() => rng.int(step ? 2 : 1, step ? 7 : 4)) };
        if (step === 3) { const m = rng.int(2, 3); l.taken = rng.sample(range(16), m).sort((a, b) => a - b); }
        const room = n - l.taken.length, spare = room - sum(l.clubs); if (spare < 0 || spare > [2, 3, 2, 2][step] || new Set(l.clubs).size < 2) continue;
        if (step && !l.taken.length && sum(l.clubs.map((x) => 2 ** Math.ceil(Math.log2(x)))) <= n) continue; // one block each would do
        const best = layout(l, Array(2 * n).fill(-1)); l.par = best.cost; if (l.par > [4, 6, 7, 8][step] || l.par <= k - (step ? 0 : 1)) continue;
        const plain = this.naive(l).filter((a) => a.at).length; if (step ? plain <= l.par : plain > l.par) continue;
        return l;
      }
    },
    init: (l) => ({ held: Array(2 * l.n).fill(-1), used: 0 }),
    act(l, s, a) {
      if (a?.off > 0 && s.held[a.off] >= 0) return { held: s.held.map((x, i) => (i === a.off ? -1 : x)), used: s.used };
      if (!(a?.at > 0 && a.at < 2 * l.n && l.clubs[a.club]) || sizeOf(l, a.at) > 8 || has(l, s.held, a.club) >= l.clubs[a.club] || hits(l, s.held, a.at)) return s;
      return { held: s.held.map((x, i) => (i === a.at ? a.club : x)), used: s.used + 1 };
    },
    status(l, s) {
      const over = l.clubs.every((x, c) => has(l, s.held, c) >= x), off = s.used + (over ? 0 : layout(l, s.held).cost) - l.par;
      return { over, won: over, tips: off <= 0 ? 3 : off === 1 ? 2 : 1, text: `${s.used} ${s.used === 1 ? 'sign' : 'signs'}, best is ${l.par}` };
    },
    solve(l, s) {
      if (this.status(l, s).over) return []; const { list } = layout(l, s.held), keep = new Set(list.map((x) => `${x.at}/${x.club}`));
      return [...s.held.map((c, i) => (c >= 0 && !keep.has(`${i}/${c}`) ? { off: i } : null)).filter(Boolean), ...list.filter((x) => s.held[x.at] !== x.club).sort((a, b) => a.club - b.club || a.at - b.at).map(({ at, club }) => ({ at, club }))];
    },
    // The obvious way: each club in turn takes the smallest block that holds it, or else the biggest one left.
    naive(l) {
      const moves = []; let s = this.init(l);
      for (let g = 0; g < 30 && l.clubs.some((x, c) => has(l, s.held, c) < x); g++) {
        const club = l.clubs.findIndex((x, c) => has(l, s.held, c) < x), want = l.clubs[club] - has(l, s.held, club), free = range(2 * l.n).filter((i) => i > 0 && sizeOf(l, i) <= 8 && !hits(l, s.held, i));
        if (!free.length) { for (const a of this.solve(l, s)) moves.push(a); break; }
        const big = free.filter((i) => sizeOf(l, i) >= want), at = big.length ? big.reduce((x, y) => (sizeOf(l, y) < sizeOf(l, x) ? y : x)) : free.reduce((x, y) => (sizeOf(l, y) > sizeOf(l, x) ? y : x)); moves.push({ at, club }); s = this.act(l, s, { at, club });
      }
      return moves;
    },
  };

  const PARTS = [exact, cover, share, chain, plots];

  // ---- drawing -----------------------------------------------------------------------------------------------------------
  const cross = (K, x, y, r = 8) => K.el('g', {}, K.circle(x, y, r, 'rose'), K.path(`M${x - r * 0.4} ${y - r * 0.4}l${r * 0.8} ${r * 0.8}m0 ${-r * 0.8}l${-r * 0.8} ${r * 0.8}`, 'none', { stroke: 'on', 'stroke-width': 2.6, 'stroke-linecap': 'round' }));
  const envelope = (K, w, h, col, pic, label, bad) => (w < 58 && label.length > 2 ? K.el('g', {}, K.rect(-w / 2, -h / 2 + 2, w, h, `${col}-d`, 6), K.rect(-w / 2, -h / 2, w, h, 'paper', 6, bad ? { stroke: 'rose-d', 'stroke-width': 3 } : {}), K.rect(-w / 2, -h / 2, w, 5, col, 3), K.text(0, -h * 0.18, label, { size: 15, weight: 700, fill: 'on' }), K.art(pic, bad ? -8 : 0, h * 0.23, h * 0.52), bad ? cross(K, w / 2 - 11, h * 0.2) : null) : K.el('g', {}, K.rect(-w / 2, -h / 2 + 2, w, h, `${col}-d`, 6), K.rect(-w / 2, -h / 2, w, h, 'paper', 6, bad ? { stroke: 'rose-d', 'stroke-width': 3 } : {}), K.rect(-w / 2, -h / 2, w, 6, col, 3), bad ? cross(K, w / 2 - 4, -h / 2 + 5, 9) : null, K.art(pic, w / 2 - h * 0.3 - 2, h * 0.08, h * 0.5), K.text(-h * 0.22, h * 0.08, label, { size: Math.min(20, w * 0.27), weight: 700, fill: 'on' })));
  const van = (K, col, pic, size = 60) => K.el('g', { transform: `scale(${size / 60})` }, K.rect(-28, -20, 38, 32, col, 5), K.rect(-28, 6, 38, 6, `${col}-d`, 2), K.path('M10-12H18L27 0V12H10Z', `${col}-d`), K.path('M13-8H17L23 0H13Z', 'paper'), K.circle(-9, -5, 11, 'paper'), K.art(pic, -9, -5, 16), K.circle(-15, 13, 6, 'on'), K.circle(16, 13, 6, 'on'), K.circle(-15, 13, 2.2, 'paper'), K.circle(16, 13, 2.2, 'paper'));
  // A striped awning over a block, with the picture in the middle.
  const awning = (K, w, h, col, pic) => {
    const g = K.el('g', {}), k = Math.max(2, Math.round(w / 21)), s = w / k; range(k).forEach((i) => g.append(K.path(`M${-w / 2 + i * s} ${-h / 2}h${s}V${h / 2 - s / 2.4}a${s / 2} ${s / 2.4} 0 0 1${-s} 0Z`, i % 2 ? `${col}-d` : col)));
    g.append(K.rect(-w / 2, -h / 2 - 2, w, 6, `${col}-d`, 3), K.circle(0, 0, Math.min(15, h * 0.42), 'paper'), K.art(pic, 0, 0, Math.min(22, h * 0.6))); return g;
  };
  // Where every block of the street hangs. Sixteen plots go in two rows of eight, so a finger always fits.
  const street = (n, whole = true) => {
    const two = n === 16, tied = two && whole, x0 = tied ? 22 : 10, cw = (350 - x0) / 8, th = two ? 35 : 68, leaf = two ? 58 : 128, top = two ? (whole ? 50 : 14) : 18, tall = 3 * th + leaf + (whole ? 5 : 12);
    return (i) => { const d = Math.floor(Math.log2(i)), size = n >> d, start = (i - (1 << d)) * size; if (size === 16) return { x: 10, y: 12, w: 340, h: 36, size, row: -1 }; const row = start >= 8 ? 1 : 0, tier = { 8: 0, 4: 1, 2: 2, 1: 3 }[size]; return { x: x0 + (start % 8) * cw, y: top + row * tall + tier * th, w: size * cw, h: size === 1 ? leaf : th, size, row, tier }; };
  };
  const rail = (K, q) => K.path(`M${q.x + 4} ${q.y + Math.min(17, q.h - 4)}V${q.y + 8}q0-5 5-5H${q.x + q.w - 9}q5 0 5 5V${q.y + Math.min(17, q.h - 4)}`, 'none', { stroke: 'line', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.6 });
  // A faint shade where a sign can hang, so that an empty street does not look like bare wire.
  const shade = (K, q) => K.rect(q.x + 3, q.y + 3, q.w - 6, q.h - 5, 'well', 6, { opacity: 0.75 });
  const cottage = (K, w, col, lit) => K.el('g', { transform: `scale(${w / 44})` }, K.rect(-15, -10, 30, 22, 'paper', 2), K.path('M5-10H13a2 2 0 0 1 2 2V10a2 2 0 0 1-2 2H5Z', 'paper-d'), K.path('M-20-9 0-24 20-9Z', col), K.path('M0-24 20-9H7Z', `${col}-d`), K.rect(-11, -5, 9, 9, lit ? 'butter' : 'soft', 1.5), K.rect(3, -4, 8, 16, `${col}-d`, 1.5));

  const views = [
    // Swap the signs
    (K, stage, l, act) => {
      const n = l.signs.length, m = l.letters.length, pitch = Math.min(108, 342 / n), cx = (i) => 180 + (i - (n - 1) / 2) * pitch, bw = pitch - 8, ew = Math.min(78, bw - 5), eh = ew < 58 ? 38 : Math.min(40, ew * 0.7), gap = Math.min(eh + 4, 250 / m), foot = 428;
      const back = K.g(), bags = K.g(), mail = K.g(); stage.append(back, bags, mail); mail.style.pointerEvents = 'none'; let pick = -1;
      back.append(K.rect(10, 50, 340, 10, 'lilac-d', 5), ...range(12).map((i) => K.circle(24 + i * 28.4, 63, 6, 'line')), K.path('M318 26h20m-8-8 8 8-8 8', 'none', { stroke: 'line', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      const cols = l.signs.map((sign, b) => {
        const col = HUES[b], w = bw / 2, g = K.g(0, 0, K.rect(-w - 2, 76, bw + 4, 362, 'transparent'), K.path(`M${-w + 3} 172H${w - 3}Q${w} 260 ${w} 420Q${w} 438 ${w - 16} 438H${-w + 16}Q${-w} 438 ${-w} 420Q${-w} 260 ${-w + 3} 172Z`, col), K.path(`M${w - 11} 172H${w - 3}Q${w} 260 ${w} 420Q${w} 438 ${w - 16} 438H${w - 22}Q${w - 8} 300 ${w - 11} 172Z`, `${col}-d`), K.rect(-w, 164, bw, 13, `${col}-d`, 6));
        g.sign = K.tile({ y: 119, w: bw, h: 78, r: 10, fill: 'paper' }); const label = sign ? `${sign}${'·'.repeat(4 - sign.length)}` : 'the rest'; g.sign.append(K.text(0, -19, label, { size: sign ? Math.min(26, bw * 0.36) : 16, weight: 700, fill: 'on', w: sign ? 0 : bw - 6, lines: 2 }), K.art(PICS[b], 0, 18, 36)); g.append(g.sign);
        bags.append(K.tap(g, () => { const i = g.place; if (pick < 0) { pick = i; g.sign.set({ mark: 'pick', fill: 'butter' }); K.sfx('tap'); } else if (pick === i) { pick = -1; g.sign.set({ mark: undefined, fill: 'paper' }); } else { const a = { a: Math.min(pick, i), b: Math.max(pick, i) }; act(a); } }, `Bag for ${sign || 'the rest'}`)); return g;
      });
      const nodes = l.letters.map(() => { const g = K.g(); mail.append(g); return g; });
      const rest = (order) => { const at = drops(l, order), count = {}; return at.map((p) => { const j = count[p] = (count[p] ?? -1) + 1; return [cx(p), foot - eh / 2 - j * gap, p]; }); };
      const dress = (order, spots) => l.letters.forEach((x, i) => { K.clear(nodes[i]); nodes[i].append(envelope(K, ew, eh, HUES[x.bag], PICS[x.bag], x.num, spots && order[spots[i][2]] !== x.bag)); });
      const still = (s) => { pick = -1; s.order.forEach((b, i) => { cols[b].place = i; cols[b].at(cx(i), 0); cols[b].sign.set({ mark: undefined, fill: 'paper' }); }); const spots = rest(s.order); dress(s.order, spots); nodes.forEach((g, i) => { g.at(spots[i][0], spots[i][1]); g.style.opacity = 1; }); };
      return {
        async draw(s, prev) {
          if (!prev) return still(s);
          K.sfx('whoosh'); pick = -1; dress(s.order, null); nodes.forEach((g, i) => g.move(30, 30, 200 + i * 5)); s.order.forEach((b, i) => { cols[b].place = i; cols[b].sign.set({ mark: undefined, fill: 'paper' }); if (cols[b].x0 !== cx(i)) cols[b].move(cx(i), 0, 220); }); await K.wait(230);
          const spots = rest(s.order); await Promise.all(nodes.map(async (g, i) => { await K.wait(i * 25); await g.move(spots[i][0], 30, 80 + spots[i][0] * 0.35); await g.move(spots[i][0], spots[i][1], 140); }));
          still(s); const wrong = nodes.filter((_, i) => s.order[spots[i][2]] !== l.letters[i].bag); if (wrong.length) { K.sfx('no'); wrong.forEach((g) => g.shake(240)); } else { K.sfx('good'); await each(mail, 'pop', 260); }
          return undefined;
        },
        where: (s, a) => [{ tap: [cx(a.a), 119] }, { tap: [cx(a.b), 119] }],
      };
    },

    // Fewest signs
    (K, stage, l, act) => {
      const box = street(l.n), two = l.n === 16, back = K.g(), fall = K.g(), signs = K.g(), homes = K.g(), taps = K.g(), pens = K.g(), sky = K.g(); stage.append(back, fall, homes, signs, taps, pens, sky); let pen = 0;
      const slot = (i) => { const b = box(i); return b.size === 1 ? { x: b.x + 2, y: b.y + 1, w: b.w - 4, h: two ? 22 : 50 } : { x: b.x + 2, y: b.y + 1, w: b.w - 4, h: b.h - 4 }; };
      // With two rows, a post joins the longest sign to both of them.
      const post = (col, w) => K.path(`M16 24V${box(3).y + 5}M16 ${box(2).y + 5}H${box(2).x + 4}M16 ${box(3).y + 5}H${box(3).x + 4}`, 'none', { stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }); if (two) back.append(post('line', 3));
      range(2 * l.n).slice(1).forEach((i) => { const b = box(i), q = slot(i); back.append(shade(K, q), rail(K, q)); const t = K.g(b.x + b.w / 2, b.y + b.h / 2, K.rect(-b.w / 2, -b.h / 2, b.w, b.h, 'transparent')); taps.append(K.tap(t, () => act({ at: i, van: pen }), b.size === 1 ? `House ${i - l.n + 1}` : `Block of ${b.size}, from house ${spanOf(l, i)[0] + 1}`)); });
      const penX = (v) => 180 + (v - (l.vans - 1) / 2) * 112, tiles = range(l.vans).map((v) => { const t = K.tile({ x: penX(v), y: 424, w: 102, h: 50, r: 14 }); t.append(K.g(0, -1, van(K, HUES[v], PICS[v], 58))); pens.append(K.tap(t, () => { pen = v; K.sfx('tap'); mark(); }, `Van ${v + 1}`)); return t; });
      const mark = () => tiles.forEach((t, v) => t.set({ mark: v === pen ? 'pick' : undefined, fill: v === pen ? 'lilac' : 'paper' }));
      const paintAll = (s) => {
        K.clear(fall); K.clear(signs); K.clear(homes);
        l.want.forEach((v, h) => { // the colour runs down from the nearest sign above
          const leaf = l.n + h, b = box(leaf); let from = -1; const line = []; for (let k = leaf; k; k >>= 1) line.unshift(k);
          line.forEach((k) => { const q = box(k); if (s.hung[k] >= 0) from = s.hung[k]; if (from >= 0 && q.size < 16) fall.append(K.rect(b.x, q.y, b.w, q.h, HUES[from], 0, { 'fill-opacity': 0.34 })); });
          const ok = from === v, y = b.y + (two ? 47 : 104), g = K.g(b.x + b.w / 2, y, cottage(K, two ? 37 : 42, HUES[v], ok)); g.append(K.circle(two ? 0 : 0, two ? -11 : -13, two ? 8 : 9, 'paper'), K.art(PICS[v], 0, two ? -11 : -13, two ? 13 : 15)); if (from >= 0 && !ok) g.append(cross(K, 13, 5)); homes.append(g);
        });
        if (two && s.hung[1] >= 0) signs.append(post(`${HUES[s.hung[1]]}-d`, 5));
        s.hung.forEach((v, i) => { if (v < 0) return; const q = slot(i); signs.append(K.g(q.x + q.w / 2, q.y + q.h / 2, awning(K, q.w - 2, q.h - 4, HUES[v], PICS[v]))); }); mark();
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paintAll(s);
          const q = slot(a.at), n = K.g(penX(a.van), 424, awning(K, q.w - 2, q.h - 4, HUES[a.van], PICS[a.van])); pen = a.van; sky.append(n); K.sfx('place'); await n.move(q.x + q.w / 2, q.y + q.h / 2, 260); n.remove(); paintAll(s);
          const fine = l.want.every((v, i) => above(s.hung, l.n + i) === v); fall.style.opacity = 0.2; await fall.fade(1, 160); if (fine) { K.sfx('good'); await each(homes, 'pop', 300); }
          return undefined;
        },
        where: (s, a) => { const b = box(a.at); return [{ tap: [penX(a.van), 424] }, { tap: [b.x + b.w / 2, b.y + b.h / 2] }]; },
      };
    },

    // Shared beginnings
    (K, stage, l, act) => {
      const n = l.names.length, perRow = 3, rows = Math.ceil(n / perRow), th = rows > 2 ? 40 : 46, ty = (i) => 442 - th / 2 - (rows - 1 - Math.floor(i / perRow)) * (th + 6), inRow = (i) => (Math.floor(i / perRow) === rows - 1 && n % perRow ? n % perRow : perRow), tx = (i) => 180 + ((i % perRow) - (inRow(i) - 1) / 2) * 114, tray = ty(0) - th / 2 - 24, deep = Math.max(...l.names.map((w) => w.length)), dy = Math.min(54, (tray - 78) / (deep - 0.3)), r = Math.min(21, dy * 0.42);
      const back = K.g(), lines = K.g(), balls = K.g(), spare = K.g(), tags = K.g(); stage.append(back, lines, balls, spare, tags);
      back.append(K.rect(10, 12, 340, 14, 'peach', 7), K.rect(10, 20, 340, 6, 'peach-d', 3), K.rect(10, tray - 15, 340, 30, 'well', 15)); const pegs = new Map(), sx = (j) => 28 + j * Math.min(23, 304 / Math.max(1, l.beads - 1));
      const tiles = l.names.map((w, i) => { const t = K.tile({ x: tx(i), y: ty(i), w: 106, h: th, label: w, size: 19 }); tags.append(K.tap(t, () => act({ name: i }), w)); return t; });
      const places = (hung) => { // every bead sits above the middle of the names below it
        const names = hung.map((k) => l.names[k]), have = [...beads(names)].sort(), kids = (p) => have.filter((x) => x.length === p.length + 1 && x.startsWith(p)), at = new Map(); let leaf = 0; const go = (p) => { const k = kids(p); const x = k.length ? sum(k.map(go)) / k.length : leaf++; if (p) at.set(p, x); return x; }; go('');
        const gap = Math.min(62, 322 / leaf); for (const [p, x] of at) at.set(p, [180 + (x - (leaf - 1) / 2) * gap, 40 + r + (p.length - 1) * dy]); return at;
      };
      const ball = (p, end) => K.el('g', {}, K.circle(1.5, 2, r, end ? 'butter-d' : 'paper-d'), K.circle(0, 0, r, end ? 'butter' : 'paper', end ? { stroke: 'ink', 'stroke-width': 2.4 } : {}), K.text(0, 0, p[p.length - 1], { size: Math.max(15, r * 1.1), weight: 700, fill: 'on' }));
      const string = (at) => { K.clear(lines); for (const [p, [x, y]] of at) { const up = p.length > 1 ? at.get(p.slice(0, -1)) : [x, 20]; lines.append(K.line(up[0], up[1], x, y, 'line', 3.5)); } };
      const rest = (s) => {
        const have = beads(s.hung.map((k) => l.names[k])); K.clear(spare); range(l.beads - have.size).forEach((j) => spare.append(K.circle(sx(j) + 1, tray + 1.5, 9, 'paper-d'), K.circle(sx(j), tray, 9, 'paper')));
        tiles.forEach((t, i) => { const up = s.hung.includes(i); t.set({ fill: up ? 'butter' : 'paper', dim: !up && have.size + extra(have, l.names[i]) > l.beads }); });
      };
      const still = (s) => { const at = places(s.hung), ends = s.hung.map((k) => l.names[k]); K.clear(balls); pegs.clear(); for (const [p, [x, y]] of at) { const g = K.g(x, y, ball(p, ends.includes(p))); pegs.set(p, g); balls.append(g); } string(at); rest(s); };
      return {
        async draw(s, prev, a) {
          if (!prev) return still(s);
          const w = l.names[a.name], at = places(s.hung), fresh = [...at.keys()].filter((p) => !pegs.has(p)); K.clear(lines); K.sfx(fresh.length ? 'place' : 'soft');
          const left = l.beads - beads(prev.hung.map((k) => l.names[k])).size; spare.replaceChildren(...[...spare.children].slice(0, 2 * (left - fresh.length)));
          fresh.forEach((p, j) => { const g = K.g(sx(left - 1 - j), tray, ball(p, false)); pegs.set(p, g); balls.append(g); });
          await Promise.all([...at].map(([p, [x, y]]) => pegs.get(p).move(x, y, 340))); still(s);
          await Promise.all(range(w.length).map(async (i) => { await K.wait(i * 45); await pegs.get(w.slice(0, i + 1)).pop(180); }));
          if (share.status(l, s).over) K.sfx('good');
          return undefined;
        },
        where: (s, a) => [{ tap: [tx(a.name), ty(a.name)] }],
      };
    },

    // Who still remembers
    (K, stage, l, act) => {
      const n = l.letters.length, TOWN = ['rose', 'sky'], towns = Math.max(...l.streets) + 1, k = l.streets.length, sx = (i) => 180 + (i - (k - 1) / 2) * Math.min(96, 344 / k), tx = (t) => { const own = range(k).filter((i) => l.streets[i] === t); return sum(own.map(sx)) / own.length; }, lx = (i) => 180 + (i - (n - 1) / 2) * Math.min(78, 342 / n), lw = Math.min(70, 342 / n - 6);
      const back = K.g(), wires = K.g(), desks = K.g(), lamps = K.g(), mail = K.g(), sky = K.g(); stage.append(back, wires, desks, lamps, mail, sky); const HEAD = [180, 52], TY = 156, SY = 262;
      const desk = (x, y, who, col, pic, size = 46) => K.g(x, y, K.person(who, 0, -14, size), K.rect(-28, 6, 56, 24, col, 5), K.rect(-28, 24, 56, 6, `${col}-d`, 2), pic ? K.circle(0, 17, 12, 'paper') : null, pic ? K.art(pic, 0, 17, 18) : null);
      desks.append(desk(...HEAD, 3, 'lilac', null, 50), K.text(HEAD[0], HEAD[1] + 18, 'Head', { size: 15, weight: 700, fill: 'on' })); range(towns).forEach((t) => desks.append(desk(tx(t), TY, 7 + t * 4, TOWN[t], ['house', 'shop'][t]))); l.streets.forEach((t, i) => desks.append(desk(sx(i), SY, 11 + i * 3, TOWN[t], PICS[i])));
      const candle = (x, y, m, full) => { const h = m * Math.min(6, 44 / full), g = K.g(x, y); if (m > 0) g.append(K.rect(-6, 28 - h, 12, h, 'butter', 3), K.rect(2, 28 - h, 4, h, 'butter-d', 2), K.path(`M0 ${14 - h}q7 8 0 12q-7-4 0-12Z`, 'peach-d'), K.circle(0, 36, 10, 'paper'), K.text(0, 36, m, { size: 15, weight: 700, fill: 'on' })); else { const f = full * Math.min(6, 44 / full); g.append(K.rect(-6, 28 - f, 12, f, 'none', 3, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '3 4' }), K.text(0, 36, full, { size: 15, weight: 500, fill: 'soft' })); } return g; };
      const glow = (c) => {
        K.clear(wires); K.clear(lamps); const wire = (x1, y1, x2, y2, on) => wires.append(K.line(x1, y1, x2, y2, on ? 'butter-d' : 'line', on ? 6 : 4, on ? {} : { 'stroke-dasharray': '3 9' }));
        range(towns).forEach((t) => { const m = Math.max(0, c.towns[t] - c.t); wire(HEAD[0], HEAD[1] + 30, tx(t), TY - 36, m > 0); lamps.append(candle(tx(t) + 42, TY - 6, m, l.town)); });
        l.streets.forEach((t, i) => { const m = Math.max(0, c.streets[i] - c.t); wire(tx(t), TY + 30, sx(i), SY - 36, m > 0); lamps.append(candle(sx(i) + (k > 4 ? 0 : 38), k > 4 ? SY + 26 : SY - 6, m, l.street)); });
      };
      const tiles = l.letters.map((x, i) => { const col = TOWN[l.streets[x.street]], t = K.tile({ x: lx(i), y: 396, w: lw, h: 84, fill: col, r: 10 }); t.append(K.circle(0, -14, 20, 'paper'), K.art(PICS[x.street], 0, -14, 30), K.text(0, 24, `No ${x.door}`, { size: 17, weight: 700, fill: 'on' })); mail.append(K.tap(t, () => act({ letter: i }), `Letter ${i + 1}, number ${x.door}`)); return t; });
      const still = (s) => { glow(s); tiles.forEach((t, i) => { const here = s.left.includes(i); t.style.opacity = here ? 1 : 0.15; t.style.pointerEvents = here ? 'auto' : 'none'; }); };
      return {
        async draw(s, prev, a) {
          if (!prev) return still(s);
          const { stops } = ask(l, prev, a.letter), x = l.letters[a.letter], t = l.streets[x.street], spot = { head: HEAD, town: [tx(t), TY], street: [sx(x.street), SY] }, p = K.g(lx(a.letter), 380, envelope(K, 50, 34, TOWN[t], PICS[x.street], x.door)); sky.append(p); tiles[a.letter].style.opacity = 0.15;
          for (const q of stops) { const [px, py] = spot[q.desk]; await p.move(px, py - 4, 165); K.sfx('tap'); K.float(sky, Math.max(50, px - 58), py - 10, '1 min', 'ink'); glow({ ...s, ...q }); await K.wait(30); }
          await p.fade(0, 90); p.remove(); still(s); if (!s.left.length) K.sfx('good');
          return undefined;
        },
        where: (s, a) => [{ tap: [lx(a.letter), 396] }],
      };
    },

    // Blocks for the clubs
    (K, stage, l, act) => {
      const box = street(l.n, l.n === 8), two = l.n === 16, k = l.clubs.length, back = K.g(), fall = K.g(), folk = K.g(), signs = K.g(), taps = K.g(), cards = K.g(), sky = K.g(); stage.append(back, fall, folk, signs, taps, cards, sky); let pen = 0, now = null; const CLUB = ['dog', 'camera', 'shoe', 'cake'];
      const ids = range(2 * l.n).filter((i) => i > 0 && sizeOf(l, i) <= 8), open = (i) => { const [a, b] = spanOf(l, i); return !l.taken.some((p) => p >= a && p <= b); }, slot = (i) => { const b = box(i); return b.size === 1 ? { x: b.x + 2, y: b.y + 1, w: b.w - 4, h: two ? 22 : 50 } : { x: b.x + 2, y: b.y + 1, w: b.w - 4, h: b.h - 4 }; };
      const ground = (p) => { const b = box(l.n + p); return [b.x + b.w / 2, b.y + b.h - (two ? 17 : 36)]; }, gh = two ? 32 : 66;
      range(l.n).forEach((p) => { const [x, y] = ground(p); back.append(K.rect(x - 19.5, y - gh / 2, 39, gh, 'sage', 7), K.path(`M${x - 10} ${y + gh / 2 - 7}q2-7 4 0m5 0q2-7 4 0`, 'none', { stroke: 'sage-d', 'stroke-width': 2.4, 'stroke-linecap': 'round' })); if (l.taken.includes(p)) back.append(K.g(x, y + 3, cottage(K, 34, 'lilac', false))); });
      ids.filter(open).forEach((i) => { const b = box(i), q = slot(i); back.append(shade(K, q), rail(K, q)); const t = K.g(b.x + b.w / 2, b.y + b.h / 2, K.rect(-b.w / 2, -b.h / 2, b.w, b.h, 'transparent')); taps.append(K.tap(t, () => { let up = i; while (up && now.held[up] < 0) up >>= 1; act(up ? { off: up } : { at: i, club: pen }); }, b.size === 1 ? `Plot ${i - l.n + 1}` : `Block of ${b.size}, from plot ${spanOf(l, i)[0] + 1}`)); });
      const cw = Math.min(108, 340 / k), cardX = (c) => 180 + (c - (k - 1) / 2) * cw, cy = two ? 404 : 412, tiles = l.clubs.map((need, c) => { const t = K.tile({ x: cardX(c), y: cy, w: cw - 8, h: 78, r: 12, fill: 'paper' }); t.inside = K.g(); t.append(t.inside); cards.append(K.tap(t, () => { pen = c; K.sfx('tap'); mark(now); }, `Club ${c + 1}, needs ${need} plots`)); return t; });
      const mark = (s) => tiles.forEach((t, c) => { const got = has(l, s.held, c), need = l.clubs[c], g = t.inside, w = cw - 26, step = Math.min(12, w / need); const on = c === pen && got < need; t.set({ mark: on ? 'pick' : undefined, fill: on ? 'lilac' : 'paper' }); K.clear(g); g.append(K.circle(-w / 4, -13, 17, HUES[c]), K.art(CLUB[c], -w / 4, -13, 27), K.text(w / 4 + 2, -13, need, { size: 26, weight: 700, fill: 'on' }), ...range(need).map((j) => K.circle((j - (need - 1) / 2) * step, 22, step * 0.38, j < got ? `${HUES[c]}-d` : 'none', { stroke: `${HUES[c]}-d`, 'stroke-width': 2 }))); });
      const tent = (col) => K.el('g', { transform: `scale(${two ? 0.9 : 1.15})` }, K.path('M-15 10 0-13 15 10Z', col), K.path('M0-13 15 10H5Z', `${col}-d`), K.path('M-4 10 0-1 4 10Z', 'on'), K.line(0, -13, 0, -17, 'on', 2));
      const still = (s) => {
        now = s; K.clear(fall); K.clear(folk); K.clear(signs); const left = l.clubs.slice(); if (has(l, s.held, pen) >= l.clubs[pen]) { const next = l.clubs.findIndex((x, c) => has(l, s.held, c) < x); if (next >= 0) pen = next; }
        ids.forEach((i) => { const c = s.held[i]; if (c < 0) return; const b = box(i), q = slot(i), [a, z] = spanOf(l, i), low = box(l.n + a); fall.append(K.rect(b.x + 1, b.y, b.w - 2, low.y + low.h - b.y, HUES[c], 8, { 'fill-opacity': 0.42 })); signs.append(K.g(q.x + q.w / 2, q.y + q.h / 2, awning(K, q.w - 2, q.h - 4, HUES[c], CLUB[c]))); for (let p = a; p <= z; p++) if (left[c] > 0) { left[c]--; const [x, y] = ground(p); folk.append(K.g(x, y + 2, tent(HUES[c]))); } }); mark(s);
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return still(s);
          if (a.off) { K.sfx('soft'); pen = prev.held[a.off]; still(s); await K.wait(120); return undefined; }
          const q = slot(a.at), n = K.g(cardX(a.club), cy, awning(K, q.w - 2, q.h - 4, HUES[a.club], CLUB[a.club])); pen = a.club; sky.append(n); K.sfx('place'); await n.move(q.x + q.w / 2, q.y + q.h / 2, 280); n.remove(); still(s); await each(folk, 'pop', 200);
          if (l.clubs.every((x, c) => has(l, s.held, c) >= x)) { K.sfx('good'); await each(cards, 'pop', 280); }
          return undefined;
        },
        where: (s, a) => { const b = box(a.off || a.at), tap = [b.x + b.w / 2, b.y + b.h / 2]; return a.off ? [{ tap }] : [{ tap: [cardX(a.club), cy] }, { tap }]; },
      };
    },
  ];

  ODD.job({
    id: 'postcodes',
    facets: [
      { nudge: 'Which bags could this letter fall into? The first one takes it.', aha: 'Exact signs had to hang before loose ones. The others could stay.',
        term: 'Longest prefix match', idea: 'When several rules fit an address, the one with the most matching leading digits wins, in whatever order they are listed. A list that stops at the first match only agrees if the exact rules come first.',
        formula: 'most matching leading bits wins', use: 'Routers choosing the next hop and web servers choosing a location block. Many firewalls stop at the first match instead, so there the order matters.',
        breaks: 'Traffic goes to the wrong place after a rule was added. A more exact rule took it, or a broad one sits above it. List every rule that matches that one address.' },
      { nudge: 'What if one big sign covered most, and a small one hung below it?', aha: (l) => `${l.par} signs are enough for ${l.n} houses. The sign nearest the door decides.`,
        term: 'Route aggregation', idea: 'Neighbours that share a beginning and a destination fit under one rule. An exception gets a more exact rule, which wins. One broad rule and a few exceptions replace a long list.',
        formula: '2ᵏ neighbouring blocks = 1 prefix, k bits shorter', use: 'Keeping internet routing tables small, joining the networks of several offices, and any settings with one default and a few overrides.',
        breaks: 'Some traffic disappears into a broad route whose owner does not have that address. Look for a missing exception, and only announce blocks that you hold whole.' },
      { nudge: 'Which names begin the same way?', aha: (l, s) => { const up = s.hung.map((k) => l.names[k]); return `${up.length} names with ${sum(up.map((w) => w.length))} letters on ${beads(up).size} beads. A shared beginning is hung once.`; },
        term: 'Trie (prefix tree)', idea: 'Each letter is one step from the start, and words with the same beginning share those steps. Finding a word takes as many steps as it has letters, however many words are stored.',
        formula: 'steps to find = length of the word', use: 'Autocomplete, spell checkers, IP routing tables and the URL routers in web frameworks.',
        breaks: 'It uses far more memory than the words themselves, because every letter is its own object with one child. Count children per node, and merge the single chains into a radix tree.' },
      { nudge: 'Which letters go past the same desk? A candle does not burn for long.', aha: (l) => `From the top each time: ${3 * l.letters.length} questions. A burning candle lets you start lower.`,
        term: 'DNS lookup and TTL', idea: 'No single server knows every address. The root points to the zone, and the zone points to the server that knows. Each answer may be remembered for its time to live, so the next question can start lower down.',
        formula: 'questions = levels − levels still remembered', use: 'The name lookup before a web request. CDNs, service discovery and login tokens use the same trick of an answer with an expiry time.',
        breaks: 'You moved a site and some users still reach the old server. Their resolver remembers the old answer until its TTL runs out. Lower the TTL a day before you move.' },
      { nudge: (l) => (l.step ? 'Somebody may have to take two small blocks so that everybody fits.' : 'A block may be bigger than the club, if there is room.'), aha: 'Blocks come in 1, 2, 4 and 8. Big ones waste plots, small ones need signs.',
        term: 'Subnets (CIDR blocks)', idea: 'Address blocks only come in powers of two, and each starts on a multiple of its own size. One big block needs one route but wastes addresses. Several small ones fit closely but need more routes.',
        formula: 'an IPv4 /p block holds 2³²⁻ᵖ addresses', use: 'Planning cloud networks and subnets, address ranges for containers, and allow lists in firewalls.',
        breaks: 'New machines cannot start though the network looks half empty. Their own subnet has run out of addresses. Compare addresses in use with the block size, and leave room to grow before you carve up the rest.' },
    ],
    goal: (l) => ['Swap bags until every letter drops into the bag with its picture.', 'Give every house the van it wants. Hang as few signs as you can.', 'Hang up as many names as you can with these beads.',
      'Find every address. Ask as little as you can while the candles burn.', 'Give each club enough plots. Use as few signs as you can.'][l.facet],
    make: (rng, f, step) => ({ facet: f, step, ...PARTS[f].make(rng, step) }),
    init: (l) => PARTS[l.facet].init(l),
    act: (l, s, a) => PARTS[l.facet].act(l, s, a),
    status: (l, s) => PARTS[l.facet].status(l, s),
    solve(l, s = this.init(l)) { return PARTS[l.facet].solve(l, s); },
    naive: (l) => PARTS[l.facet].naive(l),
    view: (K, stage, l, act) => views[l.facet](K, stage, l, act),
  });
}
})();
(() => {
// Odd Dot: trays of dots get turned over on the way. The rule the sender kept points at the damage.
{
  const { ODD } = globalThis;
  const range = (n) => Array.from({ length: n }, (_, i) => i);
  const odd = (dots, line) => line.reduce((n, i) => n + dots[i], 0) % 2 === 1;
  const gap = (a, b) => a.reduce((n, x, i) => n + (x === b[i] ? 0 : 1), 0); // dots in which two cards differ
  // Seven spots in three circles: one in all three, three in a pair, three in a single one. Spot 7 is the tray's own dot.
  const CIRCLES = [[0, 1, 2, 4], [0, 1, 3, 5], [0, 2, 3, 6]];
  const big = (w) => w[0].toUpperCase() + w.slice(1), THINGS = ['bread', 'cup', 'key', 'umbrella', 'sock', 'cake', 'flower', 'bell'];

  // Every group of dots that has to be even on this tray.
  const lines = (T) => {
    const row = (r) => range(T.c).map((c) => r * T.c + c), col = (c, from = 0, to = T.r) => range(to - from).map((k) => (from + k) * T.c + c);
    if (T.kind === 'rows' || T.kind === 'pack') return range(T.r).map(row);
    if (T.kind === 'cross') { const cut = T.corner ? 0 : 1; return [...range(T.r - cut).map(row), ...range(T.c - cut).map((c) => col(c))]; }
    if (T.kind === 'rings' || T.kind === 'fill') return T.whole ? [...CIRCLES, range(8)] : CIRCLES;
    if (T.kind === 'lost') return T.spans.flatMap(([a, b]) => range(T.c).map((c) => col(c, a, b)));
    return [];
  };
  const off = (T, dots, line) => odd(dots, line) === !T.odd; // does this line break the tray's rule? Some trays are packed odd on purpose
  const spoiled = (T) => [...new Set(T.flips.map((i) => Math.floor(i / T.c)))]; // rows that were hit on the way
  const good = (T) => T.dots.map((d, i) => (T.flips.includes(i) ? 1 - d : d)); // the tray as it was sent
  const free = (T) => (T.kind === 'pack' ? range(T.r).map((r) => r * T.c + T.c - 1) : T.kind === 'fill' ? [4, 5, 6] : T.kind === 'lost' ? T.lost.flatMap((r) => range(T.c).map((c) => r * T.c + c)) : []);
  const card = (T, i) => T.dots.slice(i * T.c, i * T.c + T.c);
  // The two chosen cards that are closest to each other.
  const closest = (T, picks) => { let best = null; picks.forEach((a, i) => picks.slice(i + 1).forEach((b) => { const d = gap(card(T, a), card(T, b)); if (!best || d < best.d) best = { a, b, d }; })); return best; };
  const sets = (n, k, from = 0) => (k === 0 ? [[]] : range(n).filter((i) => i >= from).flatMap((i) => sets(n, k - 1, i + 1).map((x) => [i, ...x])));
  const enough = (T) => T.drops * 2 + 1;

  // ---- making trays -----------------------------------------------------------------------------
  const even = (rng, T) => { // random dots, then the last one of each line sorts the line out
    const d = range(T.r * T.c).map(() => (rng.chance(0.5) ? 1 : 0)), at = (r, c) => r * T.c + c;
    for (let r = 0; r < T.r; r++) { d[at(r, T.c - 1)] = 0; d[at(r, T.c - 1)] = range(T.c).reduce((n, c) => n + d[at(r, c)], 0) % 2; }
    return T.odd ? d.map((x, i) => (i % T.c === T.c - 1 ? 1 - x : x)) : d;
  };
  // With `other` the rows are packed odd, and one of the spoiled rows has lost every dot it had.
  const rows = (rng, r, c, bad, other = false) => {
    for (;;) {
      const T = { kind: 'rows', r, c, odd: other }, d = even(rng, T), hit = rng.sample(range(r), bad), dotsIn = range(c).map((x) => hit[0] * c + x).filter((i) => d[i]);
      if (other && dotsIn.length < 3) continue;
      T.flips = hit.flatMap((k, j) => (other && !j ? dotsIn : [k * c + rng.int(0, c - 1)])).sort((a, b) => a - b);
      T.dots = d.map((x, i) => (T.flips.includes(i) ? 1 - x : x)); return T;
    }
  };
  const pack = (rng, r, c, other = false) => { for (;;) { const T = { kind: 'pack', r, c, odd: other, flips: [] }; T.dots = even(rng, T); const ends = free(T).reduce((n, i) => n + T.dots[i], 0); if (ends < 2 || ends > r - 1) continue; T.dots = T.dots.map((x, i) => (free(T).includes(i) ? 0 : x)); return T; } };
  const cross = (rng, r, c, corner, where) => {
    const T = { kind: 'cross', r, c, corner }, d = range(r * c).map((i) => (i % c < c - 1 && i < (r - 1) * c && rng.chance(0.5) ? 1 : 0));
    for (let i = 0; i < r - 1; i++) d[i * c + c - 1] = range(c - 1).reduce((n, k) => n + d[i * c + k], 0) % 2;
    for (let k = 0; k < c - (corner ? 0 : 1); k++) d[(r - 1) * c + k] = range(r - 1).reduce((n, i) => n + d[i * c + k], 0) % 2;
    T.flips = [where === 'end' ? rng.int(0, r - 2) * c + c - 1 : where === 'foot' ? (r - 1) * c + rng.int(0, c - 2) : rng.int(0, r - 2) * c + rng.int(0, c - 2)];
    T.dots = d.map((x, i) => (T.flips.includes(i) ? 1 - x : x)); return T;
  };
  const rings = (rng, whole, flips) => {
    const d = range(whole ? 8 : 7).map(() => (rng.chance(0.55) ? 1 : 0));
    CIRCLES.forEach((g, i) => { d[4 + i] = 0; d[4 + i] = odd(d, g) ? 1 : 0; });
    if (whole) { d[7] = 0; d[7] = odd(d, range(8)) ? 1 : 0; }
    return { kind: 'rings', whole, flips, dots: d.map((x, i) => (flips.includes(i) ? 1 - x : x)) };
  };
  const cards = (rng, n, c, pick, drops) => {
    for (let round = 0; ; round++) {
      const T = { kind: 'cards', r: n, c, pick, drops, flips: [], things: rng.sample(THINGS, n) }, seen = new Set();
      while (seen.size < n) { const bits = range(c).map(() => (rng.chance(0.5) ? 1 : 0)), on = bits.reduce((a, b) => a + b, 0); if (on > 0 && on < c) seen.add(bits.join('')); }
      T.dots = [...seen].join('').split('').map(Number);
      const fits = sets(n, pick).filter((s) => closest(T, s).d >= enough(T));
      if (fits.length !== 1 && !(round > 3000 && fits.length === 2)) continue;
      T.best = fits[0]; return T;
    }
  };
  const lost = (rng, r, c, spans, gone) => {
    for (;;) {
      const d = range(r * c).map(() => (rng.chance(0.5) ? 1 : 0)), T = { kind: 'lost', r, c, spans, lost: gone, checks: [], flips: [] };
      const cross = spans.length > 1 && spans[0][1] > spans[1][0];
      spans.forEach(([a, b], k) => { const check = !cross ? b - 1 : k ? a + 1 : b - 2; T.checks.push(check); for (let x = 0; x < c; x++) { d[check * c + x] = 0; d[check * c + x] = odd(d, range(b - a).map((i) => (a + i) * c + x)) ? 1 : 0; } });
      const kept = gone.map((g) => d.slice(g * c, g * c + c)), on = kept.map((g) => g.reduce((a, b) => a + b, 0));
      if (on.some((n) => n < 1 || n > c - 1) || (c > 4 && on.some((n) => n < 2))) continue;
      T.truth = d; T.dots = d.map((x, i) => (gone.includes(Math.floor(i / c)) ? 0 : x)); return T;
    }
  };

  ODD.job({
    id: 'dots', undo: false,
    facets: [
      { nudge: (l, s) => (l.step === 3 ? 'Pair the dots off. This time every row should have one left over.' : l.trays[s.t].kind === 'pack' ? 'Pair the dots off. If one is left over, give it a partner.' : 'Pair the dots off in each row. Is one left over?'),
        aha: (l) => { const T = l.trays.at(-1), n = spoiled(T).length; return l.step === 3 ? 'No dots is never an odd number, so even the row that lost everything gave itself away.' : `${n === 1 ? 'One row was uneven and gave itself' : `${n} rows were uneven and gave themselves`} away. The other ${T.r - n} could stay.`; },
        term: 'Parity bit', idea: 'Add one extra bit so that the number of ones is always even. If a single bit flips on the way, the count turns odd and the damage shows. Some links keep it odd instead, so a dead line of zeros shows too.',
        formula: 'check = b₁ ⊕ b₂ ⊕ … ⊕ bₙ', use: 'Serial links and some memory chips carry a parity bit. The receiver notices the damage and asks for that piece again.',
        breaks: 'Two flips in the same group cancel out and pass as fine. If damaged values still get through, use a stronger check such as a CRC.' },
      { nudge: 'One row is uneven. Which column is uneven too?', aha: (l) => (l.step === 3 ? 'Row and column cross at the wrong dot. Only one line uneven means its end dot.' : 'The uneven row and the uneven column cross at exactly one dot.'),
        term: 'Two-dimensional parity', idea: 'Keep a parity bit for every row and every column. One flipped bit breaks exactly one row and one column, and the place where they cross is the bit to repair.',
        formula: 'n × n bits need about 2n checks', use: 'Old magnetic tapes checked along and across the tape. DVDs still use a row-and-column code, with stronger checks than parity.',
        breaks: 'Four flips on the corners of a rectangle leave every line even, so nothing shows. Damage in long bursts should be spread out first, which is called interleaving.' },
      { nudge: (l, s) => (l.trays[s.t].kind === 'fill' ? 'Each outer dot belongs to one circle only.' : 'Which circles are uneven? Find the spot in those and no others.'),
        aha: (l) => (l.step === 3 ? 'Uneven circles in an even tray mean two flips. Mending one would have been a guess.' : 'Seven dots, and each sits in its own mix of circles. The uneven circles name it.'),
        term: 'Hamming code', idea: 'Each check bit covers a different mix of positions. The pattern of failed checks spells out where the flipped bit is, and no failed check means no flip.',
        formula: '2ʳ ≥ m + r + 1', use: 'ECC memory in servers uses an extended version: it repairs one flipped bit in every 64 and reports two.',
        breaks: 'Two flips look like a different single flip, so the repair damages a third bit. One extra parity bit over everything tells the two cases apart.' },
      { nudge: (l) => `Compare cards column by column. Count the places where they differ, not the dots.`,
        aha: (l) => `Your cards differ in ${enough(l.trays[0])} places or more, so a wet card still looks most like itself.`,
        term: 'Hamming distance', idea: 'The distance between two code words is the number of positions where they differ. The smallest distance in the whole set decides how many flips you can notice and how many you can repair.',
        formula: 'notice d − 1, repair ⌊(d − 1) / 2⌋', use: 'QR codes, barcodes and bank account numbers leave gaps between valid values, so a slip lands on something invalid.',
        breaks: 'If two valid values are one slip apart, a typing mistake silently becomes someone else’s record. Add a check digit or space the values out.' },
      { nudge: (l) => (l.step === 3 ? 'One string is missing two rows. Start with the other string.' : l.step === 2 ? 'Rows on one string belong together. Leave the other string out.' : 'Go down one column. Is the number of dots even without the lost row?'),
        aha: (l) => (l.step === 3 ? 'One string gave back the shared row, and that row unlocked the other string.' : l.step === 2 ? 'Each string had lost one row, and its other rows gave it back.' : `The other ${l.trays.at(-1).r - 1} rows pinned down every dot of the lost one.`),
        term: 'XOR parity (RAID 5)', idea: 'Store one extra block that is the XOR of all the others. When any single block is lost, XOR the survivors with the check block and the lost one comes back.',
        formula: 'lost = check ⊕ all the others', use: 'A RAID 5 disk array survives one dead disk for the price of one extra disk, however many disks it has.',
        breaks: 'A second failure during the rebuild loses everything, and rebuilding large disks takes many hours. Use two checks (RAID 6) for those, and keep real backups.' },
    ],
    goal: (l) => [
      l.step === 3 ? 'Top up every row to odd this time. Then send back spoiled rows.' : l.step === 2 ? 'Top up every row to even. Then send back the spoiled rows.' : `Each row needs an even number of dots. Send back ${l.step ? 'both spoiled ones' : 'the spoiled one'}.`,
      'Rows and columns should all be even. Flip back the wrong dot.',
      l.step === 3 ? 'Every circle and the whole tray should be even. One or two dots flipped.' : l.step === 2 ? 'Make every circle even with the outer dots. Then mend two trays.' : 'Each circle should hold an even number. Flip back the wrong dot.',
      `Rain flips ${l.trays[0].drops === 1 ? 'one dot' : 'two dots'} on a card. Pick ${l.trays[0].pick} you can never mix up.`,
      l.step > 1 ? 'Rows on the same string make even columns. Rebuild both lost rows.' : 'Every column should be even. Rebuild the lost row.',
    ][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { trays: [
          () => [[rows(rng, 4, 4, 1)], [rows(rng, 6, 5, 2)], [pack(rng, 5, 5), rows(rng, 6, 6, 2)], [pack(rng, 5, 6, true), rows(rng, 7, 7, 3, true)]],
          () => [[cross(rng, 4, 4, true)], [cross(rng, 5, 5, true), cross(rng, 5, 5, true)], [cross(rng, 5, 6, true), cross(rng, 6, 6, true), cross(rng, 6, 6, true, 'foot')], rng.shuffle([cross(rng, 6, 6, false), cross(rng, 6, 6, false, 'end'), cross(rng, 6, 6, false, 'foot')])],
          () => { const one = rng.shuffle([0, 1, 2, 3]), two = rng.shuffle([4, 5, 6]), pair = rng.sample(range(7), 2);
            return [[rings(rng, false, [one[0]]), rings(rng, false, [two[0]])], [rings(rng, false, [one[0]]), rings(rng, false, [two[0]]), rings(rng, false, [one[1]])],
              [{ ...rings(rng, false, []), kind: 'fill' }, rings(rng, false, [one[0]]), rings(rng, false, [one[1]])], rng.shuffle([rings(rng, true, [one[0]]), rings(rng, true, pair), rings(rng, true, [7])])]; },
          () => [[cards(rng, 4, 4, 2, 1)], [cards(rng, 5, 5, 3, 1)], [cards(rng, 6, 6, 4, 1)], [cards(rng, 6, 8, 3, 2)]].slice(step, step + 1).concat([[], [], []]),
          () => [[lost(rng, 3, 4, [[0, 3]], [1])], [lost(rng, 5, 5, [[0, 5]], [rng.int(0, 3)])], [lost(rng, 7, 5, [[0, 3], [3, 7]], [rng.int(0, 1), rng.int(3, 6)])], [lost(rng, 7, 5, [[0, 4], [3, 7]], [rng.pick([0, 1]), 3])]],
        ][f]()[f === 3 ? 0 : step] };
        for (const T of l.trays) if (T.kind === 'fill') T.dots = T.dots.map((x, i) => (i > 3 ? 0 : x));
        if (l.trays.some((T) => T.kind === 'fill' && CIRCLES.every((g) => !odd(T.dots, g)))) continue;
        l.par = l.trays.reduce((n, T) => n + (T.kind === 'rows' ? spoiled(T).length : 1), 0);
        l.facet = f; l.step = step;
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.tips === 3) continue; }
        return l;
      }
    },
    init: (l) => ({ t: 0, dots: l.trays[0].dots.slice(), miss: 0, tried: [], picks: [], mixed: null, asks: 0, done: false }),

    // An action is a row, a dot or a card by number, or 'go' for the big button.
    act(l, s, a) {
      const T = l.trays[s.t], num = typeof a === 'number' && Number.isInteger(a) && a >= 0;
      if (s.done || (!num && a !== 'go')) return s;
      const onward = (t) => (s.t === l.trays.length - 1 ? { ...t, done: true } : { ...t, t: s.t + 1, dots: l.trays[s.t + 1].dots.slice(), tried: [], picks: [], mixed: null });
      const flip = (...is) => s.dots.map((d, j) => (is.includes(j) ? 1 - d : d)), wrong = { ...s, miss: s.miss + 1 };
      if (T.kind === 'rows') {
        if (!num || a >= T.r || s.tried.includes(a)) return s;
        const hit = T.flips.filter((i) => Math.floor(i / T.c) === a), t = { ...s, asks: s.asks + 1, tried: [...s.tried, a] };
        if (!hit.length) return { ...t, miss: s.miss + 1 };
        t.dots = flip(...hit);
        return lines(T).some((g) => off(T, t.dots, g)) ? t : onward(t);
      }
      if (T.kind === 'cross' || T.kind === 'rings') {
        if (a === 'go') return !T.whole || s.tried.includes('go') ? s : T.flips.length === 2 ? onward({ ...s }) : { ...wrong, tried: [...s.tried, 'go'] };
        if (a >= T.dots.length || s.tried.includes(a) || (T.kind === 'cross' && !T.corner && a === T.dots.length - 1)) return s;
        return T.flips.length === 1 && T.flips[0] === a ? onward({ ...s, dots: flip(a) }) : { ...wrong, tried: [...s.tried, a] };
      }
      if (T.kind === 'cards') {
        if (num) { if (a >= T.r || (s.picks.length === T.pick && !s.picks.includes(a))) return s; return { ...s, mixed: null, picks: s.picks.includes(a) ? s.picks.filter((x) => x !== a) : [...s.picks, a] }; }
        if (s.picks.length !== T.pick || s.mixed) return s;
        const near = closest(T, s.picks.slice().sort((x, y) => x - y));
        if (near.d >= enough(T)) return onward({ ...s });
        const spots = range(T.c).filter((i) => card(T, near.a)[i] !== card(T, near.b)[i]).slice(0, T.drops);
        return { ...wrong, mixed: { a: near.a, b: near.b, spots } };
      }
      if (num) return free(T).includes(a) ? { ...s, dots: flip(a) } : s;
      return lines(T).some((g) => off(T, s.dots, g)) ? { ...wrong, tried: ['all'] } : onward({ ...s });
    },
    status(l, s) {
      const n = l.trays.length, slips = s.miss === 0 ? 'no slips' : s.miss === 1 ? '1 slip' : `${s.miss} slips`, T = l.trays[s.t], all = spoiled(T).length, left = spoiled(T).filter((r) => !s.tried.includes(r)).length;
      return { over: s.done, won: s.done, tips: Math.max(1, 3 - s.miss),
        text: l.facet === 0 && T.kind === 'rows' ? (s.done ? `${s.asks} ${s.asks === 1 ? 'row' : 'rows'} sent back, best is ${all}` : `${left} spoiled ${left === 1 ? 'row' : 'rows'} left, ${slips}`) : s.mixed ? `${big(T.things[s.mixed.a])} or ${T.things[s.mixed.b]}? It could be either` : n > 1 ? `Tray ${s.t + 1} of ${n}, ${slips}` : slips[0].toUpperCase() + slips.slice(1), why: 'Something is still uneven.' };
    },
    solve(l, s = this.init(l)) {
      const out = [];
      l.trays.slice(s.t).forEach((T, k) => {
        const now = k ? { dots: T.dots, tried: [], picks: [] } : s;
        if (T.kind === 'rows') out.push(...spoiled(T).filter((r) => !now.tried.includes(r)));
        else if (T.kind === 'cards') out.push(...now.picks.filter((i) => !T.best.includes(i)), ...T.best.filter((i) => !now.picks.includes(i)), 'go');
        else if (T.kind === 'cross' || T.kind === 'rings') out.push(T.flips.length === 2 ? 'go' : T.flips[0]);
        else {
          const want = T.kind === 'lost' ? T.truth : T.dots.slice();
          if (T.kind !== 'lost') { free(T).forEach((i) => { want[i] = 0; }); lines(T).forEach((g, j) => { if (off(T, want, g)) want[free(T)[j]] = 1; }); }
          out.push(...free(T).filter((i) => now.dots[i] !== want[i]), 'go');
        }
      });
      return s.done ? [] : out;
    },
    // The obvious way: work from the top, or trust the first thing that looks uneven, then patch it up.
    naive(l) {
      const out = [];
      for (const T of l.trays) {
        const one = { trays: [T], facet: l.facet, step: l.step }, right = this.solve(one);
        if (T.kind === 'rows') { const last = Math.floor(T.flips.at(-1) / T.c); out.push(...range(last + 1)); }
        else if (T.kind === 'cross') { const g = lines(T).find((x) => odd(T.dots, x)); out.push(...g.slice(0, g.indexOf(T.flips[0])), T.flips[0]); }
        else if (T.kind === 'rings') { // sees one uneven circle and tries the dots in it; two flips look like one
          const bad = CIRCLES.map((g) => odd(T.dots, g)), named = range(7).find((i) => CIRCLES.every((g, k) => g.includes(i) === bad[k])), first = CIRCLES.find((g) => odd(T.dots, g));
          if (T.flips.length === 2) out.push(named, 'go'); else out.push(...(first || []).filter((i) => i !== T.flips[0]).slice(0, 2), T.flips[0]);
        } else if (T.kind === 'cards') { // picks by the number of dots, the most varied looking first
          const count = (i) => card(T, i).reduce((a, b) => a + b, 0), spread = (x) => new Set(x.map(count)).size * 20 + Math.max(...x.map(count)) - Math.min(...x.map(count));
          let held = [];
          for (const pick of sets(T.r, T.pick).sort((a, b) => spread(b) - spread(a))) { out.push(...held.filter((i) => !pick.includes(i)), ...pick.filter((i) => !held.includes(i)), 'go'); held = pick; if (closest(T, pick).d >= enough(T)) break; }
        } else if (T.kind === 'lost') { // copies the row next door
          const copy = T.lost.flatMap((r) => range(T.c).filter((c) => T.dots[(r + 1) * T.c + c]).map((c) => r * T.c + c));
          out.push(...copy, 'go', ...this.solve(one, { ...this.init(one), dots: T.dots.map((d, i) => (copy.includes(i) ? 1 : d)) }));
        } else out.push('go', ...right);
      }
      return out;
    },

    view(K, stage, l, act) {
      const many = l.trays.length > 1, head = K.g(), body = K.g(), air = K.g(); stage.append(head, body, air); air.style.pointerEvents = 'none';
      const LABEL = { pack: 'Send off', fill: 'Send off', cards: 'Let it rain', lost: 'Put it back', rings: 'Two flipped' };
      let shown = -1, dots = [], strips = [], faces = null, btn = null, P = null;

      // Where everything on a tray sits, in stage units.
      const plan = (T) => {
        const button = T.whole || !['rows', 'cross', 'rings'].includes(T.kind), top = many ? 56 : 14, foot = button ? 390 : 446, p = { button, at: [], face: [] };
        if (T.kind === 'cross') {
          const sp = Math.min(68, 284 / T.c, (foot - top - 34) / T.r), w = sp * T.c, h = sp * T.r, x = 180 - w / 2, y = (top + foot) / 2 - h / 2 + 12;
          Object.assign(p, { sp, x, y, w, h, r: sp * 0.31 }); p.at = range(T.r * T.c).map((i) => [x + sp * (i % T.c + 0.5), y + sp * (Math.floor(i / T.c) + 0.5)]);
          p.face = lines(T).map((g) => { const [a, b] = p.at[g[0]]; return g[1] - g[0] === 1 ? [x - 21, b] : [a, y - 21]; });
        } else if (T.kind === 'rings' || T.kind === 'fill') {
          const y = many ? 236 : 220, up = T.whole ? -8 : 0; p.sp = 56; p.r = 15; p.up = up;
          p.hub = [[180, y - 62 + up], [126, y + 32 + up], [234, y + 32 + up]]; p.size = 102;
          p.at = [[180, y + up], [130, y - 30 + up], [230, y - 30 + up], [180, y + 58 + up], [180, y - 124 + up], [72, y + 66 + up], [288, y + 66 + up], [310, y - 130 + up]];
          p.face = [[180 + 78, y - 134 + up], [36, y + 122 + up - 12], [324, y + 122 + up - 12], [42, y - 134 + up]];
        } else {
          const lead = T.kind === 'cards' || T.kind === 'lost' ? 48 : 40, two = T.kind === 'lost' && T.spans.length > 1, side = T.kind === 'lost' ? 28 : 0, room = foot - top - side * 2;
          const sp = Math.min(66, (two ? 230 : 274) / T.c), w = lead + sp * T.c + 16, h = Math.min(84, room / T.r), mid = (top + foot) / 2;
          const apart = two && T.spans[0][1] <= T.spans[1][0] ? 7 : 0; // two strings that share nothing stand a little apart
          Object.assign(p, { sp, w, h, r: Math.min(20, sp * 0.33, h * 0.3), x0: 180 }); p.rowY = range(T.r).map((r) => mid + (r - (T.r - 1) / 2) * h + (r < T.spans?.[1]?.[0] ? -apart : apart));
          p.at = range(T.r * T.c).map((i) => [180 - w / 2 + lead + 8 + sp * (i % T.c + 0.5), p.rowY[Math.floor(i / T.c)]]);
          p.face = T.kind === 'lost' ? lines(T).map((g, k) => [p.at[g[0]][0], k < T.c && T.spans.length > 1 ? p.rowY[0] - h / 2 - 12 : p.rowY[T.r - 1] + h / 2 + 12]) : lines(T).map((_, r) => [180 - w / 2 + 25, p.rowY[r]]);
        }
        return p;
      };
      // One dot: a dark counter, or the empty ring it sits in.
      const dot = (x, y, r, label, i, hot) => {
        const n = K.g(x, y), face = K.el('g', { class: 'face' }), size = Math.max(34, P.sp - 4); n.append(K.rect(-size / 2, -size / 2, size, size, 'transparent', 6), face);
        n.set = (on) => { K.clear(face); if (on) face.append(K.circle(0, 2.5, r, 'lilac-d'), K.circle(0, 0, r, 'on'), K.circle(-r * 0.32, -r * 0.34, r * 0.2, 'lilac')); else face.append(K.circle(0, 0, r - 1.5, 'none', { stroke: hot ? 'butter-d' : 'paper-d', 'stroke-width': 3, 'stroke-dasharray': hot ? '4 4' : undefined })); return n; };
        return label ? K.tap(n, () => act(i), label) : n;
      };
      const mood = (x, y, bad) => K.g(x, y, K.circle(0, 0, 13, bad ? 'rose' : 'sage', { stroke: 'paper', 'stroke-width': 2 }), K.circle(-4.5, -2.5, 1.7, 'on'), K.circle(4.5, -2.5, 1.7, 'on'), K.path(bad ? 'M-5 6Q0 1 5 6' : 'M-5 3Q0 8 5 3', 'none', { stroke: 'on', 'stroke-width': 2, 'stroke-linecap': 'round' }));

      function build(t) {
        const T = l.trays[t]; shown = t; P = plan(T); K.clear(body); dots = []; strips = []; faces = K.g(); btn = null;
        const mine = free(T);
        if (T.kind === 'cross') {
          const { x, y, w, h, sp } = P;
          body.append(K.rect(x - 6, y - 1, w + 12, h + 12, 'paper-d', 16), K.rect(x - 6, y - 6, w + 12, h + 12, 'paper', 16), K.path(`M${x + w - sp} ${y}V${y + h - sp}H${x}V${y + h}H${x + w - (T.corner ? 0 : sp)}${T.corner ? '' : `V${y + h - sp}H${x + w}`}V${y}Z`, 'butter', { stroke: 'butter', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
          T.dots.forEach((_, i) => { if (!T.corner && i === T.dots.length - 1) return; const n = dot(...P.at[i], P.r, `Dot in row ${Math.floor(i / T.c) + 1}, column ${i % T.c + 1}`, i); dots[i] = n; body.append(n); });
        } else if (T.kind === 'rings' || T.kind === 'fill') {
          if (T.whole) body.append(K.rect(12, P.hub[0][1] - 105, 336, 312, 'paper-d', 26), K.rect(12, P.hub[0][1] - 110, 336, 312, 'paper', 26));
          P.hub.forEach(([x, y], k) => body.append(K.circle(x, y, P.size, ['rose', 'sky', 'butter'][k], { opacity: 0.55 })));
          P.hub.forEach(([x, y], k) => body.append(K.circle(x, y, P.size, 'none', { stroke: ['rose-d', 'sky-d', 'butter-d'][k], 'stroke-width': 4 })));
          T.dots.forEach((_, i) => {
            const can = T.kind === 'rings' || mine.includes(i), [x, y] = P.at[i]; body.append(K.circle(x, y + 3, 24, 'paper-d'), K.circle(x, y, 24, 'paper'));
            const n = dot(x, y, P.r, can ? `Dot ${i + 1}` : null, i, mine.includes(i)); dots[i] = n; body.append(n);
          });
        } else {
          if (T.kind === 'lost' && T.spans.length > 1) T.spans.forEach(([a, b], k) => { const x = k ? 180 + P.w / 2 + 14 : 180 - P.w / 2 - 14; body.append(K.line(x, P.rowY[a], x, P.rowY[b - 1], k ? 'sky-d' : 'rose-d', 6), ...range(b - a).map((i) => K.line(x, P.rowY[a + i], 180 + (k ? 1 : -1) * (P.w / 2 - 4), P.rowY[a + i], k ? 'sky-d' : 'rose-d', 6))); });
          for (let r = 0; r < T.r; r++) {
            const n = K.g(P.x0, P.rowY[r]), face = K.el('g', { class: 'face' }), gone = T.kind === 'lost' && T.lost.includes(r), h = P.h - 9; n.append(face); strips.push(n); body.append(n);
            n.set = (fill, mark) => { K.clear(face); if (gone) face.append(K.rect(-P.w / 2, -h / 2 + 2, P.w, h, 'paper', 13, { stroke: 'butter-d', 'stroke-width': 3.5, 'stroke-dasharray': '7 7' })); else face.append(K.rect(-P.w / 2, -h / 2 + 4, P.w, h, `${fill}-d`, 13), K.rect(-P.w / 2, -h / 2, P.w, h, fill, 13, mark ? { stroke: mark, 'stroke-width': 3.5 } : {}));
              if (T.kind === 'rows' || T.kind === 'pack') face.append(K.rect(P.w / 2 - P.sp - 6, -h / 2 + 4, P.sp + 2, h - 8, 'butter', 10), K.circle(-P.w / 2 + 25, 0, 11, 'none', { stroke: 'paper-d', 'stroke-width': 2, 'stroke-dasharray': '3 4' }));
              else face.append(K.circle(-P.w / 2 + 28, 0, Math.min(21, h / 2 - 3), 'paper'), K.art(T.kind === 'cards' ? T.things[r] : gone ? 'drop' : T.checks.includes(r) ? 'flag' : 'parcel', -P.w / 2 + 28, 0, Math.min(32, h - 12))); };
            n.set(T.kind === 'lost' && T.checks.includes(r) ? 'butter' : 'paper');
            for (let c = 0; c < T.c; c++) { const i = r * T.c + c, d = dot(P.at[i][0] - P.x0, 0, P.r, mine.includes(i) ? `Dot ${c + 1} of row ${r + 1}` : null, i, mine.includes(i)); dots[i] = d; n.append(d); }
            if (T.kind === 'rows') K.tap(n, () => act(r), `Row ${r + 1}`);
            if (T.kind === 'cards') K.tap(n, () => act(r), `Card ${r + 1}`);
          }
        }
        body.append(faces);
        if (P.button) { btn = K.btn({ x: 180, y: 422, w: 170, label: LABEL[T.kind], on: () => act('go') }); body.append(btn); }
      }
      function look(s, t = s.t, d = s.dots) {
        if (shown !== t) build(t);
        const T = l.trays[t], live = t === s.t, mixed = live ? s.mixed : null;
        K.clear(head);
        if (many) l.trays.forEach((_, i) => { const x = 180 + (i - (l.trays.length - 1) / 2) * 50, past = i < s.t || s.done, n = K.g(x, 28); n.append(K.rect(-19, -11, 38, 26, past ? 'sage-d' : i === t ? 'butter-d' : 'line', 7, { opacity: past || i === t ? 1 : 0.4 }), K.rect(-19, -14, 38, 26, past ? 'sage' : i === t ? 'butter' : 'paper', 7)); if (past) n.append(K.path('M-7-1-2 4 8-6', 'none', { stroke: 'on', 'stroke-width': 3.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); else n.append(K.text(0, -1, i + 1, { size: 16, weight: 700, fill: 'on' })); head.append(n); });
        d.forEach((on, i) => { if (dots[i]) dots[i].set(mixed && Math.floor(i / T.c) === mixed.a && mixed.spots.includes(i % T.c) ? !on : on); });
        if (T.kind === 'cards') strips.forEach((n, r) => { const on = s.picks.includes(r), lost = mixed && (r === mixed.a || r === mixed.b); n.set(lost ? 'paper' : on ? (s.done ? 'sage' : 'butter') : 'paper', lost ? 'bad' : on ? 'ink' : undefined); });
        // A face for every line that has shown its hand: all of them on a first level, else only the ones just touched.
        K.clear(faces);
        const all = lines(T), open = (g, k) => (l.step === 0 || (live && s.done && T.kind !== 'cards') || (live && s.tried.includes('all')) || (live && T.kind === 'rows' && s.tried.includes(k)) || (live && ['cross', 'rings'].includes(T.kind) && s.tried.some((x) => g.includes(x))));
        all.forEach((g, k) => { if (open(g, k)) { const n = mood(...P.face[k], off(T, d, g)); faces.append(n); } });
        // Two cards that got mixed up show every place where they differ, and it is too few.
        if (mixed) range(T.c).filter((c) => card(T, mixed.a)[c] !== card(T, mixed.b)[c]).forEach((c) => [mixed.a, mixed.b].forEach((r) => { const [x, y] = P.at[r * T.c + c]; faces.append(K.circle(x, y, P.r + 4, 'none', { stroke: 'on', 'stroke-width': 2.5, 'stroke-dasharray': '4 4' })); }));
        if (mixed) mixed.spots.forEach((c) => { const [x, y] = P.at[mixed.a * T.c + c]; faces.append(K.art('drop', x + P.r * 0.85, y - P.r * 0.85, 20)); });
        if (btn) btn.set({ label: mixed ? 'Mixed up' : LABEL[T.kind], fill: mixed ? 'rose' : 'butter', dim: s.done || (T.kind === 'cards' && s.picks.length !== T.pick) });
      }
      const fall = async (i) => { const row = Math.floor(i / l.trays[0].c), x = P.at[i][0], y = P.rowY[row], n = K.g(x, 0, K.art('drop', 0, 0, 30)); air.append(n); await n.move(x, y - 12, 120 + y * 0.6); n.remove(); };

      return {
        async draw(s, prev, a) {
          if (!prev) { K.clear(air); body.at(0, 0); return look(s); }
          const T = l.trays[prev.t], next = s.t !== prev.t, clear = next || s.done, fixed = T.kind === 'pack' || T.kind === 'fill' || T.kind === 'lost' ? prev.dots : good(T);
          if (T.kind === 'rows') {
            const n = strips[a]; K.sfx('whoosh'); await n.move(P.x0 + 370, P.rowY[a], 170);
            const after = clear ? fixed : s.dots; look({ ...prev, dots: after }, prev.t, after); n.at(P.x0 - 370, P.rowY[a]); await n.move(P.x0, P.rowY[a], 200); look({ ...prev, dots: after, tried: [...prev.tried, a] }, prev.t, after);
            const hit = T.flips.filter((x) => Math.floor(x / T.c) === a);
            if (!hit.length) { K.sfx('no'); K.float(air, 180, P.rowY[a], 'was fine', 'on'); await n.shake(260); } else { K.sfx('place'); await Promise.all(hit.map((i) => dots[i].pop(260))); }
          } else if (T.kind === 'cards' && a === 'go') {
            const show = s.mixed ? s.mixed.spots.map((c) => s.mixed.a * T.c + c) : s.picks.flatMap((r, k) => range(T.drops).map((j) => r * T.c + (k * 3 + j * 4 + 1) % T.c));
            K.sfx('whoosh'); await Promise.all(show.map(fall)); show.forEach((i) => { dots[i].set(!T.dots[i]); dots[i].pop(200); }); K.sfx(s.mixed ? 'no' : 'soft');
            await K.wait(s.mixed ? 260 : 520); look(s);
            if (s.mixed) await Promise.all([strips[s.mixed.a].shake(), strips[s.mixed.b].shake()]); else { K.sfx('good'); await Promise.all(s.picks.map((r) => strips[r].pop(240))); }
          } else if (clear) {
            look({ ...prev, dots: fixed, tried: [], done: s.done }, prev.t, fixed);
            if (typeof a === 'number') { K.sfx('place'); await dots[a].pop(260); } else { K.sfx('good'); await Promise.all((strips.length ? strips : dots.filter(Boolean)).map((n) => n.pop(220))); }
          } else {
            look(s);
            if (s.miss > prev.miss) { K.sfx('no'); if (typeof a === 'number') await dots[a].shake(); else await body.shake(260); } else { K.sfx(T.kind === 'cards' ? 'tap' : 'place'); if (T.kind === 'cards') strips[a].pop(140); else await dots[a].pop(150); }
          }
          if (next) { K.sfx('whoosh'); await body.move(380, 0, 220); look(s); body.at(-380, 0); await body.move(0, 0, 260); }
          if (s.done) { look(s); K.sfx('good'); await K.wait(260); }
          return undefined;
        },
        where(s, a) {
          const T = l.trays[s.t], p = plan(T);
          if (a === 'go') return [{ tap: [180, 422] }];
          if (T.kind === 'rows' || T.kind === 'cards') return [{ tap: [p.x0, p.rowY[a]] }];
          return [{ tap: p.at[a] }];
        },
      };
    },
  });
}
})();
(() => {
// Who Is It: every answer knocks some faces over. Good questions knock over as many as they can, whatever the answer.
{
  const { ODD } = globalThis;
  const range = (n) => Array.from({ length: n }, (_, i) => i), sum = (a) => a.reduce((x, y) => x + y, 0);
  const THINGS = ['hat', 'glasses', 'beard', 'scarf', 'flower', 'cup', 'bird'];
  // ---- questions about faces. A face falls once more than `lies` answers speak against it. ---------
  const standing = (l, marks) => range(marks.length).filter((i) => marks[i] <= l.lies);
  const hear = (l, marks, q, yes) => marks.map((m, i) => (m > l.lies || l.faces[i].has.includes(q) === yes ? m : m + 1));
  const same = (a, b) => a.every((x, i) => x === b[i]);
  // For looking ahead the board is one small number: a lane of bits, one for each face, for every count of answers against it.
  const bits = (x) => { let c = 0; for (; x; x &= x - 1) c++; return c; };
  const kept = new WeakMap(), notes = (l) => {
    if (!kept.has(l)) { const n = l.faces.length, every = range(l.lies + 1).reduce((a, k) => a | 1 << n * k, 0); kept.set(l, { n, all: 2 ** (n * (l.lies + 1)) - 1, wears: Object.fromEntries(l.chips.map((q) => [q, l.faces.reduce((a, x, i) => (x.has.includes(q) ? a | 1 << i : a), 0) * every])), depth: new Int8Array(2 ** (n * (l.lies + 1))).fill(-1), luck: new Map() }); }
    return kept.get(l);
  };
  const pack = (l, marks) => marks.reduce((a, m, i) => (m > l.lies ? a : a | 1 << i + l.faces.length * m), 0);
  const heard = (N, k, q, yes) => { const against = yes ? k & ~N.wears[q] : k & N.wears[q]; return (k & ~against) | (against << N.n & N.all); };
  const splits = (N, k, q) => (k & N.wears[q]) !== 0 && (k & ~N.wears[q]) !== 0;
  // No plan can beat this: each face needs its own rows of answers, wrong ones included, and k questions give only 2 to the k rows.
  const least = (l, N, k) => { const up = range(l.lies + 1).map((m) => bits(k >> N.n * m & 2 ** N.n - 1)); for (let q = 0; ; q++) if (sum(up.map((many, m) => { let rows = 0, c = 1; for (let e = 0; e <= l.lies - m; e++) { rows += c; c = (c * (q - e)) / (e + 1); } return many * rows; })) <= 2 ** q) return q; };
  // Questions still needed when every answer is as unhelpful as it can honestly be.
  const deep = (l, N, k) => {
    if (N.depth[k] >= 0) return N.depth[k]; const up = bits(k); let best = up - 1;
    if (up > 1) { const floor = least(l, N, k); best = 99; for (const q of l.chips) { if (best <= floor) break; if (!splits(N, k, q)) continue; const yes = deep(l, N, heard(N, k, q, true)); if (yes + 1 < best) best = Math.min(best, 1 + Math.max(yes, deep(l, N, heard(N, k, q, false)))); } }
    N.depth[k] = Math.max(0, best); return N.depth[k];
  };
  const depth = (l, marks) => deep(l, notes(l), pack(l, marks)), useful = (l, marks, q) => splits(notes(l), pack(l, marks), q);
  const answer = (l, marks, q) => {
    const yes = hear(l, marks, q, true), no = hear(l, marks, q, false), a = depth(l, yes), b = depth(l, no), left = (m) => sum(m.map((x) => l.lies + 1 - x));
    return a !== b ? a > b : left(yes) !== left(no) ? left(yes) > left(no) : l.side === 1;
  };
  // How often somebody who asks at random would still match the best.
  const luck = (l, marks, spare) => {
    if (standing(l, marks).length < 2) return 1; if (depth(l, marks) > spare) return 0; const memo = notes(l).luck, id = pack(l, marks) * 16 + spare; if (memo.has(id)) return memo.get(id);
    const qs = l.chips.filter((q) => useful(l, marks, q)), odds = sum(qs.map((q) => luck(l, hear(l, marks, q, answer(l, marks, q)), spare - 1))) / qs.length; memo.set(id, odds); return odds;
  };

  // ---- splitting groups: each question costs one for every night in the group --------------------
  const cheapest = (nights) => { let bill = 0; const a = nights.slice(); while (a.length > 1) { a.sort((x, y) => x - y); const two = a.shift() + a.shift(); bill += two; a.push(two); } return bill; };
  // The bill for cutting every group as evenly as its nights allow. `pick` says which of several equal cuts to count.
  const evenly = (nights, pick) => {
    if (nights.length < 2) return 0; const all = sum(nights); let gap = Infinity, cuts = [];
    for (let m = 1; m < 2 ** (nights.length - 1); m++) { const a = nights.filter((_, i) => m >> i & 1), d = Math.abs(all - 2 * sum(a)); if (d > gap) continue; if (d < gap) { gap = d; cuts = []; } cuts.push(evenly(a, pick) + evenly(nights.filter((_, i) => !(m >> i & 1)), pick)); }
    return all + pick(...cuts);
  };
  const oneByOne = (nights) => { let bill = 0, rest = nights.slice().sort((a, b) => b - a); while (rest.length > 1) { bill += sum(rest); rest = rest.slice(1); } return bill; }; // longest stay first
  const bestSplit = (l, group) => { // rebuilds the cheapest plan from the bottom, then reads off the top split
    let a = group.map((i) => ({ w: l.nights[i], who: [i] })); while (a.length > 2) { a.sort((x, y) => x.w - y.w); a = [{ w: a[0].w + a[1].w, who: [...a[0].who, ...a[1].who] }, ...a.slice(2)]; }
    return a.sort((x, y) => x.who.length - y.who.length)[0].who;
  };

  // ---- coins on scales. A mark says what a coin can still be: h heavy, l light, u either, g fine --
  const weighed = (marks, left, right, tilt) => marks.map((m, i) => {
    const on = left.includes(i) ? 1 : right.includes(i) ? -1 : 0;
    if (tilt === 0) return on ? 'g' : m; if (!on || m === 'g') return 'g';
    if (on === tilt) return m === 'l' ? 'g' : 'h'; return m === 'h' ? 'g' : 'l';
  });
  const fresh = (l) => range(l.coins).map((i) => (!l.either ? 'h' : i < l.coins - l.sure ? 'u' : 'g'));
  const suspects = (marks) => range(marks.length).filter((i) => marks[i] !== 'g');
  const plans = (marks) => { // every different way to load the scales
    const out = [], kinds = ['h', 'l', 'u', 'g'], pool = kinds.map((k) => range(marks.length).filter((i) => marks[i] === k)), sides = [];
    const fill = (k, a, b) => { if (k === 4) { if (a.length && a.length === b.length) sides.push([a, b]); return; } for (let x = 0; x <= pool[k].length; x++) for (let y = 0; x + y <= pool[k].length; y++) { if (k === 3 && x && y) continue; fill(k + 1, [...a, ...pool[k].slice(0, x)], [...b, ...pool[k].slice(x, x + y)]); } };
    fill(0, [], []); sides.sort((p, q) => p[0].length - q[0].length).forEach((p) => { if ([...p[0], ...p[1]].some((i) => marks[i] !== 'g')) out.push(p); });
    return out;
  };
  const weighs = new Map();
  const outcomes = (marks, a, b) => [1, -1, 0].map((tilt) => ({ tilt, next: weighed(marks, a, b, tilt) })).filter((o) => suspects(o.next).length);
  const need = (marks) => {
    if (suspects(marks).length < 2) return 0;
    const id = marks.slice().sort().join(''); if (weighs.has(id)) return weighs.get(id);
    let best = 99; const now = marks.slice().sort(), was = now.join('');
    for (const [a, b] of plans(now)) { const all = outcomes(now, a, b); if (all.some((o) => o.next.slice().sort().join('') === was)) continue; best = Math.min(best, 1 + Math.max(...all.map((o) => need(o.next)))); if (best === 1) break; }
    weighs.set(id, best); return best;
  };
  const bestLoad = (marks) => plans(marks).find(([a, b]) => { const was = marks.join(''), all = outcomes(marks, a, b); return all.every((o) => o.next.join('') !== was) && 1 + Math.max(...all.map((o) => need(o.next))) === need(marks); });

  // ---- bells at the door. Real ones are spread evenly among everybody the bell rings for ----------
  const billFor = (g, found) => (found ? Math.ceil((found * g.wrong) / g.real) : 0); // honest people met before that many real ones
  const cheapestDoor = (l, s, k = 0, want = l.goal - sum(s.found)) => { // fewest more honest people to stop
    if (k === l.doors.length) return want ? null : { bill: 0, take: [] };
    let best = null;
    for (let t = 0; t <= Math.min(want, l.doors[k].real - s.found[k]); t++) { const rest = cheapestDoor(l, s, k + 1, want - t); if (!rest) continue; const bill = (t ? billFor(l.doors[k], s.found[k] + t) - s.honest[k] : 0) + rest.bill; if (!best || bill < best.bill) best = { bill, take: [t, ...rest.take] }; }
    return best;
  };

  const kind = (f) => ['ask', 'split', 'weigh', 'door', 'ask'][f];
  ODD.job({
    id: 'guess', hidden: true,
    facets: [
      { nudge: 'Count first. Which question leaves about the same number either way?', aha: (l) => `${l.faces.length} faces, and ${l.par} questions are enough when each one rules out about half.`,
        term: 'Information gain', idea: 'A yes-or-no answer carries at most one bit, and only when both answers are equally likely. So the best question splits what is left in half.',
        formula: 'questions ≥ ⌈log₂ n⌉', use: 'Decision trees choose the split that separates the data best. A good debugging question rules out half of the causes at once.',
        breaks: 'A question that is nearly always answered no tells you almost nothing. If an investigation drags on, look for the check that divides the remaining causes evenly.' },
      { nudge: (l) => (l.step === 3 ? 'Think backwards. The two shortest stays should be the last pair you part.' : 'Tall blocks cost most. Who should be found with very few questions?'),
        aha: (l) => (l.step === 3 ? 'Let the two shortest stays part last. An extra question costs least for them.' : 'Every night in the group pays for the question, so split the nights evenly, not the people.'),
        term: 'Entropy', idea: 'When some outcomes are likelier, spend few questions on the common ones and more on the rare ones. The average can never go below the entropy of the odds.',
        formula: 'H = Σ p · log₂(1 / p)', use: 'Huffman coding gives frequent symbols short codes this way, building the plan from the two rarest up. In an incident, checking the usual suspects first is the same idea.',
        breaks: 'The plan is only as good as the odds behind it. When habits change, the old common case becomes rare and everything gets slower, so measure again.' },
      { nudge: (l) => (l.sure ? 'Put the ticked coin to work in the very first weighing.' : l.either ? 'A coin you have cleared makes a good weight to compare with.' : 'Leave some coins on the table. A level scale tells you about those.'),
        aha: (l) => (l.either ? `${l.coins - l.sure} doubtful coins need only ${l.par} weighings, once you compare them with one you can trust.` : `${l.coins} coins need only ${l.par} ${l.par === 1 ? 'weighing' : 'weighings'}. Left, right or level: three answers, so split in three.`),
        term: 'Decision-tree lower bound', idea: 'A balance has three outcomes, so k weighings can tell at most 3ᵏ cases apart. Split the cases in three each time. Splitting in halves throws the third outcome away.',
        formula: 'weighings ≥ ⌈log₃ n⌉', use: 'The same counting shows why sorting by comparing needs about n log₂ n comparisons: every answer can only divide the possibilities that are left.',
        breaks: 'It is a lower bound, not a promise, and sometimes no plan reaches it. Count the outcomes first, so you do not hunt for a method that cannot exist.' },
      { nudge: 'How many honest people pass that door, and how often is its bell wrong?',
        aha: (l) => { const g = l.doors.reduce((a, b) => (b.wrong / b.real > a.wrong / a.real ? b : a)); return `At the worst door ${g.wrong} of ${g.wrong + g.real} rings were false: many honest people, few cups.`; },
        term: 'Bayes’ rule and base rates', idea: 'How far to trust an alarm depends on how common the real thing is. When it is rare, even a good detector raises mostly false alarms.',
        formula: 'P(real | alarm) = true alarms ÷ all alarms', use: 'Fraud checks, spam filters, medical screening and on-call alerts all face this. A second, independent check after the first one helps a great deal.',
        breaks: '“99% accurate” sounds safe, but with one real case in 10,000 about 99 of every 100 alarms are false. Ask what share of the alarms turned out real.' },
      { nudge: 'One answer only makes them wobble. What would settle it?',
        aha: (l) => (l.lies === 1 ? 'One wrong answer only makes a face wobble. The second one against it settles the matter.' : 'Two wrong answers cannot knock anyone over. The third one against a face settles it.'),
        term: 'Repetition code and majority vote', idea: 'If at most e answers can be wrong, an option is ruled out once more than e answers contradict it. Asking the same thing 2e + 1 times always settles it.',
        formula: '2e + 1 repeats outvote e errors', use: 'Some systems keep three copies and take the majority, and several people label the same training image so that slips cancel out.',
        breaks: 'A majority only helps when the mistakes are independent. Three copies with the same bug agree with each other and are all wrong.' },
    ],
    goal: (l) => ({
      ask: l.lies ? `Find who it is. ${l.lies === 1 ? 'One of the answers' : 'Up to two answers'} may be wrong.` : 'Find who it is with the fewest questions.',
      split: 'Work out who visits each night, with the fewest questions in all.',
      weigh: l.sure ? 'The ticked coin is true. Another is heavier or lighter. Find it.' : l.either ? 'One coin is heavier or lighter. Find it with the fewest weighings.' : 'One coin is heavier. Find it with the fewest weighings.',
      door: `Find ${l.goal} stolen cups. Stop as few honest people as you can.` })[l.kind],

    make(rng, f, step) {
      for (let round = 0; ; round++) {
        const l = { kind: kind(f), facet: f, side: rng.int(0, 1) };
        if (l.kind === 'ask') {
          const [n, clean, extra, lies] = (f === 0 ? [[4, 2, 1, 0], [8, 3, 3, 0], [12, 4, 3, 0], [16, 4, 3, 0]] : [[2, 1, 1, 1], [4, 2, 2, 1], [4, 2, 2, 2], [8, 3, 3, 1]])[step];
          const things = rng.sample(range(THINGS.length), clean + extra), mixes = rng.sample(range(1 << clean), n), who = rng.sample(range(12), Math.min(n, 12));
          l.faces = mixes.map((m, i) => ({ who: who[i % 12] + (i > 11 ? 12 : 0), has: things.slice(0, clean).filter((_, b) => m >> b & 1) }));
          for (const q of things.slice(clean)) { const some = n < 5 ? rng.pick([1, n - 1, n]) : rng.pick([1, 2, 3, Math.floor(n / 2) - 1, n - 3]); rng.sample(range(n), some).forEach((i) => l.faces[i].has.push(q)); }
          l.chips = things.slice().sort((a, b) => a - b); l.lies = lies; l.noUndo = lies > 0;
          const start = range(n).map(() => 0); l.par = depth(l, start);
          if (f === 0 && l.par !== Math.ceil(Math.log2(n))) continue;
          if (f === 4 && step === 3 && l.par > 6 && round < 40) continue;
          if (step && f === 4) { // repeating each question until it is settled must not be the whole trick
            let s = this.init(l); while (!this.status(l, s).over) s = this.act(l, s, l.chips.find((q) => useful(l, s.marks, q)));
            if (s.used === l.par) continue;
          }
          if (step && luck(l, start, l.par) > (f ? 0.42 : 0.2) + round * 0.003) continue; // hard to hit by asking at random
        }
        if (l.kind === 'split') {
          const n = [4, 5, 6, 6][step]; l.who = rng.sample(range(12), n);
          l.nights = rng.shuffle(step === 0 ? [8, 4, 2, 1] : step === 1 ? [rng.int(7, 10), rng.int(3, 6), ...range(3).map(() => rng.int(1, 3))] : range(n).map(() => rng.int(step === 2 ? 1 : 2, 9)));
          l.par = cheapest(l.nights); if (step > 1 && (new Set(l.nights).size < 4 || oneByOne(l.nights) <= l.par)) continue; // taking the longest stays off one by one works at first, then fails
          if (step < 3 ? evenly(l.nights, Math.max) !== l.par : evenly(l.nights, Math.min) === l.par) continue; // even cuts are the best up to here, and on the last board they are not
        }
        if (l.kind === 'weigh') { l.coins = [3, rng.int(8, 9), 4, 6][step]; l.either = step > 1; l.sure = step === 3 ? 1 : 0; l.par = need(fresh(l)); }
        if (l.kind === 'door') {
          l.goal = [2, 3, 4, 5][step]; l.noUndo = step > 0; // taking back the first tap would show for nothing how often a bell rings
          l.doors = range(step ? 3 : 2).map(() => { const n = rng.int(3, 10) * 5, real = rng.int(1, step === 3 ? 5 : 4), odds = rng.pick([3, 4, 5, 6, 8, 10]), wrong = Math.round((n - real) / odds); return { n, real, odds, wrong, rings: rng.sample(range(n), real + wrong) }; });
          if (l.doors.some((g) => g.wrong < 1 || g.wrong > 14 || g.real >= l.goal + (step ? 0 : 1)) || sum(l.doors.map((g) => g.real)) < l.goal + 1 || new Set(l.doors.map((g) => g.n)).size < l.doors.length || new Set(l.doors.map((g) => g.odds)).size < l.doors.length) continue;
          const best = cheapestDoor(l, this.init(l)); l.par = best.bill; if (l.par < 2 || l.par + l.goal > (step ? 13 : 6)) continue;
          const real = l.doors.map((g) => g.real), most = Math.max(...real); if (step && real.filter((x) => x === most).length > 1) continue;
          // Going by one thing alone, door after door, has to fail: the best bell, the smallest crowd, the most cups for its crowd.
          const by = (worth) => { let want = l.goal, bill = 0; for (const g of l.doors.slice().sort((a, b) => worth(b) - worth(a))) { const t = Math.min(want, g.real); bill += billFor(g, t); want -= t; } return bill; };
          const traps = [(g) => g.odds, (g) => -g.n, (g) => g.real / g.n], fail = [[], [0], [1], [0, 1, 2]][step]; if (fail.some((k) => by(traps[k]) <= l.par)) continue;
          if (step && this.naive(l).length - l.goal < l.par + 2) continue; // every move of the naive way that finds no cup stops an honest person
        }
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.tips === 3) continue; }
        return l;
      }
    },
    init(l) {
      if (l.kind === 'ask') return { marks: l.faces.map(() => 0), heard: [], used: 0 };
      if (l.kind === 'split') return { groups: [range(l.nights.length)], picks: [], paid: l.nights.map(() => []), bill: 0, used: 0 };
      if (l.kind === 'weigh') return { marks: fresh(l), left: [], right: [], tilt: 0, used: 0 };
      return { found: l.doors.map(() => 0), honest: l.doors.map(() => 0), last: null };
    },

    // An action is a question, a face, a door, { coin, to }, or 'go' for the big button.
    act(l, s, a) {
      if (this.status(l, s).over) return s;
      if (l.kind === 'ask') {
        if (!l.chips.includes(a) || (!l.lies && s.heard.some((h) => h[0] === a))) return s;
        const yes = answer(l, s.marks, a); return { marks: hear(l, s.marks, a, yes), heard: [...s.heard, [a, yes]], used: s.used + 1 };
      }
      if (l.kind === 'split') {
        const group = s.groups.find((g) => (a === 'go' ? s.picks.length && g.includes(s.picks[0]) : g.includes(a))); if (!group || group.length < 2) return s;
        if (a !== 'go') { const mine = s.picks.filter((i) => group.includes(i)); return { ...s, picks: mine.includes(a) ? mine.filter((i) => i !== a) : [...mine, a] }; }
        if (s.picks.length === group.length) return s;
        const go = group.filter((i) => s.picks.includes(i)), stay = group.filter((i) => !s.picks.includes(i));
        return { groups: s.groups.flatMap((g) => (g === group ? [go, stay] : [g])), picks: [], paid: s.paid.map((p, i) => (group.includes(i) ? [...p, s.used] : p)), bill: s.bill + sum(group.map((i) => l.nights[i])), used: s.used + 1 };
      }
      if (l.kind === 'weigh') {
        if (a === 'go') {
          if (!s.left.length || s.left.length !== s.right.length) return s;
          const all = outcomes(s.marks, s.left, s.right).map((o, k) => ({ ...o, cost: need(o.next), many: suspects(o.next).length, k: l.side ? k : -k })).sort((x, y) => y.cost - x.cost || y.many - x.many || y.k - x.k);
          return { marks: all[0].next, left: [], right: [], tilt: all[0].tilt, used: s.used + 1 };
        }
        if (!a || !(a.coin >= 0 && a.coin < l.coins) || !['left', 'right', 'table'].includes(a.to)) return s;
        const at = s.left.includes(a.coin) ? 'left' : s.right.includes(a.coin) ? 'right' : 'table'; if (at === a.to || (a.to !== 'table' && s[a.to].length >= 4)) return s;
        const t = { ...s, tilt: 0, left: s.left.filter((i) => i !== a.coin), right: s.right.filter((i) => i !== a.coin) }; if (a.to !== 'table') t[a.to].push(a.coin); return t;
      }
      const g = l.doors[a]; if (!g || s.found[a] + s.honest[a] >= g.real + g.wrong) return s;
      const real = s.found[a] < g.real && s.honest[a] >= billFor(g, s.found[a] + 1), up = (list) => list.map((n, i) => (i === a ? n + 1 : n));
      return { found: real ? up(s.found) : s.found, honest: real ? s.honest : up(s.honest), last: { door: a, real } };
    },
    status(l, s) {
      let over, more, text; const say = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
      if (l.kind === 'ask') { over = standing(l, s.marks).length < 2; more = s.used + (over ? 0 : depth(l, s.marks)) - l.par; text = `${say(s.used, 'question')}, best is ${l.par}`; }
      if (l.kind === 'split') { over = s.groups.every((g) => g.length === 1); const got = s.bill + sum(s.groups.map((g) => cheapest(g.map((i) => l.nights[i])))) - l.par; more = got <= 0 ? 0 : got <= Math.ceil(l.par * 0.08) ? 1 : 2; text = `${say(s.bill, 'question')}, best is ${l.par}`; }
      if (l.kind === 'weigh') { over = suspects(s.marks).length === 1; more = s.used + (over ? 0 : need(s.marks)) - l.par; text = `${say(s.used, 'weighing')}, best is ${l.par}`; }
      if (l.kind === 'door') { over = sum(s.found) === l.goal; const got = sum(s.honest) + (over ? 0 : cheapestDoor(l, s).bill) - l.par; more = got <= 0 ? 0 : got <= Math.max(1, Math.round(l.par * 0.25)) ? 1 : 2; text = `${sum(s.honest)} honest stopped, best is ${l.par}`; }
      return { over, won: over, tips: Math.max(1, 3 - Math.max(0, more)), text, why: 'Not found yet.' };
    },
    solve(l, s = this.init(l)) {
      const out = [], go = (a) => { const t = this.act(l, s, a); if (t !== s) out.push(a); s = t; };
      while (!this.status(l, s).over) {
        if (l.kind === 'ask') go(l.chips.filter((q) => useful(l, s.marks, q)).sort((p, q) => { const worst = (x) => Math.max(depth(l, hear(l, s.marks, x, true)), depth(l, hear(l, s.marks, x, false))); return worst(p) - worst(q); })[0]);
        else if (l.kind === 'split') { const group = s.groups.find((g) => g.length > 1 && s.picks.some((i) => g.includes(i))) || s.groups.find((g) => g.length > 1), want = bestSplit(l, group); [...s.picks.filter((i) => !want.includes(i)), ...want.filter((i) => !s.picks.includes(i)), 'go'].forEach(go); }
        else if (l.kind === 'weigh') {
          const [a, b] = bestLoad(s.marks); [...s.left.filter((i) => !a.includes(i)), ...s.right.filter((i) => !b.includes(i))].forEach((coin) => go({ coin, to: 'table' }));
          for (;;) { const to = s.left.length <= s.right.length ? 'left' : 'right', coin = (to === 'left' ? a : b).find((i) => !s[to].includes(i)); if (coin === undefined) break; go({ coin, to }); }
          go('go');
        } else { const { take } = cheapestDoor(l, s); go(take.findIndex((t) => t > 0)); }
      }
      return out;
    },
    // The obvious way: questions as they come, an even number of people on each side, half the coins on each pan, the door with most cups.
    naive(l) {
      const out = []; let s = this.init(l), turn = 0; const go = (a) => { const t = this.act(l, s, a); if (t !== s) out.push(a); s = t; };
      if (l.kind === 'weigh' && l.either) { [0, 1, 2, 3].forEach((coin) => go({ coin, to: coin % 2 ? 'right' : 'left' })); go('go'); return [...out, ...this.solve(l, s)]; }
      while (!this.status(l, s).over) {
        if (l.kind === 'ask') { while (!useful(l, s.marks, l.chips[turn % l.chips.length])) turn++; go(l.chips[turn++ % l.chips.length]); }
        else if (l.kind === 'split') { const g = s.groups.find((x) => x.length > 1); g.slice(0, Math.floor(g.length / 2)).forEach(go); go('go'); }
        else if (l.kind === 'weigh') { const left = suspects(s.marks), half = Math.floor(left.length / 2); left.slice(0, half * 2).forEach((coin, i) => go({ coin, to: i % 2 ? 'right' : 'left' })); go('go'); }
        else { const open = range(l.doors.length).filter((i) => s.found[i] < l.doors[i].real); go(open.sort((a, b) => l.doors[b].real - l.doors[a].real)[0]); }
      }
      return out;
    },

    view(K, stage, l, act) {
      const { rect, circle, path } = K;
      // ---- what people wear, in the same 48 by 48 box as K.person ----
      const wear = (q) => ({
        hat: () => [path('M-12.5-10Q-13-24 0-24T12.5-10Z', 'sky'), path('M3-23.6Q13-21 12.5-10H6Q7-18 3-23.6Z', 'sky-d'), rect(-17, -12, 34, 5, 'sky-d', 2.5)],
        glasses: () => [circle(-4.6, -4, 4.6, 'paper', { opacity: 0.55 }), circle(4.6, -4, 4.6, 'paper', { opacity: 0.55 }), circle(-4.6, -4, 4.6, 'none', { stroke: 'on', 'stroke-width': 2 }), circle(4.6, -4, 4.6, 'none', { stroke: 'on', 'stroke-width': 2 }), circle(-4.4, -4, 1.5, 'on'), circle(4.4, -4, 1.5, 'on')],
        beard: () => [path('M-11.5-3Q-11 10.500 0 10.500T11.500-3Q8 0 5-.5 0-2-5-.5-8 0-11.500-3Z', 'on'), path('M-3 3.500Q0 6 3 3.500', 'none', { stroke: 'rose', 'stroke-width': 1.8, 'stroke-linecap': 'round' })],
        scarf: () => [rect(-11, 7, 22, 6.500, 'rose-d', 3.2), rect(3, 9, 7, 13, 'rose-d', 2), rect(3, 16, 7, 2.4, 'paper', 0), rect(-6, 7, 2.4, 6.500, 'paper', 0), rect(-1, 7, 2.4, 6.500, 'paper', 0)],
        flower: () => [...[0, 72, 144, 216, 288].map((a) => circle(-11 + 4.2 * Math.sin(a * 0.01745), -14 - 4.2 * Math.cos(a * 0.01745), 3.3, 'rose', { stroke: 'rose-d', 'stroke-width': 0.8 })), circle(-11, -14, 2.8, 'butter')],
        cup: () => [K.art('cup', -14, 15, 19)],
        bird: () => [path('M10 5Q10-3 16-3T22 3Q22 9 15 9 11 9 10 5Z', 'lilac-d'), path('M20 5 26 8 20 9Z', 'lilac-d'), circle(13.500, -2.5, 4, 'lilac-d'), path('M10-3 6-1.500 10.500-0.500Z', 'peach-d'), circle(12.600, -3.2, 1, 'paper')],
      })[THINGS[q]]();
      const face = (who, has, x, y, size) => { const n = K.el('g', { 'aria-hidden': 'true' }, K.person(who, x, y, size)); n.append(K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})` }, ...[2, 0, 1, 3, 4, 5, 6].filter((q) => has.includes(q)).flatMap(wear))); return n; };
      const blank = (q, x, y, size) => K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})`, 'aria-hidden': 'true' }, path('M-17 22Q-17 7 0 7T17 22Z', 'paper-d'), circle(0, -5, 11.5, 'paper-d'), ...wear(q));
      const tick = (x, y, r, yes) => K.el('g', { transform: `translate(${x} ${y})` }, circle(0, 0, r, yes ? 'sage' : 'rose', { stroke: yes ? 'sage-d' : 'rose-d', 'stroke-width': 1.5 }), path(yes ? `M${-r * 0.45} ${r * 0.05}L${-r * 0.1} ${r * 0.42} ${r * 0.48} ${-r * 0.38}` : `M${-r * 0.36} ${-r * 0.36}L${r * 0.36} ${r * 0.36}M${r * 0.36} ${-r * 0.36}L${-r * 0.36} ${r * 0.36}`, 'none', { stroke: 'on', 'stroke-width': Math.max(1.8, r * 0.26), 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      const air = K.g(); air.style.pointerEvents = 'none';
      // A short answer in a bubble, gone again after a moment.
      const speak = (x, y, text, fill) => { const w = K.measure(text, 19, 700) + 34, n = K.g(Math.max(w / 2 + 8, Math.min(352 - w / 2, x)), y, rect(-w / 2, -16, w, 38, `${fill}-d`, 19), rect(-w / 2, -19, w, 38, fill, 19), K.text(0, 0, text, { size: 19, weight: 700, fill: 'on' })); air.append(n); if (K.fast) n.remove(); else { n.enter(140); setTimeout(() => n.out(180), 640); } };

      // ---- faces that fall over, and questions to ask ----
      const faces = () => {
        const n = l.faces.length, cols = n < 8 ? 2 : 4, rows = Math.ceil(n / cols), many = l.chips.length, per = many > 6 ? 4 : many === 4 ? 2 : Math.min(3, many), lines = Math.ceil(many / per), ch = many < 3 ? 84 : l.lies ? 58 : 54;
        const foot = 450 - lines * ch - 8, w = Math.min(158, 340 / cols), h = Math.min(n < 5 ? 178 : 128, (foot - 12) / rows), mid = 12 + (foot - 12) / 2, cw = 340 / per;
        const spot = (i) => [180 + ((i % cols) - (cols - 1) / 2) * w, mid + (Math.floor(i / cols) - (rows - 1) / 2) * h];
        const chipAt = (q) => { const k = l.chips.indexOf(q), row = Math.floor(k / per), wide = Math.min(per, many - row * per); return [180 + ((k % per) - (wide - 1) / 2) * cw, 450 - (lines - row - 0.5) * ch]; };
        const cards = l.faces.map((f, i) => { const [x, y] = spot(i), c = K.g(x, y), body = K.g(0, 0), pips = K.g(0, 0); body.style.transformOrigin = '50% 100%'; c.append(body, pips); stage.append(c); c.body = body; c.pips = pips; return c; });
        const chips = l.chips.map((q) => { const [x, y] = chipAt(q), c = K.g(x, y), top = K.el('g', { class: 'face' }); c.append(top); stage.append(c); c.top = top; return K.tap(c, () => act(q), `Ask about the ${THINGS[q]}`); });
        stage.append(air);
        const paint = (s) => {
          const up = standing(l, s.marks), done = up.length === 1;
          cards.forEach((c, i) => {
            const m = s.marks[i], down = m > l.lies, cwid = w - 8, chei = h - 9, won = done && !down; K.clear(c.body); K.clear(c.pips);
            c.body.append(...[rect(-cwid / 2, -chei / 2 + 4, cwid, chei, won ? 'butter-d' : 'paper-d', 12), rect(-cwid / 2, -chei / 2, cwid, chei, won ? 'butter' : down ? 'lilac-d' : 'paper', 12), down ? null : face(l.faces[i].who, l.faces[i].has, 0, 1, Math.min(cwid, chei) * 0.88)].filter(Boolean));
            Object.assign(c.body.style, { transition: 'scale .26s ease-in, rotate .22s, opacity .26s', scale: down ? '1 .13' : '1 1', rotate: down || won || !m ? '0deg' : `${(i % 2 ? 1 : -1) * (l.lies > 1 ? 2.5 : 4) * m}deg`, opacity: down ? 0.5 : 1 });
            if (!down) for (let k = 0; k < m; k++) c.pips.append(tick(cwid / 2 - 12 - k * 22, -chei / 2 + 11, 9.5, false));
          });
          chips.forEach((c, k) => {
            const q = l.chips[k], said = s.heard.filter((x) => x[0] === q), used = !l.lies && said.length, fill = used ? (said[0][1] ? 'sage' : 'rose') : 'paper', cwid = cw - 8, chei = ch - 10, pip = l.lies && said.length; K.clear(c.top);
            c.top.append(rect(-cwid / 2, -chei / 2 + 4, cwid, chei, `${fill}-d`, 14), rect(-cwid / 2, -chei / 2, cwid, chei, fill, 14), blank(q, -cwid / 2 + (per > 3 ? 14 : many < 3 ? 34 : 24), 0, per > 3 ? 25 : many < 3 ? 56 : 40), K.text(per > 3 ? 11 : many < 3 ? 24 : 16, pip ? (many < 3 ? -14 : -10) : 0, `${THINGS[q]}${per > 3 ? '' : '?'}`, { size: per > 3 ? 14 : many < 3 ? 20 : 17, fill: 'on', w: cwid - (per > 3 ? 29 : 46), lines: 1 }));
            if (used) c.top.append(tick(cwid / 2 - 3, -chei / 2 + 3, 9, said[0][1])); else said.slice(-5).forEach((x, j) => c.top.append(tick((many < 3 ? 24 : 16) + (j - (Math.min(5, said.length) - 1) / 2) * Math.min(many < 3 ? 21 : 17, (cwid - 50) / Math.min(5, said.length)), many < 3 ? 15 : 12, Math.min(many < 3 ? 10 : 8, (cwid - 50) / Math.min(5, said.length) / 2), x[1])));
            c.style.opacity = done || used ? 0.7 : 1;
          });
          return up;
        };
        return {
          async draw(s, prev, q) {
            if (!prev) { K.clear(air); return void paint(s); }
            const [x, y] = chipAt(q), yes = s.heard.at(-1)[1]; K.sfx('tap'); const up = paint({ ...prev, heard: s.heard }); chips[l.chips.indexOf(q)].pop(200);
            speak(x, y - 38, yes ? 'yes' : 'no', yes ? 'sage' : 'rose'); await K.wait(300); paint(s);
            const hit = s.marks.some((m, i) => m !== prev.marks[i]); K.sfx(hit ? (standing(l, s.marks).length < up.length ? 'place' : 'soft') : 'no'); await K.wait(300);
            if (standing(l, s.marks).length === 1) { K.sfx('good'); await cards[standing(l, s.marks)[0]].pop(320); }
            return undefined;
          },
          where: (s, q) => [{ tap: chipAt(q) }],
        };
      };

      // ---- a row of people to split up; every question lays a block on everyone in the group ----
      const split = () => {
        const n = l.nights.length, cw = Math.min(76, (340 - (n - 1) * 8) / n), tall = Math.min(66, cw - 2), base = 323 - tall / 2, up = tall / 2 + 7, room = base - up - 72, scale = 320 / Math.max(l.par * 1.5, 1);
        // Blocks are as tall as three questions for the longest stay allow. Only a very wasteful plan makes them shrink.
        const unitOf = (s) => Math.min(9, room / (Math.max(...l.nights) * 3), room / Math.max(...l.nights.map((w, i) => w * (s.paid[i].length + (s.groups.some((g) => g.length > 1 && g.includes(i)) ? 1 : 0)))));
        const bar = K.g(), mats = K.g(), row = K.g(); stage.append(bar, mats, row, air);
        const place = (s) => { const wide = n * cw + (s.groups.length - 1) * 8, at = []; let x = 180 - wide / 2; s.groups.forEach((g) => { g.forEach((i) => { at[i] = x + cw / 2; x += cw; }); x += 8; }); return at; };
        const folk = l.who.map((who, i) => { const c = K.g(0, base), blocks = K.g(0, -up), top = K.el('g', { class: 'face' }); c.append(blocks, rect(-cw / 2, -up, cw, up + tall / 2 + 57, 'transparent', 10), top); c.blocks = blocks; c.top = top; row.append(c); return K.tap(c, () => act(i), `Person ${i + 1}, ${l.nights[i]} nights`); });
        const btn = K.btn({ x: 180, y: 424, w: 190, label: 'One of these?', on: () => act('go') }); stage.append(btn);
        const mat = (s, at) => { K.clear(mats); s.groups.forEach((g) => { const a = at[g[0]] - cw / 2, w = g.length * cw, one = g.length === 1; mats.append(rect(a, base - up, w, up + tall / 2 + 57, one ? 'sage' : 'well', 14, one ? {} : { stroke: 'line', 'stroke-width': 1.5 })); }); };
        const tops = (s) => folk.forEach((c, i) => {
          const on = s.picks.includes(i), y = tall / 2; K.clear(c.top); c.style.zIndex = 1;
          if (on) c.top.append(rect(-cw / 2 + 2, 2 - up, cw - 4, up + y + 53, 'butter', 12, { stroke: 'ink', 'stroke-width': 3 }));
          const alone = s.groups.some((g) => g.length === 1 && g[0] === i), ink = on || alone ? 'on' : 'ink';
          c.top.append(K.person(l.who[i], 0, 0, tall), K.text(l.nights[i] > 9 ? -10 : -7, y + 23, l.nights[i], { size: 21, weight: 700, fill: ink }), path(`M13 ${y + 15}a8.500 8.500 0 1 0 6 13a7 7 0 0 1-6-13Z`, on || alone ? 'on' : 'ink'));
          c.top.append(K.text(0, y + 44, l.nights[i] === 1 ? 'night' : 'nights', { size: 13, weight: 500, fill: ink }));
        });
        const stacks = (s, unit = unitOf(s)) => folk.forEach((c, i) => { K.clear(c.blocks); s.paid[i].forEach((q, k) => { const h = l.nights[i] * unit; c.blocks.append(rect(-cw / 2 + 5, -(k + 1) * h, cw - 10, Math.max(3, h - 2.5), K.PASTELS[(q + 1) % 6], Math.min(6, h / 3), { stroke: `${K.PASTELS[(q + 1) % 6]}-d`, 'stroke-width': 1 })); });
          const group = s.groups.find((g) => g.includes(i)), h = l.nights[i] * unit, next = group.some((x) => s.picks.includes(x)); // the block this person would pay for the next question
          if (group.length > 1) c.blocks.append(rect(-cw / 2 + 6, -(s.paid[i].length + 1) * h + 1, cw - 12, Math.max(3, h - 4.5), next ? 'butter' : 'none', Math.min(6, h / 3), { stroke: next ? 'butter-d' : 'soft', 'stroke-width': 1.6, 'stroke-dasharray': '4 4', 'fill-opacity': 0.35 }));
        });
        const meter = (s) => { K.clear(bar); let x = 20; bar.append(rect(20, 22, 320, 18, 'well', 9)); const bills = range(s.used).map((q) => sum(s.paid.map((p, i) => (p.includes(q) ? l.nights[i] : 0)))); bills.forEach((b, q) => { const w = Math.min(b * scale, 340 - x); if (w > 1) bar.append(rect(x, 22, w - 1.5, 18, K.PASTELS[(q + 1) % 6], 5)); x += w; }); bar.append(K.line(20 + l.par * scale, 16, 20 + l.par * scale, 46, 'ink', 3), K.text(20 + l.par * scale, 57, 'best', { size: 14, fill: 'soft' })); };
        const paint = (s) => { const at = place(s); folk.forEach((c, i) => c.at(at[i], base)); mat(s, at); tops(s); stacks(s); meter(s); const g = s.groups.find((x) => x.includes(s.picks[0])); btn.set({ dim: !g || g.length === s.picks.length }); };
        return {
          async draw(s, prev, a) {
            if (!prev) { K.clear(air); return paint(s); }
            if (a !== 'go') { K.sfx('tap'); paint(s); await folk[a].pop(140); return undefined; }
            const at = place(prev), group = prev.groups.find((g) => g.includes(prev.picks[0])); K.sfx('place'); stacks(s); meter(s);
            K.float(air, sum(group.map((i) => at[i])) / group.length, base - up - 16 - Math.max(...group.map((i) => s.paid[i].length * l.nights[i] * unitOf(s))), `+${s.bill - prev.bill}`);
            await Promise.all(group.map((i) => folk[i].blocks.enter(240))); K.clear(mats); K.sfx('soft'); const to = place(s); tops(s);
            await Promise.all(folk.map((c, i) => c.move(to[i], base, 260))); paint(s); if (s.groups.every((g) => g.length === 1)) { K.sfx('good'); await K.wait(320); }
            return undefined;
          },
          where: (s, a) => [{ tap: a === 'go' ? [180, 424] : [place(s)[a], base + 20] }],
        };
      };

      // ---- coins and a pair of scales ----
      const weigh = () => {
        const n = l.coins, cols = n > 4 ? Math.ceil(n / 2) : n, gap = Math.min(80, 336 / cols), rows = Math.ceil(n / cols), big = Math.min(31, gap * 0.45);
        const home = (i) => { const r = Math.floor(i / cols), wide = Math.min(cols, n - r * cols); return [180 + ((i % cols) - (wide - 1) / 2) * gap, (rows > 1 ? 55 : 78) + r * 76]; };
        const PANS = { left: 92, right: 268 }, top = 226, panY = 356, small = 21 / big;
        const onPan = (to, k, count, lift = 0) => [PANS[to] + (count < 3 ? (k - (count - 1) / 2) * 44 : ((k % 2) - 0.5) * 44), panY - 24 - (count < 3 ? 0 : Math.floor(k / 2) * 44) + lift];
        const frame = K.g(), beam = K.g(180, top), pans = { left: K.g(0, 0), right: K.g(0, 0) }, money = K.g();
        frame.append(rect(174, top, 12, 158, 'lilac-d', 4), rect(130, top + 154, 100, 12, 'lilac-d', 6)); beam.append(rect(-104, -6, 208, 12, 'lilac', 6), circle(0, 0, 11, 'lilac-d'));
        for (const to of ['left', 'right']) { const x = PANS[to], ax = 180 + (to === 'left' ? -88 : 88); pans[to].append(K.line(ax, top, x - 58, panY, 'line', 2.5), K.line(ax, top, x + 58, panY, 'line', 2.5), path(`M${x - 68} ${panY}H${x + 68}Q${x + 60} ${panY + 22} ${x} ${panY + 22}T${x - 68} ${panY}Z`, 'lilac'), path(`M${x + 20} ${panY}H${x + 68}Q${x + 60} ${panY + 22} ${x} ${panY + 22}Q${x + 18} ${panY + 16} ${x + 20} ${panY}Z`, 'lilac-d')); }
        const zone = (id) => ({ id, x: id === 'table' ? 180 : PANS[id], y: id === 'table' ? 90 : 320, w: id === 'table' ? 340 : 150, h: id === 'table' ? 150 : 110 });
        stage.append(rect(12, 12, 336, rows > 1 ? 164 : 136, 'well', 18), frame, pans.left, pans.right, beam);
        const btn = K.btn({ x: 180, y: 424, w: 160, label: 'Weigh', on: () => act('go') }); stage.append(btn, money, air);
        let now = null;
        const tapTo = (i) => (now.left.includes(i) || now.right.includes(i) ? 'table' : now.left.length <= now.right.length ? 'left' : 'right');
        const coins = range(n).map((i) => {
          const c = K.g(...home(i)), look = K.el('g', { class: 'face' }); c.append(look); c.look = look; money.append(c);
          return K.drag(c, { zones: () => ['table', 'left', 'right'].map(zone), onTap: () => act({ coin: i, to: tapTo(i) }), onDrop: (to) => { const at = now.left.includes(i) ? 'left' : now.right.includes(i) ? 'right' : 'table'; if (at === to || (to !== 'table' && now[to].length >= 4)) return false; act({ coin: i, to }); return true; }, label: `Coin ${i + 1}` });
        });
        const spot = (s, i, lift = { left: 0, right: 0 }) => { for (const to of ['left', 'right']) { const k = s[to].indexOf(i); if (k >= 0) return onPan(to, k, s[to].length, lift[to]); } return home(i); };
        const dress = (s) => coins.forEach((c, i) => {
          const m = s.marks[i], fine = m === 'g', won = suspects(s.marks).length === 1 && !fine, fill = fine ? 'paper' : 'butter'; K.clear(c.look);
          c.look.append(circle(1, 3.5, big, `${fill}-d`), circle(0, 0, big, fill), circle(0, 0, big * 0.76, 'none', { stroke: `${fill}-d`, 'stroke-width': 2 }));
          if (fine) c.look.append(path('M-7 0-2 6 8-6', 'none', { stroke: 'on', 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
          else if (m === 'u') c.look.append(K.text(0, 0, '?', { size: 24, weight: 700, fill: 'on' }));
          else if (l.either) c.look.append(path(m === 'h' ? 'M0 11-10-2H-4V-11H4V-2H10Z' : 'M0-11-10 2H-4V11H4V2H10Z', 'on'));
          else c.look.append(path('M-11 8V-7L-5 0 0-9 5 0 11-7V8Z', 'butter-d', { stroke: 'butter-d', 'stroke-width': 2, 'stroke-linejoin': 'round' }));
          if (won) c.look.append(circle(0, 0, big + 3, 'none', { stroke: 'ink', 'stroke-width': 4 }));
          c.look.style.opacity = fine ? 0.72 : 1; c.style.transition = 'none'; c.style.scale = s.left.includes(i) || s.right.includes(i) ? small : 1;
        });
        const lean = (tilt, ms) => { const d = tilt * 15; beam.style.transition = `rotate ${ms}ms cubic-bezier(.3,1.4,.5,1)`; beam.style.rotate = `${-tilt * 9.500}deg`; return Promise.all([pans.left.move(0, d, ms), pans.right.move(0, -d, ms)]); };
        const paint = (s) => { now = s; dress(s); coins.forEach((c, i) => { const sc = c.style.scale; c.at(...spot(s, i)); c.style.scale = sc; }); beam.style.transition = 'none'; beam.style.rotate = '0deg'; pans.left.at(0, 0); pans.right.at(0, 0); btn.set({ dim: !s.left.length || s.left.length !== s.right.length }); };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            if (a !== 'go') {
              now = s; K.sfx('place'); btn.set({ dim: !s.left.length || s.left.length !== s.right.length }); coins.forEach((c, i) => { c.style.scale = s.left.includes(i) || s.right.includes(i) ? small : 1; });
              await Promise.all(coins.map((c, i) => { const [x, y] = spot(s, i); return Math.hypot(c.x0 - x, c.y0 - y) > 1 ? c.move(x, y, 200) : null; })); return undefined;
            }
            now = s; K.sfx('soft'); const d = s.tilt * 15, lift = { left: d, right: -d };
            await Promise.all([lean(s.tilt, 280), ...[...prev.left, ...prev.right].map((i) => coins[i].move(...spot(prev, i, lift), 280))]);
            speak(180, 268, s.tilt ? (s.tilt > 0 ? 'left is heavier' : 'right is heavier') : 'level', 'butter'); await K.wait(220); dress({ ...s, left: prev.left, right: prev.right }); K.sfx('place'); await K.wait(170);
            coins.forEach((c) => { c.style.scale = 1; }); await Promise.all([lean(0, 200), ...coins.map((c, i) => c.move(...home(i), 210))]); paint(s);
            if (suspects(s.marks).length === 1) { K.sfx('good'); await coins[suspects(s.marks)[0]].pop(300); }
            return undefined;
          },
          where: (s, a) => (a === 'go' ? [{ tap: [180, 424] }] : (now = s, tapTo(a.coin) === a.to) ? [{ tap: spot(s, a.coin) }] : [{ drag: [spot(s, a.coin), a.to === 'table' ? home(a.coin) : [PANS[a.to], 320]] }]),
        };
      };

      // ---- doors with a bell that also rings for some honest people ----
      const doors = () => {
        const n = l.doors.length, top = 66, h = Math.min(176, (450 - top) / n), names = ['Shop door', 'House door', 'Café door'], y = (i) => top + h * (i + 0.5) + ((450 - top) - h * n) / 2;
        const shelf = K.g(180, 34); stage.append(shelf);
        const cards = l.doors.map((_, i) => { const c = K.g(180, y(i)), body = K.el('g', { class: 'face' }); c.append(body); c.body = body; stage.append(c); return K.tap(c, () => act(i), names[i]); }); stage.append(air);
        const per = 10, down = Math.min(27, (h - 23) / Math.ceil(Math.max(...l.doors.map((g) => g.n)) / per)), big = Math.min(1.3, down / 18.5), headAt = (g, i) => { const rows = Math.ceil(g.n / per), r = Math.floor(i / per); return [-50 + (i % per) * 21.5, (r - (rows - 1) / 2) * down + 1]; };
        const head = (x, y0, fill, deep) => K.el('g', { transform: `translate(${x} ${y0}) scale(${big})` }, path('M-7 8.500Q-7 1 0 1T7 8.500Z', deep), circle(0, -3, 4.8, fill, { stroke: deep, 'stroke-width': 1.2 }));
        const paint = (s) => {
          K.clear(shelf); const w = Math.min(46, 226 / l.goal), have = sum(s.found);
          for (let k = 0; k < l.goal; k++) { const x = (k - (l.goal - 1) / 2) * w; shelf.append(circle(x, 0, 19, k < have ? 'butter' : 'well', k < have ? {} : { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 5' })); if (k < have) shelf.append(K.art('cup', x, 0, 27)); }
          l.doors.forEach((g, i) => {
            const c = cards[i], seen = s.found[i] + s.honest[i], out = seen === g.real + g.wrong, open = l.step === 0 || seen > 0, b = c.body; K.clear(b);
            b.append(rect(-168, -h / 2 + 7, 336, h - 9, 'paper-d', 16), rect(-168, -h / 2 + 3, 336, h - 9, 'paper', 16), rect(-162, -h / 2 + 9, 88, h - 21, ['peach', 'sky', 'lilac'][i], 12));
            b.append(K.art('bell', -142, -h * 0.2, 28), K.text(-102, -h * 0.2 - 8, `1 in ${g.odds}`, { size: 15, weight: 700, fill: 'on' }), K.text(-102, -h * 0.2 + 9, 'wrong', { size: 14, weight: 500, fill: 'on' }), K.art('cup', -141, h * 0.2 - 2, 28), K.text(-102, h * 0.2 - 9, g.real, { size: 17, weight: 700, fill: 'on' }), K.text(-102, h * 0.2 + 8, 'taken', { size: 14, weight: 500, fill: 'on' }));
            const checked = g.rings.slice(0, seen); let f = 0, bad = 0; const real = checked.map(() => { const hit = f < g.real && bad >= billFor(g, f + 1); if (hit) f++; else bad++; return hit; });
            for (let k = 0; k < g.n; k++) { const [x, yy] = headAt(g, k), at = checked.indexOf(k), rings = open && g.rings.includes(k); if (at >= 0 && real[at]) b.append(circle(x, yy, 10 * big, 'butter'), K.art('cup', x, yy, 17 * big)); else if (at >= 0) b.append(head(x, yy, 'rose', 'rose-d'), path(`M${x - 2.5 * big} ${yy - 1.2 * big}Q${x} ${yy - 3.6 * big} ${x + 2.5 * big} ${yy - 1.2 * big}`, 'none', { stroke: 'on', 'stroke-width': 1.4 })); else b.append(rings ? head(x, yy, 'butter', 'on') : head(x, yy, 'paper-d', 'paper-d')); }
            c.style.opacity = out ? 0.5 : 1;
          });
        };
        return {
          async draw(s, prev, i) {
            if (!prev) { K.clear(air); return paint(s); }
            const g = l.doors[i], k = g.rings[prev.found[i] + prev.honest[i]], [x, yy] = headAt(g, k), first = prev.found[i] + prev.honest[i] === 0;
            if (first && l.step) { K.sfx('coin'); await cards[i].pop(200); }
            K.sfx(s.last.real ? 'good' : 'no'); paint(s); speak(180 + x, y(i) + yy - 34, s.last.real ? 'cup' : 'honest', s.last.real ? 'butter' : 'rose'); await K.wait(320);
            if (s.last.real) await shelf.pop(220); return undefined;
          },
          where: (s, i) => [{ tap: [180, y(i)] }],
        };
      };
      return { ask: faces, split, weigh, door: doors }[l.kind]();
    },
  });
}
})();
