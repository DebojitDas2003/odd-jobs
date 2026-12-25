// Newsroom
(() => {
// House Detective: something in the house is wrong. The attic shows what is wrong, the rooms below hold the suspects.
// Where an answer is hidden, the board always gives the least helpful honest answer, so luck never pays.
{
  const { ODD } = globalThis;
  const range = (n) => [...Array(n).keys()];
  const bits = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
  const coins = (waste) => (waste <= 0 ? 3 : waste === 1 ? 2 : 1);

  // ---- 0. one lamp that works, a box of old parts ------------------------------------------------
  // A socket is [old parts not tried yet, what sits in it]: g is known good, b is known bad, x is in doubt.
  const BOX = [[1, 1, 1], [2, 1, 1], [2, 2, 1], [3, 2, 2]];
  const doubts = (b) => b.reduce((n, q) => n + q[0] + (q[1] === 'x' ? 1 : 0), 0);
  const settle = (b) => { // what the lamp can say about these sockets
    const xs = b.filter((q) => q[1] === 'x').length, as = (m) => b.map((q) => [q[0], q[1] === 'x' ? m : q[1]]);
    if (!xs || b.some((q) => q[1] === 'b')) return [b];
    return xs === 1 ? [as('g'), as('b')] : [as('g'), b];
  };
  const lampMemo = new Map();
  const lampWithin = (b, k) => {
    const u = doubts(b); if (!u) return true; if (u > k) return false;
    const key = `${b.map((q) => q.join('')).sort().join()}/${k}`; if (lampMemo.has(key)) return lampMemo.get(key);
    const ok = b.some((q, i) => [q[1] === 'g' ? null : [q[0] + (q[1] === 'x' ? 1 : 0), 'g'], q[0] && q[1] !== 'x' ? [q[0] - 1, 'x'] : null]
      .some((o) => o && settle(b.map((p, j) => (j === i ? o : p))).every((a) => lampWithin(a, k - 1))));
    lampMemo.set(key, ok); return ok;
  };
  const lampNeed = (b) => { let k = doubts(b); while (!lampWithin(b, k)) k++; return k; };
  const sockets = (l, fit, ans) => range(3).map((j) => {
    const f = fit[j];
    return [l.parts.filter((k, p) => k === j && ans[p] === null && f !== p).length, f >= 100 ? 'g' : ans[f] === null ? 'x' : ans[f] === 'good' ? 'g' : 'b'];
  });

  // ---- 1. what trips the fuse --------------------------------------------------------------------
  const fuses = {};
  const fuse = (l) => (fuses[`${l.n},${l.k}`] ??= (() => {
    const who = l.k === 1 ? range(l.n).map((i) => 1 << i) : range(l.n).flatMap((i) => range(l.n).filter((j) => j > i).map((j) => (1 << i) | (1 << j)));
    return { k: l.k, n: l.n, who, inside: range(1 << l.n).map((on) => who.reduce((m, w, i) => ((w & on) === w ? m | (1 << i) : m), 0)), memo: new Map() };
  })());
  const fuseWithin = (f, C, t) => {
    const c = bits(C); if (c <= 1) return true; if (t <= 0 || c > 2 ** t) return false; if (f.k === 1) return true;
    const key = C * 8 + t; if (f.memo.has(key)) return f.memo.get(key);
    const cap = 2 ** (t - 1), seen = new Set(); let ok = false;
    for (let on = (1 << f.n) - 1; on > 0 && !ok; on--) {
      const a = C & f.inside[on], b = C & ~a; if (!a || !b || seen.has(a)) continue; seen.add(a);
      ok = bits(a) <= cap && bits(b) <= cap && fuseWithin(f, a, t - 1) && fuseWithin(f, b, t - 1);
    }
    f.memo.set(key, ok); return ok;
  };
  const fuseNeed = (f, C) => { let t = 0; while (!fuseWithin(f, C, t)) t++; return t; };
  const inAny = (f, C) => f.who.reduce((m, w, i) => ((C >> i) & 1 ? m | w : m), 0);
  const inAll = (f, C) => f.who.reduce((m, w, i) => ((C >> i) & 1 ? m & w : m), (1 << f.n) - 1);

  // ---- 2. the trail of hands ---------------------------------------------------------------------
  const trails = {};
  const trail = (next) => (trails[next.join()] ??= (() => {
    const sub = next.map(() => 0); next.forEach((_, i) => { let h = i; while (h >= 0) { sub[h] |= 1 << i; h = next[h]; } });
    return { sub, memo: new Map(), deep: next.map((_, i) => { let d = 0, h = i; while (next[h] >= 0) { d++; h = next[h]; } return d; }) };
  })());
  const trailNeed = (t, C) => {
    const c = bits(C); if (c <= 1) return 0; if (t.memo.has(C)) return t.memo.get(C);
    const floor = Math.ceil(Math.log2(c)); let best = Infinity;
    for (const m of t.sub) { const a = C & m, b = C & ~m; if (a && b) best = Math.min(best, 1 + Math.max(trailNeed(t, a), trailNeed(t, b))); if (best === floor) break; }
    t.memo.set(C, best); return best;
  };

  // ---- 3. bells on wires -------------------------------------------------------------------------
  // Trouble walks one wire a minute. Every wire goes from a lower number to a higher one.
  const spread = (links, start) => {
    const t = start.slice();
    for (let v = 0; v < t.length; v++) for (const [a, b] of links) if (b === v && t[a] !== null && (t[v] === null || t[a] + 1 < t[v])) t[v] = t[a] + 1;
    return t;
  };
  const stories = (links, bell, time, most) => { // every set of broken things that explains exactly these bells
    const n = bell.length, out = [];
    const go = (from, set, start) => {
      if (set.length) { const t = spread(links, start); if (bell.every((has, i) => !has || t[i] === time[i])) { const k = set.join(); if (!out.includes(k)) out.push(k); } }
      if (set.length === most || out.length > 1) return;
      for (let i = from; i < n; i++) {
        if (bell[i] && time[i] === null) continue;
        for (const at of bell[i] ? [time[i]] : range(8).map((x) => x - 2)) { const s = start.slice(); s[i] = at; go(i + 1, [...set, i], s); }
      }
    };
    go(0, [], Array(n).fill(null)); return out;
  };
  const ringing = (l, left) => { const on = l.spots.map((_, i) => left.includes(i)); for (let v = 0; v < on.length; v++) for (const [a, b] of l.links) if (b === v && on[a]) on[v] = true; return on; };

  // ---- 4. where to set the bell ------------------------------------------------------------------
  const TOP = 6, MISS = 5;
  const runs = (h, L, M) => { // which minutes belong to a long enough stretch above the line
    const hit = h.map(() => false);
    for (let i = 0; i < h.length; i++) { let j = i; while (j < h.length && h[j] >= L) j++; if (j - i >= M) for (let k = i; k < j; k++) hit[k] = true; i = Math.max(i, j); }
    return hit;
  };
  const rings = (h, L, M) => runs(h, L, M).some(Boolean);
  const judge = (l, L, M) => { let miss = 0, fa = 0; for (const n of l.nights) { const r = rings(n.h, L, M); if (n.fire && !r) miss++; if (!n.fire && r) fa++; } return { miss, fa, cost: miss * MISS + fa }; };
  const dials = (l) => range(TOP).flatMap((L) => range(l.two ? 4 : 1).map((M) => [L + 1, M + 1]));
  const toDial = (s, [L, M]) => [...Array(Math.abs(L - s.L)).fill(L > s.L ? 'up' : 'down'), ...Array(Math.abs(M - s.M)).fill(M > s.M ? 'more' : 'less')];

  const MAKE = [
    (rng, step) => { const count = BOX[step].slice(), parts = []; rng.shuffle(count).forEach((c, j) => { count[j] = c; for (let i = 0; i < c; i++) parts.push(j); }); return { parts, count, likes: parts.map(() => rng.chance(0.6)), par: lampNeed(count.map((c) => [c, 'g'])) }; },
    (rng, step) => { const l = { n: [4, 8, 7, 8][step], k: step < 2 ? 1 : 2, side: rng.int(0, 1), look: rng.shuffle(range(8)) }; const f = fuse(l); l.par = fuseNeed(f, 2 ** f.who.length - 1); return l; },
    (rng, step) => {
      const [cols, rows, n, ends] = [[3, 2, 6, 1], [4, 3, 12, 1], [4, 3, 11, 2], [4, 4, 14, 3]][step];
      for (;;) {
        const flip = rng.chance(0.5), cells = [], next = [];
        if (step < 2) for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - (i % cols) : i % cols; cells.push([flip ? cols - 1 - c : c, r]); next.push(i - 1); }
        else {
          cells.push([rng.int(1, 2), 0]); next.push(-1);
          while (cells.length < n) {
            const from = rng.chance(0.6) ? cells.length - 1 : rng.int(0, cells.length - 1), [c, r] = cells[from];
            const free = [[c + 1, r], [c - 1, r], [c, r + 1], [c, r + 1], [c, r - 1]].filter(([x, y]) => x >= 0 && y >= 0 && x < cols && y < rows && !cells.some((q) => q[0] === x && q[1] === y));
            if (free.length) { cells.push(rng.pick(free)); next.push(from); } else if (rng.chance(0.02)) break;
          }
        }
        if (cells.length < n || cells.some(([, r], i) => r === 0 && next[i] > 0 && step > 1) || Math.max(...cells.map((c) => c[1])) < rows - 1) continue;
        const tips = next.filter((_, i) => !next.includes(i)).length; if (tips !== ends && !(step === 3 && tips === 4)) continue;
        const l = { n, cols, rows, cells, next, who: rng.int(0, 90), side: rng.int(0, 1) };
        l.par = trailNeed(trail(next), 2 ** n - 1);
        return l;
      }
    },
    (rng, step) => {
      const n = [6, 7, 8, 9][step], N = step === 3 ? 3 : 2, deaf = [0, 0, 1, 2][step];
      for (;;) {
        const map = ODD.plan(rng, step ? { n, links: n + 2, cols: 3, x: 56, y: 136, w: 248, h: 270, jitter: 0.28 } : { n, links: n, cols: 2, x: 92, y: 136, w: 176, h: 270, jitter: 0.28 });
        const links = map.links.map(({ a, b }) => [Math.min(a, b), Math.max(a, b)]);
        for (let round = 0; round < 40; round++) {
          const none = rng.sample(range(n - 1), deaf), bell = range(n).map((i) => !none.includes(i)), causes = rng.sample(range(n), N).sort((a, b) => a - b), start = Array(n).fill(null);
          causes.forEach((c) => { start[c] = rng.int(0, 3); });
          const all = spread(links, start), time = all.map((t, i) => (bell[i] ? t : null)), loud = time.filter((t) => t !== null).length;
          if (causes.some((c) => all[c] < start[c] || links.some(([a, b]) => b === c && all[a] !== null && all[a] < start[c]))) continue;
          if (loud < N + 2 || (step > 1 && !causes.some((c) => !bell[c])) || (step === 3 && !bell.some((has, i) => has && time[i] === null))) continue;
          const l = { spots: map.spots, links, bell, time, causes, look: rng.sample(range(10), n), par: N };
          const told = stories(links, bell, time, N); if (told.length !== 1 || told[0] !== causes.join()) continue;
          if (step && NAIVE[3](l).length === N) continue;
          return l;
        }
      }
    },
    (rng, step) => {
      const n = [4, 6, 6, 8][step];
      for (;;) {
        const fires = n / 2 - (step === 3 ? rng.int(0, 1) : 0), l = { two: step > 1 };
        l.nights = rng.shuffle(range(n)).map((i) => {
          const fire = i < fires, h = range(5).map(() => rng.int(1, 2)), puff = !fire && rng.chance(0.65);
          const len = fire ? rng.int(3, 4) : puff ? rng.int(1, 2) : rng.int(2, 4), top = fire ? rng.int(3, 6) : puff ? rng.int(4, 6) : rng.int(2, 4), at = rng.int(0, 5 - len);
          for (let k = 0; k < len; k++) h[at + k] = Math.max(2, top - (len > 2 ? rng.int(0, 1) : 0));
          return { fire, h };
        });
        const all = dials(l).map(([L, M]) => ({ L, M, ...judge(l, L, M) })), least = (list, f) => Math.min(...list.map(f));
        l.par = least(all, (d) => d.cost);
        const best = all.filter((d) => d.cost === l.par), few = least(all, (d) => d.miss + d.fa), line = all.filter((d) => d.M === 1);
        if (best.length > 2 || best.some((d) => d.L + d.M < 4)) continue;
        if (step === 0 ? l.par !== 0 : step === 2 ? l.par > 1 || least(line, (d) => d.cost) <= l.par + 1 : l.par < 1) continue;
        if ((step === 1 || step === 3) && best.some((d) => d.miss + d.fa === few)) continue;
        l.best = best.map((d) => [d.L, d.M]);
        return l;
      }
    },
  ];

  const INIT = [
    (l) => ({ fit: [100, 101, 102], ans: l.parts.map(() => null), mixed: [], lit: true, used: 0 }),
    (l) => ({ on: 2 ** l.n - 1, C: 2 ** fuse(l).who.length - 1, log: [[2 ** l.n - 1, 1]], fresh: false, used: 0 }),
    (l) => ({ C: 2 ** l.n - 1, seen: {}, used: 0 }),
    (l) => ({ left: l.causes.slice(), tried: {}, used: 0 }),
    () => ({ L: 1, M: 1, tries: 0, res: null }),
  ];

  const ACT = [
    (l, s, a) => { // fit an old part, or put the lamp's own part back (100 and up)
      const j = a >= 100 ? a - 100 : l.parts[a]; if (typeof a !== 'number' || !(j >= 0 && j < 3) || s.fit[j] === a) return s;
      const fit = s.fit.map((f, i) => (i === j ? a : f)), t = { ...s, fit, used: s.used + 1 }, inDoubt = fit.filter((f) => f < 100 && s.ans[f] === null);
      if (fit.some((f) => s.ans[f] === 'bad')) t.lit = false;
      else if (inDoubt.length > 1) { t.lit = false; t.mixed = [...new Set([...s.mixed, ...inDoubt])]; }
      else if (inDoubt.length === 1) {
        const p = inDoubt[0], as = (v) => s.ans.map((x, i) => (i === p ? v : x)), kind = l.likes[p] && !s.mixed.includes(p) && lampNeed(sockets(l, fit, as('good'))) === lampNeed(sockets(l, fit, as('bad')));
        t.ans = as(kind ? 'good' : 'bad'); t.lit = kind;
      } else t.lit = true;
      return t;
    },
    (l, s, a) => {
      const f = fuse(l), sus = inAny(f, s.C);
      if (a !== 'go') return (sus >> a) & 1 && bits(s.C) > 1 ? { ...s, on: s.on ^ (1 << a), fresh: false } : s;
      const cur = s.on & sus; if (bits(s.C) <= 1 || !cur || s.log.some((x) => (x[0] & sus) === cur)) return s;
      const yes = s.C & f.inside[cur], no = s.C & ~yes, y = yes ? fuseNeed(f, yes) : -1, n = no ? fuseNeed(f, no) : -1;
      const trip = y !== n ? y > n : bits(yes) !== bits(no) ? bits(yes) > bits(no) : l.side === 1, C = trip ? yes : no;
      return { ...s, C, on: s.on & inAny(f, C), log: [...s.log, [s.on, trip ? 1 : 0]], fresh: true, used: s.used + 1 };
    },
    (l, s, h) => {
      const t = trail(l.next), m = t.sub[h], late = s.C & m, fine = s.C & ~m; if (!late || !fine) return s;
      const a = trailNeed(t, late), b = trailNeed(t, fine), isLate = a !== b ? a > b : bits(late) !== bits(fine) ? bits(late) > bits(fine) : l.side === 1;
      return { ...s, C: isLate ? late : fine, seen: { ...s.seen, [h]: isLate ? 'late' : 'fine' }, used: s.used + 1 };
    },
    (l, s, i) => {
      if (typeof i !== 'number' || !s.left.length || s.tried[i] !== undefined || (l.bell[i] && !ringing(l, s.left)[i])) return s;
      const right = s.left.includes(i);
      return { ...s, left: s.left.filter((c) => c !== i), tried: { ...s.tried, [i]: right ? 1 : 0 }, used: s.used + 1 };
    },
    (l, s, a) => {
      if (a === 'go') { if (s.res) return s; return { ...s, tries: s.tries + 1, res: judge(l, s.L, s.M) }; }
      const L = s.L + (a === 'up' ? 1 : a === 'down' ? -1 : 0), M = s.M + (a === 'more' ? 1 : a === 'less' ? -1 : 0);
      if (L < 1 || L > TOP || M < 1 || M > (l.two ? 4 : 1) || (L === s.L && M === s.M) || (s.res && s.res.cost === l.par)) return s;
      return { ...s, L, M, res: null };
    },
  ];

  const STATUS = [
    (l, s) => { const over = s.ans.every((x) => x !== null), waste = s.used + lampNeed(sockets(l, s.fit, s.ans)) - l.par; return { over, tips: waste <= 0 ? 3 : waste < 3 ? 2 : 1, text: `${s.used} ${s.used === 1 ? 'swap' : 'swaps'}, best is ${l.par}` }; },
    (l, s) => ({ over: bits(s.C) === 1, tips: coins(s.used + fuseNeed(fuse(l), s.C) - l.par), text: `${s.used} ${s.used === 1 ? 'test' : 'tests'}, best is ${l.par}` }),
    (l, s) => ({ over: bits(s.C) === 1, tips: coins(s.used + trailNeed(trail(l.next), s.C) - l.par), text: `${s.used} ${s.used === 1 ? 'stamp' : 'stamps'} read, best is ${l.par}` }),
    (l, s) => ({ over: !s.left.length, tips: coins(Object.values(s.tried).filter((x) => !x).length), text: `${s.used} mended, best is ${l.par}` }),
    (l, s) => { const over = !!s.res && s.res.cost === l.par; return { over, tips: Math.max(1, 3 - s.tries + (over ? 1 : 0)), text: s.res ? `${s.res.cost} ${s.res.cost === 1 ? 'grumble' : 'grumbles'}, best is ${l.par}` : s.tries ? 'Changed. Try it again' : 'Not set yet' }; },
  ];

  // Moves to three coins from here, once it is known that three coins are still there to be had.
  const SOLVE = [
    (l, s0) => {
      const moves = []; let s = s0;
      while (!STATUS[0](l, s).over) { const n = lampNeed(sockets(l, s.fit, s.ans)), a = [...range(l.parts.length), 100, 101, 102].find((x) => { const t = ACT[0](l, s, x); return t !== s && lampNeed(sockets(l, t.fit, t.ans)) < n; }); moves.push(a); s = ACT[0](l, s, a); }
      return moves;
    },
    (l, s0) => {
      const f = fuse(l), moves = []; let s = s0;
      while (bits(s.C) > 1) {
        const sus = inAny(f, s.C), t = fuseNeed(f, s.C) - 1; let want = 0, few = 99;
        for (let on = 1; on < 1 << l.n; on++) {
          if (on & ~sus) continue; const a = s.C & f.inside[on], b = s.C & ~a, flips = bits((on ^ s.on) & sus);
          if (a && b && flips < few && fuseWithin(f, a, t) && fuseWithin(f, b, t)) { few = flips; want = on; }
        }
        const todo = [...range(l.n).filter((i) => (((want ^ s.on) & sus) >> i) & 1), 'go'];
        for (const a of todo) { moves.push(a); s = ACT[1](l, s, a); }
      }
      return moves;
    },
    (l, s0) => {
      const t = trail(l.next), moves = []; let s = s0;
      while (bits(s.C) > 1) { const n = trailNeed(t, s.C), h = range(l.n).find((i) => { const a = s.C & t.sub[i], b = s.C & ~t.sub[i]; return a && b && Math.max(trailNeed(t, a), trailNeed(t, b)) < n; }); moves.push(h); s = ACT[2](l, s, h); }
      return moves;
    },
    (l, s) => s.left.slice(),
    (l, s) => { if (s.res && s.res.cost === l.par) return []; const way = l.best.map((b) => toDial(s, b)).sort((a, b) => a.length - b.length)[0]; return [...way, 'go']; },
  ];

  const NAIVE = [
    (l) => { // shelf by shelf across the sockets, always tidying the old part away again
      const moves = [], rows = range(3).flatMap((r) => range(3).map((j) => l.parts.map((k, p) => [k, p]).filter(([k]) => k === j)[r]?.[1])).filter((p) => p !== undefined);
      rows.forEach((p, i) => { moves.push(p); if (i < rows.length - 1) moves.push(100 + l.parts[p]); });
      return moves;
    },
    (l) => { // unplug one thing at a time
      const f = fuse(l), moves = []; let s = INIT[1](l);
      while (bits(s.C) > 1) { const sus = inAny(f, s.C), i = range(l.n).find((x) => ((sus & ~inAll(f, s.C)) >> x) & 1), want = sus & ~(1 << i); for (const a of [...range(l.n).filter((x) => (((want ^ s.on) & sus) >> x) & 1), 'go']) { moves.push(a); s = ACT[1](l, s, a); } }
      return moves;
    },
    (l) => { // walk back from the door, one pair of hands at a time
      const t = trail(l.next), moves = []; let s = INIT[2](l);
      while (bits(s.C) > 1) { const h = range(l.n).filter((i) => s.C & t.sub[i] && s.C & ~t.sub[i]).sort((a, b) => t.deep[a] - t.deep[b] || a - b)[0]; moves.push(h); s = ACT[2](l, s, h); }
      return moves;
    },
    (l) => { // whichever bell rang first
      const moves = []; let s = INIT[3](l);
      while (s.left.length) { const on = ringing(l, s.left), open = range(l.bell.length).filter((i) => s.tried[i] === undefined), loud = open.filter((i) => l.bell[i] && on[i]).sort((a, b) => l.time[a] - l.time[b] || a - b), i = loud[0] ?? open.find((x) => !l.bell[x]); moves.push(i); s = ACT[3](l, s, i); }
      return moves;
    },
    (l) => { // only move the line, and count every mistake the same
      const pick = dials(l).filter((d) => d[1] === 1).map(([L, M]) => ({ L, M, ...judge(l, L, M) })).sort((a, b) => a.miss + a.fa - b.miss - b.fa || b.L - a.L)[0];
      const s = INIT[4](l), first = [...toDial(s, [pick.L, 1]), 'go'];
      return pick.cost === l.par ? first : [...first, ...toDial(pick, l.best[0]), 'go'];
    },
  ];

  // ---- drawing -----------------------------------------------------------------------------------
  const THINGS = ['radio', 'phone', 'clock', 'camera', 'pot', 'fan', 'heater', 'cup'];
  const thing = (K, name, x, y, s) => {
    const g = K.el('g', { transform: `translate(${x} ${y}) scale(${s / 48})` });
    if (name === 'fan') g.append(K.rect(-3, 8, 6, 10, 'soft', 2), K.rect(-12, 16, 24, 5, 'lilac-d', 2.5), K.circle(1, -4, 17, 'lilac-d'), K.circle(0, -5, 17, 'lilac'), ...[0, 120, 240].map((a) => K.el('ellipse', { cx: 0, cy: -9, rx: 4.5, ry: 8, fill: 'paper', transform: `translate(0 -5) rotate(${a})` })), K.circle(0, -5, 3.5, 'on'));
    else if (name === 'heater') g.append(K.rect(-15, 14, 6, 6, 'on', 1.5), K.rect(9, 14, 6, 6, 'on', 1.5), ...range(5).map((i) => K.rect(-20 + i * 8.2, -15, 7.4, 31, i > 3 ? 'sky-d' : 'sky', 3.5)), K.rect(-20, -9, 40, 3, 'paper', 1.5), K.rect(-20, 6, 40, 3, 'paper', 1.5));
    else return K.art(name, x, y, s);
    return g;
  };
  const FITTED = ['tapwater', 'bulb', 'radio', 'clock', 'pot', 'phone', 'camera', 'lock', 'plug', 'drop'];
  const NAMES = ['Tap', 'Lamp', 'Radio', 'Clock', 'Cooker', 'Phone', 'Camera', 'Lock', 'Socket', 'Heater'];
  const tick = (K, x, y, s = 1, c = 'on') => K.path(`M${x - 6 * s} ${y}l${4 * s} ${5 * s} ${8 * s}-${10 * s}`, 'none', { stroke: c, 'stroke-width': 3 * s, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const cross = (K, x, y, s = 1, c = 'on') => K.path(`M${x - 5 * s} ${y - 5 * s}l${10 * s} ${10 * s}M${x + 5 * s} ${y - 5 * s}l${-10 * s} ${10 * s}`, 'none', { stroke: c, 'stroke-width': 3 * s, 'stroke-linecap': 'round' });
  const badge = (K, x, y, ok) => K.el('g', {}, K.circle(x, y, 11, ok ? 'sage' : 'rose', { stroke: 'on', 'stroke-width': 1.5 }), ok ? tick(K, x, y, 0.8) : cross(K, x, y, 0.7));
  const tag = (K, x, y, str, fill, w = Math.max(28, K.measure(str, 15) + 16)) => K.el('g', {}, K.rect(x - w / 2, y - 11, w, 22, fill, 11), K.text(x, y, str, { size: 15, fill: 'on' }));
  const flame = (K, x, y, s) => K.el('g', { transform: `translate(${x} ${y}) scale(${s / 48})` }, K.path('M1-21Q17-5 14 7A14 13 0 0 1-14 7Q-14-3-6-10-4-3 0-5 4-12 1-21Z', 'peach-d'), K.path('M1-6Q9 3 7 10A7 7 0 0 1-7 10Q-7 4 1-6Z', 'butter'));
  const wallSwitch = (K, x, y, s) => K.el('g', { transform: `translate(${x} ${y}) scale(${s / 48})` }, K.rect(-14, -19, 30, 40, 'lilac-d', 6), K.rect(-15, -20, 29, 39, 'lilac', 6), K.rect(-7, -12, 13, 23, 'paper', 4), K.rect(-7, -12, 13, 11, 'butter', 4));
  const spanner = (K, x, y, dim) => K.el('g', { transform: `translate(${x} ${y}) rotate(40)`, opacity: dim ? 0.25 : 1 }, K.rect(-3.5, -8, 7, 24, 'on', 3), K.path('M-8-18V-9A8 8 0 0 0 8-9V-18L4-20V-12H-4V-20Z', 'on'));
  const house = (K, stage) => {
    const g = K.g(); stage.append(g);
    g.append(K.rect(14, 80, 332, 372, 'well', 12), K.path('M82 6H278Q284 6 288 10L352 82H8L72 10Q76 6 82 6Z', 'lilac'), K.rect(8, 80, 344, 8, 'lilac-d', 4));
    const attic = K.g(), room = K.g(); stage.append(attic, room); return { attic, room };
  };
  const lamp = (K, box, x, y, on, size = 62) => { K.clear(box); if (on) box.append(K.circle(x, y - 6, size * 0.56, 'butter', { opacity: 0.5 }), ...range(7).map((i) => { const a = Math.PI + (i * Math.PI) / 6; return K.line(x + Math.cos(a) * size * 0.66, y - 4 + Math.sin(a) * size * 0.6, x + Math.cos(a) * size * 0.8, y - 4 + Math.sin(a) * size * 0.72, 'butter-d', 3); })); box.append(K.art(on ? 'bulb' : 'bulboff', x, y, size)); };

  const VIEW = [
    (K, stage, l, act) => {
      const { attic, room } = house(K, stage), most = Math.max(...l.count), rh = Math.min(90, 240 / (most + 1)), h = rh - 12, w = 96, xs = [68, 180, 292], top = 186 + (240 - rh * (most + 1)) / 2;
      const name = ['plug', 'switch', 'bulb'], home = {}, tiles = {}, slotY = 136;
      room.append(K.path(`M20 ${slotY}H340M180 ${slotY}V88`, 'none', { stroke: 'soft', 'stroke-width': 4 }), K.text(180, top + rh + 10, 'Old parts. Which still work?', { size: 16, fill: 'soft' }));
      xs.forEach((x) => room.append(K.rect(x - w / 2 - 3, slotY - h / 2 - 3, w + 6, h + 9, 'line', 14)));
      const put = (id, j, y) => { home[id] = [xs[j], y]; room.append(K.slot({ x: xs[j], y, w: w - 4, h: h - 4 })); };
      xs.forEach((_, j) => put(100 + j, j, top + rh / 2 - 2));
      const row = [0, 0, 0]; l.parts.forEach((j, p) => put(p, j, top + 24 + rh * (1.5 + row[j]++)));
      for (const id of [...l.parts.keys(), 100, 101, 102]) {
        const j = id >= 100 ? id - 100 : l.parts[id]; tiles[id] = K.tile({ w, h, r: 12 }); room.append(K.tap(tiles[id], () => act(id), `${id >= 100 ? 'Good' : 'Old'} ${name[j]}`));
      }
      const spot = (s, id) => { const j = id >= 100 ? id - 100 : l.parts[id]; return s.fit[j] === id ? [xs[j], slotY] : home[id]; };
      const paint = (s) => {
        lamp(K, attic, 180, 48, s.lit);
        for (const id in tiles) {
          const own = id >= 100, j = own ? id - 100 : l.parts[id], v = own ? 'own' : s.ans[id], t = tiles[id], z = Math.min(44, h - 6);
          t.at(...spot(s, +id)); t.set({ fill: own ? 'sky' : v === 'good' ? 'sage' : v === 'bad' ? 'rose' : 'paper' });
          t.firstChild.append(j === 0 ? K.art('plug', -18, 0, z) : j === 1 ? wallSwitch(K, -18, 0, z) : K.art('bulb', -18, 0, z), v === null ? K.text(25, 0, '?', { size: 24, weight: 700, fill: 'on' }) : v === 'bad' ? cross(K, 25, 0, 1.2) : tick(K, 25, 0, 1.2));
        }
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          const j = a >= 100 ? a - 100 : l.parts[a], out = prev.fit[j]; K.sfx('place');
          room.append(tiles[a]); tiles[out].move(...home[out], 240); await tiles[a].move(xs[j], slotY, 260); paint(s);
          const fresh = s.ans.findIndex((v, p) => v !== prev.ans[p]);
          if (s.lit !== prev.lit) K.sfx(s.lit ? 'good' : 'no');
          if (fresh >= 0) await tiles[fresh][s.lit ? 'pop' : 'shake'](240); else if (!s.lit) await tiles[a].shake(200);
          return undefined;
        },
        where: (s, a) => [{ tap: spot(s, a) }],
      };
    },

    (K, stage, l, act) => {
      const { attic, room } = house(K, stage), f = fuse(l), cols = l.n === 4 ? 2 : 4, cw = 324 / cols, ch = 122, spots = range(l.n).map((i) => { const r = Math.floor(i / cols), wide = Math.min(cols, l.n - r * cols); return [180 + ((i % cols) - (wide - 1) / 2) * cw, 208 + ch * r]; });
      const past = K.g(), tiles = spots.map(([x, y], i) => { const t = K.tile({ x, y, w: cw - 10, h: ch - 14, size: 16 }); room.append(K.tap(t, () => act(i), `${THINGS[l.look[i]]}`)); return t; });
      room.append(past, K.btn({ x: 180, y: 422, w: 170, label: 'Switch on', on: () => act('go') }));
      const paint = (s) => {
        const last = s.log[s.log.length - 1], sus = inAny(f, s.C), done = bits(s.C) === 1; lamp(K, attic, 180, 48, s.fresh && !last[1]);
        if (!s.fresh || last[1]) attic.append(K.path('M232 26L222 46H232L226 66L246 40H235L242 26Z', 'rose-d'));
        K.clear(past);
        const show = s.log.slice(-7), gap = 46;
        show.forEach(([on, trip], c) => {
          const x = 180 + (c - (show.length - 1) / 2) * gap; past.append(K.rect(x - 20, 100, 40, 36, trip ? 'rose' : 'sage', 7));
          range(l.n).forEach((i) => { const r = Math.floor(i / cols), wide = Math.min(cols, l.n - r * cols); past.append(K.circle(x + ((i % cols) - (wide - 1) / 2) * 8, 107 + r * 8, 3, (on >> i) & 1 ? 'on' : 'none', { stroke: 'on', 'stroke-width': 1 })); });
          past.append(trip ? cross(K, x, 128, 0.7) : tick(K, x, 128, 0.7));
        });
        tiles.forEach((t, i) => {
          const on = (s.on >> i) & 1, out = !((sus >> i) & 1), art = THINGS[l.look[i]], it = done && !out;
          t.set({ label: it ? 'found' : out ? 'fine' : on ? 'on' : 'off', fill: it ? 'rose' : out ? 'sage' : on ? 'butter' : 'paper', mark: it ? 'pick' : undefined, sub: '' });
          t.firstChild.lastChild.remove(); t.firstChild.lastChild.remove(); t.firstChild.append(thing(K, art, 0, -17, l.n === 4 ? 64 : 50), K.text(0, 33, it ? 'found' : out ? 'fine' : on ? 'on' : 'off', { size: 17, fill: 'on' }));
          t.style.opacity = out ? 0.42 : on || it ? 1 : 0.8;
        });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          paint(s); if (a !== 'go') { K.sfx('tap'); return tiles[a].pop(140); }
          const trip = s.log[s.log.length - 1][1]; K.sfx(trip ? 'no' : 'good'); await (trip ? attic.shake(300) : attic.pop(260)); if (bits(s.C) === 1) { K.sfx('good'); await K.wait(300); } return undefined;
        },
        where: (s, a) => [{ tap: a === 'go' ? [180, 422] : spots[a] }],
      };
    },

    (K, stage, l, act) => {
      const { attic, room } = house(K, stage), few = l.rows === 2, rh = few ? 172 : l.rows === 3 ? 116 : 87, y0 = few ? 176 : l.rows === 3 ? 146 : 132, cw = few ? 108 : 84, size = few ? 88 : l.rows === 3 ? 62 : 46, drop = size * 0.5 + 11;
      const at = l.cells.map(([c, r]) => [180 + (c - (l.cols - 1) / 2) * cw, y0 + r * rh]), root = l.next.indexOf(-1);
      attic.append(K.art('parcel', 146, 45, 58), tag(K, 216, 45, 'late', 'rose', 60));
      room.append(K.line(at[root][0], at[root][1], at[root][0], 90, 'soft', 6), ...l.next.flatMap((p, i) => (p < 0 ? [] : [K.line(...at[i], ...at[p], 'line', 7)])));
      l.next.forEach((p, i) => {
        if (p < 0) return; const [x1, y1] = at[i], [x2, y2] = at[p], up = Math.abs(x1 - x2) < 2, x = (x1 + x2) / 2, y = up ? Math.min(y1, y2) + rh * (few ? 0.56 : l.rows === 3 ? 0.6 : 0.62) : y1, a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
        room.append(K.el('g', { transform: `translate(${x} ${y}) rotate(${a})` }, K.path('M-4-6 4 0-4 6', 'none', { stroke: 'ink', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })));
      });
      const hands = at.map(([x, y], i) => { const g = K.g(x, y); room.append(K.tap(g, () => act(i), `Stamp of helper ${i + 1}`)); return g; });
      const paint = (s) => hands.forEach((g, i) => {
        const inn = (s.C >> i) & 1, it = inn && bits(s.C) === 1, v = i === root && !s.seen[i] ? 'late' : s.seen[i], face = K.el('g', { class: 'face' }); K.clear(g); g.append(face);
        face.append(K.circle(0, 0, size * 0.52, it ? 'rose' : inn ? 'paper' : 'stage', it ? { stroke: 'ink', 'stroke-width': 3 } : {}), K.el('g', { opacity: inn ? 1 : 0.3 }, K.person(l.who + i, 0, 1, size * 0.8)));
        face.append(it ? tag(K, 0, drop, 'held it', 'rose') : v ? tag(K, 0, drop, v === 'late' ? 'late' : 'on time', v === 'late' ? 'rose' : 'sage') : inn ? tag(K, 0, drop, '?', 'butter', 34) : K.g());
      });
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          K.sfx('place'); paint(s); await hands[a].pop(260); if (bits(s.C) === 1) { K.sfx('good'); await hands[Math.log2(s.C)].shake(300); } return undefined;
        },
        where: (s, a) => [{ tap: at[a] }],
      };
    },

    (K, stage, l, act) => {
      const { attic, room } = house(K, stage), at = l.spots.map((p) => [p.x, p.y]), w = 68, h = 72;
      for (const [a, b] of l.links) {
        const [x1, y1] = at[a], [x2, y2] = at[b], len = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / len, uy = (y2 - y1) / len, edge = Math.min(Math.abs(ux) > 0.01 ? 37 / Math.abs(ux) : 999, Math.abs(uy) > 0.01 ? 42 / Math.abs(uy) : 999), mid = len / 2;
        room.append(K.line(x1, y1, x2, y2, 'soft', 5), K.el('g', { transform: `translate(${x1 + ux * mid} ${y1 + uy * mid}) rotate(${(Math.atan2(uy, ux) * 180) / Math.PI})` }, K.path(len - 2 * edge > 14 ? 'M-7-9 8 0-7 9Z' : 'M-5-7 6 0-5 7Z', 'ink')));
      }
      const tiles = at.map(([x, y], i) => { const t = K.tile({ x, y, w, h, size: 16 }); room.append(K.tap(t, () => act(i), NAMES[l.look[i]])); return t; });
      const paint = (s) => {
        const on = ringing(l, s.left), loud = on.some((x, i) => x && l.bell[i]); K.clear(attic);
        attic.append(K.art('bell', 72, 48, 44), K.text(250, 46, loud || s.left.length ? 'Trouble takes 1 min per wire' : 'All quiet', { size: 16, fill: 'on', w: 116 }), ...range(l.par).map((i) => spanner(K, 112 + i * 24, 47, i >= s.left.length)));
        tiles.forEach((t, i) => {
          const tried = s.tried[i], ring = on[i] && l.bell[i];
          t.set({ art: FITTED[l.look[i]], artSize: 40, label: ring ? `9:0${l.time[i] + 1}` : tried === 1 ? 'mended' : l.bell[i] ? 'quiet' : 'no bell', fill: ring ? 'rose' : tried === 1 ? 'sage' : l.bell[i] ? 'paper' : 'sky' });
          if (tried !== undefined) t.firstChild.append(badge(K, w / 2 - 7, -h / 2 + 8, tried === 1)); else if (ring) t.firstChild.append(K.circle(w / 2 - 7, -h / 2 + 8, 12, 'paper'), K.art('bell', w / 2 - 7, -h / 2 + 8, 19));
        });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          const right = s.tried[a] === 1; K.sfx('tap'); await tiles[a].pop(180); paint(s); K.sfx(right ? 'good' : 'no');
          const was = ringing(l, prev.left), now = ringing(l, s.left); if (right) await Promise.all([K.wait(220), ...tiles.filter((_, i) => was[i] && !now[i]).map((t) => t.pop(220))]); else await tiles[a].shake(300);
          return undefined;
        },
        where: (s, a) => [{ tap: at[a] }],
      };
    },

    (K, stage, l, act) => {
      const { attic, room } = house(K, stage), n = l.nights.length, cols = n / 2, gap = 7, pw = (318 - gap * (cols - 1)) / cols, ph = 115, unit = 12, at = range(n).map((i) => [21 + pw / 2 + (i % cols) * (pw + gap), 96 + ph / 2 + Math.floor(i / cols) * (ph + 6)]);
      attic.append(K.art('bell', 86, 47, 50), flame(K, 134, 32, 27), K.text(148, 33, 'missed: 5 grumbles', { size: 16, fill: 'on', anchor: 'start' }), K.art('bread', 134, 62, 25), K.text(148, 62, 'false alarm: 1 grumble', { size: 16, fill: 'on', anchor: 'start' }));
      const panels = at.map(([x, y]) => { const g = K.g(x, y); room.append(g); return g; }), knobs = l.two ? [[92, 'up', 'down'], [268, 'more', 'less']] : [[180, 'up', 'down']], spots = { go: [180, 424] }, words = K.g(); room.append(words);
      for (const [x, plus, minus] of knobs) for (const [dx, a, sign] of [[-54, minus, '−'], [54, plus, '+']]) { spots[a] = [x + dx, 366]; room.append(K.tap(K.tile({ x: x + dx, y: 366, w: 44, h: 44, label: sign, size: 26, fill: 'sky' }), () => act(a), { up: 'Raise the line', down: 'Lower the line', more: 'Wait longer', less: 'Wait less' }[a])); }
      room.append(K.btn({ x: 180, y: 424, w: 170, h: 48, label: 'Set the bell', on: () => act('go') }));
      const panel = (s, i, told) => {
        const g = panels[i], { fire, h } = l.nights[i], hit = runs(h, s.L, s.M), ring = hit.some(Boolean), base = ph / 2 - 6, bw = Math.min(20, (pw - 14) / 5), wrong = fire !== ring; K.clear(g);
        g.append(K.rect(-pw / 2, -ph / 2, pw, ph, 'paper', 9, told ? { stroke: wrong ? 'bad' : 'good', 'stroke-width': 3 } : {}), fire ? flame(K, -pw / 2 + 17, -ph / 2 + 17, 29) : K.art('bread', -pw / 2 + 17, -ph / 2 + 17, 26));
        h.forEach((v, k) => g.append(K.rect((k - 2.5) * bw + 1.5, base - v * unit, bw - 3, v * unit, hit[k] ? 'peach-d' : 'lilac', 3)));
        g.append(K.line(-pw / 2 + 4, base - (s.L - 0.5) * unit, pw / 2 - 4, base - (s.L - 0.5) * unit, 'on', 2.5));
        if (told) g.append(wrong ? K.text(12, -ph / 2 + 17, fire ? 'missed' : 'false', { size: 15, fill: 'on' }) : tick(K, 10, -ph / 2 + 17, 0.9), ring ? K.art('bell', pw / 2 - 12, -ph / 2 + (wrong ? 36 : 17), 18) : K.g());
      };
      const paint = (s) => {
        range(n).forEach((i) => panel(s, i, !!s.res)); K.clear(words);
        words.append(K.text(knobs[0][0], 357, `line ${s.L}`, { size: 18, weight: 700 }), K.text(knobs[0][0], 377, 'how high', { size: 14, fill: 'soft' }));
        if (l.two) words.append(K.text(268, 357, `${s.M} min`, { size: 18, weight: 700 }), K.text(268, 377, 'in a row', { size: 14, fill: 'soft' }));
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a !== 'go') { K.sfx('tap'); return paint(s); }
          for (const i of range(n)) { panel(s, i, true); const ring = rings(l.nights[i].h, s.L, s.M); K.sfx(ring === l.nights[i].fire ? 'place' : 'no'); if (ring) attic.shake(180); await panels[i].pop(190); }
          paint(s); if (s.res.cost === l.par) K.sfx('good'); return K.wait(250);
        },
        where: (s, a) => [{ tap: spots[a] }],
      };
    },
  ];

  ODD.job({
    id: 'detective',
    facets: [
      { nudge: 'A dark lamp cannot tell you anything about a second part.', aha: (l) => `${l.parts.length} old parts sorted. The lamp only spoke when the rest of it was known to work.`,
        term: 'Isolating one variable', idea: 'Start from something that works and change one thing. If it breaks, you know why. With two unknowns in play a failure tells you very little, so undo a bad change before the next test.',
        use: 'A release that changed code, settings and a library at once. Go back to the last good version, then bring the changes in one by one.',
        breaks: 'It works again and nobody can say which change did it, so it comes back. Return to the last good state and apply the changes singly. If none fails alone, try pairs.' },
      { nudge: 'One by one is slow. How many could a single test clear?', aha: (l) => `From ${l.n} things down to ${l.k}. The smallest set that still trips shows what matters.`,
        term: 'Delta debugging', idea: 'To find why a big input fails, cut a large part away and test again. If it still fails, keep the smaller one. If not, put some back. Stop when nothing more can go.',
        formula: 'one culprit: tests = ⌈log₂ n⌉', use: 'Turning a crash report into a five-line example. C-Reduce does it for compiler bugs, and property testing tools shrink a failing input the same way.',
        breaks: 'The small case can fail for a different reason than the big one. Check that it gives the same error, not just any error, after every cut.' },
      { nudge: 'Which stamp rules out about half of them, whatever it says?', aha: (l, s) => `${l.n} helpers, ${s.used} stamps. Each stamp cleared everyone on one side of it.`,
        term: 'Distributed tracing', idea: 'Give each request one id and stamp the time at every stop. A stamp in the middle says whether the delay came before or after it, so you never read every log.',
        formula: 'one line of n stops: stamps ≈ log₂ n', use: 'OpenTelemetry and Jaeger show a slow request as spans, one per service, each with a start and an end.',
        breaks: 'The trail stops where one service fails to pass the trace id on. A span that starts before the call that made it means the clocks disagree. Check headers, then clock sync.' },
      { nudge: 'Look for trouble that nothing before it can explain.', aha: (l) => `${l.time.filter((t) => t !== null).length} bells rang, but only ${l.par} things were broken. The rest passed it on.`,
        term: 'Root cause and symptoms', idea: 'One failure sets off alarms in everything that depends on it. Look for the failing part whose own suppliers are all healthy. The first alarm is only a clue, because the real cause may have no alarm.',
        use: 'Forty red services often come down to one database or one expired certificate. A map of what depends on what gets you there.',
        breaks: 'You restart the loudest service, it is fine for a minute, then it fails again. Check what it depends on, and what changed just before the first alarm.' },
      { nudge: (l) => (l.two ? 'Toast makes a short puff. A fire keeps going.' : 'One missed fire costs as much as five false alarms.'), aha: (l) => (l.par ? `The least possible was ${l.par} ${l.par === 1 ? 'grumble' : 'grumbles'}. Some false alarms are the price of catching fires.` : 'Every fire caught, nobody woken for toast.'),
        term: 'Precision and recall', idea: 'Precision is the share of alarms that were real. Recall is the share of real trouble that raised an alarm. Moving the line usually trades one for the other, so first put a price on each kind of mistake.',
        formula: 'precision = TP / (TP + FP), recall = TP / (TP + FN)', use: 'Alert rules such as "errors above 2% for 5 minutes": level and duration are the two knobs. Spam filters and fraud checks face the same choice.',
        breaks: 'People stop reacting to a bell that is usually wrong, then miss the real one. Check what share of last month\'s alerts led to any action.' },
    ],
    goal: (l) => ['Sort the old parts into good and bad with few swaps.', l.k === 1 ? 'One of these trips the fuse. Find it in few tests.' : 'Two of these trip the fuse, but only together. Find the pair.',
      'One helper held the parcel up. Find out who.', `${l.par === 2 ? 'Two' : 'Three'} things broke and set off the rest. Mend only those.`, 'Ring for fire, not for toast. Set the bell for the fewest grumbles.'][l.facet],
    make: (rng, f, step) => ({ facet: f, step, ...MAKE[f](rng, step) }),
    init: (l) => INIT[l.facet](l),
    act: (l, s, a) => ACT[l.facet](l, s, a),
    status(l, s) { const r = STATUS[l.facet](l, s); return { ...r, won: r.over }; },
    solve(l, s = this.init(l)) { return this.status(l, s).tips === 3 ? SOLVE[l.facet](l, s) : null; },
    naive: (l) => NAIVE[l.facet](l),
    view: (K, stage, l, act) => VIEW[l.facet](K, stage, l, act),
  });
}
})();
(() => {
// Order Slips: written orders between a shop window and the kitchen. The kitchen is always at the top.
{
  const { ODD } = globalThis;
  const range = (n) => [...Array(n).keys()];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const clamp = (x) => Math.max(1, Math.min(3, x));
  const FOOD = ['sandwich', 'cake', 'pot', 'bread', 'cup', 'jar', 'basket', 'bag', 'flower'];

  // ---- 0. every slip comes twice -----------------------------------------------------------------
  // An order is { d: dish, op, v }. The belt lists the deliveries in order; each order is on it twice.
  const follow = (o, n) => (o.op === 'set' ? o.v : o.op === 'add' ? n + o.v : n - o.v);
  const deliver = (l, num) => { // shelf after each delivery; a numbered slip is followed only the first time
    const seen = {}, shelf = l.start.slice();
    return l.belt.map((i) => { const skip = seen[i] && num[i]; if (!skip) shelf[l.orders[i].d] = follow(l.orders[i], shelf[l.orders[i].d]); seen[i] = true; return { shelf: shelf.slice(), skip: !!skip }; });
  };
  const right = (l, num) => deliver(l, num).at(-1).shelf.every((n, d) => n === l.want[d]);

  // ---- 1. how much to ask for at once ------------------------------------------------------------
  const size = (m) => range(9).filter((i) => (m >> i) & 1).length;
  const toll = (l, i) => l.walk + size(l.forms[i]);
  const bestWay = (l, have, sent) => { // cheapest set of unsent forms that brings what is missing
    const open = range(l.forms.length).filter((i) => !sent.includes(i)), got = [have], cost = [0], tolls = open.map((i) => toll(l, i)); let pick = -1, ways = 0;
    for (let m = 0; m < 1 << open.length; m++) {
      if (m) { const k = 31 - Math.clz32(m), rest = m ^ (1 << k); got[m] = got[rest] | l.forms[open[k]]; cost[m] = cost[rest] + tolls[k]; }
      if ((got[m] & l.want) !== l.want) continue;
      if (pick < 0 || cost[m] < cost[pick]) { pick = m; ways = 1; } else if (cost[m] === cost[pick]) ways++;
    }
    return pick < 0 ? { cost: Infinity, set: null, ways } : { cost: cost[pick], set: open.filter((_, k) => (pick >> k) & 1), ways };
  };

  // ---- 2. keeping your place on the rail ---------------------------------------------------------
  const PAGE = 3, PEGS = 16;
  const unread = (s) => s.rail.filter((x) => x < 100 && !s.read.includes(x)).length;
  const leaving = (l, s) => (l.gone[s.round] ?? []).filter((x) => s.rail.includes(x) && s.read.includes(x));
  const places = (s) => ['peg', ...s.rail.filter((x) => x >= 100 || s.read.includes(x))];
  const turn = (l, s, a) => {
    if (!unread(s) || !places(s).includes(a)) return s;
    const out = leaving(l, s), left = s.rail.filter((x) => !out.includes(x)), n = Math.min(l.adds[s.round] ?? 0, PEGS - left.length);
    const rail = [...range(n).map((i) => 100 + s.fresh + n - 1 - i), ...left], at = a === 'peg' ? s.next : rail.indexOf(a) + 1, got = rail.slice(at, at + PAGE);
    return { rail, read: [...new Set([...s.read, ...got])].sort((x, y) => x - y), next: Math.min(at + PAGE, rail.length), round: s.round + 1, trips: s.trips + 1, fresh: s.fresh + n, got };
  };
  const bookMemo = new Map();
  const reads = (l, s, k) => { // can the rest be read in k more trips?
    const u = unread(s); if (!u) return true; if (u > k * PAGE) return false;
    const key = `${l.adds}|${JSON.stringify(l.gone)}|${s.rail}|${s.read}|${s.next}|${s.round}|${k}`; if (bookMemo.has(key)) return bookMemo.get(key);
    const ok = places(s).some((a) => reads(l, turn(l, s, a), k - 1));
    if (bookMemo.size > 60000) bookMemo.clear();
    bookMemo.set(key, ok); return ok;
  };
  const readNeed = (l, s) => { let k = Math.ceil(unread(s) / PAGE); while (!reads(l, s, k)) k++; return k; };

  // ---- 3. changing the form ----------------------------------------------------------------------
  // For a 'form' change the customers give and the kitchen needs. For a 'ticket' change it is the other way round.
  // on[c] holds one flag per customer and the kitchen's flag last.
  const upset = (l, on) => range(l.W).filter((w) => l.changes.some((c, i) => { const mine = on[i][w], kitchen = on[i][l.W]; return c.side === 'form' ? kitchen && !mine : mine && !kitchen; }));
  const pieces = (l) => l.changes.flatMap((_, c) => range(l.W + 1).map((w) => c * 10 + w));
  const waiting = (l, s, a) => { const c = Math.floor(a / 10), w = a % 10; return l.changes[c] !== undefined && s.on[c][w] === (l.changes[c].kind === 'drop'); };

  // ---- 4. when to ask again ----------------------------------------------------------------------
  const WAIT = [2, 4, 6, 8, 10, 12];
  const serve = (day, wait, most) => { // one pot, first come first served; nobody can take a slip back
    const { n, c, lost } = day, due = Array(n).fill(0), sent = Array(n).fill(0), fed = Array(n).fill(null), line = [], blocks = []; let free = 0;
    for (let t = 0; t < 600; t++) {
      for (const b of blocks) if (b.at + c === t && fed[b.who] === null) fed[b.who] = t;
      for (let i = 0; i < n; i++) if (fed[i] === null && due[i] === t) { const k = sent[i]++; if (k >= lost[i]) line.push([i, k]); due[i] = k < most ? t + wait : -1; }
      if (free <= t && line.length) { const [who, k] = line.shift(); blocks.push({ who, k, at: t, spare: blocks.some((b) => b.who === who) }); free = t + c; }
      if (free <= t && !line.length && due.every((d, i) => d < 0 || fed[i] !== null)) break;
    }
    return { blocks, clear: free, hungry: fed.some((x) => x === null) };
  };
  const wholeCost = (l, w, r) => { const all = l.days.map((day) => serve(day, WAIT[w], r)); return all.some((x) => x.hungry) ? null : sum(all.map((x) => x.clear)); };
  const settings = (l) => range(WAIT.length).flatMap((w) => (l.capped ? range(4) : [l.most]).map((r) => [w, r]));
  const toSetting = (s, [w, r]) => [...Array(Math.abs(w - s.w)).fill(w > s.w ? 'later' : 'sooner'), ...Array(Math.abs(r - s.r)).fill(r > s.r ? 'more' : 'less')];

  const MAKE = [
    (rng, step) => {
      const n = 2 + step, D = [2, 2, 2, 3][step];
      for (;;) {
        const l = { start: range(D).map(() => rng.int(1, 3)), food: rng.sample(range(7), D) };
        l.orders = range(n).map((i) => { const op = rng.pick(['add', 'sub', 'set', 'set', 'add']); return { d: i < D ? i : rng.int(0, D - 1), op, v: op === 'set' ? rng.int(1, 5) : op === 'add' ? rng.int(1, 2) : 1 }; });
        l.orders = rng.shuffle(l.orders);
        l.belt = []; range(n).forEach((i) => l.belt.push(i)); range(n).forEach((i) => { const lo = l.belt.indexOf(i) + 1; l.belt.splice(rng.int(lo, l.belt.length), 0, i); });
        l.want = l.start.slice(); let ok = true;
        l.orders.forEach((o) => { const was = l.want[o.d]; l.want[o.d] = follow(o, was); if (l.want[o.d] === was) ok = false; });
        if (!ok) continue;
        // A repeat does harm when it adds or takes again, or when it undoes a later slip about the same dish.
        const harm = l.orders.map((o, i) => { if (o.op !== 'set') return 1; const a = l.belt.indexOf(i), b = l.belt.lastIndexOf(i); return l.belt.slice(a, b).some((j) => j !== i && l.orders[j].d === o.d) ? 2 : 0; });
        if (step < 2 ? harm.includes(2) : !harm.includes(2) || !harm.includes(0) || !harm.includes(1)) continue;
        const all = range(1 << n).map((m) => range(n).map((i) => (m >> i) & 1));
        if ( all.some((num) => deliver(l, num).some((x) => x.shelf.some((q) => q < 0 || q > 6)))) continue;
        const works = all.filter((num) => right(l, num)), few = Math.min(...works.map(sum)), best = works.filter((num) => sum(num) === few);
        if (few < 1 || few === n || best.length > 1 || harm.some((h, i) => !!h !== !!best[0][i])) continue;
        return { ...l, stale: step > 1, best: best[0], par: few };
      }
    },
    (rng, step) => {
      const w = 3 + step, m = [4, 6, 6, 9][step], walk = [5, 4, 4, 3][step];
      for (;;) {
        const food = rng.shuffle(range(9)), want = (1 << w) - 1, extra = range(9 - w).map((i) => w + i), l = { food, want, walk, w };
        const pack = (list) => list.reduce((a, i) => a | (1 << i), 0);
        const forms = step ? [...rng.sample(range(w), step === 3 ? 3 : 2).map((i) => 1 << i), pack([...rng.sample(range(w), Math.min(4, w - 1)), ...rng.sample(extra, 2)])] : [1, 2, 4, 7];
        while (forms.length < m) { const f = pack([...rng.sample(range(w), rng.int(1, 3)), ...rng.sample(extra, rng.int(0, 2))]); if (size(f) > 1 && !forms.includes(f)) forms.push(f); }
        l.forms = rng.shuffle(forms); if ((l.forms.reduce((a, b) => a | b) & want) !== want) continue;
        const best = bestWay(l, 0, []); l.par = best.cost;
        if (best.ways > 1 || (step && best.set.length < 2) || (step === 3 && best.set.length < 3)) continue;
        if (step && sum(NAIVE[1](l).map((i) => toll(l, i))) === l.par) continue;
        if (step > 1) { // taking the form that looks like the best bargain each time must not be enough
          let have = 0, cost = 0; while ((have & want) !== want) { const i = range(m).sort((a, b) => size(l.forms[b] & want & ~have) / toll(l, b) - size(l.forms[a] & want & ~have) / toll(l, a) || a - b)[0]; have |= l.forms[i]; cost += toll(l, i); }
          if (cost === l.par) continue;
        }
        return l;
      }
    },
    (rng, step) => {
      for (;;) {
        const n = [9, 12, 12, 15][step], l = { n, food: range(n).map(() => rng.int(0, 6)), adds: [], gone: [] }, used = [];
        for (let r = 0; r < 8; r++) {
          const pool = range(Math.min(n, 3 * (r + 1))).filter((x) => !used.includes(x)), late = pool.slice(-2), g = step === 0 || !pool.length ? 0 : rng.int(r ? 0 : 1, 2);
          const out = g ? (step > 1 && rng.chance(0.65) ? late.slice(-g) : rng.sample(step === 1 ? pool.slice(0, -1) : pool, g)) : [];
          out.forEach((x) => used.push(x)); l.gone.push(out); l.adds.push(out.length === 1 ? 2 : 1);
        }
        const s0 = INIT[2](l); l.par = 1 + readNeed(l, s0);
        let s = s0, ways = 1, tight = 0, deep = 0;
        while (unread(s)) {
          const k = readNeed(l, s) - 1, good = places(s).filter((a) => reads(l, turn(l, s, a), k)); if (k) ways *= good.length;
          if (good.includes('peg')) ways = 99; const off = leaving(l, s), top = s.read.filter((x) => x < 100); if (off.includes(top.at(-1))) { tight++; if (off.includes(top.at(-2))) deep++; }
          s = turn(l, s, good[0]);
        }
        if (ways > 2 || (step === 1 && tight) || (step === 2 && tight < 1) || (step === 3 && (tight < 2 || !deep))) continue;
        return l;
      }
    },
    (rng, step) => {
      const W = [2, 2, 3, 2][step], art = rng.sample(['phone', 'clock', 'house', 'flower', 'key', 'umbrella'], 4);
      const plan = [['form add'], ['form add', 'form drop'], ['ticket add', 'ticket drop'], ['form add', 'form drop', 'ticket add', 'ticket drop']][step];
      const changes = plan.map((p, i) => ({ side: p.split(' ')[0], kind: p.split(' ')[1], art: art[i] }));
      if (rng.chance(0.5) && step) { [changes[0], changes[1]] = [changes[1], changes[0]]; if (step === 3) [changes[2], changes[3]] = [changes[3], changes[2]]; }
      return { W, who: rng.int(0, 90), changes, par: changes.length * (W + 1) };
    },
    (rng, step) => {
      for (;;) {
        const loss = (n, list) => { const at = rng.sample(range(n), list.length), lost = Array(n).fill(0); at.forEach((i, k) => { lost[i] = list[k]; }); return lost; };
        const n = [3, rng.int(5, 6), rng.int(3, 5), rng.int(3, 5)][step], first = { n, c: step > 1 ? 3 : 2, lost: loss(n, [[1], [1, 1], [1], [2, 1]][step]) };
        const l = { days: [first], capped: step > 1, most: step === 1 ? 2 : step ? 3 : 1, who: rng.int(0, 90) };
        if (step > 1) { const k = step + 1; l.days.push({ n: k, c: rng.int(7, step === 2 ? 8 : 7), lost: Array(k).fill(0) }); } // so slow that no wait on the dial is long enough
        const all = settings(l).map((x) => ({ x, cost: wholeCost(l, ...x) })).filter((o) => o.cost !== null); if (!all.length) continue;
        l.par = Math.min(...all.map((o) => o.cost)); const best = all.filter((o) => o.cost === l.par);
        if (best.length > (step > 1 ? 2 : 1) || best.some((o) => o.x[0] === 0 || (step > 1 && o.x[1] === 3)) || (step === 1 && best[0].x[0] < 2)) continue;
        l.best = best.map((o) => o.x); l.span = Math.ceil(Math.max(...l.days.map((d) => serve(d, WAIT[l.best[0][0]], l.best[0][1]).clear)) * 1.13) + 1;
        if (l.span > 74) continue;
        return l;
      }
    },
  ];

  const INIT = [
    (l) => ({ num: l.orders.map(() => 0), tries: 0, res: null }),
    () => ({ sent: [], have: 0, mins: 0 }),
    (l) => ({ rail: range(l.n), read: range(PAGE), next: PAGE, round: 0, trips: 1, fresh: 0, got: range(PAGE) }),
    (l) => ({ on: l.changes.map((c) => Array(l.W + 1).fill(c.kind === 'drop')), spoiled: 0, days: 0, angry: [] }),
    (l) => ({ w: 0, r: l.most, tries: 0, res: null }),
  ];

  const ACT = [
    (l, s, a) => {
      if (s.res?.ok) return s;
      if (a === 'go') return s.res ? s : { ...s, tries: s.tries + 1, res: { ok: right(l, s.num), shelf: deliver(l, s.num).at(-1).shelf } };
      return l.orders[a] ? { ...s, num: s.num.map((x, i) => (i === a ? 1 - x : x)), res: null } : s;
    },
    (l, s, i) => (l.forms[i] === undefined || s.sent.includes(i) || (s.have & l.want) === l.want ? s : { sent: [...s.sent, i], have: s.have | l.forms[i], mins: s.mins + toll(l, i) }),
    turn,
    (l, s, a) => {
      if (typeof a !== 'number' || !waiting(l, s, a)) return s;
      const c = Math.floor(a / 10), on = s.on.map((row, i) => (i === c ? row.map((x, w) => (w === a % 10 ? !x : x)) : row)), angry = upset(l, on);
      return { on, angry, spoiled: s.spoiled + angry.length, days: s.days + 1 };
    },
    (l, s, a) => {
      if (s.res && s.res.cost === l.par) return s;
      if (a === 'go') return s.res ? s : { ...s, tries: s.tries + 1, res: { cost: wholeCost(l, s.w, s.r) } };
      const t = { ...s, res: null, w: s.w + (a === 'later' ? 1 : a === 'sooner' ? -1 : 0), r: s.r + (a === 'more' ? 1 : a === 'less' ? -1 : 0) };
      return t.w < 0 || t.w >= WAIT.length || t.r < 0 || t.r > 3 || (t.r !== s.r && !l.capped) || (t.w === s.w && t.r === s.r) ? s : t;
    },
  ];

  const STATUS = [
    (l, s) => { const over = !!s.res?.ok, used = sum(s.num); return { over, tips: over ? clamp(4 - s.tries - (used - l.par)) : clamp(3 - s.tries), text: s.res && !over ? 'The shelf is wrong. Change the numbers' : `${used} numbered, best is ${l.par}` }; },
    (l, s) => { const more = bestWay(l, s.have, s.sent).cost, off = s.mins + more - l.par; return { over: (s.have & l.want) === l.want, tips: off <= 0 ? 3 : off <= l.walk ? 2 : 1, text: `${s.mins} min, best is ${l.par}` }; },
    (l, s) => ({ over: !unread(s), tips: clamp(3 - (s.trips + readNeed(l, s) - l.par)), text: `${s.trips} ${s.trips === 1 ? 'trip' : 'trips'}, best is ${l.par}` }),
    (l, s) => ({ over: pieces(l).every((a) => !waiting(l, s, a)), tips: s.spoiled === 0 ? 3 : s.spoiled < 3 ? 2 : 1, text: `${s.spoiled} ${s.spoiled === 1 ? 'order' : 'orders'} spoiled, best is none` }),
    (l, s) => {
      const over = !!s.res && s.res.cost === l.par;
      return { over, tips: clamp(3 - s.tries + (over ? 1 : 0)), text: !s.res ? (s.tries ? 'Changed. Try it again' : 'Not tried yet') : s.res.cost === null ? 'Someone was never fed' : `${s.res.cost} min${l.days.length > 1 ? ' over both days' : ''}, best is ${l.par}` };
    },
  ];

  const SOLVE = [
    (l, s) => (s.res?.ok ? [] : [...range(l.orders.length).filter((i) => s.num[i] !== l.best[i]), 'go']),
    (l, s) => bestWay(l, s.have, s.sent).set,
    (l, s0) => { const moves = []; let s = s0; while (unread(s)) { const k = readNeed(l, s) - 1, a = places(s).find((x) => reads(l, turn(l, s, x), k)); moves.push(a); s = turn(l, s, a); } return moves; },
    (l, s0) => { const moves = []; let s = s0; for (;;) { const a = pieces(l).find((x) => waiting(l, s, x) && !ACT[3](l, s, x).angry.length); if (a === undefined) return moves; moves.push(a); s = ACT[3](l, s, a); } },
    (l, s) => (s.res && s.res.cost === l.par ? [] : [...l.best.map((b) => toSetting(s, b)).sort((a, b) => a.length - b.length)[0], 'go']),
  ];

  const NAIVE = [
    (l) => [...range(l.orders.length), 'go'], // number everything, to be safe
    (l) => { // one dish at a time, on the smallest form that has it
      const moves = []; let have = 0;
      for (let d = 0; d < l.w; d++) if (!((have >> d) & 1)) { const i = range(l.forms.length).filter((x) => (l.forms[x] >> d) & 1).sort((a, b) => size(l.forms[a]) - size(l.forms[b]) || a - b)[0]; moves.push(i); have |= l.forms[i]; }
      return moves;
    },
    (l) => { // carry on from the peg where you stopped, and go back for what was missed
      const moves = []; let s = INIT[2](l);
      while (unread(s)) { const gap = s.rail.findIndex((x) => x < 100 && !s.read.includes(x)), ahead = s.rail.slice(s.next).some((x) => x < 100 && !s.read.includes(x)), a = ahead || gap < 1 ? 'peg' : s.rail[gap - 1]; moves.push(a); s = turn(l, s, a); }
      return moves;
    },
    (l) => [...l.changes.map((_, c) => c * 10 + l.W), ...range(l.W).flatMap((w) => l.changes.map((_, c) => c * 10 + w))], // the kitchen first, then everybody else
    (l) => ['go', ...toSetting(INIT[4](l), l.best[0]), 'go'], // impatient, then sorry
  ];

  // ---- drawing -----------------------------------------------------------------------------------
  const tick = (K, x, y, s = 1, c = 'on') => K.path(`M${x - 6 * s} ${y}l${4 * s} ${5 * s} ${8 * s}-${10 * s}`, 'none', { stroke: c, 'stroke-width': 3 * s, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const cross = (K, x, y, s = 1, c = 'on') => K.path(`M${x - 5 * s} ${y - 5 * s}l${10 * s} ${10 * s}M${x + 5 * s} ${y - 5 * s}l${-10 * s} ${10 * s}`, 'none', { stroke: c, 'stroke-width': 3 * s, 'stroke-linecap': 'round' });
  const tag = (K, x, y, str, fill, w = K.measure(str, 15) + 18) => K.el('g', {}, K.rect(x - w / 2, y - 12, w, 24, fill, 12), K.text(x, y, str, { size: 15, fill: 'on' }));
  const sheet = (K, w, h, fill, more = {}) => { const n = Math.max(4, Math.round(w / 11)), t = w / n; return K.path(`M${-w / 2 + 4} ${-h / 2}H${w / 2 - 4}Q${w / 2} ${-h / 2} ${w / 2} ${-h / 2 + 4}V${h / 2 - 5}${range(n).map(() => `l${-t / 2} 5l${-t / 2}-5`).join('')}V${-h / 2 + 4}Q${-w / 2} ${-h / 2} ${-w / 2 + 4} ${-h / 2}Z`, fill, more); };
  const slip = (K, x, y, w, h) => { // a torn-off order slip; set(fill, ...pictures) redraws it
    const n = K.g(x, y), face = K.el('g', { class: 'face' }); n.append(face);
    n.set = (fill, ...kids) => { K.clear(face); face.append(K.el('g', { transform: 'translate(0 4)' }, sheet(K, w, h, `${fill}-d`)), sheet(K, w, h, fill), K.el('g', {}, ...kids)); return n; };
    return n;
  };
  const cook = (K, i, x, y, s) => K.el('g', {}, K.person(i, x, y, s), K.el('g', { transform: `translate(${x} ${y - s * 0.42}) scale(${s / 48})` }, K.circle(-8, -7, 7, 'paper'), K.circle(8, -7, 7, 'paper-d'), K.circle(0, -10, 8, 'paper'), K.rect(-11, -6, 22, 9, 'paper', 2)));
  const kitchen = (K, stage, h) => { const g = K.g(); stage.append(g); g.append(K.rect(10, 10, 340, h, 'well', 18)); const top = K.g(), room = K.g(); stage.append(top, room); return { top, room, back: g }; };
  const dimmed = (n, o) => { n.setAttribute('opacity', o); return n; };

  const VIEW = [
    (K, stage, l, act) => {
      const { top, room, back } = kitchen(K, stage, 116), D = l.start.length, N = l.belt.length, cols = N === 4 ? 2 : N / 2, cw = 336 / cols, ch = 131, w = cw - 10, h = ch - 18, at = l.belt.map((_, k) => [180 + ((k % cols) - (cols - 1) / 2) * cw, 201 + Math.floor(k / cols) * ch]);
      const dw = 330 / D, dx = (d) => 180 + (d - (D - 1) / 2) * dw, FILL = ['sky', 'lilac', 'peach', 'sage', 'paper'], copy = l.belt.map((i, k) => l.belt.indexOf(i) < k);
      back.append(K.rect(22, 78, 316, 7, 'peach-d', 3));
      for (const r of [0, 1]) room.append(K.path(`M14 ${201 + r * ch}H346`, 'none', { stroke: 'line', 'stroke-width': 10, 'stroke-linecap': 'round' }));
      const cards = at.map(([x, y], k) => { const n = slip(K, x, y, w, h); room.append(K.tap(n, () => act(l.belt[k]), `Slip ${l.belt[k] + 1}${copy[k] ? ' again' : ''}`)); return n; });
      room.append(K.btn({ x: 180, y: 424, w: 170, label: 'Send them', on: () => act('go') }));
      const say = (o) => (o.op === 'set' ? `${o.v} in all` : `${o.v} ${o.op === 'add' ? 'more' : 'less'}`);
      const shelf = (now, done) => { // filled plates are there, dashed ones are still wanted, rose ones are too many
        K.clear(top);
        l.food.forEach((f, d) => {
          const many = Math.max(now[d], l.want[d]), step = Math.min(17, (dw - 12) / many); top.append(K.art(FOOD[f], dx(d), 52, 50));
          range(many).forEach((k) => { const x = dx(d) + (k - (many - 1) / 2) * step, here = k < now[d], asked = k < l.want[d]; top.append(K.circle(x, 104, 6.5, here ? (asked ? 'sage-d' : 'rose-d') : 'none', { stroke: here ? 'none' : 'soft', 'stroke-width': 2, 'stroke-dasharray': '3 2.5' })); if (here && !asked) top.append(cross(K, x, 104, 0.6)); });
          if (done && now[d] === l.want[d]) top.append(tick(K, dx(d) + 38, 50, 1.2, 'good')); if (done && now[d] !== l.want[d]) top.append(cross(K, dx(d) + 38, 50, 1.2, 'bad'));
        });
      };
      const card = (s, k, look) => {
        const i = l.belt[k], o = l.orders[i], num = s.num[i], bx = w / 2 - 15, by = -h / 2 + 15;
        cards[k].set(FILL[i], K.art(FOOD[l.food[o.d]], 0, cols > 3 ? -10 : -20, cols === 2 ? 52 : cols === 3 ? 42 : 35), K.text(0, cols > 3 ? 19 : 16, say(o), { size: 17, weight: 700, fill: 'on', w: w - 4, lines: 1 }), copy[k] || look ? K.text(0, cols > 3 ? 39 : 37, look || 'again', { size: 15, weight: 500, fill: 'on', w: w - 4, lines: 1 }) : null,
          K.circle(bx, by, 12, num ? 'butter' : 'none', { stroke: 'on', 'stroke-width': num ? 2 : 1.5, 'stroke-dasharray': num ? 'none' : '3 3' }), num ? K.text(bx, by, i + 1, { size: 15, weight: 700, fill: 'on' }) : null);
        cards[k].style.opacity = look === 'skipped' ? 0.55 : 1;
      };
      const paint = (s) => { shelf(s.res ? s.res.shelf : l.start, !!s.res); const all = s.res && deliver(l, s.num); cards.forEach((_, k) => card(s, k, all?.[k].skip ? 'skipped' : '')); };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a !== 'go') { K.sfx('place'); paint(s); return Promise.all(l.belt.map((i, k) => (i === a ? cards[k].pop(180) : null))); }
          shelf(l.start); const all = deliver(l, s.num);
          for (let k = 0; k < N; k++) { card(s, k, all[k].skip ? 'skipped' : ''); K.sfx(all[k].skip ? 'soft' : 'place'); shelf(all[k].shelf); await cards[k].pop(210); }
          paint(s); K.sfx(s.res.ok ? 'good' : 'no'); return s.res.ok ? top.pop(240) : top.shake(300);
        },
        where: (s, a) => [{ tap: a === 'go' ? [180, 424] : at[l.belt.indexOf(a)] }],
      };
    },

    (K, stage, l, act) => {
      const { top, room } = kitchen(K, stage, 88), m = l.forms.length, cols = m === 4 ? 2 : 3, rows = m / cols, cw = 338 / cols, ch = 264 / rows, w = cw - 10, h = ch - 14, at = range(m).map((i) => [180 + ((i % cols) - (cols - 1) / 2) * cw, 132 + ch * (Math.floor(i / cols) + 0.5)]);
      const pw = 330 / l.w, unit = 320 / Math.max(l.par * 1.5, sum(NAIVE[1](l).map((i) => toll(l, i)))), bar = K.g();
      room.append(K.text(180, 117, `Each trip: ${l.walk} min to walk, 1 min a dish`, { size: 16, fill: 'soft' }), K.rect(20, 420, 320, 24, 'well', 8), bar, K.line(20 + l.par * unit, 414, 20 + l.par * unit, 446, 'ink', 3), K.art('flag', 20 + l.par * unit + 6, 408, 20));
      const cards = at.map(([x, y], i) => { const n = slip(K, x, y, w, h); room.append(K.tap(n, () => act(i), `Form ${i + 1}`)); return n; });
      const paint = (s) => {
        K.clear(top); K.clear(bar);
        range(l.w).forEach((d) => { const x = 180 + (d - (l.w - 1) / 2) * pw, r = Math.min(30, pw / 2 - 3), got = (s.have >> d) & 1; top.append(K.circle(x, 54, r, got ? 'sage' : 'paper', got ? {} : { stroke: 'soft', 'stroke-width': 2, 'stroke-dasharray': '4 4' }), K.art(FOOD[l.food[d]], x, 54, r * 1.25)); if (got) top.append(K.circle(x + r * 0.7, 54 - r * 0.7, 9, 'good'), tick(K, x + r * 0.7, 54 - r * 0.7, 0.65, 'stage')); });
        let x = 20, have = 0;
        const block = (n, fill) => { const wide = Math.min(n * unit, 340 - x); if (wide > 1) bar.append(K.rect(x, 420, wide - 1, 24, fill, 4)); x += Math.max(0, wide); };
        for (const i of s.sent) { const useful = size(l.forms[i] & l.want & ~have); block(l.walk, 'peach-d'); block(useful, 'sage-d'); block(size(l.forms[i]) - useful, 'rose-d'); have |= l.forms[i]; }
        cards.forEach((c, i) => {
          const sent = s.sent.includes(i), list = range(9).filter((d) => (l.forms[i] >> d) & 1), per = list.length > 4 || (cols === 3 && list.length > 2) ? 3 : 2, lines = Math.ceil(list.length / per), z = Math.min(list.length === 1 ? 52 : 40, (w - 12) / per, (h - 30) / lines);
          c.set(sent ? 'sage' : 'paper', ...list.map((d, k) => { const r = Math.floor(k / per), wide = Math.min(per, list.length - r * per), use = (l.want >> d) & 1 && !((s.have >> d) & 1), px = ((k % per) - (wide - 1) / 2) * (z + 2), py = -11 + (r - (lines - 1) / 2) * z; return dimmed(K.el('g', {}, K.art(FOOD[l.food[d]], px, py, z - 3)), use || sent ? 1 : 0.3); }), K.text(0, h / 2 - 17, sent ? 'done' : `${toll(l, i)} min`, { size: 16, weight: 700, fill: 'on' }));
          c.style.opacity = sent ? 0.5 : 1;
        });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          K.sfx('whoosh'); const [x, y] = at[a]; await cards[a].move(180, 60, 260); K.sfx('place'); cards[a].at(x, y); paint(s); await top.pop(220); if ((s.have & l.want) === l.want) { K.sfx('good'); await K.wait(200); } return undefined;
        },
        where: (s, a) => [{ tap: at[a] }],
      };
    },

    (K, stage, l, act) => {
      const { top, room, back } = kitchen(K, stage, 76), at = (i) => [52 + (i % 4) * 85.3, 155 + Math.floor(i / 4) * 86], w = 68, h = 60, pegs = K.g(), hung = K.g(), bits = {};
      back.append(cook(K, 7, 40, 54, 44), K.text(68, 48, 'Tap a slip to clip it and go on after it. Or go on', { size: 15, fill: 'ink', w: 134, lines: 3, anchor: 'start' }));
      const btn = K.btn({ x: 272, y: 46, w: 138, h: 48, label: 'from peg 4', on: () => act('peg'), size: 17 }); top.append(btn); room.append(pegs, hung);
      const paint = (s, moving) => {
        btn.set({ label: `from peg ${s.next + 1}` }); K.clear(pegs);
        range(PEGS).forEach((i) => { const [x, y] = at(i), here = i === s.next; pegs.append(K.rect(x - 42, y - 33, 84, 5, 'peach-d', 2), here ? K.circle(x, y - 42, 11, 'butter') : K.g(), K.text(x, y - 42, i + 1, { size: 14, weight: here ? 700 : 500, fill: here ? 'on' : 'soft' })); });
        const off = leaving(l, s);
        for (const id in bits) if (!s.rail.includes(+id)) { bits[id].remove(); delete bits[id]; }
        s.rail.forEach((id, i) => {
          if (!bits[id]) { bits[id] = slip(K, ...at(i), w, h); hung.append(K.tap(bits[id], () => act(id), `Slip ${id + 1}`)); }
          const n = bits[id], fresh = id >= 100, seen = s.read.includes(id), out = off.includes(id); if (!moving) n.at(...at(i));
          n.set(fresh ? 'sky' : out ? 'sage' : seen ? 'paper' : 'lilac', ...(fresh ? [K.text(0, 0, 'new', { size: 17, fill: 'on' })] : seen ? [K.art(FOOD[l.food[id]], out ? 0 : -9, out ? -9 : -2, out ? 30 : 38), out ? K.text(0, 16, 'leaving', { size: 15, fill: 'on' }) : tick(K, 22, -2, 1)] : [K.text(0, -2, '?', { size: 24, weight: 700, fill: 'on' })]));
        });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          K.sfx('tap');
          const clip = K.path('M-5-10V8a5 5 0 0 0 10 0V-8a3.500 3.500 0 0 0-7 0V6', 'none', { stroke: 'ink', 'stroke-width': 3, 'stroke-linecap': 'round' }), holder = K.g(0, -26, clip);
          if (a === 'peg') { const [x, y] = at(prev.next % PEGS); holder.at(x, y - 40); room.append(holder); } else bits[a].append(holder);
          await K.wait(130);
          for (const id of leaving(l, prev)) bits[id].fade(0, 130); await K.wait(130);
          s.rail.forEach((id, i) => { if (!bits[id]) { bits[id] = slip(K, at(i)[0], at(i)[1] - 40, w, h).set('sky', K.text(0, 0, 'new', { size: 17, fill: 'on' })); hung.append(K.tap(bits[id], () => act(id), `Slip ${id + 1}`)); } bits[id].move(...at(i), 240); });
          await K.wait(250); paint(s, true); K.sfx(s.got.some((x) => x < 100 && !prev.read.includes(x)) ? 'good' : 'no');
          await Promise.all([K.wait(170), ...s.got.map((id) => bits[id].pop(170))]); holder.remove(); return paint(s);
        },
        where: (s, a) => [{ tap: a === 'peg' ? [272, 46] : at(s.rail.indexOf(a)) }],
      };
    },

    (K, stage, l, act) => {
      const both = l.changes.length === 4, { top, room, back } = kitchen(K, stage, 136), W = l.W, cw = 340 / W, cx = (w) => 180 + (w - (W - 1) / 2) * cw, HUE = ['sky', 'peach', 'lilac', 'sage'], spots = {}, parts = {}, one = l.changes[0].side;
      const mine = (side) => l.changes.map((c, i) => [c, i]).filter(([c]) => c.side === side), WORD = { form: ['Kitchen needs', 'writes down'], ticket: ['Kitchen tells', 'looks for'] };
      back.append(cook(K, 11, 50, 86, 60));
      const row = (side, x, y, w, z, gap) => mine(side).forEach(([, i], k, all) => { spots[i * 10 + w] = [x + (k - (all.length - 1) / 2) * gap, y, z]; });
      for (const side of both ? ['form', 'ticket'] : [one]) { const x = both ? (side === 'form' ? 150 : 278) : 212, z = both ? 52 : 66; back.append(K.text(x, 32, WORD[side][0], { size: 16, fill: 'soft' })); row(side, x, 88, W, z, z + 10); }
      const people = range(W).map((w) => {
        const x = cx(w); back.append(K.line(x, 150, x, 202, 'line', 8, { 'stroke-dasharray': '1 13' }), K.rect(x - cw / 2 + 5, 200, cw - 10, 250, 'well', 16));
        const g = K.g(x, both ? 225 : 240, K.person(l.who + w, 0, 0, both ? 42 : 62)); room.append(g);
        (both ? ['form', 'ticket'] : [one]).forEach((side, k) => { const z = both ? 46 : W === 3 ? 46 : 62, y = both ? 296 + k * 78 : 346; back.append(K.text(x, both ? y - 39 : 290, WORD[side][1], { size: 16, fill: 'soft' })); row(side, x, y, w, z, z + (W === 3 ? 4 : 10)); });
        return g;
      });
      for (const id in spots) { const c = Math.floor(id / 10), who = id % 10; parts[id] = K.g(spots[id][0], spots[id][1]); room.append(K.tap(parts[id], () => act(+id), `${who === W ? 'Kitchen' : `Customer ${who + 1}`}: ${l.changes[c].kind === 'add' ? 'start' : 'stop'} ${l.changes[c].art}`)); }
      const notes = K.g(); room.append(notes);
      const paint = (s) => {
        K.clear(notes);
        for (const id in spots) {
          const c = Math.floor(id / 10), who = id % 10, ch = l.changes[c], z = spots[id][2], on = s.on[c][who], todo = waiting(l, s, +id), gives = ch.side === 'form' ? who !== W : who === W, r = gives ? 9 : z / 2, n = parts[id], face = K.el('g', { class: 'face' }); K.clear(n); n.append(face);
          if (on) face.append(K.rect(-z / 2, -z / 2 + 4, z, z, `${HUE[c]}-d`, r), K.rect(-z / 2, -z / 2, z, z, HUE[c], r)); else face.append(K.rect(-z / 2, -z / 2, z, z, 'well', r, { stroke: 'soft', 'stroke-width': 2, 'stroke-dasharray': '4 5' }));
          face.append(dimmed(K.el('g', {}, K.art(ch.art, 0, 0, z * 0.68)), on ? 1 : todo ? 0.35 : 0.12));
          if (todo) face.append(K.circle(z / 2 - 5, -z / 2 + 5, 11, 'butter', { stroke: 'on', 'stroke-width': 1.5 }), K.path(ch.kind === 'add' ? `M${z / 2 - 10} ${-z / 2 + 5}h10M${z / 2 - 5} ${-z / 2}v10` : `M${z / 2 - 10} ${-z / 2 + 5}h10`, 'none', { stroke: 'on', 'stroke-width': 3, 'stroke-linecap': 'round' }));
        }
        people.forEach((_, w) => { const bad = s.angry.includes(w); notes.append(tag(K, cx(w), both ? 424 : 420, !s.days ? 'served' : bad ? 'spoiled' : 'served', bad ? 'rose' : 'sage')); });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          K.sfx('tap'); paint({ ...s, angry: prev.angry, days: prev.days }); await parts[a].pop(150);
          const run = people.map((_, w) => { const n = slip(K, cx(w), 204, 26, 30).set(s.angry.includes(w) ? 'rose' : 'paper'); room.append(n); return n; });
          await Promise.all(run.map((n) => n.move(n.x0, 146, 230))); run.forEach((n) => n.remove()); paint(s); K.sfx(s.angry.length ? 'no' : 'place');
          return s.angry.length ? Promise.all(s.angry.map((w) => people[w].shake(260))) : undefined;
        },
        where: (s, a) => [{ tap: spots[a].slice(0, 2) }],
      };
    },

    (K, stage, l, act) => {
      const two = l.days.length === 2, tall = two ? 142 : 294, u = 312 / l.span, room = K.g(), spots = { go: [180, 425] }, words = K.g();
      const strips = l.days.map((day, k) => {
        const y = 8 + k * 150, back = K.g(), live = K.g(), face = (i) => l.who + i; stage.append(back, live); back.append(K.rect(10, y, 340, tall, 'well', 16), K.art('pot', 38, y + (two ? 24 : 32), two ? 38 : 46), K.text(two ? 62 : 70, y + (two ? 24 : 32), `${day.c} min a dish`, { size: 16, anchor: 'start' }));
        const lost = day.lost.map((x, i) => [i, x]).filter(([, x]) => x), gone = (x) => (x === 1 ? 'lost' : 'lost twice');
        if (two) { if (!lost.length) back.append(K.text(336, y + 24, 'slow, none lost', { size: 15, fill: 'soft', anchor: 'end' })); let x = 338; for (const [i, c] of lost) { const w = K.measure(gone(c), 15) + 14; back.append(tag(K, x - w / 2, y + 24, gone(c), 'rose', w), K.person(face(i), x - w - 17, y + 23, 32)); x -= w + 38; } }
        else range(day.n).forEach((i) => { const x = 180 + (i - (day.n - 1) / 2) * (320 / day.n), c = day.lost[i]; back.append(K.person(face(i), x, y + 86, 46), c ? tag(K, x, y + 122, gone(c), 'rose', Math.min(320 / day.n - 2, K.measure(gone(c), 15) + 12)) : tick(K, x, y + 122, 1, 'good')); });
        const by = y + (two ? 64 : 158), bh = two ? 44 : 84, X = (t) => 24 + t * u; back.append(K.rect(20, by - 3, 320, bh + 6, 'stage', 7));
        const step = [2, 5, 10].find((q) => q * u > 30); for (let t = 0; t <= l.span; t += step) back.append(K.text(X(t), by + bh + 15, t, { size: 14, fill: 'soft' })); if (!two) back.append(K.text(180, y + tall - 12, 'minutes', { size: 15, fill: 'soft' }));
        const plan = range(day.n).filter((i) => !day.lost[i]).map((who, i) => ({ who, k: 0, at: i * day.c, spare: false }));
        return (s, upto = Infinity) => {
          K.clear(live); const run = s.res ? serve(day, WAIT[s.w], s.r).blocks : plan;
          for (const b of run) {
            if (b.at >= upto) break; const w = Math.min(day.c * u, 338 - X(b.at)); if (w < 8) { live.append(K.path(`M331 ${by + bh / 2 - 9}l8 9-8 9`, 'none', { stroke: 'bad', 'stroke-width': 4 })); break; }
            live.append(K.rect(X(b.at) + 1, by, w - 2, bh, b.spare ? 'rose' : b.k ? 'sage' : 'paper', 5)); const z = Math.min(bh - 10, day.c * u - 3); if (z > 9 && w >= z) live.append(dimmed(K.el('g', {}, K.person(face(b.who), X(b.at) + w / 2, by + bh / 2, z)), b.spare ? 0.55 : 1));
          }
          for (let k = 1; k <= s.r; k++) { const t = WAIT[s.w] * k; if (t > l.span) break; live.append(K.line(X(t), by - 4, X(t), by + bh + 3, 'ink', k === 1 ? 3 : 2, k === 1 ? {} : { 'stroke-dasharray': '4 5' }), K.art('bell', X(t), by - 12, k === 1 ? 20 : 15)); }
        };
      });
      stage.append(room); room.append(words);
      const knobs = [['sooner', 'later'], ...(l.capped ? [['less', 'more']] : [])], kx = knobs.length === 1 ? [180] : [98, 262];
      knobs.forEach((k, i) => k.forEach((a, j) => {
        const x = kx[i] + (j ? 28 : -28); spots[a] = [x, 368];
        room.append(K.tap(K.tile({ x, y: 368, w: 48, h: 44, label: j ? '+' : '−', size: 26, fill: 'sky' }), () => act(a), { sooner: 'Ask again sooner', later: 'Ask again later', less: 'Ask fewer times', more: 'Ask more times' }[a]));
      }));
      room.append(K.btn({ x: 180, y: 425, w: 170, h: 46, label: 'Open the shop', on: () => act('go') }));
      const paint = (s) => {
        strips.forEach((f) => f(s)); K.clear(words);
        const say = [`Ask after ${WAIT[s.w]} min`, s.r === 0 ? 'Never again' : `${s.r} ${s.r === 1 ? 'time' : 'times'} at most`];
        kx.forEach((x, i) => words.append(K.text(x, 325, say[i], { size: 17, w: 160, lines: 1 })));
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a !== 'go') { K.sfx('tap'); return paint(s); }
          for (let k = 1; k <= 9; k++) { strips.forEach((f) => f(s, (l.span * k) / 9)); K.sfx('soft'); await K.wait(130); }
          paint(s); K.sfx(s.res.cost === l.par ? 'good' : 'no'); return K.wait(250);
        },
        where: (s, a) => [{ tap: spots[a] }],
      };
    },
  ];

  ODD.job({
    id: 'slips',
    facets: [
      { nudge: 'What happens on the shelf when that slip is followed twice?', aha: (l) => (l.stale ? 'Some repeats counted twice, others undid a later slip. A number lets the kitchen skip them.' : '"3 in all" is the same twice. "1 more" is not, unless a number marks the repeat.'),
        term: 'Idempotency', idea: 'A request is idempotent when doing it twice leaves the same result as doing it once. Setting a value is; adding to it is not. A unique key lets the receiver spot a repeat and skip it.',
        formula: 'f(f(x)) = f(x)', use: 'Payment APIs take an idempotency key, so a retried charge happens once. HTTP defines PUT and DELETE as idempotent, but not POST.',
        breaks: 'Customers are charged twice after a timeout. Check that a retry reuses the first key instead of making a new one, and that the key is saved in the same transaction as the charge.' },
      { nudge: 'The walk costs the same for one dish or for four.', aha: (l, s) => `${s.sent.length} ${s.sent.length === 1 ? 'trip' : 'trips'}, ${s.mins} min. Each trip costs a walk, each unwanted dish a minute.`,
        term: 'Batching and over-fetching', idea: 'Every round trip has a fixed cost, so one request for several things beats many small ones. But what you fetch and never use costs too. Aim for few trips with little waste.',
        formula: 'time = trips × round trip + items × cost per item', use: 'The N+1 problem: one query for a list, then one more for every row. A join or WHERE id IN (…) turns it into one or two.',
        breaks: 'A screen is quick on office Wi-Fi and slow on a train. Count the requests in the network tab first, then see how much of each response is used.' },
      { nudge: 'Pegs stay where they are. Slips do not.', aha: 'Pegs stay put while the slips move along. A clip on a slip moves with it.',
        term: 'Cursor pagination', idea: 'OFFSET counts rows from the top, so a row added or removed above your place makes you repeat or skip some. A cursor remembers the last row you saw and asks for what follows it.',
        formula: 'WHERE (time, id) < (last_time, last_id)', use: 'Endless feeds and API lists, such as starting_after in Stripe. With an index it also stays fast on deep pages, because nothing is counted and thrown away.',
        breaks: 'Rows repeat or vanish between pages. Check for ties in the sort column, and for a cursor that needs a row which may be deleted. Sort by time and id, and keep both values.' },
      { nudge: 'Before anyone needs a thing, who has to give it?', aha: 'Start giving before anyone needs it. Stop needing before anyone takes it away.',
        term: 'Backward-compatible changes', idea: 'Never change both sides at once. Expand: start giving the new field. Migrate: move everyone who reads it. Contract: remove the old field once nobody needs it.',
        formula: 'expand → migrate → contract', use: 'Phone apps that go months without an update, public APIs, and renaming a database column while old and new releases run side by side.',
        breaks: 'Old app versions crash right after a backend release. Look for a request field that became required, or a response field that was removed or renamed. Log which versions still call you.' },
      { nudge: (l) => (l.capped ? 'On a slow day every extra slip still gets cooked.' : 'When would the last healthy order come out by itself?'), aha: 'Asking again too soon makes a pile, and the pile makes everyone wait longer.',
        term: 'Timeouts and retry budgets', idea: 'Set the timeout just above the slowest normal answer. Retry a few times at most, wait longer each time, and cap retries as a share of all traffic, so a slow service has room to recover.',
        formula: 'wait = base × 2ⁿ, with random jitter', use: 'HTTP clients, job workers and payment calls. AWS SDKs back off and limit retries by default, and Envoy has a retry budget setting.',
        breaks: 'Traffic to a slow service triples while the number of users stays flat. Check whether several layers each retry: 3 tries at each of 3 layers can make 27 calls.' },
    ],
    goal: (l) => ['Slips arrive twice. Numbered ones count once. Get the shelf right.', 'Bring every dish in the top row in the fewest minutes.', 'Each trip reads three slips. Read them all in the fewest trips.',
      'Make every marked change without spoiling an order.', 'Some slips get lost. Set when to ask again to finish the soonest.'][l.facet],
    make: (rng, f, step) => ({ facet: f, step, ...MAKE[f](rng, step) }),
    init: (l) => INIT[l.facet](l),
    act: (l, s, a) => ACT[l.facet](l, s, a),
    status(l, s) { const r = STATUS[l.facet](l, s); return { ...r, won: r.over }; },
    solve(l, s = this.init(l)) { return this.status(l, s).tips === 3 ? SOLVE[l.facet](l, s) : null; },
    naive: (l) => NAIVE[l.facet](l),
    view: (K, stage, l, act) => VIEW[l.facet](K, stage, l, act),
  });
}
})();
(() => {
// Newsstand: getting today's paper to its readers. Every trip is somebody's feet or somebody's pedals.
{
  const { ODD } = globalThis;
  const PICS = ['star', 'drop', 'flower', 'cup', 'key', 'shoe', 'bell'], HUE = ['peach', 'sky', 'sage'];
  const sum = (a) => a.reduce((x, y) => x + y, 0), range = (n) => Array.from({ length: n }, (_, i) => i);
  const bits = (n) => { let c = 0; for (; n; n &= n - 1) c++; return c; };
  const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const coins = (got, par) => (got <= par ? 3 : got <= par + Math.max(1, Math.round(par * 0.12)) ? 2 : 1);

  // Idea 0. The town has five streets each way. A corner is row * 5 + column.
  const gap = (a, b) => Math.abs((a % 5) - (b % 5)) + Math.abs(Math.floor(a / 5) - Math.floor(b / 5));
  const source = (l, put, home) => [l.press, ...put].reduce((b, p) => (gap(p, home) < gap(b, home) ? p : b));
  const walked = (l, put) => sum(l.homes.map((h) => h.n * gap(h.at, source(l, put, h.at))));
  const placeRest = (l, put) => { // the best use of the stands still in hand
    let top = { cost: Infinity, add: [] };
    const go = (now, from) => {
      if (now.length === l.k) { const cost = walked(l, now); if (cost < top.cost) top = { cost, add: now.slice(put.length) }; return; }
      for (let i = from; i < l.free.length; i++) if (!put.includes(l.free[i])) go([...now, l.free[i]], i + 1);
    };
    go(put, 0); return top;
  };

  // Idea 1. A bike makes one drop per paper per follower. A walk to the rack brings back everything on it.
  const drops = (l, rack) => sum(l.writers.map((w, i) => (rack[i] ? 0 : w.papers * w.fans.length)));
  const goes = (l, rack, j) => l.writers.some((w, i) => rack[i] && w.fans.includes(j));
  const walks = (l, rack) => sum(l.looks.map((n, j) => (goes(l, rack, j) ? n : 0)));
  const bestRack = (l) => {
    let top = { cost: Infinity };
    for (let m = 0; m < 1 << l.writers.length; m++) {
      const rack = l.writers.map((_, i) => Boolean(m & (1 << i))), cost = drops(l, rack) + walks(l, rack);
      if (cost < top.cost) top = { cost, rack, ties: 1 }; else if (cost === top.cost) top.ties++;
    }
    return top;
  };

  // Idea 2. A paper fetched at hour x is fresh at x, x + 1 and so on, for `life` hours.
  const served = (row, t, rides) => rides.some((x) => x <= t && t < x + row.life);
  const bestRides = (l, have) => {
    const open = (h) => !l.shut.includes(h), base = sum(have.map((h) => 1 << h));
    const needs = l.rows.flatMap((r) => r.at.map((t) => sum(range(l.hours).filter((x) => open(x) && x <= t && t < x + r.life).map((x) => 1 << x))));
    const closed = sum(l.shut.map((h) => 1 << h)); let top = null, ties = 0;
    for (let m = (1 << l.hours) - 1; m >= 0; m--) {
      if ((m & base) !== base || m & closed || (top !== null && bits(m) > bits(top)) || !needs.every((a) => a & m)) continue;
      if (top === null || bits(m) < bits(top)) { top = m; ties = 1; } else ties++;
    }
    return top === null ? null : { count: bits(top), ties, add: range(l.hours).filter((h) => top & (1 << h) && !have.includes(h)) };
  };

  // Idea 3. Without a bell somebody walks over every few hours. With one, they go once per paper.
  const trips = (row, bell) => (bell ? row.out.length : 8 / row.every);
  const dayTrips = (l, bell) => sum(l.rows.map((r, i) => trips(r, bell[i])));
  const bestBells = (l) => {
    let top = { cost: Infinity };
    for (let m = 0; m < 1 << l.rows.length; m++) {
      if (bits(m) > l.bells) continue;
      const bell = l.rows.map((_, i) => Boolean(m & (1 << i))), cost = dayTrips(l, bell);
      if (cost < top.cost) top = { cost, bell, ties: 1, count: bits(m) }; else if (cost === top.cost) top.ties++;
    }
    return top;
  };

  // Idea 4. Papers are bits. A runner brings enough copies of everything still missing from their own list.
  const listOf = (p) => sum(p.wants.map((t) => 1 << t));
  const bestRun = (l, shelf) => {
    const full = (1 << l.titles) - 1, lists = l.people.map(listOf); let top = null, ties = 0;
    for (let m = 0; m < 1 << lists.length; m++) {
      if (top !== null && bits(m) > bits(top)) continue;
      if ((lists.reduce((a, w, i) => (m & (1 << i) ? a | w : a), shelf) & full) !== full) continue;
      if (top === null || bits(m) < bits(top)) { top = m; ties = 1; } else ties++;
    }
    return { count: bits(top), ties, add: range(lists.length).filter((i) => top & (1 << i)) };
  };
  const mostHelp = (l, shelf) => range(l.people.length).sort((a, b) => bits(listOf(l.people[b]) & ~shelf) - bits(listOf(l.people[a]) & ~shelf) || a - b)[0];

  const job = {
    id: 'newsstand',
    facets: [
      { nudge: 'Think of the groups first. Which homes could share a stand?', aha: (l, s) => (walked(l, s.put) < walked(l, []) ? `Walking fell from ${walked(l, [])} blocks to ${walked(l, s.put)}. Readers near a stand skip the long way to the press.` : `Still ${walked(l, s.put)} blocks of walking. No reader lives closer to a stand than to the press.`),
        term: 'Content delivery network', idea: 'Keep copies close to the people who read them. With only a few places for copies, choose them together: the best single place is often wrong once a second one opens.',
        formula: 'total = Σ readers × distance to nearest copy', use: 'CDNs such as Cloudflare and CloudFront serve images, scripts and video from a nearby site, so most requests skip the long trip to the origin.',
        breaks: 'Far users are slow while near ones are fine. Compare response times by region, then check the cache hit rate: a copy that is rarely there sends everyone to the origin.' },
      { nudge: 'One walk to the rack brings back everything on it.', aha: (l, s) => (s.rack.some((x) => x) ? `${many(drops(l, s.rack), 'drop')} by bike, ${many(walks(l, s.rack), 'walk')} to the rack. One walk collects everything on it.` : `${many(drops(l, s.rack), 'drop')} by bike. One walk to a rack can bring back several papers.`),
        term: 'Fan-out on write or read', idea: 'Delivering each post to every follower makes reading cheap and posting dear. Fetching at read time does the opposite. Many feeds mix them: deliver for ordinary writers, fetch for the famous few.',
        formula: 'deliver: posts × followers; fetch: reads', use: 'Home timelines, chat inboxes and notification lists. Twitter described storing ready-made timelines for most posts, while merging in very popular accounts at read time.',
        breaks: 'One famous account posts and the delivery backlog jumps for everybody. Compare the backlog with follower counts, then move the largest accounts to fetching at read time.' },
      { nudge: 'What if the ride waits until somebody needs it?', aha: (l, s) => `${many(s.rides.length, 'ride')}, and nobody got an old paper. A ride helps most when it waits for a reader.`,
        term: 'Time to live (TTL)', idea: 'A stored copy is used until it reaches a set age, then fetched again the next time somebody asks. A longer life means fewer trips but older news.',
        formula: 'fetches per item ≤ 1 + ⌊time ÷ TTL⌋', use: 'Cache-Control max-age on web pages, DNS records, and Redis keys with an expiry. Each one trades freshness for less work at the source.',
        breaks: 'People still see the old price after an update. Look up the TTL of every layer, browser and CDN included, because the ages can add up.' },
      { nudge: 'With a bell, one walk per paper. Which row walks more than that?', aha: (l, s) => `The day took ${dayTrips(l, s.bell)} trips. A bell saves trips only where walks outnumber papers.`,
        term: 'Polling and push', idea: 'Polling asks on a timer and often hears that nothing changed. Push sends one message per change. Push suits rare or urgent changes; polling suits floods, because one reply can carry many.',
        formula: 'polling: time ÷ interval; push: changes', use: 'Webhooks, WebSockets and phone notifications push. Dashboards and feed readers often poll, because one request can collect many changes at once.',
        breaks: 'Most polls return nothing, or a burst of pushes swamps the receiver. Count empty replies and changes per minute. Keep a slow poll as a backup, because pushes can get lost.' },
      { nudge: (l) => (range(l.titles).some((t) => l.people.filter((p) => p.wants.includes(t)).length === 1) ? 'Is there a paper that only one person wants?' : 'Whose list would help the most other people?'),
        aha: (l, s) => `${s.ran.length} ran and ${l.people.length - s.ran.length} waited. Each paper was fetched once and shared.`,
        term: 'Cache stampede', idea: 'When a popular copy runs out, every request misses at once and all of them hit the source. Let one request fetch each missing item while the others wait for that same answer.',
        formula: 'source calls: one per missing item, not per request', use: "Go's singleflight, nginx proxy_cache_lock and request collapsing in CDNs. Refreshing just before expiry, or spreading expiry times at random, also helps.",
        breaks: 'Source load spikes at the moment a hot key expires. Line the spikes up with expiry times. If the one fetcher can hang, give its lock a timeout.' },
    ],
    goal: (l) => [`Place ${many(l.k, 'stand')} so that everyone walks as little as possible.`, 'Get every paper to its readers with the fewest trips.',
      'Every reader wants a fresh paper. Use as few rides as you can.', `Hang up to ${many(l.bells, 'bell')} so the day takes the fewest trips.`,
      'Everyone wants their papers. Send as few runners as you can.'][l.facet],

    make(rng, f, step) {
      const plain = (l) => ODD.runLevel(job, l, job.naive(l)).status.tips;
      for (;;) {
        const l = { facet: f, step };
        if (f === 0) {
          const count = [5, 6, 7, 8][step]; l.k = [1, 2, 2, 3][step]; l.press = rng.pick([0, 2, 4]);
          const cells = rng.shuffle(range(25).filter((c) => c !== l.press));
          l.homes = cells.slice(0, count).map((at) => ({ at, n: rng.int(1, step ? 3 : 2), who: rng.int(0, 90) })); l.free = cells.slice(count).sort((a, b) => a - b);
          if (step) { // worth trying only when moving one stand beats the spot-by-spot way
            const put = []; while (put.length < l.k) put.push(l.free.filter((p) => !put.includes(p)).reduce((b, p) => (walked(l, [...put, p]) < walked(l, [...put, b]) ? p : b)));
            const cost = walked(l, put); if (!put.some((_, i) => l.free.some((p) => !put.includes(p) && walked(l, put.map((q, j) => (j === i ? p : q))) < cost))) continue;
          }
          l.par = placeRest(l, []).cost;
          if (l.par > walked(l, []) * 0.7 || (step && plain(l) === 3)) continue;
        }
        if (f === 1) {
          const n = [2, 3, 4, 5][step], m = [3, 4, 5, 5][step];
          l.looks = range(m).map(() => rng.int(1, 5));
          l.writers = range(n).map(() => ({ who: rng.int(0, 90), papers: rng.int(1, 4), fans: rng.sample(range(m), rng.int(1, m - 1)).sort((a, b) => a - b) }));
          l.faces = range(m).map(() => rng.int(0, 90));
          if (!l.looks.every((_, j) => l.writers.some((w) => w.fans.includes(j)))) continue;
          const top = bestRack(l), crowd = Math.max(...l.writers.map((w) => w.fans.length)), stars = range(n).filter((i) => l.writers[i].fans.length === crowd); l.par = top.cost;
          if (top.ties > 1 || !top.rack.some((x) => x) || top.rack.every((x) => x) || stars.length > 1 || !top.rack[stars[0]] || plain(l) === 3) continue;
        }
        if (f === 2) {
          l.hours = [7, 8, 9, 9][step]; const lives = step ? rng.sample(step > 2 ? [2, 3, 4, 5] : [2, 3, 4], [1, 2, 3, 3][step]) : [3];
          l.rows = lives.map((life, i) => ({ life, pic: i, at: rng.sample(range(l.hours), rng.int(3, step > 1 ? 4 : 5)).sort((a, b) => a - b).map(Number) }));
          l.rows.forEach((r) => { r.who = r.at.map(() => rng.int(0, 90)); }); l.shut = rng.sample(range(l.hours).slice(1), [0, 0, 2, 3][step]).sort((a, b) => a - b);
          const top = bestRides(l, []); if (!top) continue; l.par = top.count;
          if (l.par < [2, 3, 3, 4][step] || l.par > [3, 3, 4, 4][step] || top.ties > [9, 5, 3, 2][step] || plain(l) === 3) continue;
          if (step > 1 && !l.rows.some((r) => r.at.some((t) => l.shut.includes(t)))) continue;
        }
        if (f === 3) {
          const n = [3, 4, 5, 5][step]; l.bells = [1, 2, 2, 3][step];
          l.rows = range(n).map(() => ({ every: rng.pick([1, 2, 4]), out: rng.sample(range(8), rng.int(1, 6)).sort((a, b) => a - b), who: rng.int(0, 90) }));
          const top = bestBells(l); l.par = top.cost;
          if (top.ties > 1 || top.count !== (step === 3 ? 2 : l.bells) || (step && plain(l) === 3)) continue;
          if (new Set(l.rows.map((r) => r.every)).size < (step ? 3 : 2)) continue;
          const busiest = range(n).sort((a, b) => trips(l.rows[b], false) - trips(l.rows[a], false) || a - b).slice(0, l.bells);
          if (step > 1 && dayTrips(l, range(n).map((i) => busiest.includes(i))) === l.par) continue;
        }
        if (f === 4) {
          const n = [5, 6, 7, 8][step]; l.titles = [3, 4, 6, 7][step];
          l.people = range(n).map(() => ({ who: rng.int(0, 90), wants: rng.sample(range(l.titles), rng.int(1, step ? 3 : 2)).sort((a, b) => a - b) }));
          if (l.people.reduce((a, p) => a | listOf(p), 0) !== (1 << l.titles) - 1) continue;
          let shelf = 0, used = 0; while (shelf !== (1 << l.titles) - 1) { shelf |= listOf(l.people[mostHelp(l, shelf)]); used++; }
          if (step > 1 && used !== 4) continue; // the longest list first must not be enough
          const top = bestRun(l, 0); l.par = top.count;
          if (l.par !== [2, 2, 3, 3][step] || plain(l) === 3 || (step && top.ties > 2)) continue;
        }
        return l;
      }
    },
    init: (l) => [{ put: [] }, { rack: (l.writers ?? []).map(() => false), sent: false }, { rides: [] }, { bell: (l.rows ?? []).map(() => false), open: false }, { ran: [], shelf: 0 }][l.facet],

    // An action is a corner, a writer, an hour, a row or a person. 'go' sets the day running.
    act(l, s, a) {
      const f = l.facet;
      if (f === 0) return l.free.includes(a) && !s.put.includes(a) && s.put.length < l.k ? { put: [...s.put, a] } : s;
      if (f === 1) return s.sent ? s : a === 'go' ? { ...s, sent: true } : s.rack[a] === undefined ? s : { ...s, rack: s.rack.map((x, i) => (i === a ? !x : x)) };
      if (f === 2) return !(a >= 0 && a < l.hours) || l.shut.includes(a) || s.rides.includes(a) || this.done(l, s) ? s : { rides: [...s.rides, a] };
      if (f === 3) return s.open ? s : a === 'go' ? { ...s, open: true } : s.bell[a] === undefined || (!s.bell[a] && s.bell.filter((x) => x).length === l.bells) ? s : { ...s, bell: s.bell.map((x, i) => (i === a ? !x : x)) };
      return l.people[a] && listOf(l.people[a]) & ~s.shelf ? { ran: [...s.ran, a], shelf: s.shelf | listOf(l.people[a]) } : s;
    },
    done: (l, s) => [() => s.put.length === l.k, () => s.sent, () => l.rows.every((r) => r.at.every((t) => served(r, t, s.rides))), () => s.open, () => s.shelf === (1 << l.titles) - 1][l.facet](),
    status(l, s) {
      const f = l.facet, over = this.done(l, s), end = (tips, text) => ({ over, won: over, tips, text });
      if (f === 0) return end(coins(placeRest(l, s.put).cost, l.par), `${walked(l, s.put)} blocks of walking, best is ${l.par}`);
      if (f === 1) { const cost = drops(l, s.rack) + walks(l, s.rack); return end(over ? coins(cost, l.par) : 3, over ? `${cost} trips, best is ${l.par}` : 'Tap a writer to change bike or rack'); }
      if (f === 3) { const cost = dayTrips(l, s.bell); return end(over ? coins(cost, l.par) : 3, over ? `${cost} trips, best is ${l.par}` : `${many(l.bells - s.bell.filter((x) => x).length, 'bell')} left to hang`); }
      const used = f === 2 ? s.rides.length : s.ran.length, extra = (f === 2 ? bestRides(l, s.rides).count : used + bestRun(l, s.shelf).count) - l.par;
      return end(Math.max(1, 3 - extra), `${many(used, f === 2 ? 'ride' : 'runner')}, best is ${l.par}`);
    },
    solve(l, s = this.init(l)) {
      if (this.status(l, s).tips < 3) return null;
      if (this.done(l, s)) return [];
      const f = l.facet, flips = (now, want) => range(now.length).filter((i) => now[i] !== want[i]);
      if (f === 0) return placeRest(l, s.put).add;
      if (f === 1) return [...flips(s.rack, bestRack(l).rack), 'go'];
      if (f === 2) return bestRides(l, s.rides).add;
      if (f === 3) { const want = bestBells(l).bell, list = flips(s.bell, want); return [...list.filter((i) => s.bell[i]), ...list.filter((i) => !s.bell[i]), 'go']; }
      return bestRun(l, s.shelf).add;
    },
    // The obvious ways: the best spot right now, a bike for everyone, a ride by the clock, bells on the busiest, everybody runs.
    naive(l) {
      const f = l.facet, moves = []; let s = this.init(l);
      const go = (a) => { if (this.done(l, s)) return; const t = this.act(l, s, a); if (t !== s) { moves.push(a); s = t; } };
      if (f === 0) while (!this.done(l, s)) go(l.free.filter((p) => !s.put.includes(p)).reduce((b, p) => (walked(l, [...s.put, p]) < walked(l, [...s.put, b]) ? p : b)));
      if (f === 1) { if (l.step > 1) l.writers.forEach((w, i) => { if (sum(w.fans.map((j) => l.looks[j])) < w.papers * w.fans.length) go(i); }); go('go'); }
      if (f === 2) {
        const open = range(l.hours).filter((h) => !l.shut.includes(h)), life = Math.min(...l.rows.map((r) => r.life));
        for (let x = open[0]; x !== undefined;) { go(x); const last = x; x = open.filter((h) => h > last && h <= last + life).pop() ?? open.find((h) => h > last); }
        l.rows.forEach((r) => r.at.forEach((t) => { if (!served(r, t, s.rides)) go(open.filter((x) => x <= t && t < x + r.life).pop()); }));
      }
      if (f === 3) { range(l.rows.length).sort((a, b) => l.rows[b].out.length - l.rows[a].out.length || a - b).slice(0, l.bells).forEach(go); go('go'); }
      if (f === 4) l.people.forEach((_, i) => go(i));
      return moves;
    },
    view(K, stage, l, act) { return [town, feed, rounds, bells, rush][l.facet](K, stage, l, act); },
  };

  // ---- drawings ------------------------------------------------------------------------------
  const kit = (K) => {
    const at = (x, y, s, ...kids) => K.el('g', { transform: `translate(${x} ${y}) scale(${s / 48})`, 'aria-hidden': 'true' }, ...kids), oval = (cy, rx, ry, fill) => K.el('ellipse', { cx: 0, cy, rx, ry, fill });
    return {
      sheet: (x, y, w, pic) => at(x, y, w * 1.5, K.rect(-16, -18, 32, 40, 'paper-d', 3), K.rect(-16, -20, 32, 40, 'paper', 3, { stroke: 'soft', 'stroke-width': 1.6 }),
        ...(pic ? [K.art(pic, 0, 0, 27)] : [K.rect(-11, -15, 22, 7, 'lilac-d', 1.5), K.rect(-11, -4, 10, 10, 'peach-d', 1.5), K.rect(2, -4, 9, 3, 'paper-d', 1), K.rect(2, 2, 9, 3, 'paper-d', 1), K.rect(-11, 10, 22, 3, 'paper-d', 1)])),
      foot: (x, y, s, fill) => at(x, y, s, oval(-7, 11, 15, fill), oval(16, 8, 7, fill)),
      press: (x, y, s) => at(x, y, s, K.rect(-14, -23, 28, 20, 'paper', 2, { stroke: 'line', 'stroke-width': 1 }), K.rect(-9, -19, 18, 4, 'lilac-d', 1), K.rect(-22, -8, 44, 25, 'lilac', 5), K.path('M10-8H17a5 5 0 0 1 5 5V12a5 5 0 0 1-5 5H10Z', 'lilac-d'),
        K.rect(-17, -2, 23, 5, 'on', 2.5), K.circle(16, 0, 2.6, 'butter'), K.rect(-14, 1, 17, 17, 'paper', 1.5), K.rect(-11, 5, 11, 3, 'peach-d', 1), K.rect(-11, 11, 11, 2, 'paper-d', 1), K.rect(-19, 17, 8, 5, 'soft', 1), K.rect(11, 17, 8, 5, 'soft', 1)),
      bike: (x, y, s) => at(x, y, s, K.circle(-13, 9, 9, 'none', { stroke: 'soft', 'stroke-width': 3 }), K.circle(13, 9, 9, 'none', { stroke: 'soft', 'stroke-width': 3 }),
        K.path('M-13 9-5-4H9L13 9M-5-4 1 9H-13M1 9 9-4 8-10', 'none', { stroke: 'rose-d', 'stroke-width': 3, 'stroke-linejoin': 'round' }), K.rect(-10, -8, 10, 4, 'soft', 2), K.rect(6, -21, 16, 12, 'butter', 2), K.rect(9, -25, 10, 8, 'paper', 1)),
      rack: (x, y, s) => at(x, y, s, K.line(-14, 12, -14, 21, 'soft', 4), K.line(14, 12, 14, 21, 'soft', 4), K.rect(-20, -19, 40, 35, 'peach-d', 4), K.rect(-16, -15, 32, 12, 'paper', 1.5), K.rect(-16, 0, 32, 12, 'paper', 1.5),
        K.rect(-12, -11, 13, 4, 'lilac-d', 1), K.rect(-12, 4, 13, 4, 'rose-d', 1), K.rect(4, -11, 9, 4, 'sky-d', 1), K.rect(4, 4, 9, 4, 'sage-d', 1)),
    };
  };

  // Idea 0: a map of corners. Paths run from each home to the nearest paper.
  function town(K, stage, l, act) {
    const D = kit(K), X = (p) => 40 + (p % 5) * 70, Y = (p) => 44 + Math.floor(p / 5) * 76;
    const land = K.g(), paths = K.g(), spots = K.g(), tray = K.g(180, 414), top = K.g(); stage.append(land, paths, spots, tray, top);
    range(16).forEach((i) => { const x = 40 + (i % 4) * 70 + 35, y = 44 + Math.floor(i / 4) * 76 + 38; land.append(K.rect(x - 22, y - 25, 44, 50, 'well', 10)); if ((i * 7 + l.press) % 3 === 0) land.append(K.art('bush', x, y, 26)); });
    const corners = l.free.map((p) => { const c = K.g(X(p), Y(p)); spots.append(c); return K.tap(c, () => act(p), `Street corner ${p + 1}`); });
    l.homes.forEach((h) => range(h.n).forEach((i) => spots.append(K.person(h.who + i * 5, X(h.at) + (i - (h.n - 1) / 2) * 15, Y(h.at) - 2, 38))));
    spots.append(D.press(X(l.press), Y(l.press), 60));
    const kiosk = (i, s) => [K.circle(0, 2, s * 0.54, HUE[i % 3]), K.art('shop', 0, 0, s)];
    const paint = (s) => {
      K.clear(paths); K.clear(tray);
      l.homes.forEach((h, i) => {
        const from = source(l, s.put, h.at), o = (i - (l.homes.length - 1) / 2) * 2.6, hue = from === l.press ? 'lilac' : HUE[s.put.indexOf(from)];
        paths.append(K.path(`M${X(h.at) + o} ${Y(h.at) + o}H${X(from) + o}V${Y(from) + o}`, 'none', { stroke: `${hue}-d`, 'stroke-width': 1 + h.n * 2, 'stroke-linejoin': 'round', 'stroke-dasharray': '7 4' }));
      });
      l.free.forEach((p, j) => {
        const i = s.put.indexOf(p), c = corners[j]; K.clear(c); c.append(K.rect(-30, -32, 60, 64, 'transparent', 4));
        if (i >= 0) c.append(...kiosk(i, 48)); else if (s.put.length < l.k) c.append(K.circle(0, 0, 16, 'stage', { stroke: 'line', 'stroke-width': 2.4, 'stroke-dasharray': '5 5' }), K.path('M-6 0H6M0-6V6', 'none', { stroke: 'soft', 'stroke-width': 2.6, 'stroke-linecap': 'round' }));
      });
      tray.append(K.rect(-l.k * 38 - 8, -34, l.k * 76 + 16, 70, 'well', 20));
      range(l.k).forEach((i) => { const c = K.g((i - (l.k - 1) / 2) * 76, 0); tray.append(c); if (i < s.put.length) c.append(K.circle(0, 0, 24, 'none', { stroke: 'line', 'stroke-width': 2.4, 'stroke-dasharray': '5 6' })); else c.append(...kiosk(i, 48)); });
    };
    return {
      async draw(s, prev, p) {
        if (!prev) return paint(s);
        const b = K.g(X(l.press), Y(l.press), D.bike(0, 0, 44)); top.append(b); K.sfx('whoosh');
        await b.move(X(p), Y(p), 360); b.remove(); K.sfx('place'); paint(s);
        await corners[l.free.indexOf(p)].pop(220); if (s.put.length === l.k) await K.wait(500);
        return undefined;
      },
      where: (s, p) => [{ tap: [X(p), Y(p)] }],
    };
  }

  // Idea 1: writers down the side, readers along the bottom. Each paper in a box is one drop.
  function feed(K, stage, l, act) {
    const D = kit(K), n = l.writers.length, m = l.looks.length, rh = Math.min(122, 286 / n), first = 10 + (286 - rh * n) / 2, left = 124, cw = (346 - left) / m, X = (j) => left + cw * (j + 0.5), Y = (i) => first + rh * (i + 0.5) - 2;
    const wall = K.g(), foot = K.g(), top = K.g(); stage.append(wall, foot, top);
    const rows = l.writers.map((w, i) => { const g = K.g(180, Y(i)); wall.append(g); return K.tap(g, () => act(i), `Writer ${i + 1}, ${many(w.papers, 'paper')}, ${many(w.fans.length, 'reader')}`); });
    const go = K.btn({ x: 180, y: 424, w: 168, label: 'Send them', on: () => act('go') }); stage.append(go);
    const pw = Math.min(26, cw / 2 - 5, (rh - 20) / 2.6), hh = rh - 10;
    const paint = (s) => {
      l.writers.forEach((w, i) => {
        const r = rows[i], racked = s.rack[i], hue = racked ? 'peach' : 'sky', size = Math.min(50, rh * 0.58), face = K.el('g', { class: 'face' }); K.clear(r); r.append(face);
        face.append(K.rect(-170, -hh / 2 + 4, 340, hh, `${hue}-d`, 14), K.rect(-170, -hh / 2, 340, hh, hue, 14), K.person(w.who, -144, 0, Math.min(46, rh - 12)));
        face.append(racked ? D.rack(-92, -8, size * 0.86) : D.bike(-92, -8, size), K.text(-92, hh / 2 - 10, racked ? 'rack' : 'bike', { size: 14, fill: 'on' }));
        w.fans.forEach((j) => {
          const x = X(j) - 180;
          if (racked) face.append(K.circle(x, 0, 9, 'none', { stroke: 'peach-d', 'stroke-width': 3, 'stroke-dasharray': '4 4' }));
          else range(w.papers).forEach((p) => { const wide = w.papers > 1 ? 2 : 1, deep = Math.ceil(w.papers / 2); face.append(D.sheet(x + (wide > 1 && !(p === w.papers - 1 && w.papers % 2) ? (p % 2 ? 1 : -1) * (pw / 2 + 2) : 0), (Math.floor(p / 2) - (deep - 1) / 2) * (pw * 1.25 + 3), pw)); });
        });
      });
      K.clear(foot); foot.append(K.text(64, 340, 'walks to the rack', { size: 16, weight: 500, fill: 'soft', w: 92 }));
      l.looks.forEach((r, j) => {
        const on = goes(l, s.rack, j), size = Math.min(18, (cw - 8) / r + 3), g = K.g(X(j), 340); foot.append(g);
        g.append(K.rect(-cw / 2 + 2, -42, cw - 4, 84, on ? 'peach' : 'well', 12), K.person(l.faces[j], 0, -14, Math.min(48, cw)));
        range(r).forEach((i) => { const f = D.foot((i - (r - 1) / 2) * Math.min(13, (cw - 8) / r), 26 + (i % 2) * 3, size, on ? 'on' : 'soft'); if (!on) f.setAttribute('opacity', 0.35); g.append(f); });
      });
      go.style.opacity = s.sent ? 0.35 : 1;
    };
    return {
      async draw(s, prev, a) {
        paint(s); if (!prev) return undefined;
        if (a !== 'go') { K.sfx('place'); return rows[a].pop(180); }
        for (let i = 0; i < n; i++) {
          if (s.rack[i]) continue;
          const b = K.g(100, Y(i), D.bike(0, 0, 40)); top.append(b); K.sfx('tap'); K.float(top, 320, Y(i), `+${l.writers[i].papers * l.writers[i].fans.length}`, 'on');
          await b.move(330, Y(i), 300); b.remove();
        }
        K.sfx('whoosh'); l.looks.forEach((r, j) => { if (goes(l, s.rack, j)) K.float(top, X(j), 306, `+${r}`, 'ink'); });
        return K.wait(700);
      },
      where: (s, a) => [{ tap: a === 'go' ? [180, 424] : [90, Y(a)] }],
    };
  }

  // Idea 2: hours run across. A ride fills a strip in every row, and the strip pales as the paper ages.
  function rounds(K, stage, l, act) {
    const D = kit(K), n = l.rows.length, w = 324 / l.hours, X = (h) => 18 + w * (h + 0.5), rh = Math.min(236, 312 / n), first = 134 + (312 - rh * n) / 2, Y = (i) => first + rh * i;
    const back = K.g(), lanes = K.g(), top = K.g(); stage.append(back);
    back.append(K.line(20, 56, 340, 56, 'line', 5), D.press(180, 32, 58), K.art('bush', 60, 38, 38), K.art('house', 112, 36, 42), K.art('house', 256, 36, 42), K.art('bush', 306, 38, 38));
    const cols = range(l.hours).map((h) => { const c = K.g(X(h), 0); stage.append(c); return K.tap(c, () => act(h), `Ride at ${h + 8} o'clock`); }); stage.append(lanes, top); lanes.style.pointerEvents = 'none'; top.style.pointerEvents = 'none';
    cols.forEach((c, h) => {
      const shut = l.shut.includes(h);
      c.append(K.rect(-w / 2 + 1.5, 64, w - 3, 386, 'well', 10), K.text(0, 80, h + 8, { size: 16, weight: 700, fill: shut ? 'soft' : 'ink' }));
      if (shut) c.append(K.art('lock', 0, 110, 30)); else c.append(K.circle(0, 110, 13, 'stage', { stroke: 'line', 'stroke-width': 2.2, 'stroke-dasharray': '4 4' }));
    });
    const paint = (s, upto = 99) => {
      K.clear(lanes);
      s.rides.forEach((x) => lanes.append(K.circle(X(x), 110, w / 2 - 2, 'butter'), D.bike(X(x), 110, w * 0.8)));
      l.rows.forEach((r, i) => {
        const y0 = Y(i) + 32, h = rh - 40, fresh = range(l.hours).map((t) => { const past = s.rides.filter((x) => x <= t && t < x + r.life && t - x < upto); return past.length ? t - Math.max(...past) : null; });
        lanes.append(K.rect(180 - 92, Y(i) + 2, 184, 26, 'paper', 13, { stroke: 'line', 'stroke-width': 1.5 }), D.sheet(108, Y(i) + 15, 13, PICS[r.pic]), K.text(190, Y(i) + 15, `fresh for ${r.life} hours`, { size: 15, fill: 'on' }), K.rect(16, y0, 328, h, 'paper', 12, { stroke: 'line', 'stroke-width': 1.5 }));
        fresh.forEach((age, t) => { if (age !== null) lanes.append(K.rect(X(t) - w / 2 + 1, y0 + 3, w - 2, h - 6, 'sage', 8, { opacity: 1 - (age / r.life) * 0.62 })); });
        r.at.forEach((t, k) => {
          const ok = fresh[t] !== null, y = y0 + h / 2; if (!ok) lanes.append(K.rect(X(t) - w / 2 + 2, y0 + 4, w - 4, h - 8, 'rose', 8));
          lanes.append(K.person(r.who[k], X(t), y - 8, Math.min(46, w - 2)), ok ? D.sheet(X(t), y + 17, 15) : K.path(`M${X(t) - 4} ${y + 13}l8 8m0-8l-8 8`, 'none', { stroke: 'on', 'stroke-width': 2.6, 'stroke-linecap': 'round' }));
        });
      });
    };
    return {
      async draw(s, prev, h) {
        if (!prev) return paint(s);
        const b = K.g(180, 40, D.bike(0, 0, w * 0.9)); top.append(b); K.sfx('whoosh'); await b.move(X(h), 110, 260); b.remove(); K.sfx('place'); paint(s);
        if (job.done(l, s)) { K.sfx('good'); await K.wait(500); }
        return undefined;
      },
      where: (s, h) => [{ tap: [X(h), 110] }],
    };
  }

  // Idea 3: one row per press, eight hours across. A disc is a walk: green brings papers, rose comes back empty.
  function bells(K, stage, l, act) {
    const D = kit(K), n = l.rows.length, rh = Math.min(106, 326 / n), first = 62 + (326 - rh * n) / 2, Y = (i) => first + rh * (i + 0.5), left = 83, w = (344 - left) / 8, X = (h) => left + w * (h + 0.5);
    const tray = K.g(180, 32), wall = K.g(), top = K.g(); stage.append(tray, wall, top); top.style.pointerEvents = 'none';
    const rows = l.rows.map((r, i) => { const g = K.g(180, Y(i)); wall.append(g); return K.tap(g, () => act(i), `Press ${i + 1}, ${many(r.out.length, 'paper')} today`); });
    const go = K.btn({ x: 180, y: 422, w: 168, label: 'Start the day', on: () => act('go') }); stage.append(go);
    const paint = (s) => {
      const hung = s.bell.filter((x) => x).length; K.clear(tray); tray.append(K.rect(-l.bells * 28 - 6, -24, l.bells * 56 + 12, 50, 'well', 20));
      range(l.bells).forEach((i) => { const b = K.g((i - (l.bells - 1) / 2) * 56, 1); tray.append(b); if (i < l.bells - hung) b.append(K.art('bell', 0, 0, 42)); else b.append(K.circle(0, 0, 17, 'none', { stroke: 'line', 'stroke-width': 2.4, 'stroke-dasharray': '4 5' })); });
      l.rows.forEach((r, i) => {
        const g = rows[i], hh = rh - 9, face = K.el('g', { class: 'face' }), bell = s.bell[i], disc = Math.min(15, hh * 0.22), up = -hh * 0.23, low = hh * 0.25; K.clear(g); g.append(face);
        face.append(K.rect(-170, -hh / 2 + 4, 340, hh, 'paper-d', 13), K.rect(-170, -hh / 2, 340, hh, 'paper', 13), K.person(r.who, -149, 2, 38));
        if (bell) face.append(K.circle(-116, 0, 16, 'lilac'), K.art('bell', -116, 0, 26)); else face.append(K.circle(-116, 0, 13, 'none', { stroke: 'soft', 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
        range(8).forEach((h) => {
          const x = X(h) - 180, prints = r.out.includes(h), trip = bell ? prints : (h + 1) % r.every === 0, full = bell || r.out.some((o) => o <= h && o > h - r.every);
          face.append(prints ? D.sheet(x, up, Math.min(22, hh * 0.32)) : K.circle(x, up, 2.4, 'line'));
          if (trip) face.append(K.circle(x, low, disc, full ? 'sage' : 'rose'), full ? D.sheet(x + disc * 0.36, low, disc * 0.72) : K.path(`M${x + disc * 0.1} ${low - 3.5}l7 7m0-7l-7 7`, 'none', { stroke: 'on', 'stroke-width': 2, 'stroke-linecap': 'round' }), D.foot(x - disc * 0.42, low, disc * 0.95, 'on'));
        });
      });
      go.style.opacity = s.open ? 0.35 : 1;
    };
    return {
      async draw(s, prev, a) {
        paint(s); if (!prev) return undefined;
        if (a !== 'go') { K.sfx(s.bell[a] ? 'coin' : 'soft'); return rows[a].pop(180); }
        const sweep = K.g(X(0), 0, K.line(0, first, 0, first + rh * n - 6, 'butter-d', 5)); top.append(sweep); K.sfx('whoosh'); await sweep.move(X(7), 0, 900); sweep.remove();
        l.rows.forEach((r, i) => K.float(top, 330, Y(i), `${trips(r, s.bell[i])}`, 'on')); return K.wait(600);
      },
      where: (s, a) => [{ tap: a === 'go' ? [180, 422] : [66, Y(a)] }],
    };
  }

  // Idea 4: an empty shelf and a crowd with lists. A runner fills the shelf for everyone.
  function rush(K, stage, l, act) {
    const D = kit(K), n = l.people.length, cols = n <= 6 ? 3 : 4, cw = 344 / cols, X = (i) => { const r = Math.floor(i / cols), wide = Math.min(cols, n - r * cols); return 180 + ((i % cols) - (wide - 1) / 2) * cw; }, Y = (i) => 218 + Math.floor(i / cols) * 154;
    const T = l.titles, sw = Math.min(56, 320 / T), SX = (t) => 180 + (t - (T - 1) / 2) * sw, shelf = K.g(), room = K.g(), top = K.g(); stage.append(shelf, room, top);
    const big = cols === 3, cards = l.people.map((p, i) => { const g = K.g(X(i), Y(i)); room.append(g); return K.tap(g, () => act(i), `Reader ${i + 1} wants ${p.wants.map((t) => PICS[t]).join(', ')}`); });
    const paint = (s) => {
      K.clear(shelf); shelf.append(D.press(180, 40, 70), K.rect(180 - (T * sw) / 2 - 4, 126, T * sw + 8, 7, 'peach-d', 3));
      range(T).forEach((t) => { const has = s.shelf & (1 << t); shelf.append(has ? D.sheet(SX(t), 105, 30, PICS[t]) : K.rect(SX(t) - 14, 88, 28, 35, 'none', 4, { stroke: 'line', 'stroke-width': 2.2, 'stroke-dasharray': '4 5' })); });
      l.people.forEach((p, i) => {
        const g = cards[i], happy = !(listOf(p) & ~s.shelf), w = cw - 8, face = K.el('g', { class: 'face' }), pw = big ? 28 : 25, deep = !big && p.wants.length > 2; K.clear(g); g.append(face); g.style.opacity = happy ? 0.55 : 1;
        face.append(K.rect(-w / 2, -68, w, 142, happy ? 'sage-d' : 'paper-d', 16), K.rect(-w / 2, -72, w, 142, happy ? 'sage' : 'paper', 16), K.person(p.who, 0, -32, big ? 66 : 56));
        p.wants.forEach((t, k) => { const x = deep ? [-15, 15, 0][k] : (k - (p.wants.length - 1) / 2) * (pw + 5), y = deep ? [13, 13, 48][k] : 31, has = s.shelf & (1 << t); face.append(D.sheet(x, y, pw, PICS[t])); if (has) face.append(K.circle(x + pw * 0.3, y + 11, 8, 'sage-d'), K.path(`M${x + pw * 0.3 - 3.6} ${y + 11}l2.700 3 4.600-5.600`, 'none', { stroke: 'on', 'stroke-width': 2.2, 'stroke-linecap': 'round' })); });
      });
    };
    return {
      async draw(s, prev, i) {
        if (!prev) return paint(s);
        const r = K.g(X(i), Y(i) - 32, K.person(l.people[i].who, 0, 0, 52)); top.append(r); cards[i].style.opacity = 0.3; K.sfx('whoosh');
        await r.move(180, 60, 280); K.sfx('place'); paint(s); cards[i].style.opacity = 0.3; await r.move(X(i), Y(i) - 32, 260); r.remove(); paint(s);
        if (job.done(l, s)) { K.sfx('good'); await K.wait(450); }
        return undefined;
      },
      where: (s, i) => [{ tap: [X(i), Y(i)] }],
    };
  }

  ODD.job(job);
}
})();
(() => {
// Radio Tuner: hops, wires and dials, turned until it sounds right. The ground under you says which way, never how far.
{
  const { ODD } = globalThis;
  const range = (n) => Array.from({ length: n }, (_, i) => i), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const VOTES = [1, 3, 5, 7, 9], SHAPES = [[1, 0.5], [1, 0.72], [1, 1], [0.72, 1], [0.5, 1]], HUE = ['rose', 'sky', 'sage', 'peach'];

  // Ideas 0 and 1. `tilt` is the slope at each place on the band. The height is what those slopes add up to.
  const heights = (tilt) => { const h = [0]; for (let x = 1; x < tilt.length; x++) h.push(h[x - 1] + (tilt[x - 1] + tilt[x]) / 2); return h; };
  const land = (tilt, x, by) => clamp(x + by, 0, tilt.length - 1);
  const valley = (rng, n, home) => {
    const side = (len) => { let t = 1; return range(len).map((i) => (t = clamp(t + rng.int(-1, 1), 1, Math.min(4, i + 1)))); };
    return [...side(home).reverse().map((t) => -t), 0, ...side(n - home)];
  };
  const dips = (rng, count) => {
    const out = [], len = () => (count === 2 ? rng.int(4, 7) : count === 3 ? rng.int(3, 5) : rng.int(2, 4));
    range(count).forEach((i) => {
      const a = len(), b = len(), m = rng.int(1, 3), k = rng.int(1, 3);
      for (let d = a; d > 0; d--) out.push(-(i ? Math.min(d, a + 1 - d, m) : Math.min(d, m))); out.push(0);
      for (let d = 1; d <= b; d++) out.push(i < count - 1 ? Math.min(d, b + 1 - d, k) : Math.min(d, k));
    });
    return out;
  };
  const rest = (tilt, x) => { let n = 0; while (tilt[x]) { x -= tilt[x]; n++; } return { x, n }; }; // plain downhill

  // Idea 2. The wire runs straight between the pins that still hold it. One level of height is 10 mm.
  const wireAt = (l, pins, x) => { let a = 0, b = l.dots.length - 1; pins.forEach((on, i) => { if (on && i <= x) a = i; }); for (let i = b; i >= x; i--) if (pins[i]) b = i; return a === b ? l.dots[a] : l.dots[a] + ((l.dots[b] - l.dots[a]) * (x - a)) / (b - a); };
  const off = (l, pins) => Math.round(10 * l.rings.reduce((t, y, i) => t + Math.abs(y - wireAt(l, pins, i + 0.5)), 0));
  const bestWire = (l, pins) => {
    const loose = range(l.dots.length).filter((i) => pins[i] && i > 0 && i < l.dots.length - 1); let top = { cost: Infinity };
    for (let m = 0; m < 1 << loose.length; m++) {
      const pull = loose.filter((_, k) => m & (1 << k)), cost = off(l, pins.map((on, i) => on && !pull.includes(i)));
      if (cost < top.cost) top = { cost, pull, ties: 1 }; else if (cost === top.cost) top.ties++;
    }
    return top;
  };

  // Idea 3. Old listeners sit on a map. A newcomer gets what most of the nearest few like.
  const place = (p, s) => [p[0] * SHAPES[s][0], p[1] * SHAPES[s][1]];
  const nearest = (l, who, k, s) => { const me = place(who.p, s), d = l.folk.map((o) => dist(place(o.p, s), me)); return range(l.folk.length).sort((a, b) => d[a] - d[b] || a - b).slice(0, VOTES[k]); };
  const vote = (l, who, k, s) => (nearest(l, who, k, s).filter((i) => l.folk[i].likes).length * 2 > VOTES[k] ? 1 : 0);

  // Idea 4. Everyone belongs to the nearest flag. A flag moves to the middle of its own crowd.
  const owned = new WeakMap(); // asked for many times about the same flags
  const owners = (l, flags) => { if (!owned.has(flags)) owned.set(flags, share(l, flags)); return owned.get(flags); };
  const share = (l, flags) => l.folk.map((p) => {
    let b = -1, near = Infinity;
    for (let i = 0; i < flags.length; i++) { const f = flags[i]; if (!f) continue; const d = (p[0] - f[0]) ** 2 + (p[1] - f[1]) ** 2; if (d < near - 1e-7) { near = d; b = i; } }
    return b;
  });
  const middle = (l, own, i) => { let n = 0, x = 0, y = 0; for (let j = 0; j < own.length; j++) if (own[j] === i) { n++; x += l.folk[j][0]; y += l.folk[j][1]; } return n ? [x / n, y / n] : null; };
  const spread = (l, flags) => { const own = owners(l, flags); return l.folk.reduce((a, p, j) => a + dist(p, flags[own[j]]) ** 2, 0); };
  const calm = (l, flags) => { if (flags.some((f) => !f)) return false; const own = owners(l, flags); return flags.every((f, i) => { const m = middle(l, own, i); return !m || dist(m, f) < 1e-6; }); };
  const settleAll = (l, start) => { let flags = start; while (!calm(l, flags)) { const own = owners(l, flags); flags = flags.map((f, i) => middle(l, own, i) ?? f); } return flags; };

  const keyOf = (l, s) => [() => s.at.join(), () => `${s.x},${s.v}`, null, () => `${s.k},${s.s}`, () => s.flags.map((f) => (f ? f.map((v) => Math.round(v * 100)).join() : '-')).join(' ')][l.facet]();
  const options = (l, s) => [() => [1, 2, 3], () => ['roll', 'brake', ...l.flags.keys()], null, () => (l.two ? ['more', 'less', 'wide', 'tall'] : ['more', 'less']),
    () => (s.flags.includes(null) ? l.folk.map((_, j) => `p${j}`) : [...s.flags.keys()])][l.facet]();
  const reached = (l, s) => [() => s.at.every((x, j) => l.tilts[j][x] === 0), () => s.x === l.deep, null, () => l.newcomers.every((w) => vote(l, w, s.k, s.s) === w.likes), () => calm(l, s.flags) && spread(l, s.flags) <= l.best + 0.01][l.facet]();
  // Fewest moves to the end from every board that can come up, worked out once for each level.
  const maps = new WeakMap();
  const far = (l) => {
    if (maps.has(l)) return maps.get(l);
    const start = job.init(l), all = new Map([[keyOf(l, start), { s: start, from: [] }]]), left = new Map();
    for (const [key, { s }] of all) for (const a of options(l, s)) { const t = job.act(l, s, a); if (t === s) continue; const k = keyOf(l, t); if (!all.has(k)) all.set(k, { s: t, from: [] }); all.get(k).from.push(key); }
    let layer = [...all].filter(([, v]) => reached(l, v.s)).map(([k]) => k); layer.forEach((k) => left.set(k, 0));
    for (let d = 1; layer.length; d++) { const next = []; for (const k of layer) for (const p of all.get(k).from) if (!left.has(p)) { left.set(p, d); next.push(p); } layer = next; }
    maps.set(l, left); return left;
  };
  const toGo = (l, s) => far(l).get(keyOf(l, s)) ?? Infinity;

  const job = {
    id: 'tuner',
    facets: [
      { nudge: 'Steep ground makes a long hop. Where would you like to land?', aha: (l, s) => `${many(s.used, 'hop')}. Each one was the tilt under the ball, times the number you picked.`,
        term: 'Gradient descent', idea: 'To find a low point without seeing the whole shape, feel the slope where you stand and step downhill. The step is the slope times a rate you choose. Too small crawls, too big jumps across.',
        formula: 'x ← x − rate × slope', use: 'Training neural networks: every weight moves against its slope. One rate rarely suits all weights, so optimisers such as Adam scale the step for each one.',
        breaks: 'Loss that bounces or turns into NaN often means the rate is too big. Loss that barely moves can mean too small. Plot loss per step, then change the rate tenfold.' },
      { nudge: 'Speed from the last hop can carry you over a bump.', aha: 'Plain downhill stops in the first dip. Speed or a fresh start gets you out.',
        term: 'Local minima and momentum', idea: 'Walking downhill stops at the nearest dip, which may not be the lowest. Keeping part of the last step carries you across shallow dips. Starting again elsewhere is the other way out.',
        formula: 'v ← keep × v − rate × slope; x ← x + v', use: 'Momentum is an option in SGD and built into Adam. scikit-learn can run k-means from several starts and keep the best.',
        breaks: 'Results change from run to run with a new random seed. Run several starts and compare the final loss. If they differ a lot, you are landing in different dips.' },
      { nudge: 'The wire need not touch every pin. Which ones pull it off course?', aha: (l, s) => { const all = off(l, l.dots.map(() => true)), now = off(l, s.pins), gone = s.pins.filter((x) => !x).length; return now < all ? `Touching every pin missed the rings by ${all} mm. Letting go of ${gone} missed by ${now}.` : gone ? `The wire lost the real shape: ${now} mm off the rings, against ${all} with every pin in.` : 'The wire followed the wobbles, so it runs far from the rings.'; },
        term: 'Overfitting', idea: 'A curve free enough to touch every point also copies the noise. Points kept out of the fitting show whether the shape is real. Choose the curve that does best on those.',
        formula: 'pick the model with the lowest held-out error', use: 'Splitting records into training, validation and test sets. Validation picks how flexible the model is, and the test set is opened once at the end.',
        breaks: 'Training error keeps falling while held-out error rises. Compare the two curves first. If both look perfect, check whether the same records leaked into both sets.' },
      { nudge: 'Is one odd neighbour deciding, or are too many voices mixed in?', aha: (l, s) => `${many(VOTES[s.k], 'neighbour')} voted, and all came out right. One can mislead, and many can drown a small group.`,
        term: 'k nearest neighbours', idea: 'To label something new, find the k most similar known examples and let them vote. A small k follows every odd one out, a large k drowns small groups. How you measure distance matters as much.',
        formula: 'label = majority of the k nearest', use: 'Recommendations, duplicate detection and vector search, where the nearest embeddings are fetched as likely matches.',
        breaks: 'One column in large units decides every answer. Scale the columns first, then pick k by trying several values on examples kept aside.' },
      { nudge: (l) => (l.hand ? 'Which crowd has to share a flag?' : 'Moving one flag changes who belongs to the others.'), aha: (l, s) => `${many(s.used, 'move')}. Every flag stands in the middle of the people nearest to it.`,
        term: 'k-means clustering', idea: 'Give each point to its nearest centre, move each centre to the average of its points, and repeat until nothing changes. The total spread never rises, but the result depends on the start.',
        formula: 'minimise Σ distance² to own centre', use: 'Grouping customers by behaviour, reducing an image to a few colours, and splitting vectors into cells for faster search.',
        breaks: 'One real group is split while two others share a centre. Restart with spread-out centres (k-means++), keep the run with the lowest total, and check that k is sensible.' },
    ],
    goal: (l) => [l.facet === 0 && l.tilts.length > 1 ? 'Each hop moves both balls. Bring both to their stars in few hops.' : 'Get the ball to the star in as few hops as possible.',
      'Reach the star in few hops. Tap a flag to start again from there.', 'Pull out pins until the wire runs closest to the rings.', `Turn the ${l.two ? 'dials' : 'dial'} until every newcomer gets their music. Use few turns.`,
      l.hand ? `Plant ${many(l.hand, 'flag')}, then settle one in the middle of each crowd.` : 'Tap flags until each is in the middle of its crowd. Use few moves.'][l.facet],

    make(rng, f, step) {
      const plain = (l) => ODD.runLevel(job, l, job.naive(l)).status.tips;
      for (;;) {
        const l = { facet: f, step };
        if (f === 0) {
          l.tilts = range(step > 1 ? 2 : 1).map(() => valley(rng, 24, rng.int(6, 18)));
          l.start = l.tilts.map((t) => { const home = t.indexOf(0); return home > 12 || (home > 9 && rng.chance(0.5)) ? rng.int(0, 2) : rng.int(22, 24); });
          l.par = toGo(l, job.init(l)); if (l.par < [2, 3, 3, 4][step] || l.par > [2, 3, 4, 5][step]) continue;
          if (step && (plain(l) === 3 || [1, 2, 3].some((k) => { let s = job.init(l); for (let i = 0; i < l.par; i++) s = job.act(l, s, k); return reached(l, s); }))) continue;
        }
        if (f === 1) {
          l.tilt = dips(rng, [2, 3, 3, 4][step]); const h = heights(l.tilt), lows = range(h.length).filter((x) => l.tilt[x] === 0).sort((a, b) => h[a] - h[b]), n = h.length;
          if (h[lows[1]] - h[lows[0]] < 1.5) continue;
          l.deep = lows[0]; const good = range(n).filter((x) => x > 0 && x * (304 / (n - 1)) < 284 && rest(l.tilt, x).x === l.deep && rest(l.tilt, x).n >= [2, 2, 4, 1][step]), poor = range(n).filter((x) => x > 0 && x * (304 / (n - 1)) < 284 && rest(l.tilt, x).x !== l.deep && rest(l.tilt, x).n > 0);
          if (!good.length) continue;
          l.start = rng.pick(poor); l.flags = step ? rng.shuffle([rng.pick(step > 2 ? poor : good), rng.pick(poor)]) : [rng.pick(good)];
          if (new Set([l.start, ...l.flags].map((x) => rest(l.tilt, x).x)).size < Math.min(3, step + 1)) continue;
          if (Math.min(...[l.start, ...l.flags].flatMap((a, i, all) => all.slice(i + 1).map((b) => Math.abs(a - b) * (308 / (n - 1))))) < 46) continue;
          l.par = toGo(l, job.init(l)); if (l.par < [3, 4, 4, 5][step] || l.par > [4, 5, 6, 8][step] || (step && plain(l) === 3)) continue;
          if (1 + Math.min(...l.flags.map((x) => { const r = rest(l.tilt, x); return r.x === l.deep ? r.n : 99; })) <= l.par) continue;
          if (step > 1) { let s = job.init(l); for (let i = 0; i < l.par; i++) s = job.act(l, s, 'roll'); if (reached(l, s)) continue; }
        }
        if (f === 2) {
          const n = [5, 6, 7, 8][step], knots = [0, ...rng.sample(range(n - 2).map((i) => i + 1), [1, 1, 2, 2][step]).sort((a, b) => a - b), n - 1], hs = knots.map(() => rng.int(1, 11));
          const trend = (x) => { let i = 0; while (knots[i + 1] < x) i++; return hs[i] + ((hs[i + 1] - hs[i]) * (x - knots[i])) / (knots[i + 1] - knots[i]); };
          l.dots = range(n).map((i) => (knots.includes(i) ? hs[knots.indexOf(i)] : clamp(Math.round(trend(i) + rng.pick([-4, -3, -2, 2, 3, 4])), 0, 12)));
          l.rings = range(n - 1).map((i) => clamp(Math.round((trend(i + 0.5) + (rng() - 0.5) * (step > 1 ? 3 : 1.6)) * 2) / 2, 0, 12));
          const all = l.dots.map(() => true), none = all.map((_, i) => i === 0 || i === n - 1), guess = off(l, all.map((_, i) => knots.includes(i)));
          if (off(l, all) < guess * 1.5 || off(l, none) < guess * 1.2) continue;
          const top = bestWire(l, all); l.par = top.cost;
          if (top.ties > 1 || !top.pull.length || top.pull.length > n - 3 || off(l, all) < l.par * 1.7 || off(l, none) < l.par * 1.35 || l.par < 8) continue;
          if (step > 1) { // pulling whatever helps most right now must not be enough
            let pins = all; for (;;) { const tries = range(n - 2).map((i) => i + 1).filter((i) => pins[i]).map((i) => pins.map((on, j) => on && j !== i)).sort((a, b) => off(l, a) - off(l, b)); if (!tries.length || off(l, tries[0]) >= off(l, pins)) break; pins = tries[0]; }
            if (off(l, pins) === l.par) continue;
          }
        }
        if (f === 3) {
          l.two = step > 1; const spots = [], wide = [1, 2, 3, 3][step], tight = (p, q, d) => SHAPES.every((_, s) => dist(place(p, s), place(q, s)) >= d);
          for (let tries = 0; spots.length < 13 + wide && tries < 900; tries++) { const p = [rng.int(-144, 144), rng.int(-112, 128)], me = spots.length < wide; if (spots.every((q, i) => tight(p, q, me ? 70 : i < wide ? 37 : 25))) spots.push(p); }
          if (spots.length < 13 + wide) continue;
          // Who is near whom depends only on the places, so several casts can be tried on one map.
          const order = spots.slice(0, wide).map((p) => SHAPES.map((_, s) => { const me = place(p, s), d = spots.slice(wide).map((q) => dist(place(q, s), me)); return range(13).sort((a, b) => d[a] - d[b] || a - b); }));
          let ready = false;
          for (let cast = 0; cast < 30 && !ready; cast++) {
          const camps = range(4).map((i) => ({ p: [rng.int(-140, 140), rng.int(-120, 120)], likes: i % 2 })), odd = rng.sample(range(13), 3);
          l.folk = spots.slice(wide).map((p, i) => { const near = camps.reduce((a, b) => (dist(b.p, p) < dist(a.p, p) ? b : a)).likes; return { p, likes: odd.includes(i) ? 1 - near : near }; });
          const goalK = [rng.int(1, 3), rng.int(0, 2), rng.int(0, 3), rng.int(1, 3)][step], goalS = l.two ? rng.int(0, 4) : 2;
          l.newcomers = spots.slice(0, wide).map((p) => ({ p, who: rng.int(0, 90), likes: 0 })); const says = (i, k, s) => (order[i][s].slice(0, VOTES[k]).filter((j) => l.folk[j].likes).length * 2 > VOTES[k] ? 1 : 0); l.newcomers.forEach((w, i) => { w.likes = says(i, goalK, goalS); });
          const wins = range(5).flatMap((k) => (l.two ? range(5) : [2]).map((s) => [k, s])).filter(([k, s]) => l.newcomers.every((w, i) => says(i, k, s) === w.likes)), D = [1, 2, 3, 4][step];
          if (wins.length > [3, 2, 4, 4][step]) continue;
          const starts = range(5).flatMap((k) => (l.two ? range(5) : [2]).map((s) => [k, s])).filter(([k, s]) => Math.min(...wins.map((w) => Math.abs(w[0] - k) + Math.abs(w[1] - s))) === D && (step || (k > 0 && k < 4 && wins.every((w) => (w[0] > k) === (wins[0][0] > k))))); // the first one can be turned both ways, and only one way helps
          if (!starts.length) continue;
          l.start = rng.pick(starts); l.par = D; maps.delete(l); ready = !(step && plain(l) === 3);
          }
          if (!ready) continue;
        }
        if (f === 4) {
          const k = [2, 3, 3, 4][step], low = [430, 430, 366, 366][step], hubs = []; l.hand = [0, 0, 1, 1][step]; l.folk = [];
          for (let t = 0; hubs.length < k && t < 200; t++) { const p = [rng.int(66, 294), rng.int(104, low - 48)]; if (hubs.every((q) => dist(p, q) > (k > 3 ? 112 : 126))) hubs.push(p); }
          const tops = hubs.map((h) => h[1]); if (hubs.length < k || Math.max(...tops) - Math.min(...tops) < (l.hand ? 150 : 200)) continue; // spread over the whole ground
          for (const h of hubs) { const want = l.folk.length + rng.int(3, step ? 4 : 5); for (let t = 0; l.folk.length < want && t < 90; t++) { const p = [h[0] + rng.int(-58, 58), h[1] + rng.int(-54, 54)]; if (p[0] > 27 && p[0] < 333 && p[1] > 58 && p[1] < low && l.folk.every((q) => dist(p, q) > 40)) l.folk.push(p); } }
          l.folk = rng.shuffle(l.folk); l.who = l.folk.map(() => rng.int(0, 90)); l.flags = []; const homes = rng.shuffle(hubs); // planted flags start near a crowd each
          for (let t = 0; l.flags.length < k - l.hand && t < 200; t++) { const h = homes[l.flags.length], turn = rng() * 6.28, far0 = rng.int(44, step > 2 ? 104 : 92), p = l.hand ? [Math.round(h[0] + Math.cos(turn) * far0), Math.round(h[1] + Math.sin(turn) * far0)] : [rng.int(50, 300), rng.int(90, low - 10)]; if (p[0] > 44 && p[0] < 306 && p[1] > 76 && p[1] < low - 6 && l.flags.every((q) => dist(p, q) > 64) && l.folk.every((q) => dist(p, q) > 22)) l.flags.push(p); }
          if (l.flags.length < k - l.hand) continue;
          l.best = spread(l, settleAll(l, hubs));
          if (step > 1) { let s = job.init(l); for (const a of job.naive(l)) s = job.act(l, s, a); if (reached(l, s)) continue; }
          l.par = toGo(l, job.init(l)); if (l.par < [3, 4, 4, 5][step] || l.par > [4, 7, 7, 9][step] || (step && plain(l) === 3)) continue;
          let best = Infinity; const seeds = (now, from) => { if (now.length === k) { best = Math.min(best, spread(l, settleAll(l, now))); return; } for (let i = from; i < l.folk.length; i++) seeds([...now, l.folk[i]], i + 1); };
          seeds([], 0); if (best < l.best - 0.01) continue;
          if (step > 1 && l.folk.filter((_, j) => 1 + toGo(l, job.act(l, job.init(l), `p${j}`)) === l.par).length > 4) continue;
          // No flag may hide behind another on the way to the best end.
          const apart = (t) => t.flags.every((a, i) => !a || t.flags.every((b, j) => j <= i || !b || Math.abs(a[0] - b[0]) > 34 || Math.abs(a[1] - b[1]) > 46));
          let now = job.init(l), clear = apart(now); for (const a of job.solve(l)) { now = job.act(l, now, a); clear = clear && apart(now); }
          if (!clear) continue;
        }
        return l;
      }
    },
    init: (l) => [() => ({ at: l.start, used: 0 }), () => ({ x: l.start, v: 0, used: 0 }), () => ({ pins: l.dots.map(() => true), done: false }), () => ({ k: l.start[0], s: l.start[1], used: 0 }), () => ({ flags: [...l.flags, ...Array(l.hand).fill(null)], used: 0 })][l.facet](),

    // Actions: a number of tilts; 'roll', 'brake' or a flag to start from; a pin or 'done'; a dial turn; a flag to settle or 'p3' to plant by person 3.
    act(l, s, a) {
      const f = l.facet, used = s.used + 1;
      if (f === 2) return s.done ? s : a === 'done' ? { ...s, done: true } : s.pins[a] && a > 0 && a < l.dots.length - 1 ? { ...s, pins: s.pins.map((on, i) => on && i !== a) } : s;
      if (f < 4 && reached(l, s)) return s; // a calm set of flags has no moves left anyway
      if (f === 0) { if (![1, 2, 3].includes(a)) return s; return { at: s.at.map((x, j) => land(l.tilts[j], x, -a * l.tilts[j][x])), used }; }
      if (f === 1) {
        if (typeof a === 'number') return l.flags[a] === undefined || (s.x === l.flags[a] && !s.v) ? s : { x: l.flags[a], v: 0, used };
        const by = (a === 'roll' ? s.v : 0) - l.tilt[s.x], x = land(l.tilt, s.x, by), v = x === s.x + by ? by : 0; // the end stop kills all speed
        return x === s.x && v === s.v ? s : { x, v, used };
      }
      if (f === 3) { const k = s.k + (a === 'more') - (a === 'less'), t = s.s + (a === 'tall') - (a === 'wide'); return k < 0 || k > 4 || t < 0 || t > 4 || (k === s.k && t === s.s) || (!l.two && t !== s.s) ? s : { k, s: t, used }; }
      if (typeof a === 'string') { const i = s.flags.indexOf(null), p = l.folk[Number(a.slice(1))]; return i < 0 || !p || s.flags.some((q) => q && dist(p, q) < 1) ? s : { flags: s.flags.map((q, j) => (j === i ? p : q)), used }; }
      if (s.flags.includes(null) || !s.flags[a]) return s;
      const m = middle(l, owners(l, s.flags), a); return !m || dist(m, s.flags[a]) < 1e-6 ? s : { flags: s.flags.map((q, j) => (j === a ? m : q)), used };
    },
    status(l, s) {
      const f = l.facet;
      if (f === 2) { const got = s.done ? off(l, s.pins) : bestWire(l, s.pins).cost; return { over: s.done, won: s.done, tips: got <= l.par ? 3 : got <= l.par * 1.3 ? 2 : 1, text: s.done ? `${got} mm off the rings, best is ${l.par}` : `${many(s.pins.filter((x) => x).length, 'pin')} holding the wire` }; }
      const over = f === 4 ? calm(l, s.flags) : reached(l, s), extra = s.used + toGo(l, s) - l.par;
      return { over, won: over, tips: extra <= 0 ? 3 : extra <= Math.max(1, Math.round(l.par * 0.4)) ? 2 : 1, text: over && extra === Infinity ? `Not the best split. ${many(s.used, 'move')}, best is ${l.par}` : `${many(s.used, ['hop', 'hop', '', 'turn', 'move'][f])}, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      const st = this.status(l, s); if (st.tips < 3) return null; if (st.over) return [];
      if (l.facet === 2) return [...bestWire(l, s.pins).pull, 'done'];
      const moves = [];
      while (toGo(l, s)) { const here = toGo(l, s), a = options(l, s).find((o) => { const t = this.act(l, s, o); return t !== s && toGo(l, t) === here - 1; }); moves.push(a); s = this.act(l, s, a); }
      return moves;
    },
    // The obvious ways: hop as near as you can, plain downhill from each start, a wire through every pin, more votes, flags in turn.
    naive(l) {
      const f = l.facet, moves = []; let s = this.init(l);
      const go = (a) => { const t = this.act(l, s, a), moved = t !== s; if (moved) { moves.push(a); s = t; } return moved; };
      if (f === 0) { const near = (t) => t.at.reduce((a, x, j) => a + Math.abs(x - l.tilts[j].indexOf(0)), 0); while (!reached(l, s)) go([3, 2, 1].reduce((b, k) => (near(this.act(l, s, k)) < near(this.act(l, s, b)) ? k : b))); }
      if (f === 1) { while (go('brake')); for (const i of l.flags.keys()) if (!reached(l, s)) { go(i); while (go('brake')); } while (toGo(l, s) && toGo(l, s) < Infinity) go(options(l, s).find((o) => { const t = this.act(l, s, o); return t !== s && toGo(l, t) < toGo(l, s); })); }
      if (f === 2) return ['done'];
      if (f === 3) { while (go('more')); while (!reached(l, s)) { const at = l.two ? [s.k, s.s] : null; if (!go(options(l, s).find((o) => { const t = this.act(l, s, o); return t !== s && toGo(l, t) < toGo(l, s); }) ?? 'less') && at) break; } }
      if (f === 4) {
        const mid = middle(l, l.folk.map(() => 0), 0), order = range(l.folk.length).sort((a, b) => dist(l.folk[a], mid) - dist(l.folk[b], mid));
        range(l.hand).forEach((i) => go(`p${order[i]}`)); while (!calm(l, s.flags)) s.flags.forEach((_, i) => go(i));
      }
      return moves;
    },
    view(K, stage, l, act) { return [hills, hills, wire, dials, crowds][l.facet](K, stage, l, act); },
  };

  // Ideas 0 and 1: the band as a line of hills. Arrows under the ground show where each choice would land.
  function hills(K, stage, l, act) {
    const hop = l.facet === 0, tilts = hop ? l.tilts : [l.tilt], two = tilts.length > 1, ph = two ? 167 : 344, lanes = hop ? 3 : 2, under = lanes * 15 + (two ? 26 : 38);
    const panels = tilts.map((g, j) => {
      const y0 = 12 + j * (ph + 9), n = g.length - 1, u = 304 / n, h = heights(g), lo = Math.min(...h), base = y0 + ph - under, sc = (base - y0 - (two ? 30 : hop ? 44 : 64)) / (Math.max(...h) - lo), X = (x) => 28 + x * u, Y = (x) => base - (h[x] - lo) * sc, home = hop ? g.indexOf(0) : l.deep;
      let d = `M${X(0)} ${Y(0)}`; for (let x = 0; x < n; x++) d += `C${X(x) + u / 3} ${Y(x) - (g[x] * sc) / 3} ${X(x + 1) - u / 3} ${Y(x + 1) + (g[x + 1] * sc) / 3} ${X(x + 1)} ${Y(x + 1)}`;
      stage.append(K.rect(10, y0, 340, ph, 'paper', 18, { stroke: 'line', 'stroke-width': 1.5 }), K.path(`M10 ${Y(0)}L${d.slice(1)}L350 ${Y(n)}V${y0 + ph - 18}Q350 ${y0 + ph} 332 ${y0 + ph}H28Q10 ${y0 + ph} 10 ${y0 + ph - 18}Z`, 'sky'), K.path(`M10 ${Y(0)}L${d.slice(1)}L350 ${Y(n)}`, 'none', { stroke: 'sky-d', 'stroke-width': 5 }), K.art('star', X(home), base + (two ? 13 : 17), two ? 22 : 30));
      const hints = K.g(), needle = K.g(0, 0, K.circle(1, 2, 13, 'butter-d'), K.circle(0, 0, 13, 'butter', { stroke: 'on', 'stroke-width': 2.4 }), K.circle(-3, -3, 3.4, 'paper')); stage.append(hints);
      return { g, X, Y, hints, needle, low: y0 + ph - lanes * 15 };
    });
    // The flags are places to begin again.
    const flags = hop ? [] : l.flags.map((x, i) => { const { X, Y } = panels[0], p = K.g(X(x), Y(x), K.rect(-14, -56, 44, 56, 'transparent', 4), K.line(0, 0, 0, -48, 'soft', 3.4), K.path('M0-50 27-41 0-30Z', 'rose', { stroke: 'rose-d', 'stroke-width': 2, 'stroke-linejoin': 'round' })); stage.append(p); return K.tap(p, () => act(i), `Start again from flag ${i + 1}`); });
    panels.forEach((p) => { p.needle.style.pointerEvents = 'none'; p.hints.style.pointerEvents = 'none'; stage.append(p.needle); });
    const mark = (k, x, y, s = 1) => (hop ? K.text(x, y, k, { size: 14, weight: 700, fill: 'on' }) : k === 'roll' ? K.circle(x, y, 6 * s, 'sage', { stroke: 'on', 'stroke-width': 2 }) : K.rect(x - 5.5 * s, y - 5.5 * s, 11 * s, 11 * s, 'rose', 2, { stroke: 'on', 'stroke-width': 2 }));
    const picks = hop ? [1, 2, 3] : ['brake', 'roll'], by = 402, bx = (i) => (hop ? 66 + i * 114 : 96 + i * 168);
    const btns = picks.map((k, i) => {
      const t = K.tile({ x: bx(i), y: by, w: hop ? 104 : 158, h: 74, fill: 'butter', r: 20, label: hop ? undefined : ' ', size: 19 }); stage.append(t);
      if (hop) { t.append(K.text(0, -11, k, { size: 27, weight: 700, fill: 'on' })); range(k).forEach((j) => t.append(K.path(`M${(j - k / 2) * 24 + 2} 18h17`, 'none', { stroke: 'on', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }))); } else t.append(mark(k, 0, -15, 1.5), K.text(0, 13, k === 'roll' ? 'Keep rolling' : 'Brake first', { size: 18, fill: 'on' }));
      return K.tap(t, () => act(k), hop ? `Hop ${many(k, 'tilt')}` : k === 'roll' ? 'Keep rolling' : 'Brake first');
    });
    const at = (s, j) => (hop ? s.at[j] : s.x);
    const paint = (s) => {
      const end = reached(l, s);
      panels.forEach((p, j) => {
        const x = at(s, j), spot = [p.X(x), p.Y(x)]; p.needle.at(spot[0], spot[1] - 12); K.clear(p.hints); if (end) return;
        picks.forEach((k, r) => {
          const shift = hop ? -k * p.g[x] : (k === 'roll' ? s.v : 0) - p.g[x], to = land(p.g, x, shift), y = p.low + r * 15 + 4, dir = Math.sign(to - x); if (!dir) return;
          p.hints.append(K.line(p.X(x), y, p.X(to), y, 'on', 2.6), K.path(`M${p.X(to) - dir * 5} ${y - 4}L${p.X(to)} ${y}L${p.X(to) - dir * 5} ${y + 4}`, 'none', { stroke: 'on', 'stroke-width': 2.6, 'stroke-linejoin': 'round' }), mark(k, p.X(to) + dir * 10, y, 0.8), K.circle(p.X(to), p.Y(to), 5.5, 'paper', { stroke: 'on', 'stroke-width': 2.2 }));
        });
      });
      btns.forEach((b, i) => { b.style.opacity = end || (!hop && job.act(l, s, picks[i]) === s) ? 0.4 : 1; });
    };
    return {
      async draw(s, prev, a) {
        if (!prev) return paint(s);
        panels.forEach((p) => K.clear(p.hints)); K.sfx(typeof a === 'number' && !hop ? 'whoosh' : 'tap');
        await Promise.all(panels.map(async (p, j) => { const x0 = at(prev, j), x1 = at(s, j); if (x0 === x1) return; await p.needle.move((p.X(x0) + p.X(x1)) / 2, Math.min(p.Y(x0), p.Y(x1)) - 34, 190); await p.needle.move(p.X(x1), p.Y(x1) - 12, 190); }));
        paint(s); if (reached(l, s)) { K.sfx('good'); await Promise.all(panels.map((p) => p.needle.pop(300))); await K.wait(300); }
        return undefined;
      },
      where: (s, a) => [{ tap: !hop && typeof a === 'number' ? [panels[0].X(l.flags[a]) + 8, panels[0].Y(l.flags[a]) - 38] : [bx(picks.indexOf(a)), by] }],
    };
  }

  // Idea 2: a springy wire held by pins. The rings were kept aside, and bands show how far off it runs.
  function wire(K, stage, l, act) {
    const n = l.dots.length, X = (i) => 38 + (i * 284) / (n - 1), Y = (h) => 344 - h * 25.5, r = n > 7 ? 12 : 14;
    stage.append(K.rect(10, 12, 340, 356, 'paper', 18, { stroke: 'line', 'stroke-width': 1.5 }), ...range(7).map((i) => K.line(22, Y(i * 2), 338, Y(i * 2), 'paper-d', 1.6)));
    const bands = K.g(), line = K.g(), pins = K.g(); stage.append(bands, line, pins); bands.style.pointerEvents = 'none'; line.style.pointerEvents = 'none';
    const heads = l.dots.map((h, i) => { const g = K.g(X(i), Y(h)); pins.append(g); return i && i < n - 1 ? K.tap(g, () => act(i), `Pull out pin ${i}`) : g; });
    const go = K.btn({ x: 180, y: 412, w: 168, label: 'Done', on: () => act('done') }); stage.append(go);
    const shape = (s) => range(2 * n - 1).map((k) => wireAt(l, s.pins, k / 2));
    const string = (w) => {
      K.clear(bands); K.clear(line);
      l.rings.forEach((y, i) => { const x = X(i + 0.5), at = w[2 * i + 1]; bands.append(K.line(x, Y(y), x, Y(at), 'rose-d', 5)); });
      line.append(K.path(`M${w.map((h, k) => `${X(k / 2)} ${Y(h)}`).join('L')}`, 'none', { stroke: 'lilac-d', 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }));
      l.rings.forEach((y, i) => line.append(K.circle(X(i + 0.5), Y(y), n > 7 ? 7 : 8.5, 'paper', { stroke: 'sky-d', 'stroke-width': 4 })));
    };
    const paint = (s) => {
      string(shape(s));
      heads.forEach((g, i) => {
        K.clear(g); if (i === 0 || i === n - 1) { g.append(K.rect(-10, -13, 20, 26, 'soft', 5), K.circle(0, 0, 4, 'paper')); return; }
        g.append(K.rect(-20, -22, 40, 44, 'transparent', 4)); if (s.pins[i]) g.append(K.circle(1.5, 2.5, r, 'butter-d'), K.circle(0, 0, r, 'butter', { stroke: 'on', 'stroke-width': 2 }), K.circle(-r * 0.3, -r * 0.3, r * 0.26, 'paper')); else g.append(K.circle(0, 0, 6, 'none', { stroke: 'soft', 'stroke-width': 2.4, 'stroke-dasharray': '3 3' }));
      });
      go.style.opacity = s.done ? 0.35 : 1;
    };
    return {
      async draw(s, prev, a) {
        paint(s); if (!prev) return undefined;
        if (a === 'done') { K.sfx('good'); await go.pop(200); return K.wait(400); }
        const from = shape(prev), to = shape(s); K.sfx('whoosh');
        for (const t of [0.25, 0.6, 0.95, 1.14, 1.06, 0.97, 1]) { string(from.map((h, k) => h + (to[k] - h) * t)); await K.wait(38); }
        return undefined;
      },
      where: (s, a) => [{ tap: a === 'done' ? [180, 412] : [X(a), Y(l.dots[a])] }],
    };
  }

  // Idea 3: a map of listeners who like round music or square music. Strings run to the neighbours who vote.
  function dials(K, stage, l, act) {
    const C = [180, 176], at = (p, s) => { const q = place(p, s); return [C[0] + q[0], C[1] + q[1]]; };
    stage.append(K.rect(10, 12, 340, 318, 'paper', 18, { stroke: 'line', 'stroke-width': 1.5 }));
    const taste = (likes, r) => (likes ? K.rect(-r * 0.92, -r * 0.92, r * 1.84, r * 1.84, 'sky', r * 0.3, { stroke: 'sky-d', 'stroke-width': 2 }) : K.circle(0, 0, r, 'rose', { stroke: 'rose-d', 'stroke-width': 2 }));
    const strings = K.g(); stage.append(strings);
    const folk = l.folk.map((o) => { const g = K.g(0, 0, taste(o.likes, 11)); stage.append(g); return g; }), guests = l.newcomers.map(() => { const g = K.g(); stage.append(g); return g; }), knobs = K.g(); stage.append(knobs);
    const sets = l.two ? [[94, 'k'], [266, 's']] : [[180, 'k']], reach = l.two ? 58 : 112, bw = l.two ? 46 : 92, R = l.two ? 28 : 36, spots = {};
    const sign = { less: 'M-8 0H8', more: 'M-8 0H8M0-8V8', wide: 'M-11 0H11M-6-5l-5 5 5 5M6-5l5 5-5 5', tall: 'M0-12V12M-5-7l5-5 5 5M-5 7l5 5 5-5' };
    const btns = sets.flatMap(([x, d]) => (d === 'k' ? ['less', 'more'] : ['wide', 'tall']).map((a, i) => {
      const bx = x + (i ? reach : -reach), t = K.tile({ x: bx, y: 380, w: bw, h: 58, fill: 'butter', r: 16 }); spots[a] = [bx, 380]; stage.append(t);
      t.append(K.path(sign[a], 'none', { stroke: 'on', 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); return [a, K.tap(t, () => act(a), { less: 'Ask fewer neighbours', more: 'Ask more neighbours', wide: 'Stretch across', tall: 'Stretch upwards' }[a])];
    }));
    const paint = (s) => {
      K.clear(strings); K.clear(knobs); l.folk.forEach((o, i) => folk[i].at(...at(o.p, s.s)));
      l.newcomers.forEach((w, i) => {
        const [x, y] = at(w.p, s.s), says = vote(l, w, s.k, s.s), ok = says === w.likes, g = guests[i].at(x, y); K.clear(g);
        nearest(l, w, s.k, s.s).forEach((j) => { const q = at(l.folk[j].p, s.s); strings.append(K.line(x, y, q[0], q[1], l.folk[j].likes ? 'sky-d' : 'rose-d', 3.4)); });
        const bubble = K.el('g', { transform: 'translate(0 -31)' }, K.path('M-4 10 0 16 4 10Z', 'paper', { stroke: 'soft', 'stroke-width': 1.6 }), K.rect(-13, -13, 26, 24, 'paper', 8, { stroke: 'soft', 'stroke-width': 1.6 }), K.el('g', { transform: 'translate(0 -1)' }, taste(w.likes, 7.5)));
        g.append(taste(says, 20), K.person(w.who, 0, -1, 31), bubble, K.circle(17, 14, 8.5, ok ? 'good' : 'bad'), K.path(ok ? 'M13 14l3 3.500 5-6.500' : 'M13.500 10.500l7 7m0-7l-7 7', 'none', { stroke: 'paper', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
      });
      sets.forEach(([x, d]) => {
        const v = d === 'k' ? s.k : s.s, turn = ((v - 2) * 50 * Math.PI) / 180;
        knobs.append(K.circle(x + 1.5, 383, R, 'lilac-d'), K.circle(x, 380, R, 'lilac'), K.circle(x + Math.sin(turn) * (R - 7), 380 - Math.cos(turn) * (R - 7), 4, 'on'));
        if (d === 'k') knobs.append(K.text(x, 382, VOTES[v], { size: R * 0.8, weight: 700, fill: 'on' })); else { const [a, b] = SHAPES[v]; knobs.append(K.rect(x - a * 12, 380 - b * 12, a * 24, b * 24, 'paper', 3, { stroke: 'on', 'stroke-width': 2.2 })); }
        knobs.append(K.text(x, 432, d === 'k' ? (VOTES[v] === 1 ? 'neighbour votes' : 'neighbours vote') : 'stretch the map', { size: 16, weight: 500, fill: 'soft' }));
      });
      btns.forEach(([a, b]) => { b.style.opacity = job.act(l, s, a) === s ? 0.4 : 1; });
    };
    return {
      async draw(s, prev, a) {
        if (prev && s.s !== prev.s) { K.clear(strings); K.sfx('whoosh'); await Promise.all([...folk.map((g, i) => g.move(...at(l.folk[i].p, s.s), 320)), ...guests.map((g, i) => g.move(...at(l.newcomers[i].p, s.s), 320))]); }
        paint(s); if (!prev) return undefined;
        K.sfx('tap'); const good = reached(l, s); if (good) K.sfx('good'); await Promise.all(guests.map((g) => g.pop(200))); return good ? K.wait(500) : undefined;
      },
      where: (s, a) => [{ tap: spots[a] }],
    };
  }

  // Idea 4: people and flags. A string ties each person to the nearest flag; the dashed ring is the middle of that crowd.
  function crowds(K, stage, l, act) {
    const ground = K.g(), people = K.g(), tops = K.g(), tray = K.g(180, 414); stage.append(K.rect(10, 12, 340, l.hand ? 368 : 438, 'well', 20), ground, people, tops, tray); ground.style.pointerEvents = 'none';
    const total = l.flags.length + l.hand, rings = l.folk.map((p) => { const c = K.g(p[0], p[1]); people.append(c); return c; });
    const pennant = (i) => [K.rect(-13, -52, 46, 58, 'transparent', 4), K.circle(0, 0, 5, 'ink'), K.line(0, 0, 0, -44, 'ink', 3.4), K.path('M0-48H30L24-36 30-24H0Z', HUE[i], { stroke: 'on', 'stroke-width': 2, 'stroke-linejoin': 'round' }), K.text(12, -36, i + 1, { size: 15, weight: 700, fill: 'on' })];
    const flags = range(total).map((i) => { const g = K.g(0, 0, ...pennant(i)); tops.append(g); return K.tap(g, () => act(i), `Flag ${i + 1}, move to the middle of its crowd`); });
    l.folk.forEach((p, j) => { const g = rings[j]; g.append(K.rect(-18, -18, 36, 36, 'transparent', 4)); if (l.hand) K.tap(g, () => act(`p${j}`), `Plant a flag by person ${j + 1}`); });
    const paint = (s) => {
      const own = owners(l, s.flags), hand = s.flags.filter((f) => !f).length; K.clear(ground); K.clear(tray);
      l.folk.forEach((p, j) => {
        const f = s.flags[own[j]], g = rings[j]; while (g.childNodes.length > 1) g.lastChild.remove();
        if (f) ground.append(K.line(p[0], p[1], f[0], f[1], `${HUE[own[j]]}-d`, 3)); g.append(K.circle(0, 0, 18, f ? HUE[own[j]] : 'paper', { stroke: f ? `${HUE[own[j]]}-d` : 'line', 'stroke-width': 2 }), K.person(l.who[j], 0, 0, 29)); g.style.pointerEvents = hand ? 'auto' : 'none';
      });
      s.flags.forEach((f, i) => {
        const g = flags[i]; if (!f) { g.remove(); return; } if (!g.parentNode) tops.append(g); g.at(f[0], f[1]); g.style.pointerEvents = hand ? 'none' : 'auto';
        const m = middle(l, own, i); if (m && dist(m, f) > 1) ground.append(K.line(f[0], f[1], m[0], m[1], 'ink', 2.4, { 'stroke-dasharray': '2 6' }), K.circle(m[0], m[1], 12, 'none', { stroke: 'ink', 'stroke-width': 2.4, 'stroke-dasharray': '4 4' }));
      });
      if (hand) { range(hand).forEach((k) => tray.append(K.el('g', { transform: `translate(${-128 + k * 44} 26)` }, ...pennant(total - hand + k).slice(1)))); tray.append(K.text(38 + (hand - 1) * 12, 2, 'Tap a person to plant it', { size: 17, fill: 'soft' })); } else if (l.hand) tray.append(K.text(0, 2, 'Now tap flags to settle them', { size: 17, fill: 'soft' }));
    };
    return {
      async draw(s, prev, a) {
        if (!prev) return paint(s);
        if (typeof a === 'string') { K.sfx('place'); paint(s); return flags[prev.flags.indexOf(null)].pop(220); }
        K.sfx('whoosh'); await flags[a].move(s.flags[a][0], s.flags[a][1], 340); paint(s);
        if (calm(l, s.flags)) { K.sfx('good'); await K.wait(500); }
        return undefined;
      },
      where: (s, a) => [{ tap: typeof a === 'string' ? l.folk[Number(a.slice(1))] : [s.flags[a][0] + 12, s.flags[a][1] - 36] }],
    };
  }

  ODD.job(job);
}
})();
(() => {
// Mail Bags: letters come out of the bag one at a time, and every tap sends the front one somewhere.
{
  const { ODD } = globalThis;
  const NAMES = ['A', 'B', 'C', 'D', 'E', 'F'], FILL = ['sky', 'peach', 'lilac', 'sage', 'butter', 'rose'];
  const JOBS = ['cake', 'shoe', 'flower', 'bread', 'key', 'umbrella', 'cup', 'book'];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const coins = (over, near) => (over <= 0 ? 3 : over <= near ? 2 : 1);
  const run = (g, l, moves) => moves.reduce((s, a) => g.act(l, s, a), g.init(l));
  // Best results already worked out, kept per level.
  const kept = new WeakMap(), memo = (l) => { if (!kept.has(l)) kept.set(l, new Map()); return kept.get(l); };

  // ---- 1. The bag between the rush and the desks ------------------------------------------------
  // Pockets needed from hour h on at a steady pace. Infinity when letters would be left at closing.
  const need = (a, h, wait, pace) => { let most = 0; for (let i = h; i < a.length; i++) { wait = Math.max(0, wait + a[i] - pace); most = Math.max(most, wait); } return wait ? Infinity : most; };
  const cheapest = (l, s) => {
    let best = null;
    for (let d = s.desks; d <= l.maxD; d++) {
      const n = need(l.a, s.h, s.wait, d); if (n > l.maxP) continue;
      const pockets = Math.max(s.pockets, n), cost = s.cost + (d - s.desks) * l.price + pockets - s.pockets;
      if (!best || cost < best.cost) best = { cost, desks: d, pockets };
    }
    return best;
  };
  const rush = {
    make(rng, step) {
      const n = [5, 6, 7, 8][step];
      for (;;) {
        const a = Array.from({ length: n }, () => rng.int(0, 2)), spots = rng.sample([...Array(n - 2).keys()].filter((i) => i > 0 || step > 1), step < 2 ? 1 : 2);
        spots.forEach((i) => { a[i] = rng.int(4, step < 1 ? 5 : 6); }); a[n - 1] = rng.int(0, 1); a[0] = Math.max(1, a[0]); if (Math.min(...spots) > 2) continue;
        const l = { a, price: rng.int(3, 4), maxD: 6, maxP: 12 }, peak = Math.max(...a);
        const cost = [1, 2, 3, 4, 5, 6].map((p) => (p - 1) * l.price + need(a, 0, 0, p)), par = Math.min(...cost), at = cost.indexOf(par) + 1, rest = cost.filter((_, i) => i !== at - 1);
        if (at < 2 || at >= peak || Math.min(...rest) < par + (step < 2 ? 2 : 1)) continue;
        const pockets = need(a, 0, 0, at); if (pockets > 7 || pockets < 1) continue;
        if (step === 3 && pockets <= peak - at) continue; // the second rush lands on what the first one left
        l.par = par; if (pockets <= 4) l.maxP = 6;
        return l;
      }
    },
    init: () => ({ h: 0, wait: 0, desks: 1, pockets: 0, cost: 0, lost: 0 }),
    over: (l, s) => s.lost > 0 || s.h === l.a.length,
    act(l, s, a) {
      if (this.over(l, s)) return s;
      if (a === 'desk') return s.desks < l.maxD ? { ...s, desks: s.desks + 1, cost: s.cost + l.price } : s;
      if (a === 'pocket') return s.pockets < l.maxP ? { ...s, pockets: s.pockets + 1, cost: s.cost + 1 } : s;
      if (a !== 'hour') return s;
      const left = Math.max(0, s.wait + l.a[s.h] - s.desks);
      return { ...s, h: s.h + 1, wait: Math.min(left, s.pockets), lost: Math.max(0, left - s.pockets) };
    },
    status(l, s) {
      const over = this.over(l, s), won = over && !s.lost && !s.wait, best = over ? s : cheapest(l, s);
      return { over, won, tips: over && !won ? 0 : best ? coins(best.cost - l.par, 2) : 1, text: `Spent ${s.cost}, best is ${l.par}`,
        why: s.lost ? `${s.lost} ${s.lost === 1 ? 'letter' : 'letters'} fell on the floor. There was no pocket left.` : `${s.wait} ${s.wait === 1 ? 'letter was' : 'letters were'} still in the bag at closing time.` };
    },
    solve(l, s) {
      const p = this.over(l, s) ? null : cheapest(l, s); if (this.over(l, s) && !s.lost && !s.wait && s.cost <= l.par) return [];
      return p && p.cost <= l.par ? [...Array(p.desks - s.desks).fill('desk'), ...Array(p.pockets - s.pockets).fill('pocket'), ...Array(l.a.length - s.h).fill('hour')] : null;
    },
    // The obvious way: open enough desks that nothing ever waits.
    naive(l) { const moves = []; let d = 1; for (const x of l.a) { while (d < x) { moves.push('desk'); d++; } moves.push('hour'); } return moves; },
  };

  // ---- 2. The numbers already done ----------------------------------------------------------------
  const isDone = (s, x) => x <= s.mark || s.early.includes(x);
  const again = {
    make(rng, step) {
      const n = [4, 5, 6, 8][step], holes = [2, 2, 1, 2][step], copies = [2, 3, 2, 3][step];
      for (;;) {
        const line = [...Array(n).keys()].map((i) => i + 1).map((x) => [x, x + (step ? rng() * (step < 2 ? 3 : 5) : 0)]).sort((a, b) => a[1] - b[1]).map((p) => p[0]);
        for (const x of rng.sample(line, copies)) { const at = line.indexOf(x) + 2; if (at <= line.length) line.splice(rng.int(at, line.length), 0, x); }
        if (line.length !== n + copies || (step && line.every((x, i) => !i || x >= line[i - 1] || line.indexOf(x) < i))) continue;
        const pics = rng.shuffle(JOBS).slice(0, n); // from the second level on, two different jobs look the same
        if (step) { const i = rng.int(1, n - 2); pics[line[i] - 1] = pics[line[i - 1] - 1]; if (line[i] === line[i - 1]) continue; }
        const l = { n, holes, line, pics }, s = this.init(l); let t = s;
        while (t.line.length && t.again < 5) { const u = this.act(l, t, isDone(t, t.line[0]) ? 'sign' : 'do'); t = u === t ? this.act(l, t, 'later') : u; }
        if (step > 1 && t.again < 2) continue; // taking every letter that fits must cost more than the best way
        let par = 0; while (par < 3 && !this.path(l, s, par)) par++;
        if (step < 2 ? par !== 0 : par < 1 || par > 2 || par >= t.again) continue;
        l.par = par; return l;
      }
    },
    init: (l) => ({ line: l.line, mark: 0, early: [], made: [], twice: 0, again: 0, missed: 0 }),
    over: (l, s) => s.missed > 0 || !s.line.length || s.twice + s.again > (l.par ?? 4) + 8,
    act(l, s, a) {
      if (this.over(l, s) || !['do', 'sign', 'later'].includes(a)) return s;
      const x = s.line[0], t = { ...s, line: s.line.slice(1) };
      if (a === 'later') { t.line = [...t.line, x]; t.again += 1; return t; }
      if (a === 'sign') { if (!isDone(s, x)) t.missed = x; return t; }
      if (isDone(s, x)) t.twice += 1;
      else if (x === s.mark + 1) { t.mark = x; while (s.early.includes(t.mark + 1)) t.mark += 1; t.early = s.early.filter((y) => y > t.mark); }
      else if (s.early.length < l.holes) t.early = [...s.early, x].sort((p, q) => p - q);
      else return s;
      t.made = [...s.made, x];
      return t;
    },
    // A way to finish that sends back no more than `spare` letters, or null.
    path(l, s, spare, dead = new Set()) {
      if (!s.line.length) return [];
      const key = `${s.line}|${s.mark}|${s.early}|${spare}`; if (dead.has(key)) return null;
      for (const a of isDone(s, s.line[0]) ? ['sign'] : spare ? ['do', 'later'] : ['do']) {
        const t = this.act(l, s, a); if (t === s) continue;
        const rest = this.path(l, t, spare - (a === 'later' ? 1 : 0), dead); if (rest) return [a, ...rest];
      }
      dead.add(key); return null;
    },
    status(l, s) {
      const over = this.over(l, s), won = over && !s.missed && !s.line.length, spent = s.twice + s.again;
      let tips = over && !won ? 0 : 1; for (const extra of [1, 0]) if (tips && spent <= l.par + extra && this.path(l, s, l.par + extra - spent)) tips = 3 - extra;
      return { over, won, tips, text: `${s.twice} done twice, ${s.again} sent back, best is ${l.par}`,
        why: s.missed ? `You signed for number ${s.missed}, but nobody had done that job.` : 'The same letters went round all day. Make room for the low numbers.' };
    },
    solve(l, s) { const spare = l.par - s.twice - s.again; return s.missed || spare < 0 ? null : this.path(l, s, spare); },
    // The obvious way: a letter comes, so do what it says.
    naive(l) { const moves = []; let s = this.init(l); while (!this.over(l, s)) { let a = 'do', t = this.act(l, s, a); if (t === s) { a = 'later'; t = this.act(l, s, a); } moves.push(a); s = t; } return moves; },
  };

  // ---- 3. Lanes --------------------------------------------------------------------------------------
  // Best longest lane when everybody not placed yet gets one lane of their own choosing.
  const share = (l, s) => {
    const left = Array(l.people).fill(0), sums = s.sums.slice(); l.line.slice(s.i).forEach((o) => { left[o.c] += o.t; });
    const free = []; left.forEach((t, c) => { if (s.home[c] >= 0) sums[s.home[c]] += t; else free.push(c); });
    free.sort((a, b) => left[b] - left[a]);
    let best = { max: Infinity, ways: 0 };
    const go = (k, home) => {
      const max = Math.max(...sums); if (max > best.max) return;
      if (k === free.length) { if (max < best.max) best = { max, home: home.slice(), ways: 1 }; else best.ways += 1; return; }
      for (let j = 0; j < l.lanes; j++) { sums[j] += left[free[k]]; home[free[k]] = j; go(k + 1, home); sums[j] -= left[free[k]]; }
      home[free[k]] = -1;
    };
    go(0, s.home.slice());
    return best;
  };
  const lanes = {
    make(rng, step) {
      const people = [3, 4, 5, 6][step], many = [6, 8, 10, 12][step], count = [2, 2, 3, 3][step];
      for (;;) {
        const who = [...Array(people).keys()]; while (who.length < many) who.push(step === 3 && who.length < people + 3 ? 0 : rng.int(0, people - 1));
        const line = rng.shuffle(who).map((c) => ({ c, t: rng.int(1, step ? 3 : 2) })), l = { people, lanes: count, line, face: rng.int(0, 60) };
        const total = sum(line.map((o) => o.t)), biggest = Math.max(...who.map((c) => sum(line.filter((o) => o.c === c).map((o) => o.t)))), floor = Math.max(biggest, Math.ceil(total / count));
        if (floor > 12 || !run(this, l, this.naive(l)).mixed) continue;
        if (step > 1) { let s = this.init(l); while (s.i < many) { const h = s.home[line[s.i].c]; s = this.act(l, s, h >= 0 ? h : s.sums.indexOf(Math.min(...s.sums))); } l.loose = Math.max(...s.sums); if (l.loose <= floor) continue; }
        const best = share(l, this.init(l)), { loose } = l; delete l.loose; l.par = best.max; if (loose <= l.par) continue;
        if (l.par > 12 || (step && best.ways > [0, 4, 12, 12][step])) continue;
        if (step === 3 && sum(line.filter((o) => o.c === 0).map((o) => o.t)) !== l.par) continue; // one person fills a lane alone
        if (step < 3 && l.par > Math.ceil(total / count) + 1) continue;
        return l;
      }
    },
    init: (l) => ({ i: 0, sums: Array(l.lanes).fill(0), put: [], home: Array(l.people).fill(-1), mixed: 0 }),
    over: (l, s) => s.i === l.line.length,
    act(l, s, j) {
      if (this.over(l, s) || !(j >= 0 && j < l.lanes)) return s;
      const o = l.line[s.i], home = s.home.slice(), sums = s.sums.slice(), bad = home[o.c] >= 0 && home[o.c] !== j;
      if (home[o.c] < 0) home[o.c] = j; sums[j] += o.t;
      return { i: s.i + 1, sums, home, put: [...s.put, { j, bad }], mixed: s.mixed + (bad ? 1 : 0) };
    },
    status(l, s) {
      const over = this.over(l, s), best = share(l, s).max;
      return { over, won: over, tips: Math.max(1, coins(best - l.par, 2) - s.mixed), text: `${s.mixed ? `${s.mixed} split, longest` : 'Longest lane'} ${Math.max(...s.sums)} min, best is ${l.par}` };
    },
    solve(l, s) { const best = share(l, s); return s.mixed || best.max > l.par ? null : l.line.slice(s.i).map((o) => best.home[o.c]); },
    // The obvious way: the shortest lane, every time.
    naive(l) { const sums = Array(l.lanes).fill(0); return l.line.map((o) => { const j = sums.indexOf(Math.min(...sums)); sums[j] += o.t; return j; }); },
  };

  // ---- 4. The door that stays shut ------------------------------------------------------------------
  const WALK = 2; // minutes there and back to the tray; a knock takes one
  // The earliest finish from here, and the first move towards it. who[c] is the minute that door opens, -1 for never.
  const finish = (l, i, tray, t) => {
    const m = memo(l), key = `${i}|${tray}|${t}`; if (m.has(key)) return m.get(key);
    let best = null; const n = l.line.length, offer = (a, v) => { if (v && (!best || v.end < best.end)) best = { end: v.end, a }; };
    if (i === n && tray.every((x) => l.who[l.line[x]] < 0)) best = { end: t, a: null };
    else {
      const seen = new Set(); let shut = -1;
      for (const x of i < n ? [...tray, i] : tray) {
        const c = l.line[x]; if (seen.has(c)) continue; seen.add(c);
        if (l.who[c] >= 0 && l.who[c] <= t) offer(`k${c}`, x === i ? finish(l, i + 1, tray, t + 1) : finish(l, i, tray.filter((y) => y !== x), t + 1));
        else if (shut < 0 || l.who[c] > 0) shut = c;
      }
      if (i < n && tray.length < l.tray) offer('aside', finish(l, i + 1, [...tray, i], t + WALK));
      if (shut >= 0 && t < Math.max(...l.who)) offer(`k${shut}`, finish(l, i, tray, t + 1));
    }
    m.set(key, best); return best;
  };
  const street = {
    make(rng, step) {
      const people = [3, 4, 4, 5][step], many = [5, 7, 8, 10][step], tray = [2, 2, 3, 3][step];
      for (;;) {
        const doors = [[rng.int(3, 5)], [rng.int(4, 7), -1], [rng.int(1, 3), rng.int(5, 8)], [rng.int(2, 4), rng.int(6, 9), -1]][step];
        const who = rng.shuffle([...doors, ...Array(people - doors.length).fill(0)]), line = [...Array(people).keys()]; while (line.length < many) line.push(rng.int(0, people - 1));
        const l = { who, line: rng.shuffle(line), tray }, never = l.line.filter((c) => who[c] < 0).length; if (never > (step === 3 ? 2 : 1)) continue;
        if (step < 2 ? who[l.line[0]] === 0 && who[l.line[1]] === 0 : who[l.line[0]] !== doors[0] && who[l.line[1]] !== doors[0]) continue;
        l.par = 20; const least = many - never + WALK * never, stand = run(this, l, this.naive(l)).t; if (stand <= least) continue;
        let tidy = Infinity; // setting every shut one aside must cost more too
        if (step > 1) {
          let s = this.init(l); const opens = (c) => who[c] >= 0 && who[c] <= s.t;
          while (!this.over(l, s)) {
            const c = l.line[s.i], here = c !== undefined && opens(c) && !s.tray.some((x) => l.line[x] === c), open = s.tray.find((x) => opens(l.line[x])), later = s.tray.find((x) => who[l.line[x]] > 0);
            const u = this.act(l, s, here ? `k${c}` : open !== undefined ? `k${l.line[open]}` : 'aside'); s = u === s ? this.act(l, s, `k${later === undefined ? c : l.line[later]}`) : u;
          }
          tidy = s.t; if (tidy <= least + 1) continue;
        }
        l.par = finish(l, 0, [], 0).end; if (l.par > 17 || stand <= l.par || tidy <= l.par) continue;
        return l;
      }
    },
    init: () => ({ t: 0, i: 0, tray: [], sent: [], asides: 0 }),
    clear: (l, s) => s.i === l.line.length && s.tray.every((x) => l.who[l.line[x]] < 0),
    over(l, s) { return this.clear(l, s) || s.t >= l.par + 14; },
    // The letter that a knock at door c would carry: the oldest one for that person that can be reached.
    next(l, s, c) { const x = s.tray.find((y) => l.line[y] === c); return x !== undefined ? x : l.line[s.i] === c ? s.i : -1; },
    act(l, s, a) {
      if (this.over(l, s) || typeof a !== 'string') return s;
      if (a === 'aside') return s.i < l.line.length && s.tray.length < l.tray ? { ...s, t: s.t + WALK, i: s.i + 1, tray: [...s.tray, s.i], asides: s.asides + 1 } : s;
      const c = Number(a.slice(1)), x = this.next(l, s, c); if (a[0] !== 'k' || x < 0) return s;
      if (l.who[c] < 0 || l.who[c] > s.t) return { ...s, t: s.t + 1 };
      return { ...s, t: s.t + 1, i: x === s.i ? s.i + 1 : s.i, tray: s.tray.filter((y) => y !== x), sent: [...s.sent, x] };
    },
    status(l, s) {
      const over = this.over(l, s), won = this.clear(l, s), best = finish(l, s.i, s.tray, s.t);
      return { over, won, tips: over && !won ? 0 : best ? coins(best.end - l.par, 2) : 1, text: `${s.t} min, best is ${l.par}`, why: 'The day ran out at a shut door, with letters still in the bag.' };
    },
    solve(l, s) {
      const best = finish(l, s.i, s.tray, s.t); if (!best || best.end > l.par) return null;
      const moves = []; while (!this.over(l, s)) { const { a } = finish(l, s.i, s.tray, s.t); moves.push(a); s = this.act(l, s, a); } return moves;
    },
    // The obvious way: keep knocking until somebody opens.
    naive(l) {
      const moves = []; let s = this.init(l), tries = 0;
      while (!this.over(l, s)) { const c = l.line[s.i], a = l.who[c] < 0 && tries > 1 ? 'aside' : `k${c}`, t = this.act(l, s, a); if (t === s) break; tries = t.i === s.i ? tries + 1 : 0; moves.push(a); s = t; }
      return moves;
    },
  };

  // ---- 5. The ledger -----------------------------------------------------------------------------------
  const steps = (from, to) => (from <= to ? to - from : to); // a card that is too far on starts again from the top
  const reads = (l, i, at) => {
    if (i === l.asks.length) return { cost: 0, j: -1 };
    const m = memo(l), key = `${i}|${at}`; if (m.has(key)) return m.get(key);
    let best = null; at.forEach((p, j) => { const cost = steps(p, l.asks[i]) + reads(l, i + 1, at.map((q, k) => (k === j ? l.asks[i] : q))).cost; if (!best || cost < best.cost) best = { cost, j }; });
    m.set(key, best); return best;
  };
  const ledger = {
    make(rng, step) {
      const n = [8, 10, 12, 14][step], cards = [2, 2, 2, 3][step], many = [4, 5, 6, 7][step];
      for (;;) {
        const asks = rng.sample([...Array(n).keys()].map((i) => i + 1), many), lines = []; let tin = 0;
        while (lines.length < n) { const d = rng.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7]); if (tin + d >= 0 && tin + d < 40) { lines.push(d); tin += d; } }
        if (Math.max(...asks) < n - 1 || asks[0] < 3 || asks.every((x, i) => !i || x > asks[i - 1])) continue;
        const l = { lines, asks, cards }; l.par = reads(l, 0, Array(cards).fill(0)).cost;
        if (step && run(this, l, this.naive(l)).read < l.par + (step > 2 ? 2 : 1)) continue;
        if (run(this, l, asks.map(() => 0)).read <= l.par) continue;
        return l;
      }
    },
    init: (l) => ({ i: 0, at: Array(l.cards).fill(0), read: 0 }),
    over: (l, s) => s.i === l.asks.length,
    act(l, s, j) { return this.over(l, s) || !(j >= 0 && j < l.cards) ? s : { i: s.i + 1, at: s.at.map((p, k) => (k === j ? l.asks[s.i] : p)), read: s.read + steps(s.at[j], l.asks[s.i]) }; },
    status(l, s) { const over = this.over(l, s); return { over, won: over, tips: coins(s.read + reads(l, s.i, s.at).cost - l.par, 2), text: `${s.read} lines read, best is ${l.par}` }; },
    solve(l, s) { if (s.read + reads(l, s.i, s.at).cost > l.par) return null; const moves = []; while (!this.over(l, s)) { const { j } = reads(l, s.i, s.at); moves.push(j); s = this.act(l, s, j); } return moves; },
    // The obvious way: always the nearest card behind the line that was asked for.
    naive(l) {
      const moves = []; let s = this.init(l);
      while (!this.over(l, s)) { const x = l.asks[s.i], far = s.at.map((p) => steps(p, x)), j = far.indexOf(Math.min(...far)); moves.push(j); s = this.act(l, s, j); }
      return moves;
    },
  };

  const GAMES = [rush, again, lanes, street, ledger];

  // ---- pictures ---------------------------------------------------------------------------------------
  const deep = (fill) => `${fill}-d`;
  const env = (K, x, y, w, fill = 'paper', label, size = 15) => {
    const h = w * 0.7, shade = fill === 'paper' ? 'lilac-d' : deep(fill);
    return K.g(x, y, K.rect(-w / 2, -h / 2 + 2, w, h, shade, 4), K.rect(-w / 2, -h / 2, w, h - 1, fill, 4), K.path(`M${-w / 2 + 2} ${-h / 2 + 2}L0 ${-h * 0.04}L${w / 2 - 2} ${-h / 2 + 2}`, 'none', { stroke: shade, 'stroke-width': Math.max(1.6, w * 0.04), 'stroke-linejoin': 'round' }),
      label !== undefined ? K.text(0, h * 0.13, label, { size, weight: 700, fill: 'on' }) : null);
  };
  // The open bag along the top: the front letter large, the rest behind it in order.
  const FRONT = [58, 58];
  const place = (k, count) => (count <= 6 ? [130 + k * 39, 58] : [126 + (k % 7) * 33, 37 + Math.floor(k / 7) * 40]);
  const satchel = (K, layer, letters, front) => {
    layer.append(K.path('M140 14V10a40 7 0 0 1 80 0V14', 'none', { stroke: 'sage-d', 'stroke-width': 5 }), K.rect(12, 12, 336, 94, 'sage-d', 18), K.rect(12, 12, 336, 90, 'sage', 18), K.rect(18, 18, 324, 78, 'stage', 13));
    letters.slice(1).forEach((o, k) => { const [x, y] = place(k, letters.length - 1); layer.append(env(K, x, y, letters.length <= 7 ? 35 : 30, o.fill, o.label, 15)); });
    if (letters.length) layer.append(front);
  };
  const bigEnv = (K, o) => { const n = env(K, ...FRONT, 74, o.fill, o.pic ? undefined : o.label, 24); if (o.pic) n.append(K.text(-17, 7, o.label, { size: 25, weight: 700, fill: 'on' }), K.art(o.pic, 17, 8, 30)); return n; };

  const views = [
    // 1. Hours along the top, the bag in the middle, the desks below.
    (K, stage, l, act) => {
      const n = l.a.length, cw = 340 / n, ew = Math.min(36, cw - 8), two = l.maxP > 6, layer = K.g(); stage.append(layer);
      const colX = (i) => 10 + cw * (i + 0.5), pile = (i, k) => [colX(i), 104 - k * 15.5], pocket = (i) => [180 + ((i % 6) - 2.5) * 52, two ? 196 + Math.floor(i / 6) * 52 : 220], desk = (i) => [180 + (i - 2.5) * 56, 336], ph = two ? 46 : 66;
      let folk = [], held = [];
      const price = (x, y, w, h, cost, label, a) => K.tap(K.g(x, y, K.rect(-w / 2, -h / 2, w, h, 'paper', 10, { stroke: 'butter-d', 'stroke-width': 2.5, 'stroke-dasharray': '5 5' }), K.text(0, -h * 0.2, '+', { size: 24, weight: 700, fill: 'on' }), K.art('coin', -9, h * 0.24, 17), K.text(9, h * 0.24, cost, { size: 16, weight: 700, fill: 'on' })), () => act(a), label);
      const paint = (s, busy) => {
        K.clear(layer); folk = []; held = []; const over = rush.over(l, s);
        l.a.forEach((x, i) => {
          const now = i === s.h && !over && !busy; layer.append(K.rect(colX(i) - cw / 2 + 2, 10, cw - 4, 128, now ? 'butter' : 'well', 10));
          if (i >= s.h) for (let k = 0; k < x; k++) layer.append(env(K, ...pile(i, k), ew));
          layer.append(K.text(colX(i), 127, (i + 8) % 12 + 1, { size: 15, weight: 700, fill: now ? 'on' : 'soft' }));
        });
        layer.append(K.path('M124 172V160a56 14 0 0 1 112 0V172', 'none', { stroke: 'sage-d', 'stroke-width': 7 }), K.rect(12, 166, 336, 118, 'sage-d', 24), K.rect(12, 166, 336, 113, 'sage', 24));
        for (let i = s.pockets + (over ? 0 : 1); i < l.maxP; i++) { const [x, y] = pocket(i); layer.append(K.rect(x - 22, y - ph / 2 + 1, 44, ph - 2, 'none', 9, { stroke: 'sage-d', 'stroke-width': 2, 'stroke-dasharray': '4 6' })); }
        for (let i = s.desks + (over ? 0 : 1); i < l.maxD; i++) { const [x, y] = desk(i); layer.append(K.rect(x - 24, y - 39, 48, 78, 'none', 10, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 6' })); }
        for (let i = 0; i < s.pockets; i++) { const p = K.g(...pocket(i), K.rect(-23, -ph / 2, 46, ph, 'sage-d', 9), i < s.wait ? env(K, 0, 0, 38) : K.rect(-15, -ph / 2 + 5, 30, 4, 'sage', 2)); held.push(p); layer.append(p); }
        if (!over && s.pockets < l.maxP) layer.append(price(...pocket(s.pockets), 46, ph, 1, 'Sew on a pocket for 1 coin', 'pocket'));
        for (let i = 0; i < s.desks; i++) { const p = K.g(...desk(i), K.person(i * 4 + l.par, 0, -10, 46), K.rect(-25, 11, 50, 30, 'peach-d', 5), K.rect(-25, 11, 50, 8, 'peach', 4)); folk.push(p); layer.append(p); }
        if (!over && s.desks < l.maxD) layer.append(price(...desk(s.desks), 50, 80, l.price, `Open a desk for ${l.price} coins`, 'desk'));
        if (!over) layer.append(K.btn({ x: 180, y: 422, w: 170, label: 'Next hour', on: () => act('hour') }));
        if (over && !busy && !s.lost && !s.wait) layer.append(K.text(180, 422, 'Every letter answered', { size: 19 }));
        for (let k = 0; k < Math.min(8, s.lost); k++) layer.append(env(K, 180 + (k - (Math.min(8, s.lost) - 1) / 2) * 40, 422, 36, 'rose'));
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a !== 'hour') { paint(s); K.sfx('place'); return (a === 'desk' ? folk : held).at(-1).pop(200); }
          paint({ ...s, wait: 0, lost: 0 }, true); K.sfx('whoosh');
          // Letters already waiting go first, then the new ones take what is left.
          const from = [...Array(prev.wait).keys()].map(pocket).concat([...Array(l.a[prev.h]).keys()].map((k) => pile(prev.h, k))), air = K.g(); layer.append(air);
          await Promise.all(from.map((p, k) => { const e = env(K, ...p, 36), i = k - s.desks, [x, y] = i < 0 ? desk(k) : i < s.pockets ? pocket(i) : [60 + (i - s.pockets) * 40, 422]; air.append(e); return e.move(x, i < 0 ? y + 14 : y, 360); }));
          K.sfx(s.lost ? 'no' : 'place'); await K.wait(120); paint(s);
          if (rush.over(l, s)) await K.wait(350);
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'hour' ? [180, 422] : a === 'desk' ? desk(s.desks) : pocket(s.pockets) }],
      };
    },

    // 2. A card of numbers already done, a shelf of finished jobs, and three places for the front letter.
    (K, stage, l, act) => {
      const layer = K.g(), GO = { do: 64, sign: 180, later: 296 }; stage.append(layer);
      let front = null, shelf = null, card = null;
      const letters = (s) => s.line.map((x) => ({ fill: 'paper', label: x, pic: l.pics[x - 1] }));
      const paint = (s) => {
        K.clear(layer); const list = letters(s), over = again.over(l, s); front = list.length ? bigEnv(K, list[0]) : null; satchel(K, layer, list, front);
        layer.append(K.rect(12, 118, 336, 100, 'paper-d', 16), K.rect(12, 118, 336, 96, 'paper', 16));
        card = K.tile({ x: 86, y: 165, w: 126, h: 72, fill: 'sage', label: s.mark > 1 ? `1 to ${s.mark}` : s.mark || 'None', sub: s.mark ? 'all done' : 'done yet', size: 24 }); layer.append(card);
        for (let i = 0; i < l.holes; i++) {
          const x = 250 + (i - (l.holes - 1) / 2) * 74, v = s.early[i];
          layer.append(K.circle(x, 156, 27, v ? 'lilac' : 'none', { stroke: 'lilac-d', 'stroke-width': 3, ...(v ? {} : { 'stroke-dasharray': '5 6' }) })); if (v) layer.append(K.text(x, 156, v, { size: 24, weight: 700, fill: 'on' }));
        }
        layer.append(K.text(250, 199, l.holes > 1 ? 'done early' : 'one done early', { size: 15, weight: 500, fill: 'on' }));
        layer.append(K.rect(12, 228, 336, 60, 'well', 14)); shelf = null;
        const gap = Math.min(42, 324 / Math.max(1, s.made.length));
        s.made.forEach((x, i) => { const twice = s.made.indexOf(x) < i, g = K.g(18 + gap * (i + 0.5), 258, twice ? K.rect(-gap / 2 + 1, -26, gap - 2, 52, 'rose', 8) : null, K.art(l.pics[x - 1], 0, twice ? -6 : 0, Math.min(34, gap - 2)), twice ? K.text(0, 16, 'x2', { size: 14, weight: 700, fill: 'on' }) : null); layer.append(g); shelf = g; });
        if (!s.made.length) layer.append(K.text(180, 258, 'Finished jobs', { size: 16, weight: 500, fill: 'soft' }));
        const x = s.line[0], full = x && !isDone(s, x) && x !== s.mark + 1 && s.early.length >= l.holes;
        const spot = (a, fill, art, label, dim) => layer.append(K.tap(K.tile({ x: GO[a], y: 370, w: 106, h: 140, fill, art, artSize: 66, label, size: 17, dim }), () => act(a), label));
        spot('do', 'sky', x ? l.pics[x - 1] : 'star', full ? 'No hole left' : 'Do the job', over || full); spot('sign', 'lilac', 'ticket', 'Only sign', over); spot('later', 'peach', 'bag', 'Send back', over);
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          K.sfx('tap'); const to = a === 'later' ? place(prev.line.length - 2, prev.line.length - 1) : [GO[a], 352];
          layer.append(front); await front.move(...to, 280); paint(s);
          if (a === 'do') { const twice = s.twice > prev.twice; K.sfx(twice ? 'no' : 'good'); await (twice ? shelf.shake(320) : Promise.all([shelf.pop(200), s.mark > prev.mark ? card.pop(200) : K.wait(0)])); }
          else K.sfx(s.missed ? 'no' : 'soft');
          if (again.over(l, s)) await K.wait(300);
          return undefined;
        },
        where: (s, a) => [{ tap: [GO[a], 370] }],
      };
    },

    // 3. Letters as tall as the minutes they take, stacked in lanes under a dashed line.
    (K, stage, l, act) => {
      const m = l.lanes, floor = 392, lw = 300 / m, laneX = (j) => 50 + lw * (j + 0.5), u = Math.min(Math.floor(84 / Math.max(...l.line.map((o) => o.t))), Math.floor((floor - 124) / (l.par + 2))), n = l.line.length, wr = Math.min(42, 262 / (n - 1) - 3), layer = K.g(); stage.append(layer);
      const nth = l.line.map((o, i) => l.line.slice(0, i + 1).filter((q) => q.c === o.c).length), name = (i) => `${NAMES[l.line[i].c]}${nth[i]}`;
      let front = null, tops = [];
      const block = (x, y, w, i, unit, bad) => {
        const { c, t } = l.line[i], h = t * unit - 3, face = w > (bad ? 100 : 60) && h > 14, size = Math.min(34, h + 4);
        return K.g(x, y, K.rect(-w / 2, -h, w, h, deep(FILL[c]), 6), K.rect(-w / 2, -h, w, h - 3, FILL[c], 6, bad ? { stroke: 'bad', 'stroke-width': 3 } : {}), face ? K.person(l.face + c * 7, -w / 2 + 19, -h / 2 - 1, size) : null, K.text(face ? 15 : 0, -h / 2 - 1.5, bad ? `${name(i)} split` : name(i), { size: Math.min(16, Math.max(14, h - 3)), weight: 700, fill: 'on' }));
      };
      const goal = floor - l.par * u, dash = (a, b) => K.line(a, goal, b, goal, 'ink', 2.5, { 'stroke-dasharray': '7 7', 'pointer-events': 'none' });
      const paint = (s) => {
        K.clear(layer); tops = Array(m).fill(null);
        layer.append(K.rect(12, 10, 336, 98, 'sage-d', 16), K.rect(12, 10, 336, 94, 'sage', 16), K.rect(17, 15, 326, 84, 'stage', 12));
        front = null; for (let i = n - 1; i >= s.i; i--) { const k = i - s.i, b = k ? block(75 + (k - 1) * (wr + 3) + wr / 2, 97, wr, i, u * 0.92) : block(46, 97, 46, i, u * 0.92); layer.append(b); if (!k) front = b; }
        for (let j = 0; j < m; j++) {
          const g = K.g(0, 0, K.rect(laneX(j) - lw / 2 + 4, 116, lw - 8, 332, 'well', 14), dash(laneX(j) - lw / 2 + 4, laneX(j) + lw / 2 - 4)), unit = Math.min(u, (floor - 122) / Math.max(1, s.sums[j])); let y = floor;
          s.put.forEach((p, i) => { if (p.j !== j) return; const b = block(laneX(j), y, lw - 18, i, unit, p.bad); g.append(b); tops[j] = b; y -= l.line[i].t * unit; });
          g.append(K.line(laneX(j) - lw / 2 + 10, floor + 2, laneX(j) + lw / 2 - 10, floor + 2, 'soft', 3), K.person(j * 5 + 3, laneX(j) - 25, 421, 40), K.text(laneX(j) + 19, 421, `${s.sums[j]} min`, { size: 16 }));
          layer.append(K.tap(g, () => act(j), `Lane ${j + 1}`));
        }
        layer.append(K.text(28, goal - 9, l.par, { size: 20, weight: 700 }), K.text(28, goal + 10, 'min', { size: 14, weight: 500, fill: 'soft' }));
      };
      return {
        async draw(s, prev, j) {
          if (!prev) return paint(s);
          K.sfx('tap'); layer.append(front); await front.move(laneX(j), floor - Math.min(prev.sums[j] * u, 260), 300); paint(s);
          const bad = s.mixed > prev.mixed; K.sfx(bad ? 'no' : 'place'); await (bad ? tops[j].shake(300) : tops[j].pop(180));
          if (lanes.over(l, s)) { // every desk works up its own lane at once
            const sweep = K.g(0, floor, K.line(54, 0, 346, 0, 'good', 5)); layer.append(sweep); await sweep.move(0, floor - Math.min(270, Math.max(...s.sums) * u), 900); K.sfx('good'); await K.wait(250); sweep.remove();
          }
          return undefined;
        },
        where: (s, j) => [{ tap: [laneX(j), 260] }],
      };
    },

    // 4. A street of doors, a clock, and a tray for what cannot be handed over yet.
    (K, stage, l, act) => {
      const m = l.who.length, hw = 340 / m, w = Math.min(hw - 10, 84), X = (c) => 10 + hw * (c + 0.5), layer = K.g(), slotX = (i) => 226 + (i - (l.tray - 1) / 2) * 78; stage.append(layer);
      const tint = (c) => FILL[c === 4 ? 5 : c]; let front = null, homes = [], aside = [];
      const letter = (x) => ({ fill: tint(l.line[x]), label: NAMES[l.line[x]] });
      const paint = (s, gone) => {
        K.clear(layer); homes = []; aside = []; const over = street.over(l, s), left = []; for (let x = s.i; x < l.line.length; x++) left.push(letter(x));
        front = left.length ? K.tap(bigEnv(K, left[0]), () => act(s.tray.some((x) => l.line[x] === l.line[s.i]) ? 'aside' : `k${l.line[s.i]}`), 'Front letter') : null; satchel(K, layer, left, front);
        l.who.forEach((at, c) => {
          const open = at >= 0 && at <= s.t, f = tint(c), next = !over && l.line[s.i] === c, h = K.g(X(c), 206);
          h.append(K.rect(-hw / 2 + 2, -90, hw - 4, 172, next ? 'butter' : 'well', 14), K.path(`M${-w / 2 - 1} -34L0 -82L${w / 2 + 1} -34Z`, deep(f)), K.path(`M${-w / 2 - 1} -34L0 -82L${w * 0.2} -34Z`, f), K.rect(-w / 2 + 5, -34, w - 10, 92, 'paper', 3), K.text(0, -46, NAMES[c], { size: 19, weight: 700, fill: 'on' }));
          h.append(K.rect(-19, -8, 38, 66, open ? 'butter-d' : deep(f), 4)); if (open) h.append(K.person(c * 5 + l.par, 0, 34, 42)); else h.append(K.circle(12, 32, 2.6, 'paper'), at < 0 ? K.path('M-22 16L22 34M-22 46L22 26', 'none', { stroke: 'peach-d', 'stroke-width': 6 }) : null);
          h.append(K.text(0, -20, open ? 'in' : at < 0 ? 'moved' : `in at ${at}`, { size: 15, weight: 700, fill: 'on' }));
          const got = s.sent.filter((x) => l.line[x] === c).length; for (let k = 0; k < got; k++) h.append(env(K, (k - (got - 1) / 2) * 15, 69, 14, f));
          homes.push(h); layer.append(K.tap(h, () => act(`k${c}`), `Knock at door ${NAMES[c]}`));
        });
        layer.append(K.art('clock', 54, 348, 74), K.text(54, 408, `${s.t} min`, { size: 21, weight: 700 }));
        const box = K.g(0, 0, K.rect(104, 300, 244, 146, 'peach-d', 16), K.rect(104, 300, 244, 141, 'peach', 16), K.text(226, 321, s.tray.length < l.tray ? `Set aside, ${WALK} min` : 'Tray is full', { size: 17, fill: 'on' }));
        for (let i = 0; i < l.tray; i++) box.append(K.rect(slotX(i) - 35, 342, 70, 88, 'peach-d', 10));
        layer.append(K.tap(box, () => act('aside'), 'Set the front letter aside'));
        s.tray.forEach((x, i) => { if (x === gone) return; const c = l.line[x], e = env(K, slotX(i), 386, 62, tint(c), NAMES[c], 22); aside[x] = e; layer.append(K.tap(e, () => act(`k${c}`), `Letter for ${NAMES[c]} in the tray`)); });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          if (a === 'aside') { K.sfx('soft'); layer.append(front); await front.move(slotX(prev.tray.length), 386, 300); return paint(s); }
          const c = Number(a.slice(1)), x = street.next(l, prev, c), e = aside[x] || front, [bx, by] = [e.x0, e.y0], ok = s.sent.length > prev.sent.length; K.sfx('tap'); layer.append(e);
          await e.move(X(c), 236, 280);
          if (!ok) { K.sfx('no'); await homes[c].shake(220); await e.move(bx, by, 160); return paint(s); }
          paint(s); K.sfx('good'); await homes[c].pop(200); if (street.over(l, s)) await K.wait(250);
          return undefined;
        },
        where: (s, a) => [{ tap: a === 'aside' ? [226, 321] : [X(Number(a.slice(1))), 190] }],
      };
    },

    // 5. The ledger page, with cards that hold the total up to one line.
    (K, stage, l, act) => {
      const n = l.lines.length, k = l.cards, top = 100, rh = 348 / (n + 1), Y = (p) => top + rh * (p + 0.5), edge = 346 - k * 68, X = (j) => edge + 10 + 68 * j + 29, layer = K.g(); stage.append(layer);
      const total = (p) => sum(l.lines.slice(0, p)); let cards = [], rows = [];
      const paint = (s, busy) => {
        K.clear(layer); rows = []; cards = []; const over = ledger.over(l, s), ask = l.asks[s.i];
        layer.append(K.person(over ? 3 : ask * 3 + 1, 44, 48, 66), K.rect(88, 16, 258, 64, 'paper-d', 18), K.rect(88, 16, 258, 60, 'paper', 18), K.path('M92 50L76 58L92 64Z', 'paper'), ...(over ? [K.text(217, 46, 'Everyone has an answer.', { size: 19, fill: 'on' })] : [K.text(217, 34, 'What was in the tin', { size: 17, weight: 500, fill: 'on' }), K.text(217, 57, `after line ${ask}?`, { size: 21, weight: 700, fill: 'on' })]));
        layer.append(K.rect(62, top - 2, edge - 62, 352, 'paper-d', 8), K.rect(62, top - 2, edge - 62, 348, 'paper', 8));
        for (let p = 0; p <= n; p++) {
          const row = K.rect(64, Y(p) - rh / 2 + 0.5, edge - 66, rh - 1, !over && p === ask ? 'butter' : 'paper', 3); rows.push(row); layer.append(row);
          if (p) layer.append(K.line(66, Y(p) - rh / 2, edge - 4, Y(p) - rh / 2, 'paper-d', 1.2), K.text(80, Y(p), p, { size: 14, weight: 500, fill: 'on' }), K.text(edge - 14, Y(p), l.lines[p - 1] > 0 ? `+${l.lines[p - 1]}` : `−${-l.lines[p - 1]}`, { size: 17, weight: 700, fill: 'on', anchor: 'end' }));
          else layer.append(K.text((62 + edge) / 2, Y(0), 'empty tin', { size: 14, weight: 500, fill: 'on' }));
        }
        // Who asks when: the numbers in the margin are the order of the questions.
        l.asks.forEach((x, i) => { if (i < s.i) return; const now = i === s.i; layer.append(K.circle(38, Y(x), Math.min(15, rh / 2 - 1.8), now ? 'butter' : 'well', { stroke: now ? 'butter-d' : 'line', 'stroke-width': 1.5 }), K.text(38, Y(x), i + 1, { size: 14, weight: 700, fill: now ? 'on' : 'ink' })); });
        s.at.forEach((p, j) => {
          layer.append(K.line(X(j), Y(0), X(j), Y(n), 'line', 3)); const c = K.tile({ x: X(j), y: Y(p), w: 60, h: 40, fill: 'lilac', label: total(p), size: 20 });
          c.append(K.path('M-30 -7L-38 0L-30 7Z', 'lilac')); cards.push(c); layer.append(over || busy ? c : K.tap(c, () => act(j), `Card with the total after line ${p}`));
        });
      };
      return {
        async draw(s, prev, j) {
          if (!prev) return paint(s);
          const to = l.asks[prev.i], from = prev.at[j] <= to ? prev.at[j] : 0, c = cards[j], pace = Math.min(90, 560 / Math.max(1, to - from));
          if (from !== prev.at[j]) { K.sfx('soft'); c.set({ label: 0 }); await c.move(X(j), Y(0), 180); }
          for (let p = from + 1; p <= to; p++) { rows[p].setAttribute('fill', K.c('butter')); c.set({ label: total(p) }); await c.move(X(j), Y(p), pace); }
          K.sfx('good'); await c.pop(160); paint(s);
          return undefined;
        },
        where: (s, j) => [{ tap: [X(j), Y(s.at[j])] }],
      };
    },
  ];

  ODD.job({
    id: 'mailbags',
    facets: [
      { nudge: (l) => (l.step > 1 ? 'What is still in the bag when the next rush lands?' : 'A quiet hour empties pockets. Must every letter be answered at once?'),
        aha: (l, s) => (s.desks < Math.max(...l.a) ? `${s.desks} ${s.desks === 1 ? 'desk' : 'desks'}, not ${Math.max(...l.a)}. The bag held the rush and the quiet hours emptied it.` : `${s.desks} desks kept up with the rush, then sat idle in the quiet hours.`),
        term: 'Queue as a shock absorber', idea: 'A queue turns a burst into a wait. Workers can then be sized nearer the average than the peak, as long as the queue holds the worst backlog and they catch up afterwards.',
        formula: 'backlog = max(0, backlog + in − out)', use: 'Order emails, image resizing and webhooks go through SQS, RabbitMQ or Kafka, so that a sale does not knock over the service behind them.',
        breaks: 'The age of the oldest message keeps climbing. If arrivals beat the pace on average, a bigger queue only delays the overflow. Compare arrival rate with processing rate first.' },
      { nudge: (l) => (l.step > 1 ? 'A number far ahead keeps its hole for a long time.' : 'Look at the number, not the picture. Is it on your card?'),
        aha: (l, s) => (s.twice ? `${s.twice} ${s.twice === 1 ? 'job was' : 'jobs were'} done twice. The number was already marked as done.` : `${l.line.length} letters came for ${l.n} jobs. The numbers told you which ones were repeats.`),
        term: 'At-least-once delivery with deduplication', idea: 'When a receipt is lost, the sender cannot tell whether the message arrived, so it sends again. The receiver records each ID it has handled, skips repeats, and still acknowledges them.',
        formula: 'sent ≥ 1 time, applied 1 time', use: 'Idempotency keys at Stripe, SQS standard queues, webhook handlers. TCP keeps one number, "received up to here", plus the pieces that arrived early.',
        breaks: 'Customers are charged twice after a timeout. Check that the retry reuses the same ID, and that the ID is saved in the same transaction as the work.' },
      { nudge: (l) => (l.step > 1 ? 'Add up each person’s letters before you choose their lane.' : 'Where is that person’s earlier letter? Another lane could be quicker.'),
        aha: (l, s) => (s.mixed ? `Finished, but ${s.mixed} ${s.mixed === 1 ? 'letter' : 'letters'} could overtake an earlier one from the same person.` : `${l.people} people, ${l.lanes} lanes. Each person kept to one lane, so nothing could overtake.`),
        term: 'Partitioning by key', idea: 'Messages with the same key always go to the same partition and are handled one after another. Different keys can run in parallel. Order holds inside a partition, never across partitions.',
        formula: 'partition = hash(key) mod partitions', use: 'Kafka partitions, Kinesis shards and SQS FIFO message groups, usually keyed by account or order ID.',
        breaks: 'One partition lags while the rest sit idle: a hot key. More partitions will not split that key, and they move other keys around. Count messages per key first.' },
      { nudge: (l) => (l.step > 1 ? 'Is the wait at this door shorter than the walks it would save?' : 'That door opens later. Who behind could be served before then?'),
        aha: (l, s) => (s.asides && s.t > l.par ? `All done, with ${s.t - l.par} more ${s.t - l.par === 1 ? 'minute' : 'minutes'} at shut doors or on walks than needed.` : s.asides ? `You set ${s.asides} aside instead of standing at a shut door. ${s.sent.length} letters got through.` : 'Every door opened in the end, but the whole bag waited each time.'),
        term: 'Dead letter queue', idea: 'A message that keeps failing blocks everything behind it. Retry a few times with growing gaps, then move it to a side queue for a person to look at, so the rest can carry on.',
        formula: 'after N failed tries → set aside', use: 'SQS redrive policies with a maximum receive count, RabbitMQ dead letter exchanges, and the dead or failed job lists in Sidekiq and BullMQ.',
        breaks: 'The side queue fills up and nobody looks, so alert on its size. If order matters, later messages for the same customer must wait too, or they overtake.' },
      { nudge: (l) => (l.step ? 'Who asks next, and which card will they want left where it is?' : 'A card already holds the total up to its line.'),
        aha: (l, s) => (s.read < sum(l.asks) ? `${s.read} lines read instead of ${sum(l.asks)}. Cards were rewritten, but no line was ever rubbed out.` : `${s.read} lines read. Every answer started again from the empty tin.`),
        term: 'Event sourcing with snapshots', idea: 'Store every change as a new line and never edit old ones. Any past state is the last snapshot before it plus the lines since. Snapshots are only a shortcut and can be rebuilt.',
        formula: 'state(t) = snapshot(s) + events from s to t', use: 'Bank ledgers, audit trails, database write-ahead logs with checkpoints, and the changelogs that Kafka Streams uses to rebuild its state.',
        breaks: 'Loading gets slower every month: too few snapshots. If a rebuilt total is wrong, look for an edited old event or changed handler code. Correct mistakes with a new event.' },
    ],
    goal: (l) => ['Answer every letter and spend little. A desk answers one an hour.', 'Lost receipts make letters come again. Do each numbered job once.', 'Lanes race. Keep each person’s letters in order and finish by the dashed line.',
      'Deliver all you can. A knock takes 1 minute, the tray takes 2.', 'Send a card down to each answer. Read as few lines as you can.'][l.facet],
    make: (rng, facet, step) => ({ ...GAMES[facet].make(rng, step), facet, step }),
    init: (l) => GAMES[l.facet].init(l),
    act: (l, s, a) => GAMES[l.facet].act(l, s, a),
    status: (l, s) => GAMES[l.facet].status(l, s),
    solve(l, s = this.init(l)) { return GAMES[l.facet].solve(l, s); },
    naive: (l) => GAMES[l.facet].naive(l),
    view: (K, stage, l, act) => views[l.facet](K, stage, l, act),
  });
}
})();
