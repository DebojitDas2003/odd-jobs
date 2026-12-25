// Maple Row
(() => {
// Lost Key: look in as few places as possible. The board never lets you get lucky, so only a good plan pays.
{
  const { ODD } = globalThis;
  const PLACES = [[7, 15, 31, 31], [8, 16, 32, 32], [15, 23, 31, 31], [6, 10, 15, 21], [15, 15, 31, 31]];
  const halves = (n) => Math.ceil(Math.log2(n)); // looks needed to pin down one of n
  const drops = (n, jars) => { // drops needed to pin down one of n shelves with this many jars
    const reach = (d, j) => (d === 0 || j === 0 ? 0 : reach(d - 1, j - 1) + reach(d - 1, j) + 1);
    let k = 0; if (n > 0 && jars < 1) return Infinity;
    while (reach(k, jars) < n) k++;
    return k;
  };
  const trips = (parcels, size) => { let t = 1, room = size; for (const p of parcels) { if (p > size) return Infinity; if (p > room) { t++; room = size; } room -= p; } return t; };

  ODD.job({
    id: 'key', hidden: true,
    facets: [
      { nudge: 'Open the one in the middle.', aha: (l) => `${l.n} drawers, ${l.par} peeks. Each peek threw half of them away.`,
        term: 'Binary search', idea: 'When things are in order, looking in the middle rules out half of what is left. A thousand items take ten looks, a million take twenty.',
        formula: 'looks ≈ log₂ n', use: 'Finding a row through a database index, a word in a sorted list, or a version in a release history.',
        breaks: 'It returns nonsense when the list is not actually sorted, or is sorted by a different rule than the one you compare with. Check the sort order first.' },
      { nudge: 'A sour one means the first sour one is there or earlier.', aha: (l) => `${l.par} sips instead of ${l.n}. You closed in on the exact spot it turned.`,
        term: 'Bisecting for the first failure', idea: 'If everything before a point is fine and everything after it is broken, test the middle and keep the half that holds the change.',
        formula: 'tests = ⌈log₂ n⌉', use: 'git bisect finds the commit that broke a build. The same trick finds the first bad row in a file or the first bad day in a log.',
        breaks: 'It misleads you when the fault comes and goes. One flaky test sends you into the wrong half, so repeat a doubtful result before trusting it.' },
      { nudge: 'Guess how far along that number should be.', aha: 'You went straight to the right area, because the numbers were evenly spread.',
        term: 'Interpolation search', idea: 'When values are spread evenly, the value itself tells you where to look. You open a phone book near the end for a name with W.',
        formula: 'looks ≈ log₂ log₂ n', use: 'Jumping to a time in a log file, or seeking in a video by its timestamp.',
        breaks: 'It gets slow when values bunch up. If most entries share the same few values, go back to halving.' },
      { nudge: 'Take a big step first, then a smaller one each time.', aha: (l) => `First step ${l.par}, then ${l.par - 1}, then ${l.par - 2}. A broken jar never left you short.`,
        term: 'Search with limited failures', idea: 'When a failed test costs you something, halving is too risky. Shrinking steps balance the tests spent before and after the first failure.',
        formula: 'k(k + 1) / 2 ≥ n', use: 'Raising load on a live service step by step, or finding a safe limit when each crash hurts.',
        breaks: 'Plain halving can burn every spare on the first two tests. Count how many failures you can afford before choosing a step.' },
      { nudge: 'Try a middle size. Too small rules out every smaller one.', aha: (l) => `You tested ${l.n} sizes with ${l.par} tries or fewer, by halving what was left.`,
        term: 'Binary search on the answer', idea: 'If a size works then every bigger size works too. So you can halve the range of possible answers, even when no list exists.',
        formula: 'tries ≈ log₂(range)', use: 'Finding the smallest server size, batch size or time limit that still does the job.',
        breaks: 'It only works when yes stays yes. If a bigger setting can fail again, the halves you threw away may hold the answer.' },
    ],
    goal: (l) => [`Find key ${l.target}. The numbers go up.`, 'Find the first sour bottle.', `Find key ${l.target}. The numbers are evenly spread.`,
      'Find the highest shelf a jar survives. You have two jars.', `Find the smallest van that does it in ${l.trips} trips.`][l.facet],

    make(rng, f, step) {
      const n = PLACES[f][step], level = { n, side: rng.int(0, 1) };
      if (f === 0) { level.target = rng.int(300, 700); level.par = halves(n + 1); }
      if (f === 1) level.par = halves(n);
      if (f === 2) {
        const gap = rng.int(9, 24), start = rng.int(1, 30);
        level.vals = Array.from({ length: n }, (_, i) => start + i * gap + (step ? rng.int(-3, 3) : 0));
        level.at = rng.pick([...Array(n).keys()].filter((i) => i > 1 && i < n - 2 && Math.abs(i - (n - 1) / 2) > n / 6 && i % 4 !== 3));
        level.target = level.vals[level.at]; level.par = 2; level.noUndo = true;
      }
      if (f === 3) level.par = drops(n, 2);
      if (f === 4) {
        for (;;) {
          level.trips = rng.int(3, 4); level.parcels = Array.from({ length: 6 + step }, () => rng.int(2, n > 20 ? 9 : 5));
          let at = 1; while (trips(level.parcels, at) > level.trips) at++;
          if (at > n * 0.4 && at < n * 0.8) { level.at = at - 1; break; }
        }
        level.par = halves(n); level.noUndo = true;
      }
      return level;
    },
    init: (l) => ({ lo: 0, hi: l.facet === 3 ? l.n : l.n - 1, seen: {}, used: 0, jars: 2, found: false, last: null }),

    // An action is the number of the place to look in.
    act(l, s, i) {
      if (typeof i !== 'number' || i < 0 || i >= l.n || s.seen[i] !== undefined) return s;
      const f = l.facet, t = { ...s, seen: { ...s.seen }, used: s.used + 1, last: i };
      if (f === 3) { // lo is the highest shelf known safe, hi the highest that could still be safe
        const shelf = i + 1; if (shelf <= s.lo || shelf > s.hi) return s;
        const ifBreaks = 1 + drops(shelf - 1 - s.lo, s.jars - 1), ifSafe = 1 + drops(s.hi - shelf, s.jars);
        const breaks = ifBreaks > ifSafe || (ifBreaks === ifSafe && l.side === 1);
        t.seen[i] = breaks ? 'broke' : 'safe';
        if (breaks) { t.hi = shelf - 1; t.jars--; } else t.lo = shelf;
        t.found = t.lo === t.hi;
        return t;
      }
      if (i < s.lo || i > s.hi) return s;
      const left = i - s.lo, right = s.hi - i; // what stays if the answer lies to that side
      if (f === 1 || f === 4) {
        const yes = f === 4 ? i >= l.at : left + 1 > right || (left + 1 === right && l.side === 1);
        t.seen[i] = yes ? 'yes' : 'no';
        if (yes) t.hi = i; else t.lo = i + 1;
        t.found = t.lo === t.hi;
        return t;
      }
      if (f === 2) t.seen[i] = l.vals[i];
      else if (s.lo === s.hi) t.seen[i] = l.target;
      else {
        // The key slips into the bigger side, and the number shown always agrees with every number seen so far.
        const goesLeft = left > right || (left === right && l.side === 1);
        const beyond = goesLeft ? (s.seen[s.hi + 1] ?? 999) : (s.seen[s.lo - 1] ?? 1), part = (goesLeft ? left : right) / (left + right + 1);
        t.seen[i] = Math.round(l.target + (beyond - l.target) * part * 0.9 + (goesLeft ? 1 : -1));
      }
      if (t.seen[i] === l.target) { t.found = true; t.at = i; } else if (t.seen[i] > l.target) t.hi = i - 1; else t.lo = i + 1;
      return t;
    },
    status(l, s) {
      const what = ['peek', 'sip', 'peek', 'drop', 'try'][l.facet], many = what === 'try' ? 'tries' : `${what}s`;
      const lost = !s.found && (s.used >= l.par + (l.facet === 2 ? 2 : 3) || s.jars === 0), over = s.found || lost, spend = s.used + (over ? 0 : 1);
      return { over, won: s.found, tips: lost ? 0 : Math.max(1, 3 - Math.max(0, spend - l.par)), text: `${s.used} ${s.used === 1 ? what : many}, ${l.facet === 2 || l.facet === 4 ? `${l.par} is plenty` : `best is ${l.par}`}`,
        why: s.jars === 0 ? 'Both jars broke before you knew. Take smaller steps.' : `Out of ${many}. Rule out more with each one.` };
    },
    solve(l, s = this.init(l)) {
      const moves = [];
      while (!this.status(l, s).over) {
        let i = Math.floor((s.lo + s.hi) / 2);
        if (l.facet === 3) { const k = drops(s.hi - s.lo, s.jars); i = s.jars === 1 ? s.lo : Math.min(s.hi, s.lo + k) - 1; }
        if (l.facet === 2) { // slide along the straight line between the nearest numbers seen
          const gap = (l.vals[l.n - 1] - l.vals[0]) / (l.n - 1), a = s.lo ? [s.lo - 1, s.seen[s.lo - 1]] : [0, l.vals[0]];
          i = Math.max(s.lo, Math.min(s.hi, a[0] + Math.round((l.target - a[1]) / gap)));
        }
        const next = this.act(l, s, i); if (next === s) return null;
        moves.push(i); s = next;
      }
      return s.found ? moves : null;
    },
    // The obvious way: one after another. For evenly spread numbers it is plain halving.
    naive(l) {
      if (l.facet !== 2) return [...Array(l.n).keys()];
      const moves = []; let s = this.init(l);
      while (!this.status(l, s).over) { const i = Math.floor((s.lo + s.hi) / 2); moves.push(i); s = this.act(l, s, i); }
      return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, cols = l.n <= 8 ? 4 : l.n <= 16 ? 5 : 7, few = l.n <= 8, cw = Math.min(few ? 84 : 68, 340 / cols), rows = Math.ceil(l.n / cols), room = [f === 4 ? 160 : 128, f === 2 ? 430 : 450];
      // Few drawers are drawn large, and the block sits in the middle of the space it has.
      const ch = Math.min(cw * 1.25, (room[1] - room[0]) / rows), top = room[0] + Math.min(24, (room[1] - room[0] - ch * rows) / 2);
      const across = (i) => (few && i >= cols * (rows - 1) ? l.n - cols * (rows - 1) : Math.min(cols, l.n));
      const spot = (i) => [180 + ((i % cols) - (across(i) - 1) / 2) * cw, top + ch * (Math.floor(i / cols) + 0.5)];
      const head = K.g(), wall = K.g(); stage.append(head, wall);
      const face = ['paper', 'sky', 'paper', 'paper', 'peach'][f], name = ['Drawer', 'Bottle', 'Drawer', 'Shelf', 'Van size'][f];
      const cells = Array.from({ length: l.n }, (_, i) => {
        const [x, y] = spot(i), t = K.tile({ x, y, w: cw - 6, h: ch - 10, fill: face, r: 9, size: few ? 21 : 16 });
        wall.append(K.tap(t, () => act(i), `${name} ${i + 1}`));
        return t;
      });

      function paintHead(s) {
        K.clear(head);
        if (f === 0 || f === 2) head.append(K.art('ticket', 180, 58, 124), K.text(168, 58, l.target, { size: 32, weight: 700, fill: 'on' }));
        if (f === 2) {
          const [ax, ay] = spot(0), [bx, by] = spot(l.n - 1);
          head.append(K.text(ax, ay - ch / 2 - 8, l.vals[0], { size: 15, fill: 'soft' }), K.text(bx, by + ch / 2 + 8, l.vals[l.n - 1], { size: 15, fill: 'soft' }));
        }
        if (f === 1) head.append(K.art('jar', 140, 50, 66), K.art('jar', 220, 50, 66), K.text(140, 100, 'fresh', { size: 16, fill: 'soft' }), K.text(220, 100, 'then sour', { size: 16, fill: 'soft' }), K.path('M168 50H192M185 43l7 7-7 7', 'none', { stroke: 'soft', 'stroke-width': 3 }));
        if (f === 3) [0, 1].forEach((j) => { const a = K.g(144 + j * 72, 62, K.art('jar', 0, 0, 74)); a.style.opacity = j < s.jars ? 1 : 0.18; head.append(a); });
        if (f === 4) {
          // The parcels in a row, coloured by the trip they would go on with the last size tried.
          const size = s.last === null ? null : s.last + 1, sum = l.parcels.reduce((a, b) => a + b, 0), unit = 324 / (sum + (l.parcels.length - 1) * 0.35), need = size && trips(l.parcels, size);
          let x = 18, trip = 0, room = size;
          for (const p of l.parcels) {
            if (size && p > room) { trip++; room = size; } if (size) room -= p;
            const w = p * unit; head.append(K.rect(x, 46, w, 48, size && need < Infinity ? K.PASTELS[trip % 6] : 'paper', 6), K.text(x + w / 2, 70, p, { size: 17, fill: 'on' })); x += w + unit * 0.35;
          }
          head.append(K.text(180, 24, !size ? 'Parcels go in this order' : need === Infinity ? `One parcel will not fit in size ${size}` : `Size ${size} takes ${need} trips`, { size: 17, fill: 'ink' }), K.text(180, 134, 'Van sizes', { size: 16, fill: 'soft' }));
        }
      }
      function paint(s) {
        paintHead(s);
        const home = f === 3 ? s.lo - 1 : f === 1 || f === 4 ? s.lo : s.at;
        cells.forEach((t, i) => {
          const v = s.seen[i], out = f === 3 ? i + 1 <= s.lo || i + 1 > s.hi : i < s.lo || i > s.hi, pinned = s.found && i === home;
          const look = { art: undefined, label: undefined };
          if (pinned && (f === 0 || f === 2)) look.art = 'key';
          else if (f === 3 || f === 4) look.label = i + 1;
          else if (v === undefined) { if (f === 1) look.art = 'jar'; } else look.label = f === 1 ? (v === 'yes' ? 'sour' : 'fresh') : v;
          const fill = pinned ? (f === 0 || f === 2 ? 'sage' : 'butter') : v === undefined ? face : f === 1 ? (v === 'yes' ? 'butter' : 'sage') : f === 4 ? (v === 'yes' ? 'sage' : 'rose') : f === 3 ? (v === 'safe' ? 'sage' : 'rose') : 'lilac';
          t.set({ ...look, fill, mark: pinned ? 'pick' : undefined, dim: out && !pinned });
          if (look.art === undefined && look.label === undefined) t.firstChild.append(K.rect(-7, 2, 14, 5, 'paper-d', 2.5));
        });
      }
      return {
        async draw(s, prev, i) {
          if (!prev) return paint(s);
          K.sfx(s.found ? 'good' : s.seen[i] === 'broke' ? 'no' : 'place');
          paint(s);
          if (s.seen[i] === 'broke') await cells[i].shake(); else await cells[i].pop();
          if (s.found) await K.wait(420);
          return undefined;
        },
        where: (s, i) => [{ tap: spot(i) }],
      };
    },
  });
}
})();
(() => {
// Plate Stack: only the top of a pile can be moved, so what goes down last comes back first.
{
  const { ODD } = globalThis;
  const FILLS = ['rose', 'sky', 'butter', 'sage', 'lilac', 'peach', 'paper-d'], GUEST = -1;
  const top = (p) => p[p.length - 1], sum = (a) => a.reduce((x, y) => x + y, 0);

  // ---- ideas 1 and 3: piles and waiting guests ---------------------------------------------------
  const wanted = (l, s) => (l.facet === 0 ? l.want[s.out] : l.events[s.at] === GUEST ? s.out : undefined);
  const turn = (l, id) => (l.facet === 0 ? l.want.indexOf(id) : id); // when this plate is asked for
  // A waiting guest takes the plate the moment it is on top, and the next one steps up.
  const serve = (l, s) => {
    for (;;) {
      const id = wanted(l, s), p = id === undefined ? -1 : s.piles.findIndex((x) => top(x) === id);
      if (p < 0) return s;
      s = { ...s, piles: s.piles.map((x, i) => (i === p ? x.slice(0, -1) : x)), out: s.out + 1, at: s.at + 1 };
    }
  };
  const lift = (l, s, from, to) => {
    const fresh = l.facet === 2 && l.events[s.at] >= 0; // the hands are full until the new plate is down
    if (!s.piles[to] || from === to || (from === GUEST) !== fresh || (!fresh && !s.piles[from]?.length)) return s;
    const id = fresh ? l.events[s.at] : top(s.piles[from]);
    const piles = s.piles.map((x, i) => (i === from ? x.slice(0, -1) : i === to ? [...x, id] : x));
    return serve(l, { ...s, piles, at: s.at + (fresh ? 1 : 0), lifts: s.lifts + (fresh ? 0 : 1), most: fresh ? s.most : { ...s.most, [id]: (s.most[id] ?? 0) + 1 } });
  };
  // Fewest lifts from here. A plate lying on one that is wanted sooner has to be lifted at least once.
  const plan = (l, start) => {
    const stuck = (s) => sum(s.piles.map((p) => { let soon = Infinity, k = 0; for (const id of p) { const t = turn(l, id); if (t > soon) k++; else soon = t; } return k; }));
    const rows = [], seen = new Set(), put = (s, g, via, a) => { (rows[g + stuck(s)] ??= []).push({ s, g, via, a }); };
    put(start, 0);
    for (let f = 0; f < rows.length; f++) while (rows[f]?.length) {
      const c = rows[f].pop(), k = `${c.s.piles.join('|')}/${c.s.at}`; if (seen.has(k)) continue; seen.add(k);
      if (c.s.out === l.n) { const moves = []; for (let x = c; x.via; x = x.via) moves.unshift(x.a); return { lifts: c.g, moves }; }
      const fresh = l.facet === 2 && l.events[c.s.at] >= 0;
      for (const from of fresh ? [GUEST] : c.s.piles.keys()) for (const to of c.s.piles.keys()) { const t = lift(l, c.s, from, to); if (t !== c.s) put(t, c.g + (fresh ? 0 : 1), c, { from, to }); }
    }
    return { lifts: Infinity, moves: null };
  };
  // Dig for the wanted plate and put what is in the way on the pile that `choose` names.
  const dig = (l, s, choose) => {
    const moves = [];
    while (s.out < l.n) {
      const fresh = l.facet === 2 && l.events[s.at] >= 0, from = fresh ? GUEST : s.piles.findIndex((p) => p.includes(wanted(l, s)));
      const a = { from, to: choose(s, s.piles.map((_, i) => i).filter((i) => i !== from), from) }; moves.push(a); s = lift(l, s, a.from, a.to);
    }
    return moves;
  };
  const lowest = (s, free) => free.slice().sort((a, b) => s.piles[a].length - s.piles[b].length || a - b)[0];
  // Idea 3: one pile takes in, the other hands out and is only filled again when it is empty.
  const inAndOut = (l, s) => { const takes = l.piles[0].length ? 0 : 1; return dig(l, s, (_, free, from) => (from === GUEST ? takes : free[0])); };
  const nextDoor = (s, free, from) => free.find((i) => i > from) ?? free[0];
  // On a pile where nothing is wanted sooner, as snugly as it fits; if there is none, where the first one wanted comes latest.
  const later = (l) => (s, free, from) => {
    const soon = (i) => Math.min(Infinity, ...s.piles[i].map((id) => turn(l, id))), me = turn(l, top(s.piles[from]));
    return free.slice().sort((a, b) => (soon(b) > me) - (soon(a) > me) || (soon(a) > me ? soon(a) - soon(b) : soon(b) - soon(a)))[0];
  };

  // ---- idea 2: dishes and their lids. +3 is dish 3, -3 is its lid ----------------------------------
  const heads = (l, s) => l.belts.map((b, i) => b[s.at[i]]);
  // A lid drops on by itself when its dish is on top. The lid of a binned dish is taken away.
  const cover = (l, s) => {
    for (;;) {
      const i = heads(l, s).findIndex((t) => t < 0 && (s.binned.includes(-t) || top(s.pile) === -t)); if (i < 0) return s;
      const fits = top(s.pile) === -l.belts[i][s.at[i]];
      s = { ...s, at: s.at.map((x, j) => (j === i ? x + 1 : x)), pile: fits ? s.pile.slice(0, -1) : s.pile, shut: s.shut + (fits ? 1 : 0) };
    }
  };
  const jammed = (l, s) => !heads(l, s).some((t) => t > 0) && s.pile.length > 0;
  const feed = (l, s, a) => {
    if (a === 'bin') return jammed(l, s) ? cover(l, { ...s, pile: s.pile.slice(0, -1), binned: [...s.binned, top(s.pile)] }) : s;
    const t = l.belts[a]?.[s.at[a]]; if (!(t > 0)) return s;
    return cover(l, { ...s, at: s.at.map((x, j) => (j === a ? x + 1 : x)), pile: [...s.pile, t] });
  };
  const belowBin = (l, s, memo = new Map()) => { // fewest dishes binned from here, with the moves
    if (s.shut + s.binned.length === l.n) return { bins: 0, moves: [] };
    const k = `${s.at}/${s.pile}/${s.binned}`; if (memo.has(k)) return memo.get(k);
    let best = { bins: Infinity, moves: null };
    for (const a of jammed(l, s) ? ['bin'] : l.belts.map((_, i) => i)) {
      const t = feed(l, s, a); if (t === s) continue;
      const r = belowBin(l, t, memo), bins = r.bins + (a === 'bin' ? 1 : 0); if (bins < best.bins) best = { bins, moves: [a, ...r.moves] };
      if (!best.bins) break;
    }
    memo.set(k, best); return best;
  };
  // How often blind luck would close them all.
  const luck = (l, s) => { if (s.shut === l.n) return 1; if (jammed(l, s)) return 0; const go = l.belts.map((_, i) => feed(l, s, i)).filter((t) => t !== s); return sum(go.map((t) => luck(l, t))) / go.length; };

  // ---- idea 4: birds on piles ---------------------------------------------------------------------
  // The hops one bird makes: it skips ahead wherever a bird that looks the same way already knows.
  const look = (l, sees, i) => {
    const d = l.dirs[i], inside = (j) => j >= 0 && j < l.n, path = []; let j = i + d;
    while (inside(j)) { path.push(j); if (l.tall[j] > l.tall[i]) return { path, to: j }; j = l.dirs[j] === d && sees[j] !== null ? (sees[j] === GUEST ? Infinity : sees[j]) : j + d; }
    return { path, to: GUEST };
  };
  // Those furthest ahead first, so that everybody else can use what they found.
  const ahead = (l) => l.tall.map((_, i) => i).sort((a, b) => (l.dirs[a] !== l.dirs[b] ? l.dirs[b] - l.dirs[a] : (b - a) * l.dirs[a]));
  const least = (l) => { const sees = l.tall.map(() => null), hops = []; for (const i of ahead(l)) { const r = look(l, sees, i); sees[i] = r.to; hops[i] = r.path.length; } return hops; };

  // ---- idea 5: a dish made of dishes ----------------------------------------------------------------
  const inside = (l, x, a) => { for (; x !== GUEST; x = l.nodes[x].up) if (x === a) return true; return false; };
  const open = (l, s, x) => l.nodes[x] && !l.nodes[x].parts.length && !s.used.includes(x) && (!s.pile.length || inside(l, x, l.nodes[top(s.pile)].up));
  const cook = (l, s, x) => {
    if (!open(l, s, x)) return s;
    let pile = [...s.pile, x]; const used = [...s.used, x], peak = Math.max(s.peak, pile.length);
    for (let up = l.nodes[x].up; up !== GUEST && l.nodes[up].parts.every((p) => pile.includes(p)); up = l.nodes[up].up) { pile = [...pile.slice(0, -l.nodes[up].parts.length), up]; used.push(up); }
    return { ...s, pile, used, peak };
  };
  // Finishing dish x from here: how high its own part of the pile gets, and the moves. A dish already begun is finished first,
  // then the parts that need the most room, because every finished part waits underneath the next. `rank` can ask for another order.
  const finish = (l, s, x, rank = (a, b) => b.high - a.high) => {
    const { parts } = l.nodes[x]; if (!parts.length) return { high: 1, moves: [x] };
    const left = parts.filter((p) => !s.used.includes(p)), done = parts.length - left.length;
    const todo = left.map((p) => ({ begun: s.used.some((u) => inside(l, u, p)), ...finish(l, s, p, rank) })).sort((a, b) => b.begun - a.begun || rank(a, b));
    return { high: Math.max(...todo.map((t, i) => done + i + t.high)), moves: todo.flatMap((t) => t.moves) };
  };
  const lowPile = (l, s) => { if (s.pile[0] === 0) return { peak: s.peak, moves: [] }; const { high, moves } = finish(l, s, 0); return { peak: Math.max(s.peak, high), moves }; };
  const inOrder = (l, first) => { // finish each dish with its parts in the order given by `first`
    const walk = (x) => (l.nodes[x].parts.length ? l.nodes[x].parts.slice().sort(first).flatMap(walk) : [x]); return walk(0);
  };
  const width = (l, x) => (l.nodes[x].parts.length ? sum(l.nodes[x].parts.map((p) => width(l, p))) : 1);

  const lifts = (s) => `${s.lifts} ${s.lifts === 1 ? 'lift' : 'lifts'}`;
  const FOOD = ['bread', 'jar', 'drop', 'cup', 'flower', 'basket', 'bush', 'bag'];
  const START = {
    0: (l) => ({ piles: l.piles, out: 0, at: 0, lifts: 0, most: {} }), 1: (l) => ({ at: l.belts.map(() => 0), pile: [], binned: [], shut: 0 }),
    2: (l) => ({ piles: l.piles, out: 0, at: 0, lifts: 0, most: {} }), 3: (l) => ({ sees: l.tall.map(() => null), hops: 0 }), 4: () => ({ pile: [], used: [], peak: 0 }),
  };

  const job = {
    id: 'plates',
    facets: [
      { nudge: 'Who eats after this guest? Do not bury that plate.', aha: (l, s) => `${lifts(s)}. Whatever you put down last is the first you can reach.`,
        term: 'Stack: last in, first out', idea: 'A stack only hands back the newest thing. To reach an older one you must take off everything above it. So put down first what you will need last.',
        formula: 'push and pop: one step each', use: 'Undo history, screens you can go back through in an app, and the bookkeeping behind nested function calls.',
        breaks: 'Work comes back newest first. If old jobs wait for ever while new ones fly through, someone used a stack where a queue was needed.' },
      { nudge: 'See which lid is next. Its dish must be on top by then.', aha: 'The last dish put down is the first one that a lid can reach.',
        term: 'Matching pairs with a stack', idea: 'Put every opening on a pile. Each closing must match the one on top, because the last one opened has to close first. At the end the pile must be empty.',
        formula: 'every closer matches the top, and nothing is left', use: 'Checking brackets in an editor, parsing JSON and HTML, and closing files or transactions in the reverse of the order they were opened.',
        breaks: 'Unexpected end of input means something was opened and never closed. The line in the message is only where it was noticed, so look further up.' },
      { nudge: 'The newest plate leaves last. Where would it be out of the way?', aha: (l, s) => (Math.max(0, ...Object.values(s.most)) < 2 ? `${l.n} plates, ${lifts(s)}. No plate had to be lifted twice.` : `${l.n} plates, ${lifts(s)}. Moving a pile over turns its order round.`),
        term: 'A queue from two stacks', idea: 'One pile takes what comes in, the other hands out. When the second is empty, tip the first one over onto it. That one flip puts the oldest on top.',
        formula: 'each item crosses over once: O(1) on average', use: 'Queues built from immutable lists, and buffers in pairs, where one side fills up while the other is emptied.',
        breaks: 'Most requests are quick and one now and then pays for the whole flip. Regular spikes in p99 with a calm average point to work saved up like this.' },
      { nudge: 'A bird that already knows can save others a walk.', aha: (l, s) => `${l.n} birds, ${s.hops} hops. A bird that knows its answer lets the others skip ahead.`,
        term: 'Monotonic stack', idea: 'Keep only candidates that can still matter. Once a taller one stands in front, a short one is never the answer for anyone further back, so it is passed once and forgotten.',
        formula: 'on once, off once: O(n), not O(n²)', use: 'Next warmer day, how long a price has been the highest, and the largest rectangle under a chart.',
        breaks: 'Scanning ahead from every item is fine on small tests and crawls on a long row that keeps falling. Time it with 10 times the input: 100 times slower gives it away.' },
      { nudge: 'Which half needs the most room? The table is emptiest at the start.', aha: (l, s) => `The pile never went above ${s.peak}. What is finished early has to wait underneath.`,
        term: 'Call stack depth', idea: 'Work inside work waits on a pile: finished parts and paused calls stay there until the inner job is done, and the last one down carries on first. Room depends on how much waits at once, not on how much work there is.',
        formula: 'room = max(first part, second part + 1)', use: 'Nested calls, folder walks and parsers. Compilers work out the heavier side of a sum first, so that fewer values have to wait.',
        breaks: 'Maximum call stack exceeded means no stopping case, or depth that grows with the input. Find the lines that repeat in the trace, then switch to a loop with your own stack.' },
    ],
    goal: (l) => ['Serve the guests in order. Lift as few plates as you can.', 'Stack the dishes so that every lid lands on its own dish.', 'Serve the plates by number. Lift as few as you can.',
      'Help each bird find the first taller pile. Use few hops.', 'Make the cake. Keep the pile of plates low.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f };
        if (f === 0) {
          l.n = [4, 5, 6, 7][step]; const ids = rng.shuffle([...Array(l.n).keys()]), cut = step < 2 ? l.n : rng.int(3, l.n - 2);
          l.piles = [ids.slice(0, cut), ids.slice(cut), []]; l.want = rng.shuffle(ids);
          if (serve(l, START[0](l)).out) continue;
          l.par = plan(l, START[0](l)).lifts; if (l.par < [2, 3, 4, 5][step] || l.par > 8) continue;
          const by = (choose) => ODD.runLevel(this, l, dig(l, this.init(l), choose)).last.lifts;
          if (step && step < 3 && by(later(l)) > l.par) continue; // the plain form of the trick is enough until the last step
          if (step && [nextDoor, (s, free) => free[0], (s, free) => free[free.length - 1]].some((c) => by(c) <= l.par)) continue;
        }
        if (f === 1) {
          l.n = [3, 5, 6, 7][step]; const line = [], up = [], c = step < 2 ? 2 : 3; let next = 1;
          while (line.length < 2 * l.n) { if (next <= l.n && (!up.length || rng.chance(0.62))) { up.push(next); line.push(next++); } else line.push(-up.pop()); }
          l.belts = Array.from({ length: c }, () => []); for (const t of line) rng.pick(l.belts).push(t);
          if (l.belts.some((b) => b.length < 2 || b.length > 7)) continue;
          l.par = 0; const odds = luck(l, this.init(l)); if (odds > [0.6, 0.35, 0.2, 0.12][step]) continue;
          const by = (rank) => { let s = this.init(l); while (s.shut < l.n && !jammed(l, s)) s = feed(l, s, l.belts.map((_, i) => i).filter((i) => heads(l, s)[i] > 0).sort((a, b) => rank(s, a) - rank(s, b) || a - b)[0]); return s.shut === l.n; };
          const long = (s, i) => l.belts[i].length - s.at[i]; if (step && [(s, i) => -i, long, (s, i) => -long(s, i)].some(by)) continue; // always the right one, the shortest or the longest
        }
        if (f === 2) {
          // Some plates already stand on one pile, in the order they came. From then on somebody is always waiting.
          l.n = [4, 5, 6, 7][step]; l.events = [GUEST]; const k = step === 1 ? 2 : 3, side = rng.int(0, 1), ready = [...Array(k).keys()]; l.piles = side ? [[], ready] : [ready, []]; let made = k, fed = 1;
          while (fed < l.n) { const more = made < l.n && (made - fed < 2 || (made - fed < 4 && rng.chance(0.55))); if (more) l.events.push(made++); else { l.events.push(GUEST); fed++; } }
          l.par = plan(l, this.init(l)).lifts; if (l.par < [2, 2, 3, 4][step]) continue;
          const by = (put) => ODD.runLevel(this, l, dig(l, this.init(l), (s, free, from) => (from === GUEST ? put(s) : free[0]))).last.lifts;
          if (ODD.runLevel(this, l, inAndOut(l, this.init(l))).last.lifts > l.par || step && [(s) => (s.piles[0].length < s.piles[1].length ? 0 : 1), (s) => (s.piles[0].length > s.piles[1].length ? 0 : 1), () => 1 - side].some((put) => by(put) <= l.par)) continue;
        }
        if (f === 3) {
          l.n = 5 + step; l.tall = rng.shuffle([...Array(l.n).keys()].map((x) => x + 1)); l.dirs = l.tall.map(() => (step && rng.chance(0.45) ? -1 : 1));
          if (step && Math.min(l.dirs.filter((d) => d < 0).length, l.dirs.filter((d) => d > 0).length) < [0, 2, 3, 3][step]) continue;
          l.par = sum(least(l)); if (ODD.runLevel(this, l, this.naive(l)).last.hops < l.par + 2) continue;
          if (step && ODD.runLevel(this, l, this.naive(l).reverse()).last.hops <= l.par) continue; // neither end is the right one to start from for everybody
        }
        if (f === 4) {
          l.nodes = []; const kinds = rng.shuffle([0, 1, 2, 3, 4, 5]), food = rng.shuffle([...FOOD.keys()]); let k = 0, e = 0, deep = 0;
          const grow = (many, up, d) => {
            const id = l.nodes.length, me = { up, parts: [], kind: 0 }; l.nodes.push(me); deep = Math.max(deep, d);
            if (many === 1) me.kind = food[e++]; else {
              me.kind = kinds[k++ % 6]; const split = many > 3 && step === 3 && rng.chance(0.4) ? 3 : 2; let left = many;
              for (let p = split; p > 0; p--) { const take = p === 1 ? left : rng.int(1, left - p + 1); left -= take; me.parts.push(grow(take, id, d + 1)); }
            }
            return id;
          };
          grow([3, 5, 7, 8][step], GUEST, 0); l.n = l.nodes.length; if (deep > 4) continue;
          l.par = lowPile(l, this.init(l)).peak; if (l.par < [2, 2, 3, 3][step]) continue;
          if (ODD.runLevel(this, l, this.naive(l)).last.peak <= l.par) continue;
          if (step && ODD.runLevel(this, l, inOrder(l, (a, b) => b - a)).last.peak <= l.par) continue; // nor is it always the right side first
          if (step > 2 && ODD.runLevel(this, l, inOrder(l, (a, b) => width(l, b) - width(l, a))).last.peak <= l.par) continue;
        }
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.tips === 3) continue; }
        return l;
      }
    },
    init: (l) => START[l.facet](l),

    // Actions: { from, to } for piles (from is -1 for a plate that has just come in), a belt number or 'bin', a bird, a food.
    act: (l, s, a) => (l.facet === 1 ? feed(l, s, a) : l.facet === 3 ? (() => {
      if (s.sees[a] !== null) return s;
      const r = look(l, s.sees, a); return { ...s, sees: s.sees.map((x, i) => (i === a ? r.to : x)), hops: s.hops + r.path.length };
    })() : l.facet === 4 ? cook(l, s, a) : a && typeof a === 'object' ? lift(l, s, a.from, a.to) : s),
    status(l, s) {
      const f = l.facet;
      if (f === 1) { const over = s.shut + s.binned.length === l.n, bad = s.binned.length + (over ? 0 : belowBin(l, s).bins); return { over, won: over, tips: Math.max(1, 3 - bad), text: `${s.shut} of ${l.n} covered${s.binned.length ? `, ${s.binned.length} binned` : ''}` }; }
      if (f === 3) { const min = least(l), over = s.sees.every((x) => x !== null), extra = s.hops + sum(min.filter((_, i) => s.sees[i] === null)) - l.par; return { over, won: over, tips: extra <= 0 ? 3 : extra <= 2 ? 2 : 1, text: `${s.hops} ${s.hops === 1 ? 'hop' : 'hops'}, best is ${l.par}` }; }
      if (f === 4) { const over = s.pile[0] === 0, extra = (over ? s.peak : lowPile(l, s).peak) - l.par; return { over, won: over, tips: Math.max(1, 3 - extra), text: `Highest pile ${s.peak}, best is ${l.par}` }; }
      const over = s.out === l.n, extra = s.lifts + (over ? 0 : plan(l, s).lifts) - l.par;
      return { over, won: over, tips: Math.max(1, 3 - extra), text: `${lifts(s)}, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      if (this.status(l, s).tips < 3) return null;
      if (l.facet === 1) return belowBin(l, s).moves;
      if (l.facet === 3) return ahead(l).filter((i) => s.sees[i] === null);
      if (l.facet === 4) return lowPile(l, s).moves;
      const plain = l.facet === 2 ? inAndOut(l, s) : null; // the hint shows the plain method whenever it is still good enough
      return plain && s.lifts + plain.filter((a) => a.from !== GUEST).length <= l.par ? plain : plan(l, s).moves;
    },
    // The obvious way: put it where the pile is lowest, take the left belt first, work from left to right.
    naive(l) {
      if (l.facet === 1) { const moves = []; let s = this.init(l); while (s.shut + s.binned.length < l.n) { const i = heads(l, s).findIndex((t) => t > 0), a = i < 0 ? 'bin' : i; moves.push(a); s = feed(l, s, a); } return moves; }
      if (l.facet === 3) return [...Array(l.n).keys()];
      return l.facet === 4 ? inOrder(l, () => 0) : dig(l, this.init(l), lowest);
    },

    view(K, stage, l, act) {
      const f = l.facet;
      // A small sign on every dish, so that colour is never the only difference.
      const sign = (k, z = 1) => K.el('g', { transform: `scale(${z})` }, [
        () => K.path('M0 7C-11-1-7-8-3-8Q0-8 0-4 0-8 3-8C7-8 11-1 0 7Z', 'on'), () => K.circle(0, 0, 5.5, 'none', { stroke: 'on', 'stroke-width': 3.4 }), () => K.path('M0-9 2.600-3 9-2.400 4.200 2 5.600 8.200 0 5-5.600 8.200-4.200 2-9-2.400-2.600-3Z', 'on'),
        () => K.path('M0-8 9 7H-9Z', 'on'), () => [K.rect(-7, -7, 5, 14, 'on', 2), K.rect(2, -7, 5, 14, 'on', 2)], () => [-9, 0, 9].map((x) => K.circle(x, 0, 3.2, 'on')), () => K.path('M0-8 9 0 0 8-9 0Z', 'on'),
      ][k]());
      // A dish from the side. Its middle is 0,0.
      const dish = (k, w, h, on) => {
        const a = w / 2, t = -h / 2 + 4, b = h / 2, c = FILLS[k] ?? 'paper', d = c === 'paper-d' ? 'line' : `${c}-d`;
        return K.el('g', {}, K.path(`M${4 - a} ${t}H${a - 4}Q${a - 7} ${b - 1} ${a * 0.55} ${b}H${-a * 0.55}Q${7 - a} ${b - 1} ${4 - a} ${t}Z`, c), K.path(`M${a * 0.72} ${t}H${a - 4}Q${a - 7} ${b - 1} ${a * 0.55} ${b}H${a * 0.3}Q${a * 0.68} ${b - 4} ${a * 0.72} ${t}Z`, d),
          K.rect(-a, -h / 2 + 1.500, w, 7, d, 3.5), K.rect(-a, -h / 2, w, 6.500, c === 'paper' ? 'paper-d' : 'paper', 3.2), on === undefined ? K.el('g', { transform: 'translate(0 3)' }, sign(k, Math.min(1, h / 28))) : on);
      };
      const lid = (k, w, h) => { const a = w / 2, c = FILLS[k], d = c === 'paper-d' ? 'line' : `${c}-d`; return K.el('g', {}, K.circle(0, -h * 0.5, 4.5, d), K.path(`M${-a} ${h * 0.4}Q${-a * 0.8} ${-h * 0.45} 0 ${-h * 0.45}T${a} ${h * 0.4}Z`, c), K.path(`M${a * 0.45} ${-h * 0.3}Q${a * 0.88} ${-h * 0.1} ${a} ${h * 0.4}H${a * 0.66}Q${a * 0.68} 0 ${a * 0.45} ${-h * 0.3}Z`, d), K.rect(-a - 2, h * 0.32, w + 4, 5, d, 2.5), K.el('g', { transform: 'translate(0 1)' }, sign(k, Math.min(0.9, h / 34)))); };
      const table = (x, y, w) => K.el('g', {}, K.rect(x, y, w, 15, 'peach-d', 7), K.rect(x, y, w, 10, 'peach', 5));
      const say = (a, node) => act(a).then((ok) => { if (ok === false) node?.shake(); return ok; });

      return [piles, belts, piles, birds, cake][f]();

      // ---- piles on a table, guests in a line ----
      function piles() {
        const two = f === 2, xs = two ? [98, 262] : [66, 180, 294], base = 420, w = two ? 128 : 102, h = two ? [50, 44, 40, 34][l.step] : [52, 46, 40, 36][l.step], shelf = K.g(), line = K.g(), low = K.g(), hand = K.g();
        let now = null, held = null;
        const y = (k) => base - h * (k + 0.5), number = (id, z) => K.text(0, 3.500, id + 1, { size: z, weight: 700, fill: 'on' });
        shelf.append(table(10, base, 340)); stage.append(shelf, low, line, hand);
        xs.forEach((x, i) => { shelf.append(K.rect(x - w / 2, base - 5, w, 6, 'line', 3, { opacity: 0.35 })); low.append(K.tap(K.g(x, 0, K.rect(-w / 2 - 5, 170, w + 10, 270, 'transparent')), () => press(i), `Pile ${i + 1}`)); });
        const plates = Array.from({ length: l.n }, (_, id) => {
          const n = K.g(180, -60, K.rect(-w / 2, -24, w, 48, 'transparent'), two ? dish(id % 6, w, h, number(id, 19)) : dish(id, w, h));
          low.append(n);
          return K.drag(n, { label: two ? `Plate ${id + 1}` : `Plate, ${FILLS[id].replace('-d', '')}`, zones: () => xs.map((x, i) => ({ id: i, x, y: 320, w, h: 240 })), onTap: () => press(home(id)),
            onDrop: (to) => { const from = home(id); if (from === to || from === null) return false; held = null; act({ from, to }).then((ok) => ok === false && paint(now)); return true; } });
        });
        const home = (id) => { const p = now.piles.findIndex((x) => x.includes(id)); return p >= 0 ? p : two && l.events[now.at] === id ? GUEST : null; };
        function press(i) {
          if (i === null || !now || now.out === l.n) return;
          if (two) { const fresh = l.events[now.at] >= 0; if (i === GUEST) return; act(fresh ? { from: GUEST, to: i } : { from: i, to: 1 - i }); return; }
          if (held === null) { if (!now.piles[i].length) return; held = i; K.sfx('tap'); const p = plates[top(now.piles[i])]; low.append(p); p.move(xs[i], y(now.piles[i].length - 1) - 16, 120); return; }
          const from = held; held = null; if (from === i) { K.sfx('soft'); paint(now); } else act({ from, to: i });
        }
        // The line of guests (and of plates still in the kitchen).
        const all = two ? l.events : l.want, gap = two ? 48 : Math.min(80, 336 / l.n), face = two ? 38 : Math.min(62, gap + 2); let guestNo = 0;
        const row = all.map((e, i) => {
          const n = K.g(); line.append(n); n.label = !two || e === GUEST ? guestNo++ : null;
          if (two && e >= 0) n.append(K.el('g', { transform: 'translate(0 4)' }, dish(e % 6, 44, 20, K.text(0, 2.500, e + 1, { size: 14, weight: 700, fill: 'on' }))));
          else n.append(K.person(l.facet * 7 + l.par * 5 + i * 5, 0, 0, face), two ? K.text(0, 32, n.label + 1, { size: 16, weight: 700 }) : K.el('g', { transform: `translate(0 ${face * 0.8})` }, dish(e, gap - 6, 24)));
          return n;
        });
        const seat = K.g(), at0 = (i) => 180 + (i - (l.n - 1) / 2) * gap, desk = 62; line.prepend(seat);
        const lineUp = (s, how) => {
          K.clear(hand); K.clear(seat);
          if (!two) { // everyone keeps their seat: green has eaten, yellow is next
            row.forEach((n, i) => { n.at(at0(i), desk); n.style.opacity = i < s.out ? 0.75 : 1; if (i <= s.out) seat.append(K.rect(at0(i) - gap / 2 + 1.5, desk - face * 0.56, gap - 3, face * 1.58, i < s.out ? 'sage' : 'butter', 12)); });
            return;
          }
          row.forEach((n, i) => { const x = 36 + (i - s.at - 1) * gap; n.style.opacity = x < 30 || x > 350 ? 0 : 1; n[how](x, 34, 200); });
          if (s.out === l.n) { for (let i = 0; i < l.n; i++) { const x = 180 + (i - (l.n - 1) / 2) * gap; hand.append(K.rect(x - gap / 2 + 1.5, 112, gap - 3, 78, 'sage', 12), K.person(l.facet * 7 + l.par * 5 + l.events.map((e, k) => k).filter((k) => l.events[k] === GUEST)[i] * 5, x, 138, 44), K.text(x, 176, i + 1, { size: 17, weight: 700, fill: 'on' })); } return; }
          if (l.events[s.at] === GUEST) hand.append(K.person(l.facet * 7 + l.par * 5 + s.at * 5, 152, 128, 82), K.path('M190 128 202 118V140Z', 'paper'), K.rect(199, 102, 56, 48, 'paper', 14), K.text(227, 126, s.out + 1, { size: 28, weight: 700, fill: 'on' }));
        };
        const paint = (s) => {
          now = s; held = null; lineUp(s, 'at');
          plates.forEach((p) => { p.style.opacity = 0; p.style.pointerEvents = 'none'; p.at(180, -60); });
          s.piles.forEach((pile, i) => pile.forEach((id, k) => { const p = plates[id]; low.append(p); p.at(xs[i], y(k)); p.style.opacity = 1; p.style.pointerEvents = k === pile.length - 1 ? '' : 'none'; }));
          const id = two ? l.events[s.at] : GUEST; if (id >= 0) { const p = plates[id]; low.append(p); p.at(180, 132); p.style.opacity = 1; p.style.pointerEvents = ''; }
        };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            // Follow the rules one step at a time: put the plate down, then let the guests take theirs.
            const id = a.from === GUEST ? l.events[prev.at] : top(prev.piles[a.from]), p = plates[id], piles0 = prev.piles.map((x, i) => (i === a.from ? x.slice(0, -1) : i === a.to ? [...x, id] : x));
            let at = { ...prev, piles: piles0, at: prev.at + (a.from === GUEST ? 1 : 0) }; now = s; low.append(p);
            K.sfx(a.from === GUEST ? 'place' : 'tap'); await p.move(xs[a.to], y(piles0[a.to].length - 1), 210);
            const many = s.out - prev.out; if (two && many) lineUp(at, 'move');
            for (let k = 0; k < many; k++) {
              const give = l.facet === 0 ? l.want[at.out] : at.out, q = plates[give], from = at.piles.findIndex((x) => top(x) === give), beat = Math.min(200, 560 / many);
              low.append(q); K.sfx('coin'); await q.move(two ? 170 : at0(at.out), two ? 160 : desk + face * 0.7, beat); q.fade(0, 120);
              at = { ...at, piles: at.piles.map((x, i) => (i === from ? x.slice(0, -1) : x)), out: at.out + 1, at: at.at + 1 }; lineUp(at, 'move'); await K.wait(beat * 0.5);
            }
            paint(s); return undefined;
          },
          where: (s, a) => { const spot = (i) => [xs[i], s.piles[i].length ? y(s.piles[i].length - 1) : base - 22]; return two ? [{ tap: spot(a.from === GUEST ? a.to : a.from) }] : [{ tap: spot(a.from) }, { tap: spot(a.to) }]; },
        };
      }

      // ---- dishes and lids coming down two or three chutes ----
      function belts() {
        const c = l.belts.length, xs = c === 2 ? [96, 264] : [66, 180, 294], long = Math.max(...l.belts.map((b) => b.length)), foot = l.n < 6 ? 262 : 232, th = Math.min(46, (foot - 14) / long), base = 426, ph = l.n < 6 ? 29 : 25, w = 84, room = K.g(), body = K.g(), side = K.g(); let now = null;
        stage.append(room, table(12, base, 336), K.rect(180 - w / 2, base - 5, w, 6, 'line', 3, { opacity: 0.35 }), side, body); // the mat shows where the pile will stand
        const lanes = xs.map((x, i) => { const n = K.g(x, 0, K.rect(-49, 8, 98, foot - 2, 'well', 14), K.path(`M-49 ${foot - 4}H49L36 ${foot + 12}H-36Z`, 'well')); room.append(n); return K.tap(n, () => say(i, n), `Chute ${i + 1}`); });
        const bits = l.belts.map((b, i) => b.map((t) => { const k = Math.abs(t) - 1, n = K.g(xs[i], 0, t > 0 ? dish(k, w - 6, ph) : lid(k, w - 14, 27)); n.style.pointerEvents = 'none'; body.append(n); return n; }));
        const stackTap = K.tap(K.g(180, 0, K.rect(-52, foot + 20, 104, 404 - foot, 'transparent')), () => say('bin'), 'Top dish'), jam = K.g(300, 330); stage.append(jam);
        const find = (t) => { for (let i = 0; i < c; i++) { const j = l.belts[i].indexOf(t); if (j >= 0) return bits[i][j]; } return null; };
        const shape = (s, how, ms) => {
          l.belts.forEach((b, i) => b.forEach((t, j) => { if (j >= s.at[i]) { const n = bits[i][j]; n.style.opacity = 1; n[how](xs[i], foot - 22 - (j - s.at[i]) * th, ms); } }));
          s.pile.forEach((t, k) => { const n = find(t); n.style.opacity = 1; n[how](180, base - ph * (k + 0.5), ms); });
        };
        const paint = (s) => {
          now = s; bits.flat().forEach((n) => { n.style.opacity = 0; }); shape(s, 'at');
          K.clear(side); const shut = l.belts.flatMap((b, i) => b.slice(0, s.at[i])).filter((t) => t < 0 && !s.binned.includes(-t)).map((t) => -t - 1);
          shut.forEach((k, i) => side.append(K.el('g', { transform: `translate(${44 + (i % 2) * 58} ${base - 8 - Math.floor(i / 2) * 31}) scale(.62)` }, K.el('g', { transform: 'translate(0 -22)' }, lid(k, 70, 27)), dish(k, 78, 24, []))));
          if (s.binned.length) { side.append(K.path('M296 392H344L339 432H301Z', 'soft'), K.rect(292, 386, 56, 8, 'soft', 4)); s.binned.forEach((t, i) => side.append(K.el('g', { transform: `translate(320 ${380 - i * 14}) rotate(${i % 2 ? 9 : -8}) scale(.55)` }, dish(t - 1, 78, 27)))); }
          const stop = jammed(l, s); K.clear(jam); if (stop) stage.append(stackTap); else stackTap.remove();
          if (stop) jam.append(K.rect(-42, -26, 84, 50, 'rose', 12), K.text(0, -1, 'Stuck. Bin the top one', { size: 14, fill: 'on', w: 78 }));
        };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            let at; now = s;
            if (a === 'bin') { const n = find(top(prev.pile)); K.sfx('no'); body.append(n); await n.move(320, 384, 240); at = { ...prev, pile: prev.pile.slice(0, -1), binned: s.binned }; } else {
              const t = l.belts[a][prev.at[a]]; at = { ...prev, at: prev.at.map((x, j) => (j === a ? x + 1 : x)), pile: [...prev.pile, t] };
              body.append(find(t)); K.sfx('place'); shape(at, 'move', 210); await K.wait(210);
            }
            // Lids follow one by one while they fit.
            for (let k = 0; k < 16; k++) {
              const i = heads(l, at).findIndex((t) => t < 0 && (at.binned.includes(-t) || top(at.pile) === -t)); if (i < 0) break;
              const t = l.belts[i][at.at[i]], n = find(t), fits = top(at.pile) === -t, d = fits ? find(-t) : null, beat = Math.max(90, 200 - k * 35); body.append(n);
              if (fits) { K.sfx('good'); await n.move(180, base - ph * (at.pile.length - 0.5) - 20, beat); n.move(74, base - 50, beat); d.move(74, base - 30, beat); n.fade(0, beat); d.fade(0, beat); } else n.fade(0, beat);
              at = { ...at, at: at.at.map((x, j) => (j === i ? x + 1 : x)), pile: fits ? at.pile.slice(0, -1) : at.pile, shut: at.shut + (fits ? 1 : 0) }; shape(at, 'move', beat); await K.wait(beat * 0.5);
            }
            paint(s); return undefined;
          },
          where: (s, a) => [{ tap: a === 'bin' ? [180, base - ph * (s.pile.length - 0.5)] : [xs[a], foot - 22] }],
        };
      }

      // ---- a row of piles with a bird on each ----
      function birds() {
        const cw = 344 / l.n, unit = 355 / (l.n + 0.4), base = 432, x = (i) => 8 + cw * (i + 0.5), roof = (i) => base - l.tall[i] * unit, w = cw - 7, back = K.g(), rays = K.g(), front = K.g();
        stage.append(back, table(4, base, 352), rays, front);
        const bird = (d, knows) => K.el('g', { transform: `scale(${d * Math.min(1.15, cw / 44)} ${Math.min(1.15, cw / 44)})` }, K.path('M-9-8-21-2-9 3Z', 'soft'), K.el('ellipse', { cx: -1, cy: -9, rx: 12, ry: 9, fill: 'lilac-d' }), K.path('M-12-10Q-2-17 5-9 0-1-9-4Z', 'lilac'), K.circle(8, -18, 7, 'lilac-d'), K.path('M3-14Q9-10 13-14L12-9Q7-7 3-9Z', 'sage-d'), K.path('M14-20 21-17 14-15Z', 'peach-d'), knows ? K.path('M7-19Q9.500-22 12-19', 'none', { stroke: 'on', 'stroke-width': 1.8 }) : [K.circle(9.500, -19, 2.600, 'paper'), K.circle(10.200, -19, 1.400, 'on')], K.path('M-3-1V1M3-1V1', 'none', { stroke: 'peach-d', 'stroke-width': 2 }));
        const cols = l.tall.map((t, i) => {
          const n = K.g(x(i), 0, K.rect(-cw / 2, 60, cw, 372, 'transparent')), many = Math.round(t * unit / 15), th = (t * unit) / many, pile = K.g(0, 0), c = FILLS[(i * 5 + 1) % 6]; back.append(n); n.append(pile);
          for (let k = 0; k < many; k++) { const py = base - th * (k + 1); pile.append(K.path(`M${-w / 2 + 2} ${py + 3}H${w / 2 - 2}L${w / 2 - 6} ${py + th}H${6 - w / 2}Z`, k % 2 ? 'paper-d' : c), K.rect(-w / 2, py, w, Math.min(6, th * 0.5), k % 2 ? 'paper' : `${c}-d`, 3)); }
          n.pile = pile; n.top = K.g(0, roof(i)); n.append(n.top); return K.tap(n, () => say(i, n.top), `Bird ${i + 1}, pile ${t}`);
        });
        const paint = (s) => {
          K.clear(rays);
          cols.forEach((n, i) => {
            const knows = s.sees[i] !== null, d = l.dirs[i]; K.clear(n.top); n.top.append(bird(d, knows)); if (!knows) n.top.append(K.circle(-d * 6, -38, 10, 'paper', { stroke: 'line', 'stroke-width': 1.5 }), K.text(-d * 6, -38, '?', { size: 15, weight: 700, fill: 'on' }));
            if (!knows) return;
            const y = roof(i) - 11, end = s.sees[i] === GUEST ? (d > 0 ? 350 : 10) : x(s.sees[i]) - (d * w) / 2; // what it sees, as a line at its own height
            rays.append(K.line(x(i) + d * cw * 0.45, y, end, y, 'butter-d', 5, { 'stroke-dasharray': s.sees[i] === GUEST ? '2 9' : '' })); if (s.sees[i] !== GUEST) rays.append(K.circle(end, y, 6, 'butter-d'));
          });
        };
        return {
          async draw(s, prev, i) {
            if (!prev) return paint(s);
            const { path } = look(l, prev.sees, i), seed = K.g(x(i), roof(i) - 24, K.circle(0, 0, 8, 'butter-d'), K.circle(-1, -1, 6.500, 'butter')); front.append(seed); const beat = Math.min(170, 640 / Math.max(1, path.length));
            for (const j of path) { await seed.move(x(j), roof(j) - 24, beat); K.sfx('tap'); cols[j].pile.animate?.([{ translate: '0 0' }, { translate: '0 4px' }, { translate: '0 0' }], 140); }
            paint(s); K.float(front, x(i), roof(i) - 40, path.length ? `+${path.length}` : 'free'); seed.out(120); K.sfx(path.length > 2 ? 'soft' : 'good'); await cols[i].top.pop(180); return undefined;
          },
          where: (s, i) => [{ tap: [x(i), base - 12] }],
        };
      }

      // ---- one cake made of smaller dishes ----
      function cake() {
        const ends = inOrder(l, () => 0), gap = Math.min(92, 344 / ends.length), depth = (i) => (i === 0 ? 0 : depth(l.nodes[i].up) + 1), rows = Math.max(...l.nodes.map((_, i) => depth(i))), rh = Math.min(84, 226 / rows), size = Math.min(62, gap - 3, rh * 0.8), ring = Math.min(31, rh * 0.44), base = 432, w = 124;
        // Plates are as thick as the highest pile that can be made here allows.
        const px = l.nodes.map(() => 0), py = l.nodes.map((_, i) => 44 + depth(i) * rh), most = finish(l, { used: [] }, 0, (a, b) => a.high - b.high).high, h = Math.min(38, (base - 10 - Math.max(...py) - size / 2) / most);
        ends.forEach((i, k) => { px[i] = 180 + (k - (ends.length - 1) / 2) * gap; });
        for (let i = l.n - 1; i >= 0; i--) { const { parts } = l.nodes[i]; if (parts.length) px[i] = (px[parts[0]] + px[parts[parts.length - 1]]) / 2; }
        const lines = K.g(), card = K.g(), rule = K.g(), heap = K.g(); let now = null; stage.append(lines, card, table(90, base, 180), rule, heap);
        l.nodes.forEach((n, i) => n.parts.forEach((p) => lines.append(K.path(`M${px[i]} ${py[i]}V${py[i] + rh * 0.45}H${px[p]}V${py[p]}`, 'none', { stroke: 'line', 'stroke-width': 3, 'stroke-linejoin': 'round' }))));
        const icon = (i, z) => (i === 0 ? K.art('cake', 0, 0, z) : l.nodes[i].parts.length ? K.el('g', { transform: `scale(${z / 46})` }, dish(l.nodes[i].kind, 46, 26)) : K.art(FOOD[l.nodes[i].kind], 0, 0, z * 0.8));
        const tiles = l.nodes.map((n, i) => {
          const g = K.g(px[i], py[i]), leaf = !n.parts.length; card.append(g);
          g.look = (lit, gone) => { K.clear(g); if (leaf && gone) g.append(K.rect(-size / 2, -size / 2, size, size, 'stage', 10, { stroke: 'line', 'stroke-width': 1.5 })); else if (leaf) g.append(K.rect(-size / 2, -size / 2 + 4, size, size, lit ? 'butter-d' : 'paper-d', 10), K.rect(-size / 2, -size / 2, size, size, lit ? 'butter' : 'paper', 10)); else g.append(K.circle(0, 0, i ? ring : ring + 4, gone && !i ? 'sage' : 'paper', { stroke: 'line', 'stroke-width': 2.5, 'stroke-dasharray': gone ? '' : '5 5' })); const pic = icon(i, leaf ? size : i ? ring * 1.6 : ring * 1.76); pic.setAttribute('opacity', gone && i ? 0.22 : leaf && !lit ? 0.55 : 1); g.append(pic); };
          return leaf ? K.tap(g, () => say(i, g), `Take the ${FOOD[n.kind]}`) : g;
        });
        const plate = (i, k) => { const g = K.g(180, base - h * (k + 0.5)); g.append(...(i === 0 ? [K.art('cake', 0, -44, 76), dish(9, w, h, [])] : [l.nodes[i].parts.length ? dish(l.nodes[i].kind, w, h) : dish(9, w, h, K.art(FOOD[l.nodes[i].kind], 0, 1, 23))])); heap.append(g); return g; };
        const paint = (s) => {
          now = s; tiles.forEach((g, i) => g.look(open(l, s, i), s.used.includes(i))); K.clear(heap); heap.list = s.pile.map((i, k) => plate(i, k));
          K.clear(rule); const y = (k) => base - h * k;
          rule.append(K.line(66, y(0), 66, y(l.par + 1.6), 'line', 3)); for (let k = 1; k <= l.par + 1; k++) rule.append(K.line(60, y(k), 72, y(k), 'line', 3), K.text(46, y(k), k, { size: 16, fill: k === l.par ? 'ink' : 'soft', weight: k === l.par ? 700 : 500 }));
          rule.append(K.line(84, y(l.par) - 1, 276, y(l.par) - 1, 'line', 2.5, { 'stroke-dasharray': '3 7' }));
          if (s.peak) { const bad = s.peak > l.par, Y = y(Math.min(s.peak, l.par + 1.5)); rule.append(K.path(`M284 ${Y}l12-8v16Z`, bad ? 'rose-d' : 'sage-d'), K.rect(294, Y - 14, 44, 28, bad ? 'rose' : 'sage', 9), K.text(316, Y, s.peak, { size: 17, weight: 700, fill: 'on' })); }
        };
        return {
          async draw(s, prev, x) {
            if (!prev) return paint(s);
            let pile = [...prev.pile, x]; const g = plate(x, pile.length - 1), list = [...heap.list, g]; tiles[x].look(false, true);
            g.at(px[x], py[x]); K.sfx('place'); await g.move(180, base - h * (pile.length - 0.5), 230); if (s.peak > prev.peak && s.peak > l.par) { K.sfx('no'); list.forEach((n) => n.shake(240)); }
            // Everything a dish needs is on top: it becomes one plate.
            for (const up of s.used.slice(prev.used.length + 1)) {
              const many = l.nodes[up].parts.length, gone = list.splice(-many); pile = [...pile.slice(0, -many), up]; await K.wait(70); gone.forEach((n) => { n.move(180, base - h * (pile.length - 0.5), 150); n.fade(0, 170); });
              const n = plate(up, pile.length - 1); list.push(n); K.sfx('good'); tiles[up].look(false, true); await n.pop(200);
            }
            paint(s); return undefined;
          },
          where: (s, x) => [{ tap: [px[x], py[x]] }],
        };
      }
    },
  };
  ODD.job(job);
}
})();
(() => {
// Photo Line-up: get a row of people into order for the camera, with as little fuss as possible.
{
  const { ODD } = globalThis;
  const sum = (a) => a.reduce((x, y) => x + y, 0), upTo = (n) => [...Array(n).keys()], SHIRT = ['rose', 'sky', 'butter', 'sage', 'lilac', 'peach'];
  const swap = (row, a, b) => row.map((x, i) => (i === a ? row[b] : i === b ? row[a] : x));

  // ---- idea 1: neighbours swap until nobody stands in a dip -----------------------------------------
  // How many taller people somebody has to get past, on the side with fewer of them.
  const past = (row, i) => Math.min(row.slice(0, i).filter((x) => x > row[i]).length, row.slice(i + 1).filter((x) => x > row[i]).length);
  const dips = (row) => row.map((_, i) => past(row, i) > 0);
  const swapsLeft = (row) => sum(row.map((_, i) => past(row, i)));
  // Walk the shortest hidden person out, to the side that `choose` names (-1 left, 1 right), then the next.
  const walkOut = (row, choose) => {
    const moves = [];
    for (;;) {
      const low = Math.min(...row.filter((_, i) => past(row, i) > 0)); if (low === Infinity) return moves;
      let i = row.indexOf(low); const d = choose(row, i);
      while (row.some((x, j) => x > low && (d < 0 ? j < i : j > i))) { moves.push(Math.min(i, i + d)); row = swap(row, i, i + d); i += d; }
    }
  };
  const fewer = (row, i) => (row.slice(0, i).filter((x) => x > row[i]).length <= row.slice(i + 1).filter((x) => x > row[i]).length ? -1 : 1);

  // ---- idea 2: any two swap, shirts and mats ---------------------------------------------------------
  // Wrong places form closed circles: this mat holds a blue shirt, the blue mat holds a red one, and so on.
  // The more circles they can be split into, the fewer swaps it takes.
  const circles = (m) => {
    const from = m.findIndex((r) => r.some((x) => x)); if (from < 0) return 0;
    let best = 0;
    const walk = (at, seen, left) => {
      for (let to = 0; to < m.length; to++) {
        if (!left[at][to]) continue;
        const next = left.map((r, i) => (i === at ? r.map((x, j) => (j === to ? x - 1 : x)) : r));
        if (to === from) best = Math.max(best, 1 + circles(next)); else if (!seen.includes(to)) walk(to, [...seen, to], next);
      }
    };
    walk(from, [from], m); return best;
  };
  const wrongMats = (l, row) => row.filter((p, i) => l.team[p] !== l.mats[i]).length;
  const swapsToMats = (l, row) => {
    const k = Math.max(...l.mats) + 1, m = upTo(k).map(() => upTo(k).map(() => 0)); row.forEach((p, i) => { if (l.team[p] !== l.mats[i]) m[l.mats[i]][l.team[p]] += 1; });
    return wrongMats(l, row) - circles(m);
  };

  const twoHome = (l) => { // swaps when you take any pair that sends two home, and otherwise the first that sends one
    let { row } = l;
    for (let used = 0; ; used++) {
      const off = upTo(l.n).filter((i) => l.team[row[i]] !== l.mats[i]); if (!off.length) return used;
      const home = (i, j) => l.team[row[i]] === l.mats[j], pairs = off.flatMap((i) => off.filter((j) => home(j, i)).map((j) => [i, j])), [i, j] = pairs.find((p) => home(p[0], p[1])) ?? pairs[0];
      row = swap(row, i, j);
    }
  };

  // ---- idea 3: pull one out, slot them in ---------------------------------------------------------------
  const slot = (row, from, to) => { const rest = row.filter((_, i) => i !== from); return [...rest.slice(0, to), row[from], ...rest.slice(to)]; };
  const staying = (row) => { // the longest rising run, with gaps allowed
    let best = []; const ends = row.map(() => null);
    row.forEach((x, i) => { let run = []; for (let j = 0; j < i; j++) if (row[j] < x && ends[j].length > run.length) run = ends[j]; ends[i] = [...run, x]; if (ends[i].length > best.length) best = ends[i]; });
    return best;
  };
  const shifts = (row, back) => { // moves when the row is filled up from the front, or from the back
    let used = 0; const n = row.length;
    for (let k = 0; k < n; k++) { const x = back ? n - 1 - k : k, from = row.indexOf(x); if (from !== x) { row = slot(row, from, x); used++; } }
    return used;
  };
  const inOrder = (row) => row.every((x, i) => !i || row[i - 1] < x);

  // ---- idea 4: measure a group against one person --------------------------------------------------------
  const least = [0, 0]; for (let n = 2; n < 16; n++) least[n] = n - 1 + least[Math.floor((n - 1) / 2)] + least[Math.ceil((n - 1) / 2)];
  const split = (s, p) => {
    const g = s.groups.findIndex((x) => x.includes(p)), mine = s.groups[g]; if (g < 0 || mine.length < 2) return s;
    return { groups: [...s.groups.slice(0, g), mine.filter((x) => x < p), [p], mine.filter((x) => x > p), ...s.groups.slice(g + 1)].filter((x) => x.length), checks: s.checks + mine.length - 1 };
  };
  const byGroups = (l, choose) => { const moves = []; let s = { groups: [l.row], checks: 0 }; for (;;) { const g = s.groups.find((x) => x.length > 1); if (!g) return moves; const p = choose(g); moves.push(p); s = split(s, p); } };
  const middle = (g) => g.slice().sort((a, b) => a - b)[Math.floor(g.length / 2)];

  // ---- idea 5: a shelf of three boxes for each thing you can sort by -----------------------------------------
  const walk = (l, row, key) => [0, 1, 2].flatMap((box) => row.filter((p) => l.people[p][key] === box));
  const rank = (l, p) => l.people[p].slice(0, l.keys).reduce((r, x) => r * 3 + x, 0);
  const lined = (l, row) => row.every((p, i) => !i || rank(l, row[i - 1]) <= rank(l, p));
  const walks = (l, start) => { // fewest walks that line everybody up
    let ring = [{ row: start, moves: [] }];
    for (;;) { const hit = ring.find((x) => lined(l, x.row)); if (hit) return hit.moves; ring = ring.flatMap((x) => upTo(l.keys).filter((k) => k !== x.moves[x.moves.length - 1]).map((k) => ({ row: walk(l, x.row, k), moves: [...x.moves, k] }))); }
  };

  const WORD = [['swap', 'swaps'], ['swap', 'swaps'], ['move', 'moves'], ['check', 'checks'], ['walk', 'walks']];
  const count = (l, s) => `${s.used} ${WORD[l.facet][s.used === 1 ? 0 : 1]}`;

  const job = {
    id: 'photo',
    facets: [
      { nudge: 'Short ones must get past tall ones. Which way has fewer?', aha: (l, s) => `${count(l, s)}. Each one gets somebody past exactly one neighbour, never two.`,
        term: 'Counting inversions', idea: 'A swap of two neighbours puts exactly one pair right. So the number of pairs standing the wrong way round is the number of swaps you need, and no clever order of swaps beats it.',
        formula: 'swaps = pairs in the wrong order ≤ n(n − 1)/2', use: 'Measuring how far two rankings disagree, such as search results before and after a change. Insertion sort is quick on nearly sorted lists for the same reason.',
        breaks: 'Bubble and insertion sort crawl on reversed input. If twice the rows takes four times as long, look for code that only moves things one step at a time.' },
      { nudge: 'Look for two people who stand on each other\'s mat.', aha: (l, s) => `${l.wrong} people out of place, ${count(l, s)}. One swap can send two home.`,
        term: 'Cycles in a permutation', idea: 'Follow who stands in whose place and you always walk in a closed circle. A swap can close at most one circle, so the fewest swaps is the number of misplaced items minus the number of circles.',
        formula: 'swaps = misplaced − circles', use: 'Rearranging data in place, sorting where every write is costly, and finding the fewest moves between two layouts.',
        breaks: 'If an in-place reshuffle loses items, something was overwritten before it was moved on. Follow each circle to its end and keep the first item in a spare slot.' },
      { nudge: 'Who is already in the right order, even with others between them?', aha: (l, s) => `${l.n} people, ${count(l, s)}. The longest row already in order can stay where it is.`,
        term: 'Longest increasing subsequence', idea: 'Find the most people who already stand in rising order, even with others in between. They stay. Everyone else has to move, and moving once is enough.',
        formula: 'moves = n − longest rising run', use: 'Vue 3 uses it to reorder rows on screen with the fewest moves, and patience diff uses it to match the lines of two files.',
        breaks: 'If moving one row redraws the whole list, the keys are missing or change every time. Give each row a lasting id, so that those that stayed can be recognised.' },
      { nudge: 'Who has as many shorter people as taller ones?', aha: (l, s) => `${count(l, s)} for ${l.n} people. Even sides leave the least to measure next.`,
        term: 'Quicksort partition', idea: 'Compare a whole group with one chosen item: smaller to one side, larger to the other. The chosen one is then in its final place. Even halves mean few rounds, lopsided ones mean many.',
        formula: 'even: about n log₂ n, lopsided: n(n − 1)/2', use: 'The sort inside many standard libraries, and finding the median or the top ten without sorting everything.',
        breaks: 'Always choosing the first item goes quadratic on input that is already sorted. If a sort is slow only on tidy data, check how the pivot is chosen.' },
      { nudge: 'Which rule matters most? Later walks undo part of earlier ones.', aha: (l, s) => `${l.n} people, ${count(l, s)}, nobody measured. The last walk decides the most.`,
        term: 'Counting sort and radix sort', idea: 'With few possible values, drop each item in the box for its value and empty the boxes in order. No comparing. To sort by two things, do the less important one first: later walks keep that order.',
        formula: 'd walks, n items, k boxes: d(n + k) steps', use: 'Sorting ids, dates and postcodes by the million, also on graphics cards. Clicking two column headers in a table works the same way.',
        breaks: 'If rows lose their earlier order after a second sort, the sort is not stable or the keys went in the wrong order. Least important first, most important last.' },
    ],
    goal: (l) => ['Nobody may stand in a dip between taller people. Fewest swaps.', 'Put every shirt on its own mat. Swap any two people.', 'Line them up from short to tall. Move as few as you can.',
      'Pick who the others are measured against. Fewest checks to line up.', l.keys === 2 ? 'Line up by shirt, and by height within each shirt.' : 'By shirt, then by height, then by what they carry. Fewest walks.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f, looks: rng.sample(upTo(48), 9) };
        if (f === 0) {
          l.n = 4 + step; l.row = rng.shuffle(upTo(l.n)); l.par = swapsLeft(l.row);
          if (l.par < [1, 3, 4, 6][step] || l.par > 10) continue;
          if (step && walkOut(l.row, () => 1).length <= l.par) continue; // no side is the right one for everybody
          if (step > 2 && walkOut(l.row, (row, i) => (i < (l.n - 1) / 2 ? -1 : 1)).length <= l.par) continue; // the nearer end is not always the shorter way
        }
        if (f === 1) {
          l.n = [5, 6, 8, 9][step]; const k = [5, 3, 4, 5][step], deal = upTo(l.n).map((i) => i % k), hue = rng.shuffle(upTo(6));
          l.mats = rng.shuffle(deal); l.team = deal; l.hue = hue; l.row = rng.shuffle(upTo(l.n)); l.wrong = wrongMats(l, l.row); l.par = swapsToMats(l, l.row);
          if (l.wrong < l.n - (step ? 1 : 0) || l.par < [3, 3, 4, 5][step]) continue;
          if (step > 2 && twoHome(l) <= l.par) continue; // spotting pairs is not enough at the end: longer circles share people too
        }
        if (f === 2) {
          l.n = 5 + step; l.row = rng.shuffle(upTo(l.n)); l.par = l.n - staying(l.row).length;
          if (l.par < [1, 2, 3, 3][step] || l.par > (step ? 4 : 1)) continue;
          if (step && [false, true].some((back) => shifts(l.row, back) <= l.par)) continue; // filling up from either end moves too many
        }
        if (f === 3) {
          l.n = [5, 7, 8, 9][step]; l.row = rng.shuffle(upTo(l.n)); l.par = least[l.n];
          // Mostly short people and a few giants, so that the middle height is not the middle person.
          const crowd = rng.chance(0.5) ? 1 : -1, gaps = upTo(l.n - 1).map((i) => ((crowd > 0 ? i >= l.n - 3 : i < 2) ? rng.int(13, 17) : rng.int(3, 4))); l.cm = [rng.int(100, 112)]; gaps.forEach((g) => l.cm.push(l.cm[l.cm.length - 1] + g));
          const half = (g) => { const lo = Math.min(...g.map((p) => l.cm[p])), hi = Math.max(...g.map((p) => l.cm[p])); return g.slice().sort((a, b) => Math.abs(l.cm[a] - (lo + hi) / 2) - Math.abs(l.cm[b] - (lo + hi) / 2))[0]; };
          const mean = (g) => { const m = sum(g.map((p) => l.cm[p])) / g.length; return g.slice().sort((a, b) => Math.abs(l.cm[a] - m) - Math.abs(l.cm[b] - m))[0]; };
          if (step > 1 && [half, mean].some((c) => ODD.runLevel(this, l, byGroups(l, c)).last.used <= l.par)) continue;
        }
        if (f === 4) {
          l.n = step ? 8 : 6; l.keys = step < 2 ? 2 : 3; l.people = upTo(l.n).map(() => upTo(3).map(() => rng.int(0, 2))); l.row = upTo(l.n);
          if (new Set(l.people.map((_, p) => rank(l, p))).size < l.n - 1 || upTo(l.keys).some((k) => new Set(l.people.map((p) => p[k])).size < 3)) continue;
          l.par = walks(l, l.row).length; if (l.par !== [1, 2, 3, 2][step]) continue;
          if (step === 3 && lined(l, walk(l, walk(l, l.row, 1), 0))) continue; // the walk that can be left out is not simply the last rule
        }
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.tips === 3) continue; }
        return l;
      }
    },
    init: (l) => (l.facet === 3 ? { groups: [l.row], checks: 0, used: 0 } : { row: l.row, used: 0 }),

    // Actions: the left one of two neighbours, { a, b } to swap, { from, to } to slot in, a person, or a shelf.
    act(l, s, a) {
      const f = l.facet, whole = (x, n) => Number.isInteger(x) && x >= 0 && x < n;
      if (f === 0) return whole(a, l.n - 1) ? { row: swap(s.row, a, a + 1), used: s.used + 1 } : s;
      if (f === 1) return whole(a?.a, l.n) && whole(a.b, l.n) && l.team[s.row[a.a]] !== l.team[s.row[a.b]] ? { row: swap(s.row, a.a, a.b), used: s.used + 1 } : s;
      if (f === 2) return whole(a?.from, l.n) && whole(a.to, l.n) && a.from !== a.to ? { row: slot(s.row, a.from, a.to), used: s.used + 1 } : s;
      if (f === 3) { const t = whole(a, l.n) ? split(s, a) : s; return t === s ? s : { ...t, used: t.checks }; }
      if (!whole(a, l.keys)) return s;
      const row = walk(l, s.row, a); return row.every((p, i) => p === s.row[i]) ? s : { row, used: s.used + 1 };
    },
    left: (l, s) => [() => swapsLeft(s.row), () => swapsToMats(l, s.row), () => l.n - staying(s.row).length, () => sum(s.groups.map((g) => least[g.length])), () => walks(l, s.row).length][l.facet](),
    status(l, s) {
      const left = this.left(l, s), extra = s.used + left - l.par, near = l.facet === 0 || l.facet === 3 ? 2 : 1;
      return { over: left === 0, won: left === 0, tips: extra <= 0 ? 3 : extra <= near ? 2 : 1, text: `${count(l, s)}, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      const f = l.facet, moves = []; if (this.status(l, s).tips < 3) return null;
      if (f === 0) return walkOut(s.row, fewer);
      if (f === 4) return walks(l, s.row);
      while (!this.status(l, s).over) {
        let a;
        if (f === 1) { const now = swapsToMats(l, s.row); outer: for (let i = 0; i < l.n; i++) for (let j = i + 1; j < l.n; j++) if (l.team[s.row[i]] !== l.team[s.row[j]] && swapsToMats(l, swap(s.row, i, j)) < now) { a = { a: i, b: j }; break outer; } }
        if (f === 2) { const stay = staying(s.row), from = s.row.findIndex((x) => !stay.includes(x)), x = s.row[from], rest = s.row.filter((_, i) => i !== from), after = stay.filter((y) => y < x).pop(); a = { from, to: after === undefined ? 0 : rest.indexOf(after) + 1 }; if (a.to === from) return null; }
        if (f === 3) a = middle(s.groups.find((g) => g.length > 1));
        moves.push(a); s = this.act(l, s, a);
      }
      return moves;
    },
    // The obvious way: always out to the left; first fit; whoever is shorter than the one before; the first in the group; first rule first, and then again.
    naive(l) {
      const f = l.facet, moves = []; let { row } = l;
      if (f === 0) return walkOut(row, () => -1);
      if (f === 1) { for (let i = 0; i < l.n; i++) if (l.team[row[i]] !== l.mats[i]) { const j = row.findIndex((p, k) => k > i && l.team[p] === l.mats[i] && l.team[p] !== l.mats[k]); moves.push({ a: i, b: j }); row = swap(row, i, j); } return moves; }
      if (f === 2) { for (let i = 1; i < l.n; i++) { const to = row.slice(0, i).filter((x) => x < row[i]).length; if (to < i) { moves.push({ from: i, to }); row = slot(row, i, to); } } return moves; }
      if (f === 3) return byGroups(l, (g) => g[0]);
      for (const k of l.keys === 2 ? [0, 1, 0] : [0, 1, 2, 1, 0]) { if (lined(l, row)) break; const next = walk(l, row, k); if (next.some((p, i) => p !== row[i])) moves.push(k); row = next; }
      return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, say = (a, node) => act(a).then((ok) => { if (ok === false) node?.shake(); return ok; });
      const SIGN = [() => K.path('M0 7C-11-1-7-8-3-8Q0-8 0-4 0-8 3-8C7-8 11-1 0 7Z', 'on'), () => K.circle(0, 0, 5.5, 'none', { stroke: 'on', 'stroke-width': 3.4 }), () => K.path('M0-9 2.600-3 9-2.400 4.200 2 5.600 8.200 0 5-5.600 8.200-4.200 2-9-2.400-2.600-3Z', 'on'), () => K.path('M0-8 9 7H-9Z', 'on'), () => [K.rect(-7, -7, 5, 14, 'on', 2), K.rect(2, -7, 5, 14, 'on', 2)], () => K.path('M0-8 9 0 0 8-9 0Z', 'on')];
      const sign = (c, x, y, z = 1) => K.el('g', { transform: `translate(${x} ${y}) scale(${z})` }, SIGN[c]());
      // Somebody standing with their feet at 0,0. `z` is the size of the head, `c` the shirt.
      const figure = ({ who, z, tall, c, on }) => {
        const u = z / 48, y = -tall + 21 * u, chest = y + 21 * u, w = 34 * u, legs = Math.min(16, tall * 0.13), col = SHIRT[c];
        const g = K.el('g', {}, K.rect(-w * 0.36, -legs - 2, w * 0.28, legs + 2, 'soft', 2), K.rect(w * 0.08, -legs - 2, w * 0.28, legs + 2, 'soft', 2), K.person(who, 0, y, z), K.path(`M${-w / 2} ${chest}Q${-w / 2} ${y + 7 * u} 0 ${y + 7 * u}T${w / 2} ${chest}V${-legs}H${-w / 2}Z`, col), K.path(`M${w * 0.2} ${y + 8 * u}Q${w / 2} ${y + 9 * u} ${w / 2} ${chest}V${-legs}H${w * 0.26}Q${w * 0.28} ${chest} ${w * 0.2} ${y + 8 * u}Z`, `${col}-d`));
        if (on) g.append(on(chest)); return g;
      };
      const floor = (y, x = 10, w = 340) => K.el('g', {}, K.rect(x, y, w, 13, 'peach-d', 6), K.rect(x, y, w, 9, 'peach', 4));
      // The picture the photographer wants, on an easel.
      const wish = (hs, y) => { const g = K.g(180, y), n = hs.length; g.append(K.path('M-34 40-46 66M34 40 46 66', 'none', { stroke: 'soft', 'stroke-width': 5, 'stroke-linecap': 'round' }), K.rect(-68, -41, 136, 86, 'peach-d', 8), K.rect(-68, -44, 136, 86, 'peach', 8), K.rect(-60, -36, 120, 70, 'paper', 4)); hs.forEach((h, i) => { const x = (i - (n - 1) / 2) * 21; g.append(K.rect(x - 7, 30 - h, 14, h, 'lilac', 5), K.circle(x, 25 - h, 6, 'lilac-d')); }); return g; };
      const snap = async () => { const s = K.rect(0, 0, K.W, K.H, '#fff', 0, { opacity: 0.9 }), g = K.g(0, 0, s); stage.append(g); K.sfx('coin'); await g.out(300); };
      const props = (hs, z = 1) => { const cam = K.g(66, 78, K.path('M0 20-14 58M0 20 14 58M0 20V58', 'none', { stroke: 'soft', 'stroke-width': 4, 'stroke-linecap': 'round' }), K.art('camera', 0, 0, 62)); const g = K.g(0, 0, K.el('g', { transform: `translate(${180 - 142 * z} ${12 - 12 * z}) scale(${z})` }, wish(hs, 66), cam)); stage.append(g); return g; };
      return [hill, mats, rising, halves, shelves][f]();

      // ---- neighbours swap ----
      function hill() {
        const cw = Math.min(62, 340 / l.n), z = Math.min(56, cw + 4), ground = 384, x = (i) => 180 + (i - (l.n - 1) / 2) * cw, tall = (r) => 84 + (r + 1) * (118 / l.n); props([20, 34, 46, 38, 26]);
        const dots = K.g(), folk = K.g(), keys = K.g(); stage.append(floor(ground), dots, folk, keys);
        const body = upTo(l.n).map((r) => { const g = K.g(0, ground, figure({ who: l.looks[r], z, tall: tall(r), c: l.looks[r] % 6 })); g.sad = K.g(0, -tall(r) - 15, K.circle(0, 0, 11, 'rose'), K.circle(-3.6, -2, 1.5, 'on'), K.circle(3.6, -2, 1.5, 'on'), K.path('M-4 5Q0 1 4 5', 'none', { stroke: 'on', 'stroke-width': 2, 'stroke-linecap': 'round' })); g.append(g.sad); folk.append(g); return g; });
        const arrows = upTo(l.n - 1).map((i) => { const b = K.tile({ x: (x(i) + x(i + 1)) / 2, y: 428, w: Math.min(48, cw - 5), h: 42, r: 14, fill: 'butter' }); b.firstChild.append(K.path('M-6-10-12-5-6 0M-12-5H9M6 0 12 5 6 10M12 5H-9', 'none', { stroke: 'on', 'stroke-width': 2.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); keys.append(b); return K.tap(b, () => say(i, b), `Swap places ${i + 1} and ${i + 2}`); });
        const mood = (s) => { const low = dips(s.row); s.row.forEach((r, i) => { body[r].sad.style.opacity = low[i] ? 1 : 0; }); const over = !low.includes(true); arrows.forEach((b) => { b.style.opacity = over ? 0.35 : 1; }); };
        return {
          async draw(s, prev, i) {
            if (!prev) { s.row.forEach((r, k) => body[r].at(x(k), ground)); return mood(s); }
            const [a, b] = [body[prev.row[i]], body[prev.row[i + 1]]]; folk.append(b); K.sfx('place'); a.move(x(i + 1), ground, 230); await b.move(x(i), ground, 230); mood(s);
            if (!dips(s.row).includes(true)) await snap(); return undefined;
          },
          where: (s, i) => [{ tap: [(x(i) + x(i + 1)) / 2, 428] }],
        };
      }

      // ---- any two swap: shirts and mats ----
      function mats() {
        const top = l.n <= 6 ? 3 : Math.ceil(l.n / 2), cols = Math.max(top, l.n - top), cw = Math.min(104, 344 / cols), z = Math.min(76, cw + 4), tall = 150, x = (i) => { const r = i < top ? 0 : 1, many = r ? l.n - top : top; return 180 + ((r ? i - top : i) - (many - 1) / 2) * cw; }, y = (i) => (i < top ? 196 : 414);
        const rugs = K.g(), folk = K.g(); let held = null, now = null; stage.append(rugs, folk);
        const rug = l.mats.map((t, i) => { const g = K.g(x(i), y(i) + 8), w = cw - 8; rugs.append(g); g.look = (ok) => { K.clear(g); g.append(K.rect(-w / 2, -12, w, 34, `${SHIRT[l.hue[t]]}-d`, 13), K.rect(-w / 2, -14, w, 32, SHIRT[l.hue[t]], 13, ok ? { stroke: 'good', 'stroke-width': 4 } : {}), sign(l.hue[t], 0, 6, 1.05)); if (ok) g.append(K.circle(w / 2 - 5, -10, 9, 'paper', { stroke: 'good', 'stroke-width': 2.5 }), K.path(`M${w / 2 - 9} -10l3 3 5-6`, 'none', { stroke: 'on', 'stroke-width': 2.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); }; return g; });
        const body = l.team.map((t, p) => {
          const g = K.g(0, 0, K.rect(-cw / 2 + 2, -tall - 4, cw - 4, tall + 12, 'transparent'), figure({ who: l.looks[p], z, tall, c: l.hue[t], on: (c) => K.el('g', {}, K.circle(0, c + 16, 13, 'paper'), sign(l.hue[t], 0, c + 16, 1.05)) })); folk.append(g);
          return K.drag(g, { label: `Person ${p + 1}, ${SHIRT[l.hue[t]]} shirt`, zones: () => upTo(l.n).map((i) => ({ id: i, x: x(i), y: y(i), w: cw - 20, h: 60 })), onTap: () => press(now.row.indexOf(p)), onDrop: (to) => { const from = now.row.indexOf(p); if (from === to || l.team[now.row[to]] === t) return false; held = null; act({ a: Math.min(from, to), b: Math.max(from, to) }).then((ok) => ok === false && paint(now)); return true; } });
        });
        const press = (i) => {
          if (held === null) { held = i; K.sfx('tap'); body[now.row[i]].move(x(i), y(i) - 16, 120); return; }
          const from = held; held = null; if (from === i || l.team[now.row[i]] === l.team[now.row[from]]) { K.sfx('soft'); body[now.row[from]].move(x(from), y(from), 120); return; }
          act({ a: Math.min(from, i), b: Math.max(from, i) });
        };
        const paint = (s) => { now = s; held = null; upTo(l.n).forEach((i) => { const p = s.row[i]; folk.append(body[p]); body[p].at(x(i), y(i)); rug[i].look(l.team[p] === l.mats[i]); }); };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            const [p, q] = [prev.row[a.a], prev.row[a.b]]; now = s; folk.append(body[p], body[q]); K.sfx('whoosh'); body[p].move(x(a.b), y(a.b), 300); await body[q].move(x(a.a), y(a.a), 300);
            const home = [a.a, a.b].filter((i) => l.team[s.row[i]] === l.mats[i]); paint(s); home.forEach((i) => rug[i].pop(200)); if (home.length) K.sfx(home.length > 1 ? 'coin' : 'good'); await K.wait(home.length ? 160 : 0);
            if (!wrongMats(l, s.row)) await snap(); return undefined;
          },
          where: (s, a) => [{ tap: [x(a.a), y(a.a) - 50] }, { tap: [x(a.b), y(a.b) - 50] }],
        };
      }

      // ---- pull one out, slot them in ----
      function rising() {
        const cw = Math.min(60, 342 / l.n), z = Math.min(56, cw + 4), ground = 428, x = (i) => 180 + (i - (l.n - 1) / 2) * cw, tall = (r) => 78 + (r + 1) * (112 / l.n), scene = props([18, 25, 32, 39, 46], 1.3);
        const folk = K.g(), gaps = K.g(); let held = null, now = null; stage.append(floor(ground), folk, gaps);
        const body = upTo(l.n).map((r) => {
          const g = K.g(0, 0, K.rect(-cw / 2 + 1, -tall(r) - 4, cw - 2, tall(r) + 8, 'transparent'), figure({ who: l.looks[r], z, tall: tall(r), c: l.looks[r] % 6, on: (c) => K.el('g', {}, K.rect(-11, c + 2, 22, 21, 'paper', 6), K.text(0, c + 12.5, r + 1, { size: 16, weight: 700, fill: 'on' })) })); folk.append(g);
          return K.drag(g, { label: `Person of height ${r + 1}`, zones: () => upTo(l.n).map((i) => ({ id: i, x: x(i), y: ground - 60, w: cw, h: 200 })), onTap: () => press(now.row.indexOf(r)), onDrop: (to) => { const from = now.row.indexOf(r); if (from === to) return false; close(); act({ from, to }).then((ok) => ok === false && paint(now)); return true; } });
        });
        const close = () => { held = null; K.clear(gaps); scene.style.opacity = 1; };
        const press = (i) => {
          if (held !== null) { close(); paint(now); K.sfx('soft'); return; }
          held = i; scene.style.opacity = 0.25; K.sfx('tap'); const p = now.row[i]; folk.append(body[p]); body[p].move(x(i), ground - tall(l.n - 1) - 4 + Math.min(0, tall(p) - 130), 160);
          now.row.filter((r) => r !== p).forEach((r, k) => body[r].move(180 + (k - (l.n - 2) / 2) * cw, ground, 160)); // the others leave room at every gap
          upTo(l.n).forEach((j) => { const g = K.g(x(j), ground, K.rect(-cw / 2, -150, cw, 180, 'transparent'), K.circle(0, 6, 13, 'butter-d'), K.circle(0, 4, 13, 'butter'), K.path('M-5 6 0 0 5 6', 'none', { stroke: 'on', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); gaps.append(K.tap(g, () => { const from = held; close(); if (j === from) { paint(now); K.sfx('soft'); } else act({ from, to: j }); }, `Gap ${j + 1}`)); });
        };
        const paint = (s) => { now = s; close(); s.row.forEach((r, i) => { body[r].at(x(i), ground); }); };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            now = s; K.sfx('place'); await Promise.all(s.row.map((r, i) => body[r].move(x(i), ground, 260))); paint(s); await body[prev.row[a.from]].pop(140); if (inOrder(s.row)) await snap(); return undefined;
          },
          where: (s, a) => [{ tap: [x(a.from), ground - 40] }, { tap: [x(a.to), ground + 4] }],
        };
      }

      // ---- measured against one person ----
      function halves() {
        const cw = Math.min(64, 344 / l.n), z = Math.min(54, cw + 5), ground = 424, x = (i) => 180 + (i - (l.n - 1) / 2) * cw, lo = l.cm[0], hi = l.cm[l.n - 1], tall = (p) => 96 + ((l.cm[p] - lo) / (hi - lo)) * 104; props([18, 25, 32, 39, 46], 1.25);
        const back = K.g(), folk = K.g(); stage.append(floor(ground), back, folk);
        const body = upTo(l.n).map((p) => { const g = K.g(0, ground, K.rect(-cw / 2, -tall(p) - 4, cw, tall(p) + 8, 'transparent'), figure({ who: l.looks[p], z, tall: tall(p), c: l.looks[p] % 6, on: (c) => K.el('g', {}, K.rect(-15, c + 3, 30, 19, 'paper', 5), K.text(0, c + 12.5, l.cm[p], { size: 14, weight: 700, fill: 'on' })) })); folk.append(g); return K.tap(g, () => say(p, g), `Person of ${l.cm[p]} centimetres`); });
        const place = (s, how, ms) => { K.clear(back); let i = 0; const all = []; for (const g of s.groups) { const a = x(i) - cw / 2, w = cw * g.length; back.append(K.rect(a + 2, g.length > 1 ? 196 : ground - 4, w - 4, g.length > 1 ? ground - 192 : 14, g.length > 1 ? 'well' : 'sage', g.length > 1 ? 12 : 5)); for (const p of g) all.push(body[p][how](x(i++), ground, ms)); } return Promise.all(how === 'at' ? [] : all); };
        return {
          async draw(s, prev, p) {
            if (!prev) return place(s, 'at');
            const mine = prev.groups.find((g) => g.includes(p)), beat = Math.min(70, 260 / mine.length); K.sfx('tap'); folk.append(body[p]); await body[p].move(body[p].x0, ground - 18, 90);
            for (const q of mine) if (q !== p) { const g = body[q]; g.move(g.x0 + (q < p ? -4 : 4), ground - 9, beat); K.sfx('tap'); await K.wait(beat); }
            K.sfx('place'); await place(s, 'move', 220); if (s.groups.length === l.n) await snap(); return undefined;
          },
          where: (s, p) => [{ tap: [x(s.groups.flat().indexOf(p)), ground - 44] }],
        };
      }

      // ---- a walk past the boxes ----
      function shelves() {
        const cw = 344 / l.n, z = Math.min(46, cw + 4), ground = l.keys === 3 ? 176 : 188, sh = l.keys === 3 ? 76 : 108, x = (i) => 180 + (i - (l.n - 1) / 2) * cw, TALL = [90, 118, 146], CARRY = ['flower', 'umbrella', 'bag'], hue = [0, 1, 2].map((k) => (l.looks[0] + k * 2 + (k === 2 && l.looks[0] % 2 ? 1 : 0)) % 6);
        const bx = (b) => 72 + b * 108, by = (k) => ground + 34 + sh * (k + 0.5), racks = K.g(), folk = K.g(), marks = K.g(); stage.append(floor(ground), marks, racks, folk);
        const rack = upTo(l.keys).map((k) => {
          const g = K.g(180, by(k)); racks.append(g); const face = K.el('g', { class: 'face' }); g.append(face); face.append(K.rect(-166, -sh / 2 + 7, 332, sh - 9, 'peach-d', 12), K.rect(-166, -sh / 2 + 3, 332, sh - 9, 'peach', 12));
          for (let b = 0; b < 3; b++) {
            const X = bx(b) - 180, h = sh - 23, big = sh / 76; face.append(K.rect(X - 48, -h / 2 - 2, 96, h, 'paper', 8));
            if (k === 0) face.append(K.el('g', { transform: `translate(${X} -2) scale(${big})` }, K.path('M-9-22H9L26-12 20 2 14-2V21H-14V-2L-20 2-26-12Z', SHIRT[hue[b]]), K.path('M9-22 26-12 20 2 14-2V21H5V-10Z', `${SHIRT[hue[b]]}-d`), K.path('M-9-22Q0-12 9-22Z', 'paper'), sign(hue[b], 0, 5, 1)));
            if (k === 1) [0, 1, 2].forEach((t) => { const H = [18, 28, 38][t] * big, on = t === b; face.append(K.rect(X + (t - 1) * 20 - 6, h / 2 - 7 - H, 12, H, on ? 'lilac-d' : 'paper-d', 5), K.circle(X + (t - 1) * 20, h / 2 - 7 - H - 3, 5.5, on ? 'lilac-d' : 'paper-d')); });
            if (k === 2) face.append(K.art(CARRY[b], X, -2, 40));
          }
          return K.tap(g, () => say(k, g), ['Shirt boxes', 'Height boxes', 'Carry boxes'][k]);
        });
        const body = l.people.map(([a, b, c], p) => { const g = K.g(0, ground, figure({ who: l.looks[p], z, tall: TALL[b], c: hue[a], on: (chest) => sign(hue[a], 0, chest + 5, 0.85) })); if (l.keys === 3) g.append(K.circle(0, -14, 13, 'paper', { stroke: 'line', 'stroke-width': 1.5 }), K.art(CARRY[c], 0, -14, 22)); g.style.pointerEvents = 'none'; folk.append(g); return g; });
        // A rose peg between two neighbours who stand the wrong way round.
        const pegs = (s) => { K.clear(marks); s.row.forEach((p, i) => { if (i && rank(l, s.row[i - 1]) > rank(l, p)) marks.append(K.circle((x(i) + x(i - 1)) / 2, ground + 18, 6, 'rose-d')); }); };
        return {
          async draw(s, prev, k) {
            if (!prev) { s.row.forEach((p, i) => body[p].at(x(i), ground)); return pegs(s); }
            K.clear(marks); const inBox = [0, 0, 0];
            for (const p of prev.row) { const b = l.people[p][k], many = prev.row.filter((q) => l.people[q][k] === b).length; folk.append(body[p]); body[p].move(bx(b) + (inBox[b]++ - (many - 1) / 2) * Math.min(26, 84 / many), by(k) + sh / 2 - 12, 190); K.sfx('tap'); await K.wait(Math.min(32, 200 / l.n)); }
            await K.wait(170); K.sfx('whoosh'); s.row.forEach((p, i) => { folk.append(body[p]); body[p].move(x(i), ground, 210); }); await K.wait(215); pegs(s); if (lined(l, s.row)) await snap(); return undefined;
          },
          where: (s, k) => [{ tap: [180, by(k)] }],
        };
      }
    },
  };
  ODD.job(job);
}
})();
(() => {
// Coat Check: a ticket number decides the hook. Coats that want the same hook are what costs you.
{
  const { ODD } = globalThis;
  const HOOKS = 10, ROUNDS = 5, FAR = 2; // FAR: extra steps per guest for every time the rail has grown
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);
  const upTo = (n) => [...Array(n).keys()];
  const repeats = (list) => list.length - new Set(list).size;

  // Idea 1: the open digits are added up and the last figure names the hook.
  const total = (ticket, cols) => cols.reduce((sum, c) => sum + ticket[c], 0);
  const subsets = (n) => upTo((1 << n) - 1).map((i) => upTo(n).filter((c) => (i + 1) >> c & 1)).sort((a, b) => a.length - b.length);
  const clashes = (l, cols) => repeats(l.tickets.map((t) => total(t, cols) % HOOKS));

  // Ideas 2 and 3: a taken hook sends the coat one hook further.
  const settle = (rail, home) => { let h = home, steps = 0; while (rail[h] !== null) { h = (h + 1) % rail.length; steps++; if (steps > rail.length) return null; } return { h, steps }; };
  const hangAll = (l, count, size) => { const rail = Array(size).fill(null); for (let i = 0; i < count; i++) { const p = settle(rail, l.tickets[i] % size); if (!p) return null; rail[p.h] = i; } return rail; };
  // When the guests stand in two lines, only the front one of each can hand a coat over.
  const isNext = (l, rail, i) => !l.lines || l.lines.some((line) => line.find((x) => !rail.includes(x)) === i);
  // Least walking still to come for the coats not yet up. Which hooks are taken does not depend on the order.
  const leastWalk = (l, rail) => {
    const known = new Map();
    const go = (r) => {
      const up = new Set(r.filter((x) => x !== null)), key = [...up].sort().join();
      if (up.size === l.tickets.length) return { cost: 0, order: [] };
      if (known.has(key)) return known.get(key);
      let best = { cost: Infinity };
      l.tickets.forEach((t, i) => {
        if (up.has(i) || !isNext(l, r, i)) return;
        const p = settle(r, t % HOOKS), next = r.slice(); next[p.h] = i;
        const rest = go(next), cost = rest.cost + p.steps * l.visits[i];
        if (cost < best.cost) best = { cost, order: [i, ...rest.order] };
      });
      known.set(key, best); return best;
    };
    return go(rail);
  };
  // Takes whichever guest `pick` likes best out of those who can go next.
  const inTurn = (l, pick) => { const rail = Array(l.tickets.length).fill(null), out = []; while (out.length < rail.length) { const i = upTo(rail.length).filter((x) => !out.includes(x) && isNext(l, rail, x)).sort(pick)[0]; rail[out.length] = i; out.push(i); } return out; };
  // Cheapest way to hang the rest when the rail may grow at any moment.
  const SIZES = [5, 10, 20];
  const bestGrowth = (l, i, z) => {
    const known = {};
    const go = (at, size) => {
      const key = `${at}/${size}`; if (known[key]) return known[key];
      if (at === l.tickets.length) return { cost: 0, moves: [] };
      let best = { cost: Infinity, moves: [] };
      const rail = hangAll(l, at, SIZES[size]), p = settle(rail, l.tickets[at] % SIZES[size]);
      if (p) { const rest = go(at + 1, size); best = { cost: rest.cost + p.steps + size * FAR, moves: ['hang', ...rest.moves] }; }
      if (size < l.sizes - 1) { const rest = go(at, size + 1); if (rest.cost + at < best.cost) best = { cost: rest.cost + at, moves: ['grow', ...rest.moves] }; }
      known[key] = best; return best;
    };
    return go(i, z);
  };

  // Idea 5: after k rounds the card holds the first k marks of every coat.
  const card = (l, k) => new Set(l.coats.flatMap((c) => c.slice(0, k)));
  const unsure = (l, k) => { const on = card(l, k); return l.guests.filter((g) => g.slice(0, k).every((m) => on.has(m))).length; };
  const bestRounds = (l, from) => { let k = Math.max(1, from); for (let j = k + 1; j <= ROUNDS; j++) if (unsure(l, j) < unsure(l, k)) k = j; return k; };

  // How many coats, and how far their numbers are apart, on the ring.
  const RINGS = [[[4, 2], [4, 6]], [[6, 4], [6, 10], [5, 10]], [[7, 14], [8, 10]], [[8, 6], [9, 6], [8, 12], [9, 12]]];

  const job = {
    id: 'coats',
    facets: [
      { nudge: (l) => (l.best.length === 1 ? 'Look down each column. Which one has the most different digits?' : 'No column will do alone. Which two are the most mixed?'),
        aha: (l, s) => (s.hung.length === 1 ? `You read the digit that differs, so ${l.tickets.length} coats got ${l.tickets.length} hooks.` : `${s.hung.length} digits added together told all ${l.tickets.length} coats apart.`),
        term: 'Hash function', idea: 'A hash function turns a key into a slot number. A good one uses every part of the key that varies, so that keys spread evenly over the slots.',
        formula: 'slot = hash(key) mod slots', use: 'Hash maps, sets, database hash joins and partition keys all begin by turning a key into a slot number.',
        breaks: 'Lookups slow down because many keys share a few slots. Count the items per slot, then check which part of the key the hash really reads.' },
      { nudge: (l) => (l.lines ? 'Dots are fetches. Is a busy coat stuck behind a quiet one?' : 'Which coat is fetched most? Nothing should be in its way.'),
        aha: (l, s) => (s.cost > l.par ? `${s.cost} steps, and ${l.par} would do. Late coats walk past everyone before them.` : l.lines ? `${s.cost} steps. Every early coat pushes later ones along, so the order mattered.` : `${s.cost} steps. Where two coats wanted one hook, the busier one got it.`),
        term: 'Collisions and linear probing', idea: 'When a slot is taken, step along to the next free one. Taken slots grow into runs, and a key that lands in a run walks to its end. Keys added first stay closest to home.',
        formula: 'cost of a key = steps from its home slot', use: 'Open addressing tables. Python dicts, the Rust HashMap and Go maps since 1.24 all look for another slot when two keys clash.',
        breaks: 'Blanking a slot on delete hides every key that had stepped past it. Leave a marker there or shift the run back, and watch for long runs.' },
      { nudge: 'Few coats are quick to move. A nearly full rail means long walks.',
        aha: (l, s) => (s.cost <= l.par ? `You added hooks with ${s.grew.at(-1)} coats up, just before the walks got long.` : `${s.cost} steps, and ${l.par} would do. Walks get long when the rail is nearly full.`),
        term: 'Load factor and resizing', idea: 'Load factor is how full the table is. Clashes are rare while it is low and climb steeply near full, so grow before that and pay once for moving everything.',
        formula: 'probes ≈ ½(1 + 1/(1 − α)²), α = items/slots', use: 'The Java HashMap doubles at 75% full. When you know the size up front, reserve it and skip the repeated moves.',
        breaks: 'One insert in thousands takes far longer than the rest. That is the table growing. Reserve the size early, or use a table that moves a few entries at a time.' },
      { nudge: (l) => `Each coat lands ${l.gap} further round. Count on until a hook repeats.`,
        aha: (l, s) => (gcd(s.m, l.gap) === 1 ? `Steps of ${l.gap} round ${s.m} hooks touch every hook before one repeats.` : `All ${l.count} coats landed apart before the ring came round again.`),
        term: 'Table size and key patterns', idea: 'Keys that rise by a fixed step only ever reach m / gcd(step, m) slots. When the table size shares no factor with the step, every slot gets used.',
        formula: 'slots reached = m / gcd(step, m)', use: 'Prime table sizes, odd probe steps in tables sized by powers of two, and walking through every shard without missing one.',
        breaks: 'Many slots stay empty while others overflow, often because ids are all multiples of 8 or 100. Mix the bits first or use a prime size.' },
      { nudge: 'One blank square clears a guest. Too many stamps leave no blanks.',
        aha: (l, s) => (unsure(l, s.k) <= l.par ? `${s.k} ${s.k === 1 ? 'stamp' : 'stamps'} a coat. Fewer prove less, and more fill up the card.` : 'A blank square proves there is no coat. A full card has few blanks left.'),
        term: 'Bloom filter', idea: 'Each item marks k cells. If any cell of a key is blank, it was never added. If all are marked, it may have been. More marks help until about half the cells are filled.',
        formula: 'best k ≈ 0.7 × cells / items', use: 'Storage engines such as RocksDB and Cassandra skip reading files that cannot hold the key.',
        breaks: 'False positives climb once more items go in than it was sized for. Compare the item count with the plan. Items cannot be taken out, so rebuild it bigger.' },
    ],
    goal: (l) => ['Choose which digits pick the hook. Give every coat its own hook.', l.lines ? 'Least walking wins. Dots are fetches, and each line goes front first.' : 'Hang every coat for the least walking. Dots show how often each is fetched.',
      `Hang all ${l.tickets?.length} coats in the fewest steps. A longer rail is slower.`, 'Find the smallest ring where every coat gets its own hook.', 'None of these guests left a coat. Stamp until the card proves it.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f };
        if (f === 0) {
          const n = [5, 6, 6, 7][step], width = [2, 3, 3, 4][step], few = (k) => { const v = rng.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], k); return () => rng.pick(v); };
          const apart = rng.sample(upTo(10), n), dull = upTo(width).map(() => few(2)), one = few(3);
          const [a, b] = step === 0 ? [1, 1] : step === 1 ? [1, 1] : rng.sample(upTo(width), 2);
          l.tickets = apart.map((v) => { const t = dull.map((d) => d()); if (a === b) t[a] = v; else { t[a] = one(); t[b] = (v - t[a] + 10) % 10; } return t; });
          const rules = subsets(width), good = rules.filter((r) => clashes(l, r) === 0);
          if (!good.length || new Set(l.tickets.map((t) => t.join(''))).size < n) continue;
          l.best = good[0]; l.par = 1; l.noUndo = true; // taking a go back would make every go free
          if (l.best.length !== (step > 1 ? 2 : 1) || good.length > [3, 2, 2, 2][step]) continue;
          if (step && rules.some((r) => r.length === 1 && String(r) !== String(l.best) && clashes(l, r) < 2)) continue;
        }
        if (f === 1) {
          const n = [4, 5, 6, 8][step], at = rng.int(0, 9 - n), homes = upTo(n).map(() => at + rng.int(0, Math.max(1, n - 3)));
          l.tickets = homes.map((h) => rng.int(1, 9) * 10 + h); l.visits = homes.map(() => rng.int(1, 5));
          if (step > 1) l.lines = [upTo(n / 2), upTo(n / 2).map((i) => i + n / 2)];
          if (new Set(l.tickets).size < n || new Set(l.visits).size < Math.min(4, n - 1)) continue;
          const rail = hangAll(l, n, HOOKS); if (rail.some((c, h) => c !== null && h < homes[c])) continue; // nobody walks off the end
          l.par = leastWalk(l, Array(HOOKS).fill(null)).cost;
          if (l.par < 2 || l.par > 24) continue;
          // With two lines, neither the busier front coat, nor taking turns, nor one line after the other may be enough.
          if (l.lines) {
            const cost = (order) => order.reduce((s, i) => job.act(l, s, i), job.init(l)).cost, place = (i) => l.lines.findIndex((line) => line.includes(i)) + 2 * (i % (n / 2));
            if ([(a, b) => l.visits[b] - l.visits[a] || a - b, (a, b) => l.visits[b] - l.visits[a] || b - a, (a, b) => a - b, (a, b) => b - a, (a, b) => place(a) - place(b), (a, b) => (place(a) ^ 1) - (place(b) ^ 1)].some((pick) => cost(inTurn(l, pick)) <= l.par)) continue;
          }
        }
        if (f === 2) {
          const n = [6, 8, 9, 11][step]; l.sizes = step === 3 ? 3 : 2;
          l.tickets = rng.sample(upTo(89).map((x) => x + 10), n);
          const best = bestGrowth(l, 0, 0); l.par = best.cost;
          const when = []; let up = 0, size = 0; for (const m of best.moves) if (m === 'hang') up++; else { when.push(up / SIZES[size]); size++; }
          if (when.length !== l.sizes - 1 || when.some((load) => load < 0.55 || load > 0.85)) continue;
          // Too early and too late must both be clearly worse.
          const late = ODD.runLevel(job, l, job.naive(l)).last.cost, early = bestGrowth(l, 0, 1).cost;
          if (late < l.par + 3 || early < l.par + 1) continue;
        }
        if (f === 3) {
          const [count, gap] = rng.pick(RINGS[step]); Object.assign(l, { count, gap, first: rng.int(0, Math.min(gap, 9)), noUndo: true });
          let m = count; while (m / gcd(m, gap) < count) m++; l.par = m;
        }
        if (f === 4) {
          const [cells, n] = [[12, 3], [12, 4], [16, 3], [16, 4]][step], marks = () => rng.sample(upTo(cells), ROUNDS);
          Object.assign(l, { cells, coats: upTo(n).map(marks), guests: upTo([4, 5, 6, 6][step]).map(marks), noUndo: true });
          const left = upTo(ROUNDS).map((k) => unsure(l, k + 1)), k = bestRounds(l, 1); l.par = left[k - 1];
          if (k !== Math.round(0.693 * cells / n) || left.filter((x) => x === l.par).length > 1 || left[ROUNDS - 1] < l.par + 2) continue;
          if (step === 0 ? l.par > 0 : step > 1 && (l.par !== 1 || left[0] < 3)) continue;
        }
        if (step && f !== 2) { const { status } = ODD.runLevel(job, l, job.naive(l)); if (status.won && status.tips === 3) continue; }
        return l;
      }
    },

    init(l) {
      return [{ open: [], hung: null, goes: 0 }, { rail: Array(HOOKS).fill(null), cost: 0 }, { up: 0, size: 0, cost: 0, bars: [], grew: [] }, { m: l.count, hung: false, goes: 0 }, { k: 0, done: false }][l.facet];
    },
    // Actions: { col } opens or closes a digit, a number hangs that coat, and 'hang', 'grow', 'more', 'less', 'stamp', 'open' are buttons.
    act(l, s, a) {
      if (this.status(l, s).over) return s;
      if (l.facet === 0) {
        if (l.tickets[0][a?.col] !== undefined) return { ...s, hung: null, open: s.open.includes(a.col) ? s.open.filter((c) => c !== a.col) : [...s.open, a.col].sort() };
        return a === 'hang' && s.open.length && !s.hung ? { ...s, hung: s.open.slice(), goes: s.goes + 1 } : s;
      }
      if (l.facet === 1) {
        if (typeof a !== 'number' || !l.tickets[a] || s.rail.includes(a) || !isNext(l, s.rail, a)) return s;
        const p = settle(s.rail, l.tickets[a] % HOOKS), rail = s.rail.slice(); rail[p.h] = a;
        return { rail, cost: s.cost + p.steps * l.visits[a] };
      }
      if (l.facet === 2) {
        const size = SIZES[s.size], bars = s.bars.slice(), bar = bars[s.up] || { walk: 0, far: 0, moved: 0 };
        if (a === 'grow') { if (s.size >= l.sizes - 1) return s; bars[s.up] = { ...bar, moved: bar.moved + s.up }; return { ...s, size: s.size + 1, bars, cost: s.cost + s.up, grew: [...s.grew, s.up] }; }
        const p = a === 'hang' && settle(hangAll(l, s.up, size), l.tickets[s.up] % size); if (!p) return s;
        bars[s.up] = { ...bar, walk: p.steps, far: s.size * FAR };
        return { ...s, up: s.up + 1, bars, cost: s.cost + p.steps + s.size * FAR };
      }
      if (l.facet === 3) {
        if (a === 'more' || a === 'less') { const m = s.m + (a === 'more' ? 1 : -1); return m < l.count || m > 14 ? s : { ...s, m, hung: false }; }
        return a === 'hang' && !s.hung ? { ...s, hung: true, goes: s.goes + 1 } : s;
      }
      if (a === 'stamp') return s.k < ROUNDS ? { ...s, k: s.k + 1 } : s;
      return a === 'open' && s.k ? { ...s, done: true } : s;
    },
    status(l, s) {
      const goes = (n) => (n ? `${n} ${n === 1 ? 'go' : 'goes'}` : 'one go is enough'), coins = (over, slack) => (over <= 0 ? 3 : over <= slack ? 2 : 1);
      if (l.facet === 0) { const over = !!s.hung && clashes(l, s.hung) === 0; return { over, won: over, tips: Math.max(1, 3 - s.goes + (over ? 1 : 0)), text: s.goes ? `${goes(s.goes)}, best is 1` : goes(0) }; }
      if (l.facet === 1) { const over = !s.rail.some((_, i) => l.tickets[i] !== undefined && !s.rail.includes(i)), rest = over ? 0 : leastWalk(l, s.rail).cost; return { over, won: over, tips: coins(s.cost + rest - l.par, Math.max(2, l.par * 0.3)), text: `${s.cost} ${s.cost === 1 ? 'step' : 'steps'}, best is ${l.par}` }; }
      if (l.facet === 2) { const over = s.up === l.tickets.length, rest = over ? 0 : bestGrowth(l, s.up, s.size).cost; return { over, won: over, tips: coins(s.cost + rest - l.par, 2), text: `${s.cost} ${s.cost === 1 ? 'step' : 'steps'}, best is ${l.par}` }; }
      if (l.facet === 3) {
        const over = s.hung && s.m / gcd(s.m, l.gap) >= l.count, fails = s.goes - (over ? 1 : 0);
        return { over, won: over, tips: Math.max(1, 3 - fails - (over && s.m > l.par ? 1 : 0)), text: over ? `${s.m} hooks, best is ${l.par}` : goes(s.goes) };
      }
      const now = unsure(l, s.done ? s.k : bestRounds(l, s.k));
      return { over: s.done, won: s.done, tips: Math.max(1, 3 - (now - l.par)), text: s.done ? `${now} wasted ${now === 1 ? 'trip' : 'trips'}, best is ${l.par}` : `${s.k} ${s.k === 1 ? 'stamp' : 'stamps'} a coat` };
    },
    solve(l, s = this.init(l)) {
      if (l.facet === 0) return s.goes ? null : [...upTo(l.tickets[0].length).filter((c) => s.open.includes(c) !== l.best.includes(c)).map((col) => ({ col })), 'hang'];
      if (l.facet === 1) { const best = leastWalk(l, s.rail); return s.cost + best.cost <= l.par ? best.order : null; }
      if (l.facet === 2) { const best = bestGrowth(l, s.up, s.size); return s.cost + best.cost <= l.par ? best.moves : null; }
      if (l.facet === 3) return s.goes ? null : [...Array(Math.abs(l.par - s.m)).fill(l.par > s.m ? 'more' : 'less'), 'hang'];
      const k = bestRounds(l, s.k); return unsure(l, k) <= l.par ? [...Array(k - s.k).fill('stamp'), 'open'] : null;
    },
    // The obvious way: last digit first, coats in the order they come (or the busier front coat), more hooks only when full, one hook per coat, and stamp all you can.
    naive(l) {
      if (l.facet === 0) { const w = l.tickets[0].length, out = []; let open = []; for (const rule of [[w - 1], [0], ...subsets(w)]) { out.push(...upTo(w).filter((c) => open.includes(c) !== rule.includes(c)).map((col) => ({ col })), 'hang'); open = rule; } return out; }
      if (l.facet === 1) return l.lines ? inTurn(l, (a, b) => l.visits[b] - l.visits[a] || a - b) : upTo(l.tickets.length);
      if (l.facet === 2) { const out = []; let size = 0; l.tickets.forEach((_, i) => { if (i === SIZES[size]) { out.push('grow'); size++; } out.push('hang'); }); return out; }
      if (l.facet === 3) return upTo(8).flatMap((i) => (i ? ['more', 'hang'] : ['hang']));
      return [...Array(ROUNDS).fill('stamp'), 'open'];
    },

    view(K, stage, l, act) {
      const tint = (i) => K.PASTELS[(i * 5 + 1) % 6], T = K.text;
      // A coat on its hanger loop, with an optional ticket pinned to it.
      const coat = (i, x, y, size, label) => {
        const c = tint(i), k = size / 48, g = K.el('g', { transform: `translate(${x} ${y})` });
        g.append(K.el('g', { transform: `scale(${k})` }, K.path('M-3-16a3 3 0 0 1 6 0', 'none', { stroke: 'soft', 'stroke-width': 2 }), K.path('M-7-16H7L18-8 14 6 10 3V20H-10V3L-14 6-18-8Z', c), K.path('M3-16H7L18-8 14 6 10 3V20H3Z', `${c}-d`), K.path('M-7-16 0-5 7-16', 'paper'), label === undefined ? [K.circle(0, 2, 1.5, 'on'), K.circle(0, 10, 1.5, 'on')] : null));
        if (label !== undefined) { const s = Math.max(13, size * 0.3), w = K.measure(label, s, 700) + 7; g.append(K.rect(-w / 2, size * 0.13 - s * 0.62, w, s * 1.24, 'paper', 3.5), T(0, size * 0.13, label, { size: s, weight: 700, fill: 'on' })); }
        return g;
      };
      const RX = (h) => 27 + 34 * h;
      const rail = (g, y, from, to, names, skip) => {
        g.append(K.rect(RX(from) - 17, y + 4, 34 * (to - from + 1), 22, 'peach-d', 7), K.rect(RX(from) - 17, y, 34 * (to - from + 1), 22, 'peach', 7));
        for (let h = from; h <= to; h++) g.append(...[K.path(`M${RX(h) + 3} ${y + 24}v6a3.500 3.500 0 0 1-7 0`, 'none', { stroke: 'ink', 'stroke-width': 2.6, 'stroke-linecap': 'round' }), names(h) === skip ? null : T(RX(h), y + 11, names(h), { size: 15, weight: 700, fill: 'on' })].filter(Boolean));
      };
      const spotOf = (n) => [n.x0, n.y0];
      const wanted = (h, y, name) => K.el('g', {}, K.rect(RX(h) - 16, y - 4, 32, 31, 'butter', 9, { stroke: 'on', 'stroke-width': 3 }), T(RX(h), y + 11, name, { size: 17, weight: 800, fill: 'on' }));

      // ---- 1: open windows on the digits ------------------------------------------------------
      if (l.facet === 0) {
        const n = l.tickets.length, w = l.tickets[0].length, cw = w === 2 ? 74 : w === 3 ? 62 : 52, rh = Math.min(43, 222 / n), left = 180 - (44 + w * cw + 54) / 2, top = 18, tall = n * rh, railY = 290;
        const cx = (c) => left + 44 + cw * (c + 0.5), ry = (r) => top + rh * (r + 0.5);
        const strips = K.g(), wall = K.g(), signs = K.g(), coatsG = K.g(); stage.append(wall, strips, signs, coatsG);
        const cols = upTo(w).map((c) => { const g = K.g(cx(c), top + tall / 2); strips.append(K.tap(g, () => act({ col: c }), `Digit ${c + 1}`)); return g; });
        const coats = l.tickets.map((_, r) => { const g = K.g(left + 20, ry(r), coat(r, 0, 0, Math.min(42, rh * 1.16))); g.style.pointerEvents = 'none'; coatsG.append(g); return g; });
        const go = K.btn({ x: 180, y: 424, w: 160, label: 'Hang them', on: () => act('hang') }); stage.append(go);
        const hookOf = (s, r) => total(l.tickets[r], s.hung) % HOOKS;
        const place = (s, r) => { const h = hookOf(s, r), mates = upTo(n).filter((q) => hookOf(s, q) === h), k = mates.indexOf(r), drop = Math.min(14, 46 / Math.max(1, mates.length - 1)); return [RX(h) + (k % 2) * 3, railY + 46 + k * drop]; };
        // The sum beside a ticket, with the figure that names the hook in bold.
        const sum = (r, open, clash) => { const v = String(total(l.tickets[r], open)), g = K.g(left + 44 + w * cw + 28, ry(r)); g.append(K.rect(-22, -rh / 2 + 3, 44, rh - 6, clash ? 'rose' : 'sage', 9), v.length > 1 ? K.el('g', { opacity: 0.55 }, T(-7, 0, v[0], { size: 16, weight: 500, fill: 'on' })) : null, T(v.length > 1 ? 5 : 0, 0, v.at(-1), { size: 19, weight: 800, fill: 'on' })); return g; };
        const paint = (s, shown = n) => {
          cols.forEach((g, c) => {
            const on = s.open.includes(c), face = K.el('g', { class: 'face' }), h = tall + 12; K.clear(g);
            face.append(K.rect(-cw / 2 + 4, -h / 2 + 4, cw - 8, h, on ? 'butter-d' : 'paper-d', 14), K.rect(-cw / 2 + 4, -h / 2, cw - 8, h, on ? 'butter' : 'paper', 14));
            l.tickets.forEach((t, r) => face.append(T(0, rh * (r + 0.5) - tall / 2, t[c], { size: 21, weight: on ? 800 : 500, fill: 'on' })));
            g.append(face);
          });
          const aim = s.open.length && !s.hung ? total(l.tickets[0], s.open) % HOOKS : -1;
          K.clear(wall); rail(wall, railY, 0, 9, (h) => h, aim);
          K.clear(signs); signs.style.pointerEvents = 'none';
          l.tickets.forEach((_, r) => signs.append(K.rect(left + 44 + w * cw + 6, ry(r) - rh / 2 + 3, 44, rh - 6, 'well', 9)));
          s.open.slice(1).forEach((c, k) => {
            const a = cx(s.open[k]), b = cx(c), y = top + tall + 20, m = (a + b) / 2;
            signs.append(K.path(`M${a} ${y - 8}v6q0 6 6 6H${b - 6}q6 0 6-6v-6`, 'none', { stroke: 'ink', 'stroke-width': 3, 'stroke-linecap': 'round' }), K.circle(m, y + 3, 11, 'ink'), T(m, y + 2, '+', { size: 19, weight: 700, fill: 'stage' }));
          });
          // The top ticket always shows how the open digits point at a hook.
          if (s.open.length) for (let r = 0; r < (s.hung ? shown : 1); r++) signs.append(sum(r, s.open, s.hung && upTo(n).some((q) => q !== r && hookOf(s, q) === hookOf(s, r))));
          if (aim >= 0) signs.append(wanted(aim, railY, aim));
          if (s.hung && shown === n) for (let h = 0; h < HOOKS; h++) { const c = upTo(n).filter((r) => hookOf(s, r) === h).length; if (c > 1) signs.append(K.circle(RX(h), railY - 13, 12, 'rose'), T(RX(h), railY - 13, c, { size: 15, weight: 700, fill: 'on' })); }
          go.set({ dim: !s.open.length || !!s.hung });
        };
        const settleCoats = (s) => coats.forEach((g, r) => g.at(...(s.hung ? place(s, r) : [left + 20, ry(r)])));
        return {
          async draw(s, prev, a) {
            if (!prev || a !== 'hang') { if (prev) K.sfx(s.open.length > prev.open.length ? 'tap' : 'soft'); settleCoats(s); paint(s); return undefined; }
            for (let r = 0; r < n; r++) { paint(s, r + 1); K.sfx('place'); coats[r].move(...place(s, r), 300); await K.wait(120); }
            await K.wait(260); paint(s);
            const crowd = upTo(n).filter((r) => upTo(n).some((q) => q !== r && hookOf(s, q) === hookOf(s, r)));
            if (crowd.length) { K.sfx('no'); await Promise.all(crowd.map((r) => coats[r].shake())); } else { coats.forEach((c) => c.pop()); await K.wait(350); }
            return undefined;
          },
          where: (s, a) => [{ tap: a === 'hang' ? [180, 424] : [cx(a.col), top + tall / 2] }],
        };
      }

      // ---- 2: a taken hook sends the coat along ------------------------------------------------
      if (l.facet === 1) {
        const n = l.tickets.length, perRow = n <= 4 ? 2 : n <= 6 ? 3 : 4, rows = Math.ceil(n / perRow), cardW = Math.min(108, 340 / perRow - 8), cardH = 124, railY = 292;
        const home = (i) => { const r = Math.floor(i / perRow), wide = Math.min(perRow, n - r * perRow); return [180 + ((i % perRow) - (wide - 1) / 2) * (cardW + 8), 10 + 133 * (r + 0.5) + (rows === 1 ? 60 : 0)]; };
        const wall = K.g(), cards = K.g(), dots = K.g(), owners = K.g(); stage.append(wall, dots, owners, cards); rail(wall, railY, 0, 9, (h) => h);
        const pieces = l.tickets.map((_, i) => { const g = K.g(...home(i)); cards.append(g); return K.tap(g, () => act(i), `Coat ${l.tickets[i]}, fetched ${l.visits[i]} times`); });
        const walkOf = (s, i) => s.rail.indexOf(i) - (l.tickets[i] % HOOKS);
        const face = (i, up, next = true) => {
          const g = pieces[i], t = String(l.tickets[i]); K.clear(g); g.style.pointerEvents = up ? 'none' : '';
          if (up) { g.append(coat(i, 0, 0, 46, t[1])); return; }
          const f = K.el('g', { class: 'face' }), v = l.visits[i]; g.append(f);
          if (next) f.append(K.rect(-cardW / 2, -cardH / 2 + 4, cardW, cardH, 'paper-d', 16));
          f.append(K.rect(-cardW / 2, -cardH / 2, cardW, cardH, next ? 'paper' : 'well', 16, next ? {} : { stroke: 'line', 'stroke-width': 1.5, 'stroke-dasharray': '4 6' }), coat(i, 0, -14, next ? 84 : 70));
          f.append(K.rect(-19, -14, 38, 24, 'paper', 5), K.el('g', { opacity: 0.6 }, T(-7, -2, t[0], { size: 19, weight: 500, fill: 'on' })), T(6, -2, t[1], { size: 23, weight: 800, fill: 'on' }));
          for (let k = 0; k < v; k++) f.append(K.circle((k - (v - 1) / 2) * 14, 43, 5.4, 'rose-d'));
        };
        // One row of dots for every step past the right hook: the dots on the wall are the walking.
        const marks = (s) => {
          K.clear(dots); K.clear(owners);
          l.tickets.forEach((_, i) => {
            if (!s.rail.includes(i)) return; const [x, y] = home(i), cost = walkOf(s, i) * l.visits[i];
            owners.append(K.rect(x - cardW / 2, y - cardH / 2, cardW, cardH + 4, 'well', 16), K.person(i * 5 + l.par, x, y - 16, 60), T(x, y + 34, `${cost} ${cost === 1 ? 'step' : 'steps'}`, { size: 17, weight: 700, fill: cost ? 'bad' : 'good' }));
          });
          s.rail.forEach((i, h) => {
            if (i === null) return; const w = walkOf(s, i), v = l.visits[i];
            for (let r = 0; r < w; r++) for (let k = 0; k < v; k++) dots.append(K.circle(RX(h) + (k - (v - 1) / 2) * 6.4, railY + 84 + r * 11, 2.9, 'bad'));
          });
        };
        const paint = (s) => { pieces.forEach((g, i) => { const h = s.rail.indexOf(i); face(i, h >= 0, isNext(l, s.rail, i)); g.at(...(h >= 0 ? [RX(h), railY + 50] : home(i))); }); marks(s); };
        return {
          async draw(s, prev, i) {
            if (!prev) return paint(s);
            const g = pieces[i], h0 = l.tickets[i] % HOOKS, steps = walkOf(s, i); cards.append(g); face(i, true); g.style.zIndex = 2;
            await g.move(RX(h0), railY - 26, 230);
            for (let k = 1; k <= steps; k++) { K.sfx('soft'); const at = prev.rail[h0 + k - 1]; pieces[at]?.shake(160); await g.move(RX(h0 + k), railY - 26, Math.min(140, 330 / steps)); }
            K.sfx('place'); await g.move(RX(h0 + steps), railY + 50, 150); marks(s);
            if (steps) K.float(stage, RX(h0 + steps), Math.min(446, railY + 92 + steps * 11), `+${steps * l.visits[i]}`, 'bad');
            return paint(s);
          },
          where: (s, i) => [{ tap: home(i) }],
        };
      }

      // ---- 3: make the rail longer in time -----------------------------------------------------
      if (l.facet === 2) {
        const n = l.tickets.length, pitch = 336 / n, gx = (i) => 12 + pitch * (i + 0.5), base = l.sizes > 2 ? 160 : 188, rowY = l.sizes > 2 ? [204, 296] : [246], wall = K.g(), bars = K.g(), hung = K.g(), line = K.g(); stage.append(wall, bars, line, hung);
        const next = K.g(56, 420), extra = K.g(); stage.append(next, extra); K.tap(extra, () => act('grow'), 'Add hooks');
        const go = K.btn({ x: 180, y: 424, w: 160, label: 'Hang coat', on: () => act('hang') }); stage.append(go);
        const place = (h) => [RX(h % 10), rowY[Math.floor(h / 10)] + 48], panel = [[RX(7), rowY[0] + 38], [180, rowY[1] + 38]];
        const paint = (s, layout = hangAll(l, s.up, SIZES[s.size]), skip = -1) => {
          const size = SIZES[s.size], aim = s.up < n ? l.tickets[s.up] % size : -1; [wall, bars, line, hung, extra].forEach(K.clear);
          for (let r = 0; r * 10 < size; r++) rail(wall, rowY[r], 0, Math.min(9, size - 1 - r * 10), (h) => h + r * 10, aim);
          layout.forEach((i, h) => { if (i !== null && i !== skip) { const g = K.g(...place(h), coat(i, 0, 0, 44, l.tickets[i])); hung.append(g); hung[`c${i}`] = g; } });
          // The line of guests is also a picture of how long each one took.
          bars.append(K.line(12, base, 348, base, 'line', 2.5), T(12, 20, 'Steps for each guest', { size: 15, weight: 500, fill: 'soft', anchor: 'start' }));
          const block = Math.min(9, (base - pitch - 12) / Math.max(1, ...s.bars.map((b) => b.walk + b.far + b.moved)));
          l.tickets.forEach((t, i) => {
            const now = i === s.up, b = s.bars[i]; let y = base - 4;
            if (b) for (const [k, c] of [['moved', 'lilac'], ['far', 'peach-d'], ['walk', 'rose-d']]) for (let q = 0; q < b[k]; q++) { bars.append(K.rect(gx(i) - Math.min(12, pitch / 2 - 2), y + 1 - block, Math.min(24, pitch - 4), block - 2, c, 2)); y -= block; }
            bars.append(K.el('g', { opacity: i < s.up ? 0.6 : 1 }, K.person(l.tickets[0] + i * 7, gx(i), y - pitch * 0.42 + 2, Math.min(46, pitch))));
            if (now) line.append(K.rect(gx(i) - Math.min(16, pitch / 2), base + 5, Math.min(32, pitch), 26, 'butter', 8));
            line.append(K.el('g', { opacity: i < s.up ? 0.45 : 1 }, T(gx(i), base + 18, t, { size: n > 10 ? 15 : 17, weight: now ? 800 : 500, fill: now ? 'on' : 'ink' })));
          });
          if (aim >= 0) hung.append(wanted(aim % 10, rowY[Math.floor(aim / 10)], aim)); // where the next coat wants to go
          extra.remove();
          if (s.size < l.sizes - 1 && s.up < n) {
            const [x, y] = panel[s.size], w = s.size ? 336 : 162, h = s.size ? 74 : 84; stage.append(extra); extra.at(x, y);
            extra.append(K.el('g', { class: 'face' }, K.rect(-w / 2, -h / 2, w, h, 'well', 14, { stroke: 'ink', 'stroke-width': 2.4, 'stroke-dasharray': '7 6' }), T(0, -22, `Add ${size} hooks`, { size: 18, weight: 700 }), T(0, 2, `move ${s.up} ${s.up === 1 ? 'coat' : 'coats'}`, { size: 15, weight: 500, fill: 'soft' }), T(0, 22, `+${FAR} steps a guest`, { size: 15, weight: 500, fill: 'soft' })));
          }
          K.clear(next); if (s.up < n) next.append(coat(s.up, 0, 0, 74, l.tickets[s.up]));
          go.set({ dim: s.up >= n || !settle(hangAll(l, s.up, size), l.tickets[s.up] % size) });
        };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            const size = SIZES[s.size];
            if (a === 'grow') {
              const old = hangAll(l, s.up, SIZES[prev.size]); K.sfx('whoosh'); paint(s);
              const home = hangAll(l, s.up, size), list = home.map((i, h) => [i, h]).filter(([i]) => i !== null); hung.lastChild?.remove();
              list.forEach(([i]) => hung[`c${i}`].at(...place(old.indexOf(i))));
              for (const [i, h] of list) { hung[`c${i}`].move(...place(h), 260); K.sfx('soft'); await K.wait(Math.min(80, 360 / list.length)); }
              await K.wait(230);
              if (s.up) K.float(stage, gx(s.up), 40, `+${s.up}`);
              return paint(s);
            }
            const i = prev.up, home = l.tickets[i] % size, at = hangAll(l, s.up, size).indexOf(i), walk = s.bars[i].walk;
            paint(prev); K.clear(next); const g = K.g(56, 420, coat(i, 0, 0, 44, l.tickets[i])); stage.append(g); hung.lastChild.remove();
            const over = (h) => { const [x, y] = place(h); return [x, y - 76]; };
            await g.move(...over(home), 220);
            for (let k = 1; k <= walk; k++) { K.sfx('soft'); hung[`c${hangAll(l, i, size)[(home + k - 1) % size]}`]?.shake(140); await g.move(...over((home + k) % size), Math.min(140, 320 / walk)); }
            K.sfx('place'); await g.move(...place(at), 140); g.remove(); paint(s);
            const b = s.bars[i]; if (b.walk + b.far) K.float(stage, Math.max(24, Math.min(336, gx(i))), Math.max(36, base - 50 - (b.walk + b.far + b.moved) * 9), `+${b.walk + b.far}`, b.walk ? 'bad' : 'ink');
            return undefined;
          },
          where: (s, a) => [{ tap: a === 'grow' ? panel[s.size] : [180, 424] }],
        };
      }

      // ---- 4: a ring of hooks and numbers that go up in steps ----------------------------------
      if (l.facet === 3) {
        const n = l.count, C = [180, 244], R = 112, numbers = upTo(n).map((i) => l.first + i * l.gap), pitch = Math.min(46, 336 / n);
        const strip = K.g(), ring = K.g(), path = K.g(), hub = K.g(...C), coats = K.g(); stage.append(strip, ring, path, hub, coats);
        const at = (h, m, r = R) => { const a = (h / m) * Math.PI * 2 - Math.PI / 2; return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; };
        const step = (x, label, a, name) => { const b = K.tile({ x, y: 424, w: 56, h: 50, r: 25, label, size: 28 }); stage.append(K.tap(b, () => act(a), name)); return b; };
        const less = step(58, '−', 'less', 'One hook fewer'), more = step(302, '+', 'more', 'One hook more'), go = K.btn({ x: 180, y: 424, w: 150, label: 'Hang them', on: () => act('hang') }); stage.append(go);
        const sx = (i) => 180 + (i - (n - 1) / 2) * pitch;
        const arrow = (i, m, faint) => {
          const from = at(numbers[i - 1] % m, m, R - 36), to = at(numbers[i] % m, m, R - 38), mid = [(from[0] + to[0]) / 2 - C[0], (from[1] + to[1]) / 2 - C[1]], far = Math.hypot(...mid);
          const out = far > 1 ? mid.map((v) => v / far) : [(C[1] - from[1]) / (R - 36), (from[0] - C[0]) / (R - 36)], bend = Math.max(far, 47), c = [0, 1].map((k) => C[k] + out[k] * bend * 2 - mid[k]);
          const a = Math.atan2(to[1] - c[1], to[0] - c[0]), tip = (d, r) => `${to[0] + r * Math.cos(a + d)} ${to[1] + r * Math.sin(a + d)}`, ink = faint ? 'soft' : 'butter-d';
          return K.el('g', {}, K.path(`M${from.join(' ')}Q${c.join(' ')} ${to.join(' ')}`, 'none', { stroke: ink, 'stroke-width': faint ? 3 : 4.5, 'stroke-linecap': 'round', ...(faint ? { 'stroke-dasharray': '1 8' } : {}) }), K.path(`M${tip(0, 5)} ${tip(2.5, 9)} ${tip(-2.5, 9)}Z`, ink));
        };
        // Hangs the first `count` coats. Before the button is pressed only two are shown, to give away the step but not the result.
        const paint = (s, count = s.hung ? n : 2) => {
          const { m } = s; [strip, ring, path, hub, coats].forEach(K.clear);
          numbers.forEach((v, i) => { const g = K.el('g', { opacity: i < count ? (s.hung ? 0.35 : 0.8) : 1 }, coat(i, sx(i), 40, Math.min(48, pitch * 1.3), v)); strip.append(g); });
          ring.append(K.circle(...C, R - 14, 'none', { stroke: 'peach-d', 'stroke-width': 26 }), K.circle(C[0], C[1] - 2, R - 14, 'none', { stroke: 'peach', 'stroke-width': 24 }));
          for (let h = 0; h < m; h++) { const [x, y] = at(h, m, R - 14); ring.append(T(x, y - 2, h, { size: 15, weight: 700, fill: 'on' })); }
          const piles = {}; for (let i = 0; i < count; i++) (piles[numbers[i] % m] ||= []).push(i);
          for (let i = 1; i < count; i++) if ((numbers[i] - numbers[i - 1]) % m) path.append(arrow(i, m, !s.hung));
          for (const h in piles) {
            const p = piles[h], [x, y] = at(+h, m, R + 21);
            p.slice(0, 3).forEach((i, k) => { const g = coat(i, x + k * 5, y + k * 5, 42, p.length === 1 ? numbers[i] : undefined); if (!s.hung) g.setAttribute('opacity', 0.55); coats.append(g); });
            if (p.length > 1) coats.append(K.circle(x + 6, y + 6, 12, 'rose', { stroke: 'on', 'stroke-width': 1.5 }), T(x + 6, y + 6, p.length, { size: 16, weight: 800, fill: 'on' }));
          }
          hub.append(K.circle(0, -2, 35, 'stage'), T(0, -9, m, { size: 34, weight: 800 }), T(0, 20, 'hooks', { size: 16, weight: 500, fill: 'soft' }));
          const over = job.status(l, s).over; less.set({ dim: m <= n || over }); more.set({ dim: m >= 14 || over }); go.set({ dim: s.hung });
        };
        return {
          async draw(s, prev, a) {
            if (!prev) return paint(s);
            if (a !== 'hang') { K.sfx('tap'); paint(s); return undefined; }
            const seen = new Set();
            for (let i = 1; i <= n; i++) {
              const h = numbers[i - 1] % s.m; paint(s, i); K.sfx(seen.has(h) ? 'soft' : 'place'); seen.add(h);
              await K.wait(Math.min(200, 1300 / n));
            }
            paint(s); if (seen.size < n) { K.sfx('no'); await coats.shake(); } else await K.wait(420);
            return undefined;
          },
          where: (s, a) => [{ tap: a === 'hang' ? [180, 424] : a === 'more' ? [302, 424] : [58, 424] }],
        };
      }

      // ---- 5: a card of marks that can prove a coat is not here ----------------------------------
      const wide = l.cells / 2, sq = Math.min(48, 336 / wide), cellAt = (m) => [180 + ((m % wide) - (wide - 1) / 2) * sq, 32 + Math.floor(m / wide) * 46];
      const pad = K.g(), room = K.g(), door = K.g(), rows = Math.max(l.coats.length, l.guests.length), rowH = Math.min(54, 254 / rows), top = 134;
      stage.append(pad, room, door, T(90, 119, 'Coats in the back', { size: 16, fill: 'soft' }), T(270, 119, 'At the door', { size: 16, fill: 'soft' }));
      const rowY = (r, of) => top + (rowH * rows) / 2 + (r - (of - 1) / 2) * rowH;
      const stampB = K.btn({ x: 96, y: 424, w: 150, label: 'Stamp', on: () => act('stamp') }), openB = K.btn({ x: 264, y: 424, w: 150, label: 'Open door', fill: 'paper', on: () => act('open') }); stage.append(stampB, openB);
      const strip = (g, list, x, k, on, clear) => list.slice(0, ROUNDS).forEach((m, j) => {
        const used = j < k, next = j === k, fill = !used ? (next ? 'paper' : 'none') : on === null ? 'lilac' : on.has(m) ? 'rose' : 'paper';
        g.append(K.rect(x + j * 23 - 11, -12, 22, 24, fill, 6, used && on && !on.has(m) ? { stroke: 'on', 'stroke-width': 2.5 } : {}), T(x + j * 23, 0, m + 1, { size: 14, weight: used || next ? 700 : 500, fill: used || next || clear ? 'on' : 'soft' }));
      });
      const people = l.guests.map((_, i) => { const g = K.g(270, rowY(i, l.guests.length)); door.append(g); return g; }), inside = l.coats.map((_, i) => { const g = K.g(90, rowY(i, l.coats.length)); room.append(g); return g; });
      const paint = (s, on = card(l, s.k)) => {
        K.clear(pad);
        for (let m = 0; m < l.cells; m++) { const [x, y] = cellAt(m), hit = on.has(m); pad.append(K.rect(x - sq / 2 + 2, y - 20, sq - 4, 44, 'paper-d', 8), K.rect(x - sq / 2 + 2, y - 22, sq - 4, 42, hit ? 'lilac' : 'paper', 8), hit ? K.circle(x, y - 1, 15, 'none', { stroke: 'lilac-d', 'stroke-width': 4 }) : null, T(x, y - 1, m + 1, { size: 15, weight: hit ? 800 : 500, fill: 'on' })); }
        l.coats.forEach((c, i) => { const g = inside[i]; K.clear(g); g.append(coat(i, -58, 0, Math.min(46, rowH)), K.el('g')); strip(g, c, -28, s.k, null); });
        l.guests.forEach((c, i) => {
          const g = people[i], clear = s.k > 0 && c.slice(0, s.k).some((m) => !on.has(m)); K.clear(g);
          g.append(K.rect(-80, -rowH / 2 + 2, 160, rowH - 4, s.k ? (clear ? 'sage' : 'well') : 'none', 14), K.person(i * 5 + l.cells + l.par, -58, 0, Math.min(38, rowH - 8))); strip(g, c, -28, s.k, on, clear);
          if (s.k && !clear) g.append(K.circle(-46, -10, 9, 'ink'), T(-46, -10, '?', { size: 15, weight: 800, fill: 'stage' }));
        });
        stampB.set({ dim: s.k >= ROUNDS || s.done }); openB.set({ dim: !s.k || s.done });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a === 'stamp') {
            // Every coat presses its next mark on to the card.
            const on = new Set(card(l, prev.k));
            for (let i = 0; i < l.coats.length; i++) {
              const m = l.coats[i][s.k - 1], [x0, y0] = spotOf(inside[i]), ink = K.g(x0 - 28 + (s.k - 1) * 23, y0, K.circle(0, 0, 14, tint(i), { stroke: `${tint(i)}-d`, 'stroke-width': 3 })); stage.append(ink);
              await ink.move(...cellAt(m), Math.min(200, 600 / l.coats.length)); K.sfx('tap'); ink.remove(); on.add(m); paint(prev, on);
            }
            await K.wait(60); paint(s); return undefined;
          }
          // Doubtful guests cost a trip to the back room for nothing.
          const on = card(l, s.k); paint(s);
          await Promise.all(people.map(async (g, i) => { if (l.guests[i].slice(0, s.k).some((m) => !on.has(m))) { await K.wait(i * 60); g.fade(0.45); } }));
          for (let i = 0; i < people.length; i++) if (l.guests[i].slice(0, s.k).every((m) => on.has(m))) { K.sfx('no'); await people[i].move(290, people[i].y0, 90); await people[i].move(270, people[i].y0, 90); await K.float(stage, 270, people[i].y0 - 6, 'no coat', 'ink'); }
          await K.wait(260);
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'stamp' ? [96, 424] : [264, 424] }],
      };
    },
  };
  ODD.job(job);
}
})();
(() => {
// Paper Piles: every join is counted sheet by sheet, so what you join first gets counted again and again.
{
  const { ODD } = globalThis;
  const sum = (a) => a.reduce((x, y) => x + y, 0), upTo = (n) => [...Array(n).keys()], up = (a, b) => a - b, TINT = ['rose', 'sky', 'butter', 'sage', 'lilac', 'peach'];
  const height = (l, pile) => sum(pile.map((i) => l.sizes[i]));
  const heights = (l, s) => s.piles.map((p) => height(l, p));

  // ---- idea 1: one pair of hands, and every new pile is counted -------------------------------------
  // Join the two smallest again and again. Returns the total and the first pair, as places in the list.
  const smallest = (sizes) => sizes.map((_, i) => i).sort((a, b) => sizes[a] - sizes[b] || a - b).slice(0, 2);
  const cheapest = (sizes) => { let total = 0; sizes = sizes.slice(); while (sizes.length > 1) { const [a, b] = smallest(sizes), both = sizes[a] + sizes[b]; total += both; sizes = [...sizes.filter((_, i) => i !== a && i !== b), both]; } return total; };
  // Shortcuts that everybody tries: pair up neighbours, pair them up from small to large, or the largest with the smallest, round after round.
  // `cost` says what one round costs, given the piles that were made in it.
  const inRounds = (sizes, how, cost) => {
    let list = sizes.slice(), total = 0;
    while (list.length > 1) {
      if (how) list.sort(up); const half = Math.floor(list.length / 2), ends = how === 'ends', made = upTo(half).map((i) => (ends ? list[i] + list[list.length - 1 - i] : list[2 * i] + list[2 * i + 1]));
      total += cost(made); list = [...made, ...(list.length % 2 ? [list[ends ? half : list.length - 1]] : [])];
    }
    return total;
  };
  const join = (piles, a, b) => piles.map((p, i) => (i === b ? [...p, ...piles[a]] : p)).filter((_, i) => i !== a);

  // ---- idea 2: everybody joins at once ----------------------------------------------------------------
  // All the ways to pair up a list, with some pairs already fixed. Equal piles are only tried once.
  const pairings = (sizes, fixed = []) => {
    const out = [], busy = new Set(fixed.flat());
    const go = (i, used, pairs) => {
      if (i === sizes.length) { if (pairs.length) out.push(pairs); return; }
      if (used.has(i)) { go(i + 1, used, pairs); return; }
      go(i + 1, used, pairs); const tried = new Set();
      for (let j = i + 1; j < sizes.length; j++) if (!used.has(j) && !tried.has(sizes[j])) { tried.add(sizes[j]); go(i + 1, new Set([...used, i, j]), [...pairs, [i, j]]); }
    };
    go(0, busy, fixed); return out;
  };
  const after = (sizes, pairs) => { const busy = new Set(pairs.flat()); return [...sizes.filter((_, i) => !busy.has(i)), ...pairs.map(([a, b]) => sizes[a] + sizes[b])]; };
  const longest = (sizes, pairs) => Math.max(...pairs.map(([a, b]) => sizes[a] + sizes[b]));
  const known = new Map();
  const soonest = (sizes, fixed = []) => { // fewest minutes until one pile is left, and the pairs for this round
    if (sizes.length === 1) return { mins: 0, pairs: [] };
    const key = fixed.length ? null : sizes.slice().sort(up).join(); if (key && known.has(key)) return { mins: known.get(key), pairs: null };
    let best = { mins: Infinity, pairs: null };
    for (const pairs of pairings(sizes, fixed)) { const now = longest(sizes, pairs); if (now >= best.mins) continue; const mins = now + soonest(after(sizes, pairs)).mins; if (mins < best.mins) best = { mins, pairs }; }
    if (key) known.set(key, best.mins); return best;
  };
  const plan = (sizes, fixed) => { const goal = soonest(sizes, fixed); return goal.pairs ?? pairings(sizes, fixed).find((p) => longest(sizes, p) + soonest(after(sizes, p)).mins === goal.mins); };
  const bell = (s, l) => { const busy = new Set(s.pairs.flat()); return { piles: [...s.piles.map((p, i) => { const pair = s.pairs.find((x) => x[1] === i); return pair ? [...p, ...s.piles[pair[0]]] : p; }).filter((_, i) => !busy.has(i) || s.pairs.some((x) => x[1] === i))], pairs: [], rounds: s.rounds + 1, used: s.used + longest(heights(l, s), s.pairs) }; };

  // ---- idea 3: sorted piles, face down ------------------------------------------------------------------
  // The lowest number the next hidden sheet of a pile could have.
  const floor = (l, s, p) => (s.open[p] === l.piles[p].length ? Infinity : s.open[p] ? l.piles[p][s.open[p] - 1] : l.tabs[p]);
  const shown = (l, s, p) => l.piles[p].slice(s.gone[p], s.open[p]);
  // A sheet goes on the tray as soon as no pile can hide a lower one.
  const settle = (l, s) => {
    while (s.tray.length < l.m) {
      const faces = l.piles.map((_, p) => shown(l, s, p)[0] ?? Infinity), low = Math.min(...faces), from = faces.indexOf(low);
      if (low === Infinity || l.piles.some((_, p) => faces[p] === Infinity && floor(l, s, p) < low)) return s;
      s = { ...s, tray: [...s.tray, low], gone: s.gone.map((g, p) => (p === from ? g + 1 : g)) };
    }
    return s;
  };
  const flip = (l, s, p) => (p >= 0 && p < l.piles.length && s.open[p] < l.piles[p].length ? settle(l, { ...s, open: s.open.map((n, i) => (i === p ? n + 1 : n)), used: s.used + 1 }) : s);
  // The sheets that must be turned whatever you do: the ones on the tray, and one more wherever something lower could still hide.
  const must = (l) => { const last = l.piles.flat().sort(up)[l.m - 1]; return l.piles.map((pile, p) => { const n = pile.filter((x) => x <= last).length, low = n ? pile[n - 1] : l.tabs[p]; return n + (n < pile.length && low < last ? 1 : 0); }); };
  const lowestTab = (l, s) => { const free = l.piles.map((_, p) => p).filter((p) => !shown(l, s, p).length && s.open[p] < l.piles[p].length); return free.sort((a, b) => floor(l, s, a) - floor(l, s, b))[0]; };

  // ---- idea 4: whistles on a forking path. Fork 1 is the start, fork n leads to 2n (short) and 2n + 1 (long) ----
  const depth = (n) => Math.floor(Math.log2(n)), above = (a, b) => { while (b > a) b >>= 1; return a === b; }; // a is on the way to b
  const free = (l, s, n) => !s.at.some((x) => x && (above(x, n) || above(n, x)));
  const room = (l, list) => sum(list.map((n) => 2 ** (l.deep - depth(n))));
  const openForks = (l, s) => { const out = []; const go = (n) => { if (depth(n) > l.deep) return; if (free(l, s, n)) out.push(n); else if (!s.at.includes(n)) { go(2 * n); go(2 * n + 1); } }; go(2); go(3); return out; };
  const cut = (n, to) => { const out = []; for (let x = to; x !== n; x >>= 1) out.push(x ^ 1); return out; }; // what stays open when `to`, somewhere below n, is taken
  const fits = (l, s, dish, n) => l.counts[dish] !== undefined && s.at[dish] === 0 && Number.isInteger(n) && n > 1 && depth(n) <= l.deep && free(l, s, n) && room(l, openForks(l, { at: s.at.map((x, i) => (i === dish ? n : x)) })) >= s.at.filter((x) => !x).length - 1;
  const fewest = (l, s) => { // fewest blasts for the dishes that have no whistle yet, with the moves
    const left = l.counts.map((_, i) => i).filter((i) => !s.at[i]).sort((a, b) => l.counts[b] - l.counts[a] || a - b);
    // Only the depths of the open forks matter for the cost, so each set of depths is worked out once.
    const seen = new Map(), low = (k, forks) => {
      if (k === left.length) return 0; if (room(l, forks) < left.length - k) return Infinity;
      const key = `${k}/${forks.map(depth).sort(up)}`; if (seen.has(key)) return seen.get(key);
      const best = Math.min(...ways(k, forks).map((w) => w.cost)); seen.set(key, best); return best;
    };
    const ways = (k, forks) => {
      const out = [], tried = new Set();
      for (const n of forks) { if (tried.has(depth(n))) continue; tried.add(depth(n)); for (let to = n; depth(to) <= l.deep; to *= 2) { const rest = [...forks.filter((x) => x !== n), ...cut(n, to)]; out.push({ to, rest, cost: l.counts[left[k]] * depth(to) + low(k + 1, rest) }); } }
      return out;
    };
    let forks = openForks(l, s); const cost = low(0, forks), moves = []; if (cost === Infinity) return { cost, moves: null };
    left.forEach((dish, k) => { const all = ways(k, forks), w = all.reduce((a, b) => (b.cost < a.cost ? b : a)); moves.push({ dish, fork: w.to }); forks = w.rest; });
    return { cost, moves };
  };
  // The last fork that is drawn. Four rows only fit once enough sides are closed.
  const drawn = (l, s) => (l.deep < 4 || s.at.filter(Boolean).length + room(l, openForks(l, s)) <= 9 ? l.deep : 3);
  // Give each dish, in the order `list`, the shortest whistle that is still free.
  const firstFree = (l, list) => { const moves = []; let s = { at: l.counts.map(() => 0) }; for (const dish of list) { let fork = 2; while (fork < 2 ** (l.deep + 1) && !fits(l, s, dish, fork)) fork++; moves.push({ dish, fork }); s = { at: s.at.map((x, i) => (i === dish ? fork : x)) }; } return moves; };

  // ---- idea 5: two drawings at a time. The loser is slid under the winner -------------------------------------
  // A drawing with its beaten ones underneath is written as brackets: "()" beat nobody, "(()())" beat two.
  const kids = (t) => { const out = []; let d = 0, from = 1; for (let i = 1; i < t.length - 1; i++) { d += t[i] === '(' ? 1 : -1; if (!d) { out.push(t.slice(from, i + 1)); from = i + 1; } } return out; };
  const under = (w, t) => `(${[...kids(w), t].sort().join('')})`, seen = new Map();
  const looks = (roots, k) => { // looks needed when the judge always gives the least helpful answer
    if (!k) return 0; if (roots.length === 1) return looks(kids(roots[0]), k - 1); if (k === 1) return roots.length - 1;
    const key = `${roots.slice().sort().join()}/${k}`; if (seen.has(key)) return seen.get(key);
    let best = Infinity; const tried = new Set();
    for (let a = 0; a < roots.length; a++) for (let b = a + 1; b < roots.length; b++) { const id = [roots[a], roots[b]].sort().join(); if (tried.has(id)) continue; tried.add(id); best = Math.min(best, 1 + worst(roots, a, b, k)[0]); }
    seen.set(key, best); return best;
  };
  const worst = (roots, a, b, k) => { const rest = roots.filter((_, i) => i !== a && i !== b), A = looks([...rest, under(roots[a], roots[b])], k), B = looks([...rest, under(roots[b], roots[a])], k); return [Math.max(A, B), A, B]; };
  const beaten = (s, i) => s.over.map((o, j) => (o === i ? j : -1)).filter((j) => j >= 0), roots = (s) => beaten(s, -1);
  const shape = (s, i) => `(${beaten(s, i).map((j) => shape(s, j)).sort().join('')})`;
  const judge = (l, s, a, b) => {
    const r = roots(s), x = r.indexOf(a), y = r.indexOf(b); if (x < 0 || y < 0 || x === y) return s;
    const [, A, B] = worst(r.map((i) => shape(s, i)), x, y, l.k - s.won.length), na = beaten(s, a).length, nb = beaten(s, b).length;
    const first = A !== B ? A > B : na !== nb ? na > nb : (a * 3 + b * 3 + l.side) % 2 === (a < b ? 0 : 1), win = first ? a : b, lose = first ? b : a;
    let t = { ...s, over: s.over.map((o, i) => (i === lose ? win : o)), used: s.used + 1, last: [win, lose] };
    for (let left = roots(t); left.length === 1 && t.won.length < l.k; left = roots(t)) t = { ...t, won: [...t.won, left[0]], over: t.over.map((o, i) => (i === left[0] ? -2 : o === left[0] ? -1 : o)) }; // nobody left to beat: it goes on the wall
    return t;
  };
  // Habits that ignore what is known already: the first two you see, the most successful first, rounds of neighbours.
  const HABITS = [
    () => (s) => roots(s), () => (s) => roots(s).sort((a, b) => beaten(s, b).length - beaten(s, a).length || a - b),
    () => { let line = []; return (s) => { const r = roots(s); line = line.filter((x) => r.includes(x)); if (line.length < 2) line = r; const two = line; line = line.slice(2); return two; }; },
  ];
  const lazy = (l, s, pick) => { while (s.won.length < l.k) { const [a, b] = pick(s); s = judge(l, s, a, b); } return s.used; };

  const PICS = ['flower', 'house', 'star', 'umbrella', 'dog', 'car', 'cake', 'shoe', 'bush', 'bell', 'cup', 'key', 'bulb', 'camera'], FOOD = ['cup', 'sandwich', 'cake', 'bread', 'pot', 'plate', 'jar'];
  const UNIT = [['sheet counted', 'sheets counted'], ['minute', 'minutes'], ['sheet turned', 'sheets turned'], ['blast', 'blasts'], ['look', 'looks']];
  const count = (l, s) => `${s.used} ${UNIT[l.facet][s.used === 1 ? 0 : 1]}`;

  const job = {
    id: 'piles',
    facets: [
      { nudge: 'Both piles get counted again at every join. Which can wait?', aha: (l, s) => `${count(l, s)} for a pile of ${sum(l.sizes)}. Each join counts its sheets again.`,
        term: 'Optimal merge order', idea: 'Joining two sorted files reads every item in both, so an item is read again each time its file is joined. Big files should wait. Always joining the two smallest gives the least total work.',
        formula: 'work = Σ size × times joined', use: 'Merging sorted files on disk, and tidying up the segments of a log-structured database, where files of similar size are joined first.',
        breaks: 'Adding small batches to one huge file rewrites all of it each time. If far more is written to disk than you store, look at how merges are chosen.' },
      { nudge: 'A round lasts as long as its biggest join. What else fits in it?', aha: (l, s) => `${l.n} piles, ${s.rounds} rounds, ${count(l, s)}. A round costs only its longest join.`,
        term: 'Merge sort rounds', idea: 'Join in pairs and the number of piles halves every round, so a thousand piles need ten rounds. Joins in one round do not wait for each other, so extra hands really help.',
        formula: 'rounds = ⌈log₂ n⌉', use: 'Merge sort, adding up numbers across many cores, and combining partial results from many workers.',
        breaks: 'A parallel job that feeds one growing result is as slow as that one step. If extra workers do not help, look for a place where everything passes through a single pile.' },
      { nudge: 'Which pile could still hide something lower than what you see?', aha: (l, s) => `${count(l, s)} out of ${l.piles.flat().length}. The next lowest is always on top of some pile.`,
        term: 'K-way merge with a heap', idea: 'Keep only the next item of each sorted list in view. Take the smallest, then refill from the list it came from. A heap finds it in log k steps. A list whose known minimum is still too high can stay closed.',
        formula: 'n items from k lists: O(n log k)', use: 'Sorting files bigger than memory, paging through results from many shards, and joining logs by time. A known minimum per file lets whole files be skipped.',
        breaks: 'Output that is slightly out of order means one input was not sorted, or a slow source was skipped instead of waited for. Check each input on its own first.' },
      { nudge: 'Busy dishes want short whistles, but a short one closes a whole side.', aha: (l, s) => `${sum(l.counts)} orders, ${count(l, s)}. No whistle is the start of another, so none get mixed up.`,
        term: 'Huffman coding', idea: 'Give frequent things short codes and rare things long ones, and let no code be the start of another, so that no gaps are needed. Joining the two rarest again and again builds the best such code.',
        formula: 'total = Σ count × code length', use: 'Inside ZIP, gzip, PNG and JPEG files, and in the header compression of HTTP/2.',
        breaks: 'It gains nothing when everything is equally common, as in data that is already compressed or encrypted. Zipping a JPEG again only costs time.' },
      { nudge: 'Who could second place have lost to? Keep that list short.', aha: (l, s) => `${count(l, s)}${l.over ? '' : ` for ${l.n} drawings`}. Second place can only have lost to the winner.`,
        term: 'Top k without a full sort', idea: 'You rarely need everything in order. The second best can only have lost to the best, so few looks remain. On a stream, keep a heap of k items and compare each newcomer with the smallest in it.',
        formula: 'best two: n + ⌈log₂ n⌉ − 2, stream: O(n log k)', use: 'Leaderboards, search results, and ORDER BY with LIMIT, where a database only has to keep k rows in memory.',
        breaks: 'A top ten query that sorts millions of rows to disk. Look for a missing limit, a limit applied after the sort, or an index that could deliver the order.' },
    ],
    goal: (l) => ['Make one pile. Every new pile gets counted. Count few sheets.', 'Everyone joins and counts at the same time. Make one pile soon.', `Each pile is sorted. Find the ${l.m} lowest numbers. Turn few sheets.`,
      'Give every dish its own whistle. Fewest blasts for the whole day.', l.over ? `Some were judged already. Find the ${l.k === 2 ? 'two' : 'three'} best in few looks.` : 'Find the two best drawings. The judge looks at two at a time.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f };
        if (f === 0) {
          l.n = 4 + step; l.sizes = Array.from({ length: l.n }, () => rng.int(1, [6, 8, 9, 9][step])); l.par = cheapest(l.sizes); if (new Set(l.sizes).size < 3) continue;
          const chain = (list) => { let run = list[0], total = 0; for (const x of list.slice(1)) { run += x; total += run; } return total; };
          // From the second level on, one growing pile and joining neighbours are not enough. At the end, even pairs from small to large fall short.
          if (step && (chain(l.sizes.slice().sort(up)) <= l.par || inRounds(l.sizes, '', sum) <= l.par) || step === 3 && inRounds(l.sizes, 'sorted', sum) <= l.par) continue;
        }
        if (f === 1) {
          l.n = [4, 8, 6, 7][step]; const one = step === 1 ? 2 : 4; l.sizes = Array.from({ length: l.n }, () => (step < 2 ? one : rng.int(1, 6))); if (step === 0) l.sizes[rng.int(0, 3)] = 3;
          if (step === 3) { l.sizes[rng.int(0, 6)] = rng.int(12, 15); } if (step > 1 && new Set(l.sizes).size < 4) continue;
          l.par = soonest(l.sizes).mins;
          if (step > 1 && ['', 'sorted', 'ends'].some((how) => inRounds(l.sizes, how, (made) => Math.max(...made)) <= l.par)) continue; // everybody busy in every round is not enough: a big pile should sit some out
        }
        if (f === 2) {
          const k = [3, 4, 4, 5][step]; l.m = [3, 4, 5, 6][step]; const pool = rng.sample(upTo(88).map((x) => x + 10), k * (step ? 5 : 4)); l.piles = upTo(k).map((p) => pool.filter((_, i) => i % k === p).sort(up));
          l.tabs = l.piles.map((p) => Math.max(1, p[0] - rng.int(0, step ? 14 : 4))); if (new Set([...l.tabs, ...pool]).size < k + pool.length - k) continue;
          if (l.tabs.some((t, p) => l.piles.some((q, j) => j !== p && q.includes(t))) || new Set(l.tabs).size < k) continue;
          const need = must(l); l.par = sum(need); if (l.par < [4, 5, 7, 8][step] || l.par > 11 || Math.max(...need) < 3 && step) continue;
          if (step > 1 !== need.includes(0)) continue; // at first every pile gets touched, later one never has to be
          l.noUndo = true;
        }
        if (f === 3) {
          l.n = 3 + step; l.deep = [2, 3, 3, 4][step]; l.counts = Array.from({ length: l.n }, () => rng.int(1, 12)); if (new Set(l.counts).size < l.n - (step > 1 ? 1 : 0)) continue;
          l.food = rng.sample(FOOD, l.n); const s = this.init(l), low = cheapest(l.counts), costs = (moves) => sum(moves.map((m) => l.counts[m.dish] * depth(m.fork)));
          if (step > 1 && costs(firstFree(l, upTo(l.n).sort((a, b) => l.counts[b] - l.counts[a]))) <= low) continue; // the busiest first on the shortest is not enough
          const play = fewest(l, s); l.par = play.cost; if (low !== l.par) continue;
          const best = play.moves.map((m) => depth(m.fork)).sort(up).join(); if (step && best !== ['', '1,2,3,3', '2,2,2,3,3', rng.pick(['2,2,3,3,3,3', '2,2,2,3,4,4', '1,3,3,3,4,4'])][step]) continue;
        }
        if (f === 4) {
          [l.n, l.k] = [[4, 2], [6, 2], [8, 2], [8, 3]][step]; l.pics = rng.sample(PICS, l.n); l.side = rng.int(0, 1);
          // The last two start halfway: somebody else's looks have to be read before the next one is chosen.
          if (step > 1) { l.over = upTo(l.n).map(() => -1); for (let i = 0; i < 3; i++) { const [win, lose] = rng.sample(roots(l), 2); l.over[lose] = win; } }
          const s = this.init(l); l.par = looks(roots(s).map((i) => shape(s, i)), l.k); if (step > 1 && HABITS.some((habit) => lazy(l, s, habit()) <= l.par)) continue;
        }
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.tips === 3) continue; }
        return l;
      }
    },
    init: (l) => [
      () => ({ piles: l.sizes.map((_, i) => [i]), used: 0 }), () => ({ piles: l.sizes.map((_, i) => [i]), pairs: [], rounds: 0, used: 0 }), () => ({ open: l.piles.map(() => 0), gone: l.piles.map(() => 0), tray: [], used: 0 }),
      () => ({ at: l.counts.map(() => 0), used: 0 }), () => ({ over: l.over ?? upTo(l.n).map(() => -1), won: [], used: 0, last: null }),
    ][l.facet](),

    // Actions: { a, b } puts pile a on pile b (or lets the judge see a and b), 'go' rings the bell, a pile to turn, { dish, fork }.
    act(l, s, m) {
      const f = l.facet, two = m && Number.isInteger(m.a) && Number.isInteger(m.b) && m.a !== m.b;
      if (f === 0) return two && s.piles[m.a] && s.piles[m.b] ? { piles: join(s.piles, m.a, m.b), used: s.used + height(l, s.piles[m.a]) + height(l, s.piles[m.b]) } : s;
      if (f === 1) { if (m === 'go') return s.pairs.length ? bell(s, l) : s; return two && s.piles[m.a] && s.piles[m.b] && !s.pairs.flat().some((x) => x === m.a || x === m.b) ? { ...s, pairs: [...s.pairs, [m.a, m.b]] } : s; }
      if (f === 2) return Number.isInteger(m) && s.tray.length < l.m ? flip(l, s, m) : s;
      if (f === 3) return m && fits(l, s, m.dish, m.fork) ? { at: s.at.map((x, i) => (i === m.dish ? m.fork : x)), used: s.used + l.counts[m.dish] * depth(m.fork) } : s;
      return two && s.won.length < l.k ? judge(l, s, m.a, m.b) : s;
    },
    // What the best play from here would still cost.
    rest: (l, s) => [() => cheapest(heights(l, s)), () => soonest(heights(l, s), s.pairs).mins, () => sum(must(l).map((n, p) => Math.max(0, n - s.open[p]))), () => fewest(l, s).cost, () => looks(roots(s).map((i) => shape(s, i)), l.k - s.won.length)][l.facet](),
    status(l, s) {
      const f = l.facet, over = [() => s.piles.length === 1, () => s.piles.length === 1, () => s.tray.length === l.m, () => !s.at.includes(0), () => s.won.length === l.k][f]();
      const extra = s.used + (over ? 0 : this.rest(l, s)) - l.par, near = [Math.max(2, l.par * 0.1), Math.max(2, l.par * 0.15), 1, Math.max(1, l.par * 0.06), 1][f];
      return { over, won: over, tips: extra <= 0 ? 3 : extra <= near ? 2 : 1, text: `${count(l, s)}, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      const f = l.facet, moves = []; if (this.status(l, s).tips < 3) return null;
      if (f === 3) { // any order costs the same, so take first what can be reached on the board
        const left = fewest(l, s).moves; while (left.length) { const i = Math.max(0, left.findIndex((m) => depth(m.fork) <= drawn(l, s))), [m] = left.splice(i, 1); moves.push(m); s = this.act(l, s, m); } return moves;
      }
      while (!this.status(l, s).over) {
        let m;
        if (f === 0) { const [a, b] = smallest(heights(l, s)); m = { a, b }; }
        if (f === 1) { const next = plan(heights(l, s), s.pairs)[s.pairs.length]; m = next ? { a: next[0], b: next[1] } : 'go'; }
        if (f === 2) m = lowestTab(l, s);
        if (f === 4) { const r = roots(s), t = r.map((i) => shape(s, i)), k = l.k - s.won.length, now = looks(t, k); outer: for (let a = 0; a < r.length; a++) for (let b = a + 1; b < r.length; b++) if (1 + worst(t, a, b, k)[0] === now) { m = { a: r[a], b: r[b] }; break outer; } }
        moves.push(m); s = this.act(l, s, m);
      }
      return moves;
    },
    // The obvious way: from left to right on to one growing pile; one sheet from each pile in turn; the first dish the shortest whistle; the best so far against the next.
    naive(l) {
      const f = l.facet, moves = []; let s = this.init(l);
      if (f === 3) return firstFree(l, upTo(l.n));
      while (!this.status(l, s).over && moves.length < 60) {
        let m;
        if (f === 0) m = { a: 1, b: 0 };
        if (f === 1) m = s.pairs.length ? 'go' : { a: 1, b: 0 };
        if (f === 2) m = l.piles.map((_, p) => p).filter((p) => s.open[p] < l.piles[p].length).sort((a, b) => s.open[a] - s.open[b] || a - b)[0];
        if (f === 4) { const r = roots(s), best = r.includes(s.last?.[0]) ? s.last[0] : r[0]; m = { a: best, b: r.find((x) => x !== best) }; }
        moves.push(m); s = this.act(l, s, m);
      }
      return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet;
      // A pile of paper seen from the front and a little from above. Its foot is at 0,0. `layers` is a list of [sheets, colour].
      const paper = (layers, w, unit) => {
        const g = K.el('g'), a = w / 2; let y = 0;
        for (const [n, c] of layers) for (let i = 0; i < n; i++) { const d = ((i * 7 + n * 3) % 5) - 2; g.append(K.rect(-a + d * 0.6, y - unit, w, unit, i % 2 ? c : `${c}-d`, Math.min(2, unit / 3))); y -= unit; }
        const c = layers.length ? layers[layers.length - 1][1] : 'paper'; if (y) g.append(K.path(`M${-a} ${y}L${7 - a} ${y - 13}H${a - 7}L${a} ${y}Z`, 'paper'), K.path(`M${12 - a} ${y - 9}H${a - 16}M${10 - a} ${y - 4.500}H${a - 22}`, 'none', { stroke: `${c}-d`, 'stroke-width': 2, 'stroke-linecap': 'round' }));
        g.rise = -y; return g;
      };
      const desk = (y, x = 10, w = 340) => K.el('g', {}, K.rect(x, y, w, 13, 'peach-d', 6), K.rect(x, y, w, 9, 'peach', 4));
      const press = (a, node) => act(a).then((ok) => { if (ok === false) node?.shake(); return ok; });
      return [joining, joining, turning, whistles, contest][f]();

      // ---- piles on desks, one pair of hands or many ----
      function joining() {
        const many = f === 1, w = many ? 62 : 68, total = sum(l.sizes), few = l.n === 4, most = sum(l.sizes.slice().sort(up).slice(4 - l.n)), // the tallest pile that can still stand in the top row
          unit = few ? Math.min(many ? 14 : 16, (many ? 210 : 250) / total) : Math.min(12, (many ? 128 : 186) / total, (many ? 106 : 126) / most), bar = K.g(), room = K.g(), folk = K.g(), heap = K.g(); let held = null, now = null, nodes = [];
        stage.append(bar, room, folk, heap); const go = many ? K.btn({ x: 180, y: 424, w: 160, label: 'Ring the bell', on: () => act('go') }) : null; if (go) stage.append(go);
        const spot = (n, i) => { const first = n > 4 ? Math.ceil(n / 2) : n, r = i < first ? 0 : 1, many2 = r ? n - first : first, cw = Math.min(112, 344 / many2); return [180 + ((r ? i - first : i) - (many2 - 1) / 2) * cw, n > 4 ? (many ? [186, 336] : [206, 370])[r] : many ? 322 : 346, cw]; };
        // The bar fills with what has been spent. The flag is the best that can be done.
        const paintBar = (used) => {
          const full = l.par * 1.45, x = (v) => 62 + Math.min(1, v / full) * 230, bad = used > l.par; K.clear(bar);
          bar.append(K.art(many ? 'clock' : 'pencil', 32, 40, 40), K.rect(62, 29, 230, 22, 'well', 11), used ? K.rect(62, 29, Math.max(22, x(used) - 62), 22, bad ? 'rose' : 'sage', 11) : K.g(), K.line(x(l.par), 22, x(l.par), 56, 'ink', 3), K.path(`M${x(l.par)} 14 l16 6-16 7Z`, 'butter-d'), K.text(322, 40, used, { size: 20, weight: 700, fill: used ? 'ink' : 'soft' }));
        };
        const pick = (i) => {
          if (held === null) { if (many && now.pairs.flat().includes(i)) { K.sfx('soft'); nodes[i].shake(200); return; } held = i; K.sfx('tap'); nodes[i].lift.move(0, -14, 120); return; }
          const from = held; held = null; if (from === i) { K.sfx('soft'); nodes[i].lift.move(0, 0, 120); } else act({ a: from, b: i }).then((ok) => ok === false && paint(now));
        };
        const paint = (s) => {
          now = s; held = null; paintBar(s.used); [room, folk, heap].forEach(K.clear); const n = s.piles.length;
          for (const y of new Set(s.piles.map((_, i) => spot(n, i)[1]))) room.append(desk(y));
          nodes = s.piles.map((pile, i) => {
            const [x, y, cw] = spot(n, i), pair = many ? s.pairs.findIndex((p) => p.includes(i)) : -1, slim = pair >= 0, side = slim ? (s.pairs[pair][0] === i ? 1 : -1) : 0, home = slim ? spot(n, s.pairs[pair][1]) : [x, y], pw = slim ? Math.min(w, cw / 2 - 4) : w;
            if (slim && side === 1) { room.append(K.rect(x - w / 2, y - 26, w, 24, 'none', 6, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 6' })); const high = Math.max(...s.pairs[pair].map((k) => height(l, s.piles[k]))) * unit; folk.append(K.person(s.pairs[pair][1] * 5 + s.rounds * 3 + 2, home[0], home[1] - high - 37, 44)); }
            const g = K.g(home[0] + side * (pw / 2 + 2), home[1]), art = paper(pile.map((k) => [l.sizes[k], TINT[k % 6]]), pw, unit), size = height(l, pile);
            g.append(K.rect(-Math.max(44, pw) / 2, -Math.max(54, art.rise + 16), Math.max(44, pw), Math.max(54, art.rise + 16) + 28, 'transparent'), g.lift = K.g(0, 0, art), g.tag = K.g(0, 0, K.rect(-16, 14, 32, 23, 'paper', 11, { stroke: 'line', 'stroke-width': 1.5 }), K.text(0, 25.500, size, { size: 16, weight: 700, fill: 'on' }))); heap.append(g); g.mid = -Math.max(20, art.rise / 2);
            return K.drag(g, { label: `Pile of ${size}`, zones: () => now.piles.map((_, j) => { const [X, Y, W] = spot(now.piles.length, j); return { id: j, x: X, y: Y - 40, w: W - 20, h: 100 }; }), onTap: () => pick(i), onDrop: (j) => { if (j === i || many && now.pairs.flat().some((q) => q === i || q === j)) return false; held = null; act({ a: i, b: j }).then((ok) => ok === false && paint(now)); return true; } });
          });
          if (go) { go.set({ dim: !s.pairs.length || n === 1 }); }
        };
        return {
          async draw(s, prev, m) {
            if (!prev) return paint(s);
            const n = prev.piles.length;
            if (m !== 'go') {
              const [x, y] = spot(n, m.b), g = nodes[m.a]; heap.append(g); if (!many) g.tag.remove(); K.sfx('place');
              if (many) { await g.move(x + 20, y, 200); paint(s); return undefined; }
              await g.move(x, y - height(l, prev.piles[m.b]) * unit, 230); K.sfx('soft');
            } else { K.sfx('good'); folk.replaceChildren(); for (const [a, b] of prev.pairs) { const [x, y] = spot(n, b); nodes[b].move(x, y, 260); heap.append(nodes[a]); nodes[a].tag.remove(); nodes[a].move(x, y - height(l, prev.piles[b]) * unit, 260); } await K.wait(280); }
            // The bar runs up while the sheets are being moved, then the rest closes ranks.
            if (!many) { const [x, y] = spot(n, m.b), ruler = K.g(x, y, K.rect(-w / 2 - 9, -2, w + 18, 4, 'ink', 2)); heap.append(ruler); ruler.move(x, y - (height(l, prev.piles[m.a]) + height(l, prev.piles[m.b])) * unit, 156); } // counted from the foot to the top
            const steps = 6; for (let i = 1; i <= steps; i++) { paintBar(Math.round(prev.used + ((s.used - prev.used) * i) / steps)); await K.wait(26); }
            const old = nodes.map((g) => [g.x0, g.y0]), keep = prev.piles.map((_, i) => i).filter((i) => (m === 'go' ? !prev.pairs.some((p) => p[0] === i) : i !== m.a)); paint(s);
            nodes.forEach((g, i) => { const [x, y] = [g.x0, g.y0]; g.at(...old[keep[i]]); g.move(x, y, 190); }); await K.wait(195); return undefined;
          },
          where: (s, m) => { if (m === 'go') return [{ tap: [180, 424] }]; const at = (i) => { const [x, y] = spot(s.piles.length, i); return [x, y + 22]; }; return [{ tap: at(m.a) }, { tap: at(m.b) }]; },
        };
      }

      // ---- sorted piles, face down ----
      function turning() {
        const k = l.piles.length, cw = 344 / k, x = (p) => 180 + (p - (k - 1) / 2) * cw, w = Math.min(74, cw - 12), base = 244, tw = Math.min(58, 340 / l.m), tx = (i) => 180 + (i - (l.m - 1) / 2) * tw, wall = K.g(), heap = K.g(), faces = K.g(), done = K.g(); stage.append(wall, heap, done, faces);
        wall.append(K.rect(180 - (tw * l.m) / 2 - 6, 18, tw * l.m + 12, 84, 'well', 14)); 
        wall.append(desk(base)); l.piles.forEach((_, p) => wall.append(K.rect(x(p) - w / 2 + 1, 293, w - 2, 58, 'none', 7, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 6' }))); // where a turned sheet goes
        const stacks = l.piles.map((_, p) => { const g = K.g(x(p), base); heap.append(g); return K.tap(g, () => press(p, g), `Pile ${p + 1}`); });
        const sheet = (v, p, wide, tall) => K.g(0, 0, K.rect(-wide / 2, -tall / 2, wide, tall + 3, `${TINT[p]}-d`, 7), K.rect(-wide / 2 + 1.500, -tall / 2 + 1.500, wide - 3, tall - 1.500, 'paper', 6), K.rect(-wide / 2 + 1.500, tall / 2 - 19, wide - 3, 19, TINT[p], 6), K.text(0, -tall / 2 + 15, v, { size: 22, weight: 700, fill: 'on', w: wide - 4 }));
        const lay = (p, i) => [x(p), 322 + i * 27];
        const paint = (s) => {
          stacks.forEach((g, p) => {
            K.clear(g); const left = l.piles[p].length - s.open[p], bound = floor(l, s, p), h = left * 13; g.append(K.rect(-w / 2 - 3, -112, w + 6, 154, 'transparent'));
            for (let i = 0; i < left; i++) g.append(K.rect(-w / 2 + (i % 2 ? 1.5 : 0), -13 * (i + 1), w, 12, i % 2 ? TINT[p] : `${TINT[p]}-d`, 4));
            if (left) g.append(K.path(`M${-w / 2} ${-h}L${8 - w / 2} ${-h - 22}H${w / 2 - 8}L${w / 2} ${-h}Z`, TINT[p]), K.path(`M${-w / 2 + 17} ${-h - 6}L${-w / 2 + 21} ${-h - 16}H${w / 2 - 21}L${w / 2 - 17} ${-h - 6}Z`, `${TINT[p]}-d`)); // the blank back of the top sheet
            g.append(K.text(0, 29, left ? `${s.open[p] ? 'over' : 'from'} ${bound}` : 'empty', { size: 16, weight: 700, fill: left ? 'ink' : 'soft', w: cw - 4, lines: 1 }));
          });
          K.clear(faces); K.clear(done); faces.list = {}; for (let i = s.tray.length; i < l.m; i++) done.append(K.rect(tx(i) - tw / 2 + 4, 29, tw - 8, 62, 'none', 8, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 6' }), K.text(tx(i), 60, i + 1, { size: 18, fill: 'soft' }));
          l.piles.forEach((_, p) => shown(l, s, p).forEach((v, i) => { const g = sheet(v, p, w, 60); g.at(...lay(p, i)); faces.append(g); faces.list[v] = g; }));
          s.tray.forEach((v, i) => { const g = sheet(v, l.piles.findIndex((q) => q.includes(v)), tw - 8, 60); g.at(tx(i), 60); done.append(g); });
        };
        return {
          async draw(s, prev, p) {
            if (!prev) return paint(s);
            const v = l.piles[p][prev.open[p]], half = { ...prev, open: s.open }; paint(half); const g = faces.list[v], [X, Y] = [g.x0, g.y0]; g.at(x(p), base - 60); K.sfx('tap'); await g.move(X, Y, 220);
            const fresh = s.tray.slice(prev.tray.length); if (s.used > prev.used && s.open[p] > must(l)[p]) { K.sfx('no'); await g.shake(200); }
            for (const [i, n] of fresh.entries()) { K.sfx('coin'); const q = faces.list[n]; faces.append(q); await q.move(tx(prev.tray.length + i), 60, Math.max(140, 260 - fresh.length * 30)); }
            paint(s); return undefined;
          },
          where: (s, p) => [{ tap: [x(p), base - 10] }],
        };
      }

      // ---- whistles on a forking path ----
      function whistles() {
        const D = l.deep, flow = D === 4, rh = [0, 0, 78, 62, 51][D], y = (n) => 40 + depth(n) * rh, r = D === 2 ? 27 : 18.5, base = 404, cw = Math.min(80, 344 / l.n), px = (i) => 180 + (i - (l.n - 1) / 2) * cw, unit = Math.min(7, 70 / Math.max(...l.counts)), pw = Math.min(50, cw - 10);
        const paths = K.g(), spots = K.g(), shelf = K.g(), heap = K.g(); let held = null, now = null, X = {}; stage.append(paths, shelf, spots, heap); shelf.append(desk(base));
        const all = upTo(2 ** (D + 1)).filter((n) => n > 1), x = (n) => X[n];
        // Where every fork stands. On the deepest board a closed side shrinks, which leaves room for the next row.
        const layout = (s) => {
          const V = drawn(l, s), ends = [], at = {}; const go = (n) => { if (depth(n) === V || flow && s.at.includes(n)) { ends.push(n); return; } go(2 * n); go(2 * n + 1); }; go(1);
          ends.forEach((n, i) => { at[n] = 180 + (i - (ends.length - 1) / 2) * (344 / ends.length); }); const mid = (n) => at[n] ??= (mid(2 * n) + mid(2 * n + 1)) / 2; mid(1); return at;
        };
        const mark = (short, X, Y, c = 'on', z = 1) => (short ? K.circle(X, Y, 4.500 * z, c) : K.rect(X - 9 * z, Y - 3.500 * z, 18 * z, 7 * z, c, 3.500 * z)), mz = D === 2 ? 1 : 0.72;
        const forks = all.map((n) => { const g = K.g(180, y(n)); g.n = n; return K.tap(g, () => { if (held === null) return; const dish = held; held = null; press({ dish, fork: n }, g).then((ok) => ok === false && paint(now)); }, `Whistle of ${depth(n)}`); });
        const cards = l.counts.map((c, i) => {
          const g = K.g(px(i), base, K.rect(-cw / 2 + 2, -unit * c - 52, cw - 4, unit * c + 88, 'transparent')); g.body = K.g(0, 0, paper([[c, TINT[i % 6]]], pw, unit), K.art(l.food[i], 0, -unit * c - 26, 38)); g.append(g.body, K.g(0, 0)); heap.append(g);
          return K.drag(g, { label: `${l.food[i]}, ${c} orders`, zones: () => all.filter((n) => X[n] !== undefined).map((n) => ({ id: n, x: x(n), y: y(n) + 40, w: r * 2, h: r * 2 })), onTap: () => pick(i), onDrop: (n) => { if (now.at[i] || !fits(l, now, i, n)) return false; held = null; act({ dish: i, fork: n }); return true; } });
        });
        const pick = (i) => { if (now.at[i]) return; if (held !== null) { const was = held; held = null; cards[was].body.move(0, 0, 100); if (was === i) return; } held = i; K.sfx('tap'); cards[i].body.move(0, -14, 120); };
        const roads = (s) => {
          K.clear(paths); const top = x(1), shut = (n) => s.at.some((q) => q && q !== n && above(q, n));
          for (const n of all) { if (x(n) === undefined) continue; const p = n >> 1, off = shut(n), used = s.at.some((q) => q && above(n, q)); paths.append(K.line(x(p), y(p), x(n), y(n), used ? 'butter-d' : 'line', used ? 6 : 3.500, off ? { opacity: 0.22 } : {})); if (!off) { const mx = x(p) * 0.52 + x(n) * 0.48, my = y(p) * 0.52 + y(n) * 0.48; paths.append(K.circle(mx, my, 12 * mz, 'paper', { stroke: used ? 'butter-d' : 'line', 'stroke-width': 1.500 }), mark(n % 2 === 0, mx, my, 'on', mz)); } }
          paths.append(K.circle(top, 40, 27, 'butter-d'), K.circle(top, 37, 27, 'butter'), K.path('M-13-5H3a10 10 0 1 1-9 12L-13 4Z', 'on', { transform: `translate(${top + 1} 35)` }), K.circle(top + 4, 42, 4, 'butter')); // the whistle
        };
        const paint = (s) => {
          now = s; held = null; X = layout(s); roads(s);
          forks.forEach((g) => {
            const { n } = g, who = s.at.indexOf(n), on = who >= 0, able = free(l, s, n); K.clear(g); if (x(n) === undefined || !on && !able) { g.remove(); return; } spots.append(g); g.at(x(n), y(n)); g.style.pointerEvents = on ? 'none' : '';
            if (on) g.append(K.circle(0, 2, r + 2, `${TINT[who % 6]}-d`), K.circle(0, 0, r + 2, TINT[who % 6]), K.art(l.food[who], 0, 0, r * 1.7)); else g.append(K.circle(0, 0, r, 'stage', { stroke: 'line', 'stroke-width': 2.500, 'stroke-dasharray': '4 5' }), K.text(0, 1, depth(n), { size: 15, weight: 700, fill: 'soft' }));
          });
          cards.forEach((g, i) => {
            const n = s.at[i], code = g.lastChild; g.at(px(i), base); g.body.at(0, 0); g.body.style.opacity = n ? 0.25 : 1; K.clear(code);
            if (!n) { code.append(K.text(0, 28, `${l.counts[i]}×`, { size: 18, weight: 700 })); return; }
            const bits = n.toString(2).slice(1), wide = [...bits].map((b) => (b === '0' ? 11 : 21)); const fit = Math.min(1, (cw - 10) / sum(wide)); let at = (-sum(wide) / 2) * fit; [...bits].forEach((b, j) => { code.append(mark(b === '0', at + (wide[j] / 2) * fit, 28, 'ink', fit)); at += wide[j] * fit; });
          });
        };
        return {
          async draw(s, prev, m) {
            if (!prev) return paint(s);
            const g = cards[m.dish]; heap.append(g); K.sfx('place'); g.body.move(0, 0, 120); g.lastChild.replaceChildren(); await g.move(x(m.fork), y(m.fork) + 26, 240); const old = { ...X }; paint(s); const to = { ...X };
            if (flow && Object.keys(to).some((n) => old[n] !== undefined && old[n] !== to[n])) for (let i = 1; i <= 7; i++) { for (const n in to) X[n] = old[n] === undefined ? to[n] : old[n] + ((to[n] - old[n]) * i) / 7; roads(s); forks.forEach((k) => k.isConnected && k.at(X[k.n], y(k.n))); await K.wait(24); }
            K.sfx(s.at.includes(0) ? 'soft' : 'good'); await forks[m.fork - 2].pop(200);
            if (!s.at.includes(0)) for (const n of s.at) { forks[n - 2].pop(220); K.sfx('tap'); await K.wait(110); } return undefined;
          },
          where: (s, m) => [{ tap: [px(m.dish), base + 24] }, { tap: [layout(s)[m.fork], y(m.fork)] }],
        };
      }

      // ---- drawings, two at a time ----
      function contest() {
        const z = 70, top = 126, wall = K.g(), lines = K.g(), heap = K.g(); let held = null, now = null; stage.append(wall, lines, heap);
        const two = l.k === 2, fx = (i) => 180 + (i - (l.k - 1) / 2) * 92 + (two ? 43 : 34); const boss = K.g(two ? 31 : 0, 0, K.person(l.side * 4 + 9, 48, 66, 74), K.path('M34 62h11M51 62h11M45 62q3-3 6 0', 'none', { stroke: 'on', 'stroke-width': 2.200 }), K.circle(39.500, 62, 6.500, 'none', { stroke: 'on', 'stroke-width': 2.200 }), K.circle(56.500, 62, 6.500, 'none', { stroke: 'on', 'stroke-width': 2.200 })); wall.append(boss);
        for (let i = 0; i < l.k; i++) wall.append(K.rect(fx(i) - 40, 22, 80, 84, 'butter-d', 9), K.rect(fx(i) - 40, 18, 80, 84, 'butter', 9), K.rect(fx(i) - 32, 26, 64, 68, 'paper', 5), K.text(fx(i), 60, i + 1, { size: 30, weight: 700, fill: 'on' }));
        const cards = l.pics.map((pic, i) => {
          const g = K.g(); g.edge = K.rect(-z / 2, -z / 2, z, z, 'none', 8, { stroke: 'lilac-d', 'stroke-width': 4 }); heap.append(g);
          g.face = K.el('g', { style: 'transition: transform 0.24s' }, K.rect(-z / 2, -z / 2 + 3, z, z, 'paper-d', 8), K.rect(-z / 2, -z / 2, z, z, 'paper', 8), K.art(pic, 0, 0, z * 0.78), g.edge); g.append(g.face);
          return K.drag(g, { label: `Drawing: ${pic}`, zones: () => { const at = places(now); return roots(now).map((j) => ({ id: j, x: at[j][0], y: at[j][1], w: z * at[j][2], h: z * at[j][2] })); }, onTap: () => pick(i), onDrop: (j) => { if (j === i || !roots(now).includes(i)) return false; held = null; act({ a: i, b: j }).then((ok) => ok === false && paint(now)); return true; } });
        });
        const pick = (i) => { if (now.over[i] !== -1 || now.won.length === l.k) return; if (held === null) { held = i; K.sfx('tap'); cards[i].move(cards[i].x0, cards[i].y0 - 16, 120); return; } const from = held; held = null; if (from === i) { K.sfx('soft'); paint(now); } else act({ a: from, b: i }); };
        // Beaten drawings hang below the one that beat them, a little smaller.
        // One or two rows of them, whichever leaves the larger drawings. A place is x, y and size.
        const places = (s) => {
          const at = {}, less = 0.76, below = (i) => sum(beaten(s, i).map((j) => wide(j, less))), wide = (i, me) => Math.max(me, below(i)), deep = (i) => 1 + Math.max(0, ...beaten(s, i).map(deep)), r = roots(s), H = 440 - top, gap = 16, drop = (t) => 1 + less * (t - 1); let best = null;
          for (let cut = 1; cut <= r.length; cut++) {
            const rows = [r.slice(0, cut), r.slice(cut)].filter((q) => q.length), across = rows.map((q) => sum(q.map((i) => wide(i, 1)))), cw = Math.min(130, 344 / Math.max(...across)), tall = rows.map((q) => Math.max(...q.map(deep)));
            const size = Math.min(cw / 1.14, (H - gap * (rows.length - 1) - 15 * sum(tall)) / sum(tall.map(drop))) / z, even = -Math.abs(across[0] - (across[1] ?? 0)); if (!best || size > best.size + 0.01 || size > best.size - 0.01 && even > best.even) best = { rows, cw, tall, size, even };
          }
          if (best) {
            const { rows, cw, tall, size } = best, high = tall.map((t) => z * size * drop(t) + 15 * t); let y = top + (H - sum(high) - gap * (rows.length - 1)) * 0.4 + (z * size) / 2;
            rows.forEach((q, k) => { let x = 180 - (sum(q.map((i) => wide(i, 1))) * cw) / 2; const put = (i, from, Y, me) => { const w = wide(i, me); at[i] = [from + (w * cw) / 2, Y, size * me]; let f0 = from + ((w - below(i)) * cw) / 2; for (const j of beaten(s, i)) { put(j, f0, Y + (z * size * (me + less)) / 2 + 15, less); f0 += wide(j, less) * cw; } }; for (const i of q) { put(i, x, y, 1); x += wide(i, 1) * cw; } y += high[k] + gap; });
          }
          s.won.forEach((i, k) => { at[i] = [fx(k), 60, 0.8]; }); return at;
        };
        const string = (s, at) => { K.clear(lines); s.over.forEach((o, i) => { if (o >= 0) lines.append(K.path(`M${at[o][0]} ${at[o][1] + (z / 2) * at[o][2]}v8H${at[i][0]}V${at[i][1] - (z / 2) * at[i][2]}`, 'none', { stroke: 'line', 'stroke-width': 3, 'stroke-linejoin': 'round' })); }); };
        const size = (g, k) => { g.face.style.transform = `scale(${k})`; };
        const look = (s) => cards.forEach((g, i) => { const live = s.over[i] === -1 && s.won.length < l.k; g.edge.style.opacity = live ? 1 : 0; g.style.opacity = live || s.over[i] === -2 ? 1 : 0.72; g.style.pointerEvents = live ? '' : 'none'; });
        const paint = (s) => { now = s; held = null; const at = places(s); cards.forEach((g, i) => { g.at(at[i][0], at[i][1]); size(g, at[i][2]); }); string(s, at); look(s); };
        return {
          async draw(s, prev, m) {
            if (!prev) return paint(s);
            const [win, lose] = s.last; now = s; heap.append(cards[lose], cards[win]); K.clear(lines);
            // Side by side in front of the judge, then the loser goes under the winner.
            const p0 = places(prev), half = z * p0[m.b][2] * 0.54, mx = Math.max(half * 2 + 6, Math.min(354 - half * 2, p0[m.b][0])), my = p0[m.b][1]; cards[m.a].move(mx - half, my, 200); await cards[m.b].move(mx + half, my, 200); boss.pop(200); K.sfx('good'); cards[win].pop(220); await cards[lose].fade(0.6, 160);
            const mid = { ...prev, over: prev.over.map((o, i) => (i === lose ? win : o)) }, a = places(mid), glide = (to, ms) => cards.forEach((g, i) => { g.move(to[i][0], to[i][1], ms); size(g, to[i][2]); }); glide(a, 240); await K.wait(240); string(mid, a);
            if (s.won.length > prev.won.length) { K.sfx('coin'); K.clear(lines); const b = places(s); for (const i of s.won.slice(prev.won.length)) heap.append(cards[i]); glide(b, 320); await K.wait(330); }
            paint(s); return undefined;
          },
          where: (s, m) => { const at = places(s); return [{ tap: at[m.a].slice(0, 2) }, { tap: at[m.b].slice(0, 2) }]; },
        };
      }
    },
  };
  ODD.job(job);
}
})();
