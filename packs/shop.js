// Workshop
(() => {
// Office Move: people talk to each other, and walls, stairs and long walks make talking expensive.
{
  const { ODD } = globalThis;
  const range = (n) => Array.from({ length: n }, (_, i) => i), sum = (a) => a.reduce((x, y) => x + y, 0);
  const coins = (extra) => (extra <= 0 ? 3 : extra <= 1 ? 2 : 1);
  const word = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const pop = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; };
  // The size of the smallest set of 0..n-1 that works, and how many sets of that size do.
  const smallest = (n, ok, top) => {
    for (let k = 0; k <= top; k++) { let count = 0; const go = (from, left, m) => { if (!left) { if (ok(m)) count++; return; } for (let i = from; i <= n - left; i++) go(i + 1, left - 1, m | (1 << i)); }; go(0, k, 0); if (count) return { k, count }; }
    return { k: Infinity, count: 0 };
  };
  // Takes links away at random, while everything stays joined.
  const joined = (links, n) => { const g = range(n), f = (i) => (g[i] === i ? i : (g[i] = f(g[i]))); links.forEach((k) => { g[f(k.a)] = f(k.b); }); return g.every((_, i) => f(i) === f(0)); };
  const thin = (rng, links, n, keep) => { let out = links; for (const k of rng.shuffle(links)) { if (out.length <= keep) break; const less = out.filter((x) => x !== k); if (joined(less, n)) out = less; } return out; };
  // Seats placed so that a line between any two of them never runs through a third.
  const SEATS = {
    '2x3': [[44, 178], [172, 78], [316, 154], [44, 341], [188, 416], [316, 318]],
    '2x4': [[59, 180], [120, 89], [210, 78], [276, 138], [46, 416], [147, 356], [246, 416], [314, 361]],
    '3x3': [[61, 78], [210, 115], [290, 86], [83, 263], [175, 279], [314, 229], [47, 392], [199, 418], [278, 369]],
    '3x2': [[63, 80], [216, 84], [46, 279], [314, 217], [144, 412], [297, 416]],
    '4x2': [[123, 97], [225, 96], [48, 182], [307, 182], [55, 292], [314, 313], [151, 387], [252, 389]],
  };
  // A line with an arrow head at its far end. Both ends stop short of the pieces.
  const arrow = (K, a, b, { stroke, w = 5, dash, from = 30, to = 32 }) => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, x = b[0] - ux * to, y = b[1] - uy * to, h = 13;
    return K.el('g', {}, K.line(a[0] + ux * from, a[1] + uy * from, x - ux * h, y - uy * h, stroke, w, dash ? { 'stroke-dasharray': dash } : {}),
      K.path(`M${x} ${y}L${x - ux * h * 1.35 - uy * 9} ${y - uy * h * 1.35 + ux * 9}L${x - ux * h * 1.35 + uy * 9} ${y - uy * h * 1.35 - ux * 9}Z`, stroke));
  };

  // ---- 1 and 4. Swap people between rooms, or between floors. ----
  const roomsOf = (l, s) => { const out = []; s.sit.forEach((p, i) => { out[p] = Math.floor(i / l.per); }); return out; };
  // Side by side, a talk costs when it crosses a wall. On floors, a request costs when it has to climb.
  const trouble = (l, r) => { let t = 0; for (const k of l.links) if (l.facet === 0 ? r[k.a] !== r[k.b] : r[k.a] > r[k.b]) t += k.w; return t; };
  const ALL = {}; // every way to fill the rooms
  const fills = (R, per) => {
    const key = `${R}x${per}`; if (ALL[key]) return ALL[key];
    const all = [], fill = (r, free) => { if (r.length === R * per) { all.push(r); return; } for (let k = 0; k < R; k++) if (free[k]) { const f = free.slice(); f[k]--; fill([...r, k], f); } };
    fill([], range(R).map(() => per)); return (ALL[key] = all);
  };
  const MAPS = new WeakMap(); // for every seating, the fewest swaps to the best one
  const swapsLeft = (l, only = 0) => { // `only`: stop early unless exactly this many seatings are the best
    let m = MAPS.get(l); if (m) return m;
    const R = l.rooms, n = R * l.per, pow = range(n).map((i) => R ** i), all = fills(R, l.per), cost = all.map((r) => trouble(l, r)), best = cost.reduce((a, b) => Math.min(a, b));
    const code = (r) => { let c = 0; for (let i = 0; i < n; i++) c += r[i] * pow[i]; return c; };
    let edge = all.filter((_, i) => cost[i] === best); if (only && edge.length !== only) return null;
    const far = new Int8Array(R ** n).fill(-1); edge.forEach((r) => { far[code(r)] = 0; });
    for (let d = 1; edge.length; d++) {
      const next = [];
      for (const r of edge) { const c = code(r); for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (r[p] === r[q]) continue; const c2 = c + (r[q] - r[p]) * (pow[p] - pow[q]); if (far[c2] >= 0) continue; far[c2] = d; const t = r.slice(); t[p] = r[q]; t[q] = r[p]; next.push(t); } }
      edge = next;
    }
    m = { all, best, left: (r) => far[code(r)] }; MAPS.set(l, m); return m;
  };
  const swapped = (r, p, q) => { const t = r.slice(); t[p] = r[q]; t[q] = r[p]; return t; };
  const pairs = (r) => { const out = []; r.forEach((a, p) => r.forEach((b, q) => { if (q > p && a !== b) out.push([p, q]); })); return out; };
  const seating = {
    make(rng, step, facet) {
      const floors = facet === 3, [R, per] = (floors ? [[3, 2], [4, 2], [3, 3], [3, 3]] : [[2, 3], [2, 4], [3, 3], [3, 3]])[step], n = R * per, want = (floors ? [2, 3, 3, 3] : [1, 2, 3, 3])[step];
      for (;;) {
        const home = []; rng.shuffle(range(n)).forEach((p, i) => { home[p] = Math.floor(i / per); });
        const links = [], add = (a, b, w) => { if (a !== b && !links.some((k) => (k.a === a && k.b === b) || (k.a === b && k.b === a))) links.push({ a, b, w }); };
        if (!floors) {
          for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (home[a] === home[b] && rng.chance(per === 4 ? 0.75 : step === 3 ? 0.8 : 0.88)) add(a, b, step === 3 ? rng.int(1, 2) : 1);
          const inside = links.length, extra = [1, 3, 4, 4][step];
          for (let k = 0; links.length < inside + extra && k < 60; k++) { const a = rng.int(0, n - 1), b = rng.int(0, n - 1); if (home[a] !== home[b]) add(a, b, step === 3 ? rng.int(1, 2) : 1); }
        } else {
          if (step === 3) { const f = rng.int(0, 2), ring = range(n).filter((p) => home[p] === f); ring.forEach((p, i) => links.push({ a: p, b: ring[(i + 1) % 3], w: 1 })); }
          const many = [6, 9, 10, 11][step];
          for (let k = 0; links.length < many && k < 90; k++) { const a = rng.int(0, n - 1), b = rng.int(0, n - 1); if (home[a] < home[b] && (home[b] - home[a] === 1 || rng.chance(0.3))) add(a, b, 1); }
        }
        if (range(n).some((p) => !links.some((k) => k.a === p || k.b === p))) continue;
        const l = { facet, rooms: R, per, links, who: rng.int(0, 90), ring: floors && step === 3 }, map = swapsLeft(l, floors ? 0 : [0, 1, 2, 6][R]); if (!map) continue; // one clear way to group them
        const starts = map.all.filter((r) => (step > 1 ? map.left(r) >= want : map.left(r) === want)); if (!starts.length) continue;
        for (let k = 0; k < 60; k++) {
          const r = rng.pick(starts), start = range(R).flatMap((room) => rng.shuffle(range(n).filter((p) => r[p] === room)));
          l.start = start; l.aim = map.best; l.par = map.left(r);
          if (trouble(l, r) - map.best < 2 || (step && this.naive(l).length <= l.par)) continue;
          return { ...l };
        }
      }
    },
    init: (l) => ({ sit: l.start, used: 0 }),
    act(l, s, a) { // a is the two people who change places
      if (!Array.isArray(a)) return s;
      const r = roomsOf(l, s), [p, q] = a; if (r[p] === undefined || r[q] === undefined || r[p] === r[q] || trouble(l, r) <= l.aim) return s;
      return { sit: s.sit.map((x) => (x === p ? q : x === q ? p : x)), used: s.used + 1 };
    },
    status(l, s) {
      const left = swapsLeft(l).left(roomsOf(l, s)), over = left === 0;
      return { over, won: over, tips: coins(s.used + left - l.par), text: `${word(s.used, 'swap')}, best is ${l.par}` };
    },
    solve(l, s) {
      const map = swapsLeft(l), moves = []; let r = roomsOf(l, s);
      while (map.left(r)) { const k = pairs(r).find(([p, q]) => map.left(swapped(r, p, q)) === map.left(r) - 1); moves.push(k); r = swapped(r, ...k); }
      return moves;
    },
    // Always the swap that helps most right now. When nothing helps any more, start thinking.
    naive(l) {
      const moves = []; let s = this.init(l);
      for (;;) {
        const r = roomsOf(l, s), now = trouble(l, r); if (now <= l.aim) return moves;
        const k = pairs(r).map((x) => [trouble(l, swapped(r, ...x)), x]).sort((a, b) => a[0] - b[0])[0];
        if (k[0] >= now) return [...moves, ...this.solve(l, s)];
        moves.push(k[1]); s = this.act(l, s, k[1]);
      }
    },
    view(K, stage, l, act) {
      const floors = l.facet === 3, seat = SEATS[`${l.rooms}x${l.per}`], n = seat.length, size = l.per === 3 && l.rooms === 3 ? 54 : l.rooms === 4 ? 58 : 64, H = (408 - (l.rooms - 1) * 8) / l.rooms, top = (r) => 44 + r * (H + 8);
      const back = K.g(), head = K.g(), lines = K.g(), room = K.g(); stage.append(back, head, lines, room);
      range(l.rooms).forEach((r) => back.append(K.rect(10, top(r), 340, H, 'well', 10)));
      back.append(K.rect(10, 44, 340, 408, 'none', 10, { stroke: floors ? 'peach-d' : 'lilac-d', 'stroke-width': 5 }));
      range(l.rooms - 1).forEach((r) => back.append(K.rect(10, top(r + 1) - 9, 340, 10, floors ? 'peach-d' : 'lilac-d', 2)));
      let now = null, sel = null, busy = false; const at = (p) => seat[now.sit.indexOf(p)], room0 = (p) => Math.floor(now.sit.indexOf(p) / l.per);
      const pick = (p) => { if (sel !== null) people[sel].set({ mark: undefined }); sel = p; if (p !== null) { people[p].set({ mark: 'pick' }); K.sfx('tap'); } };
      const people = range(n).map((p) => {
        const t = K.tile({ w: size, h: size, r: 16, fill: 'paper' }); t.append(K.person(l.who + p, 0, 1, size - 10)); room.append(t);
        return K.drag(t, { label: `Person ${p + 1}`,
          zones: () => range(n).filter((q) => q !== p).map((q) => ({ id: q, x: at(q)[0], y: at(q)[1], w: size, h: size })),
          onDrop: (q) => { if (busy || room0(p) === room0(q)) return false; act([p, q]); return true; },
          onTap: () => { if (busy) return; if (sel === null || (sel !== p && room0(sel) === room0(p))) pick(p); else if (sel === p) pick(null); else act([sel, p]); } });
      });
      const paint = (s) => {
        const r = roomsOf(l, s); K.clear(lines); K.clear(head);
        const bad = trouble(l, r);
        head.append(K.text(180, 21, floors ? `${word(bad, 'request')} ${bad === 1 ? 'goes' : 'go'} up, none should` : `${word(bad, 'talk')} through walls, ${l.aim} is fine`, { size: 19, weight: 700 }));
        for (const k of l.links) {
          const a = at(k.a), b = at(k.b);
          if (floors) { const up = r[k.a] > r[k.b]; lines.append(arrow(K, a, b, { stroke: up ? 'rose-d' : 'sage-d', w: up ? 6 : 5, dash: up ? '7 9' : undefined, from: size / 2 - 2, to: size / 2 + 3 })); continue; }
          const cut = r[k.a] !== r[k.b], w = [0, 5, 11][k.w]; lines.append(K.line(...a, ...b, cut ? 'rose-d' : 'sage-d', w, cut ? { 'stroke-dasharray': k.w > 1 ? '9 15' : '7 9' } : {})); // twice the talk, twice the line
        }
      };
      return {
        async draw(s, prev, a) {
          const was = now; now = s; pick(null);
          if (!prev || !was) { s.sit.forEach((p, i) => people[p].at(...seat[i])); return paint(s); }
          busy = true; K.sfx('whoosh'); lines.fade(0.12, 100); room.append(people[a[1]], people[a[0]]);
          await Promise.all(a.map((p) => people[p].move(...at(p), 300)));
          paint(s); lines.fade(1, 140);
          const d = trouble(l, roomsOf(l, prev)) - trouble(l, roomsOf(l, s)), [x, y] = at(a[0]); K.sfx(d > 0 ? 'good' : 'soft');
          if (d) K.float(stage, x, y - 30, d > 0 ? `${d} fewer` : `${-d} more`);
          await K.wait(160); busy = false;
          return undefined;
        },
        where: (s, a) => a.map((p) => ({ tap: seat[s.sit.indexOf(p)] })),
      };
    },
  };

  // ---- 2. One desk between many callers and many things. ----
  // Callers are numbered from 0, then the desk, then the things.
  const has = (s, a, b) => s.lines.some((k) => k[0] === a && k[1] === b);
  const met = (l, s, c, t) => { const d = l.wants.length; return has(s, c, d + 1 + t) || (has(s, c, d) && has(s, d, d + 1 + t)); };
  const wire = (l, s) => { // the fewest lines still to lay: try every choice of who and what goes through the desk
    const m = l.wants.length, k = l.things.length, need = l.wants.map((w, c) => w.reduce((x, t) => (has(s, c, m + 1 + t) ? x : x | (1 << t)), 0)); let inn = 0, out = 0;
    for (const [a, b] of s.lines) { if (b === m) inn |= 1 << a; if (a === m) out |= 1 << (b - m - 1); }
    let best = 99, C = 0, D = 0;
    for (let x = 0; x < 1 << m; x++) if ((x & inn) === inn) for (let y = 0; y < 1 << k; y++) if ((y & out) === out) { let c = pop(x & ~inn) + pop(y & ~out); for (let i = 0; i < m; i++) c += pop(need[i] & ~((x >> i) & 1 ? y : 0)); if (c < best) { best = c; C = x; D = y; } }
    return [...range(m).filter((i) => ((C & ~inn) >> i) & 1).map((i) => [i, m]), ...range(k).filter((t) => ((D & ~out) >> t) & 1).map((t) => [m, m + 1 + t]),
      ...range(m).flatMap((i) => range(k).filter((t) => ((need[i] & ~((C >> i) & 1 ? D : 0)) >> t) & 1).map((t) => [i, m + 1 + t]))];
  };
  const desk = {
    make(rng, step) {
      const [m, k, low, high] = [[3, 3, 9, 9], [3, 4, 10, 11], [4, 4, 9, 11], [4, 5, 12, 14]][step];
      for (;;) {
        const want = rng.int(low, high), all = rng.shuffle(range(m * k)).slice(0, want), wants = range(m).map((c) => range(k).filter((t) => all.includes(c * k + t)));
        const l = { wants, things: rng.sample(['key', 'letter', 'camera', 'cup', 'book', 'umbrella', 'radio', 'clock'], k), who: rng.int(0, 90), laid: [] };
        if (wants.some((w) => !w.length) || range(k).some((t) => !wants.some((w) => w.includes(t)))) continue;
        if (step === 3) l.laid = rng.sample(this.naive(l), 2); // two old lines are there already
        l.par = wire(l, this.init(l)).length;
        // The plan that would be best without the old lines must cost more.
        if (step === 3 && wire(l, { lines: [] }).filter((a) => !has({ lines: l.laid }, ...a)).length <= l.par) continue;
        // Later on, neither a line for each errand nor everything through the desk is the best.
        if (l.par >= want - l.laid.length - 1 || (step > 1 && l.par >= m + k)) continue;
        return l;
      }
    },
    init: (l) => ({ lines: l.laid }),
    act(l, s, a) {
      if (!Array.isArray(a) || has(s, a[0], a[1])) return s;
      const d = l.wants.length, [x, y] = a, ok = (x >= 0 && x < d && y === d) || (x === d && y > d && y <= d + l.things.length) || (x >= 0 && x < d && y > d && l.wants[x].includes(y - d - 1));
      return ok && !this.status(l, s).over ? { lines: [...s.lines, [x, y]] } : s;
    },
    status(l, s) {
      const more = wire(l, s).length, over = more === 0, used = s.lines.length - l.laid.length;
      return { over, won: over, tips: coins(used + more - l.par), text: `${word(used, l.laid.length ? 'new line' : 'line')}, best is ${l.par}` };
    },
    solve: (l, s) => wire(l, s),
    naive: (l) => l.wants.flatMap((w, c) => w.map((t) => [c, l.wants.length + 1 + t])).filter((a) => !has({ lines: l.laid }, ...a)),
    view(K, stage, l, act) {
      const m = l.wants.length, k = l.things.length, h = Math.min(128, 436 / m - 12), kh = Math.min(100, 436 / k - 12), MID = 230;
      const spot = (i) => (i < m ? [74, 12 + (436 / m) * (i + 0.5)] : i === m ? [205, MID] : [316, 12 + (436 / k) * (i - m - 0.5)]);
      const lines = K.g(), pieces = K.g(); stage.append(lines, pieces);
      let sel = null, busy = false;
      const ok = (a, b) => { const [x, y] = a < b ? [a, b] : [b, a]; return x !== y && (y === m ? x < m : x === m ? y > m : x < m && y > m && l.wants[x].includes(y - m - 1)); };
      const pick = (i) => { if (sel !== null) all[sel].set({ mark: undefined }); sel = i; if (i !== null) { all[i].set({ mark: 'pick' }); K.sfx('tap'); } };
      const all = range(m + 1 + k).map((i) => {
        const [x, y] = spot(i), t = i < m ? K.tile({ x, y, w: 128, h, fill: 'paper', r: 14 }) : i === m ? K.tile({ x, y, w: 68, h: 118, fill: 'lilac', art: 'bell', label: 'Desk', size: 18, artSize: 48, r: 14 }) : K.tile({ x, y, w: 68, h: kh, fill: 'peach', art: l.things[i - m - 1], artSize: Math.min(54, kh - 14), r: 14 });
        if (i < m) t.append(K.person(l.who + i * 5, -35, 0, 52));
        pieces.append(t); if (i < m) { t.bag = K.g(); t.append(t.bag); }
        const home = () => t.at(x, y);
        return K.drag(t, { label: i < m ? `Caller ${i + 1}` : i === m ? 'Desk' : `Shelf with a ${l.things[i - m - 1]}`,
          zones: () => range(m + 1 + k).filter((j) => ok(i, j)).map((j) => ({ id: j, x: spot(j)[0], y: spot(j)[1], w: j < m ? 128 : 68, h: j < m ? h : j === m ? 118 : kh })),
          onDrop: (j) => { if (busy) return false; home(); act(i < j ? [i, j] : [j, i]); return true; },
          onTap: () => { if (busy) return; if (sel === null) pick(i); else if (sel === i) pick(null); else if (ok(sel, i)) act(sel < i ? [sel, i] : [i, sel]); else pick(i); } });
      });
      const road = ([a, b], i) => {
        const p = spot(a), q = spot(b), x1 = p[0] + (a < m ? 64 : 34), x2 = q[0] - 34, straight = b === m || a === m;
        if (straight) { const y1 = a === m ? MID + (q[1] - MID) * 0.2 : p[1], y2 = b === m ? MID + (p[1] - MID) * 0.2 : q[1]; return K.path(`M${x1} ${y1}L${x2} ${y2}`, 'none', { stroke: 'lilac-d', 'stroke-width': 7, 'stroke-linecap': 'round' }); }
        // A direct line that would run into the desk goes over or under it, each caller on a track of its own.
        const mid = (p[1] + q[1]) / 2, near = [0.2, 0.73].map((t) => p[1] + (q[1] - p[1]) * t), hits = Math.max(...near) > MID - 68 && Math.min(...near) < MID + 68, y = MID + (mid < MID || (mid === MID && a % 2) ? -1 : 1) * (72 + a * 9);
        return K.path(hits ? `M${x1} ${p[1]}C168 ${p[1]} 140 ${y} 172 ${y}H238C268 ${y} 248 ${q[1]} ${x2} ${q[1]}` : `M${x1} ${p[1]}L${x2} ${q[1]}`, 'none', { stroke: i < l.laid.length ? 'soft' : 'peach-d', 'stroke-width': 5, 'stroke-linecap': 'round' });
      };
      const paint = (s) => {
        K.clear(lines); const roads = s.lines.map((a, i) => { const g = K.g(0, 0, road(a, i)); lines.append(g); return g; });
        l.wants.forEach((w, c) => {
          const bag = all[c].bag, rows = Math.ceil(w.length / 2), gap = Math.min(34, (h - 2) / rows); K.clear(bag);
          w.forEach((t, j) => {
            const got = met(l, s, c, t), wide = Math.min(2, w.length - Math.floor(j / 2) * 2), x = 27 + ((j % 2) - (wide - 1) / 2) * 34, y = (Math.floor(j / 2) - (rows - 1) / 2) * gap;
            bag.append(K.circle(x, y, 15, got ? 'sage' : 'paper', { stroke: got ? 'sage-d' : 'line', 'stroke-width': 2 })); const pic = K.art(l.things[t], x, y, 24); pic.style.opacity = got ? 0.45 : 1; bag.append(pic);
            if (got) bag.append(K.path(`M${x - 6} ${y}l4.500 5 8-9.500`, 'none', { stroke: 'on', 'stroke-width': 3.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
          });
        });
        return roads;
      };
      return {
        async draw(s, prev) {
          pick(null); const roads = paint(s); all.forEach((t, i) => t.at(...spot(i))); if (!prev) return;
          busy = true; K.sfx('place'); const count = (x) => sum(l.wants.map((w, c) => w.filter((t) => met(l, x, c, t)).length)), won = count(s) - count(prev);
          await roads[roads.length - 1].enter(200);
          if (won) { K.sfx('good'); await Promise.all(l.wants.map((w, c) => (w.some((t) => met(l, s, c, t) && !met(l, prev, c, t)) ? all[c].bag.pop(220) : null))); }
          busy = false;
        },
        where: (s, a) => a.map((i) => ({ tap: i < m ? [spot(i)[0] - 30, spot(i)[1]] : spot(i) })),
      };
    },
  };

  // ---- 3. Turn an arrow round with an agreed form. ----
  const bits = (list) => list.reduce((m, e) => m | (1 << e), 0);
  const free = (l, m) => { // who can move, in order: a team goes once everyone it waits for has gone
    const gone = []; for (;;) { const t = range(l.spots.length).find((v) => !gone.includes(v) && l.waits.every(([a, b], e) => a !== v || (m >> e) & 1 || gone.includes(b))); if (t === undefined) return gone; gone.push(t); }
  };
  const open = (l, m) => { // true when everybody can go
    const n = l.spots.length, all = (1 << n) - 1; let gone = 0;
    for (let more = true; more;) { more = false; for (let v = 0; v < n; v++) { if ((gone >> v) & 1) continue; let ok = true; for (let e = 0; e < l.waits.length; e++) { const k = l.waits[e]; if (k[0] === v && !((m >> e) & 1) && !((gone >> k[1]) & 1)) { ok = false; break; } } if (ok) { gone |= 1 << v; more = true; } } }
    return gone === all;
  };
  const PLANS = new WeakMap(); // fewest forms still needed, for every set of forms already agreed
  const formsLeft = (l) => {
    let t = PLANS.get(l); if (t) return t;
    const E = l.waits.length; t = new Int8Array(1 << E);
    for (let m = (1 << E) - 1; m >= 0; m--) { if (open(l, m)) continue; let b = 99; for (let e = 0; e < E; e++) if (!((m >> e) & 1)) b = Math.min(b, t[m | (1 << e)]); t[m] = b + 1; }
    PLANS.set(l, t); return t;
  };
  const ring = (l, m) => { // the first circle found, as a list of arrows
    const walk = (v, seen, path) => { for (let e = 0; e < l.waits.length; e++) { const [a, b] = l.waits[e]; if (a !== v || (m >> e) & 1) continue; const at = seen.indexOf(b); if (at >= 0) return [...path, e].slice(at); const r = walk(b, [...seen, b], [...path, e]); if (r) return r; } return null; };
    for (let v = 0; v < l.spots.length; v++) { const r = walk(v, [v], []); if (r) return r; } return null;
  };
  const middle = (l, e) => { const [a, b] = l.waits[e].map((v) => l.spots[v]); return [(a.x + b.x) / 2, (a.y + b.y) / 2]; };
  const forms = {
    make(rng, step) {
      const [n, links, par] = [[4, 4, 1], [5, 7, 1], [6, 8, 2], [7, 10, 2]][step];
      for (;;) {
        const near = () => rng.int(-14, 14), four = [[180, 62], [296, 230], [180, 396], [64, 230]].map(([x, y]) => ({ x: x + near(), y: y + near() }));
        const p = n === 4 ? { spots: four, links: [[0, 1], [1, 2], [2, 3], [3, 0], [1, 3]].map(([a, b]) => ({ a, b, len: 200 })) } : ODD.plan(rng, { n, links: 99, cols: n < 7 ? 2 : 3, x: n < 7 ? 66 : 48, y: 46, w: n < 7 ? 228 : 264, h: 366, jitter: 0.6 }), S = p.spots.map(({ x, y }) => ({ x, y })), good = [];
        // Keep the roads that leave room for a form in the middle.
        for (const k of p.links) { const x = (S[k.a].x + S[k.b].x) / 2, y = (S[k.a].y + S[k.b].y) / 2; if (k.len >= 94 && S.every((q) => Math.hypot(q.x - x, q.y - y) >= 47) && good.every((g) => Math.hypot(g.x - x, g.y - y) >= 40)) good.push({ ...k, x, y }); }
        if (good.length < links || !joined(good, n)) continue;
        for (let k = 0; k < 40; k++) {
          const l = { spots: S, waits: thin(rng, good, n, links).map((q) => (rng.chance(0.5) ? [q.a, q.b] : [q.b, q.a])), who: rng.int(0, 90) };
          if (open(l, 0) || n - free(l, 0).length < 3 || (step && this.naive(l).length <= par)) continue;
          const few = smallest(links, (m) => open(l, m), par); if (few.k !== par || (step === 3 && few.count > 1)) continue;
          l.par = par; return l;
        }
      }
    },
    init: () => ({ got: [] }),
    act: (l, s, e) => (!(e >= 0 && e < l.waits.length) || s.got.includes(e) || formsLeft(l)[bits(s.got)] === 0 ? s : { got: [...s.got, e] }),
    status(l, s) {
      const more = formsLeft(l)[bits(s.got)], over = more === 0;
      return { over, won: over, tips: coins(s.got.length + more - l.par), text: `${word(s.got.length, 'form')}, best is ${l.par}` };
    },
    solve(l, s) {
      const t = formsLeft(l), moves = []; let m = bits(s.got);
      while (t[m]) { const e = range(l.waits.length).find((x) => !((m >> x) & 1) && t[m | (1 << x)] === t[m] - 1); moves.push(e); m |= 1 << e; }
      return moves;
    },
    // Find a circle, open it at its first arrow, look for the next circle.
    naive(l) { const moves = []; for (let r = ring(l, 0); r; r = ring(l, bits(moves))) moves.push(r[0]); return moves; },
    view(K, stage, l, act) {
      const lines = K.g(), knobs = K.g(), teams = K.g(), size = l.spots.length < 6 ? 68 : 60; stage.append(lines, knobs, teams);
      const pos = (v) => [l.spots[v].x, l.spots[v].y], folk = l.spots.map((p, v) => { const t = K.tile({ x: p.x, y: p.y, w: size, h: size, r: 16, fill: 'paper' }), who = K.person(l.who + v, 0, 1, size - 12), tag = K.g(size / 2 - 5, -size / 2 + 5); t.append(who, tag); t.tag = tag; teams.append(t); return t; });
      const knob = l.waits.map((_, e) => { const g = K.g(...middle(l, e)); knobs.append(g); return K.tap(g, () => act(e), 'Put an agreed form here'); });
      const paint = (s, upto = 99) => {
        const go = free(l, bits(s.got)); K.clear(lines);
        l.waits.forEach(([a, b], e) => {
          const on = s.got.includes(e), stuck = !on && !go.includes(a) && !go.includes(b), rim = size / 2 + 5, g = knob[e], M = middle(l, e); K.clear(g);
          if (on) lines.append(arrow(K, pos(a), M, { stroke: 'sage-d', from: rim - 8, to: 20 }), arrow(K, pos(b), M, { stroke: 'sage-d', from: rim - 8, to: 20 }));
          else lines.append(arrow(K, pos(a), pos(b), { stroke: stuck ? 'rose-d' : 'sage-d', w: 6, from: rim - 8, to: rim }));
          g.append(K.circle(0, 0, 21, 'transparent'));
          if (on) g.append(K.rect(-15, -17, 32, 38, 'butter-d', 5), K.rect(-16, -19, 32, 38, 'butter', 5), K.rect(-10, -12, 20, 4, 'on', 1), K.rect(-10, -4, 20, 3, 'butter-d', 1), K.path('M-9 9q4-7 8 0t9-2', 'none', { stroke: 'on', 'stroke-width': 2.4, 'stroke-linecap': 'round' }));
          else g.append(K.rect(-10, -12, 20, 24, 'paper', 4, { stroke: 'line', 'stroke-width': 2 }), K.path('M-5-5H5M-5 0H5M-5 5H2', 'none', { stroke: 'line', 'stroke-width': 2 }));
        });
        folk.forEach((t, v) => {
          const n = go.indexOf(v), ok = n >= 0 && n < upto; t.set({ fill: ok ? 'sage' : 'paper' }); K.clear(t.tag);
          t.tag.append(K.circle(0, 0, 13, ok ? 'on' : 'rose'), ok ? K.text(0, 0, n + 1, { size: 15, weight: 700, fill: 'paper' }) : K.path('M-4-5V5M4-5V5', 'none', { stroke: 'on', 'stroke-width': 3.6, 'stroke-linecap': 'round' }));
        });
        return go;
      };
      return {
        async draw(s, prev, e) {
          if (!prev) { paint(s); return; }
          const was = free(l, bits(prev.got)).length, all = free(l, bits(s.got)).length; K.sfx('place');
          paint(s, was); await knob[e].pop(200);
          for (let k = was + 1; k <= all; k++) { const go = paint(s, k); K.sfx('tap'); await folk[go[k - 1]].pop(110); }
          if (all === was) { const [x, y] = middle(l, e); K.float(stage, x, y - 20, 'still stuck'); await K.wait(200); } else K.sfx('good');
          paint(s);
        },
        where: (s, e) => [{ tap: middle(l, e) }],
      };
    },
  };

  // ---- 5. The notice board. ----
  const readers = (l, how) => range(l.people).filter((p) => l.news.some((w, j) => how[j] === 'pin' && w.to.includes(p)));
  const walks = (l, how, stop = Infinity) => { let read = 0, c = 0; for (let j = 0; j < how.length && c < stop; j++) { const { to } = l.news[j]; if (how[j] === 'pin') { c++; for (const p of to) read |= 1 << p; } else if (how[j] === 'walk') c += to.length; } return c + pop(read); };
  const plan = (l, how) => { // try every way to finish from here
    const open = range(l.news.length).filter((j) => !how[j]), t = how.slice(); let best = { cost: Infinity };
    for (let m = 0; m < 1 << open.length; m++) { open.forEach((j, i) => { t[j] = (m >> i) & 1 ? 'pin' : 'walk'; }); const c = walks(l, t, best.cost); if (c < best.cost) best = { cost: c, how: t.slice() }; }
    return best;
  };
  const board = {
    make(rng, step) {
      const [m, people] = [[3, 4], [5, 5], [6, 6], [7, 6]][step];
      for (let tries = 0; ; tries++) {
        // Some notices go round one circle of people. The others mostly concern people outside it.
        const club = rng.sample(range(people), rng.int(3, Math.max(3, people - 2))), rest = range(people).filter((p) => !club.includes(p));
        const pickTo = () => (rng.chance(step === 3 ? 0.4 : 0.6) ? rng.sample(club, rng.int(2, club.length)) : [...rng.sample(rest, rng.int(1, rest.length)), ...(rng.chance(0.4) ? [rng.pick(club)] : [])]).sort();
        const arts = rng.sample(['cake', 'key', 'flower', 'umbrella', 'coat', 'bell', 'radio', 'ticket', 'dog', 'car'], m), same = rng.sample(range(people), 3).sort();
        const l = { people, who: rng.int(0, 90), news: arts.map((art) => ({ art, to: step ? pickTo() : same })) }, none = l.news.map(() => null);
        if (range(people).some((p) => step && !l.news.some((w) => w.to.includes(p)))) continue;
        if (step === 3) { // one notice hangs there already, and the plan that is best on an empty board must cost more (after many tries, any will do)
          const who = l.news.map((w) => bits(w.to)), size = l.news.map((w) => w.to.length), costs = new Int8Array(1 << m); let empty = 0;
          for (let k = 0; k < costs.length; k++) { let read = 0, c = 0; for (let j = 0; j < m; j++) if ((k >> j) & 1) { c++; read |= who[j]; } else c += size[j]; costs[k] = c + pop(read); if (costs[k] < costs[empty]) empty = k; }
          const big = range(people + 1).map((t) => size.reduce((k, x, j) => (x >= t ? k | (1 << j) : k), 0));
          l.up = rng.shuffle(range(m)).find((u) => {
            const pin = 1 << u, any = tries > 5000; if (empty & pin && !any) return false; let par = 99; for (let k = 0; k < costs.length; k++) if (k & pin && costs[k] < par) par = costs[k];
            return (any || costs[empty | pin] > par) && costs[pin] - par > 1 && big.every((k) => costs[k | pin] > par);
          });
          if (l.up === undefined) continue; none[l.up] = 'pin';
        }
        l.par = plan(l, none).cost; const cut = (t) => walks(l, l.news.map((w, j) => none[j] ?? (w.to.length >= t ? 'pin' : 'walk')));
        if (cut(9) - l.par < 2) continue;
        // How many people a notice is for must not be enough to decide. Who they are has to matter.
        if (step && range(people + 1).some((t) => cut(t) <= l.par)) continue;
        return l;
      }
    },
    init: (l) => ({ how: l.news.map((_, j) => (j === l.up ? 'pin' : null)) }),
    act(l, s, a) { return !Array.isArray(a) || s.how[a[0]] !== null || (a[1] !== 'pin' && a[1] !== 'walk') ? s : { how: s.how.map((x, j) => (j === a[0] ? a[1] : x)) }; },
    status(l, s) {
      const over = s.how.every(Boolean);
      return { over, won: over, tips: coins(plan(l, s.how).cost - l.par), text: `${word(walks(l, s.how), 'walk')}, best is ${l.par}` };
    },
    solve(l, s) { const t = plan(l, s.how).how; return range(t.length).filter((j) => !s.how[j]).map((j) => [j, t[j]]); },
    naive: (l) => range(l.news.length).filter((j) => j !== l.up).map((j) => [j, 'walk']),
    view(K, stage, l, act) {
      K.addArt({ 'rooms-board': () => [K.rect(-22, -16, 44, 34, 'peach-d', 4), K.rect(-19, -13, 38, 28, 'butter-d', 2), K.rect(-15, -9, 13, 15, 'paper', 1), K.rect(2, -5, 13, 15, 'paper', 1), K.circle(-8.5, -8, 2.6, 'rose-d'), K.circle(8.5, -4, 2.6, 'sky-d')] });
      const m = l.news.length, rh = Math.min(108, 356 / m), top = 272 - (rh * m) / 2, y = (j) => top + rh * (j + 0.5), gap = Math.min(44, 146 / (l.people - 1)), x = (p) => 198 + (p - (l.people - 1) / 2) * gap, X = { pin: 40, walk: 326 }, face = Math.min(48, gap + 5);
      const heads = K.g(), rows = K.g(), air = K.g(); stage.append(heads, rows, air);
      const strips = l.news.map((_, j) => { const g = K.g(182, y(j)); rows.append(g); return g; });
      const knobs = l.news.map((_, j) => ['pin', 'walk'].map((a) => { const t = K.tile({ x: X[a], y: y(j), w: 56, h: rh - 12, r: 12, fill: 'paper' }); t.append(K.art(a === 'pin' ? 'rooms-board' : 'shoe', 0, 0, Math.min(44, rh - 16))); rows.append(t); return K.tap(t, () => act([j, a]), a === 'pin' ? `Pin notice ${j + 1} on the board` : `Walk notice ${j + 1} to each person`); }));
      const tick = (a, b) => K.path(`M${a - 5.5} ${b}l4 4.500 7.500-8.500`, 'none', { stroke: 'on', 'stroke-width': 3.2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      const paint = (s) => {
        const read = readers(l, s.how); K.clear(heads);
        heads.append(K.text(X.pin, 36, 'board', { size: 16, fill: 'soft' }), K.text(X.walk, 36, 'door to door', { size: 16, fill: 'soft', w: 60 }));
        range(l.people).forEach((p) => {
          if (read.includes(p)) heads.append(K.rect(x(p) - gap / 2 + 1, 10, gap - 2, 74, 'butter', 10));
          heads.append(K.person(l.who + p, x(p), 34, face - 6)); if (read.includes(p)) heads.append(K.art('rooms-board', x(p), 70, 25));
        });
        l.news.forEach((w, j) => {
          const how = s.how[j], g = strips[j], fill = how === 'pin' ? 'butter' : how === 'walk' ? 'peach' : 'paper', h = rh - 12; K.clear(g);
          g.append(K.rect(-109, -h / 2 + 3, 218, h, `${fill}-d`, 12), K.rect(-109, -h / 2, 218, h, fill, 12), K.circle(l.people > 5 ? -90 : -84, 0, l.people > 5 ? 17 : 24, 'paper'), K.art(w.art, l.people > 5 ? -90 : -84, 0, l.people > 5 ? 27 : 38));
          range(l.people).forEach((p) => {
            const a = x(p) - 182; if (!w.to.includes(p)) { g.append(K.circle(a, 0, 3, `${fill}-d`)); return; }
            if (how === 'walk') { g.append(K.art('shoe', a, 0, 28)); return; }
            const near = read.includes(p); g.append(K.circle(a, 0, Math.min(14, gap / 2 - 2), near ? 'sage' : 'sky', { stroke: near ? 'sage-d' : 'sky-d', 'stroke-width': 2 })); if (near) g.append(tick(a, 0));
          });
          knobs[j].forEach((t, i) => { const mine = how === ['pin', 'walk'][i]; t.set({ fill: mine ? fill : how ? 'paper' : 'lilac', dim: how && !mine }); });
        });
      };
      return {
        async draw(s, prev, a) {
          paint(s); if (!prev) return;
          const d = walks(l, s.how) - walks(l, prev.how); K.sfx(a[1] === 'pin' ? 'place' : 'whoosh'); K.float(air, X[a[1]], y(a[0]) - 6, `+${d}`);
          await strips[a[0]].pop(240); await K.wait(120); if (s.how.every(Boolean)) K.sfx('good');
        },
        where: (s, a) => [{ tap: [X[a[1]], y(a[0])] }],
      };
    },
  };

  const IDEAS = [seating, desk, forms, seating, board];
  const talks = (l) => { const s = seating.init(l); return trouble(l, roomsOf(l, s)); };
  ODD.job({
    id: 'rooms',
    facets: [
      { nudge: 'Find a group that mostly talks to itself, then seat it together.', aha: (l) => `${word(l.aim, 'talk')} through walls now, down from ${talks(l)}. Each group has its own room.`,
        term: 'Coupling and cohesion', idea: 'Keep things that talk or change together in one place, and keep the links between places few. That is high cohesion inside and low coupling between.',
        formula: 'cost ≈ calls that cross a boundary', use: 'Drawing the borders of modules, packages and services. Files that keep changing in the same commits belong together, and version history shows which ones do.',
        breaks: 'One small feature touches six packages, or needs three services released at once. Check which files change together in the history, then move the border.' },
      { nudge: 'What if one line could carry three errands?', aha: (l, s) => `${sum(l.wants.map((w) => w.length)) - l.laid.length} ${l.laid.length ? 'open ' : ''}errands on ${s.lines.length - l.laid.length} ${l.laid.length ? 'new ' : ''}lines. ${l.laid.length ? 'The desk' : 'A line to the desk'} reaches everything behind it.`,
        term: 'Facade', idea: 'Put one simple front between many callers and many parts. Callers know only the front, and the front knows the parts. Callers times parts becomes callers plus parts.',
        formula: 'm × n links → m + n links', use: 'An API gateway, a client library that hides ten endpoints, or one payments module instead of calls to the provider all over the app.',
        breaks: 'The front turns into a dumping ground, and every change waits for it. If it holds business rules, move them out. If it serves one caller, remove it.' },
      { nudge: (l) => (l.waits.length > l.spots.length ? 'Follow the arrows round. Which arrow is part of more than one circle?' : 'Follow the arrows round. Open the circle at any one of its arrows.'), aha: (l, s) => `${word(s.got.length, 'agreed form')}. Both sides wait for the form now, not for each other.`,
        term: 'Dependency inversion', idea: 'When two parts need each other, neither can be built or tested alone. Let both depend on a small agreed interface. The detail then points at the agreement, and the ring opens.',
        formula: 'A → B becomes A → interface ← B', use: 'Business rules define a storage interface and the database code implements it, so tests can pass in a fake. The same move clears circular imports.',
        breaks: 'Circular import errors, values that are undefined at start-up, or two packages that must always ship together. Draw the import arrows and look for a ring.' },
      { nudge: (l) => (l.ring ? 'People who ask each other in a circle belong on one floor.' : 'Whoever nobody asks can sit at the top.'), aha: 'Every request now goes down or stays level. No floor needs anything from the one above.',
        term: 'Layered architecture', idea: 'Give each part a level and let calls go down or stay level, never up. Lower parts can then be tested and reused without the upper ones. Parts in a ring belong on one level.',
        formula: 'level(caller) ≥ level(callee)', use: 'Screens over business rules over storage, the network stack, and lint rules that fail the build when a lower folder imports a higher one.',
        breaks: 'A storage module imports a screen, so nothing below can be reused or tested alone. Look for imports that point up, and pass in a callback or send an event instead.' },
      { nudge: 'Someone who already walks to the board reads every notice on that one walk.',
        aha: (l, s) => { const n = s.how.filter((x) => x === 'pin').length; return n ? `${word(n, 'notice')} on the board, read by ${word(readers(l, s.how).length, 'person', 'people')} in one walk each.` : 'All the news went door to door, and the board stayed empty.'; },
        term: 'Publish and subscribe', idea: 'The sender posts once and does not know who listens. Each listener signs up once. It pays when many messages share the same listeners. For a single receiver, a direct call is simpler.',
        formula: 'links: senders × listeners → senders + listeners', use: 'Event buses, webhooks and Kafka topics. "Order placed" goes out once, and billing, email and stock each react to it.',
        breaks: 'Something happens and nobody can say why, or a listener is silently missing. Check who is subscribed, then follow one event by its id.' },
    ],
    goal: (l) => [`Get down to ${l.aim} ${l.aim === 1 ? 'talk' : 'talks'} through walls. Use the fewest swaps.`, l.laid?.length ? 'Connect everyone to what they need. Two old lines stay. Add the fewest.' : 'Connect everyone to the things they need. Use the fewest lines.', 'Arrows show who waits for whom. Free everyone with the fewest forms.',
      'Requests may go down or stay level, never up. Use the fewest swaps.', l.up === undefined ? 'Everyone must hear their own news. Fewest walks in the office.' : 'One notice is up. Everyone must hear their own news. Fewest walks.'][l.facet],
    make(rng, f, step) { return { facet: f, ...IDEAS[f].make(rng, step, f) }; },
    init: (l) => IDEAS[l.facet].init(l),
    act: (l, s, a) => IDEAS[l.facet].act(l, s, a),
    status: (l, s) => IDEAS[l.facet].status(l, s),
    solve(l, s = this.init(l)) { return IDEAS[l.facet].solve(l, s); },
    naive: (l) => IDEAS[l.facet].naive(l),
    view: (K, stage, l, act) => IDEAS[l.facet].view(K, stage, l, act),
  });
}
})();
(() => {
// Dominoes: one falls, others follow. Trails of small dominoes carry a fall from one big domino to the next.
{
  const { ODD } = globalThis;
  const PICS = ['bell', 'bulb', 'flower', 'cup', 'radio', 'cake'], NEVER = 99, HUB = 10, RIGHT = 20;
  const range = (n) => [...Array(n).keys()];
  const has = (m, i) => (m >> i) & 1;
  const bits = (m) => { let c = 0; for (let k = m; k; k &= k - 1) c++; return c; };
  const coins = (extra) => (extra <= 0 ? 3 : extra === 1 ? 2 : 1);
  const some = (rng, c) => rng.sample(range(8), c).reduce((m, i) => m | (1 << i), 0);

  // ---- the floor: when each domino falls, counted in rings from the one that is pushed ----------
  const rings = (to, from, fixed = 0) => {
    const d = to.map(() => NEVER); if (has(fixed, from)) return d;
    d[from] = 0; const line = [from];
    for (const v of line) for (const w of to[v]) if (d[w] === NEVER && !has(fixed, w)) { d[w] = d[v] + 1; line.push(w); }
    return d;
  };
  const worst = (l, fixed) => {
    let top = { from: -1, ring: l.to.map(() => NEVER), size: 0 };
    l.to.forEach((_, v) => { const ring = rings(l.to, v, fixed), size = ring.filter((r) => r < NEVER).length; if (size > top.size) top = { from: v, ring, size }; });
    return top;
  };
  const starts = (l) => range(l.to.length).filter((v) => !l.to.some((t) => t.includes(v)));
  const isEnd = (l, v) => !l.to[v].length;
  // The shortest run from a start to an end that passes no camera, or null.
  const unseen = (l, seen) => {
    const line = starts(l).filter((v) => !has(seen, v)), came = {}; line.forEach((v) => { came[v] = -1; });
    for (const v of line) {
      if (isEnd(l, v)) { const run = []; for (let x = v; x !== -1; x = came[x]) run.unshift(x); return run; }
      for (const w of l.to[v]) if (came[w] === undefined && !has(seen, w)) { came[w] = v; line.push(w); }
    }
    return null;
  };
  // True when no push topples more than the limit. Stops counting as soon as one does.
  const calm = (l, mask) => l.to.every((_, v) => { if (has(mask, v)) return true; let hit = 1 << v; const line = [v]; for (const x of line) for (const w of l.to[x]) if (!has(hit | mask, w)) { hit |= 1 << w; if (line.push(w) > l.limit) return false; } return true; });
  const done = (l, mask) => (l.facet === 1 ? calm(l, mask) : !unseen(l, mask));
  // Fewest more pieces that finish the job, tried smallest first.
  const pick = (free, k, mask, ok, from = 0, got = []) => {
    if (!k) return ok(mask) ? got : null;
    for (let i = from; i <= free.length - k; i++) { const hit = pick(free, k - 1, mask | (1 << free[i]), ok, i + 1, [...got, free[i]]); if (hit) return hit; }
    return null;
  };
  const more = (l, mask) => { const free = range(l.to.length).filter((i) => !has(mask, i)); for (let k = 0; ; k++) { const hit = pick(free, k, mask, (m) => done(l, m)); if (hit) return hit; } };
  const ways = (l, k) => { let c = 0; pick(range(l.to.length), k, 0, (m) => { if (done(l, m)) c++; return false; }); return c; };
  // Cups that are broken or can no longer be saved, and the next one to be hit.
  const cups = (l, s) => {
    const ring = rings(l.to, l.start), left = range(ring.length).filter((i) => s.cup[i] === 1 && ring[i] < NEVER).sort((a, b) => ring[a] - ring[b]);
    let ok = 0, gone = s.cup.filter((c) => c === 3).length;
    for (const i of left) if (ok < ring[i] - s.beat) ok++; else gone++;
    return { gone, left };
  };

  // ---- the shared middle --------------------------------------------------------------------------
  const rung = (s, i) => s.in.reduce((m, a, h) => (has(a, i) ? m | s.out[h] : m), s.dir[i]);
  // Every way to share the middle dominoes from here, and the one with the fewest trails in all.
  const share = (l, s) => {
    const opts = range(l.hubs).map((h) => {
      const out = [[s.in[h], s.out[h]]];
      for (let a = 0; a < 1 << l.m; a++) {
        if ((a & s.in[h]) !== s.in[h] || bits(a) < 2) continue;
        let all = (1 << l.n) - 1; for (let i = 0; i < l.m; i++) if (has(a, i)) all &= l.need[i];
        for (let b = all; b; b = (b - 1) & all) if ((b & s.out[h]) === s.out[h] && bits(b) > 1 && (a !== s.in[h] || b !== s.out[h])) out.push([a, b]);
      }
      return out;
    });
    let best = null;
    for (const p of opts[0]) for (const q of opts[1] ?? [[0, 0]]) {
      let cost = bits(p[0]) + bits(p[1]) + bits(q[0]) + bits(q[1]);
      for (let i = 0; i < l.m; i++) cost += bits(s.dir[i] | (l.need[i] & ~((has(p[0], i) ? p[1] : 0) | (has(q[0], i) ? q[1] : 0))));
      if (!best || cost < best.cost) best = { cost, p, q };
    }
    return best;
  };
  // Biggest block first: the tempting way to use two middles.
  const biggest = (l) => {
    const left = l.need.slice(); let cost = 0;
    for (let h = 0; h < l.hubs; h++) {
      let top = { gain: 0 };
      for (let a = 0; a < 1 << l.m; a++) {
        let all = (1 << l.n) - 1; for (let i = 0; i < l.m; i++) if (has(a, i)) all &= l.need[i];
        if (!a) continue;
        for (let b = all; b; b = (b - 1) & all) { let gain = -bits(a) - bits(b); for (let i = 0; i < l.m; i++) if (has(a, i)) gain += bits(left[i] & b); if (gain > top.gain) top = { gain, a, b }; }
      }
      if (top.gain) { cost += bits(top.a) + bits(top.b); for (let i = 0; i < l.m; i++) if (has(top.a, i)) left[i] &= ~top.b; }
    }
    return cost + left.reduce((c, m) => c + bits(m), 0);
  };

  // ---- plugs and plates: kind 0 is an old plug that needs a new plate, kind 1 the other way round -----
  const fits = (l, p, i) => { const old = l.spots[i], b = l.box[p]; return old.kind === b.kind && !(old.kind ? b.mask & ~old.mask : old.mask & ~b.mask); };
  const match = (l, at) => {
    let best = null, count = 0;
    const go = (i, got, moved) => {
      if (i === at.length) { count++; if (!best || moved < best.moved) best = { got, moved }; return; }
      l.box.forEach((_, p) => { if (!got.includes(p) && fits(l, p, i)) go(i + 1, [...got, p], moved + (at[i] === p ? 0 : 1)); });
    };
    go(0, [], 0);
    return best && { ...best, count };
  };

  const job = {
    id: 'domino',
    facets: [
      { nudge: 'Follow the arrows, not the distance. Which cup gets hit next?', aha: (l) => `The fall followed the arrows. ${l.par} cups were in its way, near and far.`,
        term: 'Change impact (transitive dependents)', idea: 'A change reaches everything that depends on the changed thing, then everything that depends on those. Follow the dependency links backwards, one ring at a time. Things that only sit close by are not touched.',
        formula: 'affected(x) = everything with a dependency path to x', use: 'Monorepo tools such as Nx, Turborepo and Bazel can rebuild and retest only a changed package and the packages that depend on it, directly or through others.',
        breaks: 'A small edit breaks a screen nobody touched. List the indirect dependents too, not only the direct importers, and look for links a tool cannot see, such as names in strings or shared tables.' },
      { nudge: 'Fix one that several long runs pass through.', aha: (l) => `No push topples more than ${l.limit} now. A fixed block never passes a fall on.`,
        term: 'Stable interfaces', idea: 'When callers depend on a small contract that rarely changes, a change behind that contract stops there. A few contracts at the busiest crossings limit how far any single change can travel.',
        formula: 'blast radius = 1 + transitive dependents', use: 'A storage interface in front of the real store, or a versioned API between two teams, so that the inside can change without touching the callers.',
        breaks: 'It fails when the contract itself keeps changing. Check the history: if the interface and the code behind it always change together, the boundary is in the wrong place.' },
      { nudge: 'One domino in the middle can be knocked by many and knock many.', aha: (l) => `One by one needs ${l.direct} trails. Sharing the middle does it with ${l.par}.`,
        term: 'The M × N problem', idea: 'Joining M things to N things directly takes an adaptor for every pair. When all of them agree on one form in the middle, each one needs a single adaptor to that form.',
        formula: 'M × N → M + N', use: 'The Language Server Protocol lets many editors share the same language tools. LLVM puts one intermediate form between many languages and many processors.',
        breaks: 'One shared form for things with different needs fills up with special cases. Look for fields that only one pair uses. Those pairs may be better off with a direct link.' },
      { nudge: 'Extra holes do no harm. Save the roomy plates for the fussy plugs.', aha: 'Extra holes never hurt. One missing hole, and the plug stays out.',
        term: 'Backward compatibility', idea: 'A replacement may accept more than the old one did, never less. Extra holes are harmless, because no old plug uses them. From the other side, a new plug may use fewer holes, never a new one.',
        formula: 'what old users need ⊆ what the new one offers', use: 'Adding an optional field to an API response is normally safe. Removing or renaming one, or making a new input required, breaks apps that are already installed.',
        breaks: 'Older app versions fail right after a backend release. Compare the new response with what the oldest supported version reads, and look for a field that was removed, renamed or newly required.' },
      { nudge: 'Where do many runs squeeze through the same domino?', aha: (l) => (l.par === 1 ? 'One camera is enough here, because every run squeezes through the same spot.' : `${l.par} cameras are enough here, because every run squeezes through one of ${l.par} spots.`),
        term: 'Choke points (minimum cut)', idea: 'Put a check where every route must pass and nothing gets round it. The fewest checks that cover all routes equals the largest number of routes that share no step. That is Menger’s theorem.',
        formula: 'fewest checks = most routes with no shared step', use: 'Checking permissions once in a gateway or middleware instead of in every handler, and validating input at the point where it enters the system.',
        breaks: 'A forgotten route slips past: an old endpoint, an admin tool, a direct database connection. List every way in, then confirm that each one really goes through the check.' },
    ],
    goal: (l) => ['Save every cup that will fall. After each one, the fall moves on.', `Fix a few dominoes so that no push topples more than ${l.limit}.`, 'Each left domino must set off its own pictures only. Use few trails.',
      'Fit the new parts so that every lamp lights. Pins need holes.', 'Every run from a push to a bell must pass a camera. Use few.'][l.facet],

    make(rng, f, step) {
      const field = (n, links, h) => ODD.plan(rng, n <= 6 ? { n, links, cols: 2, x: 84, y: 68, w: 192, h, jitter: 0.4 } : { n, links, cols: 3, x: 46, y: 68, w: 268, h, jitter: 0.42 });
      const aim = (plan, wild) => { const rank = plan.spots.map((p) => p.y + rng() * wild), to = plan.spots.map(() => []); plan.links.forEach(({ a, b }) => (rank[a] < rank[b] ? to[a].push(b) : to[b].push(a))); return to; };
      const fails = (l) => ODD.runLevel(job, l, job.naive(l)).status.tips < 3;
      if (f === 0) {
        const n = [6, 8, 10, 11][step], deep = [3, 4, 5, 5][step], spare = [1, 2, 2, 4][step];
        for (;;) {
          const plan = field(n, n + [0, 1, 2, 2][step], 280);
          for (let t = 0; t < 400; t++) {
            const to = aim(plan, 900);
            for (const start of rng.shuffle(range(n))) {
              const ring = rings(to, start), hit = range(n).filter((i) => ring[i] > 0 && ring[i] <= deep), safe = range(n).filter((i) => ring[i] === NEVER);
              if (!hit.some((i) => ring[i] === deep) || safe.length < spare) continue;
              const took = rng.sample(hit, deep);
              // One rescue a beat is just enough, so not a single one may be wasted on a cup that stays up.
              if (!took.some((i) => ring[i] === deep) || range(deep + 1).some((d) => took.filter((i) => ring[i] <= d).length > d)) continue;
              const far = (i) => Math.hypot(plan.spots[i].x - plan.spots[start].x, plan.spots[i].y - plan.spots[start].y);
              const cup = Array(n).fill(0); [...took, ...safe.sort((a, b) => far(a) - far(b)).slice(0, spare)].forEach((i) => { cup[i] = 1; });
              const l = { facet: f, spots: plan.spots, to, start, cup, par: deep };
              if (!step || fails(l)) return l;
            }
          }
        }
      }
      if (f === 1 || f === 4) {
        const n = (f === 1 ? [6, 8, 9, 11] : [7, 8, 10, 11])[step], par = (f === 1 ? [1, 1, 2, 3] : [1, 2, 2, 3])[step], most = [9, 2, 2, 3][step];
        for (;;) {
          const plan = field(n, n + (f === 4 && !step ? -1 : [1, 2, 2, 3][step]), f === 1 ? 280 : 336);
          for (let t = 0; t < 300; t++) {
            const l = { facet: f, spots: plan.spots, to: aim(plan, f === 1 ? 260 : 220), limit: 3, par };
            if (f === 4 && (starts(l).length <= par || range(n).filter((v) => isEnd(l, v)).length <= par)) continue;
            if (more(l, 0).length !== par || ways(l, par) > most || (step && !fails(l))) continue;
            return l;
          }
        }
      }
      if (f === 2) {
        const m = [3, 3, 5, 5][step], n = [3, 4, 4, 4][step], hubs = [1, 1, 2, 2][step];
        for (let t = 0; ; t++) {
          const two = [0, 0].map(() => 15 & ~(1 << rng.int(0, 3)));
          // The last step plants two blocks that overlap, sometimes with one odd wish beside them.
          const plant = range(2).map(() => [rng.sample(range(m), rng.int(2, 4)), rng.sample(range(n), rng.int(2, 4))]), odd = [rng.int(0, m - 1), rng.int(0, n - 1), rng.int(0, 1)];
          const need = step === 3 ? range(m).map((i) => plant.reduce((k, [a, b]) => (a.includes(i) ? b.reduce((x, r) => x | (1 << r), k) : k), i === odd[0] && odd[2] ? 1 << odd[1] : 0)) : step === 2 ? rng.shuffle([two[0], two[0], two[0], two[1], two[1]]) : range(m).map(() => (step ? range(n).reduce((k, i) => (rng.chance(0.66) ? k | (1 << i) : k), 0) : 7));
          if (need.includes(0) || need.reduce((a, b) => a | b) !== (1 << n) - 1 || (step && new Set(need).size < 2)) continue;
          const l = { facet: f, m, n, hubs, need, pics: rng.sample(PICS, n), direct: need.reduce((c, k) => c + bits(k), 0) };
          if (step === 3 && (new Set(need).size < 3 || (t < 1500 && biggest(l) <= plant.flat().reduce((c, x) => c + x.length, odd[2])))) continue;
          const top = share(l, job.init(l)); l.par = top.cost; const one = { ...l, hubs: 1 };
          if (l.direct - l.par < [3, 2, 3, 3][step] || !top.p[0] || (hubs > 1 && share(one, job.init(one)).cost <= l.par)) continue;
          // In the second step, not everything belongs in the middle.
          if (step === 1 && l.par === bits(top.p[0]) + bits(top.p[1])) continue;
          return l;
        }
      }
      const k = [3, 4, 5, 5][step];
      for (;;) {
        const base = some(rng, 2), kinds = rng.shuffle(range(k).map((i) => (step === 3 && i > 2 ? 1 : 0)));
        const spots = kinds.map((kind) => ({ kind, mask: base | some(rng, kind ? rng.int(3, 5) : rng.int(0, 3)) }));
        const box = spots.map(({ kind, mask }) => ({ kind, mask: kind ? mask & ~some(rng, rng.int(0, 3)) : mask | some(rng, rng.int(0, 3)) }));
        if (step > 1) { const o = rng.pick(spots); box.push({ kind: o.kind, mask: o.mask ^ (1 << rng.int(0, 7)) }); }
        const l = { facet: f, spots, box: rng.shuffle(box), par: k }, own = (list) => new Set(list.map((o) => o.kind * 256 + o.mask)).size === list.length;
        if (!own(spots) || !own(box) || box.some((o) => bits(o.mask) < 2 || bits(o.mask) > 7) || spots.some((o) => bits(o.mask) > 7)) continue;
        const free = range(k).reduce((c, i) => c + l.box.filter((_, p) => fits(l, p, i)).length, 0), found = match(l, Array(k).fill(-1));
        if (!found || found.count > [3, 2, 1, 1][step] || free < k + [1, 2, 3, 3][step] || (step && !fails(l))) continue;
        return l;
      }
    },

    init: (l) => [{ cup: l.cup, beat: 0, taken: [] }, { mask: 0, used: 0 }, { dir: Array(l.m).fill(0), in: Array(l.hubs).fill(0), out: Array(l.hubs).fill(0), used: 0 }, { at: Array(l.par).fill(-1), used: 0 }, { mask: 0, used: 0 }][l.facet],

    // Actions: the domino to tap, or [from, to] for a trail, or [part, place] for a plug or plate.
    act(l, s, a) {
      if (l.facet === 0) {
        if (s.cup[a] !== 1) return s;
        const ring = rings(l.to, l.start), beat = s.beat + 1;
        return { beat, taken: [...s.taken, a], cup: s.cup.map((c, i) => (i === a ? 2 : c === 1 && ring[i] <= beat ? 3 : c)) };
      }
      if (l.facet === 1 || l.facet === 4) return !(a >= 0 && a < l.to.length) || has(s.mask, a) ? s : { mask: s.mask | (1 << a), used: s.used + 1 };
      if (!Array.isArray(a)) return s;
      const [from, to] = a;
      if (l.facet === 2) {
        const t = { dir: s.dir.slice(), in: s.in.slice(), out: s.out.slice(), used: s.used + 1 };
        if (from < HUB && to >= RIGHT) t.dir[from] |= 1 << (to - RIGHT); else if (from < HUB && to >= HUB) t.in[to - HUB] |= 1 << from; else if (from >= HUB && from < RIGHT && to >= RIGHT) t.out[from - HUB] |= 1 << (to - RIGHT); else return s;
        const same = JSON.stringify([t.dir, t.in, t.out]) === JSON.stringify([s.dir, s.in, s.out]);
        return same || l.need.some((need, i) => rung(t, i) & ~need) ? s : t;
      }
      if (!l.box[from] || !l.spots[to] || !fits(l, from, to) || s.at[to] === from) return s;
      return { at: s.at.map((p, i) => (i === to ? from : p === from ? -1 : p)), used: s.used + 1 };
    },
    status(l, s) {
      if (l.facet === 0) {
        const { gone, left } = cups(l, s), over = !left.length, broke = s.cup.filter((c) => c === 3).length;
        return { over, won: over, tips: coins(gone), text: over ? `${l.par - broke} of ${l.par} falling cups saved` : `${s.taken.length} saved, ${broke} broken` };
      }
      if (l.facet === 1 || l.facet === 4) {
        const need = more(l, s.mask).length, what = l.facet === 1 ? 'block' : 'camera';
        return { over: !need, won: !need, tips: coins(s.used + need - l.par), text: `${s.used} ${what}${s.used === 1 ? '' : 's'}, best is ${l.par}` };
      }
      if (l.facet === 2) { const over = l.need.every((need, i) => rung(s, i) === need); return { over, won: over, tips: coins((over ? s.used : share(l, s).cost) - l.par), text: `${s.used} ${s.used === 1 ? 'trail' : 'trails'}, best is ${l.par}` }; }
      const over = !s.at.includes(-1);
      return { over, won: over, tips: coins(s.used + (over ? 0 : match(l, s.at).moved) - l.par), text: `${s.used} ${s.used === 1 ? 'part' : 'parts'} fitted, best is ${l.par}` };
    },
    // The best way on from here, whatever has happened so far.
    onward(l, s) {
      if (l.facet === 0) { const moves = []; for (let t = s; ;) { const i = cups(l, t).left[0]; if (i === undefined) return moves; moves.push(i); t = this.act(l, t, i); } }
      if (l.facet === 1 || l.facet === 4) return more(l, s.mask);
      if (l.facet === 2) {
        if (this.status(l, s).over) return [];
        const { p, q } = share(l, s), moves = [];
        [p, q].slice(0, l.hubs).forEach(([a, b], h) => { range(l.m).forEach((i) => { if (has(a, i) && !has(s.in[h], i)) moves.push([i, HUB + h]); }); range(l.n).forEach((r) => { if (has(b, r) && !has(s.out[h], r)) moves.push([HUB + h, RIGHT + r]); }); });
        range(l.m).forEach((i) => { const via = (has(p[0], i) ? p[1] : 0) | (has(q[0], i) ? q[1] : 0); range(l.n).forEach((r) => { if (has(l.need[i] & ~via, r) && !has(s.dir[i], r)) moves.push([i, RIGHT + r]); }); });
        return moves;
      }
      const { got } = match(l, s.at); return got.map((p, i) => [p, i]).filter(([p, i]) => s.at[i] !== p);
    },
    solve(l, s = this.init(l)) { return this.status(l, s).tips === 3 ? this.onward(l, s) : null; },
    // The obvious way: the cup that stands nearest, the busiest domino, a trail for each pair, the closest look-alike, a camera at every push.
    naive(l) {
      const s0 = this.init(l);
      if (l.facet === 0) {
        const far = (i) => Math.hypot(l.spots[i].x - l.spots[l.start].x, l.spots[i].y - l.spots[l.start].y), moves = [];
        for (let s = s0; !this.status(l, s).over;) { const i = range(l.cup.length).filter((k) => s.cup[k] === 1).sort((a, b) => far(a) - far(b))[0]; moves.push(i); s = this.act(l, s, i); }
        return moves;
      }
      if (l.facet === 1) {
        const moves = [], busy = (i, m) => l.to[i].filter((w) => !has(m, w)).length + l.to.filter((t, v) => !has(m, v) && t.includes(i)).length;
        for (let s = s0; !this.status(l, s).over;) { const i = range(l.to.length).filter((k) => !has(s.mask, k)).sort((a, b) => busy(b, s.mask) - busy(a, s.mask) || a - b)[0]; moves.push(i); s = this.act(l, s, i); }
        return moves;
      }
      if (l.facet === 2) return l.need.flatMap((need, i) => range(l.n).filter((r) => has(need, r)).map((r) => [i, RIGHT + r]));
      if (l.facet === 4) return starts(l);
      const moves = []; let s = s0;
      l.spots.forEach((o, i) => { const p = range(l.box.length).filter((k) => !s.at.includes(k) && fits(l, k, i)).sort((a, b) => bits(l.box[a].mask ^ o.mask) - bits(l.box[b].mask ^ o.mask) || a - b)[0]; if (p !== undefined) { moves.push([p, i]); s = this.act(l, s, [p, i]); } });
      return [...moves, ...this.onward(l, s)];
    },

    view(K, stage, l, act) { return l.facet === 2 ? middle(K, stage, l, act) : l.facet === 3 ? plates(K, stage, l, act) : floor(K, stage, l, act); },
  };

  // ---- drawing ------------------------------------------------------------------------------------
  const DOTS = [[], [[0, 0]], [[-7, -5], [7, 5]], [[-7, -5], [0, 0], [7, 5]], [[-7, -5], [7, -5], [-7, 5], [7, 5]], [[-7, -5], [7, -5], [0, 0], [-7, 5], [7, 5]], [[-7, -6], [7, -6], [-7, 0], [7, 0], [-7, 6], [7, 6]]];
  const domino = (K, i, { fill = 'paper', lean = 0, flat, art } = {}) => K.el('g', { transform: flat ? 'translate(0 9) rotate(90)' : `rotate(${lean})` },
    K.rect(-16, -20, 32, 47, `${fill}-d`, 6), K.rect(-16, -24, 32, 47, fill, 6), art ? null : K.line(-11, -0.5, 11, -0.5, `${fill}-d`, 2), art ? K.art(art, 0, -1, 29) : null,
    ...(art ? [] : [[(i * 5 + 1) % 6 + 1, -12], [(i * 3 + 2) % 6 + 1, 11]]).flatMap(([n, y]) => DOTS[n].map(([x, dy]) => K.circle(x, y + dy, 2.2, 'on'))));
  const hand = (K, turn = 0) => K.el('g', { transform: `rotate(${turn}) translate(0 -40)` }, K.rect(-9, -14, 19, 15, 'peach', 6), K.rect(4, -14, 6, 15, 'peach-d', 3), K.rect(-4, -4, 8, 17, 'peach', 4), K.rect(-9, -18, 19, 6, 'sky', 2));
  const shards = (K) => [K.path('M-15 0-9-11-3 1ZM2 1 5-9 14-2 12 2Z', 'rose'), K.path('M-3 6 1-2 6 6ZM-18 6l4-4 3 4Z', 'rose-d')];
  // A line of small dominoes from a to b, standing or fallen. `lift` bows it up or down.
  const trail = (K, a, b, { fill = 'soft', down, lift = 0, from = 31, gap = 32 } = {}) => {
    const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + lift * 2], at = (t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t * t * b[k]);
    const pts = range(61).map((i) => at(i / 60)), far = [0];
    for (let i = 1; i < 61; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const put = (d, n) => {
      const i = Math.max(1, far.findIndex((x) => x >= d)), u = (d - far[i - 1]) / (far[i] - far[i - 1] || 1), p = pts[i - 1], q = pts[i];
      n.setAttribute('transform', `translate(${p[0] + (q[0] - p[0]) * u} ${p[1] + (q[1] - p[1]) * u}) rotate(${(Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI})`); return n;
    };
    const end = Math.max(12, far[60] - gap), out = [];
    for (let d = from; d < end - 10; d += 12) out.push(put(d, down ? K.rect(-5.5, -2.5, 11, 5, fill, 2) : K.rect(-2.2, -7, 4.4, 14, fill, 2)));
    out.push(put(end, K.path('M-8-8 2 0-8 8', 'none', { stroke: fill, 'stroke-width': 4.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })));
    return out;
  };

  // Ideas 1, 2 and 5: dominoes on the floor.
  const floor = (K, stage, l, act) => {
    const f = l.facet, n = l.to.length, roads = K.g(), foot = K.g(), top = K.g(), xy = (i) => [l.spots[i].x, l.spots[i].y], reach = f === 0 ? rings(l.to, l.start) : null, first = f === 4 ? starts(l) : [];
    stage.append(foot, roads, top);
    const shelf = (k) => [112 + k * 27, 424];
    // The hand points from the side that is freest of trails and neighbours.
    const from = (v) => { const [x, y] = xy(v), ways = range(n).filter((w) => l.to[v].includes(w) || l.to[w].includes(v)).map((w) => Math.atan2(xy(w)[1] - y, xy(w)[0] - x));
      return [0, -45, 45, -90, 90, -135, 135, 180].map((turn) => { const a = ((turn - 90) * Math.PI) / 180, p = [x + 46 * Math.cos(a), y + 46 * Math.sin(a)], apart = Math.min(9, ...ways.map((b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))))), near = Math.min(...range(n).filter((w) => w !== v).map((w) => Math.hypot(xy(w)[0] - p[0], xy(w)[1] - p[1])));
        return { turn, good: (p[0] < 20 || p[0] > 340 || p[1] < 18 || p[1] > (f === 4 ? 440 : 385) ? -9 : 0) + Math.min(0.75, apart) + Math.min(38, near) / 38 - Math.abs(turn) / 2000 }; }).sort((a, b) => b.good - a.good)[0].turn; };
    const pieces = range(n).map((i) => { const g = K.g(...xy(i)); top.append(g); return f === 0 && !l.cup[i] ? g : K.tap(g, () => act(i), f === 0 ? `Cup on domino ${i + 1}` : `Domino ${i + 1}`); });
    const put = (i, ...kids) => { K.clear(pieces[i]); pieces[i].append(K.rect(-25, -28, 50, 58, 'transparent', 8), ...kids.flat().filter(Boolean)); };
    const strip = (label) => { K.clear(foot); foot.append(K.rect(12, 399, 336, 50, 'well', 16), K.text(58, 424, label, { size: 15, fill: 'soft', w: 78 })); };
    const paint = (s, beat = job.status(l, s).over ? NEVER - 1 : s.beat, upto = NEVER) => {
      K.clear(roads);
      if (f === 0) {
        range(n).forEach((v) => l.to[v].forEach((w) => roads.append(...trail(K, xy(v), xy(w), reach[v] < beat ? { fill: 'rose-d', down: true } : {}))));
        range(n).forEach((i) => {
          const flat = i !== l.start && reach[i] <= beat, c = s.cup[i];
          put(i, i === l.start ? [domino(K, i, { fill: 'butter', lean: beat ? 0 : 14, flat: beat > 0 }), beat ? null : hand(K, from(i))] : domino(K, i, { flat, fill: flat ? 'rose' : 'paper', art: c === 1 ? 'cup' : undefined }),
            c === 3 ? K.el('g', { transform: 'translate(0 -12)' }, ...shards(K)) : null);
        });
        strip('Saved'); s.taken.forEach((_, k) => foot.append(K.art('cup', ...shelf(k), 26)));
        return;
      }
      const over = done(l, s.mask), low = f === 1 ? worst(l, s.mask) : null, run = f === 4 ? unseen(l, s.mask) ?? [] : [];
      const when = range(n).map((i) => (f === 1 ? (over ? NEVER : low.ring[i]) : run.includes(i) ? run.indexOf(i) : NEVER)), hot = (i) => when[i] < NEVER && when[i] <= upto;
      range(n).forEach((v) => l.to[v].forEach((w) => roads.append(...trail(K, xy(v), xy(w), hot(v) && hot(w) && (f === 1 || when[w] === when[v] + 1) ? { fill: 'rose-d' } : over ? { fill: 'sage-d' } : {}))));
      range(n).forEach((i) => {
        const set = has(s.mask, i), look = { fill: hot(i) ? 'rose' : 'paper', lean: hot(i) ? 11 : 0, art: f === 4 && isEnd(l, i) ? 'bell' : undefined };
        put(i, !set ? domino(K, i, look) : [K.rect(-20, -20, 40, 48, f === 1 ? 'lilac-d' : 'sage-d', 8), K.rect(-20, -25, 40, 48, f === 1 ? 'lilac' : 'sage', 8), K.art(f === 1 ? 'lock' : 'camera', 0, -1, 32)],
          f === 1 ? (!over && i === low.from ? hand(K, from(i)) : null) : first.includes(i) ? hand(K, from(i)) : null);
      });
      if (f === 1) {
        strip('Worst push');
        range(low.size).forEach((k) => foot.append(K.rect(110 + k * 21, 412, 14, 26, k < l.limit ? 'sage' : 'rose', 4), K.line(113 + k * 21, 425, 121 + k * 21, 425, k < l.limit ? 'sage-d' : 'rose-d', 2)));
        const x = 106.5 + l.limit * 21; foot.append(K.line(x, 405, x, 443, 'ink', 2.5));
      }
    };
    return {
      async draw(s, prev, a) {
        if (!prev) return paint(s);
        if (f === 0) {
          const cup = K.g(...xy(a), K.art('cup', 0, 0, 29)), end = Math.max(...reach.filter((r) => r < NEVER)), over = job.status(l, s).over;
          K.sfx('tap'); paint({ ...prev, cup: prev.cup.map((c, i) => (i === a ? 2 : c)) }, prev.beat); stage.append(cup);
          await cup.move(...shelf(s.taken.length - 1), 240); cup.remove(); paint(s, s.beat);
          const broke = range(n).filter((i) => s.cup[i] === 3 && prev.cup[i] === 1); K.sfx(broke.length ? 'no' : 'soft');
          const fell = range(n).filter((i) => reach[i] === s.beat); if (fell.length) await Promise.all(fell.map((i) => pieces[i].shake(220)));
          if (over) { for (let b = s.beat + 1; b <= end; b++) { paint(s, b); await K.wait(150); } K.sfx('good'); }
          return paint(s);
        }
        K.sfx('place'); paint(s, 0, -1); await pieces[a].pop(200);
        if (done(l, s.mask)) { paint(s); K.sfx('good'); return undefined; }
        for (let k = 0; k < 6; k++) { paint(s, 0, k); await K.wait(65); }
        return paint(s);
      },
      where: (s, a) => [{ tap: xy(a) }],
    };
  };

  // Idea 3: pushes on the left, things to set off on the right, spare dominoes in the middle.
  const middle = (K, stage, l, act) => {
    const row = (i, c) => 230 + (i - (c - 1) / 2) * [0, 0, 0, 136, 108, 89][c], hubY = l.hubs === 1 ? [230] : [152, 308];
    const xy = (id) => (id < HUB ? [52, row(id, l.m)] : id < RIGHT ? [186, hubY[id - HUB]] : [312, row(id - RIGHT, l.n)]);
    const tall = l.m > 4 ? 78 : 92, roads = K.g(), top = K.g(), ids = [...range(l.m), ...range(l.hubs).map((h) => HUB + h), ...range(l.n).map((r) => RIGHT + r)], side = (id) => Math.floor(id / 10); stage.append(roads, top);
    let sel = null, now = null;
    // A direct trail bows round the middle dominoes, so that it never seems to touch them.
    const lift = (a, b) => { const mid = (xy(a)[1] + xy(b)[1]) / 2, near = hubY.find((y) => Math.abs(y - mid) < 50); return near === undefined ? 0 : (mid < near || (mid === near && a <= b - RIGHT) ? near - 54 : near + 54) - mid; };
    const draw1 = (s) => {
      now = s; K.clear(roads);
      s.dir.forEach((m, i) => range(l.n).forEach((r) => { if (has(m, r)) roads.append(...trail(K, xy(i), xy(RIGHT + r), { fill: 'peach-d', lift: lift(i, RIGHT + r), from: 46, gap: 44 })); }));
      s.in.forEach((m, h) => range(l.m).forEach((i) => { if (has(m, i)) roads.append(...trail(K, xy(i), xy(HUB + h), { fill: 'lilac-d', from: 46, gap: 38 })); }));
      s.out.forEach((m, h) => range(l.n).forEach((r) => { if (has(m, r)) roads.append(...trail(K, xy(HUB + h), xy(RIGHT + r), { fill: 'lilac-d', from: 36, gap: 44 })); }));
      ids.forEach((id) => {
        const g = pieces[id]; K.clear(g); const mark = sel === id ? { stroke: 'ink', 'stroke-width': 3.5 } : {};
        if (side(id) === 0) {
          const want = range(l.n).filter((r) => has(l.need[id], r)), got = rung(s, id), full = got === l.need[id], dy = tall * 0.24, spot = [[-17, -dy], [17, -dy], [-17, dy], [17, dy]];
          g.append(K.rect(-38, 4 - tall / 2, 76, tall, full ? 'sage-d' : 'paper-d', 11), K.rect(-38, -tall / 2, 76, tall, full ? 'sage' : 'paper', 11, mark), K.line(-28, 0, 28, 0, full ? 'sage-d' : 'paper-d', 2.5));
          want.forEach((r, k) => { const p = K.art(l.pics[r], ...spot[k], 29); p.style.opacity = has(got, r) ? 1 : 0.8; if (has(got, r) && !full) g.append(K.circle(...spot[k], 16.5, 'sage')); g.append(p); });
        } else if (side(id) === 1) {
          g.append(K.rect(-25, -32, 50, 72, 'lilac-d', 9), K.rect(-25, -36, 50, 72, 'lilac', 9, mark), K.line(-17, 0, 17, 0, 'lilac-d', 2.5), ...[-18, 18].flatMap((y) => DOTS[5].map(([x, dy]) => K.circle(x * 1.4, y + dy * 1.4, 2.8, 'on'))));
        } else {
          const r = id - RIGHT, all = l.need.every((need, i) => !has(need, r) || has(rung(s, i), r));
          g.append(K.rect(-34, -36, 68, 76, all ? 'sage-d' : 'sky-d', 14), K.rect(-34, -40, 68, 76, all ? 'sage' : 'sky', 14, mark), K.art(l.pics[r], 0, -2, 50));
        }
      });
    };
    const refuse = (a, b) => { // shows which picture would be set off by mistake
      const t = { dir: now.dir.slice(), in: now.in.slice(), out: now.out.slice() };
      if (a < HUB && b < RIGHT) t.in[b - HUB] |= 1 << a; else if (a < HUB) t.dir[a] |= 1 << (b - RIGHT); else t.out[a - HUB] |= 1 << (b - RIGHT);
      const wrong = l.need.reduce((m, need, i) => m | (rung(t, i) & ~need), 0); if (!wrong) return false;
      K.sfx('no'); range(l.n).forEach((r) => { if (has(wrong, r)) { pieces[RIGHT + r].shake(); K.float(stage, 286, xy(RIGHT + r)[1] - 44, 'not wanted'); } });
      return true;
    };
    const press = (id) => {
      if (sel === id) sel = null;
      else if (sel === null || side(sel) === side(id)) { sel = id; K.sfx('tap'); }
      else { const pair = sel < id ? [sel, id] : [id, sel]; if (!refuse(...pair)) act(pair); return; }
      draw1(now);
    };
    const pieces = {}; ids.forEach((id) => { const g = K.g(...xy(id)); top.append(g); pieces[id] = K.tap(g, () => press(id), side(id) === 0 ? `Push ${id + 1}` : side(id) === 1 ? `Middle domino ${id - HUB + 1}` : `Picture of a ${l.pics[id - RIGHT]}`); });
    return {
      async draw(s, prev, a) {
        if (!prev) return draw1(s);
        if (job.status(l, s).over) sel = null;
        draw1(s); K.sfx('place'); await pieces[a[1]].pop(180);
        if (job.status(l, s).over) { K.sfx('good'); await Promise.all(range(l.n).map((r) => pieces[RIGHT + r].pop(320))); }
        return undefined;
      },
      where: (s, [a, b]) => (sel === a ? [b] : sel === b ? [a] : sel === null ? [a, b] : [sel, a, b]).map((id) => ({ tap: xy(id) })),
    };
  };

  // Idea 4: domino shaped plates with holes, and plugs with pins.
  const plates = (K, stage, l, act) => {
    const k = l.par, nb = l.box.length, w = Math.min(82, 332 / nb - 8), h = 100, cw = Math.min(110, 340 / k), x = (i) => 180 + (i - (k - 1) / 2) * cw, UP = 122, DOWN = 238, bx = (p) => 180 + (p - (nb - 1) / 2) * (332 / nb), BOX = 382;
    const back = K.g(), top = K.g(), over = K.g(); stage.append(back, top, over);
    const dot = (i) => [(i % 2 ? 1 : -1) * Math.min(17, w * 0.23), [-36, -14, 14, 36][i >> 1]];
    // A plug is peach with raised pins, a plate is white with dark holes.
    const part = (o, { fill, mark } = {}) => {
      const face = fill ?? (o.isPlug ? 'peach' : 'paper'), out = [K.rect(-w / 2, -h / 2 + 4, w, h, `${face}-d`, 9), K.rect(-w / 2, -h / 2, w, h, face, 9, mark ? { stroke: 'ink', 'stroke-width': 3.5 } : {}), K.line(-w / 2 + 8, 0, w / 2 - 8, 0, `${face}-d`, 2.5)];
      range(8).forEach((i) => { const [dx, dy] = dot(i); if (has(o.mask, i)) out.push(...(o.isPlug ? [K.circle(dx + 1, dy + 2, 7.5, 'on'), K.circle(dx, dy, 7, 'butter', { stroke: 'on', 'stroke-width': 2 })] : [K.circle(dx, dy, 7.5, 'on')])); else out.push(K.circle(dx, dy, 2, `${face}-d`)); });
      return out;
    };
    const slot = (i) => [x(i), l.spots[i].kind ? UP : DOWN], home = (s, p) => (s.at.includes(p) ? slot(s.at.indexOf(p)) : [bx(p), BOX]);
    let sel = null, now = null;
    const place = (p, i) => {
      if (l.box[p].kind !== l.spots[i].kind) { K.sfx('no'); K.float(over, x(i), DOWN, 'wrong part'); return false; }
      if (!fits(l, p, i)) { // ring the pins that have no hole
        const [a, b] = l.spots[i].kind ? [l.box[p].mask, l.spots[i].mask] : [l.spots[i].mask, l.box[p].mask], ring = K.g(x(i), l.spots[i].kind ? DOWN : UP);
        range(8).forEach((d) => { if (has(a & ~b, d)) ring.append(K.circle(...dot(d), 11, 'none', { stroke: 'bad', 'stroke-width': 4 })); });
        over.append(ring); K.sfx('no'); K.float(over, x(i), DOWN + 34, 'no hole', 'bad'); K.wait(900).then(() => ring.out()); return false;
      }
      sel = null; act([p, i]); return true;
    };
    const paint = (s) => {
      now = s; K.clear(back); back.append(K.rect(10, 318, 340, 132, 'well', 16));
      l.spots.forEach((o, i) => {
        const on = s.at[i] >= 0;
        back.append(K.line(x(i), 60, x(i), UP - h / 2 - 3, 'soft', 5), K.art(on ? 'bulb' : 'bulboff', x(i), 36, 50));
        const g = K.g(x(i), o.kind ? DOWN : UP, ...part({ mask: o.mask, isPlug: !o.kind }, { fill: on ? 'sage' : undefined })), gap = K.slot({ x: x(i), y: slot(i)[1], w, h });
        back.append(g, K.tap(gap, () => { if (sel !== null) place(sel, i); }, `Place ${i + 1}`));
      });
      parts.forEach((g, p) => { K.clear(g); const [gx, gy] = home(s, p); g.at(gx, gy); g.append(...part({ mask: l.box[p].mask, isPlug: l.box[p].kind }, { mark: sel === p, fill: s.at.includes(p) ? 'sage' : undefined })); });
    };
    const parts = l.box.map((o, p) => {
      const g = K.g(bx(p), BOX); top.append(g);
      return K.drag(g, { zones: () => l.spots.map((_, i) => ({ id: i, x: slot(i)[0], y: slot(i)[1], w, h })), onDrop: (i) => (now.at[i] === p ? false : place(p, i)), label: `${o.kind ? 'Plug' : 'Plate'} ${p + 1}`,
        onTap: () => { const i = now.at.indexOf(p); if (sel !== null && sel !== p && i >= 0) { place(sel, i); return; } sel = sel === p ? null : p; K.sfx('tap'); paint(now); } });
    });
    return {
      async draw(s, prev, a) {
        if (!prev) return paint(s);
        K.sfx('place'); await parts[a[0]].move(...slot(a[1]), 200); paint(s); await parts[a[0]].pop(180);
        if (!s.at.includes(-1)) { K.sfx('good'); await K.wait(300); }
        return undefined;
      },
      where: (s, [p, i]) => [{ drag: [home(s, p), slot(i)] }],
    };
  };

  ODD.job(job);
}
})();
(() => {
// Vending Machine: trays, pipes and buttons. The same button does different things in different trays.
{
  const { ODD } = globalThis;
  const PICS = ['cup', 'flower', 'bell', 'camera', 'radio', 'cake', 'shoe', 'umbrella'], ROOM = 5, LANES = 3, RING = 8;
  const range = (n) => [...Array(n).keys()];
  const has = (m, i) => (m >> i) & 1;
  const coins = (extra) => (extra <= 0 ? 3 : extra === 1 ? 2 : 1);
  const same = (a, b) => a.every((v, i) => v === b[i]);
  const plural = (n, what) => `${n} ${what}${n === 1 ? '' : what.endsWith('s') ? 'es' : 's'}`;

  // ---- idea 1: one press moves every can that has a pipe for that button ---------------------------
  const push = (l, cans, b) => cans.map((c) => (l.go[c][b] < 0 ? c : l.go[c][b]));
  const home = (l, cans) => cans.every((c) => c === l.hatch);
  const way = (l, cans, goal = home) => { // the shortest row of presses
    const seen = new Set([cans.join()]), line = [[cans, []]];
    for (const [at, did] of line) {
      if (goal(l, at)) return did;
      for (let b = 0; b < l.nb; b++) { const t = push(l, at, b), k = t.join(); if (!seen.has(k)) { seen.add(k); line.push([t, [...did, b]]); } }
    }
    return null;
  };
  const far = (l, a, b) => Math.hypot(l.spots[a].x - l.spots[b].x, l.spots[a].y - l.spots[b].y);

  // ---- idea 2: run a card through the pipes laid so far. null means it met a gap --------------------
  const run = (l, put, word) => {
    const seen = [0].map(() => l.start);
    for (const b of word) {
      const at = seen[seen.length - 1], k = l.miss.findIndex(([v, x]) => v === at && x === b), to = k < 0 ? l.go[at][b] : put[k];
      if (k >= 0 && to < 0) return { seen, end: null };
      seen.push(to < 0 ? at : to);
    }
    return { seen, end: seen[seen.length - 1] };
  };
  const right = (l, put) => l.cards.every((c) => run(l, put, c.word).end === c.end);
  const truth = (l, k) => l.go[l.miss[k][0]][l.miss[k][1]];

  // ---- idea 3: boxes that no row of presses can tell apart -------------------------------------------
  const kinds = (lamp, go) => { // split by lamp, then again by where each button leads, until nothing splits
    let kind = lamp.slice();
    for (;;) { const names = {}, next = kind.map((k, i) => { const key = [k, ...go[i].map((t) => kind[t])].join(); return (names[key] ??= Object.keys(names).length); }); if (Math.max(...next) === Math.max(...kind)) return next; kind = next; }
  };
  const apart = (l, a, b) => { // the shortest presses that show a difference
    const line = [[a, b, []]], seen = new Set([`${a},${b}`]);
    for (const [x, y, w] of line) { if (l.lamp[x] !== l.lamp[y]) return w; [0, 1].forEach((k) => { const p = l.go[x][k], q = l.go[y][k], key = `${p},${q}`; if (!seen.has(key)) { seen.add(key); line.push([p, q, [...w, k]]); } }); }
    return null;
  };
  const alive = (s) => s.into.map((r, i) => i).filter((i) => s.into[i] === i);

  // ---- idea 4: pieces of a gate. The low bits say which shapes it takes, RING means once or more ------
  const eat = (t, from, piece) => {
    let to = 0;
    for (let i = 0; i < t.length; i++) if (has(from, i) && has(piece & 7, t[i])) to |= 1 << (i + 1);
    if (piece & RING) for (let i = 0; i < t.length; i++) if (has(to, i) && has(piece & 7, t[i])) to |= 1 << (i + 1);
    return to;
  };
  const passes = (lane, t) => lane.length > 0 && !!has(lane.reduce((at, p) => eat(t, at, p), 1), t.length);
  const known = new WeakMap();
  // For a lane that starts like this: which good tickets it could let in, and the fewest pieces to add.
  const grow = (l, lane) => {
    if (!known.has(l)) known.set(l, new Map());
    const book = known.get(l), name = lane.join(); if (book.has(name)) return book.get(name);
    const all = [...l.good, ...l.bad], g = l.good.length, best = new Map();
    const walk = (at, add) => {
      let mask = 0, leak = false;
      all.forEach((t, i) => { if (has(at[i], t.length)) { if (i < g) mask |= 1 << i; else leak = true; } });
      if (mask && !leak && add.length && !(best.get(mask)?.length <= add.length)) best.set(mask, add);
      if (lane.length + add.length >= ROOM) return;
      for (const p of l.pieces) { const next = all.map((t, i) => eat(t, at[i], p)); if (next.some((x, i) => i < g && x)) walk(next, [...add, p]); }
    };
    walk(all.map((t) => lane.reduce((at, p) => eat(t, at, p), 1)), []);
    book.set(name, best); return best;
  };
  const finish = (l, s) => { // fewest pieces still to add over all lanes, and what they are
    let table = new Map([[0, { cost: 0, plan: [] }]]);
    s.lanes.map((lane, n) => [lane, n]).reverse().forEach(([lane, n]) => { // the first empty lane is used first
      const leak = l.bad.some((t) => passes(lane, t)), opts = [[leak ? 0 : l.good.reduce((m, t, i) => (passes(lane, t) ? m | (1 << i) : m), 0), [], leak]];
      if (lane.length) grow(l, lane).forEach((add, mask) => opts.push([mask, add, false]));
      grow(l, []).forEach((add, mask) => opts.push([mask, add, lane.length > 0]));
      const next = new Map();
      table.forEach((o, m) => opts.forEach(([mask, add, wipe]) => { const k = m | mask, cost = o.cost + add.length; if (!next.has(k) || next.get(k).cost > cost) next.set(k, { cost, plan: [...o.plan, [n, add, wipe]] }); }));
      table = next;
    });
    return table.get((1 << l.good.length) - 1);
  };

  // ---- idea 5: which trays can be reached, and which can still reach the hatch -------------------------
  const spread = (n, links) => range(n).map((v) => { let m = 1 << v; for (let grew = true; grew;) { grew = false; for (const [a, b] of links) if (has(m, a) && !has(m, b)) { m |= 1 << b; grew = true; } } return m; });
  const sick = (l, add) => { const r = spread(l.n, [...l.links, ...add]); return { dusty: range(l.n).filter((v) => !has(r[l.slot], v)), stuck: range(l.n).filter((v) => !has(r[v], l.hatch)) }; };
  // Pretend the hatch leads back to the slot. Then count the groups with no way in, and those with no way out.
  const groups = (l, add) => {
    const r = spread(l.n, [...l.links, ...add, [l.hatch, l.slot]]), own = r.map((m, v) => range(l.n).reduce((k, w) => (has(m, w) && has(r[w], v) ? k | (1 << w) : k), 0)), list = [...new Set(own)];
    if (list.length === 1) return { more: 0, traps: [], lonely: [] };
    const traps = list.filter((g) => r.some((m, v) => own[v] === g && m === g)), lonely = list.filter((g) => !r.some((m, v) => own[v] !== g && (m & g)));
    return { more: Math.max(traps.length, lonely.length), traps, lonely };
  };
  const mend = (l, add) => { // one pipe at a time, always one that leaves less to do
    const moves = [];
    for (let now = add.slice(), left = groups(l, now).more; left; left--) {
      let hit = null;
      for (let a = 0; a < l.n && !hit; a++) for (let b = 0; b < l.n && !hit; b++) if (a !== b && a !== l.hatch && ![...l.links, ...now].some((x) => x[0] === a && x[1] === b) && groups(l, [...now, [a, b]]).more < left) hit = [a, b];
      if (!hit) return null; moves.push(hit); now = [...now, hit];
    }
    return moves;
  };

  const job = {
    id: 'vending',
    facets: [
      { nudge: (l) => (l.cans.length > 1 ? 'A can with no pipe for that button waits. Let the other catch up.' : 'Work backwards from the hatch. Which tray drops into it?'),
        aha: (l) => (l.cans.length > 1 ? `One set of buttons, two cans. ${l.par} presses is the shortest way for both.` : `The same button did different things in different trays. ${l.par} presses is the shortest way.`),
        term: 'Finite state machine', idea: 'A machine is always in exactly one state. The next state depends only on the current state and the input, so the same button can do different things at different times.',
        formula: 'next = δ(state, input)', use: 'Checkout flows, media players, login screens and network connections. TCP itself is specified as a state machine.',
        breaks: 'Separate flags such as isLoading and isError drift into combinations that make no sense. Replace them with one state value, and list which inputs each state accepts.' },
      { nudge: 'Follow a card up to the gap. Where must it land to finish right?', aha: (l) => `${l.par === 1 ? 'One missing pipe' : `${l.par} missing pipes`}, and only one way to make every card come true.`,
        term: 'Transition table', idea: 'A machine is complete when every state has an answer for every input. Example runs pin down the missing answers, because each run rules out every target that would end in the wrong place.',
        formula: 'answers to define = states × inputs', use: 'Writing a reducer or a protocol handler from example scenarios, then checking that every pair of state and event has a defined result.',
        breaks: 'An event arrives in a state nobody planned for, and it is dropped or crashes the screen. Write the table out, so that the type checker or a test points at the empty cell.' },
      { nudge: 'Press the same button on both. Do you land on twins again?', aha: (l) => `${l.min} boxes now do the work of ${l.n}. No row of presses can tell twins apart.`,
        term: 'State minimisation', idea: 'Two states are equivalent when no sequence of inputs can tell them apart. Drop the states that cannot be reached, merge all equivalent ones, and what is left is the one smallest machine with that behaviour.',
        formula: 'p ≡ q ⇔ same outputs for every input sequence', use: 'Lexer generators shrink their tables this way. The same test shows when two order statuses or two screens are really one.',
        breaks: 'Two states look alike now but differ three inputs later, and merging them causes a bug far from the change. Compare where each input leads, not only the current output.' },
      { nudge: 'A piece with a ring takes its shape once or many times.', aha: (l) => `Spelling out each ticket takes ${l.long} pieces. Shared pieces can do it in ${l.par}.`,
        term: 'Regular expression', idea: 'A pattern describes a whole set of strings with three tools: one thing after another, a choice, and a repeat. Every such pattern can be run as a state machine that reads one character at a time.',
        formula: 'ab · a|b · a+', use: 'Checking input formats, searching in an editor, filtering logs, and splitting source text into tokens at the front of many compilers.',
        breaks: 'It lets too much through, or hangs on one odd input. Test it with near misses, anchor both ends, and avoid nested repeats such as (a+)+ in engines that backtrack.' },
      { nudge: (l) => (l.par === 1 && !l.both ? 'Where does the stuck part end? Start the pipe there.' : 'One pipe can empty a stuck tray and fill a dusty one.'),
        aha: (l) => (l.par === 1 && !l.both ? 'One new pipe is enough here, if it starts where the stuck part ends.' : `${plural(l.par, 'new pipe')} can do both jobs, emptying the stuck trays and filling the dusty ones.`),
        term: 'Unreachable and trap states', idea: 'A state is unreachable if nothing leads to it from the start. It is a trap if nothing leads from it to an end. Search forwards from the start and backwards from the end: a healthy state is found by both.',
        formula: 'healthy = reachable from start ∩ can reach end', use: 'Checking a checkout, sign-up or order flow for screens with no way out, and for steps that no user can ever get to.',
        breaks: 'Orders sit in one status for ever, or a screen has no exit after an error. List every status with no outgoing change that is not meant to be final.' },
    ],
    goal: (l) => [l.facet === 0 && l.cans.length > 1 ? 'Bring both cans to the hatch. Every press moves both. Use few presses.' : 'Press the buttons to bring the can to the hatch in few presses.', 'Connect the missing pipes so that every card comes true.',
      `Merge twins: whatever you press, their lamps always match. Leave ${l.min}.`, 'Let the left tickets in, keep the right ones out. Use few pieces.', 'Every tray must get cans and lead them to the hatch. Few new pipes.'][l.facet],

    make(rng, f, step) {
      const field = (n, links, y, h) => ODD.plan(rng, n <= 6 ? { n, links, cols: 2, x: 82, y, w: 196, h, jitter: 0.4 } : { n, links, cols: 3, x: 48, y, w: 264, h, jitter: 0.4 });
      const fails = (l) => ODD.runLevel(job, l, job.naive(l)).status.tips < 3;
      const byY = (spots) => range(spots.length).sort((a, b) => spots[a].y - spots[b].y);
      // Gives each road one or two pipes, and each pipe a button that its tray has free.
      const wire = (plan, nb, last, both) => {
        const go = plan.spots.map(() => Array(nb).fill(-1));
        rng.shuffle(plan.links.flatMap(({ a, b }) => { const r = rng(); return r < both ? [[a, b], [b, a]] : r < (1 + both) / 2 ? [[a, b]] : [[b, a]]; })).forEach(([a, b]) => { const free = range(nb).filter((k) => go[a][k] < 0); if (a !== last && free.length) go[a][rng.pick(free)] = b; });
        return go;
      };
      if (f === 0) {
        const n = [5, 6, 7, 8][step], nb = [2, 3, 3, 3][step], low = [3, 4, 5, 6][step], high = [3, 6, 7, 9][step];
        for (;;) {
          const plan = field(n, n + 2, 46, 252), order = byY(plan.spots), hatch = order[n - 1];
          for (let t = 0; t < 250; t++) {
            const l = { facet: f, n, nb, spots: plan.spots, go: wire(plan, nb, hatch, 0.45), hatch };
            if (range(n).some((v) => v !== hatch && !way(l, [v]))) continue;
            const from = rng.shuffle(range(n).filter((v) => v !== hatch)); l.cans = from.slice(0, step > 1 ? 2 : 1);
            const best = way(l, l.cans); if (!best || best.length < low || best.length > high || (step && new Set(best).size < 2)) continue;
            l.par = best.length; if (step && !fails(l)) continue;
            return l;
          }
        }
      }
      if (f === 1) {
        const n = [4, 5, 6, 6][step], m = [1, 2, 3, 3][step], many = [2, 2, 3, 4][step];
        for (;;) {
          const plan = field(n, n + [0, 1, 1, 2][step], 44, 214), start = byY(plan.spots)[0], go = wire(plan, 2, -1, 0.7), pipes = go.flatMap((r, v) => r.flatMap((to, b) => (to < 0 ? [] : [[v, b]])));
          if (pipes.length < m + 3 || go.some((r) => r.every((x) => x < 0))) continue;
          for (let t = 0; t < 200; t++) {
            const l = { facet: f, n, spots: plan.spots, go, start, pics: rng.sample(PICS, n), miss: rng.sample(pipes, m), par: m, noUndo: true };
            l.cards = range(many).map(() => { let at = start; const word = range(rng.int(2, 4)).map(() => { const b = rng.pick([0, 1].filter((k) => go[at][k] >= 0)); at = go[at][b]; return b; }); return { word, end: at }; });
            if (new Set(l.cards.map((c) => c.word.join(''))).size < many) continue;
            const real = l.miss.map((_, k) => truth(l, k)), meets = l.cards.map((c) => { let at = start; return c.word.map((b) => { const k = l.miss.findIndex(([v, x]) => v === at && x === b); at = go[at][b]; return k; }); });
            if (real.some((_, k) => !meets.some((w) => w.includes(k)))) continue;
            // A card whose very last press is the only gap would simply name the answer.
            const plain = new Set(meets.filter((w) => w.filter((k) => k >= 0).length === 1 && w[w.length - 1] >= 0).map((w) => w[w.length - 1])).size; if (plain > [1, 1, 1, 0][step]) continue;
            let fit = 0; const fill = (k, put) => { if (k === m) { if (right(l, put)) fit++; return; } for (let to = 0; to < n && fit < 2; to++) if (to !== l.miss[k][0]) fill(k + 1, [...put, to]); }; fill(0, []);
            if (fit !== 1 || (step && !fails(l))) continue;
            return l;
          }
        }
      }
      if (f === 2) {
        const n = [4, 6, 6, 8][step], min = [3, 4, 3, 4][step];
        for (;;) {
          const lamp0 = range(min).map(() => rng.int(0, 1)), go0 = range(min).map(() => [rng.int(0, min - 1), rng.int(0, min - 1)]);
          if (new Set(lamp0).size < 2 || new Set(kinds(lamp0, go0)).size !== min) continue;
          const kind = rng.shuffle([...range(min), ...range(n - min).map(() => rng.int(0, min - 1))]), of = (k) => rng.pick(range(n).filter((i) => kind[i] === k));
          const l = { facet: f, n, min, par: n - min, noUndo: true, lamp: kind.map((k) => lamp0[k]), go: kind.map((k) => go0[k].map(of)), pics: rng.sample(PICS, n) };
          const plain = range(n).reduce((c, a) => c + range(a).filter((b) => l.lamp[a] === l.lamp[b] && same(l.go[a], l.go[b])).length, 0);
          if (step === 0 ? plain !== 1 : step === 1 ? plain !== 1 : step === 2 ? plain > 1 : plain > 0) continue; // later on, twins point at other twins
          if (l.go.some((r, i) => r.every((t) => t === i)) || (step && !fails(l))) continue;
          return l;
        }
      }
      if (f === 3) {
        const pieces = [[1, 2, 9], [1, 2, 9, 10], [1, 2, 3, 9, 10], [1, 2, 4, 3, 9, 10, 12]][step];
        const spell = (p) => p.flatMap((x) => { const from = [0, 1, 2].filter((b) => has(x & 7, b)); return range(x & RING ? rng.int(1, 3) : 1).map(() => rng.pick(from)); });
        const blur = (t) => { const r = t.slice(), i = rng.int(0, t.length - 1), k = rng.int(0, 3), b = rng.int(0, step === 3 ? 2 : 1); if (k === 0) r.splice(i, 1); else if (k === 1) r.splice(i, 0, b); else if (k === 2) r[i] = b; else r.reverse(); return r; };
        for (;;) {
          const piece = (count) => range(count).map(() => rng.pick(pieces)), plan = step === 3 ? [piece(2), piece(rng.int(2, 3))] : [piece([2, 3, 3][step])];
          if (!plan.some((p) => p.some((x) => x & RING)) || (step === 2 && !plan[0].includes(3)) || plan.some((p) => p.some((x, i) => i && (x & 7) !== 3 && (p[i - 1] & 7) !== 3 && x & p[i - 1] & 7))) continue;
          const good = [], bad = [], fresh = (t) => t.length > 0 && t.length <= ROOM && ![...good, ...bad].some((x) => x.join() === t.join());
          for (let t = 0; t < 30 && good.length < 3; t++) { const x = spell(plan[good.length % plan.length]); if (fresh(x)) good.push(x); }
          if (good.length < 3) continue;
          for (let t = 0; t < 60 && bad.length < [2, 3, 4, 4][step]; t++) { const x = blur(rng.pick(good)); if (fresh(x) && !plan.some((p) => passes(p, x))) bad.push(x); }
          if (bad.length < [2, 3, 4, 4][step]) continue;
          const l = { facet: f, pieces, good, bad, long: good.reduce((c, t) => c + t.length, 0) }, best = finish(l, job.init(l)), single = grow(l, []).get(7);
          if (!best) continue; l.par = best.cost;
          if (l.par !== plan.reduce((c, p) => c + p.length, 0) || l.long < l.par + [3, 3, 3, 2][step] || (step === 3 && single && single.length <= l.par)) continue;
          return l;
        }
      }
      const n = [6, 7, 8, 9][step], par = [1, 1, 2, 2][step];
      for (;;) {
        const plan = field(n, n + [-1, 1, 1, 1][step], 54, 306), order = byY(plan.spots), slot = order[0], hatch = order[n - 1];
        for (let t = 0; t < 300; t++) {
          const links = plan.links.map(({ a, b }) => (a === hatch || b === slot ? [b, a] : b === hatch || a === slot ? [a, b] : rng.chance(0.5) ? [a, b] : [b, a]));
          const l = { facet: f, n, spots: plan.spots, links, slot, hatch }, { dusty, stuck } = sick(l, []), g = groups(l, []);
          if (stuck.includes(slot) || g.more !== par || dusty.length + stuck.length > n - 2) continue;
          if (step === 0 ? dusty.length || stuck.length < 2 : !dusty.length || !stuck.length) continue;
          if (step > 1 && (g.traps.length < 2 || g.lonely.length < step - 1)) continue;
          l.par = par; l.both = dusty.length > 0; if (step && !fails(l)) continue;
          return l;
        }
      }
    },

    init: (l) => [{ cans: l.cans, used: 0 }, { put: (l.miss ?? []).map(() => -1), used: 0 }, { into: range(l.n ?? 0), used: 0, tried: [], miss: null }, { lanes: range(LANES).map(() => []), used: 0 }, { add: [] }][l.facet],

    // Actions: a button, or [gap, tray], [box, box], [lane, piece] (-1 empties the lane), [tray, tray].
    act(l, s, a) {
      if (l.facet === 0) { if (!(a >= 0 && a < l.nb)) return s; const cans = push(l, s.cans, a); return same(cans, s.cans) ? s : { cans, used: s.used + 1 }; }
      if (!Array.isArray(a)) return s;
      const [x, y] = a;
      if (l.facet === 1) return !l.miss[x] || !(y >= 0 && y < l.n) || y === l.miss[x][0] || s.put[x] === y ? s : { put: s.put.map((v, k) => (k === x ? y : v)), used: s.used + 1 };
      if (l.facet === 2) {
        const [p, q] = x < y ? [x, y] : [y, x]; if (p === q || s.into[p] !== p || s.into[q] !== q || s.tried.includes(`${p}-${q}`)) return s;
        const word = apart(l, p, q);
        if (word) return { ...s, used: s.used + 1, tried: [...s.tried, `${p}-${q}`], miss: { p, q, word } };
        return { ...s, used: s.used + 1, into: s.into.map((r) => (r === q ? p : r)), miss: null };
      }
      if (l.facet === 3) {
        const lane = s.lanes[x]; if (!lane || (y < 0 ? !lane.length : !(y < l.pieces.length) || lane.length >= ROOM)) return s;
        return { lanes: s.lanes.map((o, k) => (k !== x ? o : y < 0 ? [] : [...o, l.pieces[y]])), used: s.used + (y < 0 ? 0 : 1) };
      }
      return x === y || x === l.hatch || !(x >= 0 && x < l.n && y >= 0 && y < l.n) || [...l.links, ...s.add].some(([p, q]) => p === x && q === y) ? s : { add: [...s.add, [x, y]] };
    },
    status(l, s) {
      const say = (over, total, text) => ({ over, won: over, tips: coins(total - l.par), text });
      if (l.facet === 0) return say(home(l, s.cans), s.used + way(l, s.cans).length, `${plural(s.used, 'press')}, best is ${l.par}`);
      if (l.facet === 1) { const over = right(l, s.put); return say(over, s.used + (over ? 0 : s.put.filter((v, k) => v !== truth(l, k)).length), `${plural(s.used, 'pipe')} laid, best is ${l.par}`); }
      if (l.facet === 2) { const left = alive(s).length - l.min; return say(!left, s.used + left, `${s.used} ${s.used === 1 ? 'try' : 'tries'}, best is ${l.par}`); }
      if (l.facet === 3) {
        const in1 = (t) => s.lanes.some((o) => passes(o, t)), over = l.good.every(in1) && !l.bad.some(in1);
        return say(over, s.used + (over ? 0 : finish(l, s).cost), `${plural(s.used, 'piece')}, best is ${l.par}`);
      }
      const left = groups(l, s.add).more; return say(!left, s.add.length + left, `${plural(s.add.length, 'new pipe')}, best is ${l.par}`);
    },
    // The best way on from here, whatever has happened so far.
    onward(l, s) {
      if (this.status(l, s).over) return [];
      if (l.facet === 0) return way(l, s.cans);
      if (l.facet === 1) return s.put.map((v, k) => [k, truth(l, k)]).filter(([k, v]) => s.put[k] !== v);
      if (l.facet === 2) { const kind = kinds(l.lamp, l.go), left = alive(s); return left.filter((i) => left.some((j) => j < i && kind[j] === kind[i])).map((i) => [left.find((j) => kind[j] === kind[i]), i]); }
      if (l.facet === 3) return finish(l, s).plan.flatMap(([n, add, wipe]) => [...(wipe ? [[n, -1]] : []), ...add.map((p) => [n, l.pieces.indexOf(p)])]);
      return mend(l, s.add);
    },
    solve(l, s = this.init(l)) { return this.status(l, s).tips === 3 ? this.onward(l, s) : null; },
    // The obvious way: whatever looks closer, one can after the other, a pipe straight to the picture, any two alike, each ticket spelled out, one pipe per fault.
    naive(l) {
      const moves = []; let s = this.init(l); const go = (a) => { const t = this.act(l, s, a); if (t !== s) { moves.push(a); s = t; } return t; };
      if (l.facet === 0) {
        if (l.cans.length > 1) { way(l, s.cans, (_, c) => c[0] === l.hatch).forEach(go); return [...moves, ...this.onward(l, s)]; }
        for (const seen = new Set(l.cans); !this.status(l, s).over && moves.length < 12;) {
          const at = s.cans[0], b = range(l.nb).filter((k) => l.go[at][k] >= 0 && !seen.has(l.go[at][k])).sort((p, q) => far(l, l.go[at][p], l.hatch) - far(l, l.go[at][q], l.hatch))[0];
          if (b === undefined) break; go(b); seen.add(s.cans[0]);
        }
        return [...moves, ...this.onward(l, s)];
      }
      if (l.facet === 1) {
        for (const c of l.cards) { const k = l.miss.findIndex(([v, b], i) => { const at = run(l, s.put, c.word); return s.put[i] < 0 && at.end === null && at.seen[at.seen.length - 1] === v && c.word[at.seen.length - 1] === b; }); if (k >= 0) go([k, c.end === l.miss[k][0] ? truth(l, k) : c.end]); }
        return [...moves, ...this.onward(l, s)];
      }
      if (l.facet === 2) { for (let a = 0; a < l.n; a++) for (let b = a + 1; b < l.n; b++) if (!this.status(l, s).over && s.into[a] === a && s.into[b] === b && l.lamp[a] === l.lamp[b]) go([a, b]); return moves; }
      if (l.facet === 3) { l.good.forEach((t, n) => t.forEach((b) => { if (!this.status(l, s).over) go([n, l.pieces.indexOf(1 << b)]); })); return moves; }
      while (!this.status(l, s).over) { const { dusty, stuck } = sick(l, s.add); go(stuck.length ? [stuck[0], l.hatch] : [l.slot, dusty[0]]); }
      return moves;
    },

    view(K, stage, l, act) { return [buttons, gaps, twins, gate, traps][l.facet](K, stage, l, act); },
  };

  // ---- drawing ------------------------------------------------------------------------------------
  const FACE = ['sky', 'peach', 'lilac'], CALLED = ['Round', 'Pointed', 'Square'];
  const shape = (K, b, x = 0, y = 0, r = 11) => {
    const o = { stroke: 'on', 'stroke-width': Math.max(1.8, r * 0.15), 'stroke-linejoin': 'round' };
    return b === 0 ? K.circle(x, y, r, FACE[0], o) : b === 1 ? K.path(`M${x} ${y - r * 1.12}L${x + r * 1.12} ${y + r * 0.85}H${x - r * 1.12}Z`, FACE[1], o) : K.rect(x - r * 0.92, y - r * 0.92, r * 1.84, r * 1.84, FACE[2], r * 0.2, o);
  };
  const can = (K, i = 0, x = 0, y = 0) => { const c = ['rose', 'sky'][i]; return K.el('g', { transform: `translate(${x} ${y})` }, K.rect(-9, -13, 18, 27, `${c}-d`, 4), K.rect(-9, -13, 12, 27, c, 4), K.rect(-9, -4, 18, 8, 'paper', 0), K.rect(-8, -15, 16, 4, 'paper-d', 2)); };
  // A pipe from p to q. `lift` bows it to its own right hand side, so two opposite pipes never lie on each other.
  const curve = (p, q, lift = 0, r1 = 30, r2 = 33) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], len = Math.hypot(dx, dy) || 1, c = [(p[0] + q[0]) / 2 - (dy / len) * 2 * lift, (p[1] + q[1]) / 2 + (dx / len) * 2 * lift];
    const off = (a, r) => { const d = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [a[0] + ((c[0] - a[0]) / d) * r, a[1] + ((c[1] - a[1]) / d) * r]; };
    const s = off(p, r1), e = off(q, r2); return { s, c, e, at: (t) => [0, 1].map((k) => (1 - t) ** 2 * s[k] + 2 * t * (1 - t) * c[k] + t * t * e[k]) };
  };
  const pipe = (K, o, stroke = 'soft', w = 5) => [K.path(`M${o.s}Q${o.c} ${o.e}`, 'none', { stroke, 'stroke-width': w, 'stroke-linecap': 'round' }),
    K.path('M-10-8 1 0-10 8', 'none', { stroke, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: `translate(${o.e}) rotate(${(Math.atan2(o.e[1] - o.c[1], o.e[0] - o.c[0]) * 180) / Math.PI})` })];
  // Where the button sign sits: on the pipe, or beside it when the pipe is short.
  const sign = (p, q, o) => { const at = o.at(0.4), len = Math.hypot(o.e[0] - o.s[0], o.e[1] - o.s[1]), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, off = len < 52 ? 19 : 0; return [at[0] - ((q[1] - p[1]) / d) * off, at[1] + ((q[0] - p[0]) / d) * off]; };
  // The gentlest bow that keeps clear of every other tray.
  const route = (p, q, others, r1, first = 0) => {
    const tries = [first, 14, -14, 30, -30, 48, -48, 68, -68, 90, -90].map((lift) => { const o = curve(p, q, lift, r1), pts = range(17).map((i) => o.at(i / 16)); return { o, room: Math.min(99, ...pts.flatMap((a) => [...others.map((b) => Math.hypot(a[0] - b[0], a[1] - b[1])), (Math.min(a[0], 360 - a[0], a[1]) - 8) * 4])) }; });
    return (tries.find((t) => t.room > 35) ?? tries.sort((a, b) => b.room - a.room)[0]).o;
  };
  const tray = (K, { fill = 'paper', r = 27, mark } = {}) => [K.circle(0, 4, r, `${fill}-d`), K.circle(0, 0, r, fill, mark ? { stroke: mark, 'stroke-width': 3.5 } : {}), K.circle(0, 0, r - 6, 'none', { stroke: `${fill}-d`, 'stroke-width': 2 })];
  const hatch = (K, lit) => [K.rect(-32, -22, 64, 54, lit ? 'sage-d' : 'butter-d', 12), K.rect(-32, -27, 64, 54, lit ? 'sage' : 'butter', 12), K.rect(-23, -17, 46, 34, 'on', 6), K.rect(-23, -17, 46, 7, 'paper-d', 3)];
  const slot = (K) => [K.rect(-27, -23, 54, 54, 'butter-d', 12), K.rect(-27, -27, 54, 54, 'butter', 12), K.rect(-17, -4, 34, 8, 'on', 4)];

  // Idea 1: the machine with its buttons.
  const buttons = (K, stage, l, act) => {
    const xy = (v) => [l.spots[v].x, l.spots[v].y], two = l.cans.length > 1, bx = (b) => 180 + (b - (l.nb - 1) / 2) * 108, roads = K.g(), top = K.g(), keys = K.g();
    stage.append(K.rect(10, 344, 340, 106, 'well', 18), roads, top, keys);
    l.go.forEach((r, v) => r.forEach((to, b) => {
      if (to < 0) return; const back = l.go[to].includes(v), o = curve(xy(v), xy(to), back ? 9 : 0, 29, to === l.hatch ? 37 : 32), p = sign(xy(v), xy(to), o);
      roads.append(...pipe(K, o), K.circle(...p, 15, 'stage'), shape(K, b, ...p, 11));
    }));
    const trays = range(l.n).map((v) => { const g = K.g(...xy(v)); top.append(g); return g; }), cans = l.cans.map((_, i) => { const g = K.g(0, 0, can(K, i)); top.append(g); return g; });
    const seat = (s, i) => { const [x, y] = xy(s.cans[i]), both = two && s.cans[0] === s.cans[1]; return [x + (both ? (i ? 11 : -11) : 0), y]; };
    const pads = range(l.nb).map((b) => { const t = K.tile({ x: bx(b), y: 395, w: 94, h: 78, r: 18 }); keys.append(K.tap(t, () => act(b), `${CALLED[b]} button`)); return t; });
    const paint = (s) => {
      trays.forEach((g, v) => { K.clear(g); g.append(...(v === l.hatch ? hatch(K, home(l, s.cans)) : tray(K, { fill: s.cans.includes(v) ? 'butter' : 'paper' }))); });
      cans.forEach((g, i) => g.at(...seat(s, i)));
      pads.forEach((t, b) => { const works = !same(push(l, s.cans, b), s.cans) && !home(l, s.cans); t.set({ fill: 'paper' }); const p = shape(K, b, 0, 0, 21); p.style.opacity = works ? 1 : 0.3; t.firstChild.append(p); });
    };
    return {
      async draw(s, prev, b) {
        if (!prev) return paint(s);
        K.sfx('tap'); pads[b].pop(140);
        await Promise.all(cans.map((g, i) => (s.cans[i] === prev.cans[i] ? g.shake(320) : g.move(...seat(s, i), 380))));
        paint(s); if (home(l, s.cans)) { K.sfx('good'); await trays[l.hatch].pop(320); }
        return undefined;
      },
      where: (s, b) => [{ tap: [bx(b), 395] }],
    };
  };

  // Idea 2: pipes with gaps, and cards that say what should happen.
  const gaps = (K, stage, l, act) => {
    const xy = (v) => [l.spots[v].x, l.spots[v].y], roads = K.g(), top = K.g(), knobs = K.g(), foot = K.g(), others = (...not) => range(l.n).filter((v) => !not.includes(v)).map(xy);
    stage.append(roads, top, knobs, foot);
    const isGap = (v, b) => l.miss.some(([x, y]) => x === v && y === b), lines = [];
    l.go.forEach((r, v) => r.forEach((to, b) => { if (to >= 0 && !isGap(v, b)) lines.push({ v, to, b, o: curve(xy(v), xy(to), l.go[to].some((x, k) => x === v && !isGap(to, k)) ? 9 : 0, 26, 30) }); }));
    // Each gap sits beside its tray, in the direction with the most free room.
    const knob = []; [[l.start], ...l.miss].forEach(([v]) => { // the first spot is for the can at the start
      const [x, y] = xy(v), spots = range(32).map((i) => { const a = (i * Math.PI) / 16, p = [x + 50 * Math.cos(a), y + 50 * Math.sin(a)], near = [...others(v).map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) - 26), ...lines.flatMap(({ o }) => range(13).map((t) => { const q = o.at(t / 12); return Math.hypot(q[0] - p[0], q[1] - p[1]); })), ...knob.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) - 14)]; return { p, room: p[0] < 24 || p[0] > 336 || p[1] < 22 || p[1] > 296 ? -9 : Math.min(...near) }; });
      knob.push(spots.sort((a, b) => b.room - a.room)[0].p);
    });
    const first = knob.shift(), seat = [first[0] - (first[0] - xy(l.start)[0]) * 0.18, first[1] - (first[1] - xy(l.start)[1]) * 0.18];
    lines.forEach(({ v, to, b, o }) => { const p = sign(xy(v), xy(to), o); roads.append(...pipe(K, o), K.circle(...p, 14, 'stage'), shape(K, b, ...p, 10)); });
    const laid = K.g(); roads.append(laid);
    let sel = 0, now = null;
    const trays = range(l.n).map((v) => { const g = K.g(...xy(v)); top.append(g); return K.tap(g, () => { if (sel !== null) act([sel, v]); }, `Tray with a ${l.pics[v]}`); });
    const dots = l.miss.map(([v, b], k) => { const g = K.g(...knob[k]); knobs.append(g); return K.tap(g, () => { sel = k; K.sfx('tap'); paint(now); }, `${CALLED[b]} pipe from the ${l.pics[v]}`); });
    const cols = l.cards.length === 1 ? 1 : 2, rows = Math.ceil(l.cards.length / cols), ch = rows === 1 ? 84 : 62, cw = 166;
    const cardAt = (i) => [i === l.cards.length - 1 && i % 2 === 0 ? 180 : 94 + (i % 2) * 172, rows === 1 ? 392 : 348 + Math.floor(i / 2) * 70];
    const cards = l.cards.map((_, i) => { const g = K.g(...cardAt(i)); foot.append(g); return g; });
    const paint = (s) => {
      now = s; K.clear(laid);
      s.put.forEach((to, k) => { const v = l.miss[k][0]; laid.append(K.line(...xy(v), ...knob[k], to < 0 ? 'line' : 'butter-d', 5)); if (to >= 0) laid.append(...pipe(K, route(knob[k], xy(to), others(to), 16), 'butter-d')); });
      dots.forEach((g, k) => { K.clear(g); g.append(K.circle(0, 0, 22, 'transparent'), K.circle(0, 0, 18, s.put[k] < 0 ? 'stage' : 'butter', { stroke: sel === k ? 'ink' : 'butter-d', 'stroke-width': sel === k ? 4 : 3, 'stroke-dasharray': s.put[k] < 0 && sel !== k ? '5 4' : undefined }), shape(K, l.miss[k][1], 0, 0, 9)); });
      trays.forEach((g, v) => { K.clear(g); g.append(...tray(K, { r: 26, mark: v === l.start ? 'butter-d' : undefined }), K.art(l.pics[v], 0, 0, 32)); if (v === l.start) g.append(can(K, 0, seat[0] - xy(v)[0], seat[1] - xy(v)[1])); });
      cards.forEach((g, i) => {
        const { word, end } = l.cards[i], got = run(l, s.put, word).end, fill = got === null ? 'paper' : got === end ? 'sage' : 'rose', wide = word.length * 23, x0 = -(wide + 62) / 2; K.clear(g);
        g.append(K.rect(-cw / 2, -ch / 2 + 4, cw, ch - 4, `${fill}-d`, 12), K.rect(-cw / 2, -ch / 2, cw, ch - 4, fill, 12), ...word.map((b, k) => shape(K, b, x0 + 11 + k * 23, -2, 9)), K.path(`M${x0 + wide + 6}-9l8 7-8 7`, 'none', { stroke: 'on', 'stroke-width': 3.5, 'stroke-linecap': 'round' }), K.art(l.pics[end], x0 + wide + 42, -2, 36));
        if (fill !== 'paper') g.append(K.path(fill === 'sage' ? 'M-6 0-1 5 7-6' : 'M-5-5 5 5M5-5-5 5', 'none', { stroke: 'on', 'stroke-width': 3.5, 'stroke-linecap': 'round', transform: `translate(${cw / 2 - 13} ${-ch / 2 + 13})` }));
      });
    };
    return {
      async draw(s, prev, a) {
        if (!prev) { sel = s.put.findIndex((v) => v < 0); if (sel < 0) sel = null; return paint(s); }
        const next = s.put.findIndex((v) => v < 0); sel = next < 0 ? null : next;
        K.sfx('place'); paint(s); await dots[a[0]].pop(180);
        const moved = l.cards.map((c, i) => i).filter((i) => run(l, s.put, l.cards[i].word).end !== run(l, prev.put, l.cards[i].word).end);
        if (moved.some((i) => run(l, s.put, l.cards[i].word).end !== l.cards[i].end)) K.sfx('no');
        await Promise.all(moved.map((i) => cards[i].pop(260)));
        if (right(l, s.put)) { // the longest card runs once, for show
          const c = l.cards.slice().sort((p, q) => q.word.length - p.word.length)[0], g = K.g(...xy(l.start), can(K)); stage.append(g); K.sfx('good');
          await K.walk(g, run(l, s.put, c.word).seen.slice(1).map(xy), 3); await trays[c.end].pop(220); g.remove();
        }
        return undefined;
      },
      where: (s, [k, v]) => [...(sel === k ? [] : [{ tap: knob[k] }]), { tap: xy(v) }],
    };
  };

  // Idea 3: boxes with a lamp and two buttons. Each button shows the box it leads to.
  const twins = (K, stage, l, act) => {
    const rows = l.n / 2, step = Math.min(180, 398 / rows), h = step - 12, y0 = 8 + (398 - step * rows) / 2, xy = (i) => [94 + (i % 2) * 172, y0 + step * (Math.floor(i / 2) + 0.5)], w = 162, back = K.g(), top = K.g(), foot = K.g(); stage.append(back, foot, top);
    let sel = null, now = null;
    const boxes = range(l.n).map((i) => { const g = K.g(...xy(i)); top.append(g); return K.tap(g, () => { if (now.into[i] !== i) return; if (sel === null) { sel = i; K.sfx('tap'); paint(now); } else if (sel === i) { sel = null; paint(now); } else { const a = sel; sel = null; paint(now); act([a, i]); } }, `Box with a ${l.pics[i]}`); });
    const big = Math.min(62, h * 0.52);
    const paint = (s, hot = []) => {
      now = s; K.clear(back); K.clear(foot);
      boxes.forEach((g, i) => {
        K.clear(g); g.at(...xy(i)); if (s.into[i] === i && !g.parentNode) top.append(g);
        if (s.into[i] !== i) { g.remove(); back.append(K.rect(xy(i)[0] - w / 2, xy(i)[1] - h / 2, w, h, 'none', 14, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 7' })); return; }
        const face = 'paper', bad = hot.includes(i) || (!hot.length && s.miss && (s.miss.p === i || s.miss.q === i));
        g.append(K.rect(-w / 2, -h / 2 + 4, w, h, `${face}-d`, 14), K.rect(-w / 2, -h / 2, w, h, face, 14, sel === i ? { stroke: 'ink', 'stroke-width': 4 } : bad ? { stroke: 'bad', 'stroke-width': 4 } : {}));
        g.append(K.rect(-74, -h / 2 + 7, 54, h * 0.4, l.lamp[i] ? 'on' : 'paper', 9, { stroke: l.lamp[i] ? 'on' : 'paper-d', 'stroke-width': 2.5 }), K.art(l.lamp[i] ? 'bulb' : 'bulboff', -47, -h * 0.3 + 7, big * 0.62), K.art(l.pics[i], -47, h * 0.22, big * 0.94), K.line(-12, -h / 2 + 12, -12, h / 2 - 12, `${face}-d`, 2.5));
        [0, 1].forEach((b) => { const y = (b ? 1 : -1) * h * 0.23; g.append(shape(K, b, 10, y, 11), K.path(`M28 ${y - 6}l6 6-6 6`, 'none', { stroke: 'on', 'stroke-width': 3, 'stroke-linecap': 'round' }), K.art(l.pics[s.into[l.go[i][b]]], 58, y, Math.min(38, h * 0.42))); });
      });
      if (!s.miss) { foot.append(K.text(180, 430, s.used ? 'Every arrow now leads to the one that stayed' : 'Tap two that are twins', { size: 16, fill: 'soft', w: 330, lines: 1 })); return; }
      // The presses that tell the two apart.
      [s.miss.p, s.miss.q].forEach((i, k) => {
        const end = s.miss.word.reduce((v, b) => l.go[v][b], i), n = s.miss.word.length, x = 94 + k * 172 - (n * 22 + 58) / 2;
        foot.append(K.rect(94 + k * 172 - 81, 408, 162, 42, 'well', 12), K.art(l.pics[i], x + 14, 429, 28), ...s.miss.word.map((b, j) => shape(K, b, x + 40 + j * 22, 429, 8)), K.art(l.lamp[end] ? 'bulb' : 'bulboff', x + n * 22 + 46, 429, 30));
      });
    };
    return {
      async draw(s, prev, pair) {
        if (!prev) return paint(s);
        const [a, b] = pair; sel = null;
        if (s.miss) {
          K.sfx('no'); let [p, q] = [s.miss.p, s.miss.q];
          for (const k of s.miss.word) { paint(s, [s.into[p], s.into[q]]); await K.wait(230); p = l.go[p][k]; q = l.go[q][k]; }
          paint(s); await Promise.all([boxes[s.miss.p].shake(240), boxes[s.miss.q].shake(240)]); return undefined;
        }
        const [p, q] = a < b ? [a, b] : [b, a]; K.sfx('whoosh'); top.append(boxes[q]); await boxes[q].move(...xy(p), 320);
        paint(s); await boxes[p].pop(200); if (alive(s).length === l.min) { K.sfx('good'); await K.wait(300); }
        return undefined;
      },
      where: (s, [a, b]) => (sel === a ? [b] : sel === b ? [a] : sel === null ? [a, b] : [sel, a, b]).map((i) => ({ tap: xy(i) })),
    };
  };

  // Idea 4: tickets above, three lanes of a gate in the middle, pieces below.
  const gate = (K, stage, l, act) => {
    const rows = Math.max(l.good.length, l.bad.length), th = Math.min(48, 150 / rows), ty = (i) => 44 + th * (i + 0.5), laneY = (n) => 232 + n * 58, np = l.pieces.length, pw = Math.min(64, 340 / np), px = (k) => 180 + (k - (np - 1) / 2) * pw;
    const head = K.g(), body = K.g(), foot = K.g(); stage.append(head, body, foot);
    let sel = 0, now = null;
    // One piece: a shape, two shapes side by side for a choice, and a ring of arrows for a repeat.
    const piece = (p, size) => {
      const on = [0, 1, 2].filter((b) => has(p & 7, b)), r = size * (p & RING ? 0.17 : on.length > 1 ? 0.18 : 0.26), a = size * 0.36, out = [];
      if (p & RING) out.push(K.path(`M${-a * 0.55} ${-a * 0.84}A${a} ${a} 0 1 0 ${a * 0.55} ${-a * 0.84}`, 'none', { stroke: 'on', 'stroke-width': 3, 'stroke-linecap': 'round' }), K.path(`M${a * 0.55 + 7} ${-a * 0.84 - 5}l-8 4 5 8`, 'none', { stroke: 'on', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      if (on.length > 1) return [...out, K.line(size * 0.24, -size * 0.3, -size * 0.24, size * 0.3, 'paper-d', 3), shape(K, on[0], -size * 0.2, -size * 0.17, r), shape(K, on[1], size * 0.2, size * 0.18, r)];
      return [...out, shape(K, on[0], 0, 0, r)];
    };
    const lanes = range(LANES).map((n) => { const g = K.g(180, laneY(n)); body.append(g); return K.tap(g, () => { sel = n; K.sfx('tap'); paint(now); }, `Lane ${n + 1}`); });
    const bins = K.g(); body.append(bins);
    const tray1 = l.pieces.map((p, k) => { const t = K.tile({ x: px(k), y: 420, w: pw - 6, h: 52, r: 11 }); t.firstChild.append(...piece(p, Math.min(50, pw - 4))); foot.append(K.tap(t, () => { if (now.lanes[sel].length < ROOM) act([sel, k]); }, `${p & RING ? 'Repeating' : 'Single'} piece ${k + 1}`)); return t; });
    const tickets = [l.good, l.bad].map((list, side) => list.map((_, i) => { const g = K.g(94 + side * 172, ty(i)); head.append(g); return g; }));
    head.append(K.text(94, 24, 'Let in', { size: 17, fill: 'ink' }), K.text(266, 24, 'Keep out', { size: 17, fill: 'ink' }));
    const inside = (s, t) => s.lanes.some((o) => passes(o, t));
    const paint = (s) => {
      now = s; K.clear(bins);
      tickets.forEach((list, side) => list.forEach((g, i) => {
        const t = [l.good, l.bad][side][i], open = inside(s, t), fill = !open ? 'paper' : side ? 'rose' : 'sage', h = th - 8; K.clear(g);
        g.append(K.rect(-80, -h / 2 + 3, 160, h, `${fill}-d`, 9), K.rect(-80, -h / 2, 160, h, fill, 9), ...t.map((b, k) => shape(K, b, -64 + k * 23, 0, 8.5)), K.line(42, -h / 2 + 5, 42, h / 2 - 5, `${fill}-d`, 2, { 'stroke-dasharray': '3 4' }));
        g.append(open ? K.path('M51 0H69M62-7l7 7-7 7', 'none', { stroke: 'on', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }) : K.path('M52-9V9M60-9V9M68-9V9', 'none', { stroke: 'on', 'stroke-opacity': 0.6, 'stroke-width': 3, 'stroke-linecap': 'round' }));
      }));
      lanes.forEach((g, n) => {
        const lane = s.lanes[n], leak = l.bad.some((t) => passes(lane, t)), works = !leak && l.good.some((t) => passes(lane, t)); K.clear(g);
        g.append(K.rect(-170, -26, 340, 52, leak ? 'rose' : works ? 'sage' : 'well', 13, sel === n ? { stroke: 'ink', 'stroke-width': 3 } : {}), K.path('M-160-7l8 7-8 7', 'none', { stroke: leak || works ? 'on' : 'soft', 'stroke-width': 3.5, 'stroke-linecap': 'round' }));
        range(ROOM).forEach((k) => { const x = -122 + k * 52; if (lane[k] === undefined) g.append(K.rect(x - 22, -21, 44, 42, 'none', 9, { stroke: leak || works ? 'on' : 'line', 'stroke-opacity': leak || works ? 0.25 : 1, 'stroke-width': 1.8, 'stroke-dasharray': '4 5' })); else g.append(K.el('g', { transform: `translate(${x} 0)` }, K.rect(-22, -18, 44, 41, 'paper-d', 9), K.rect(-22, -21, 44, 41, 'paper', 9), ...piece(lane[k], 42))); });
        if (lane.length) { const x = K.g(326, laneY(n), K.rect(-20, -22, 40, 44, 'transparent', 8), K.path('M-7-7 7 7M7-7-7 7', 'none', { stroke: leak || works ? 'on' : 'soft', 'stroke-width': 4, 'stroke-linecap': 'round' })); bins.append(K.tap(x, () => act([n, -1]), `Empty lane ${n + 1}`)); }
      });
    };
    return {
      async draw(s, prev, a) {
        if (!prev) return paint(s);
        sel = a[0]; K.sfx(a[1] < 0 ? 'soft' : 'place'); paint(s);
        const moved = tickets.flatMap((list, side) => list.filter((_, i) => inside(s, [l.good, l.bad][side][i]) !== inside(prev, [l.good, l.bad][side][i])));
        if (l.bad.some((t) => inside(s, t) && !inside(prev, t))) K.sfx('no');
        await Promise.all([K.wait(160), ...moved.map((g) => g.pop(260))]);
        if (job.status(l, s).over) { K.sfx('good'); await K.wait(400); }
        return undefined;
      },
      where: (s, [n, k]) => (k < 0 ? [{ tap: [326, laneY(n)] }] : [...(sel === n ? [] : [{ tap: [28, laneY(n)] }]), { tap: [px(k), 420] }]),
    };
  };

  // Idea 5: trays that fill up for ever, and trays that never see a can.
  const traps = (K, stage, l, act) => {
    const xy = (v) => [l.spots[v].x, l.spots[v].y], roads = K.g(), top = K.g(); let sel = null, now = null;
    const web = (x, y, r) => K.path(`M${x} ${y}m${-r} 0H${x + r}M${x} ${y - r}V${y + r}M${x - r * 0.7} ${y - r * 0.7}L${x + r * 0.7} ${y + r * 0.7}M${x + r * 0.7} ${y - r * 0.7}L${x - r * 0.7} ${y + r * 0.7}M${x} ${y - r * 0.55}L${x + r * 0.4} ${y - r * 0.4} ${x + r * 0.55} ${y} ${x + r * 0.4} ${y + r * 0.4} ${x} ${y + r * 0.55} ${x - r * 0.4} ${y + r * 0.4} ${x - r * 0.55} ${y} ${x - r * 0.4} ${y - r * 0.4}Z`, 'none', { stroke: 'on', 'stroke-width': 1.7, 'stroke-opacity': 0.55 });
    const pile = (x, y, z) => K.el('g', { transform: `translate(${x} ${y}) scale(${z})` }, can(K, 0, -11, 5), can(K, 0, 11, 5), can(K, 0, 0, -8));
    stage.append(roads, top, K.rect(10, 408, 340, 42, 'well', 14), K.circle(52, 429, 15, 'rose'), pile(52, 429, 0.55), K.text(112, 429, 'cans stuck', { size: 15, fill: 'ink' }), K.circle(206, 429, 15, 'paper-d'), web(206, 429, 13), K.text(270, 429, 'never filled', { size: 15, fill: 'ink' }));
    const trays = range(l.n).map((v) => { const g = K.g(...xy(v)); top.append(g); return K.tap(g, () => press(v), v === l.slot ? 'Coin slot' : v === l.hatch ? 'Hatch' : `Tray ${v + 1}`); });
    const press = (v) => { if (sel === v) sel = null; else if (sel === null) { if (v !== l.hatch) { sel = v; K.sfx('tap'); } } else { const a = sel; sel = null; paint(now); act([a, v]); return; } paint(now); };
    const paint = (s) => {
      now = s; const { dusty, stuck } = sick(l, s.add); K.clear(roads);
      l.links.forEach(([a, b]) => roads.append(...pipe(K, curve(xy(a), xy(b), 0, 30, b === l.hatch ? 38 : 33))));
      s.add.forEach(([a, b]) => { const back = [...l.links, ...s.add].some(([p, q]) => p === b && q === a); roads.append(...pipe(K, route(xy(a), xy(b), range(l.n).filter((v) => v !== a && v !== b).map(xy), 30, back ? 14 : 0), 'butter-d', 6.5)); });
      trays.forEach((g, v) => {
        const never = dusty.includes(v), full = stuck.includes(v); K.clear(g);
        if (v === l.slot) g.append(...slot(K)); else if (v === l.hatch) g.append(...hatch(K, !dusty.length && !stuck.length));
        else g.append(...tray(K, { fill: never ? 'paper' : full ? 'rose' : 'sage', r: 28 }), never ? web(0, 0, 20) : full ? pile(0, 1, 0.85) : can(K, 0, 0, 0));
        if (sel === v) g.append(K.circle(0, 0, 34, 'none', { stroke: 'ink', 'stroke-width': 4 }));
      });
    };
    return {
      async draw(s, prev, a) {
        if (!prev) return paint(s);
        sel = null; K.sfx('place'); const was = sick(l, prev.add), is = sick(l, s.add), better = range(l.n).filter((v) => (was.dusty.includes(v) && !is.dusty.includes(v)) || (was.stuck.includes(v) && !is.stuck.includes(v)));
        paint(s); await Promise.all([K.wait(200), ...better.map((v) => trays[v].pop(300))]);
        if (!is.dusty.length && !is.stuck.length) { // one can goes through a new pipe and out
          const last = s.add[s.add.length - 1], links = [...l.links, ...s.add], path = (from, to) => { const came = { [from]: -1 }, line = [from]; for (const v of line) for (const [p, q] of links) if (p === v && came[q] === undefined) { came[q] = v; line.push(q); } const out = []; for (let v = to; v !== -1; v = came[v]) out.unshift(v); return out; };
          const trip = [...path(l.slot, last[0]), ...path(last[1], l.hatch)], g = K.g(...xy(l.slot), can(K)); stage.append(g); K.sfx('good');
          for (const v of trip.slice(1)) await g.move(...xy(v), Math.min(240, 1700 / trip.length)); g.remove(); await trays[l.hatch].pop(220);
        }
        return undefined;
      },
      where: (s, [a, b]) => [...(sel === null || sel === a ? [] : [sel]), ...(sel === a ? [] : [a]), b].map((v) => ({ tap: xy(v) })),
    };
  };

  ODD.job(job);
}
})();
(() => {
// Light Switches: current climbs the wires as far as the switches let it. Get it to the lamp with the fewest flips.
{
  const { ODD } = globalThis;
  const range = (n) => Array.from({ length: n }, (_, i) => i), ones = (n) => { let k = 0; for (; n; n &= n - 1) k++; return k; };
  const NAMES = ['A', 'B', 'C', 'D', 'E'], HUES = ['rose', 'sky', 'sage', 'peach', 'lilac'], THINGS = ['radio', 'bulb', 'pot', 'bell', 'umbrella'];
  const SHAPES = { 2: [0, 1], 3: [[0, 1], 2], 4: [[0, 1], [2, 3]] }; // which gates hang together on the two boards

  // Wiring is a gate { s, up }, or parts in a row, or parts side by side. Settings are the bits of a number, 1 for up.
  const passes = (w, bits) => (w.row ? w.row.every((x) => passes(x, bits)) : w.side ? w.side.some((x) => passes(x, bits)) : (bits >> w.s & 1) === w.up);
  const gates = (w) => (w.row || w.side ? (w.row || w.side).flatMap(gates) : [w]);
  const board = (l, joins, ups) => { let j = 0; const build = (x) => { if (typeof x === 'number') return { s: l.letters[x], up: ups[x], gate: x }; const join = j++, parts = x.map(build); return { [joins[join]]: parts, join }; }; return build(SHAPES[l.letters.length]); };
  const leftBoard = (l) => board(l, l.joins, l.ups);
  const clash = (l, s) => { const a = leftBoard(l), b = board(l, s.joins, s.ups); return range(1 << l.n).find((bits) => passes(a, bits) === passes(b, bits)); }; // the left lamp shines when its wiring does not pass

  // Is everybody or everything content with these settings?
  const fine = (l, bits) => (l.kind === 'light' ? passes(l.wires, bits) : l.guests.every((g) => g.some((w) => passes(w, bits))));
  const near = (l, bits) => { let best = null; for (let m = 0; m < 1 << l.n; m++) if (fine(l, m) && (best === null || ones(m ^ bits) < ones(best ^ bits))) best = m; return best; };
  const answers = (l) => range(1 << l.n).filter((m) => fine(l, m));
  // Which switches to flip so that every lamp is lit, fewest first.
  const presses = (l, lamps) => { let best = null; const all = (1 << l.lamps) - 1; for (let m = 0; m < 1 << l.n; m++) { const end = l.wired.reduce((x, w, i) => (m >> i & 1 ? x ^ w : x), lamps); if (end === all && (best === null || ones(m) < ones(best))) best = m; } return best; };
  const bitsOf = (n, m) => range(n).filter((i) => m >> i & 1);

  // ---- making wiring ----
  const grow = (rng, parts, row) => { // splits a number of gates into rows and side-by-sides, turn about
    if (parts === 1) return {};
    const many = parts === 2 ? 2 : rng.int(2, Math.min(3, parts)), sizes = Array(many).fill(1); for (let k = parts - many; k > 0; k--) sizes[rng.int(0, many - 1)]++;
    return { [row ? 'row' : 'side']: sizes.map((p) => grow(rng, p, !row)) };
  };
  // Nine gates seldom make a board that is far from solved, so the hardest ones start from shapes that do.
  const _ = {}, R = (...row) => ({ row }), S = (...side) => ({ side }), HARD = [R(_, S(R(_, _), R(_, _, _), R(_, _, _))), R(S(R(_, _, _), R(_, _), R(_, _, _)), _), R(_, S(R(_, S(_, _)), R(_, _, _), R(_, _))), R(S(R(_, _, _), R(_, S(_, _)), R(_, _)), _),
    R(S(R(S(_, _, _), _), R(_, _), R(_, _)), _), S(R(S(_, _), _, _), R(S(R(_, _), R(_, _)), _)), S(R(_, _, S(_, _)), R(_, S(R(_, _), R(_, _)))), S(R(S(R(_, _), R(_, _)), _), R(_, S(_, _), _)), S(R(_, S(_, _), _), R(S(R(_, _), R(_, _)), _))];
  // Every setting that lights the lamp, worked out all at once: bit m of the answer stands for setting m.
  const COLUMNS = range(5).map((i) => range(32).reduce((a, m) => (m >> i & 1 ? a | 1 << m : a), 0));
  const table = (w) => (w.row ? w.row.reduce((a, x) => a & table(x), -1) : w.side ? w.side.reduce((a, x) => a | table(x), 0) : w.up ? COLUMNS[w.s] : ~COLUMNS[w.s]);
  // Gives every gate a switch. Neighbours never share one.
  const letter = (rng, n, w) => { const how = w.row ? 'row' : 'side', names = rng.shuffle(range(n)); return { [how]: w[how].map((x) => (x.row || x.side ? letter(rng, n, x) : { s: names.pop(), up: rng.chance(0.62) ? 1 : 0 })) }; };
  // How much room a wiring takes, and how far it can be blown up to fill the stage.
  const PLAIN = { gw: 50, gh: 40, gap: 20, gx: 14, low: 16, high: 16, under: 0 };
  const size = (w, o) => { const kids = (w.row || w.side)?.map((x) => size(x, o)); if (!kids) return { w: o.gw, h: o.gh }; return w.row ? { w: Math.max(...kids.map((x) => x.w)), h: kids.reduce((a, x) => a + x.h, 0) + w.row.slice(1).reduce((a, x) => a + o.gap + (x.side ? o.under : 0), 0) } : { w: kids.reduce((a, x) => a + x.w, 0) + o.gx * (kids.length - 1), h: Math.max(...kids.map((x) => x.h)) + o.low + o.high }; };
  const zoom = (w) => { const raw = size(w, PLAIN); return Math.min(1.5, 324 / raw.w, 232 / raw.h); };

  ODD.job({
    id: 'switches',
    facets: [
      { nudge: 'Follow each way up. Which one needs the fewest switches moved?', aha: 'In a row, every gate must let it through. Side by side, one open gate is enough.',
        term: 'Logic gates', idea: 'Contacts in a row conduct only when all of them do: AND. Contacts side by side conduct when any of them does: OR. A contact that opens when pressed is NOT.',
        formula: 'row = A ∧ B, side by side = A ∨ B', use: 'Feature flags, access rules and search filters are this wiring written as text: all of these, any of those, none of that.',
        breaks: 'Mixing AND with OR without brackets goes wrong, because AND binds tighter. If a rule lets in the wrong people, add the brackets and test every combination.' },
      { nudge: 'When does the left lamp stay dark? Build the exact opposite of its wiring.', aha: 'Every gate turned over and every join swapped: that makes the exact opposite.',
        term: 'De Morgan’s laws', idea: 'The opposite of “A and B” is “not A, or not B”. The opposite of “A or B” is “not A, and not B”. Turn over every part and swap every join.',
        formula: '¬(A ∧ B) = ¬A ∨ ¬B', use: 'Turning a nested condition into an early return, inverting a filter, or rewriting a WHERE clause so that it can use an index.',
        breaks: 'The usual slip is to turn over the parts but keep the AND. It fails only when some parts are true and others false, so test those mixed cases.' },
      { nudge: 'Push under a lamp that is already lit and see where it goes.',
        aha: (l) => { const d = (l.target - l.start + (1 << l.n)) % (1 << l.n); return l.start + d < 1 << l.n ? `${l.start} and ${d} more make ${l.target}. Lit lamps went out and passed it to the left.` : `${l.start} and ${d} more ran off the end and came round to ${l.target}.`; },
        term: 'Binary addition and carry', idea: 'Each place holds 0 or 1 and is worth twice the one to its right. One and one leave 0 and pass 1 on, and a run of ones passes it all the way along.',
        formula: '0111 + 0001 = 1000', use: 'This is how processors add. The longest chain of carries limits a simple adder, so fast ones work the carries out ahead.',
        breaks: 'With a fixed number of places the last carry falls off the end. A 32-bit counter jumps from its largest value to zero, or to a negative number.' },
      { nudge: 'Find a lamp with few wires. What does that leave no choice about?', aha: (l) => `${l.par} switches were enough. The order never mattered, and flipping one twice changes nothing.`,
        term: 'XOR', idea: 'XOR is true when exactly one side is true. Doing the same thing twice cancels out and order never matters, so only an odd or even number of flips counts.',
        formula: 'a ⊕ b ⊕ b = a', use: 'Toggling a flag bit, stream ciphers that XOR a message with a key stream, and finding the one unpaired number in a list.',
        breaks: 'Using the same key stream twice cancels the key and leaves the two messages mixed together, which can be untangled. Never use a key stream again.' },
      { nudge: 'Start with a guest who has only one wish.', aha: 'A guest with one wish left you no choice, and that settled the next guest.',
        term: 'Satisfiability (SAT)', idea: 'Given rules like “this one or not that one”, find settings that please them all. Start with rules that have one option left, because each forced choice shortens others.',
        formula: 'n switches, 2ⁿ settings', use: 'Package managers solve this to pick versions that fit together. Chip checkers and timetable tools use the same kind of solver.',
        breaks: 'Sometimes no setting pleases every rule. Look for the smallest group of rules that clash, often two packages that insist on different versions of a third.' },
    ],
    goal: (l) => ({ light: 'Light the lamp with the fewest flips.', twin: 'Make the right lamp match the left one, which shines without current.', carry: 'Match the pattern on top with the fewest pushes.',
      flip: 'Light every lamp with the fewest flips.', party: 'Please every guest with the fewest flips. One wish each is enough.' })[l.kind],

    make(rng, f, step) {
      for (;;) {
        const l = { kind: ['light', 'twin', 'carry', 'flip', 'party'][f], facet: f, step };
        if (l.kind === 'light') {
          l.n = [3, 3, 4, 5][step]; l.start = 0; l.par = [1, 2, 2, 3][step];
          l.wires = { side: [{ row: [{ s: 0, up: 1 }, { s: 1, up: 1 }] }, { s: 2, up: 1 }] };
          if (step) { // start where exactly one answer is nearest, and it is the wanted number of flips away
            let shape = step === 3 ? rng.pick(HARD) : null, starts = []; while (!shape || zoom(shape) < 0.92) shape = grow(rng, step === 1 ? 5 : 7, rng.chance(0.5));
            for (let k = 0; k < (step === 3 ? 3000 : 40) && !starts.length; k++) {
              l.wires = letter(rng, l.n, shape); const good = bitsOf(1 << l.n, table(l.wires)); if (!good.length || good.length > [0, 2, 6, 7][step]) continue; // with more answers than this, one is always nearer
              const all = gates(l.wires); if (new Set(all.map((g) => g.s)).size < l.n || new Set(all.map((g) => g.up)).size < 2) continue;
              starts = range(1 << l.n).filter((m) => { const far = good.map((x) => ones(x ^ m)); return Math.min(...far) === l.par && far.filter((d) => d === l.par).length === 1; });
            }
            if (!starts.length) continue; l.start = rng.pick(starts);
          }
        }
        if (l.kind === 'twin') {
          const many = [2, 2, 3, 4][step]; l.n = many; l.letters = range(many); l.noUndo = true;
          l.joins = range(many - 1).map((_, i) => (step === 0 ? 'row' : rng.pick(['row', 'side']))); if (many > 2 && l.joins.slice(1).some((j) => j === l.joins[0])) continue;
          l.ups = range(many).map(() => (step === 0 ? 1 : rng.int(0, 1))); if (step === 1 && (l.joins[0] === 'row' || l.ups[0] === l.ups[1])) continue; if (many > 2 && new Set(l.ups).size < 2) continue;
          // The right board starts as a plain copy. On the hardest board it starts in a muddle.
          l.from = step === 3 ? { joins: range(many - 1).map(() => rng.pick(['row', 'side'])), ups: range(many).map(() => rng.int(0, 1)) } : { joins: l.joins.slice(), ups: l.ups.slice() }; l.par = 1;
          if (step === 3 && (l.from.joins.filter((j, i) => j === l.joins[i]).length < 2 || l.from.ups.filter((u, i) => u === l.ups[i]).length !== 2 || clash(l, l.from) === undefined)) continue;
        }
        if (l.kind === 'carry') {
          l.n = step > 1 ? 5 : 4; const top = 1 << l.n; l.start = step ? rng.int(1, top - 1) : 3; l.target = step ? rng.int(1, top - 1) : 4;
          const d = (l.target - l.start + top) % top; l.par = ones(d); if (!d || (step && l.par !== 2)) continue;
          if (step === 3 ? l.target > l.start : l.target < l.start) continue; if (step && ones(l.start & d) < (step === 1 ? 1 : 2) - (step === 3 ? 1 : 0)) continue;
        }
        if (l.kind === 'flip') {
          l.n = [3, 4, 5, 5][step]; l.lamps = [4, 4, 5, 6][step]; l.par = [2, 3, 3, 4][step];
          l.wired = range(l.n).map(() => rng.sample(range(l.lamps), step ? rng.int(2, 3) : 2).reduce((m, i) => m | 1 << i, 0));
          const on = range(l.lamps).map((i) => l.wired.filter((w) => w >> i & 1).length); if (on.some((c) => c < 1 || c > 3) || new Set(l.wired).size < l.n) continue;
          l.start = rng.sample(range(l.n), l.par).reduce((m, i) => m ^ l.wired[i], (1 << l.lamps) - 1); const lit = ones(l.start); if (lit > l.lamps - 2 || (step && lit < 1)) continue;
          if (ones(presses(l, l.start)) !== l.par) continue;
        }
        if (l.kind === 'party') {
          l.n = [3, 4, 5, 5][step]; const many = [4, 6, 8, 8][step], end = rng.int(0, (1 << l.n) - 1); l.par = [1, 2, 3, 4][step];
          l.start = rng.sample(range(l.n), l.par).reduce((m, i) => m ^ 1 << i, end);
          const wish = (s, right) => ({ s, up: right ? end >> s & 1 : 1 - (end >> s & 1) }), order = rng.shuffle(range(l.n));
          // A chain: one guest with a single wish, then guests whose other wish is already lost. Spare guests fill the table.
          l.guests = order.map((s, i) => (i ? [wish(s, true), wish(rng.pick(order.slice(0, i)), false)] : [wish(s, true)]));
          while (l.guests.length < many) { const [a, b] = rng.sample(range(l.n), 2); l.guests.push([wish(a, true), wish(b, rng.chance(0.4))]); }
          l.guests = rng.shuffle(l.guests.map((g) => rng.shuffle(g))); l.who = rng.sample(range(12), many);
          if (new Set(l.guests.map((g) => JSON.stringify(g.slice().sort((a, b) => a.s - b.s)))).size < many || answers(l).length !== 1) continue;
          if (l.guests.filter((g) => !g.some((w) => passes(w, l.start))).length < Math.min(3, step + 1)) continue;
        }
        if (step) { const { status } = ODD.runLevel(this, l, this.naive(l)); if (status.tips === 3) continue; }
        return l;
      }
    },
    init: (l) => (l.kind === 'twin' ? { joins: l.from.joins.slice(), ups: l.from.ups.slice(), show: 0, tries: 0, bad: false, done: false } : { now: l.start, used: 0 }),

    // An action is a switch by number. On the two boards it is { gate }, { join }, 'go', or { flip } to try a setting for nothing.
    act(l, s, a) {
      if (this.status(l, s).over) return s;
      if (l.kind === 'twin') {
        if (a === 'go') { if (s.bad) return s; const at = clash(l, s); return at === undefined ? { ...s, tries: s.tries + 1, done: true, show: range(1 << l.n).find((bits) => !passes(leftBoard(l), bits)) } : { ...s, tries: s.tries + 1, show: at, bad: true }; }
        if (a && a.flip >= 0 && a.flip < l.n) return { ...s, show: s.show ^ 1 << a.flip };
        if (a && s.ups[a.gate] !== undefined) return { ...s, bad: false, ups: s.ups.map((u, i) => (i === a.gate ? 1 - u : u)) };
        if (a && s.joins[a.join] !== undefined) return { ...s, bad: false, joins: s.joins.map((j, i) => (i === a.join ? (j === 'row' ? 'side' : 'row') : j)) };
        return s;
      }
      if (!Number.isInteger(a) || a < 0 || a >= l.n) return s;
      return { now: l.kind === 'carry' ? (s.now + (1 << a)) % (1 << l.n) : l.kind === 'flip' ? s.now ^ l.wired[a] : s.now ^ 1 << a, used: s.used + 1 };
    },
    status(l, s) {
      if (l.kind === 'twin') return { over: s.done, won: s.done, tips: Math.max(1, 3 - Math.max(0, s.tries - (s.done ? 1 : 0))), text: s.tries ? `${s.tries} ${s.tries === 1 ? 'test' : 'tests'}, best is 1` : 'No tests yet', why: 'The lamps still disagree.' };
      const left = l.kind === 'carry' ? ones((l.target - s.now + (1 << l.n)) % (1 << l.n)) : l.kind === 'flip' ? ones(presses(l, s.now)) : ones(near(l, s.now) ^ s.now), what = l.kind === 'carry' ? 'push' : 'flip';
      // While moves are left nobody can tell yet, so the coins must not point at a wrong switch.
      return { over: left === 0, won: left === 0, tips: left && s.used < l.par ? null : Math.max(1, 3 - Math.max(0, s.used + left - l.par)), text: `${s.used} ${s.used === 1 ? what : what === 'push' ? 'pushes' : 'flips'}, best is ${l.par}`, why: 'Not there yet.' };
    },
    solve(l, s = this.init(l)) {
      if (this.status(l, s).over) return [];
      if (l.kind === 'twin') return [...s.ups.flatMap((u, i) => (u === l.ups[i] ? [{ gate: i }] : [])), ...s.joins.flatMap((j, i) => (j === l.joins[i] ? [{ join: i }] : [])), 'go'];
      if (l.kind === 'carry') return bitsOf(l.n, (l.target - s.now + (1 << l.n)) % (1 << l.n));
      return bitsOf(l.n, l.kind === 'flip' ? presses(l, s.now) : near(l, s.now) ^ s.now);
    },
    // The obvious way: push switches up from the left, turn the gates over but keep the rows, light whatever is dark, please whoever is cross.
    naive(l) {
      const out = []; let s = this.init(l); const go = (a) => { const t = this.act(l, s, a); if (t !== s) { out.push(a); s = t; } };
      if (l.kind === 'twin') { l.ups.forEach((u, i) => { if (s.ups[i] === u) go({ gate: i }); }); if (clash(l, s) === undefined) go({ join: 0 }); go('go'); return [...out, ...this.solve(l, s)]; }
      for (let k = 0; k < 9 && !this.status(l, s).over; k++) {
        if (l.kind === 'light') { const next = range(l.n).find((i) => !out.includes(i) && !(s.now >> i & 1)); if (next === undefined) break; go(next); }
        if (l.kind === 'carry') { const dark = bitsOf(l.n, l.target & ~s.now), extra = bitsOf(l.n, s.now & ~l.target); go(dark.length ? dark.at(-1) : extra[0]); }
        if (l.kind === 'flip') { const gain = (i) => ones(s.now ^ l.wired[i]); go(range(l.n).filter((i) => i !== out.at(-1)).sort((a, b) => gain(b) - gain(a) || a - b)[0]); }
        if (l.kind === 'party') { const cross = l.guests.find((g) => !g.some((w) => passes(w, s.now))); go(cross[0].s); }
      }
      return [...out, ...this.solve(l, s)];
    },

    view(K, stage, l, act) {
      const { rect, circle, path, line } = K, wires = K.g(), pieces = K.g(), air = K.g();
      const lampAt = (x, y, size, on) => { const n = K.g(x, y); n.set = (lit) => { K.clear(n); if (lit) n.append(circle(0, -size * 0.12, size * 0.62, 'butter', { opacity: 0.28 }), ...range(7).map((k) => { const a = (k - 3) * 0.52, r = size * 0.5, R = size * 0.64; return line(Math.sin(a) * r, -size * 0.12 - Math.cos(a) * r, Math.sin(a) * R, -size * 0.12 - Math.cos(a) * R, 'butter-d', 3); })); n.append(K.art(lit ? 'bulb' : 'bulboff', 0, 0, size)); return n; }; return n.set(on); };
      const bolt = (x, y, r, struck) => K.el('g', { transform: `translate(${x} ${y}) scale(${r / 23})` }, circle(0, 3, 23, 'butter-d'), circle(0, 0, 23, 'butter'), path('M3-14-8 3H0L-3 14 8-3H0Z', 'on'), struck ? path('M-15 15 15-15', 'none', { stroke: 'rose-d', 'stroke-width': 6, 'stroke-linecap': 'round' }) : null);
      // A little switch handle: knob at the top is up, knob at the bottom is down.
      const handle = (x, y, up, k = 1) => [rect(x - 6.5 * k, y - 14 * k, 13 * k, 28 * k, 'paper', 6.5 * k, { stroke: 'on', 'stroke-width': 1.2 }), circle(x, y + (up ? -7.2 : 7.2) * k, 4.9 * k, 'on')];
      const gate = (n, g, pass, live, k = 1, art) => {
        const hue = HUES[g.s], w = 50 * k, h = 40 * k, edge = art ? 'on' : 'ink'; K.clear(n); const face = K.el('g', { class: 'face' }); n.append(rect(-w / 2, -h / 2, w, h, 'transparent', 10), face);
        face.append(rect(-w / 2, -h / 2 + 3, w, h, `${hue}-d`, 10 * k), rect(-w / 2, -h / 2, w, h, hue, 10 * k, live && pass ? { stroke: 'butter-d', 'stroke-width': 3.5 } : pass ? { stroke: edge, 'stroke-width': 1.6 } : {}));
        if (art) face.append(circle(-w * 0.2, 0, 14 * k, 'paper'), K.art(art, -w * 0.2, 0, 22 * k)); else face.append(K.text(-w * 0.2, 0, NAMES[g.s], { size: Math.max(14, 19 * k), weight: 700, fill: 'on' }));
        face.append(...handle(w * 0.25, 0, g.up, k)); if (!pass) face.append(path(`M${-w / 2 + 4} ${-h / 2}H${w / 2 - 4}`, 'none', { stroke: edge, 'stroke-width': 3.6, 'stroke-linecap': 'round' }));
        face.style.opacity = pass ? 1 : 0.62; return n;
      };

      // Lays wiring out from the bottom up. Current is followed on the way, so each wire knows whether it is live.
      const lay = (w, o, cx, yb, live, bits, out) => {
        if (w.row) { let y = yb, on = live; w.row.forEach((x, i) => { if (i) { const g = o.gap + (x.side ? o.under : 0); out.wires.push([cx, y, cx, y - g, on]); if (w.join !== undefined && i === 1) out.knobs[w.join] = [cx, y - o.gap / 2, 'row']; y -= g; } const r = lay(x, o, cx, y, on, bits, out); y = r.y; on = r.on; }); return { y, on }; }
        if (w.side) {
          const kids = w.side.map((x) => size(x, o)), wide = kids.reduce((a, x) => a + x.w, 0) + o.gx * (kids.length - 1), tall = Math.max(...kids.map((x) => x.h)), top = yb - o.low - tall - o.high; let x = cx - wide / 2, any = false;
          w.side.forEach((part, i) => { const px = x + kids[i].w / 2, e = (tall - kids[i].h) / 2; out.wires.push([cx, yb, px, yb, live], [px, yb, px, yb - o.low - e, live]); const r = lay(part, o, px, yb - o.low - e, live, bits, out); out.wires.push([px, r.y, px, top, r.on], [px, top, cx, top, r.on]); any = any || r.on; x += kids[i].w + o.gx; });
          if (w.join !== undefined) out.knobs[w.join] = [cx, yb, 'side']; return { y: top, on: any };
        }
        const pass = (bits >> w.s & 1) === w.up; out.gates.push({ ...w, x: cx, y: yb - o.gh / 2, pass, live }); return { y: yb - o.gh, on: live && pass };
      };
      const still = () => K.fast || globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      // Draws the wires. Given how they were, current runs up the ones that have just come alive; returns how long that takes.
      const cables = (layer, list, was) => {
        K.clear(layer); const low = Math.max(...list.map((w) => w[1])), fresh = was && !still() ? list.filter((w, i) => w[4] && !was[i]?.[4]) : [], from = Math.max(0, ...fresh.map((w) => w[1])); let long = 0;
        list.forEach(([x1, y1, x2, y2]) => layer.append(line(x1, y1, x2, y2, 'line', 4, { opacity: 0.6 })));
        list.filter((w) => w[4]).forEach((w) => { const [x1, y1, x2, y2] = w, n = line(x1, y1, x2, y2, 'butter-d', 7), len = Math.hypot(x2 - x1, y2 - y1); layer.append(n); if (!fresh.includes(w) || !n.animate || !len) return;
          const delay = Math.min(low, from - y1) * 1.1, ms = Math.max(40, len * 1.1); long = Math.max(long, delay + ms); n.setAttribute('stroke-dasharray', `${len} ${len + 20}`); n.animate([{ strokeDashoffset: len + 8 }, { strokeDashoffset: 0 }], { duration: ms, delay, fill: 'backwards' }); });
        return Math.min(420, long);
      };

      // The row of switches along the bottom. Same place, same colours, in every kind of job.
      const row = (n, label, look) => { const gap = Math.min(78, 340 / n); return range(n).map((i) => { const c = K.g(180 + (i - (n - 1) / 2) * gap, 406); c.x = c.x0; pieces.append(K.tap(c, () => act(i), label(i))); c.set = (up) => { K.clear(c); const face = K.el('g', { class: 'face' }); c.append(face); face.append(rect(-30, -39, 60, 84, `${HUES[i]}-d`, 16), rect(-30, -43, 60, 84, HUES[i], 16)); look(face, i, up); return c; }; return c; }); };
      const rocker = (face, i, up, art) => { face.append(rect(-13, -36, 26, 46, 'paper', 13, { stroke: 'on', 'stroke-width': 1.5 }), circle(0, up ? -23 : -3, 10, 'on'), circle(-3, up ? -26 : -6, 2.4, 'lilac')); if (art) face.append(circle(0, 26, 13, 'paper'), K.art(art, 0, 26, 20)); else face.append(K.text(0, 26, NAMES[i], { size: 21, weight: 700, fill: 'on' })); };
      const called = (i) => `Switch ${NAMES[i]}`;

      // ---- one lamp at the end of the wiring ----
      const light = () => {
        stage.append(wires, pieces, air); const k = zoom(l.wires), o = Object.fromEntries(Object.entries(PLAIN).map(([x, v]) => [x, v * k])), base = 322 - (226 - size(l.wires, o).h) / 2, lamp = lampAt(180, 56, 62, false); pieces.append(lamp);
        const tiles = gates(l.wires).map(() => { const n = K.g(); pieces.append(n); return n; }), sw = row(l.n, called, rocker);
        let was = null; const paint = (s) => { const out = { wires: [], gates: [], knobs: [] }, r = lay(l.wires, o, 180, base, true, s.now, out); out.wires.push([180, 346, 180, base, true], [180, r.y, 180, 84, r.on]); const ms = cables(wires, out.wires, was); was = out.wires; wires.append(bolt(180, 346, 13)); out.gates.forEach((g, i) => gate(tiles[i], g, g.pass, g.live, k).at(g.x, g.y)); sw.forEach((c, i) => c.set(s.now >> i & 1)); if (!r.on || !ms) lamp.set(r.on); return { on: r.on, ms, mine: (a) => tiles.filter((_, i) => out.gates[i].s === a) }; };
        return {
          async draw(s, prev, a) { if (!prev) { was = null; return void paint(s); } K.sfx('tap'); const r = paint(s); await Promise.all([K.wait(r.ms), sw[a].pop(140), ...r.mine(a).map((n) => n.pop(180))]); if (r.on) { lamp.set(true); K.sfx('good'); await lamp.pop(380); } return undefined; },
          where: (s, a) => [{ tap: [sw[a].x, 406] }],
        };
      };

      // ---- two boards that should always agree ----
      const twin = () => {
        const L = { gw: 42, gh: 34, gap: 12, gx: 8, low: 14, high: 12, under: 0 }, R = { gw: 46, gh: 38, gap: 36, gx: 8, low: 38, high: 12, under: 26 }, back = K.g(), wl = K.g(), wr = K.g(); stage.append(back, wl, wr, pieces, air);
        const lampL = lampAt(66, 58, 54, false), lampR = lampAt(238, 58, 54, false), many = l.letters.length, left = range(many).map(() => K.g()), right = range(many).map((i) => K.tap(K.g(), () => act({ gate: i }), `Turn gate ${NAMES[l.letters[i]]} over`));
        const knobs = l.joins.map((_, i) => K.tap(K.g(), () => act({ join: i }), 'Swap in a row for side by side')), dots = range(l.n).map((i) => K.tap(K.g(66 + ((i % 2) - (i === l.n - 1 && l.n % 2 ? 0 : 0.5)) * 50, 367 + (Math.floor(i / 2) - (l.n < 3 ? 0 : 0.5)) * 50), () => act({ flip: i }), `Try switch ${NAMES[i]}`)), btn = K.btn({ x: 238, y: 424, w: 190, label: 'Test both', on: () => act('go') });
        pieces.append(lampL, lampR, ...left, ...right, ...knobs, ...dots, btn);
        const plan = (s, bits) => { const a = { wires: [], gates: [], knobs: [] }, b = { wires: [], gates: [], knobs: [] }, wl0 = leftBoard(l), wr0 = board(l, s.joins, s.ups), ha = size(wl0, L).h, hb = size(wr0, R).h, ya = 176 + ha / 2, yb = Math.min(350, 222 + hb / 2); const ra = lay(wl0, L, 66, ya, true, bits, a), rb = lay(wr0, R, 238, yb, true, bits, b); a.wires.push([66, 272, 66, ya, true], [66, ra.y, 66, 82, ra.on]); b.wires.push([238, 376, 238, yb, true], [238, rb.y, 238, 82, rb.on]); return { a, b, on: [!ra.on, rb.on] }; };
        const paint = (s, bits = s.show, mark = s.bad, still = true) => {
          const p = plan(s, bits); K.clear(back); mark = mark && p.on[0] !== p.on[1];
          back.append(rect(12, 12, 108, 436, mark ? 'rose' : 'well', 18, mark ? { opacity: 0.55 } : {}), rect(128, 12, 220, 382, mark ? 'rose' : 'well', 18, mark ? { opacity: 0.55 } : {}));
          cables(wl, p.a.wires); wl.append(bolt(66, 274, 11)); cables(wr, p.b.wires); wr.append(bolt(238, 378, 11));
          p.a.gates.forEach((g, i) => gate(left[i], g, g.pass, g.live, 0.84).at(g.x, g.y)); p.b.gates.forEach((g) => { gate(right[g.gate], g, g.pass, g.live, 0.92); if (still) right[g.gate].at(g.x, g.y); });
          p.b.knobs.forEach(([x, y, how], i) => { const n = knobs[i]; K.clear(n); n.append(circle(0, 0, 22, 'transparent'), circle(0, 2.5, 17, 'paper-d'), circle(0, 0, 17, 'paper', { stroke: 'line', 'stroke-width': 2 }), ...(how === 'row' ? [rect(-5, -11, 10, 9, 'lilac-d', 2.5), rect(-5, 2, 10, 9, 'lilac-d', 2.5)] : [rect(-11, -4.5, 9, 10, 'lilac-d', 2.5), rect(2, -4.5, 9, 10, 'lilac-d', 2.5)])); if (still) n.at(x, y); });
          dots.forEach((n, i) => { K.clear(n); n.append(rect(-21, -17, 42, 36, `${HUES[i]}-d`, 10), rect(-21, -19, 42, 36, HUES[i], 10), K.text(-9, -1, NAMES[i], { size: 17, weight: 700, fill: 'on' }), ...handle(10, -1, bits >> i & 1, 0.94)); });
          lampL.set(p.on[0]); lampR.set(p.on[1]); lampL.append(bolt(30, 16, 10, true)); lampR.append(bolt(30, 16, 10)); btn.set({ dim: s.bad, fill: s.done ? 'sage' : 'butter', label: s.done ? 'Always agree' : 'Test both' }); return p;
        };
        return {
          async draw(s, prev, a) {
            if (!prev) return void paint(s);
            if (a.flip !== undefined) { K.sfx('tap'); paint(s); await dots[a.flip].pop(140); return undefined; }
            if (a !== 'go') { K.sfx(a.gate !== undefined ? 'tap' : 'place'); if (a.gate !== undefined) { paint(s); await right[a.gate].pop(150); return undefined; }
              const p = paint(s, s.show, false, false); K.clear(wr); await Promise.all([...p.b.gates.map((g) => right[g.gate].move(g.x, g.y, 230)), ...p.b.knobs.map(([x, y], i) => knobs[i].move(x, y, 230))]); paint(s); return undefined; }
            const stop = s.bad ? s.show : (1 << l.n) - 1; // runs through the settings until the lamps disagree
            for (let bits = 0; bits <= stop; bits++) { paint(prev, bits, false); K.sfx('tap'); await K.wait(Math.min(260, 1500 / (1 << l.n))); }
            paint(s); if (s.bad) { K.sfx('no'); await Promise.all([lampL.shake(320), lampR.shake(320)]); } else { K.sfx('good'); await Promise.all([lampL.pop(320), lampR.pop(320)]); }
            return undefined;
          },
          where(s, a) { const p = plan(s, s.show); if (a === 'go') return [{ tap: [238, 424] }]; if (a.flip !== undefined) return [{ tap: [dots[a.flip].x, dots[a.flip].y] }]; if (a.join !== undefined) return [{ tap: p.b.knobs[a.join].slice(0, 2) }]; const g = p.b.gates.find((x) => x.gate === a.gate); return [{ tap: [g.x, g.y] }]; },
        };
      };

      // ---- lamps worth 1, 2, 4, 8: a lit lamp goes out and passes the spark along ----
      const carry = () => {
        const gap = Math.min(82, 330 / l.n), x = (i) => 180 + ((l.n - 1) / 2 - i) * gap; stage.append(rect(12, 14, 336, 98, 'well', 20), wires, pieces, air);
        const want = range(l.n).map((i) => { const n = K.g(x(i), 56); pieces.append(n); return n; }), lamps = range(l.n).map((i) => lampAt(x(i), 232, Math.min(74, gap - 10), false)); pieces.append(...lamps);
        range(l.n).forEach((i) => { wires.append(line(x(i), 272, x(i), 366, 'line', 4, { opacity: 0.6 })); if (i < l.n - 1) wires.append(path(`M${x(i) - 16} 160Q${x(i) - gap / 2} 128 ${x(i + 1) + 16} 160`, 'none', { stroke: 'line', 'stroke-width': 3, 'stroke-dasharray': '3 7', 'stroke-linecap': 'round' }), path(`M${x(i + 1) + 25} 158L${x(i + 1) + 15} 161 ${x(i + 1) + 18} 150`, 'none', { stroke: 'line', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); });
        const sw = range(l.n).map((i) => { const c = K.tile({ x: x(i), y: 398, w: Math.min(70, gap - 8), h: 68, fill: HUES[i % 5], label: `+${1 << i}`, size: 25, r: 18, depth: 6 }); pieces.append(K.tap(c, () => act(i), `Add ${1 << i}`)); return c; });
        const paint = (now) => { lamps.forEach((n, i) => n.set(now >> i & 1)); want.forEach((n, i) => { const on = l.target >> i & 1, same = (now >> i & 1) === on; K.clear(n); n.append(K.art(on ? 'bulb' : 'bulboff', 0, -6, 44)); n.append(same ? path('M-7 35-2 40 8 30', 'none', { stroke: 'good', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }) : circle(0, 35, 3.5, 'soft')); }); };
        return {
          async draw(s, prev, a) {
            if (!prev) { K.clear(air); return paint(s.now); }
            let now = prev.now, i = a; const spark = K.g(x(a), 366, circle(0, 0, 11, 'butter-d'), circle(0, 0, 8, 'butter')); air.append(spark); K.sfx('tap'); sw[a].pop(130); await spark.move(x(a), 272, 150);
            while (i < l.n && now >> i & 1) { now ^= 1 << i; paint(now); K.sfx('soft'); lamps[i].pop(160); await spark.move(x(i) - gap / 2, 142, 85); i++; if (i < l.n) await spark.move(x(i), 196, 85); }
            if (i < l.n) { now ^= 1 << i; spark.remove(); paint(now); K.sfx('place'); await lamps[i].pop(180); } else { await spark.move(-30, 300, 230); spark.remove(); K.sfx('no'); }
            paint(s.now); if (s.now === l.target) { K.sfx('good'); await Promise.all(lamps.filter((_, k) => s.now >> k & 1).map((n) => n.pop(320))); }
            return undefined;
          },
          where: (s, a) => [{ tap: [x(a), 398] }],
        };
      };

      // ---- every switch is wired to a few lamps and turns each of them over ----
      const flip = () => {
        const gap = Math.min(92, 330 / l.lamps), x = (i) => 180 + (i - (l.lamps - 1) / 2) * gap; stage.append(wires, pieces, air);
        const lamps = range(l.lamps).map((i) => lampAt(x(i), 60, Math.min(66, gap - 5), false)); pieces.append(...lamps);
        const down = (i) => range(l.n).filter((j) => l.wired[j] >> i & 1), pressed = (s) => { let m = 0; for (let k = 0; k < 1 << l.n; k++) if (l.wired.reduce((v, w, i) => (k >> i & 1 ? v ^ w : v), l.start) === s.now) { m = k; break; } return m; };
        const sw = row(l.n, called, rocker);
        const strands = range(l.n).map((j) => { const n = K.g(), ends = bitsOf(l.lamps, l.wired[j]); n.lines = ends.map((i, k) => { const list = down(i), bx = x(i) + (list.indexOf(j) - (list.length - 1) / 2) * 17, from = sw[j].x + (k - (ends.length - 1) / 2) * 11, p = path(`M${from} 364C${from} 270 ${bx} 250 ${bx} 124`, 'none', { stroke: `${HUES[j]}-d`, 'stroke-width': 5, 'stroke-linecap': 'round' }); n.append(p); return p; }); n.beads = ends.map((i) => { const list = down(i); return [x(i) + (list.indexOf(j) - (list.length - 1) / 2) * 17, 116]; }); wires.append(n); return n; });
        strands.forEach((n, j) => n.beads.forEach(([bx, by]) => wires.append(circle(bx, by, 9.5, HUES[j], { stroke: `${HUES[j]}-d`, 'stroke-width': 1.5 }), K.text(bx, by, NAMES[j], { size: 13, weight: 700, fill: 'on' }))));
        const paint = (s) => { const m = pressed(s); lamps.forEach((n, i) => n.set(s.now >> i & 1)); sw.forEach((c, j) => c.set(m >> j & 1)); strands.forEach((n, j) => n.lines.forEach((p) => p.setAttribute('stroke-width', m >> j & 1 ? 8 : 4.5))); };
        return {
          async draw(s, prev, a) {
            if (!prev) { K.clear(air); return paint(s); }
            K.sfx('tap'); sw[a].set(1 - (pressed(prev) >> a & 1)); const mine = bitsOf(l.lamps, l.wired[a]), sparks = strands[a].beads.map(([bx, by]) => { const n = K.g(sw[a].x, 360, circle(0, 0, 9, 'butter-d'), circle(0, 0, 6.5, 'butter')); air.append(n); return n.move(bx, by, 210).then(() => n.remove()); });
            await Promise.all(sparks); paint(s); K.sfx('place'); await Promise.all(mine.map((i) => lamps[i].pop(200))); if (s.now === (1 << l.lamps) - 1) { K.sfx('good'); await Promise.all(lamps.map((n) => n.pop(320))); }
            return undefined;
          },
          where: (s, a) => [{ tap: [sw[a].x, 406] }],
        };
      };

      // ---- guests with wishes about what is on and off ----
      const party = () => {
        const n = l.guests.length, rows = Math.ceil(n / 2), roomy = rows < 3, h = Math.min(156, 344 / rows), at = (i) => [180 + (i % 2 ? 86 : -86), 8 + 172 + (Math.floor(i / 2) - (rows - 1) / 2) * h]; stage.append(pieces, air);
        const seats = l.guests.map((_, i) => { const c = K.g(...at(i)); pieces.append(c); return c; }), sw = row(l.n, (i) => `Switch for the ${THINGS[i]}`, (face, i, up) => rocker(face, i, up, THINGS[i]));
        const paint = (s) => { sw.forEach((c, i) => c.set(s.now >> i & 1)); return l.guests.map((g, i) => {
          const c = seats[i], ok = g.some((w) => passes(w, s.now)), w = 164, tall = h - 10; K.clear(c); c.append(rect(-w / 2, -tall / 2 + 4, w, tall, ok ? 'sage-d' : 'rose-d', 15), rect(-w / 2, -tall / 2, w, tall, ok ? 'sage' : 'paper', 15), K.person(l.who[i], roomy ? 0 : -w / 2 + 25, roomy ? -31 : 0, roomy ? 66 : 44));
          const mood = K.g(roomy ? 28 : -w / 2 + 41, roomy ? -12 : 15, circle(0, 0, 10, ok ? 'butter' : 'rose', { stroke: 'on', 'stroke-width': 1.6 }), circle(-3.4, -2, 1.5, 'on'), circle(3.4, -2, 1.5, 'on'), path(ok ? 'M-4.2 2.6q4.2 4.4 8.4 0' : 'M-4.2 5.4q4.2-4.4 8.4 0', 'none', { stroke: 'on', 'stroke-width': 1.7, 'stroke-linecap': 'round' })); c.append(mood);
          g.forEach((wish, k) => { const x = roomy ? (g.length === 1 ? 0 : k ? 43 : -43) : g.length === 1 ? 24 : k ? 55 : -6, t = K.g(); gate(t, wish, passes(wish, s.now), false, roomy ? 1.1 : 0.82, THINGS[wish.s]); t.at(x, roomy ? 38 : 0); c.append(t); }); if (g.length > 1) c.append(K.text(roomy ? 0 : 24.5, roomy ? 38 : 0, 'or', { size: 14, fill: 'on' })); return ok; }); };
        return {
          async draw(s, prev, a) {
            if (!prev) return void paint(s);
            K.sfx('tap'); const was = l.guests.map((g) => g.some((w) => passes(w, prev.now))), ok = paint(s); sw[a].pop(140); const turned = range(n).filter((i) => was[i] !== ok[i]); if (turned.some((i) => !ok[i])) K.sfx('no'); else if (turned.length) K.sfx('place');
            await Promise.all([K.wait(140), ...turned.map((i) => (ok[i] ? seats[i].pop(240) : seats[i].shake(280)))]); if (ok.every(Boolean)) { K.sfx('good'); await Promise.all(seats.map((c) => c.pop(300))); }
            return undefined;
          },
          where: (s, a) => [{ tap: [sw[a].x, 406] }],
        };
      };
      return { light, twin, carry, flip, party }[l.kind]();
    },
  });
}
})();
(() => {
// Lock Shop: boxes, padlocks and secrets. A crow sits by the road and looks at everything that passes.
{
  const { ODD } = globalThis;
  const NAMES = ['You', 'Ann', 'Ben', 'Cleo'], HUES = ['sky', 'rose', 'sage', 'lilac'];
  const THINGS = ['cake', 'book', 'flower', 'bread', 'radio', 'umbrella', 'camera', 'jar', 'cup', 'shoe'];
  const big = (n) => n.toLocaleString('en-US'), many = (n, one) => `${big(n)} ${one}${n === 1 ? '' : 's'}`;
  const has = (m, i) => ((m >> i) & 1) === 1, count = (m) => { let c = 0; for (; m; m >>= 1) c += m & 1; return c; };
  const range = (n) => [...Array(n).keys()];

  // ---- 1. padlocks on a box ---------------------------------------------------------------------
  const boxes = {
    init: (l) => ({ at: l.start, locks: range(l.n).map(() => 'home'), gifts: l.gifts.map(() => 'home'), seen: l.gifts.map(() => false), used: 0 }),
    act(l, s, a) {
      const shut = s.locks.includes('shut'), inside = s.gifts.indexOf('in'), t = { ...s, locks: s.locks.slice(), gifts: s.gifts.slice(), seen: s.seen.slice() };
      if (a.k === 'lock') { // hang it at home, snap it anywhere, open it only where its key is
        const now = s.locks[a.i]; if (!now || (now !== 'open' && s.at !== a.i)) return s;
        t.locks[a.i] = now === 'open' ? 'shut' : 'open';
      } else if (a.k === 'gift') {
        const g = l.gifts[a.i]; if (!g || shut || s.at !== g.from) return s;
        if (s.gifts[a.i] === 'home' && inside < 0) t.gifts[a.i] = 'in'; else if (s.gifts[a.i] === 'in') t.gifts[a.i] = 'home'; else return s;
      } else if (a.k === 'go') {
        if (!(a.to >= 0 && a.to < l.n) || a.to === s.at) return s;
        if (!shut && inside >= 0) t.seen[inside] = true;
        t.at = a.to; t.used++;
      } else return s;
      const g = t.gifts.indexOf('in'); // a present comes out by itself once its owner can open the box
      if (g >= 0 && l.gifts[g].to === t.at && !t.locks.includes('shut')) t.gifts[g] = 'done';
      return t;
    },
    // Every position the crow never looks into, with the fewest trips left and the next move.
    tables: new Map(),
    table(l) {
      const id = JSON.stringify([l.n, l.start, l.gifts.map((g) => [g.from, g.to])]); if (boxes.tables.has(id)) return boxes.tables.get(id);
      const moves = [...range(l.n).map((i) => ({ k: 'lock', i })), ...l.gifts.map((_, i) => ({ k: 'gift', i })), ...range(l.n).map((to) => ({ k: 'go', to }))];
      const list = [boxes.init(l)], seen = new Set([boxes.key(list[0])]), back = new Map(), cost = new Map(), move = new Map(), lines = [[]];
      for (const s of list) for (const a of moves) {
        const t = boxes.act(l, s, a); if (t === s || t.seen.includes(true)) continue;
        const k = boxes.key(t); if (!seen.has(k)) { seen.add(k); list.push(t); }
        if (!back.has(k)) back.set(k, []); back.get(k).push([boxes.key(s), a]);
      }
      for (const s of list) if (s.gifts.every((g) => g === 'done')) { cost.set(boxes.key(s), 0); lines[0].push(boxes.key(s)); }
      for (let d = 0; d < lines.length; d++) for (const k of lines[d] ?? []) if (cost.get(k) === d) for (const [p, a] of back.get(k) ?? []) {
        const c = d + (a.k === 'go' ? 100 : 1); // trips first, taps second
        if (c < (cost.get(p) ?? Infinity)) { cost.set(p, c); move.set(p, a); (lines[c] ??= []).push(p); }
      }
      const out = { cost, move }; boxes.tables.set(id, out); return out;
    },
    key: (s) => `${s.at}${s.locks.map((x) => x[0]).join('')}${s.gifts.map((x) => x[0]).join('')}`,
    rest: (l, s) => { const c = boxes.table(l).cost.get(boxes.key(s)); return c === undefined ? Infinity : Math.floor(c / 100); },
    status(l, s) {
      const over = s.gifts.every((g) => g === 'done'), extra = s.used + boxes.rest(l, s) - l.par;
      return { over, won: over, tips: s.seen.includes(true) ? 1 : extra <= 0 ? 3 : extra === 1 ? 2 : 1, text: s.seen.includes(true) ? 'The crow looked into an unlocked box' : `${many(s.used, 'trip')}, best is ${l.par}` };
    },
    solve(l, s) { const moves = []; while (!s.gifts.every((g) => g === 'done')) { const a = boxes.table(l).move.get(boxes.key(s)); moves.push(a); s = boxes.act(l, s, a); } return moves; },
    // One present at a time, each with its own two padlocks and three trips.
    naive(l) {
      const moves = []; let s = boxes.init(l);
      const go = (a) => { const t = boxes.act(l, s, a); if (t !== s) { moves.push(a); s = t; } }, shut = (i) => { while (s.locks[i] !== 'shut') go({ k: 'lock', i }); };
      l.gifts.forEach((g, i) => { go({ k: 'go', to: g.from }); go({ k: 'gift', i }); shut(g.from); go({ k: 'go', to: g.to }); shut(g.to); go({ k: 'go', to: g.from }); go({ k: 'lock', i: g.from }); go({ k: 'go', to: g.to }); go({ k: 'lock', i: g.to }); });
      return moves;
    },
    make(rng, step) {
      const arts = rng.sample(THINGS, 3), l = { n: step < 2 ? 2 : 3, start: 0, faces: rng.sample(range(12), 3) };
      for (;;) {
        const pairs = step === 0 ? [[0, 1]] : step === 1 ? [[0, 1], [1, 0]] : rng.sample([0, 1, 2], step).map((from) => [from, (from + rng.int(1, 2)) % 3]);
        l.gifts = pairs.map(([from, to], i) => ({ from, to, art: arts[i] })); if (step > 1) l.start = rng.int(0, 2);
        const first = boxes.init(l); l.par = boxes.rest(l, first);
        if (step < 2 || (boxes.solve(l, first).length <= (step === 2 ? 16 : 22) && boxes.naive(l).filter((a) => a.k === 'go').length > l.par)) return l;
      }
    },
  };

  // ---- 2. half-turned dials ----------------------------------------------------------------------
  const PRIME = 47, STEP = 5; // five visits every hour of a clock with 47 marks
  const hour = (l, m) => { let e = 1, r = 1; l.turns.forEach((t, i) => { if (has(m, i)) e = (e * t) % (PRIME - 1); }); for (let k = 0; k < e; k++) r = (r * STEP) % PRIME; return r; };
  const orders = (list) => (list.length < 2 ? [list] : list.flatMap((x) => orders(list.filter((y) => y !== x)).map((o) => [x, ...o])));
  const sorted = (list) => list.sort((a, b) => count(a) - count(b) || a - b);
  const dials = {
    init: (l) => ({ held: range(l.n).map((i) => sorted([1 << i, ...l.early.filter((e) => e[1] === i).map((e) => e[0])])), used: 0, out: [], leak: false }),
    act(l, s, { from, mask, to }) {
      const full = 2 ** l.n - 1; if (!s.held[from]?.includes(mask) || !s.held[to] || to === from) return s;
      if (mask !== full && has(mask, to)) return s;
      const got = mask | (1 << to); if (s.held[to].includes(got)) return s;
      return { held: s.held.map((h, i) => (i === to ? sorted([...h, got]) : h)), used: s.used + 1, out: [...s.out, mask], leak: s.leak || mask === full };
    },
    // The fewest sends that finish everyone. Each person needs a dial that all the others have turned, in some order.
    plan(l, s) {
      const full = 2 ** l.n - 1, choices = range(l.n).filter((j) => !s.held[j].includes(full)).map((j) => orders(range(l.n).filter((i) => i !== j)).map((o) => {
        const way = [...o, j], sends = []; // walk back from the end until somebody already holds what is needed
        for (let k = way.length - 1; k > 0; k--) { const mask = way.slice(0, k).reduce((m, i) => m | (1 << i), 0); if (s.held[way[k]].includes(mask | (1 << way[k]))) break; sends.push({ from: way[k - 1], mask, to: way[k] }); }
        return sends;
      }));
      const ids = new Map(), key = (x) => (x.mask | (1 << x.to)) * 8 + x.to, bits = choices.map((c) => c.map((sends) => sends.reduce((m, x) => { if (!ids.has(key(x))) ids.set(key(x), ids.size); return m | (1 << ids.get(key(x))); }, 0)));
      let top = null, least = Infinity;
      const go = (i, m, way) => { if (count(m) >= least) return; if (i === bits.length) { least = count(m); top = way; return; } bits[i].forEach((b, k) => go(i + 1, m | b, [...way, k])); };
      go(0, 0, []);
      const best = new Map(); top.forEach((k, i) => choices[i][k].forEach((x) => { if (!best.has(key(x))) best.set(key(x), x); }));
      return [...best.values()].sort((a, b) => count(a.mask) - count(b.mask) || a.mask - b.mask || a.from - b.from || a.to - b.to);
    },
    status(l, s) {
      const left = dials.plan(l, s).length, over = left === 0, extra = s.used + left - l.par;
      return { over, won: over, tips: s.leak ? 1 : extra <= 0 ? 3 : extra <= l.n - 2 ? 2 : 1, text: s.leak ? 'The crow saw a finished dial' : `${many(s.used, 'trip')}, best is ${l.par}` };
    },
    solve: (l, s) => dials.plan(l, s),
    // Everybody sends whatever they have to whoever can use it.
    naive(l) {
      const moves = [], full = 2 ** l.n - 1; let s = dials.init(l);
      while (s.held.some((h) => !h.includes(full))) for (let from = 0; from < l.n; from++) for (const mask of s.held[from]) for (let to = 0; to < l.n; to++) {
        if (mask === full || s.held[to].includes(full)) continue;
        const a = { from, mask, to }, t = dials.act(l, s, a); if (t !== s) { moves.push(a); s = t; }
      }
      return moves;
    },
    make(rng, step) {
      const n = [2, 3, 4, 4][step], early = step === 2 ? [[3, rng.int(0, 1)], [12, rng.int(2, 3)]] : [], faces = rng.sample(range(12), n);
      for (;;) {
        const l = { n, early, faces, turns: rng.sample([3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 15], n) }, full = 2 ** n - 1, end = hour(l, full), way = range(full).slice(1).map((m) => hour(l, m));
        if (new Set([1, end, ...way]).size < full + 1) continue; // no two dials ever read the same
        l.par = dials.plan(l, dials.init(l)).length; return l;
      }
    },
  };

  // ---- 3. wheels on a bar -------------------------------------------------------------------------
  const fill = (wheels, room) => { let best = { v: 1, on: [] }; wheels.forEach((w, i) => { if (w.w <= room) { const b = fill(wheels, room - w.w); if (b.v * w.c > best.v) best = { v: b.v * w.c, on: [i, ...b.on] }; } }); return best; };
  const wheels = {
    init: () => ({ on: [] }),
    room: (l, s) => l.room - s.on.reduce((a, i) => a + l.wheels[i].w, 0), worth: (l, s) => s.on.reduce((a, i) => a * l.wheels[i].c, 1),
    act: (l, s, i) => (typeof i === 'number' && l.wheels[i] && l.wheels[i].w <= wheels.room(l, s) ? { on: [...s.on, i] } : s),
    status(l, s) {
      const room = wheels.room(l, s), over = l.wheels.every((w) => w.w > room), v = wheels.worth(l, s), top = v * fill(l.wheels, room).v;
      return { over, won: over, tips: top >= l.par ? 3 : top * 2.5 >= l.par ? 2 : 1, text: s.on.length ? `${big(v)}, best is ${big(l.par)}` : `Empty bar, best is ${big(l.par)}` };
    },
    solve: (l, s) => fill(l.wheels, wheels.room(l, s)).on,
    by(l, rank) { const moves = []; let room = l.room; const order = range(l.wheels.length).sort((a, b) => rank(l.wheels[b]) - rank(l.wheels[a])); for (const i of order) while (l.wheels[i].w <= room) { moves.push(i); room -= l.wheels[i].w; } return moves; },
    naive: (l) => wheels.by(l, (w) => w.c), // the wheel with the most marks, as often as it fits
    make(rng, step) {
      if (step === 0) { const c = rng.int(8, 10), l = { room: 4, wheels: [{ w: 1, c }, { w: 2, c: rng.int(c * 3, c * 5) }] }; l.par = fill(l.wheels, 4).v; return l; }
      for (;;) {
        const pool = { 1: [3, 9], 2: [9, 40], 3: [28, 90], 4: [50, 99], 5: [70, 99] }, sizes = [[], [1, 2, 3], [2, 3, 4], [2, 3, 4, 5]][step], l = { room: [0, 7, 9, rng.int(10, 11)][step], wheels: sizes.map((w) => ({ w, c: rng.int(...pool[w]) })) };
        if (l.wheels.some((w, i) => i && w.c <= l.wheels[i - 1].c + 4)) continue;
        const best = fill(l.wheels, l.room); l.par = best.v;
        const got = (moves) => moves.reduce((a, i) => a * l.wheels[i].c, 1), kinds = new Set(best.on).size;
        if (got(wheels.naive(l)) >= l.par || kinds < 2 || (step > 1 && got(wheels.by(l, (w) => Math.log(w.c) / w.w)) >= l.par)) continue;
        return l;
      }
    },
  };

  // ---- 4. keys on a ring ----------------------------------------------------------------------------
  const rings = {
    init: (l) => ({ who: 0, rings: l.needs.map(() => []), used: 0 }),
    open: (l, s, i) => s.rings[i].reduce((m, k) => m | l.keys[k], 0), done: (l, s, i) => (l.needs[i] & ~rings.open(l, s, i)) === 0,
    extra: (l, s) => l.needs.reduce((n, need, i) => n + count(rings.open(l, s, i) & ~need), 0),
    act(l, s, a) {
      if (a.who !== undefined) return a.who === s.who || !s.rings[a.who] || rings.done(l, s, a.who) ? s : { ...s, who: a.who };
      const mask = l.keys[a.key]; if (!mask || rings.done(l, s, s.who) || (mask & ~rings.open(l, s, s.who)) === 0) return s;
      const t = { ...s, rings: s.rings.map((r, i) => (i === s.who ? [...r, a.key] : r)), used: s.used + 1 };
      if (rings.done(l, t, t.who)) { const next = range(l.needs.length).find((i) => !rings.done(l, t, i)); if (next !== undefined) t.who = next; }
      return t;
    },
    // Fewest keys that open the rest of what is needed and nothing else.
    cover(l, need, from = 0) {
      const safe = range(l.keys.length).filter((k) => (l.keys[k] & ~need) === 0), seen = new Set([from]); let layer = [[from, []]];
      while (layer.length) { const next = []; for (const [m, ks] of layer) { if (m === need) return ks; for (const k of safe) { const t = m | l.keys[k]; if (!seen.has(t)) { seen.add(t); next.push([t, [...ks, k]]); } } } layer = next; }
      return null;
    },
    status(l, s) {
      const over = l.needs.every((_, i) => rings.done(l, s, i)), extra = rings.extra(l, s);
      let over3 = Infinity; if (!extra) over3 = s.used - l.par + l.needs.reduce((n, need, i) => n + (rings.cover(l, need, rings.open(l, s, i))?.length ?? Infinity), 0);
      return { over, won: over, tips: over3 <= 0 ? 3 : over3 === 1 ? 2 : 1, text: extra ? `${many(extra, 'extra door')} open, best is none` : `${many(s.used, 'key')} handed out, best is ${l.par}` };
    },
    solve(l, s) {
      const moves = [];
      while (!l.needs.every((_, i) => rings.done(l, s, i))) { const a = { key: rings.cover(l, l.needs[s.who], rings.open(l, s, s.who))[0] }; moves.push(a); s = rings.act(l, s, a); }
      return moves;
    },
    // Hand over whichever key opens the most of what is still shut.
    grab(l, careful) {
      const moves = []; let s = rings.init(l);
      while (!l.needs.every((_, i) => rings.done(l, s, i))) {
        const need = l.needs[s.who], left = need & ~rings.open(l, s, s.who);
        const key = range(l.keys.length).filter((k) => !careful || (l.keys[k] & ~need) === 0).sort((a, b) => count(l.keys[b] & left) - count(l.keys[a] & left) || a - b)[0];
        moves.push({ key }); s = rings.act(l, s, { key });
      }
      return moves;
    },
    naive: (l) => rings.grab(l, false),
    make(rng, step) {
      const doors = [4, 5, 6, 7][step], people = [1, 2, 2, 3][step], total = [4, 5, 6, 6][step], all = 2 ** doors - 1, mask = (list) => list.reduce((m, d) => m | (1 << d), 0);
      for (;;) {
        const keys = [], needs = [];
        if (step === 3) { const p = rng.shuffle(range(7)); keys.push(mask(p.slice(0, 3)), mask(p.slice(3, 6)), mask(p.slice(1, 5))); needs.push(mask(p.slice(0, 6))); }
        while (keys.length < total - 1) keys.push(mask(rng.sample(range(doors), rng.int(1, step ? 3 : 2))));
        while (needs.length < people) needs.push(rng.sample(keys, step > 1 ? rng.int(2, 3) : 2).reduce((a, b) => a | b, 0));
        const spare = needs[0] | (1 << rng.pick(range(doors).filter((d) => step === 0 || !has(needs[0], d)).concat(range(doors).filter((d) => !has(needs[0], d))))); keys.push(spare);
        const l = { doors: rng.sample(['cake', 'book', 'flower', 'bread', 'radio', 'umbrella', 'camera', 'cup', 'shoe', 'jar', 'bag'], doors), needs, keys: rng.shuffle(keys), faces: rng.sample(range(12), people) };
        if (new Set(keys).size < total || new Set(needs).size < people || needs.some((n) => n === all || count(n) < 3) || (spare & ~needs[0]) === 0) continue;
        const each = needs.map((n) => rings.cover(l, n)?.length ?? 0); if (each.some((n) => n < 2)) continue;
        l.par = each.reduce((a, b) => a + b, 0); if (step > 1 && rings.grab(l, true).length <= l.par) continue;
        if (step && ODD.runLevel) { let s = rings.init({ ...l }); for (const a of rings.naive(l)) s = rings.act(l, s, a); if (rings.status(l, s).tips === 3) continue; }
        return l;
      }
    },
  };

  // ---- 5. a seal on every page ------------------------------------------------------------------------
  const known = new Map(), half = (n) => (n > 1 ? Math.ceil(Math.log2(n)) : 0);
  const looks = (lens) => { // looks that always suffice when this many pages in each book could be the one
    const v = lens.filter((n) => n > 0).sort((a, b) => b - a); if (v.length < 2) return half(v[0] ?? 0);
    const k = v.join(); if (known.has(k)) return known.get(k);
    let best = Infinity; v.forEach((len, b) => { for (let c = 1; c <= len; c++) { const rest = v.slice(); rest[b] -= c; best = Math.min(best, 1 + Math.max(half(c), looks(rest))); } });
    known.set(k, best); return best;
  };
  const seals = {
    init: (l) => ({ lo: l.books.map(() => 0), hi: l.books.map((n) => n - 1), used: 0, last: null }),
    left: (s) => s.lo.map((lo, b) => s.hi[b] - lo + 1), total: (s) => seals.left(s).reduce((a, b) => a + b, 0),
    split(s, b, i) { const lens = seals.left(s), rest = lens.slice(); rest[b] = s.hi[b] - i; return [[i - s.lo[b] + 1], rest]; },
    act(l, s, { b, i }) {
      if (!(i >= s.lo[b] && i <= s.hi[b]) || seals.total(s) < 2) return s;
      const [there, rest] = seals.split(s, b, i), others = rest.reduce((x, y) => x + y, 0); if (others === 0) return s;
      // The crow's page slips into whichever part takes longer to search, and always agrees with every look so far.
      const a = looks(there), c = looks(rest), differs = a > c || (a === c && (there[0] > others || (there[0] === others && l.side === 1)));
      const t = { lo: s.lo.slice(), hi: s.hi.slice(), used: s.used + 1, last: { b, i, same: !differs } };
      if (differs) { t.hi[b] = i; t.lo.forEach((_, o) => { if (o !== b) { t.lo[o] = l.books[o]; t.hi[o] = l.books[o] - 1; } }); } else { t.lo[b] = i + 1; if (i === s.hi[b]) { t.lo[b] = l.books[b]; t.hi[b] = l.books[b] - 1; } }
      return t;
    },
    status(l, s) { const over = seals.total(s) === 1, extra = s.used + looks(seals.left(s)) - l.par; return { over, won: over, tips: extra <= 0 ? 3 : extra === 1 ? 2 : 1, text: `${many(s.used, 'look')}, best is ${l.par}` }; },
    solve(l, s) {
      const moves = [];
      while (seals.total(s) > 1) {
        const want = looks(seals.left(s)); let a = null;
        l.books.forEach((_, b) => { for (let i = s.lo[b]; i <= s.hi[b] && !a; i++) { const [x, y] = seals.split(s, b, i); if (y.some((n) => n > 0) && 1 + Math.max(looks(x), looks(y)) === want) a = { b, i }; } });
        moves.push(a); s = seals.act(l, s, a);
      }
      return moves;
    },
    naive(l) { const moves = []; let s = seals.init(l); l.books.forEach((n, b) => range(n).forEach((i) => { const t = seals.act(l, s, { b, i }); if (t !== s) { moves.push({ b, i }); s = t; } })); return moves; },
    make(rng, step) {
      const books = step === 0 ? [4] : step === 1 ? [rng.int(12, 16)] : step === 2 ? [rng.int(5, 8), rng.int(9, 10)] : rng.shuffle([rng.int(3, 4), rng.int(5, 6), rng.int(7, 8)]);
      return { books: step === 2 ? rng.shuffle(books) : books, side: rng.int(0, 1), par: looks(books) };
    },
  };

  const PARTS = [boxes, dials, wheels, rings, seals];

  // ==== drawing ==========================================================================================
  const begin = (K) => {
    if (!K.artNames.includes('lockcrow')) K.addArt({ lockcrow: () => [K.line(-3, 14, -5, 21, 'soft', 2.4), K.line(4, 14, 4, 21, 'soft', 2.4), K.path('M-15 5Q-15-8-3-10Q0-19 9-18 17-17 17-8 17 12 0 15L-19 20-20 13-14 10Z', 'lilac-d'), K.path('M-14 6Q-6-5 5 0 3 12-8 12Z', 'lilac'), K.circle(9.5, -10, 3.2, 'paper'), K.circle(10.3, -10, 1.6, 'on'), K.path('M16-12 24-7 16-5Z', 'butter-d')] });
  };
  // The strip along the top is always the crow's: what he has seen, or what he has done.
  const strip = (K, stage) => {
    const n = K.g(), words = K.g(), crow = K.g(36, 32, K.art('lockcrow', 0, 0, 42)); n.append(K.rect(10, 10, 340, 46, 'well', 16), words); stage.append(n);
    return { crow, say: (t) => { K.clear(words); words.append(K.text(66, 33, t, { size: 16, anchor: 'start', w: 274 })); } };
  };
  const padlock = (K, hue, open, size, x = 0, y = 0) => K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})`, 'aria-hidden': 'true' },
    K.path(open ? 'M-9-3V-14a9 9 0 0 1 18 0V-10' : 'M-9-3V-9a9 9 0 0 1 18 0V-3', 'none', { stroke: 'soft', 'stroke-width': 5, 'stroke-linecap': 'round' }),
    K.rect(-15, -4, 30, 23, hue, 5), K.path('M6-4H10a5 5 0 0 1 5 5V14a5 5 0 0 1-5 5H6Z', `${hue}-d`), K.circle(0, 6, 3.4, 'on'), K.rect(-1.4, 6, 2.8, 8, 'on', 1));
  const tick = (K, x, y, r = 9) => K.el('g', { transform: `translate(${x} ${y}) scale(${r / 9})` }, K.circle(0, 0, 9, 'sage-d'), K.path('M-4 0-1 3.500 4.500-3.500', 'none', { stroke: 'paper', 'stroke-width': 2.6, 'stroke-linecap': 'round' }));
  const COLUMNS = { 2: [[91, 269], 162], 3: [[64, 180, 296], 108], 4: [[51, 137, 223, 309], 82] };

  const drawBoxes = (K, stage, l, act) => {
    const [xs, wide] = COLUMNS[l.n], two = l.n === 2, bw = two ? 138 : 102, gap = two ? 60 : 34, size = two ? 62 : 46, Y = 230;
    const head = strip(K, stage), yards = K.g(), things = K.g(), { crow } = head; stage.append(yards, things, crow);
    const off = (i) => (i - (l.n - 1) / 2) * gap, name = (i) => (i ? NAMES[i] : 'you');
    let box, spots = {};
    xs.forEach((x, i) => yards.append(K.rect(x - wide / 2, 66, wide, 384, 'well', 18), K.rect(x - wide / 2 + 7, 73, wide - 14, 88, HUES[i], 13), K.person(l.faces[i], x - (two ? 24 : 12), 105, 56), K.art('key', x + (two ? 34 : 28), 104, 32), K.text(x, 148, NAMES[i], { size: 17, fill: 'on' }),
      K.rect(x - wide / 2 + 14, 298, wide - 28, 6, 'line', 3), K.rect(x - wide / 2 + 14, 420, wide - 28, 6, 'line', 3)));
    const paint = (s) => {
      K.clear(things); spots = {};
      const shut = s.locks.includes('shut'), inside = s.gifts.indexOf('in');
      xs.forEach((x, i) => {
        if (i !== s.at) things.append(K.tap(K.g(x, Y, K.rect(-bw / 2, -54, bw, 108, 'stage', 12, { stroke: 'line', 'stroke-width': 2.5, 'stroke-dasharray': '6 7' }), K.path('M0-30V4M-13-9 0 5 13-9', 'none', { stroke: 'soft', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), K.text(0, 30, 'send here', { size: 16, fill: 'ink', w: bw - 8, lines: 1 })), () => act({ k: 'go', to: i }), `Send the box to ${name(i)}`));
        if (s.locks[i] === 'home') things.append(K.tap(K.g(x, 330, K.rect(-29, -26, 58, 56, 'transparent'), padlock(K, HUES[i], true, 58)), () => act({ k: 'lock', i }), `Padlock of ${name(i)}`));
        const here = l.gifts.map((_, g) => g).filter((g) => (s.gifts[g] === 'home' && l.gifts[g].from === i) || (s.gifts[g] === 'done' && l.gifts[g].to === i)), room = (wide - 8) / here.length;
        here.forEach((g, k) => {
          const gx = x + (k - (here.length - 1) / 2) * room, done = s.gifts[g] === 'done', w = Math.min(50, room), n = K.g(gx, 392, K.rect(-w / 2, -26, w, 54, 'transparent'), K.art(l.gifts[g].art, 0, 0, w));
          spots[g] = [gx, 392];
          if (done) n.append(tick(K, w / 2 - 6, -18)); things.append(done ? n : K.tap(n, () => act({ k: 'gift', i: g }), `Present for ${name(l.gifts[g].to)}`));
          if (!done) things.append(K.text(gx, 438, `for ${name(l.gifts[g].to)}`, { size: 15, w: room, lines: 1 })); else if (s.seen[g]) things.append(K.text(gx, 438, 'seen', { size: 15, fill: 'bad' }));
        });
      });
      box = K.g(xs[s.at], Y, K.rect(-bw / 2, -46, bw, 98, 'peach-d', 11)); things.append(box);
      if (shut) { box.append(K.rect(-bw / 2 - 1, -52, bw + 2, 50, 'butter', 11)); if (inside >= 0) { const g = K.art(l.gifts[inside].art, 0, -28, 32); g.setAttribute('opacity', 0.55); box.append(g); } } else {
        box.append(K.rect(-bw / 2 - 1, -63, bw + 2, 13, 'butter', 6));
        if (inside >= 0) { spots[inside] = [xs[s.at], Y - 26]; box.append(K.tap(K.g(0, -26, K.rect(-26, -20, 52, 42, 'transparent'), K.art(l.gifts[inside].art, 0, 0, 42)), () => act({ k: 'gift', i: inside }), 'Take the present out')); }
      }
      box.append(K.rect(-bw / 2, -3, bw, 58, 'peach', 11));
      s.locks.forEach((v, i) => {
        if (v === 'home') box.append(K.circle(off(i), 14, 6, 'none', { stroke: 'peach-d', 'stroke-width': 3.5 }));
        else box.append(K.tap(K.g(off(i), 26, K.rect(-gap / 2, -28, gap, 58, 'transparent'), padlock(K, HUES[i], v === 'open', size)), () => act({ k: 'lock', i }), `${v === 'open' ? 'Open' : 'Shut'} padlock of ${name(i)}`));
      });
      const g = s.seen.indexOf(true); head.say(g >= 0 ? `He looked in and saw the ${l.gifts[g].art}.` : s.used ? `He has seen ${many(s.used, 'box').replace('boxs', 'boxes')} go by, and nothing inside.` : 'He lifts the lid of any box with no shut lock.');
    };
    return {
      async draw(s, prev, a) {
        if (!prev) return paint(s);
        if (a.k === 'go') {
          const mid = (xs[prev.at] + xs[s.at]) / 2, peek = s.seen.some((v, i) => v && !prev.seen[i]); things.append(box); K.sfx('whoosh');
          await Promise.all([box.move(mid, Y, 230), crow.move(mid, Y - 78, 220)]);
          if (peek) { K.sfx('no'); await crow.shake(220); } else await K.wait(60);
          crow.move(36, 32, 260); await box.move(xs[s.at], Y, 200);
        } else K.sfx(a.k === 'lock' && s.locks[a.i] === 'shut' ? 'place' : 'tap');
        paint(s); if (s.gifts.some((g, i) => g === 'done' && prev.gifts[i] !== 'done')) K.sfx('good');
        return a.k === 'go' ? undefined : box.pop(140);
      },
      where: (s, a) => [{ tap: a.k === 'go' ? [xs[a.to], Y] : a.k === 'gift' ? spots[a.i] ?? [xs[l.gifts[a.i].from], 392] : s.locks[a.i] === 'home' ? [xs[a.i], 330] : [xs[s.at] + off(a.i), Y + 28] }],
    };
  };

  const drawDials = (K, stage, l, act) => {
    const { n } = l, [xs, wide] = COLUMNS[n], full = 2 ** n - 1, R = { 2: 46, 3: 29, 4: 27 }[n], top = n === 2 ? 236 : 210, gap = 62, home = n === 2 ? 372 : 408;
    const head = strip(K, stage), yards = K.g(), cards = K.g(), shelf = K.g(); stage.append(yards, cards, shelf, head.crow);
    let pick = null, now = null;
    const spot = (s, i, m) => { if (m === full) return [xs[i], home, R]; const list = s.held[i].filter((x) => x !== full), k = list.indexOf(m); return list.length > 3 ? [xs[i] + (k % 2 ? 19.5 : -19.5), 202 + (k >> 1) * 45, 17] : [xs[i], top + gap * k, R]; };
    // A dial has one stretch of rim per person. A stretch takes that person's colour once they have turned it.
    const dial = (m, r, leak) => {
      const g = K.el('g', {}), at = (a, q) => `${(q * Math.sin(a)).toFixed(2)} ${(-q * Math.cos(a)).toFixed(2)}`, thick = r * 0.26, q = r - thick / 2, h = hour(l, m), turn = (2 * Math.PI) / n;
      g.append(K.circle(0, 0, r, 'paper'));
      for (let i = 0; i < n; i++) g.append(K.path(`M${at(i * turn + 0.05, q)}A${q} ${q} 0 0 1 ${at((i + 1) * turn - 0.05, q)}`, 'none', { stroke: has(m, i) ? `${HUES[i]}-d` : 'paper-d', 'stroke-width': has(m, i) ? thick : thick * 0.45 }));
      if (leak === null) { g.append(K.circle(0, 0, r - thick - 1.5, 'well'), K.text(0, 0, '?', { size: n === 2 ? 30 : 20, weight: 700, fill: 'soft' })); return g; }
      if (m === full) g.append(K.circle(0, 0, r - thick - 1.5, leak ? 'rose' : 'butter'));
      const [hx, hy] = at((h / PRIME) * 2 * Math.PI, r + 3.5).split(' '); g.append(K.circle(hx, hy, r > 40 ? 5 : 3.2, 'ink'), K.text(0, 0, h, { size: r > 40 ? 28 : r > 20 ? 18 : 14, weight: 700, fill: 'on' }));
      return g;
    };
    xs.forEach((x) => yards.append(K.rect(x - wide / 2, 66, wide, 384, 'well', 16)));
    const paint = (s) => {
      now = s; K.clear(cards); K.clear(shelf); if (pick && !s.held[pick.from].includes(pick.mask)) pick = null;
      xs.forEach((x, i) => {
        const can = pick && dials.act(l, s, { ...pick, to: i }) !== s, c = K.g(x, 119, K.rect(-wide / 2 + 6, -47, wide - 12, 94, HUES[i], 13, can ? { stroke: 'ink', 'stroke-width': 3.5 } : {}), K.person(l.faces[i], 0, -20, 46), K.text(0, 15, NAMES[i], { size: 17, fill: 'on' }), K.text(0, 34, `${l.turns[i]} turns`, { size: 14, weight: 500, fill: 'on' }));
        cards.append(n === 2 ? c : K.tap(c, () => (pick ? act({ ...pick, to: i }) : K.sfx('no')), `Send to ${NAMES[i]}`));
        // The empty place at the foot of each column waits for a dial in everybody's colours.
        if (!s.held[i].includes(full)) { const g = K.g(x, home, dial(full, R, null)); g.style.opacity = 0.42; shelf.append(g); }
        s.held[i].forEach((m) => {
          const [dx, dy, r] = spot(s, i, m), sel = pick && pick.from === i && pick.mask === m, d = K.g(dx, dy); if (sel) d.append(K.circle(0, 0, r + 4, 'none', { stroke: 'ink', 'stroke-width': 3.5 }));
          d.append(K.rect(-r, -r, r * 2, r * 2, 'transparent'), dial(m, r, s.leak)); d.key = `${i},${m}`;
          shelf.append(K.tap(d, () => { if (n === 2) { act({ from: i, mask: m, to: 1 - i }); return; } pick = { from: i, mask: m }; K.sfx('tap'); paint(now); }, `Dial at ${hour(l, m)}, held by ${NAMES[i]}`));
        });
      });
      head.say(s.leak ? `He saw ${hour(l, full)}, the finished dial.` : s.out.length ? `He saw ${s.out.map((m) => hour(l, m)).join(', ')}` : 'He sees every dial that goes from one to another.');
    };
    return {
      async draw(s, prev, a) {
        if (!prev) { pick = null; return paint(s); }
        const [x, y, r] = spot(prev, a.from, a.mask), fly = K.g(x, y, dial(a.mask, r, false)); shelf.append(fly); K.sfx('whoosh');
        await fly.move((x + xs[a.to]) / 2, 60, 210); await fly.move(xs[a.to], 119, 190);
        paint(s); K.sfx(s.leak && !prev.leak ? 'no' : s.held[a.to].includes(full) ? 'good' : 'place');
        const landed = [...shelf.children].find((d) => d.key === `${a.to},${a.mask | (1 << a.to)}`); if (landed) await landed.pop(220);
        return undefined;
      },
      where: (s, a) => { const d = { tap: spot(s, a.from, a.mask).slice(0, 2) }; return n === 2 ? [d] : [d, { tap: [xs[a.to], 119] }]; },
    };
  };

  const SPANS = [[60, 'minute'], [3600, 'hour'], [86400, 'day'], [2629800, 'month'], [31557600, 'year'], [3155760000, 'century']];
  const wait = (sec) => { const [unit, name] = [[1, 'second'], ...SPANS].filter(([u]) => sec >= u).pop() ?? [1, 'second'], v = sec / unit, r = v >= 10 ? Math.round(v) : Math.round(v * 10) / 10; return `${big(r)} ${r === 1 ? name : name === 'century' ? 'centuries' : `${name}s`}`; };
  const drawWheels = (K, stage, l, act) => {
    const unit = 312 / l.room, base = K.g(), bar = K.g(), tray = K.g(), words = K.g(), crow = K.g(28, 34, K.art('lockcrow', 0, 0, 42)); stage.append(base, bar, words, tray, crow);
    const at = (v) => 28 + (296 * Math.log(v)) / Math.log(l.par);
    // The crow's road runs in time: the same distance always means the same number of times longer.
    base.append(K.line(20, 58, 332, 58, 'line', 6), K.art('flag', 336, 38, 38)); let free = 0;
    SPANS.forEach(([sec, name]) => { const x = at(sec), w = K.measure(name, 15) / 2; if (sec > l.par * 0.6 || x - w < free) return; free = x + w + 5; base.append(K.circle(x, 58, 5, 'soft'), K.text(x, 77, name, { size: 15, fill: 'soft' })); });
    base.append(K.path('M112 150V132a68 34 0 0 1 136 0V150', 'none', { stroke: 'soft', 'stroke-width': 15 }), K.rect(12, 148, 336, 156, 'butter-d', 22), K.rect(12, 143, 336, 156, 'butter', 22), K.rect(22, 155, 316, 102, 'paper', 12), ...range(l.room - 1).map((i) => K.line(24 + unit * (i + 1), 164, 24 + unit * (i + 1), 248, 'paper-d', 2)));
    const drum = (i, h) => {
      const { w, c } = l.wheels[i], pw = w * unit - 4, hue = ['sky', 'peach', 'sage', 'lilac'][i], g = K.g(0, 0, K.rect(-pw / 2, -h / 2, pw, h, hue, 8), K.rect(pw / 2 - 6, -h / 2 + 3, 6, h - 6, `${hue}-d`, 3)), rows = Math.max(1, Math.round(c / 9));
      for (let k = 0; k < rows; k++) for (const side of [-1, 1]) { const y = side * (17 + ((h / 2 - 20) * (k + 0.5)) / rows); g.append(K.line(-pw / 2 + 6, y, pw / 2 - 11, y, `${hue}-d`, 1.6)); }
      g.append(K.rect(-pw / 2 + 4, -14, pw - 9, 28, 'paper', 6), K.text(-0.5, 0, c, { size: 19, weight: 700, fill: 'on' }));
      return g;
    };
    const wides = l.wheels.map((w) => w.w * unit), one = wides.reduce((a, b) => a + b, 0) + 12 * (wides.length - 1) <= 340, rows = one ? [range(wides.length)] : [[0, 3], [1, 2]], places = [];
    rows.forEach((row, r) => { let x = 180 - (row.reduce((a, i) => a + wides[i], 0) + 12 * (row.length - 1)) / 2; row.forEach((i) => { places[i] = [x + wides[i] / 2, one ? 394 : 365 + r * 58]; x += wides[i] + 12; }); });
    const high = one ? 98 : 52; tray.append(K.text(180, 323, 'Wheels, with their number of marks', { size: 15, fill: 'soft' }));
    const stock = l.wheels.map((w, i) => { const g = drum(i, high).at(...places[i]); if (wides[i] < 44) g.prepend(K.rect(-23, -high / 2, 46, high, 'transparent')); tray.append(K.tap(g, () => act(i), `Wheel with ${w.c} marks`)); return g; });
    const spot = (s, k) => [24 + unit * (s.on.slice(0, k).reduce((a, i) => a + l.wheels[i].w, 0) + l.wheels[s.on[k]].w / 2), 206];
    const paint = (s) => {
      K.clear(bar); K.clear(words); s.on.forEach((i, k) => bar.append(drum(i, 94).at(...spot(s, k))));
      const room = wheels.room(l, s), v = wheels.worth(l, s); stock.forEach((g, i) => { g.style.opacity = l.wheels[i].w <= room ? 1 : 0.28; });
      words.append(K.text(180, 279, s.on.length ? `One try a second: ${wait(v)}` : 'He tries one setting a second', { size: 18, fill: 'on', w: 316, lines: 1 })); return at(v);
    };
    return {
      async draw(s, prev, i) {
        if (!prev) { crow.at(paint(s), 34); return undefined; }
        const fly = drum(i, high).at(...places[i]); tray.append(fly); K.sfx('place'); await fly.move(...spot(s, s.on.length - 1), 240); fly.remove();
        const x = paint(s); K.sfx('whoosh'); await crow.move(x, 34, 380); return undefined;
      },
      where: (s, i) => [{ tap: places[i] }],
    };
  };

  const drawRings = (K, stage, l, act) => {
    const D = l.doors.length, M = l.needs.length, cw = 278 / D, dx = (d) => 70 + cw * (d + 0.5), dw = Math.min(58, cw - 6), y0 = M > 1 ? 220 : 160, rh = (450 - y0) / l.keys.length;
    const head = strip(K, stage), guides = K.g(), rack = K.g(), folk = K.g(), doors = K.g(); stage.append(guides, rack, folk, doors, head.crow);
    const ky = (k) => y0 + rh * (k + 0.5), fx = (i) => 180 + (i - (M - 1) / 2) * (344 / M), fw = 344 / M - 8;
    const keys = l.keys.map((mask, k) => { const g = K.g(0, ky(k)); rack.append(K.tap(g, () => act({ key: k }), `Key ${k + 1}`)); return g; });
    let faces = [];
    const paint = (s, who = s.who) => {
      K.clear(guides); K.clear(folk); K.clear(doors); const need = l.needs[who], open = rings.open(l, s, who); faces = [];
      range(D).forEach((d) => {
        const want = has(need, d), is = has(open, d), hue = is ? (want ? 'sage' : 'rose') : want ? 'butter' : 'paper', g = K.g(dx(d), 107); faces.push(g); doors.append(g);
        guides.append(K.line(dx(d), 150, dx(d), 446, 'line', 2, { 'stroke-dasharray': '2 8' }));
        g.append(K.rect(-dw / 2 - 2, -42, dw + 4, 84, want || is ? 'soft' : 'line', 8), K.rect(-dw / 2 + 1, -39, dw - 2, 81, hue, 6), K.art(l.doors[d], 0, -12, Math.min(38, dw - 3)));
        if (is && want) g.append(tick(K, 0, 26)); else if (is) g.append(K.art('lockcrow', 0, 24, 30)); else g.append(K.circle(dw / 2 - 8, 26, 3.2, want ? 'butter-d' : 'paper-d')); if (!want && !is) g.style.opacity = 0.45;
      });
      doors.append(K.rect(10, 65, 54, 84, 'butter', 13), K.person(l.faces[who], 37, 104, 50));
      if (M > 1) l.needs.forEach((_, i) => {
        const done = rings.done(l, s, i), g = K.g(fx(i), 184, K.rect(-fw / 2, -23, fw, 50, i === who ? 'butter-d' : 'paper-d', 14), K.rect(-fw / 2, -26, fw, 50, i === who ? 'butter' : 'paper', 14), K.person(l.faces[i], -fw / 2 + 26, -2, 38), K.circle(fw / 2 - 46, -2, 15, 'soft'), K.art('key', fw / 2 - 45, -1, 24), K.text(fw / 2 - 20, -2, s.rings[i].length, { size: 19, weight: 700, fill: 'on' }));
        if (done) g.append(tick(K, -fw / 2 + 42, 12, 8)); folk.append(K.tap(g, () => act({ who: i }), `Person ${i + 1}`));
      });
      keys.forEach((g, k) => {
        K.clear(g); const used = s.rings[who].includes(k), hue = used ? 'sage' : 'butter', h = Math.min(18, rh * 0.36), r = Math.min(15, rh * 0.36), up = -h * 0.55;
        g.append(K.rect(10, -rh / 2 + 2, 340, rh - 4, 'well', 11), K.rect(44, up - 4, 300, 8, `${hue}-d`, 4), K.circle(36, 0, r, `${hue}-d`), K.circle(35, -1, r - 1, hue), K.circle(35, -1, r * 0.38, 'stage'));
        range(D).forEach((d) => { if (has(l.keys[k], d)) g.append(K.rect(dx(d) - dw * 0.34, up - 1, dw * 0.68, h + 3, `${hue}-d`, 4), K.rect(dx(d) - dw * 0.34, up - 3, dw * 0.68 - 3, h + 3, hue, 4)); });
      });
      const extra = rings.extra(l, s); head.say(extra ? `A stolen ring now gets him through ${many(extra, 'extra door')}.` : 'He wants to steal a ring that opens too much.');
    };
    return {
      async draw(s, prev, a) {
        if (!prev) return paint(s); if (a.who !== undefined) { K.sfx('tap'); return paint(s); }
        const before = rings.open(l, prev, prev.who), after = rings.open(l, s, prev.who), bad = (after & ~before & ~l.needs[prev.who]) !== 0; paint(s, prev.who); K.sfx(bad ? 'no' : 'place');
        await Promise.all(faces.map((g, d) => (has(after, d) && !has(before, d) ? (has(l.needs[prev.who], d) ? g.pop(240) : g.shake(300)) : null)));
        if (s.who !== prev.who) { K.sfx('good'); await K.wait(240); paint(s); } return undefined;
      },
      where: (s, a) => [{ tap: a.who !== undefined ? [fx(a.who), 184] : [200, ky(a.key)] }],
    };
  };

  const drawSeals = (K, stage, l, act) => {
    const head = strip(K, stage), panel = K.g(), strings = K.g(), pages = K.g(); stage.append(panel, strings, pages, head.crow);
    const lay = l.books.map((n) => { const rows = Math.ceil(n / 6); return { rows, cols: Math.ceil(n / rows) }; }), rows = lay.reduce((a, b) => a + b.rows, 0), cols = Math.max(...lay.map((b) => b.cols)), between = 14;
    const cw = Math.min(84, 340 / cols), ch = Math.min(156, (296 - between * (l.books.length - 1)) / rows), high = ch * rows + between * (l.books.length - 1), y0 = 154 + (296 - high) / 2;
    const spot = (b, i) => { const { cols: c } = lay[b], r = Math.floor(i / c), inRow = Math.min(c, l.books[b] - r * c), above = lay.slice(0, b).reduce((a, o) => a + o.rows * ch + between, 0); return [180 + ((i % c) - (inRow - 1) / 2) * cw, y0 + above + ch * (r + 0.5)]; };
    const wax = (h, r) => { const hue = ['rose', 'sky', 'sage', 'lilac', 'peach', 'butter'][h % 6], n = 3 + (h % 4), q = r * 0.62; return K.el('g', {}, K.circle(r * 0.06, r * 0.08, r, `${hue}-d`), K.circle(0, 0, r * 0.94, hue), K.path(`${range(n * 2).map((k) => { const a = (k * Math.PI) / n + h, w = k % 2 ? q * 0.45 : q; return `${k ? 'L' : 'M'}${(w * Math.sin(a)).toFixed(2)} ${(-w * Math.cos(a)).toFixed(2)}`; }).join('')}Z`, `${hue}-d`)); };
    const mark = (b, i) => b * 7 + i * 5 + 2 + l.side;
    l.books.forEach((n, b) => { const at = range(n).map((i) => spot(b, i)); at.slice(1).forEach(([x, y], k) => { const [px, py] = at[k]; strings.append(K.path(py === y ? `M${px} ${py}H${x}` : `M${px} ${py}V${(py + y) / 2}H${x}V${y}`, 'none', { stroke: 'line', 'stroke-width': 5 })); }); });
    l.books.forEach((n, b) => range(n).forEach((i) => { const [x, y] = spot(b, i); strings.append(K.rect(x - cw / 2 + 4.5, y - ch / 2 + 5.5, cw - 9, ch - 7, 'stage', 8)); })); // so a faded page never shows the string behind it
    const tiles = l.books.map((n, b) => range(n).map((i) => { const g = K.g(...spot(b, i)); pages.append(K.tap(g, () => act({ b, i }), `Page ${i + 1}${l.books.length > 1 ? ` of book ${b + 1}` : ''}`)); return g; }));
    const paint = (s) => {
      const found = seals.total(s) === 1, w = cw - 9, h = ch - 11, sr = Math.min(24, h * 0.2);
      tiles.forEach((row, b) => row.forEach((g, i) => {
        K.clear(g); const on = i >= s.lo[b] && i <= s.hi[b], here = on && found, late = i > s.hi[b] && s.lo[b] <= s.hi[b], hue = here ? 'butter' : on ? ['paper', 'sky', 'lilac'][b] : late ? 'rose' : 'sage';
        g.append(K.rect(-w / 2, -h / 2 + 4, w, h, `${hue}-d`, 8), K.rect(-w / 2, -h / 2, w, h, hue, 8, here || (s.last && s.last.b === b && s.last.i === i) ? { stroke: 'ink', 'stroke-width': 3 } : {}));
        g.append(here ? K.art('lockcrow', 0, 0, Math.min(44, h - 6)) : K.text(0, -h * 0.2, i + 1, { size: h > 90 ? 24 : 17, fill: 'on' })); if (!here) { const x = wax(mark(b, i) + (late ? 3 : 0), sr); x.setAttribute('transform', `translate(0 ${h * 0.22})`); g.append(x); }
        g.style.opacity = on ? 1 : 0.5;
      }));
      K.clear(panel); panel.append(K.rect(10, 62, 340, 82, 'well', 16));
      [[74, 'your copy'], [286, 'the library']].forEach(([x, t], k) => {
        const g = K.g(x, 94); panel.append(g, K.text(x, 132, t, { size: 15, fill: 'soft' }));
        g.append(s.last ? wax(mark(s.last.b, s.last.i) + (k && !s.last.same ? 3 : 0), 25) : K.circle(0, 0, 24, 'none', { stroke: 'line', 'stroke-width': 3, 'stroke-dasharray': '5 6' }));
      });
      panel.append(s.last ? K.tile({ x: 180, y: 101, w: 116, h: 44, fill: s.last.same ? 'sage' : 'rose', label: s.last.same ? 'same' : 'different', size: 18 }) : K.text(180, 101, 'Tap a page', { size: 18, fill: 'ink' }));
      head.say(found ? 'There it is. He changed this page.' : l.books.length > 1 ? 'He changed one page in one book, then redid the seals after it.' : 'He changed one page, then redid every seal after it.');
    };
    return {
      async draw(s, prev, a) { paint(s); if (!prev) return undefined; K.sfx(seals.total(s) === 1 ? 'good' : s.last.same ? 'place' : 'tap'); await Promise.all([panel.pop(200), tiles[a.b][a.i].pop(240)]); return undefined; },
      where: (s, a) => [{ tap: spot(a.b, a.i) }],
    };
  };

  const VIEWS = [drawBoxes, drawDials, drawWheels, drawRings, drawSeals];
  ODD.job({
    id: 'locks',
    facets: [
      { nudge: (l) => (l.gifts.length === 1 ? 'A box can carry two padlocks at once.' : 'An open padlock may travel. Only its owner can open it again.'),
        aha: (l, s) => (s.seen.includes(true) ? 'It arrived, but the crow had a look inside on the way.' : 'No key ever left home. Every padlock was opened only by its own owner.'),
        term: 'Public keys and three-pass exchange', idea: "Each side opens only its own lock, so no secret travels. An open padlock is a public key: anyone can close it, only the owner's private key opens it. Locking twice works too, if the locks come off in any order.",
        formula: 'unlock B(unlock A(lock B(lock A(m)))) = m', use: "Encrypted chat apps publish a public key for each user, PGP mail is sealed to one, and older TLS versions sent the session secret locked with the server's.",
        breaks: 'A thief in the middle can offer his own padlock as if it were hers. Check who vouches for the key: the certificate, or a fingerprint compared by hand.' },
      { nudge: (l) => (l.n === 2 ? 'A finished dial on the road is a gift to the crow.' : l.n === 3 ? 'Send a dial on to someone whose colour it still lacks.' : 'One dial with two colours can help both of the others.'),
        aha: (l, s) => (s.leak ? 'Everyone has the finished dial now, and so has the crow.' : `Everyone is at ${hour(l, 2 ** l.n - 1)}. The crow saw ${s.used} dials go by and never that one.`),
        term: 'Diffie-Hellman key exchange', idea: "Raising a public number to a secret power on a huge clock is quick. Working back to the power is not. Each side sends its half-done result, applies its own secret to the other's, and both land on the same number.",
        formula: '(gᵃ)ᵇ = (gᵇ)ᵃ mod p', use: 'Nearly every TLS 1.3 connection, SSH, Signal and WireGuard agree on a fresh secret this way, mostly on elliptic curves.',
        breaks: 'It does not say who is at the other end, so someone in the middle can run it with both sides. Check the certificate or signature on the exchange. Guessable secrets also undo it.' },
      { nudge: 'Two small wheels multiply. Compare that with one big wheel.', aha: (l, s) => `${many(s.on.length, 'wheel')} made ${big(wheels.worth(l, s))} settings. Each wheel multiplies the crow's work.`,
        term: 'Password entropy', idea: 'The number of possible passwords is the choices per place, raised to the number of places. Length is in the exponent, so long and simple usually beats short and fancy. This holds only for random picks.',
        formula: 'N = cᴸ, bits = L × log₂ c', use: 'Random passphrases of five or six words, the length of session tokens and API keys, and NIST advice to favour length over forced symbols.',
        breaks: 'The sum assumes random picks. Names, dates and reused passwords fall in the first few thousand guesses. Check leaked-password lists, and check that stored passwords use a slow hash such as Argon2 or bcrypt.' },
      { nudge: 'Follow each tooth up to its door. Is that door lit?', aha: (l, s) => (rings.extra(l, s) ? 'Everyone can work, but a stolen ring now opens a door too many.' : `${s.used} keys, and a stolen ring opens nothing its owner did not need.`),
        term: 'Least privilege', idea: 'Give each person, service or token only the rights its job needs. Then a stolen or buggy one can harm only what it already had to touch. Bundles of rights are fine when they match the job exactly.',
        formula: 'rights granted = rights needed', use: 'Cloud IAM roles, database accounts that can only read, scoped API tokens, and phone apps that ask for one photo instead of the whole library.',
        breaks: 'Nobody notices extra rights until something leaks, and then one stolen token opens everything. First look for wildcards and admin roles on services, then compare granted rights with those the logs show in use.' },
      { nudge: (l) => (l.books.length > 1 ? 'The last page of a book speaks for the whole book.' : 'Matching seals clear that page and every page before it.'), aha: (l, s) => `${l.books.reduce((a, b) => a + b, 0)} pages, ${s.used} looks. One seal speaks for every page before it.`,
        term: 'Hash chains', idea: "Each entry's hash is made from its content and the hash before it. Change one entry and every later hash changes. Two copies with the same hash at some point agree on everything up to there.",
        formula: 'hᵢ = H(pageᵢ, hᵢ₋₁), looks = ⌈log₂ n⌉', use: 'Git commits, blockchains and tamper-evident audit logs. Comparing two copies at the middle finds where they part in a few steps.',
        breaks: 'Anyone who can rewrite the whole chain can reseal it neatly, so it looks fine on its own. Keep the latest hash somewhere else, and compare with that first.' },
    ],
    goal: (l) => ['Get every present to its owner. The crow must not see inside.', 'Give everyone a dial in every colour. The crow must never see one.', "Fill the bar. Make the crow's wait as long as you can.", 'Open the lit doors with few keys, and no other door.', 'Find the page the crow changed with as few looks as possible.'][l.facet],
    make: (rng, f, step) => ({ facet: f, ...PARTS[f].make(rng, step) }),
    init: (l) => PARTS[l.facet].init(l),
    act: (l, s, a) => (a === null || a === undefined || (l.facet !== 2 && typeof a !== 'object') ? s : PARTS[l.facet].act(l, s, a)),
    status: (l, s) => PARTS[l.facet].status(l, s),
    solve(l, s = this.init(l)) { return this.status(l, s).tips === 3 ? PARTS[l.facet].solve(l, s) : null; },
    naive: (l) => PARTS[l.facet].naive(l),
    view(K, stage, l, act) { begin(K); return VIEWS[l.facet](K, stage, l, act); },
  });
}
})();
