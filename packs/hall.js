// City Hall
(() => {
// Checkout Rush: shoppers come in, tills serve them. Lines are the only thing that ever costs you.
{
  const { ODD } = globalThis;
  const OUT = 30, GAP = 2, GRUMBLE = 3, CORNERS = ['bread', 'cake', 'flower', 'jar', 'cup'];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;

  // ---- 1. Groups to tills. People standing at a till that is busy a share p of the time: p / (1 - p).
  const crowd = (load, cap) => (load >= cap ? OUT : Math.round(load / (cap - load)));
  const standing = (l, load) => sum(load.map((x, t) => crowd(x, l.caps[t])));
  const kneeCoins = (l, load) => {
    const p = standing(l, load), n = load.filter(Boolean).length;
    return p <= l.limit && n <= l.par ? 3 : (p <= l.limit && n === l.par + 1) || (n <= l.par && p <= l.limit + 3) ? 2 : 1;
  };
  // A way to place the groups still at the door that earns at least `want` coins, or null.
  const kneePlan = (l, s, want) => {
    const left = l.groups.map((_, g) => g).filter((g) => s.at[g] === null).sort((a, b) => l.groups[b] - l.groups[a]), seen = new Set(), path = [];
    const go = (i, load) => {
      if (i === left.length) return kneeCoins(l, load) >= want;
      const key = `${i}|${load.map((x, t) => l.caps[t] * 100 + x).sort().join()}`;
      if (seen.has(key) || load.filter(Boolean).length > l.par + 1) return false;
      seen.add(key);
      for (let t = 0; t < load.length; t++) {
        const next = load.slice(); next[t] += l.groups[left[i]];
        if (next[t] >= l.caps[t]) continue;
        path.push({ g: left[i], t }); if (go(i + 1, next)) return true; path.pop();
      }
      return false;
    };
    return go(0, s.load) ? path.slice() : null;
  };
  const fewestStanding = (groups, caps, tills) => {
    const big = groups.slice().sort((a, b) => b - a), seen = new Set(); let best = OUT;
    const go = (i, load) => {
      if (load.filter(Boolean).length > tills) return;
      if (i === big.length) { best = Math.min(best, standing({ caps }, load)); return; }
      const key = `${i}|${load.map((x, t) => caps[t] * 100 + x).sort().join()}`; if (seen.has(key)) return; seen.add(key);
      for (let t = 0; t < load.length; t++) { const next = load.slice(); next[t] += big[i]; if (next[t] < caps[t]) go(i + 1, next); }
    };
    go(0, caps.map(() => 0)); return best;
  };

  // ---- 2. Ropes. Rope r joins till r and till r + 1. The next person goes to the first till that is free.
  const lanes = (l, ropes) => {
    const out = [], free = l.lines.map(() => 0);
    for (let a = 0, b; a < l.lines.length; a = b + 1) {
      b = a; while (ropes.includes(b)) b++;
      const deep = Math.max(...l.lines.slice(a, b + 1).map((x) => x.length));
      for (let p = 0; p < deep; p++) for (let i = a; i <= b; i++) {
        if (l.lines[i][p] === undefined) continue;
        let t = i; for (let j = a; j <= b; j++) if (free[j] < free[t]) t = j;
        out.push({ i, p, t, start: free[t], mins: l.lines[i][p] }); free[t] += l.lines[i][p];
      }
    }
    return out;
  };
  const longest = (l, ropes) => Math.max(...lanes(l, ropes).map((o) => o.start));
  // The smallest set of ropes that holds the ones already tied and keeps every wait under the limit.
  const ropePlan = (l, tied) => {
    let best = null; const gaps = l.lines.length - 1;
    for (let m = 0; m < 1 << gaps; m++) {
      const set = [...Array(gaps).keys()].filter((g) => m & (1 << g));
      if (tied.every((g) => set.includes(g)) && (!best || set.length < best.length) && longest(l, set) <= l.limit) best = set;
    }
    return best;
  };

  // ---- 3. Standing room. Needed: people a minute times minutes each one stays.
  const outside = (l, s) => sum(s.mat.map((m, r) => (m === null ? 0 : Math.max(0, l.need[r] - l.mats[m]))));
  const matPlan = (l, s) => {
    let best = { cost: Infinity, moves: null };
    const go = (r, used, cost, moves) => {
      if (cost >= best.cost) return;
      if (r === l.need.length) { best = { cost, moves: moves.slice() }; return; }
      if (s.mat[r] !== null) { go(r + 1, used, cost, moves); return; }
      l.mats.forEach((size, m) => { if (!used.includes(m)) go(r + 1, [...used, m], cost + Math.max(0, l.need[r] - size), [...moves, { m, r }]); });
    };
    go(0, s.mat.filter((m) => m !== null), outside(l, s), []);
    return best;
  };

  // ---- 4. One shopper at a time. Between two shoppers every till works for two minutes.
  const ahead = (l, s, t) => sum(s.lines[t].map((p) => p[1])) * l.slow[t];
  const leastWait = (l, s, bound) => { // the lowest total under `bound` still in reach, and how
    let best = { total: bound, moves: null }; const seen = new Map();
    const go = (i, work, total, moves) => {
      if (total >= best.total) return;
      if (i === l.come.length) { best = { total, moves: moves.slice() }; return; }
      const key = `${i}|${work.map((w, t) => w * 10 + l.slow[t]).sort().join()}`; if ((seen.get(key) ?? Infinity) <= total) return; seen.set(key, total);
      for (const t of work.map((_, k) => k).sort((a, b) => work[a] - work[b])) go(i + 1, work.map((w, k) => Math.max(0, w + (k === t ? l.come[i] * l.slow[t] : 0) - GAP)), total + work[t], [...moves, t]);
    };
    go(s.i, s.lines.map((_, t) => ahead(l, s, t)), s.waited, []);
    return best;
  };

  // ---- 5. Opening in time. A till is 0 when open, -1 when closed, or the minutes until it opens.
  const MEMO = new Map();
  const rest = (l, t, wait, open, soon, first) => { // least cost from here on; soon[i] tills open in i + 1 minutes
    if (t >= l.come.length && !wait) return { cost: 0 };
    if (wait > 6) return { cost: 99 };
    const name = `${l.come}/${l.count}/${l.lead}`; if (!MEMO.has(name)) { if (MEMO.size > 40) MEMO.clear(); MEMO.set(name, new Map()); }
    const memo = MEMO.get(name), key = `${first ? 'now' : ''}${t},${wait},${open},${soon}`; if (memo.has(key)) return memo.get(key);
    let best = { cost: Infinity };
    // Calling a till off only ever pays at once, never later.
    const keeps = !first ? [soon] : soon.reduce((list, n) => list.flatMap((k) => Array.from({ length: n + 1 }, (_, i) => [...k, n - i])), [[]]);
    for (let o = open; o >= 1; o--) for (const keep of keeps) for (let more = 0; more <= l.count - open - sum(soon); more++) {
      const late = Math.max(0, wait + (l.come[t] ?? 0) - o), next = keep.slice(); next[l.lead - 1] += more;
      const cost = o + sum(next) + late * GRUMBLE;
      if (cost >= best.cost) continue;
      const total = cost + rest(l, t + 1, late, o + next[0], [...next.slice(1), 0]).cost;
      if (total < best.cost) best = { cost: total, o, keep, more };
    }
    memo.set(key, best); return best;
  };
  const soonOf = (l, s) => Array.from({ length: l.lead }, (_, i) => s.tills.filter((x) => x === i + 1).length);
  const spent = (s) => s.paid + s.waits * GRUMBLE;
  const ahead5 = (l, s) => rest(l, s.t, s.wait, s.tills.filter((x) => x === 0).length, soonOf(l, s), true);

  const job = {
    id: 'tills',
    facets: [
      { nudge: 'Watch the line jump as a till gets close to full.', aha: 'A till for 10 with 8 an hour has 4 people standing. With 9 it has 9.',
        term: 'Utilisation and the knee', idea: 'When arrivals are random, the line depends on how much spare time is left. Going from 50% to 80% busy adds three people. Going from 80% to 90% adds five more.',
        formula: 'people at a till = ρ ÷ (1 − ρ), ρ = busy share', use: 'Connection pools, worker counts, disks and CPUs. Teams set alerts well below 100%, because delay climbs long before the machine is full.',
        breaks: 'Response times shoot up while a resource shows 85 to 90% busy and nothing has failed. Check how busy each instance is at its peak, not the average over the hour.' },
      { nudge: 'Which till stands idle while its neighbour still has a line?', aha: (l, s) => `${many(s.ropes.length, 'rope')} did it. Tills on one rope never stand idle while someone on it waits.`,
        term: 'Pooling: one shared line', idea: 'With separate lines, one till can sit idle while people wait at the next. A shared line sends the next person to the first free till, so the same tills give a shorter average wait.',
        formula: 'one M/M/c waits less than c separate M/M/1 at the same load', use: 'One pool of workers reading one job queue, a connection pool shared by every request, or schedulers where idle threads steal work.',
        breaks: 'Some workers are idle while jobs sit behind a slow one elsewhere. Check whether jobs are tied to a worker on arrival instead of being pulled when a worker is free.' },
      { nudge: 'More people come in while the first ones are still inside.', aha: (l) => `${l.rate[0]} a minute, staying ${many(l.stay[0], 'minute')} each, makes ${l.need[0]} people inside at any moment.`,
        term: 'Little’s law', idea: 'The average number inside equals arrivals per minute times the average minutes each one stays. It holds for any steady system, whatever the order of service or the pattern of arrivals.',
        formula: 'L = λ × W', use: 'Sizing a connection pool: 200 requests a second, each holding a connection for 50 ms, keep 10 connections busy on average. Add spare for bursts.',
        breaks: 'A pool runs dry although traffic is unchanged. Something holds on for longer: twice the time held means twice as many in use. Check how long each call takes first.' },
      { nudge: (l) => (l.slow.includes(2) ? 'One till is slow. Think in minutes, not items.' : 'Look in the baskets, not at the heads.'),
        aha: (l) => (l.slow.includes(2) ? 'Items times minutes per item is the real wait. At the slow till every item counts double.' : 'One full basket can take longer than three small ones. Items set the wait, not people.'),
        term: 'Least-work load balancing', idea: 'Send each new job where the least work is left, measured in time. Taking turns ignores size and speed, so one big job or one slow machine builds a long line.',
        formula: 'wait = work ahead ÷ speed', use: 'Load balancers offer round robin, least connections and response-time rules. Least connections is a cheap stand-in for work left.',
        breaks: 'One machine is slow while others are nearly idle, yet each gets the same number of requests. Compare work in progress and response time per machine, then stop taking turns.' },
      { nudge: 'Look down the street before you look at the line.', aha: (l) => `A till takes ${many(l.lead, 'minute')} to open, so the call has to go out before the crowd arrives.`,
        term: 'Autoscaling and lead time', idea: 'New capacity arrives late by its own start-up time. Wait for the line to form and everyone waits through that delay. Scale on a forecast or an early signal, and keep some spare.',
        formula: 'call at = rush start − start-up time', use: 'Scheduled and predictive autoscaling, warm pools of ready machines, and raising instance counts before a launch or a sale.',
        breaks: 'Every peak opens with a few minutes of slow pages or errors, then recovers. Compare the time from scaling trigger to first request served with how fast traffic climbs.' },
    ],
    goal: (l) => [`Get every group to a till. Few tills, at most ${l.limit} people standing.`, `Nobody should wait over ${l.limit} minutes. Join lines with the fewest ropes.`,
      'Give each corner just enough room, so nobody is left outside.', 'Send each shopper to a till. Keep the total waiting low.',
      `Keep lines short and wages low. A till takes ${many(l.lead, 'minute')} to open.`][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = { facet: f };
        if (f === 0) {
          const [n, tills, par, big] = [[4, 3, 2, 0], [6, 4, 3, 0], [7, 4, 3, 0], [7, 4, 3, 1]][step];
          l.groups = Array.from({ length: n }, () => rng.int(1, 6)); l.caps = Array(tills).fill(10); if (big) l.caps[rng.int(0, tills - 1)] = 20;
          const all = sum(l.groups), top = par * 8 + big * 8; if (all > top || all < top - 5) continue;
          l.par = par; l.limit = fewestStanding(l.groups, l.caps, par) + [2, 1, 0, 0][step];
          if (l.limit > 13 || fewestStanding(l.groups, l.caps, par - 1) <= l.limit + 3) continue;
        }
        if (f === 1) {
          const [n, par] = [[3, 1], [5, 2], [6, 2], [6, 3]][step], gaps = n - 1;
          l.lines = Array.from({ length: n }, () => Array.from({ length: rng.int(1, 5) }, () => rng.int(2, 5)));
          const ends = l.lines.map(sum); if (Math.max(...ends) > 17 || Math.max(...ends) < 11 || Math.min(...ends) > 6) continue;
          const sets = Array.from({ length: 1 << gaps }, (_, m) => { const set = [...Array(gaps).keys()].filter((g) => m & (1 << g)); return { size: set.length, worst: longest(l, set) }; });
          l.par = par; l.limit = Math.min(...sets.filter((x) => x.size === par).map((x) => x.worst));
          if (l.limit < 4 || sets.some((x) => x.size < par && x.worst <= l.limit) || sets[sets.length - 1].worst > l.limit) continue;
          if (step && sets.filter((x) => x.size === par && x.worst <= l.limit).length > 1) continue;
        }
        if (f === 2) {
          const n = [3, 4, 5, 5][step]; l.flow = step === 3; l.par = 0; l.away = Array(n).fill(0);
          l.rate = l.flow ? [rng.int(5, 6)] : Array.from({ length: n }, () => rng.int(1, 6));
          if (l.flow) for (let r = 1; r < n; r++) { l.away[r] = rng.pick([0, 1, 1, 2]); l.rate.push(l.rate[r - 1] - l.away[r]); }
          if (Math.min(...l.rate) < 1 || (l.flow && l.away.filter(Boolean).length < 2)) continue;
          l.stay = l.rate.map((r) => rng.int(l.flow ? 1 : 2, Math.min(8, Math.floor(24 / r)))); l.need = l.rate.map((r, i) => r * l.stay[i]);
          if (new Set(l.need).size < n || Math.min(...l.need) < 3 || new Set(l.stay).size < n - 1) continue;
          l.mats = rng.shuffle(l.need);
          if (step) { // neither the busiest corner nor the longest stay gives it away
            const by = (v) => l.need.map((_, i) => i).sort((a, b) => v[a] - v[b] || a - b).map((i) => l.need[i]), up = l.need.slice().sort((a, b) => a - b);
            if ([l.rate, l.stay].some((v) => by(v).filter((x, i) => x !== up[i]).length < 3)) continue;
          }
        }
        if (f === 3) {
          const [n, more] = [[3, 5], [3, 7], [4, 7], [3, 7]][step];
          l.slow = Array(n).fill(1); if (step === 3) l.slow[rng.int(0, n - 1)] = 2;
          l.start = Array.from({ length: n }, () => (rng.chance(0.5) ? [rng.int(6, 9)] : Array.from({ length: rng.int(2, 3) }, () => rng.int(1, 2))));
          if (new Set(l.start.map((x) => x.length)).size < 2) continue;
          l.come = Array.from({ length: more }, () => rng.pick([1, 1, 2, 2, 3, 4, 6, 8])); l.par = 0;
          const total = (pick) => { let s = this.init(l); while (s.i < l.come.length) s = this.act(l, s, pick(s)); return s.waited; };
          const low = (rank) => (s) => l.slow.map((_, t) => t).sort((a, b) => rank(s, a) - rank(s, b) || a - b)[0];
          const good = total(low((s, t) => ahead(l, s, t))), heads = total(low((s, t) => s.lines[t].length)), items = total(low((s, t) => ahead(l, s, t) / l.slow[t]));
          const turns = total((s) => s.i % n), over = good * 1.15 + 1;
          if (good < 12 || heads <= over || turns <= over || (step === 3 && items <= good)) continue;
          if (leastWait(l, this.init(l), good).total < good) continue;
          l.par = good;
        }
        if (f === 4) {
          const [span, count, lead] = [[6, 2, 1], [7, 3, 2], [9, 4, 2], [10, 4, 3]][step]; l.count = count; l.lead = lead; l.par = 0;
          l.come = Array.from({ length: span }, () => rng.int(0, 1));
          const rush = (at, list) => list.forEach((x, i) => { if (at + i < span) l.come[at + i] = x; });
          if (step === 0) rush(rng.int(2, 3), [2, 2]);
          if (step === 1) rush(rng.int(2, 4), [3, rng.int(2, 3)]);
          if (step === 2) rush(rng.int(2, 4), rng.pick([[2, 4, 3], [4, 4], [3, 4, 2], [2, 3, 4]]));
          if (step === 3) { const a = rng.int(3, 4); rush(a, [rng.int(3, 4)]); rush(a + rng.int(2, 3), rng.pick([[3, 3], [2, 4], [4, 2], [3]])); }
          l.par = ahead5(l, this.init(l)).cost;
          const { last } = ODD.runLevel(job, l, this.solve(l)); if (last.waits || spent(last) !== l.par) continue;
        }
        if ((step || f === 0) && ODD.runLevel(job, l, this.naive(l)).status.tips === 3) continue;
        return l;
      }
    },
    init(l) {
      if (l.facet === 0) return { at: l.groups.map(() => null), load: l.caps.map(() => 0) };
      if (l.facet === 1) return { ropes: [] };
      if (l.facet === 2) return { mat: l.need.map(() => null) };
      if (l.facet === 3) return { lines: l.start.map((line, t) => line.map((n, p) => [t * 5 + p, n])), i: 0, waited: 0 };
      return { t: 0, wait: 0, tills: Array.from({ length: l.count }, (_, i) => (i ? -1 : 0)), paid: 0, waits: 0 };
    },

    // Actions: { g, t } a group to a till, a rope number, { m, r } mats to a corner, a till number, or 'go' for the next minute.
    act(l, s, a) {
      if (a === null || a === undefined) return s;
      if (l.facet === 0) {
        if (s.at[a.g] !== null || s.load[a.t] === undefined) return s;
        const at = s.at.slice(), load = s.load.slice(); at[a.g] = a.t; load[a.t] += l.groups[a.g];
        return { at, load };
      }
      if (l.facet === 1) return !Number.isInteger(a) || a < 0 || a >= l.lines.length - 1 || s.ropes.includes(a) || longest(l, s.ropes) <= l.limit ? s : { ropes: [...s.ropes, a] };
      if (l.facet === 2) {
        if (s.mat[a.r] !== null || l.mats[a.m] === undefined || s.mat.includes(a.m)) return s;
        const mat = s.mat.slice(); mat[a.r] = a.m; return { mat };
      }
      if (l.facet === 3) {
        if (!s.lines[a] || s.i >= l.come.length) return s;
        const lines = s.lines.map((line, t) => {
          let left = GAP / l.slow[t]; const out = [];
          for (const [who, n] of t === a ? [...line, [20 + s.i, l.come[s.i]]] : line) { const done = Math.min(left, n); left -= done; if (n > done) out.push([who, n - done]); }
          return out;
        });
        return { lines, i: s.i + 1, waited: s.waited + ahead(l, s, a) };
      }
      if (s.t >= l.come.length && !s.wait) return s;
      if (a !== 'go') {
        if (!Number.isInteger(a) || a < 1 || a >= l.count) return s;
        const tills = s.tills.slice(); tills[a] = tills[a] === -1 ? l.lead : -1; return { ...s, tills };
      }
      const late = Math.max(0, s.wait + (l.come[s.t] ?? 0) - s.tills.filter((x) => x === 0).length);
      return { t: s.t + 1, wait: late, waits: s.waits + late, paid: s.paid + s.tills.filter((x) => x >= 0).length, tills: s.tills.map((x) => (x > 0 ? x - 1 : x)) };
    },
    status(l, s) {
      if (l.facet === 0) {
        const over = s.at.every((t) => t !== null), n = s.load.filter(Boolean).length, p = standing(l, s.load), say = p >= OUT ? 'no end of people' : `${p} standing`;
        return { over, won: over, tips: over ? kneeCoins(l, s.load) : kneePlan(l, s, 3) ? 3 : kneePlan(l, s, 2) ? 2 : 1, text: `${many(n, 'till')} (best ${l.par}), ${say} (limit ${l.limit})` };
      }
      if (l.facet === 1) {
        const over = longest(l, s.ropes) <= l.limit, need = ropePlan(l, s.ropes).length;
        return { over, won: over, tips: Math.max(1, 3 - (need - l.par)), text: `${many(s.ropes.length, 'rope')}, best is ${l.par}` };
      }
      if (l.facet === 2) {
        const over = s.mat.every((m) => m !== null), { cost } = matPlan(l, s), now = outside(l, s);
        return { over, won: over, tips: cost === 0 ? 3 : cost <= 4 ? 2 : 1, text: now ? `${many(now, 'person', 'people')} left outside, best is 0` : 'Nobody left outside' };
      }
      if (l.facet === 3) {
        const over = s.i >= l.come.length, slack = Math.floor(l.par * 1.15 + 1), { total } = leastWait(l, s, slack + 1);
        return { over, won: over, tips: total <= l.par ? 3 : total <= slack ? 2 : 1, text: over ? `${s.waited} min of waiting, best is ${l.par}` : `${s.waited} min of waiting so far` };
      }
      const over = s.t >= l.come.length && !s.wait, total = spent(s) + ahead5(l, s).cost;
      return { over, won: over, tips: total <= l.par ? 3 : total <= l.par + Math.max(2, Math.floor(l.par * 0.2)) ? 2 : 1, text: over ? `Cost ${spent(s)}, best is ${l.par}` : `Cost ${spent(s)} so far, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      if (this.status(l, s).tips < 3) return null;
      if (l.facet === 0) return kneePlan(l, s, 3) ?? [];
      if (l.facet === 1) return ropePlan(l, s.ropes).filter((g) => !s.ropes.includes(g));
      if (l.facet === 2) return matPlan(l, s).moves;
      if (l.facet === 3) return leastWait(l, s, l.par + 1).moves;
      const moves = []; let now = s;
      while (!(now.t >= l.come.length && !now.wait)) {
        const plan = ahead5(l, now), taps = [], open = now.tills.map((x, i) => i).filter((i) => i && now.tills[i] === 0), shut = now.tills.map((x, i) => i).filter((i) => now.tills[i] === -1);
        const isOpen = open.length + 1; taps.push(...open.slice(open.length - (isOpen - plan.o)));
        soonOf(l, now).forEach((n, k) => taps.push(...now.tills.map((x, i) => i).filter((i) => now.tills[i] === k + 1).slice(0, n - plan.keep[k])));
        taps.push(...shut.slice(0, plan.more), 'go');
        for (const a of taps) { moves.push(a); now = this.act(l, now, a); }
      }
      return moves;
    },
    // The obvious ways: fill each till to the top, rope the longest line, most room for the busiest door, take turns, open a till once a line has formed.
    naive(l) {
      const moves = []; let s = this.init(l);
      const play = (a) => { moves.push(a); s = this.act(l, s, a); };
      if (l.facet === 0) l.groups.forEach((n, g) => { const t = s.load.findIndex((x, k) => x + n <= l.caps[k]); play({ g, t: t < 0 ? s.load.indexOf(Math.min(...s.load)) : t }); });
      if (l.facet === 1) while (longest(l, s.ropes) > l.limit) {
        const now = lanes(l, s.ropes), ends = l.lines.map((_, t) => Math.max(0, ...now.filter((o) => o.t === t).map((o) => o.start + o.mins)));
        const free = [...Array(l.lines.length - 1).keys()].filter((g) => !s.ropes.includes(g)); play(free.sort((a, b) => ends[b] + ends[b + 1] - ends[a] - ends[a + 1] || a - b)[0]);
      }
      if (l.facet === 2) {
        const rooms = l.mats.map((_, m) => m).sort((a, b) => l.mats[b] - l.mats[a]), rank = l.flow ? l.stay : l.rate;
        l.need.map((_, r) => r).sort((a, b) => rank[b] - rank[a] || a - b).forEach((r, k) => play({ m: rooms[k], r }));
      }
      if (l.facet === 3) l.come.forEach((_, i) => play(i % l.slow.length));
      if (l.facet === 4) while (!(s.t >= l.come.length && !s.wait)) {
        const shut = s.tills.indexOf(-1), spare = s.tills.lastIndexOf(0);
        if (s.wait && shut > 0 && !s.tills.some((x) => x > 0)) play(shut); else if (!s.wait && spare > 0) play(spare);
        play('go');
      }
      return moves;
    },

    view(K, stage, l, act) {
      const room = K.g(); stage.append(room);
      const till = (x, y, w, mode, who) => {
        const g = K.g(x, y), h = w / 2, [c, d] = mode === 'shut' ? ['paper-d', 'line'] : ['peach', 'peach-d'];
        if (mode === 'open') g.append(K.person(who, w < 60 ? 0 : -6, -14, 42)); if (mode === 'soon') g.append(K.person(who, -h + 12, -10, 34));
        const slim = w < 60; g.append(K.rect(-h, 6, w, 26, c, 7), K.rect(h - 13, 6, 13, 26, d, 6), K.rect(-h + 6, 2, w - (slim ? 12 : 38), 9, mode === 'shut' ? 'line' : 'on', 4));
        if (!slim) g.append(K.rect(h - 29, -13, 21, 20, mode === 'shut' ? 'paper-d' : 'lilac', 4), K.rect(h - 26, -10, 15, 8, mode === 'shut' ? 'line' : 'sky', 2));
        return g;
      };
      return [kneeView, ropeView, roomView, basketView, rushView][l.facet]();

      function kneeView() {
        const n = l.caps.length, cw = 340 / n, tx = (t) => 10 + cw * (t + 0.5), hs = Math.min(29, (cw - 10) / 3);
        const rows = l.groups.length > 4 ? 2 : 1, across = (r) => (rows === 1 ? l.groups.length : r ? l.groups.length - 4 : 4), gh = rows === 1 ? 104 : 58;
        const home = (g) => { const r = Math.floor(g / 4); return [180 + ((g % 4) - (across(r) - 1) / 2) * 85, rows === 1 ? 386 : 352 + r * 67]; };
        let sel = null, cards = [];
        const paint = (s) => {
          K.clear(room); const free = l.groups.map((_, g) => g).filter((g) => s.at[g] === null); if (!free.includes(sel)) sel = free[0] ?? null;
          l.caps.forEach((cap, t) => {
            const load = s.load[t], p = crowd(load, cap), x = tx(t), col = K.g(x, 0), w = cw - 8, seg = (w - 12) / cap;
            col.append(K.rect(-w / 2, 8, w, 286, 'well', 14, load ? {} : { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 6' }), till(0, 48, w - 8, load ? 'open' : 'shut', t * 3 + 1));
            for (let i = 0; i < cap; i++) col.append(K.rect(-w / 2 + 6 + i * seg, 106, seg - 1, 10, i < load ? (load >= cap * 0.9 ? 'rose-d' : 'lilac-d') : 'line', 2));
            col.append(K.text(0, 94, load ? `${load} of ${cap}` : `takes ${cap}`, { size: 15, fill: load ? 'ink' : 'soft' }));
            if (load) col.append(K.text(0, 130, p >= OUT ? 'never ends' : `${p} standing`, { size: 14, weight: 500, fill: 'ink', w: w - 4, lines: 1 }));
            for (let i = 0; i < Math.min(p, 15); i++) col.append(K.person(i * 5 + t, ((i % 3) - 1) * hs, 156 + Math.floor(i / 3) * (hs + 1), hs));
            room.append(K.tap(col, () => { if (sel !== null) act({ g: sel, t }); }, `Till ${t + 1}, ${load} of ${cap} an hour`));
          });
          room.append(free.length ? K.text(180, 307, 'shoppers who come each hour', { size: 14, weight: 500, fill: 'soft' }) : K.text(180, 378, 'Everyone has a till', { size: 17, fill: 'soft' }));
          cards = l.groups.map((size, g) => {
            if (s.at[g] !== null) return null;
            const [x, y] = home(g), c = K.tile({ x, y, w: 78, h: gh, fill: 'sky', mark: g === sel ? 'pick' : undefined }), tall = rows === 1, dot = tall ? 23 : 17;
            for (let i = 0; i < size; i++) c.firstChild.append(K.person(g * 7 + i * 2, tall ? ((i % 3) - 1) * dot : -26 + (i % 3) * dot, (tall ? -26 : -9) + Math.floor(i / 3) * (dot + 2), dot));
            c.firstChild.append(K.text(tall ? 0 : 27, tall ? 34 : 0, size, { size: 22, weight: 700, fill: 'on' }));
            room.append(K.drag(c, { zones: () => l.caps.map((_, t) => ({ id: t, x: tx(t), y: 156, w: cw - 8, h: 296 })), onDrop: (t) => act({ g, t }), onTap: () => { sel = g; K.sfx('tap'); paint(s); }, label: `Group of ${size}` }));
            return c;
          });
        };
        return {
          async draw(s, prev, a) {
            if (prev && cards[a.g]) { K.sfx('place'); await cards[a.g].move(tx(a.t), 60, 260); }
            paint(s);
            if (prev && crowd(s.load[a.t], l.caps[a.t]) > 4) { K.sfx('no'); await room.children[a.t].shake?.(260); }
          },
          where: (s, a) => [{ tap: home(a.g) }, { tap: [tx(a.t), 170] }],
        };
      }

      function ropeView() {
        const n = l.lines.length, cw = 340 / n, tx = (t) => 10 + cw * (t + 0.5), top = 88, deep = Math.max(...l.lines.map(sum)), unit = 296 / deep, w = cw - 8;
        const back = K.g(), blocks = K.g(), front = K.g(); room.append(back, blocks, front);
        const bits = {};
        l.lines.forEach((line, i) => line.forEach((mins, p) => { const g = K.g(tx(i), top); bits[`${i},${p}`] = g; blocks.append(g); }));
        const gapAt = (g) => [10 + cw * (g + 1), 425];
        const rope = (g, on) => { const c = on ? 'butter-d' : 'soft'; return [K.path('M-13-8Q0 12 13-8', 'none', { stroke: c, 'stroke-width': 4, ...(on ? {} : { 'stroke-dasharray': '4 5' }) }), K.rect(-17, -13, 6, 26, on ? 'lilac-d' : 'soft', 3), K.rect(11, -13, 6, 26, on ? 'lilac-d' : 'soft', 3)]; };
        const paint = (s, slide) => {
          K.clear(back); K.clear(front); const over = longest(l, s.ropes) <= l.limit, now = lanes(l, s.ropes);
          for (let a = 0, b; a < n; a = b + 1) { b = a; while (s.ropes.includes(b)) b++; back.append(K.rect(tx(a) - w / 2 - 1, 8, cw * (b - a) + w + 2, 388, b > a ? 'butter' : 'well', 12, b > a ? { opacity: 0.45 } : {})); }
          l.lines.forEach((_, t) => back.append(till(tx(t), 46, w - 4, 'open', t * 3 + 1)));
          const line = top + l.limit * unit; front.append(K.line(10, line, 350, line, 'bad', 3, { 'stroke-dasharray': '8 7' }));
          // The label sits on a line that is already empty at that height, so it never hides a face.
          const clear = l.lines.map((_, t) => t).filter((t) => !now.some((o) => o.t === t && top + o.start * unit < line + 14 && top + (o.start + o.mins) * unit > line - 14)), lx = clear.length ? tx(clear[clear.length - 1]) : 10 + cw * Math.ceil(n / 2), lw = Math.min(64, cw - 2);
          front.append(K.rect(lx - lw / 2, line - 12, lw, 24, 'paper', 12, { stroke: 'bad', 'stroke-width': 2 }), K.text(lx, line, `${l.limit} min`, { size: 15, fill: 'on' }));
          for (let g = 0; g < n - 1; g++) {
            const [x, y] = gapAt(g), on = s.ropes.includes(g), size = Math.min(50, cw - 8), b = K.g(x, y, K.rect(-size / 2, -22, size, 44, on ? 'butter' : 'paper', 12, on ? {} : { stroke: 'line', 'stroke-width': 2 }), ...rope(g, on));
            front.append(on || over ? b : K.tap(b, () => act(g), `Join till ${g + 1} and till ${g + 2}`));
          }
          return Promise.all(now.map((o) => {
            const g = bits[`${o.i},${o.p}`], h = o.mins * unit - 3, late = o.start > l.limit, face = Math.min(34, w - 6, h - 2); K.clear(g);
            g.append(K.rect(-w / 2 + 2, 0, w - 4, h, late ? 'rose' : 'sky', 9, late ? { stroke: 'bad', 'stroke-width': 2.5 } : {}), K.person(o.i * 7 + o.p * 3, 0, h / 2, face));
            return slide ? g.move(tx(o.t), top + o.start * unit, 420) : g.at(tx(o.t), top + o.start * unit);
          }));
        };
        return {
          async draw(s, prev) { if (prev) K.sfx('whoosh'); await paint(s, !!prev); if (prev && longest(l, s.ropes) <= l.limit) { K.sfx('good'); await K.wait(300); } },
          where: (s, g) => [{ tap: gapAt(g) }],
        };
      }

      function roomView() {
        const n = l.need.length, rh = 300 / n, ry = (r) => 32 + rh * (r + 0.5), tw = Math.min(100, 340 / n), mx = (m) => 180 + (m - (n - 1) / 2) * tw, cell = Math.min(17.5, (rh - 8) / 3);
        let sel = null, trays = [];
        const paint = (s, half) => { // half: { r, n } shows one corner still filling up
          K.clear(room); const free = l.mats.map((_, m) => m).filter((m) => !s.mat.includes(m)); if (!free.includes(sel)) sel = free[0] ?? null;
          room.append(K.text(65, 17, 'each minute', { size: 14, fill: 'soft' }), K.text(162, 17, 'they stay', { size: 14, fill: 'soft' }), K.text(276, 17, 'standing room', { size: 14, fill: 'soft' }));
          l.need.forEach((need, r) => {
            const y = ry(r), g = K.g(0, y), m = s.mat[r], hs = Math.min(29, (rh - 10) / 2);
            g.append(K.rect(10, -rh / 2 + 3, 340, rh - 6, 'well', 14));
            const faces = (count, x, yy, size, k) => { for (let i = 0; i < count; i++) g.append(K.person(r * 11 + i * 3 + k, x + i * size, yy, size)); };
            if (!l.flow || r === 0) { const top = Math.min(3, l.rate[r]), two = l.rate[r] > 3; faces(top, 62 - ((top - 1) * hs) / 2, two ? -hs / 2 : 0, hs, 0); if (two) faces(l.rate[r] - 3, 62 - ((l.rate[r] - 4) * hs) / 2, hs / 2, hs, 9); g.append(K.path('M110-6l6 6-6 6', 'none', { stroke: 'soft', 'stroke-width': 3 })); } else {
              g.append(K.path(`M28 ${-rh / 2 - 6}V10M20 3l8 8 8-8`, 'none', { stroke: 'soft', 'stroke-width': 4 }));
              if (l.away[r]) { faces(l.away[r], 56, -8, 24, 40); g.append(K.art('house', 58 + l.away[r] * 24, -8, 24), K.text(80, 16, 'go home', { size: 13, weight: 500, fill: 'ink' })); } else g.append(K.text(80, 0, 'all walk on', { size: 14, weight: 500, fill: 'ink' }));
            }
            g.append(K.art('clock', 140, 0, 32), K.text(162, 0, `${l.stay[r]} min`, { size: 16, weight: 700, anchor: 'start' }));
            if (m === null) g.append(K.rect(210, -rh / 2 + 9, 132, rh - 18, 'none', 10, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 6' }), K.art(CORNERS[r], 276, 0, Math.min(36, rh - 22)));
            else {
              const here = half?.r === r ? half.n : need, all = Math.max(need, l.mats[m]);
              for (let i = 0; i < all; i++) {
                const x = 276 + ((i % 8) - 3.5) * cell, yy = (Math.floor(i / 8) - (Math.ceil(all / 8) - 1) / 2) * cell, mat = i < l.mats[m];
                if (mat) g.append(K.rect(x - cell / 2 + 1, yy - cell / 2 + 1, cell - 2, cell - 2, 'paper', 3)); else if (i < here) g.append(K.circle(x, yy, cell / 2, 'bad'));
                if (i < here) g.append(K.person(i * 3 + r, x, yy, cell - 2));
              }
            }
            room.append(m === null ? K.tap(g, () => { if (sel !== null) act({ m: sel, r }); }, `Corner ${r + 1}, stay ${l.stay[r]} minutes`) : g);
          });
          if (!free.length) room.append(K.text(180, 393, 'All the room is given out', { size: 17, fill: 'soft' }));
          trays = l.mats.map((size, m) => {
            if (s.mat.includes(m)) return null;
            const c = K.tile({ x: mx(m), y: 393, w: tw - 8, h: 100, fill: 'sage', mark: m === sel ? 'pick' : undefined }), d = 11, rows = Math.ceil(size / 4);
            for (let i = 0; i < size; i++) c.firstChild.append(K.rect(((i % 4) - 2) * d + 1, -10 + (Math.floor(i / 4) - rows / 2) * d + 1, d - 2, d - 2, 'paper', 2));
            c.firstChild.append(K.text(0, 36, size, { size: 19, weight: 700, fill: 'on' }));
            room.append(K.drag(c, { zones: () => l.need.map((_, r) => ({ id: r, x: 180, y: ry(r), w: 340, h: rh - 6 })).filter((z) => s.mat[z.id] === null), onDrop: (r) => act({ m, r }), onTap: () => { sel = m; K.sfx('tap'); paint(s); }, label: `Room for ${size}` }));
            return c;
          });
        };
        return {
          async draw(s, prev, a) {
            if (prev) {
              K.sfx('place'); if (trays[a.m]) await trays[a.m].move(276, ry(a.r), 220);
              for (let k = 1; k < l.stay[a.r]; k++) { paint(s, { r: a.r, n: l.rate[a.r] * k }); await K.wait(400 / l.stay[a.r]); }
              K.sfx(l.need[a.r] > l.mats[a.m] ? 'no' : 'good');
            }
            paint(s);
          },
          where: (s, a) => [{ tap: [mx(a.m), 393] }, { tap: [276, ry(a.r)] }],
        };
      }

      function basketView() {
        const n = l.slow.length, cw = 340 / n, tx = (t) => 10 + cw * (t + 0.5), w = cw - 8, slow = l.slow.includes(2), top = slow ? 122 : 104, COL = ['peach', 'sage', 'sky', 'butter'];
        const items = (g, count, x, y, d, c) => { for (let i = 0; i < count; i++) g.append(K.rect(x + (i % 5) * d, y + (Math.floor(i / 5) - (count > 5 ? 1 : 0.5)) * d, d - 1.5, d - 1.5, `${c}-d`, 2)); };
        let next = null;
        const tint = (who) => COL[who % 4];
        const paint = (s) => {
          K.clear(room);
          l.slow.forEach((pace, t) => {
            const g = K.g(tx(t), 0), line = s.lines[t], h = Math.min(46, (334 - top) / Math.max(1, line.length + 1)), d = Math.min(12, (w - h - 8) / 5);
            g.append(K.rect(-w / 2, 8, w, 330, 'well', 14), till(0, 48, w - 8, 'open', t * 3 + 1));
            if (slow) g.append(K.text(0, 98, pace === 2 ? '2 min an item' : '1 min an item', { size: 15, weight: pace === 2 ? 700 : 500, fill: 'ink', w: w - 4, lines: 1 }));
            line.forEach(([who, count], p) => { const y = top + h * (p + 0.5); g.append(K.rect(-w / 2 + 3, y - h / 2 + 1.5, w - 6, h - 3, tint(who), 9), K.person(who, -w / 2 + h / 2 + 3, y, h - 6)); items(g, count, -w / 2 + h + 4, y, d, 'lilac'); });
            if (s.i < l.come.length) g.append(K.rect(-w / 2 + 3, top + h * line.length + 1.5, w - 6, h - 3, 'none', 9, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 5' }));
            room.append(K.tap(g, () => act(t), `Till ${t + 1}, ${ahead(l, s, t)} minutes ahead`));
          });
          next = null;
          for (let k = Math.min(2, l.come.length - s.i - 1); k >= 0; k--) {
            const g = K.g([82, 214, 304][k], 398), c = tint(20 + s.i + k), big = k === 0, gw = big ? 144 : 82, face = big ? 58 : 34;
            g.append(K.rect(-gw / 2, big ? -44 : -34, gw, big ? 92 : 68, `${c}-d`, 14), K.rect(-gw / 2, big ? -48 : -37, gw, big ? 92 : 68, c, 14), K.person(20 + s.i + k, big ? -38 : 0, big ? -2 : -17, face)); if (!big) g.style.opacity = 0.65;
            items(g, l.come[s.i + k], big ? -4 : -27.5, big ? -2 : 14, big ? 14 : 11, 'lilac'); room.append(g); if (big) next = g;
          }
          if (s.i >= l.come.length) room.append(K.text(180, 398, 'Everyone is in a line', { size: 17, fill: 'soft' }));
        };
        return {
          async draw(s, prev, t) {
            if (prev && next) { K.sfx('place'); next.style.opacity = 0.9; await next.move(tx(t), Math.min(300, top + 40 * prev.lines[t].length + 20), 260); }
            paint(s); if (prev) await K.wait(120);
          },
          where: (s, t) => [{ tap: [tx(t), 230] }],
        };
      }

      function rushView() {
        const n = l.count, cw = 340 / n, tx = (t) => 10 + cw * (t + 0.5), w = Math.min(118, cw - 8), span = l.come.length, sw = 340 / span, hs = Math.min(42, sw - 1, 134 / Math.max(...l.come));
        const paint = (s) => {
          K.clear(room); const over = s.t >= span && !s.wait;
          s.tills.forEach((x, t) => {
            const mode = x === 0 ? 'open' : x < 0 ? 'shut' : 'soon', g = K.g(tx(t), 0);
            g.append(K.rect(-w / 2, 8, w, 112, mode === 'open' ? 'sage' : mode === 'soon' ? 'butter' : 'well', 14, mode === 'shut' ? { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 6' } : {}), till(0, 46, w - 10, mode, t * 3 + 1));
            g.append(K.text(0, 100, mode === 'open' ? (t ? 'open' : 'always open') : mode === 'soon' ? `ready in ${x}` : 'closed', { size: 15, fill: mode === 'shut' ? 'soft' : 'on', w: w - 4, lines: 1 }));
            room.append(t && !over ? K.tap(g, () => act(t), `Till ${t + 1}, ${mode === 'shut' ? 'closed' : 'open or opening'}`) : g);
          });
          const coin = (x, v) => [K.art('coin', x, 139, 27), K.text(x, 139, v, { size: 15, weight: 700, fill: 'on' })];
          room.append(...coin(34, 1), K.text(54, 139, 'a till, each minute', { size: 14, weight: 500, fill: 'ink', anchor: 'start' }), ...coin(204, GRUMBLE), K.text(224, 139, 'each one left over', { size: 14, weight: 500, fill: 'ink', anchor: 'start' }));
          room.append(K.rect(10, 160, 340, 56, s.wait ? 'rose' : 'well', 14));
          if (!s.wait) room.append(K.text(180, 188, 'nobody left over', { size: 15, weight: 500, fill: 'soft' }));
          const step = Math.min(38, 320 / Math.max(1, s.wait)); for (let i = 0; i < s.wait; i++) room.append(K.person(s.t * 3 + i * 5, 180 + (i - (s.wait - 1) / 2) * step, 189, 38));
          room.append(K.rect(10, 226, 340, 166, 'well', 14));
          for (let k = 0; k < span - s.t; k++) {
            const x = 10 + sw * (k + 0.5); if (k === 0) room.append(K.rect(x - sw / 2 + 1, 230, sw - 2, 158, 'butter', 10));
            for (let i = 0; i < l.come[s.t + k]; i++) room.append(K.person((s.t + k) * 7 + i * 3, x, 369 - hs / 2 - i * hs, hs));
            room.append(K.text(x, 379, k ? (sw > 46 ? `+${k} min` : `+${k}`) : 'now', { size: 14, fill: k ? 'ink' : 'on' }));
          }
          if (s.t >= span) room.append(K.text(180, 308, 'The street is empty', { size: 16, fill: 'soft' }));
          if (!over) room.append(K.btn({ x: 180, y: 424, w: 160, label: 'Next minute', on: () => act('go') }));
        };
        return {
          async draw(s, prev, a) {
            paint(s); if (!prev) return;
            if (a === 'go') { K.sfx(s.wait ? 'no' : 'whoosh'); await K.wait(180); } else { K.sfx('tap'); await room.children[a].pop(200); }
          },
          where: (s, a) => [{ tap: a === 'go' ? [180, 424] : [tx(a), 64] }],
        };
      }
    },
  };
  ODD.job(job);
}
})();
(() => {
// Spare Keys: copies of a key or a notice, kept in houses around town. Streets burn, bridges fall, old bosses come back.
{
  const { ODD } = globalThis;
  const FAMILY = ['sky', 'lilac', 'peach', 'sage'];
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
  const half = (n) => Math.floor(n / 2) + 1;
  const NARROW = { cols: 2, x: 84, w: 192 }; // a small town stands in two columns
  const NEAR = new WeakMap(); // each house's neighbours, nearest first
  const nextTo = (l) => {
    if (!NEAR.has(l.links)) { const near = l.spots.map(() => []); l.links.forEach(({ a, b, len }) => { near[a].push([b, len]); near[b].push([a, len]); }); NEAR.set(l.links, near.map((x) => x.sort((p, q) => p[1] - q[1] || p[0] - q[0]).map((p) => p[0]))); }
    return NEAR.get(l.links);
  };

  // ---- 1. Keys and fires. Two copies of one key must never share a street (or a lane).
  const share = (l, a, b) => l.houses[a].r === l.houses[b].r || (l.lanes && l.houses[a].c === l.houses[b].c);
  const waiting = (l, s) => l.keys.slice(sum(s.put.map((f) => (f === null ? 0 : 1))) - sum(l.pre.map((f) => (f === null ? 0 : 1))));
  // Ways to finish every family except the ones in `skip`: { family: [houses] }, or null.
  const finish = (l, s, skip) => {
    const left = waiting(l, s), open = s.put.map((_, h) => h).filter((h) => s.put[h] === null), ways = [];
    for (let f = 0; f < l.who.length; f++) {
      if (skip.includes(f)) continue;
      const has = s.put.map((_, h) => h).filter((h) => s.put[h] === f), more = left.filter((x) => x === f).length, list = [];
      if (has.some((a, i) => has.some((b, j) => j > i && share(l, a, b)))) return null;
      const go = (from, got) => { if (got.length === more) { list.push(got); return; } for (let k = from; k < open.length; k++) if (![...has, ...got].some((h) => share(l, h, open[k]))) go(k + 1, [...got, open[k]]); };
      go(0, []); if (!list.length) return null;
      ways.push({ f, list });
    }
    ways.sort((a, b) => a.list.length - b.list.length);
    const pick = {}, used = new Set();
    const fit = (i) => {
      if (i === ways.length) return true;
      for (const set of ways[i].list) { if (set.some((h) => used.has(h))) continue; set.forEach((h) => used.add(h)); pick[ways[i].f] = set; if (fit(i + 1)) return true; set.forEach((h) => used.delete(h)); }
      return false;
    };
    return fit(0) ? pick : null;
  };
  const fires = (l) => { // every set of streets and lanes that may burn together
    const lines = [...Array.from({ length: l.rows }, (_, i) => ({ r: i })), ...(l.lanes ? Array.from({ length: l.cols }, (_, i) => ({ c: i })) : [])];
    return l.burn === 1 ? lines.map((x) => [x]) : lines.flatMap((x, i) => lines.slice(i + 1).map((y) => [x, y]));
  };
  const burnt = (l, fire, h) => fire.some((x) => l.houses[h].r === x.r || l.houses[h].c === x.c);
  const lockedOut = (l, s, fire) => l.who.map((_, f) => f).filter((f) => s.put.every((x, h) => x !== f || burnt(l, fire, h)));
  const worstFire = (l, s) => fires(l).map((fire) => ({ fire, out: lockedOut(l, s, fire), hit: s.put.filter((x, h) => x !== null && burnt(l, fire, h)).length })).sort((a, b) => b.out.length - a.out.length || b.hit - a.hit)[0];
  const atRisk = (l, s) => new Set(fires(l).flatMap((fire) => lockedOut(l, s, fire))).size;

  // ---- 2. Notices. Each board has n doors, changes pinned from the left, questions asked from the right.
  const visits = (l, s) => sum(l.boards.map((b, i) => b.changes * s.w[i] + b.asks * s.r[i]));
  const trouble = (l, s) => l.boards.map((b, i) => (s.w[i] > b.n - l.shut || s.r[i] > b.n - l.shut ? 'shut' : s.w[i] + s.r[i] <= b.n ? 'old' : null));
  const cheapest = (l, b) => { let best = null; for (let w = 1 + l.shut; w <= b.n - l.shut; w++) { const r = b.n + 1 - w, cost = b.changes * w + b.asks * r; if (!best || cost < best.cost) best = { w, r, cost }; } return best; };

  // ---- 3. Islands. The size of the biggest part once some gaps have planks.
  const parts = (l, fixed) => { const g = l.spots.map((_, i) => i), f = (i) => (g[i] === i ? i : (g[i] = f(g[i]))); l.roads.forEach((x) => { g[f(x.a)] = f(x.b); }); fixed.forEach((k) => { g[f(l.gaps[k].a)] = f(l.gaps[k].b); }); return l.spots.map((_, i) => f(i)); };
  const biggest = (l, fixed) => { const p = parts(l, fixed), size = (i) => p.filter((x) => x === p[i]).length; let at = 0; p.forEach((_, i) => { if (size(i) > size(at)) at = i; }); return { size: size(at), houses: p.map((_, i) => i).filter((i) => p[i] === p[at]) }; };
  const planks = (l, fixed) => sum(fixed.map((k) => l.gaps[k].cost));
  const planPlanks = (l, fixed, want = half(l.spots.length)) => {
    const now = parts(l, []), must = sum(fixed.map((k) => 1 << k)), n = now.length; let low = Infinity, pick = 0;
    for (let m = 0; m < 1 << l.gaps.length; m++) {
      if ((m & must) !== must) continue;
      let cost = 0; for (let k = 0; k < l.gaps.length; k++) if (m & (1 << k)) cost += l.gaps[k].cost;
      if (cost >= low) continue;
      const g = now.slice(), size = Array(n).fill(0);
      for (let k = 0; k < l.gaps.length; k++) if (m & (1 << k)) { const x = g[l.gaps[k].a], y = g[l.gaps[k].b]; if (x !== y) for (let i = 0; i < n; i++) if (g[i] === x) g[i] = y; }
      if (g.some((x) => ++size[x] >= want)) { low = cost; pick = m; }
    }
    return { cost: low, set: l.gaps.map((_, k) => k).filter((k) => pick & (1 << k)) };
  };

  // ---- 4. The old boss walks his round. A door with the higher number sends him home.
  const plus = (list, i) => { const out = list.slice(); out[i] = true; return out; };
  const fewestFooled = (l, s) => { // how many more he can fool if you play it best, and your steps
    const near = nextTo(l), memo = new Map();
    const go = (at, k, mine) => {
      const key = `${at}|${k}|${mine.map(Number).join('')}`; if (memo.has(key)) return memo.get(key);
      let best = { n: Infinity };
      for (const v of near[at]) {
        const now = plus(mine, v), next = l.route[k + 1];
        const r = v === l.route[k] || now[next] ? { n: 0, steps: [v] } : k + 2 >= l.route.length ? { n: 1, steps: [v] } : null;
        const got = r ?? (() => { const t = go(v, k + 1, now); return { n: t.n + 1, steps: [v, ...t.steps] }; })();
        if (got.n < best.n || (got.n === best.n && got.steps.length < best.steps.length)) best = got;
      }
      memo.set(key, best); return best;
    };
    return s.gone ? { n: 0, steps: [] } : go(s.at, s.k, s.mine);
  };
  const stepToNew = (l, s) => { // first step of the shortest walk to a door without your number
    const near = nextTo(l), from = { [s.at]: null }, line = [s.at];
    for (const v of line) { if (!s.mine[v]) { let x = v; while (from[x] !== s.at) x = from[x]; return x; } for (const w of near[v]) if (!(w in from)) { from[w] = v; line.push(w); } }
    return null;
  };

  // ---- 5. News. Rounds needed to fill what hangs below a house, told from `up`.
  const depth = (near, v, up) => near[v].filter((w) => w !== up).map((w) => depth(near, w, v)).sort((a, b) => b - a).reduce((most, d, i) => Math.max(most, d + i + 1), 0);
  const roundsLeft = (l, s) => { // from this moment, counting the round that is under way
    if (l.open) { // only houses with a bell pass news on, so telling those first is quickest
      let bells = 0, more = 0, quiet = 0, r = 0; l.bell.forEach((b, v) => { if (s.knows[v]) bells += b ? 1 : 0; else if (b) more++; else quiet++; });
      for (let free = bells - s.busy.filter((v) => l.bell[v]).length; more + quiet > 0; free = bells) { const x = Math.min(free, more); more -= x; bells += x; quiet -= Math.min(quiet, free - x); r++; }
      return Math.max(r, s.busy.length ? 1 : 0);
    }
    const near = nextTo(l); if (!s.knows.includes(true)) return Math.min(...l.spots.map((_, v) => depth(near, v, -1)));
    let most = s.busy.length ? 1 : 0;
    s.knows.forEach((yes, v) => { if (yes) near[v].filter((w) => !s.knows[w]).map((w) => depth(near, w, v)).sort((a, b) => b - a).forEach((d, i) => { most = Math.max(most, d + i + 1 + (s.busy.includes(v) ? 1 : 0)); }); });
    return most;
  };
  const teller = (l, s, t) => s.knows.findIndex((yes, v) => yes && !s.busy.includes(v) && (l.open ? l.bell[v] : nextTo(l)[v].includes(t)));

  const job = {
    id: 'copies',
    facets: [
      { nudge: (l) => (l.lanes ? 'Look along the street and down the lane from each copy.' : 'What is left for a family if this street burns?'), aha: 'Two copies on one street burn together. When the fire comes, that is one copy.',
        term: 'Failure domains', idea: 'Things that share a rack, a power feed or a region can fail together. Copies only add safety when no single failure reaches them all. To survive f failures, spread f + 1 copies over f + 1 separate domains.',
        formula: 'f + 1 copies in f + 1 domains survive any f domain failures', use: 'Replicas across availability zones, Kubernetes topology spread constraints, and backups kept in another region and another account.',
        breaks: 'One rack or zone goes down and every copy goes with it. List where each replica really runs, including the switch, power and account they share.' },
      { nudge: (l) => (l.shut ? 'Which doors can you count on when some stay shut?' : 'Follow one asker. Does she reach any door with the new notice?'),
        aha: (l, s) => `${s.w[0]} pinned and ${s.r[0]} asked, out of ${l.boards[0].n} doors. Some door is always in both.`,
        term: 'Read and write quorums', idea: 'If each write reaches W of N copies and each read asks R, then R + W > N forces at least one copy into both. Version numbers show which answer is newest.',
        formula: 'R + W > N', use: 'Cassandra and other Dynamo-style stores let you choose R and W per request. Mostly reads: small R, large W, as long as W copies are up.',
        breaks: 'A read just after a successful write returns the old value. Check that R + W is above N for both calls, and that every read and write really waits for that many answers.' },
      { nudge: 'You do not need everybody. How many is more than half?', aha: (l) => `${half(l.spots.length)} of ${l.spots.length} is more than half. No other side can match that, so the rest wait.`,
        term: 'Network partition and majority', idea: 'When a network splits, two sides must never both decide. Only a side with more than half of all members may go on, because there can be at most one. The others wait.',
        formula: 'majority = ⌊N ÷ 2⌋ + 1', use: 'etcd, ZooKeeper, Consul and MongoDB replica sets accept writes only on the side that holds a majority.',
        breaks: 'After a split, either two leaders accepted different writes or nothing accepts any. Check the member count: four members survive one failure, the same as three.' },
      { nudge: 'What does he do at a door that shows a higher number?', aha: (l) => `${l.mark[1]} beats ${l.mark[0]}. One door with the higher number is enough to send him home.`,
        term: 'Leader election and terms', idea: 'Each election gets a higher number, its term. Everyone remembers the highest they have seen and refuses anything lower, so a returning old leader finds out it was replaced. Winning takes a majority of votes.',
        formula: 'accept only if term ≥ highest term seen', use: 'Raft, used by etcd and Consul, puts the term in every message. Kafka uses a leader epoch for the same purpose.',
        breaks: 'Two machines both act as leader after a long pause or a cut cable, and old writes reappear. Check that storage refuses requests with an older term, known as a fencing token.' },
      { nudge: (l) => (l.open ? 'Which houses could help you tell the rest?' : 'Which way still has the longest road ahead of it?'), aha: 'At best, the number who know doubles every round: 1, 2, 4, 8.',
        term: 'Gossip and broadcast rounds', idea: 'If everyone who knows tells one more each round, the number who know can double. A thousand people take ten rounds at best, a million take twenty. On fixed links, feed the longest branch first.',
        formula: 'rounds ≥ ⌈log₂ n⌉', use: 'Cassandra, Consul and Redis Cluster spread membership by gossip. Picking peers at random takes a few more rounds but copes with lost messages.',
        breaks: 'Some members show old membership long after a change. Check how often they gossip, how many peers each one contacts, and whether a blocked port cuts a group off.' },
    ],
    goal: (l) => [
      () => (l.burn === 2 ? 'Any two streets or lanes may burn. Leave every family a key.' : l.lanes ? 'Any one street or lane may burn. Leave every family a key.' : 'Any one street may burn. Leave every family a key.'),
      () => (l.shut ? `Askers must find the newest notice with any ${many(l.shut, 'door')} shut. Fewest visits.` : 'Every asker must find the newest notice. Use the fewest visits.'),
      () => 'Join more than half of all the houses. Use the fewest planks.',
      () => 'Reach over half the doors. Let the old boss fool as few as possible.',
      () => (l.free ? 'Choose who hears it first, then reach everyone in the fewest rounds.' : l.open ? 'Only bells pass news on, to one house a round. Use the fewest rounds.' : 'Each house tells one other a round. Reach all in the fewest rounds.'),
    ][l.facet](),

    make(rng, f, step) {
      const lucky = (l, share3) => { // plays at random and counts how often that earns three coins
        let hits = 0; const all = l.spots.map((_, i) => i);
        for (let k = 0; k < 40; k++) { let s = this.init(l), t = 0; while (!this.ended(l, s) && t++ < 40) { const ok = f === 3 ? nextTo(l)[s.at] : all.filter((v) => !s.knows[v] && (!s.knows.includes(true) || teller(l, s, v) >= 0)); s = this.act(l, s, ok.length ? rng.pick(ok) : 'next'); } if ((f === 3 ? s.fooled : s.done + (s.busy.length ? 1 : 0)) <= l.par) hits++; }
        return hits / 40 > share3;
      };
      for (;;) {
        const l = { facet: f };
        if (f === 0) {
          const [rows, cols, lanes, burn, copies, fams, pre, open] = [[3, 2, 0, 1, 2, 2, 0, 6], [3, 3, 1, 1, 2, 4, 1, 9], [3, 4, 1, 2, 3, 3, 1, 10], [4, 4, 1, 2, 3, 4, 4, 13]][step];
          Object.assign(l, { rows, cols, lanes: !!lanes, burn, copies, par: 0, who: rng.sample([0, 1, 2, 3, 4, 5], fams).map((x) => x + 6 * rng.int(0, 3)) });
          l.houses = Array.from({ length: rows * cols }, (_, i) => ({ r: Math.floor(i / cols), c: i % cols }));
          const put = l.houses.map(() => null); let ok = true;
          for (let x = 0; x < fams * copies && ok; x++) {
            const fam = x % fams, can = put.map((_, h) => h).filter((h) => put[h] === null && put.every((o, k) => o !== fam || !share(l, h, k)));
            if (can.length) put[rng.pick(can)] = fam; else ok = false;
          }
          if (!ok) continue;
          const empty = rng.shuffle(put.map((_, h) => h).filter((h) => put[h] === null)), parks = empty.slice(0, rows * cols - open);
          const given = pre === fams ? l.who.map((_, i) => rng.pick(put.map((_, h) => h).filter((h) => put[h] === i))) : rng.sample(put.map((_, h) => h).filter((h) => put[h] !== null), pre);
          const stay = put.map((_, h) => h).filter((h) => !parks.includes(h));
          l.parks = parks.map((h) => l.houses[h]); l.pre = stay.map((h) => (given.includes(h) ? put[h] : null)); l.houses = stay.map((h) => l.houses[h]);
          l.keys = l.who.flatMap((_, i) => Array(copies - l.pre.filter((x) => x === i).length).fill(i));
        }
        if (f === 1) {
          l.shut = [0, 0, 1, 2][step];
          l.boards = [() => [{ n: 3, changes: 1, asks: rng.int(3, 4) }], () => [{ n: 5, changes: rng.int(4, 6), asks: rng.int(2, 3) }], () => [{ n: rng.int(5, 6), changes: rng.int(1, 3), asks: rng.int(4, 6) }],
            () => rng.shuffle([{ n: 7, changes: rng.int(1, 2), asks: rng.int(4, 5) }, rng.chance(0.5) ? { n: 5, changes: rng.int(2, 4), asks: rng.int(2, 4) } : { n: 6, changes: rng.int(4, 5), asks: rng.int(1, 3) }])][step]();
          l.par = sum(l.boards.map((b) => cheapest(l, b).cost));
        }
        if (f === 2) {
          const [n, groups, room] = [[5, 5, 1], [7, 6, 2], [9, 8, 2], [10, 8, 2]][step];
          const map = ODD.plan(rng, { n, links: n + 2, y: 44, h: 326, jitter: 0.3, ...(n < 7 ? NARROW : {}) }); l.spots = map.spots; l.roads = []; l.gaps = [];
          let count = n;
          for (const x of rng.shuffle(map.links)) { // some roads still stand, the rest are out
            const g = parts(l, []), size = (i) => g.filter((y) => y === g[i]).length;
            if (g[x.a] === g[x.b] || count === groups || size(x.a) + size(x.b) > room) continue;
            l.roads.push(x); count--;
          }
          const g = parts(l, []); map.links.filter((x) => !l.roads.includes(x)).forEach((x) => (g[x.a] === g[x.b] ? l.roads.push(x) : l.gaps.push({ ...x, cost: rng.int(1, 4) })));
          if (count !== groups || l.gaps.length > 11 || l.gaps.length < groups - 1) continue;
          let good = false;
          for (let t = 0; t < 12 && !good; t++) {
            l.gaps.forEach((x) => { x.cost = rng.int(1, 4); });
            const best = planPlanks(l, []); l.par = best.cost;
            good = best.set.length >= [2, 2, 3, 3][step] && (!step || this.lastOf(l).planks > l.par) && (step < 2 || this.growing(l) > l.par) && (step < 3 || planPlanks(l, [], n / 2).cost < l.par);
          }
          if (!good) continue;
        }
        if (f === 3) {
          const [n, long] = [[6, 5], [7, 6], [8, 6], [9, 7]][step], map = ODD.plan(rng, { n, links: n + 2, y: 52, h: 314, jitter: 0.35, ...(n < 7 ? NARROW : {}) });
          l.spots = map.spots; l.links = map.links; l.mark = [rng.int(2, 5)]; l.mark.push(l.mark[0] + rng.int(1, 4));
          const near = nextTo(l); let good = false;
          for (let t = 0; t < 14 && !good; t++) {
            l.route = [rng.int(0, n - 1)]; while (l.route.length < long) { const can = near[l.route[l.route.length - 1]].filter((v) => !l.route.includes(v)); if (!can.length) break; l.route.push(rng.pick(can)); }
            l.start = rng.int(0, n - 1); if (l.route.length < long || l.start === l.route[0] || near[l.route[0]].includes(l.start)) continue;
            l.par = fewestFooled(l, this.init(l)).n; if (l.par > 2 || (step && !l.par)) continue;
            good = (!step || ODD.runLevel(job, l, this.naive(l)).last.fooled > l.par) && !lucky(l, [0.6, 0.25, 0.15, 0.12][step]);
          }
          if (!good) continue;
        }
        if (f === 4) {
          const n = [8, 8, 10, 12][step]; l.open = step === 0; l.free = step === 3; l.links = [];
          if (l.open) { l.spots = Array.from({ length: n }, (_, i) => ({ x: Math.round(180 + 130 * Math.sin((i * Math.PI) / 4)), y: Math.round(206 - 150 * Math.cos((i * Math.PI) / 4)) })); l.start = rng.int(0, n - 1); l.par = 3;
            const round = Array.from({ length: n - 1 }, (_, i) => (l.start + i + 1) % n), help = rng.sample(round, 3); l.bell = l.spots.map((_, i) => i === l.start || help.includes(i));
            // Going round the circle, from any obvious end, must be too slow.
            if ([round, round.slice().reverse(), round.slice().sort((a, b) => a - b)].some((list) => list.slice(0, 3).every((v) => l.bell[v]))) continue;
            return l;
          }
          const map = ODD.plan(rng, { n, links: n + 4, y: 46, h: 314, jitter: 0.3 }); l.spots = map.spots; let good = false;
          for (let t = 0; t < 40 && !good; t++) {
            const g = l.spots.map((_, i) => i); // one way to every house: keep a road only when it joins two parts
            l.links = rng.shuffle(map.links).filter(({ a, b }) => { const x = g[a], y = g[b]; if (x === y) return false; g.forEach((v, i) => { if (v === x) g[i] = y; }); return true; });
            const near = nextTo(l);
            l.start = l.free ? null : rng.int(0, n - 1); l.par = l.free ? Math.min(...l.spots.map((_, v) => depth(near, v, -1))) : depth(near, l.start, -1);
            if (l.par > [0, 4, 5, 5][step]) continue;
            const { last } = ODD.runLevel(job, l, this.naive(l)); good = last.done + (last.busy.length ? 1 : 0) > l.par && !lucky(l, [0, 0.35, 0.2, 0.12][step]);
          }
          if (!good) continue;
        }
        return l;
      }
    },
    init(l) {
      if (l.facet === 0) return { put: l.pre.slice() };
      if (l.facet === 1) return { w: l.boards.map(() => 1), r: l.boards.map(() => 1), runs: 0, bad: null, done: false };
      if (l.facet === 2) return { fixed: [] };
      if (l.facet === 3) return { at: l.start, mine: plus(l.spots.map(() => false), l.start), his: plus(l.spots.map(() => false), l.route[0]), k: 0, gone: false, fooled: 0 };
      return { knows: l.spots.map((_, i) => i === l.start), busy: [], done: 0 };
    },

    // Actions: a house number, { b, k, v } for one bar of a board, 'go' to open the day, a gap number, or 'next' to end a round.
    act(l, s, a) {
      if (a === null || a === undefined) return s;
      if (l.facet === 0) { const left = waiting(l, s); if (s.put[a] !== null || !left.length) return s; const put = s.put.slice(); put[a] = left[0]; return { put }; }
      if (l.facet === 1) {
        if (s.done) return s;
        if (a === 'go') { const bad = trouble(l, s), fine = bad.every((x) => x === null); return s.bad ? s : { ...s, done: fine, bad: fine ? null : bad, runs: s.runs + (fine ? 0 : 1) }; }
        if (!l.boards[a.b] || !(a.v >= 1 && a.v <= l.boards[a.b].n) || !s[a.k] || s[a.k][a.b] === a.v) return s;
        const list = s[a.k].slice(); list[a.b] = a.v; return { ...s, [a.k]: list, bad: null };
      }
      if (l.facet === 2) return !l.gaps[a] || s.fixed.includes(a) || this.ended(l, s) ? s : { fixed: [...s.fixed, a] };
      if (l.facet === 3) {
        if (this.ended(l, s) || !nextTo(l)[s.at].includes(a)) return s;
        const t = { ...s, at: a, mine: plus(s.mine, a) };
        if (s.gone) return t;
        if (a === l.route[s.k]) return { ...t, gone: true };
        const to = l.route[s.k + 1]; t.k = s.k + 1;
        if (t.mine[to]) return { ...t, gone: true };
        return { ...t, his: plus(s.his, to), fooled: s.fooled + 1, gone: t.k + 1 >= l.route.length };
      }
      if (this.ended(l, s)) return s;
      if (a === 'next') return s.busy.length ? { ...s, busy: [], done: s.done + 1 } : s;
      if (s.knows[a] !== false) return s;
      if (!s.knows.includes(true)) return { ...s, knows: plus(s.knows, a) };
      const from = teller(l, s, a); if (from < 0) return s;
      const t = { ...s, knows: plus(s.knows, a), busy: [...s.busy, from, a] };
      // The round ends by itself when nobody is left who could still tell someone.
      return this.ended(l, t) || t.knows.some((yes, v) => !yes && teller(l, t, v) >= 0) ? t : { ...t, busy: [], done: t.done + 1 };
    },
    ended(l, s) {
      if (l.facet === 2) return biggest(l, s.fixed).size >= half(l.spots.length);
      if (l.facet === 3) return s.gone && s.mine.filter(Boolean).length >= half(l.spots.length);
      return s.knows.every(Boolean);
    },
    status(l, s) {
      if (l.facet === 0) {
        const over = !waiting(l, s).length, n = over ? atRisk(l, s) : 0;
        const tips = over ? (n ? (n === 1 ? 2 : 1) : 3) : finish(l, s, []) ? 3 : l.who.some((_, f) => finish(l, s, [f])) ? 2 : 1;
        return { over, won: over, tips, text: over ? (n ? `${many(n, 'family', 'families')} can be locked out` : 'Nobody can be locked out') : `${many(waiting(l, s).length, 'key')} to hide` };
      }
      if (l.facet === 1) {
        const cost = visits(l, s), base = !s.done || cost <= l.par ? 3 : cost <= l.par * 1.2 ? 2 : 1;
        return { over: s.done, won: s.done, tips: Math.max(1, base - s.runs), text: s.done ? `${cost} visits, best is ${l.par}` : s.bad ? (s.bad.includes('shut') ? 'Knocked on a shut door and got stuck' : 'Someone read an old notice') : `${cost} visits planned` };
      }
      if (l.facet === 2) {
        const over = this.ended(l, s), { cost } = planPlanks(l, s.fixed);
        return { over, won: over, tips: cost <= l.par ? 3 : cost <= l.par + 2 ? 2 : 1, text: `${many(planks(l, s.fixed), 'plank')}, best is ${l.par}` };
      }
      if (l.facet === 3) {
        const over = this.ended(l, s), n = s.fooled + fewestFooled(l, s).n;
        return { over, won: over, tips: n <= l.par ? 3 : n === l.par + 1 ? 2 : 1, text: `${many(s.fooled, 'door')} fooled, best is ${l.par}` };
      }
      const over = this.ended(l, s), n = s.done + roundsLeft(l, s);
      return { over, won: over, tips: n <= l.par ? 3 : n === l.par + 1 ? 2 : 1, text: over ? `${many(n, 'round')}, best is ${l.par}` : `Round ${s.done + 1}, best is ${l.par}` };
    },
    solve(l, s = this.init(l)) {
      const { over, tips } = this.status(l, s); if (tips < 3) return null; if (over) return [];
      if (l.facet === 0) { const plan = finish(l, s, []), used = {}; return waiting(l, s).map((f) => plan[f][(used[f] = (used[f] ?? -1) + 1)]); }
      if (l.facet === 1) return [...l.boards.flatMap((b, i) => { const { w, r } = cheapest(l, b); return [...(s.w[i] === w ? [] : [{ b: i, k: 'w', v: w }]), ...(s.r[i] === r ? [] : [{ b: i, k: 'r', v: r }])]; }), 'go'];
      if (l.facet === 2) return planPlanks(l, s.fixed).set.filter((k) => !s.fixed.includes(k));
      const moves = []; let now = s; const play = (a) => { moves.push(a); now = this.act(l, now, a); };
      if (l.facet === 3) { fewestFooled(l, s).steps.forEach(play); while (!this.ended(l, now)) play(stepToNew(l, now)); return moves; }
      const near = nextTo(l);
      while (!this.ended(l, now)) {
        if (!now.knows.includes(true)) { play(l.spots.map((_, v) => v).sort((a, b) => depth(near, a, -1) - depth(near, b, -1))[0]); continue; }
        const can = now.knows.map((_, v) => v).filter((v) => !now.knows[v] && teller(l, now, v) >= 0);
        play(l.open ? can.find((v) => l.bell[v]) ?? can[0] : can.sort((a, b) => depth(near, b, teller(l, now, b)) - depth(near, a, teller(l, now, a)))[0]);
      }
      return moves;
    },
    // The obvious ways: nearest free house, tell every door, cheapest bridge first, nearest door first, nearest neighbour first.
    naive(l) {
      const moves = []; let s = this.init(l); const play = (a) => { moves.push(a); s = this.act(l, s, a); };
      if (l.facet === 0) while (waiting(l, s).length) play(s.put.indexOf(null));
      if (l.facet === 1) {
        l.boards.forEach((b, i) => { play({ b: i, k: 'w', v: b.n }); }); play('go');
        if (!s.done) { l.boards.forEach((b, i) => { play({ b: i, k: 'w', v: b.n - l.shut }); play({ b: i, k: 'r', v: b.n - l.shut }); }); play('go'); }
      }
      if (l.facet === 2) { for (const k of l.gaps.map((_, i) => i).sort((a, b) => l.gaps[a].cost - l.gaps[b].cost || a - b)) { const p = parts(l, s.fixed); if (!this.ended(l, s) && p[l.gaps[k].a] !== p[l.gaps[k].b]) play(k); } }
      if (l.facet === 3) while (!this.ended(l, s)) play(stepToNew(l, s) ?? nextTo(l)[s.at][0]);
      if (l.facet === 4) while (!this.ended(l, s)) {
        if (l.open) { play(s.knows.indexOf(false)); continue; } // whoever comes first in the circle
        if (!s.knows.includes(true)) { play(0); continue; }
        const near = nextTo(l), v = s.knows.findIndex((yes, x) => yes && !s.busy.includes(x) && near[x].some((w) => !s.knows[w])); play(near[v].find((w) => !s.knows[w]));
      }
      return moves;
    },
    lastOf(l) { return { planks: planks(l, ODD.runLevel(job, l, this.naive(l)).last.fixed) }; },
    growing(l) { // another tempting way: start from the biggest island and keep adding the cheapest bridge
      let fixed = []; while (biggest(l, fixed).size < half(l.spots.length)) { const { houses } = biggest(l, fixed); const can = l.gaps.map((_, k) => k).filter((k) => houses.includes(l.gaps[k].a) !== houses.includes(l.gaps[k].b)).sort((a, b) => l.gaps[a].cost - l.gaps[b].cost || a - b); fixed = [...fixed, can[0]]; }
      return planks(l, fixed);
    },

    view(K, stage, l, act) {
      const room = K.g(); stage.append(room);
      const at = (x, y, size, ...kids) => K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})` }, ...kids);
      const house = (x, y, size, roof = 'lilac', lit = false, shut = false) => at(x, y, size, K.path('M-17-2V19H17V-2Z', 'paper'), K.path('M6-2V19H17V-2Z', 'paper-d'), K.path('M-22 0 0-20 22 0Z', roof), K.path('M0-20 22 0H8Z', `${roof}-d`),
        K.rect(-13, 4, 11, 9, lit ? 'butter' : 'lilac-d', 2), K.rect(3, 5, 10, 14, shut ? 'soft' : 'peach-d', 2), shut ? K.path('M-13 6H-2M-13 9H-2M-13 12H-2', 'none', { stroke: 'soft', 'stroke-width': 1.6 }) : K.circle(10.5, 12, 1.2, 'butter'));
      const key = (x, y, size, c) => at(x, y, size, K.circle(-9, -7, 10, `${c}-d`), K.circle(-10, -8, 10, c), K.circle(-10, -8, 4, 'stage'), K.path('M-3-3 15 15 19 11 1-7Z', c), K.path('M9 9 4 14 8 18 13 13ZM15 14 11 18 14 21 19 17Z', `${c}-d`));
      const flame = (x, y, size) => at(x, y, size, K.path('M1-22Q16-6 14 6A14 14 0 0 1-14 6Q-14-4-6-10-5-2-1-1 5-10 1-22Z', 'rose-d'), K.path('M1-4Q9 4 7 11A7 7 0 0 1-7 11Q-7 5-2 3-1 0 1-4Z', 'butter'));
      const badge = (x, y, n, c, r = 12) => K.el('g', {}, K.circle(x, y, r, c, { stroke: 'paper', 'stroke-width': 2 }), K.text(x, y, n, { size: 15, weight: 700, fill: 'on' }));
      const spotOf = (i) => [l.spots[i].x, l.spots[i].y];
      // A row of small houses along the bottom. The flag stands on the one that makes it more than half.
      const tally = (n, got) => {
        const step = Math.min(38, 330 / n), x = (i) => 180 + (i - (n - 1) / 2) * step; room.append(K.rect(10, 408, 340, 44, 'well', 14));
        for (let i = 0; i < n; i++) { const need = i === half(n) - 1; if (need) room.append(K.rect(x(i) - step / 2 + 1, 411, step - 2, 38, 'butter', 8)); room.append(house(x(i), 432, Math.min(29, step - 4), i < got ? 'sage' : 'paper', i < got)); }
      };
      return [fireView, noticeView, islandView, bossView, newsView][l.facet]();

      function fireView() {
        const cw = 340 / l.cols, ch = 322 / l.rows, hx = (h) => 10 + cw * (h.c + 0.5), hy = (h) => 8 + ch * (h.r + 0.5), size = Math.min(cw, ch) * 0.8, fams = l.who.length;
        let front = null;
        const paint = (s, burning = true) => {
          K.clear(room); const left = waiting(l, s), fire = !left.length && burning ? worstFire(l, s) : null;
          for (let r = 0; r < l.rows; r++) { const y = 8 + ch * (r + 0.5), hot = fire?.fire.some((x) => x.r === r); room.append(K.rect(10, y - 13, 340, 26, hot ? 'rose' : 'well', 8), K.line(18, y, 342, y, hot ? 'rose-d' : 'line', 2.5, { 'stroke-dasharray': '9 9' })); }
          if (l.lanes) for (let c = 0; c < l.cols; c++) { const x = 10 + cw * (c + 0.5), hot = fire?.fire.some((o) => o.c === c); room.append(K.rect(x - 13, 8, 26, 322, hot ? 'rose' : 'well', 8), K.line(x, 16, x, 322, hot ? 'rose-d' : 'line', 2.5, { 'stroke-dasharray': '9 9' })); }
          l.parks.forEach((h) => room.append(K.art('bush', hx(h), hy(h), size * 0.8)));
          l.houses.forEach((h, i) => {
            const f = s.put[i], g = K.g(hx(h), hy(h)), hot = fire && burnt(l, fire.fire, i);
            g.append(house(0, 0, size, f === null ? 'paper' : FAMILY[f], f !== null && !hot));
            if (f !== null) g.append(K.circle(size * 0.24, size * 0.2, size * 0.25, `${FAMILY[f]}`, { stroke: 'paper', 'stroke-width': 2 }), K.person(l.who[f], size * 0.24, size * 0.2, size * 0.4), key(-size * 0.22, size * 0.24, size * 0.42, FAMILY[f]));
            if (hot) g.append(flame(0, -size * 0.12, size * 0.72));
            room.append(f === null && left.length ? K.tap(g, () => act(i), `Empty house, street ${h.r + 1}, number ${h.c + 1}`) : g);
          });
          front = null;
          if (left.length) {
            const f = left[0], rest = left.slice(1), gap = Math.min(30, 200 / Math.max(1, rest.length)); front = K.g(64, 396);
            room.append(K.rect(10, 342, 340, 110, 'well', 16), front); front.append(K.rect(-46, -43, 92, 92, `${FAMILY[f]}-d`, 16), K.rect(-46, -47, 92, 92, FAMILY[f], 16), K.person(l.who[f], -16, -8, 50), at(20, 8, 46, K.circle(0, 0, 24, 'paper')), key(20, 8, 36, FAMILY[f]));
            rest.forEach((x, i) => room.append(K.person(l.who[x], 136 + i * gap, 384, Math.min(30, gap + 6)), key(136 + i * gap, 414, Math.min(27, gap + 3), FAMILY[x])));
          } else {
            const fw = 340 / fams;
            l.who.forEach((w, f) => { const out = fire?.out.includes(f), x = 10 + fw * (f + 0.5); room.append(K.rect(x - fw / 2 + 4, 342, fw - 8, 110, out ? 'rose' : FAMILY[f], 14), K.person(w, x, 378, 50), K.text(x, 424, out ? 'locked out' : 'gets in', { size: 15, fill: 'on', w: fw - 14, lines: 2 })); });
          }
        };
        return {
          async draw(s, prev, i) {
            if (!prev) return paint(s);
            K.sfx('place'); if (front) await front.move(hx(l.houses[i]), hy(l.houses[i]), 240);
            paint(s, false);
            if (!waiting(l, s).length) { await K.wait(300); paint(s); K.sfx(worstFire(l, s).out.length ? 'no' : 'good'); await K.wait(500); }
            return undefined;
          },
          where: (s, i) => [{ tap: [hx(l.houses[i]), hy(l.houses[i])] }],
        };
      }

      function noticeView() {
        const two = l.boards.length > 1, bh = two ? 54 : 118, hh = two ? 44 : 78, tall = two ? 198 : 390;
        // For each board: top of its area, the changes above the doors, the questions below them.
        const box = (b) => { const y = 4 + b * tall; return { cw: 340 / l.boards[b].n, up: y + (two ? 18 : 26), doors: y + (two ? 18 : 26) + bh + hh / 2, down: y + (two ? 18 : 26) + bh + hh, foot: y + (two ? 18 : 26) + bh * 2 + hh + (two ? 8 : 16), head: y + (two ? 9 : 14) }; };
        const cellAt = (b, k, v) => { const { cw, up, down } = box(b), i = k === 'w' ? v - 1 : l.boards[b].n - v; return [10 + cw * (i + 0.5), (k === 'w' ? up : down) + bh / 2]; };
        const doors = [];
        const paint = (s) => {
          K.clear(room); doors.length = 0;
          l.boards.forEach((b, i) => {
            const { cw, up, down, doors: y, foot, head } = box(i), w = s.w[i], r = s.r[i], bad = s.bad?.[i], n = b.n, high = bad && w > n - l.shut, low = bad && r > n - l.shut, stale = bad === 'old';
            const bars = (count, long, right, top, tint, mark) => {
              for (let v = 1; v <= n; v++) { const x = 10 + cw * (right ? n - v : v - 1); room.append(K.rect(x + 2, top + 2, cw - 4, bh - 4, 'well', 8, { stroke: 'line', 'stroke-width': 1.5, 'stroke-dasharray': '4 5' })); }
              const pitch = Math.min(two ? 20 : 30, (bh - 6) / count);
              for (let k = 0; k < count; k++) { const yy = right ? top + 3 + k * pitch : top + bh - 3 - (k + 1) * pitch; room.append(K.rect(right ? 350 - cw * long + 2 : 12, yy + 1, cw * long - 4, pitch - 2, tint, Math.min(7, pitch / 2 - 1), mark ? { stroke: 'bad', 'stroke-width': 2 } : {})); }
            };
            bars(b.changes, w, false, up, high ? 'rose-d' : 'sky-d', high); bars(b.asks, r, true, down, low || stale ? 'rose-d' : 'peach-d', low || stale);
            room.append(K.text(12, head, `${many(b.changes, 'change')} a day, each pinned on ${many(w, 'door')}`, { size: 14, fill: 'ink', anchor: 'start' }), K.text(348, foot, `${many(b.asks, 'question')} a day, each asked at ${many(r, 'door')}`, { size: 14, fill: 'ink', anchor: 'end' }));
            for (let d = 0; d < n; d++) {
              const x = 10 + cw * (d + 0.5), shut = (high && d < l.shut) || (low && !high && d >= n - l.shut), fresh = d < w && !high, size = Math.min(cw - 4, hh - 2), met = s.done && fresh && d >= n - r, g = K.g(x, y);
              g.append(house(0, 0, size, shut ? 'rose' : met ? 'butter' : 'lilac', met, shut));
              if (!shut) g.append(K.rect(-size * 0.27, -size * 0.02, size * 0.26, size * 0.34, fresh ? 'sky' : 'paper-d', 2, { stroke: 'on', 'stroke-width': 1.2 }), K.line(-size * 0.22, size * 0.08, -size * 0.07, size * 0.08, 'on', 1.4), K.line(-size * 0.22, size * 0.16, -size * 0.07, size * 0.16, 'on', 1.4));
              room.append(g); doors.push(g);
            }
            if (!s.done) for (const k of ['w', 'r']) for (let v = 1; v <= n; v++) { const [x, yy] = cellAt(i, k, v); room.append(K.tap(K.g(x, yy, K.rect(-cw / 2 + 1, -bh / 2 + 1, cw - 2, bh - 2, 'transparent', 8)), () => act({ b: i, k, v }), `${k === 'w' ? 'Pin each change on' : 'Ask each question at'} ${many(v, 'door')}`)); }
          });
          if (!s.done) room.append(K.btn({ x: 180, y: 426, w: 150, h: 46, label: 'Open the day', on: () => act('go') }));
          if (l.shut) { for (let i = 0; i < l.shut; i++) room.append(house(l.shut === 1 ? 52 : 36 + i * 32, 416, 30, 'rose', false, true)); room.append(K.text(52, 442, 'may be shut', { size: 13, weight: 500, fill: 'soft' })); }
        };
        return {
          async draw(s, prev, a) {
            if (prev && a === 'go') { // the asker starts at the far end and knocks her way along
              const walk = l.boards.map((b, i) => { const { cw, doors: y } = box(i), p = K.g(350 - cw * 0.5, y, K.person(9 + i * 4, 0, 0, two ? 34 : 50)); room.append(p); return K.walk(p, Array.from({ length: s.r[i] - 1 }, (_, d) => [350 - cw * (d + 1.5), y]), 380 / Math.max(1, cw * (s.r[i] - 1))).then(() => K.wait(220)); });
              await Promise.all(walk); K.sfx(s.done ? 'good' : 'no');
            } else if (prev) K.sfx('tap');
            paint(s); if (prev && a === 'go') await K.wait(s.done ? 380 : 100);
          },
          where: (s, a) => [{ tap: a === 'go' ? [180, 426] : cellAt(a.b, a.k, a.v) }],
        };
      }

      function islandView() {
        const mid = (g) => [(l.spots[g.a].x + l.spots[g.b].x) / 2, (l.spots[g.a].y + l.spots[g.b].y) / 2];
        const board = (n, tint) => Array.from({ length: n }, (_, i) => [K.rect((i - (n - 1) / 2) * 10 - 4, -10, 8, 20, tint, 2), K.rect((i - (n - 1) / 2) * 10 + 1.5, -10, 2.5, 20, `${tint}-d`, 1)]);
        const paint = (s) => {
          K.clear(room); const { size, houses } = biggest(l, s.fixed), won = size >= half(l.spots.length);
          room.append(K.rect(10, 8, 340, 392, 'sky', 18, { opacity: 0.5 }));
          l.spots.forEach((p) => room.append(K.circle(p.x, p.y + 3, 33, 'sage-d')));
          l.roads.forEach((r) => room.append(K.line(...spotOf(r.a), ...spotOf(r.b), 'sage-d', 30)));
          l.spots.forEach((p) => room.append(K.circle(p.x, p.y, 33, 'sage')));
          l.roads.forEach((r) => room.append(K.line(...spotOf(r.a), ...spotOf(r.b), 'sage', 26), K.line(...spotOf(r.a), ...spotOf(r.b), 'paper', 4, { 'stroke-dasharray': '7 9' })));
          l.gaps.forEach((g, k) => {
            const on = s.fixed.includes(k), [x, y] = mid(g), p = K.g(x, y), w = g.cost * 10 + 14, dx = l.spots[g.b].x - x, dy = l.spots[g.b].y - y;
            p.append(K.line(-dx, -dy, dx, dy, on ? 'peach-d' : 'soft', on ? 15 : 3, on ? {} : { 'stroke-dasharray': '3 8' }));
            if (on) p.append(K.line(-dx, -dy, dx, dy, 'peach', 11, { 'stroke-dasharray': '7 3', 'stroke-linecap': 'butt' }));
            else p.append(K.circle(0, 0, 22, 'transparent'), K.rect(-w / 2, -15, w, 32, 'paper-d', 10), K.rect(-w / 2, -16, w, 31, 'paper', 10), ...board(g.cost, 'peach').flat());
            room.append(on || won ? p : K.tap(p, () => act(k), `Mend this bridge, ${many(g.cost, 'plank')}`));
          });
          l.spots.forEach((p, i) => { const lit = won && houses.includes(i); room.append(house(p.x, p.y, 44, lit ? 'butter' : 'lilac', lit, won && !lit)); });
          tally(l.spots.length, size);
        };
        return {
          async draw(s, prev, k) { paint(s); if (!prev) return; K.sfx('place'); await K.wait(160); if (biggest(l, s.fixed).size >= half(l.spots.length)) { K.sfx('good'); await K.wait(420); } },
          where: (s, k) => [{ tap: mid(l.gaps[k]) }],
        };
      }

      function bossView() {
        const [old, mine] = l.mark, seat = (i, side) => [l.spots[i].x + side * 19, l.spots[i].y - 17];
        let me = null, him = null;
        const paint = (s) => {
          K.clear(room); const near = nextTo(l), over = job.ended(l, s);
          l.links.forEach((r) => room.append(K.line(...spotOf(r.a), ...spotOf(r.b), 'line', 11)));
          if (!s.gone) for (let k = s.k; k < l.route.length - 1; k++) { // the rest of his round
            const [ax, ay] = spotOf(l.route[k]), [bx, by] = spotOf(l.route[k + 1]), deg = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
            room.append(K.line(ax, ay, bx, by, 'rose-d', 4, { 'stroke-dasharray': '2 9' }), K.el('g', { transform: `translate(${ax + (bx - ax) * 0.56} ${ay + (by - ay) * 0.56}) rotate(${deg})` }, K.path('M-8-9 9 0-8 9Z', 'rose-d')));
          }
          l.spots.forEach((p, i) => {
            const g = K.g(p.x, p.y), can = !over && near[s.at].includes(i), c = s.mine[i] ? 'butter' : s.his[i] ? 'rose' : 'paper';
            g.append(K.circle(0, 0, 29, can ? 'paper' : 'stage', can ? { stroke: 'butter-d', 'stroke-width': 3.5 } : {}), house(0, 1, 44, s.mine[i] ? 'butter' : s.his[i] ? 'rose' : 'lilac', s.mine[i]));
            if (c !== 'paper') g.append(badge(-18, 17, s.mine[i] ? mine : old, c));
            room.append(can ? K.tap(g, () => act(i), `House ${i + 1}${s.mine[i] ? ', has your number' : s.his[i] ? ', follows the old boss' : ''}`) : g);
          });
          const h = s.gone ? null : l.route[s.k]; him = null;
          if (h !== null) { him = K.g(...seat(h, 1), K.person(8, 0, 0, 38), K.path('M-13-9H13V-13H8V-25H-8V-13H-13Z', 'on'), K.rect(-8, -16, 16, 3.5, 'rose-d', 0), badge(13, 13, old, 'rose', 11)); him.style.pointerEvents = 'none'; room.append(him); }
          me = K.g(...seat(s.at, h === s.at ? -1 : 1), K.person(3, 0, 0, 38), K.path('M-12-9Q-11-20 1-20T13-9H18V-6H-12Z', 'sky-d'), badge(13, 13, mine, 'butter', 11)); me.style.pointerEvents = 'none'; room.append(me);
          tally(l.spots.length, s.mine.filter(Boolean).length);
        };
        return {
          async draw(s, prev, v) {
            if (!prev) return paint(s);
            K.sfx('place'); await me.move(...seat(v, 1), 230);
            if (!prev.gone && him) {
              if (v === l.route[prev.k]) { K.sfx('good'); await him.fade(0, 240); } else {
                const to = l.route[prev.k + 1]; await him.move(...seat(to, -1), 230);
                if (s.mine[to]) { K.sfx('good'); await him.shake(220); } else { K.sfx('no'); K.float(room, l.spots[to].x, l.spots[to].y - 20, 'fooled'); }
              }
            }
            paint(s); return undefined;
          },
          where: (s, v) => [{ tap: [l.spots[v].x, l.spots[v].y + 6] }],
        };
      }

      function newsView() {
        const size = l.open ? 58 : 50;
        const paint = (s) => {
          K.clear(room); const over = job.ended(l, s), none = !s.knows.includes(true);
          l.links.forEach((r) => { const lit = s.knows[r.a] && s.knows[r.b]; room.append(K.line(...spotOf(r.a), ...spotOf(r.b), lit ? 'butter-d' : 'line', lit ? 8 : 11)); });
          if (l.open) room.append(K.circle(180, 206, 78, 'well'), K.text(180, 206, 'A bell can ring any house', { size: 16, weight: 500, fill: 'soft', w: 120 }));
          l.spots.forEach((p, i) => {
            const g = K.g(p.x, p.y), can = !over && !s.knows[i] && (none || teller(l, s, i) >= 0), knows = s.knows[i], tells = knows && !s.busy.includes(i) && !over && (l.open ? l.bell[i] : nextTo(l)[i].some((w) => !s.knows[w])), bell = tells || (l.open && l.bell[i] && !over);
            g.append(K.circle(0, 0, size * 0.6, can ? 'paper' : 'stage', can ? { stroke: 'butter-d', 'stroke-width': 3.5 } : {}), house(0, 0, size * 0.92, knows ? 'butter' : 'lilac', knows));
            // A bell that has rung this round fades until the next one.
            if (bell) { const r = l.open ? 17 : 14; g.append(K.el('g', { opacity: tells || !knows ? 1 : 0.4 }, K.circle(size * 0.42, -size * 0.36, r, 'paper', l.open ? { stroke: 'soft', 'stroke-width': 2 } : {}), K.art('bell', size * 0.42, -size * 0.36, r * 1.6))); }
            room.append(!knows && !over ? K.tap(g, () => act(i), `House ${i + 1}${l.open && l.bell[i] ? ', has a bell' : ''}${can ? '' : ', nobody can tell them yet'}`) : g);
          });
          if (!over && !none) { const b = K.btn({ x: 180, y: 426, w: 150, h: 46, label: 'Next round', fill: s.busy.length ? 'butter' : 'paper', on: () => act('next') }); room.append(b); }
          for (let i = 0; i < s.done + (s.busy.length ? 1 : 0); i++) room.append(K.art('clock', 23 + (i % 4) * 22, 413 + Math.floor(i / 4) * 25, 20));
        };
        return {
          async draw(s, prev, a) {
            if (prev && a !== 'next' && prev.knows.includes(true)) {
              const from = teller(l, prev, a), note = K.g(...spotOf(from), K.art('letter', 0, 0, 30)); room.append(note); K.sfx('place'); await note.move(...spotOf(a), 280);
            } else if (prev) K.sfx('whoosh');
            paint(s); if (prev && s.done > prev.done) await K.wait(120);
          },
          where: (s, a) => [{ tap: a === 'next' ? [180, 426] : spotOf(a) }],
        };
      }
    },
  };
  ODD.job(job);
}
})();
(() => {
// Round Table: everyone stands on a circle and walks clockwise to the next shop. Where the shops stand decides everything.
{
  const { ODD } = globalThis;
  const COL = ['sky', 'peach', 'sage', 'lilac', 'butter'], GOODS = ['shoe', 'bread', 'flower', 'book'];
  const PCOL = ['rose', 'butter', 'sage'], PART = ['cake', 'shoe', 'book'], SORTS = [[], ['c'], ['p'], ['p', 'c'], ['c', 'p']];
  const sum = (a) => a.reduce((x, y) => x + y, 0), upTo = (n) => [...Array(n).keys()];
  const memo = new Map();
  const once = (key, make) => { if (!memo.has(key)) { if (memo.size > 5000) memo.clear(); memo.set(key, make()); } return memo.get(key); };
  // Every way to take k things from a list. Stops when fn says true.
  const choose = (list, k, fn, from = 0, got = []) => {
    if (got.length === k) return fn(got);
    for (let i = from; i <= list.length - (k - got.length); i++) { got.push(list[i]); const stop = choose(list, k, fn, i + 1, got); got.pop(); if (stop) return true; }
    return false;
  };

  // Place i stands just before gap i. For each place: which shop (by its spot in the list of gaps) the walk ends at.
  const serve = (n, gaps) => {
    const at = Array(n).fill(-1), out = Array(n).fill(-1); let last = -1;
    gaps.forEach((g, k) => { at[g] = k; });
    for (let k = 2 * n - 1; k >= 0; k--) { if (at[k % n] >= 0) last = at[k % n]; if (k < n) out[k] = last; }
    return out;
  };
  const weigh = (l, gaps) => { const out = gaps.map(() => 0); serve(l.n, gaps).forEach((k, i) => { if (k >= 0) out[k] += l.who[i]; }); return out; };
  const spots = (s) => s.at.map((a) => a[0]);
  const freeGaps = (l, gaps) => upTo(l.n).filter((g) => !gaps.includes(g) && !(l.shut || []).includes(g));
  const evenly = (n, k) => upTo(k).map((j) => Math.round(((j + 1) * n) / k) - 1);
  // A colour nobody has yet, or at least not the shop on either side.
  const fresh = (l, at, g, many = 5) => {
    const used = at.map((a) => a[1]), next = upTo(l.n).map((d) => at.find((a) => a[0] === (g + d) % l.n)).find(Boolean), back = upTo(l.n).map((d) => at.find((a) => a[0] === (g + l.n - d) % l.n)).find(Boolean);
    return upTo(many).find((c) => !used.includes(c)) ?? upTo(many).find((c) => c !== next?.[1] && c !== back?.[1]);
  };

  // 1. The lowest "busiest shop" still possible from here.
  const bestShare = (l, gaps) => once(`a${l.who}|${l.k}|${gaps}`, () => {
    let best = Infinity, pick = null;
    choose(freeGaps(l, gaps), l.k - gaps.length, (more) => { const top = Math.max(...weigh(l, [...gaps, ...more])); if (top < best) { best = top; pick = more.slice(); } });
    return { best, pick };
  });

  // 2. From every set of open shops: people that still have to move (times 100) plus shops still to touch.
  const maskOf = (gaps) => gaps.reduce((m, g) => m | (1 << g), 0);
  const far = (l) => once(`b${l.who}|${l.shut}|${l.total}|${l.cap}|${l.close}`, () => {
    const gaps = freeGaps(l, []), dist = new Map(), line = [];
    const span = (mask, g) => { let w = 0, i = g; do { w += l.who[i]; i = (i + l.n - 1) % l.n; } while (i !== g && !((mask >> i) & 1)); return w; };
    const bits = (m) => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
    const put = (mask, d) => { if (d < (dist.get(mask) ?? Infinity)) { dist.set(mask, d); (line[d] = line[d] || []).push(mask); } };
    for (let k = 1; k <= l.total; k++) choose(gaps, k, (set) => { const m = maskOf(set); if (set.every((g) => span(m, g) <= l.cap)) put(m, 0); });
    for (let d = 0; d < line.length; d++) {
      for (const mask of line[d] || []) {
        if (dist.get(mask) !== d) continue;
        for (const g of gaps) {
          const on = (mask >> g) & 1, other = mask ^ (1 << g), many = bits(other);
          if (on ? many >= 1 : l.close && many <= l.total) put(other, d + span(mask | (1 << g), g) * 100 + 1);
        }
      }
    }
    return dist;
  });
  // Which shop (named by its gap) each place uses now.
  const users = (l, s) => { if (s.all) return s.all; const gaps = spots(s); return serve(l.n, gaps).map((k) => (k < 0 ? -1 : gaps[k])); };
  // Hand out numbers and send person 1 to shop 1, person 2 to shop 2, and so on round again.
  const dealOut = (l, s) => {
    const at = s.at.slice(); while (at.length < l.total) { const g = freeGaps(l, at.map((a) => a[0]))[0]; at.push([g, fresh(l, at, g)]); }
    const ring = at.map((a) => a[0]).sort((a, b) => a - b), was = users(l, s), all = Array(l.n).fill(-1); let j = 0, moved = 0;
    l.who.forEach((w, i) => { if (!w) return; all[i] = ring[j % ring.length]; j++; if (all[i] !== was[i]) moved++; });
    return { at, all, moved };
  };

  // 3. own[g] is the shop named on the sign at gap g, or -1.
  const shares = (l, own, off = -1) => { const out = l.want.map(() => 0); let last = -1; for (let k = 2 * l.n - 1; k >= 0; k--) { const c = own[k % l.n]; if (c >= 0 && c !== off) last = c; if (k < l.n && last >= 0) out[last]++; } return out; };
  const signsOf = (l, at) => { const own = Array(l.n).fill(-1); at.forEach(([g, c]) => { own[g] = c; }); return own; };
  const fair = (l, own) => shares(l, own).every((x, c) => x === l.want[c]) && (l.off < 0 || shares(l, own, l.off).every((x, c) => x === l.then[c]));
  const moreSigns = (l, at, max) => once(`c${l.want}|${l.off}|${l.n}|${at.join(';')}|${max}`, () => {
    const own = signsOf(l, at), free = freeGaps(l, at.map((a) => a[0])); let found = null;
    const paint = (gaps, i) => { if (i === gaps.length) { if (fair(l, own)) found = gaps.map((g) => [g, own[g]]); return !!found; } for (let c = 0; c < l.want.length; c++) { own[gaps[i]] = c; if (paint(gaps, i + 1)) { own[gaps[i]] = -1; return true; } } own[gaps[i]] = -1; return false; };
    for (let d = 0; d <= max && !found; d++) choose(free, d, (gaps) => paint(gaps, 0));
    return found;
  });

  // 4. Loaves per shop, and how many of them belong to a big order shared between the next few shops.
  const bake = (l, gaps, cp) => {
    const all = weigh(l, gaps), part = gaps.map(() => 0);
    l.big.forEach((b, q) => { const c = Math.min(cp[q], gaps.length); for (let j = 0, i = b.i; j < c; i = (i + 1) % l.n) { const k = gaps.indexOf(i); if (k < 0) continue; const w = Math.floor(b.w / c) + (j < b.w % c ? 1 : 0); all[k] += w; part[k] += w; j++; } });
    return { all, part };
  };
  const heaviest = (l, mask, many, cp) => { // the same sum for the fullest shop only, without building lists
    const load = Array(l.n).fill(0); let last = 0;
    for (let k = 2 * l.n - 1; k >= 0; k--) { const g = k % l.n; if ((mask >> g) & 1) last = g; if (k < l.n) load[last] += l.who[g]; }
    for (let q = 0; q < l.big.length; q++) { const { i, w } = l.big[q], c = Math.min(cp[q], many); for (let j = 0, g = i; j < c; g = (g + 1) % l.n) if ((mask >> g) & 1) { load[g] += Math.floor(w / c) + (j < w % c ? 1 : 0); j++; } }
    return Math.max(...load);
  };
  const mend = (l, gaps, cp, max, most = 9) => once(`d${l.who}|${l.big.map((b) => [b.i, b.w])}|${l.cap}|${gaps}|${cp}|${max}|${most}`, () => {
    const free = freeGaps(l, gaps); let found = null;
    for (let d = 0; d <= max && !found; d++) {
      for (let o = 0; o <= Math.min(d, most) && !found; o++) {
        choose(free, o, (more) => {
          const now = [...gaps, ...more], e = d - o;
          for (let a = l.big.length > 1 ? 0 : e; a <= e; a++) {
            const next = l.big.length > 1 ? [cp[0] + a, cp[1] + e - a] : [cp[0] + a];
            if (next.some((c) => c > now.length)) continue;
            if (heaviest(l, maskOf(now), now.length, next) <= l.cap) { found = { opens: more.slice(), adds: next.map((c, q) => c - cp[q]) }; return true; }
          }
          return false;
        });
      }
    }
    return found;
  });

  // 5. Stops for all errands: a shop counts once per errand when it holds something the errand needs.
  const sortBy = (l, order, m) => order.slice().sort((a, b) => l.items[a][m] - l.items[b][m]);
  const suits = (e, it) => (e.c < 0 || e.c === it.c) && (e.p < 0 || e.p === it.p);
  const stops = (l, order, gaps, e) => { const own = serve(l.n, gaps); let m = 0; order.forEach((it, i) => { if (own[i] >= 0 && suits(e, l.items[it])) m |= 1 << own[i]; }); let c = 0; while (m) { m &= m - 1; c++; } return c; };
  const trips = (l, order, gaps) => (Math.max(...weigh(l, gaps)) > l.cap ? Infinity : sum(l.errands.map((e) => e.t * stops(l, order, gaps, e))));
  // Every way to place k shops, with the stretch of places each one serves.
  const cuts = (n, k) => once(`f${n}|${k}`, () => { const out = []; choose(upTo(n), k, (set) => { const arcs = set.map(() => 0); serve(n, set).forEach((q, i) => { arcs[q] |= 1 << i; }); out.push({ set: set.slice(), mask: maskOf(set), arcs, most: Math.max(...weigh({ n, who: Array(n).fill(1) }, set)) }); }); return out; });
  const bestCut = (l, order, gaps) => {
    const need = l.errands.map((e) => order.reduce((m, it, i) => (suits(e, l.items[it]) ? m | (1 << i) : m), 0)), have = maskOf(gaps); let best = Infinity, pick = null;
    for (const c of cuts(l.n, l.k)) { if (c.most > l.cap || (c.mask & have) !== have) continue; let x = 0; for (let q = 0; q < need.length; q++) for (const arc of c.arcs) if (arc & need[q]) x += l.errands[q].t; if (x < best) { best = x; pick = c.set; } }
    return { best, pick: pick && pick.filter((g) => !gaps.includes(g)) };
  };
  const bestSort = (l, order, gaps) => once(`e${JSON.stringify([l.items, l.errands, l.cap])}|${order}|${gaps}`, () => {
    let top = { best: Infinity };
    for (const by of SORTS) { const b = bestCut(l, by.reduce((o, m) => sortBy(l, o, m), order), gaps); if (b.best < top.best) top = { ...b, by }; }
    return top;
  });

  const job = {
    id: 'ring',
    facets: [
      { nudge: 'Count heads, not footsteps.', aha: (l, s) => `The busiest shop got ${Math.max(...weigh(l, spots(s)))} of ${sum(l.who)}. Heads count, not the length of the street.`,
        term: 'Sharding by range', idea: 'When one machine cannot hold everything, split the records between several. Equal slices of the alphabet are not equal work. Put the cuts where the records and the traffic are, and move them when the crowd shifts.',
        formula: 'goal: busiest shard ≈ total ÷ shards', use: 'Bigtable, HBase and CockroachDB split a range of keys in two when it grows too big. MongoDB can shard a collection by range as well.',
        breaks: 'One shard runs hot while the rest idle, often because new keys are timestamps and all land at the end. Compare the load of each shard first, not the average.' },
      { nudge: (l) => (l.close ? 'Close a small one whose next neighbour has room to spare.' : 'A new shop only takes people from the one shop after it.'), aha: (l, s) => `${s.cost} moves for ${sum(l.who)} people. ${s.all ? 'Sharing all out again also moves people far from the change.' : 'On a circle, a change only touches the people beside it.'}`,
        term: 'Consistent hashing', idea: 'Put servers and keys on one circle, and let each key belong to the next server clockwise. When a server joins or leaves, only the keys beside it move. With hash mod n, nearly all of them move.',
        formula: 'adding server n moves ≈ 1/n of keys, with mod ≈ (n − 1)/n', use: 'Dynamo and Cassandra place records this way. Memcached clients use it so that losing one cache machine does not empty all the others.',
        breaks: 'The hit rate collapses after a cache server is added, and the database is flooded. Check whether clients pick with hash mod n, and whether they all have the same server list.' },
      { nudge: 'A sign takes the people just behind it. Who has too many?', aha: (l, s) => (l.off >= 0 ? 'When that shop shuts, its people split between the others, because its signs stand apart.' : `${s.used} more ${s.used === 1 ? 'sign' : 'signs'} did it. Small stretches are easier to share out fairly than big ones.`),
        term: 'Virtual nodes', idea: 'One point per server on the circle gives very uneven shares. Give each server many points and the shares even out. A bigger server gets more points, and when one leaves, its keys spread over the others.',
        formula: 'spread of load ≈ 1 ÷ √(points per server)', use: 'Cassandra calls the points tokens and gives each machine 16 by default since version 4.0. Many memcached clients place over a hundred per server.',
        breaks: 'One machine holds twice what its twin holds, or its neighbour falls over right after it fails. Check how many points each server has, and whether they match its size.' },
      { nudge: 'Does a new shop make the big order any smaller?', aha: 'New shops never split one big order. Sharing that order between shops did.',
        term: 'Hot keys', idea: 'Sharding spreads keys, but one key still lives in one place. If a single key gets more traffic than a machine can take, more shards do not help. Keep several copies of it and spread the reads.',
        formula: 'reads per copy = reads ÷ copies', use: 'A celebrity profile, a viral post or one flash-sale product. Teams keep such keys in each app server’s own memory, or store them under several names.',
        breaks: 'One shard is at its limit, the others are calm, and adding shards changes nothing. List the busiest keys first. With copies, every write has to reach all of them.' },
      { nudge: 'Which things do people fetch together most often?', aha: (l, s) => `${trips(l, s.order, spots(s))} stops for ${sum(l.errands.map((e) => e.t))} errands. What is fetched together should sit together.`,
        term: 'Choosing a shard key', idea: 'The shard key decides what sits together. Choose the field your common requests filter by, so that one shard can answer each. It also needs enough different values to spread the load.',
        formula: 'work per request ≈ shards it has to ask', use: 'Chat apps shard messages by conversation, business apps by tenant. DynamoDB adds a sort key, which orders the items that share a partition key.',
        breaks: 'A request without the shard key goes to every shard, and the slowest one sets the time. Look for scatter-gather in the query plan before adding machines.' },
    ],
    goal: (l) => [`Everyone walks clockwise. Place ${l.k} shops so that none is swamped.`,
      l.close ? `Nobody over ${l.cap}. Close or open shops. Make few people move.` : `${l.shut?.length > 1 ? 'Two shops shut. Open new ones' : 'A shop shut. Open a new one'}, so that few people have to move.`,
      l.off >= 0 ? 'Fair shares now, and still fair when one shop shuts. Use few signs.' : l.step === 2 ? 'One shop needs twice the people. Use few signs.' : 'Give every shop the same number of people. Use few signs.',
      `No shop can bake more than ${l.cap} loaves. Fix it in few moves.`,
      'Sort the parcels and place shops, so errands on top need few stops.'][l.facet],

    make(rng, f, step) {
      for (;;) {
        const l = this.draft(rng, f, step); if (!l) continue;
        if (step && ODD.runLevel(this, l, this.naive(l)).status.tips === 3) continue;
        return l;
      }
    },
    // One attempt at a level. Null when it is too easy, too lucky or cannot be done.
    draft(rng, f, step) {
      const l = { facet: f, step, face: rng.int(0, 90) };
      if (f === 0) {
        l.n = [8, 10, 12, 12][step]; l.k = [2, 3, 3, 4][step];
        const from = rng.int(0, l.n - 1), thick = Math.round(l.n * 0.5);
        l.who = upTo(l.n).map((i) => ((i + l.n - from) % l.n < thick ? (step < 2 ? 1 : rng.int(1, 3)) : rng.chance(0.4) ? 1 : 0));
        l.par = bestShare(l, []).best;
        let good = 0, all = 0; choose(upTo(l.n), l.k, (set) => { all++; if (Math.max(...weigh(l, set)) === l.par) good++; });
        if (good / all > [0.4, 0.09, 0.06, 0.05][step]) return null;
        if (step && upTo(l.n).some((turn) => Math.max(...weigh(l, evenly(l.n, l.k).map((g) => (g + turn) % l.n))) <= l.par)) return null;
        return l;
      }
      if (f === 1) {
        const open = [2, 3, 3, 4][step], down = [1, 2, 1, 2][step];
        l.n = [10, 12, 12, 12][step]; l.total = open + [1, 2, 0, 1][step]; l.close = step > 1;
        const bare = rng.sample(upTo(l.n), rng.int(0, 2)); l.who = upTo(l.n).map((i) => (bare.includes(i) ? 0 : 1));
        const m = sum(l.who), gaps = rng.sample(upTo(l.n), open + down), left = gaps.slice(down); l.cap = Math.ceil(m / l.total) + (step === 2 ? 1 : 0);
        if (Math.max(...weigh(l, gaps)) > l.cap || Math.min(...weigh(l, gaps)) < 1 || weigh(l, left).filter((w) => w > l.cap).length !== down) return null;
        l.shut = gaps.slice(0, down); l.start = left.map((g, c) => [g, c]);
        const d = far(l).get(maskOf(left)); if (!d || d % 100 < [1, 2, 2, 3][step]) return null;
        l.par = Math.floor(d / 100); l.near = l.par + Math.max(1, Math.round(l.par * 0.25));
        return l.par < 2 || dealOut(l, { at: l.start }).moved <= l.near ? null : l;
      }
      if (f === 2) {
        const k = [2, 3, 3, 3][step], most = [1, 2, 2, 3][step];
        l.n = [8, 9, 12, 12][step]; l.who = Array(l.n).fill(1); l.off = step === 3 ? rng.int(0, 2) : -1; l.want = Array(k).fill(l.n / k);
        if (step === 2) { const big = rng.int(0, 2); l.want = l.want.map((_, c) => (c === big ? 6 : 3)); }
        l.then = l.want.map((_, c) => (c === l.off ? 0 : 6)); l.start = rng.sample(upTo(l.n), k).map((g, c) => [g, c]);
        const fix = moreSigns(l, l.start, most); if (!fix || fix.length < most) return null;
        l.par = most; l.signs = most + 3; return l;
      }
      if (f === 3) {
        const k = [3, 3, 4, 4][step], two = step === 3;
        l.n = [8, 10, 12, 12][step]; l.cap = rng.int(4, 6); const at = rng.int(0, l.n - 1);
        l.big = [{ i: at, w: l.cap + rng.int(2, step ? 7 : 3) }]; if (two) l.big.push({ i: (at + rng.int(3, 8)) % l.n, w: l.cap + rng.int(1, 4) });
        l.who = upTo(l.n).map((i) => (l.big.some((b) => b.i === i) ? 0 : rng.chance(0.75) ? 1 : 0)); l.start = rng.sample(upTo(l.n), k).map((g, c) => [g, c]);
        const gaps = l.start.map((a) => a[0]), ones = l.big.map(() => 1), want = [1, 2, 3, 4][step], fix = mend(l, gaps, ones, want);
        if (Math.max(...weigh(l, gaps)) > l.cap || !fix || sum(fix.adds) + fix.opens.length !== want) return null;
        if (step > 1 && mend(l, gaps, ones, want, 0)) return null;
        l.par = want; l.turns = want + 3; return l;
      }
      l.n = step ? 12 : 8; l.k = step ? 3 : 2; l.cap = [5, 5, 6, 5][step]; l.who = Array(l.n).fill(1);
      const main = step ? rng.pick(['c', 'p']) : 'c', side = main === 'c' ? 'p' : 'c', sizes = [rng.pick([[4, 4], [5, 3]]), rng.pick([[4, 4, 4], [5, 4, 3]]), rng.pick([[6, 4, 2], [5, 5, 2], [6, 3, 3]]), rng.pick([[7, 3, 2], [6, 3, 3], [6, 4, 2]])][step];
      const tags = rng.shuffle(sizes.map((_, i) => i)), a = rng.shuffle(sizes.flatMap((x, i) => Array(x).fill(tags[i]))), b = rng.shuffle(upTo(l.n).map((i) => i % (step ? 3 : 2)));
      l.items = a.map((x, i) => ({ [main]: x, [side]: b[i] }));
      const ask = (m, s, t) => ({ [main]: m, [side]: s, t }), other = rng.shuffle([0, 1, 2]);
      l.errands = [() => [ask(0, -1, rng.int(2, 3)), ask(1, -1, rng.int(1, 3))], () => [...tags.map((t) => ask(t, -1, rng.int(2, 3))), ask(-1, other[0], rng.int(1, 2))],
        () => [ask(tags[0], -1, rng.int(3, 4)), ask(-1, other[0], 1), ask(tags[1], -1, rng.int(3, 4)), ask(-1, other[1], rng.int(1, 2))],
        () => [ask(tags[0], other[0], rng.int(2, 4)), ask(tags[0], other[1], rng.int(2, 3)), ask(tags[1], -1, rng.int(1, 3)), ask(tags[2], -1, rng.int(1, 2))]][step]();
      if (l.errands.some((e) => l.items.filter((it) => suits(e, it)).length < 2)) return null;
      l.bait = step === 3 ? main : side;
      const order = upTo(l.n), cost = Object.fromEntries(SORTS.map((by) => [by.join(''), bestCut(l, by.reduce((o, m) => sortBy(l, o, m), order), []).best]));
      l.par = Math.min(...Object.values(cost));
      if (l.par === Infinity || cost[''] === l.par || (step && (cost[side] === l.par || cost[main + side] === l.par || cost[side + main] > l.par))) return null;
      return step === 3 && cost[main] === l.par ? null : l;
    },
    init: (l) => ({ at: (l.start || []).map((a) => a.slice()), used: 0, cost: 0, all: null, ...(l.facet === 3 ? { cp: l.big.map(() => 1) } : {}), ...(l.facet === 4 ? { order: upTo(l.n), by: null } : {}) }),

    // Actions: { o: gap } opens a shop or puts up a sign (with c, whose sign), { x: gap } closes one, { all: 1 } numbers everybody again,
    // { h: which } shares a big order with one more shop, { by: mark } sorts the parcels.
    act(l, s, a) {
      if (!a || this.status(l, s).over) return s;
      const f = l.facet, gaps = spots(s), t = { ...s, used: s.used + 1 };
      if (a.all && f === 1) { const d = dealOut(l, s); return { ...t, at: d.at, all: d.all, cost: s.cost + d.moved }; }
      if (a.x !== undefined) {
        if (f !== 1 || !l.close || !gaps.includes(a.x) || gaps.length < 2) return s;
        return { ...t, at: s.at.filter((p) => p[0] !== a.x), cost: s.cost + weigh(l, gaps)[gaps.indexOf(a.x)] };
      }
      if (a.h !== undefined) { if (f !== 3 || !l.big[a.h] || s.cp[a.h] >= gaps.length) return s; return { ...t, cp: s.cp.map((c, q) => (q === a.h ? c + 1 : c)) }; }
      if (a.by !== undefined) { if (f !== 4 || !['c', 'p'].includes(a.by)) return s; const order = sortBy(l, s.order, a.by); return String(order) === String(s.order) ? s : { ...s, order, by: a.by }; }
      if (typeof a.o !== 'number' || !freeGaps(l, gaps).includes(a.o) || (f === 1 && gaps.length >= l.total)) return s;
      if (f === 2 && !(a.c >= 0 && a.c < l.want.length)) return s;
      t.at = [...s.at, [a.o, f === 2 ? a.c : f === 4 ? 3 : fresh(l, s.at, a.o, f === 3 ? 4 : 5)]];
      if (f === 1) t.cost += weigh(l, spots(t))[gaps.length];
      return t;
    },
    status(l, s) {
      const f = l.facet, gaps = spots(s);
      if (f === 0) { const over = gaps.length === l.k, { best } = bestShare(l, gaps); return { over, won: over, tips: best <= l.par ? 3 : best <= l.par + 1 ? 2 : 1, text: over ? `Busiest shop has ${best}, best is ${l.par}` : `${gaps.length} of ${l.k} shops placed` }; }
      if (f === 1) {
        const won = !!s.all || Math.max(...weigh(l, gaps)) <= l.cap, lost = !won && (s.cost > 2 * sum(l.who) || s.used >= 12), d = won ? 0 : far(l).get(maskOf(gaps)) ?? 1e6, end = s.cost + Math.floor(d / 100);
        return { over: won || lost, won, tips: lost ? 0 : end <= l.par ? 3 : end <= l.near ? 2 : 1, text: `${s.cost} moved, best is ${l.par}`, why: 'People got tired of changing shops. Move fewer of them.' };
      }
      if (f === 2) {
        const won = fair(l, signsOf(l, s.at)), lost = !won && s.used >= l.signs, can = (max) => max >= 0 && !!moreSigns(l, s.at, max);
        return { over: won || lost, won, tips: lost ? 0 : can(l.par - s.used) ? 3 : can(l.par + 1 - s.used) ? 2 : 1, text: `${s.used} ${s.used === 1 ? 'sign' : 'signs'} added, best is ${l.par}`, why: 'Out of signs. Put each one where it takes just enough.' };
      }
      if (f === 3) {
        const won = Math.max(...bake(l, gaps, s.cp).all) <= l.cap, lost = !won && s.used >= l.turns, can = (max) => max >= 0 && !!mend(l, gaps, s.cp, max);
        return { over: won || lost, won, tips: lost ? 0 : can(l.par - s.used) ? 3 : can(l.par + 1 - s.used) ? 2 : 1, text: `${s.used} ${s.used === 1 ? 'move' : 'moves'}, best is ${l.par}`, why: 'Lunch came first. A new shop cannot split one big order.' };
      }
      const over = gaps.length === l.k, best = over ? trips(l, s.order, gaps) : bestSort(l, s.order, gaps).best, lost = over && best === Infinity;
      return { over, won: over && !lost, tips: best === Infinity ? 0 : best <= l.par ? 3 : best <= l.par + 2 ? 2 : 1, text: lost ? 'A shop is too full' : over ? `${best} stops, best is ${l.par}` : `${gaps.length} of ${l.k} shops placed`, why: `A shop ran out of shelves. Each one holds ${l.cap}.` };
    },
    solve(l, s = this.init(l)) {
      const { tips, over } = this.status(l, s), f = l.facet, gaps = spots(s);
      if (tips < 3) return null; if (over) return [];
      if (f === 0) return bestShare(l, gaps).pick.map((o) => ({ o }));
      if (f === 2) return moreSigns(l, s.at, l.par - s.used).map(([o, c]) => ({ o, c }));
      if (f === 3) { const m = mend(l, gaps, s.cp, l.par - s.used); return [...m.opens.map((o) => ({ o })), ...m.adds.flatMap((k, h) => Array(k).fill(0).map(() => ({ h })))]; }
      if (f === 4) { const b = bestSort(l, s.order, gaps); return [...b.by.map((by) => ({ by })), ...b.pick.map((o) => ({ o }))]; }
      const moves = [], dist = far(l);
      while (!this.status(l, s).over) {
        const now = spots(s), d = dist.get(maskOf(now)), tries = [...freeGaps(l, now).map((o) => ({ o })), ...now.map((x) => ({ x }))];
        const a = tries.find((m) => { const t = this.act(l, s, m); return t !== s && (dist.get(maskOf(spots(t))) ?? 1e6) + (t.cost - s.cost) * 100 + 1 === d; });
        moves.push(a); s = this.act(l, s, a);
      }
      return moves;
    },
    // The obvious way: even spacing, everybody numbered again, a sign opposite each shop, more shops for a big order, the mark most cards show.
    naive(l) {
      const f = l.facet, even = evenly(l.n, l.k || 1).map((o) => ({ o }));
      if (f === 0) return even;
      if (f === 1) return [{ all: 1 }];
      if (f === 4) return [{ by: l.bait }, ...even];
      const moves = []; let s = this.init(l);
      while (!this.status(l, s).over) {
        const gaps = spots(s), free = freeGaps(l, gaps), turn = s.used; let a;
        if (f === 2) { const c = turn % l.want.length, from = (l.start[c][0] + Math.floor(l.n / 2) + turn) % l.n; a = { c, o: upTo(l.n).map((d) => (from + d) % l.n).find((g) => free.includes(g)) }; }
        else if (turn < 2) { const { all } = bake(l, gaps, s.cp), g = gaps[all.indexOf(Math.max(...all))]; a = { o: upTo(l.n).map((d) => (g + l.n - 1 - d) % l.n).find((x) => free.includes(x)) }; }
        else a = { h: s.cp.indexOf(Math.min(...s.cp)) };
        const t = this.act(l, s, a); if (t === s) break; moves.push(a); s = t;
      }
      return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, n = l.n, CX = 180, CY = 252, RS = 142, RP = 96, big = n <= 8 ? 50 : n <= 10 ? 46 : 41;
      const at = (deg, r) => [CX + r * Math.cos((deg * Math.PI) / 180), CY + r * Math.sin((deg * Math.PI) / 180)];
      const slotDeg = (i) => -90 + ((i + 0.5) * 360) / n, gapDeg = (g) => -90 + ((g + 1) * 360) / n, slotAt = (i) => at(slotDeg(i), RP), gapAt = (g) => at(gapDeg(g), RS);
      const arc = (a, b, r) => { const [x1, y1] = at(a, r), [x2, y2] = at(b, r); return `M${x1} ${y1}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}`; };
      const top = K.g(), bands = K.g(), mid = K.g(), folk = K.g(), gates = K.g(), shops = K.g(); stage.append(top, bands, mid, folk, gates, shops);
      const shopPic = (col, label, bad) => [K.path('M-21-9V22H21V-9Z', bad ? 'rose' : 'paper'), K.path('M12-9V22H21V-9Z', bad ? 'rose-d' : 'paper-d'), K.path('M-25-8-20-23H20L25-8Z', col), K.path('M-25-8a8.300 7 0 0 0 16.700 0 8.300 7 0 0 0 16.600 0 8.300 7 0 0 0 16.700 0Z', `${col}-d`),
        label === undefined ? K.rect(-6, 4, 12, 18, 'lilac-d', 2) : K.text(0, 11, label, { size: 20, weight: 700, fill: 'on' })];
      const signPic = (c) => [K.line(0, 10, 0, 24, 'soft', 4), K.rect(-20, -20, 40, 36, `${COL[c]}-d`, 8), K.rect(-20, -24, 40, 36, COL[c], 8), K.rect(-15, -20, 30, 28, 'paper', 5), K.art(GOODS[c], 0, -6, 26)];
      const scaled = (x, y, k, kids) => K.el('g', { transform: `translate(${x} ${y}) scale(${k})` }, ...kids);
      const tick = (x, y) => [K.circle(x, y, 9, 'paper'), K.path(`M${x - 4} ${y}l3 3.500 5-6.500`, 'none', { stroke: 'good', 'stroke-width': 2.6, 'stroke-linecap': 'round' })];
      const parcel = (c, p, s) => [K.rect(-s / 2, -s / 2 + 2, s, s, c < 0 ? 'paper-d' : `${PCOL[c]}-d`, 7), K.rect(-s / 2, -s / 2, s, s - 1, c < 0 ? 'paper' : PCOL[c], 7), p < 0 ? null : K.art(PART[p], 0, 0, s * 0.74)];
      let brush = 0; // whose sign goes up next

      // The people (or parcels), drawn once. They hop when they have to change shops.
      const crowd = f === 4 ? l.items.map((it, i) => { const p = K.g(...slotAt(i), ...parcel(it.c, it.p, 37)); folk.append(p); return p; }) : l.who.map((w, i) => {
        const p = K.g(...slotAt(i)), b = l.big?.findIndex((x) => x.i === i) ?? -1; folk.append(p);
        if (b >= 0) { p.append(K.circle(1, 2, 27, 'butter-d'), K.circle(0, 0, 27, 'butter'), K.person(l.face + i, 0, 1, 44), K.circle(19, -19, 10, 'paper', { stroke: 'line', 'stroke-width': 1.5 }), K.line(14.5, -19, 23.5, -19, 'on', 2.6), K.line(19, -23.5, 19, -14.5, 'on', 2.6)); K.tap(p, () => act({ h: b }), `Share the order of ${l.big[b].w} loaves with one more shop`); return p; }
        if (w === 1) p.append(K.person(l.face + i, 0, 0, big));
        if (w === 2) p.append(K.person(l.face + i + 40, 9, -2, big * 0.78), K.person(l.face + i, -9, 2, big * 0.78));
        if (w === 3) p.append(K.person(l.face + i + 40, 11, 5, big * 0.7), K.person(l.face + i + 21, 0, -10, big * 0.7), K.person(l.face + i, -11, 6, big * 0.7));
        return p;
      });

      function paint(s) {
        const gaps = spots(s), { over } = job.status(l, s), using = users(l, s), limit = f === 0 ? l.par : f === 2 ? 99 : l.cap, baked = f === 3 ? bake(l, gaps, s.cp) : null, load = f === 3 ? baked.all : s.all ? gaps.map((g) => s.all.filter((x) => x === g).length) : weigh(l, gaps);
        [top, bands, mid, gates, shops].forEach(K.clear);
        // The circle itself: one stretch per shop, in the colour of the shop that serves it.
        bands.append(K.circle(CX, CY, RP, 'none', { stroke: 'well', 'stroke-width': 52 }));
        if (s.all) l.who.forEach((w, i) => { if (w) { const a = slotAt(i), b = gapAt(s.all[i]); bands.append(K.line(...a, ...b, `${COL[s.at.find((p) => p[0] === s.all[i])[1]]}-d`, 4)); } });
        else {
          const ring = s.at.slice().sort((a, b) => a[0] - b[0]);
          ring.forEach(([g, c], k) => {
            const prev = ring[(k + ring.length - 1) % ring.length][0], b = gapDeg(g), a = b - (((g - prev + n) % n || n) * 360) / n, col = f === 4 ? 'paper' : COL[c];
            bands.append(K.path(arc(a + 3.5, b - (f === 4 ? 3.5 : 0.5), RP), 'none', { stroke: col, 'stroke-width': 50 }), K.line(...at(b, f === 4 ? RP + 27 : RP - 22), ...at(b, RS), f === 4 ? 'line' : col, 8));
          });
        }
        l.who.forEach((w, i) => { if (!w && !l.big?.some((b) => b.i === i)) bands.append(K.circle(...slotAt(i), 3.5, 'line')); });
        // A big order runs on past its first shop to the others that share it.
        l.big?.forEach((b, q) => {
          let g = b.i, left = Math.min(s.cp[q], gaps.length), steps = 0; for (;;) { if (gaps.includes(g)) left--; if (!left) break; g = (g + 1) % n; steps++; }
          const a = slotDeg(b.i), z = a + ((steps + 0.5) * 360) / n;
          bands.append(K.path(arc(a, Math.min(z, a + 359), 124), 'none', { stroke: 'butter-d', 'stroke-width': 6, 'stroke-linecap': 'round' }), K.line(...at(a, 110), ...at(a, 124), 'butter-d', 6));
          const [x, y] = at(a, 55); mid.append(K.rect(x - 21, y - 12, 42, 24, 'butter', 12), K.art('bread', x - 9, y, 18), K.text(x + 9, y, b.w, { size: 16, weight: 700, fill: 'on' }));
        });
        // Which way everyone walks.
        if (f !== 3) [-90, 90].forEach((a) => { const [x, y] = at(a + 24, 60), k = a < 0 ? 1 : -1; bands.append(K.path(arc(a - 24, a + 24, 60), 'none', { stroke: 'soft', 'stroke-width': 3, 'stroke-linecap': 'round' }), K.path(`M${x - 9 * k} ${y - 4 * k}L${x} ${y}L${x - 2 * k} ${y - 10 * k}`, 'none', { stroke: 'soft', 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })); });
        // Places where something can go.
        if (!over && !(f === 1 && gaps.length >= l.total)) {
          freeGaps(l, gaps).forEach((g) => { const [x, y] = gapAt(g), t = K.slot({ x, y, w: 42, h: 42, r: 21 }); t.append(K.line(-6, 0, 6, 0, 'soft', 3), K.line(0, -6, 0, 6, 'soft', 3)); gates.append(K.tap(t, () => act(f === 2 ? { o: g, c: brush } : { o: g }), f === 2 ? `Put a sign at place ${g + 1}` : `Open a shop at place ${g + 1}`)); });
        }
        (l.shut || []).forEach((g) => gates.append(K.g(...gapAt(g), K.el('g', { opacity: 0.55 }, ...shopPic('lilac')), K.line(-20, -10, 20, 16, 'peach-d', 7), K.line(20, -10, -20, 16, 'peach-d', 7))));
        s.at.forEach(([g, c], k) => {
          const p = K.g(...gapAt(g), ...(f === 2 ? signPic(c) : shopPic(f === 4 ? 'lilac' : COL[c], load[k], load[k] > limit))); p.gap = g; shops.append(p);
          if (f === 3 && baked.part[k]) p.append(K.rect(9, 12, 26, 20, 'butter', 10, { stroke: 'butter-d', 'stroke-width': 1.5 }), K.text(22, 22, baked.part[k], { size: 14, weight: 700, fill: 'on' }));
          if (l.close && !over && gaps.length > 1) { p.append(K.circle(22, -20, 10, 'paper', { stroke: 'line', 'stroke-width': 1.5 }), K.path('M18.500-23.500l7 7M25.500-23.500l-7 7', 'none', { stroke: 'on', 'stroke-width': 2.6, 'stroke-linecap': 'round' })); K.tap(p, () => act({ x: g }), `Close the shop at place ${g + 1}`); }
        });

        if (f === 0) {
          const left = l.k - gaps.length, all = left === l.k;
          for (let k = 0; k < left; k++) top.append(K.g(180 + (k - (left - 1) / 2) * 62, 42, ...shopPic(COL[gaps.length + k])));
          mid.append(K.text(CX, CY - 8, all ? sum(l.who) : Math.max(...load), { size: 40, weight: 700 }), K.text(CX, CY + 24, all ? 'people' : 'at the busiest', { size: 15, fill: 'soft', w: 88, lines: 1 }));
        }
        if (f === 1) {
          const left = s.all ? 0 : l.total - gaps.length; for (let k = 0; k < left; k++) top.append(K.g(70 + k * 58, 42, ...shopPic(COL[4 - k])));
          top.append(K.text(left ? 246 : 180, 40, `Up to ${l.cap} in each`, { size: 22, weight: 700 }));
          if (!over) mid.append(K.btn({ x: CX, y: CY, w: 100, h: 62, label: 'Share all out again', fill: 'paper', size: 16, on: () => act({ all: 1 }) }));
          else mid.append(K.text(CX, CY - 8, s.cost, { size: 40, weight: 700 }), K.text(CX, CY + 24, 'moved', { size: 16, fill: 'soft' }));
        }
        if (f === 2) {
          const own = signsOf(l, s.at), now = shares(l, own), then = l.off >= 0 ? shares(l, own, l.off) : null, w = (340 - (l.want.length - 1) * 8) / l.want.length;
          l.want.forEach((want, c) => {
            const t = K.tile({ x: 10 + w / 2 + c * (w + 8), y: 40, w, h: 60, fill: COL[c], mark: c === brush && !over ? 'pick' : undefined }), mx = -w / 2 + 48 + (w - 52) / 2, ok = now[c] === want && (!then || then[c] === l.then[c]);
            t.append(K.rect(-w / 2 + 6, -21, 40, 42, 'paper', 9), K.art(GOODS[c], -w / 2 + 26, 0, 32), K.text(mx, then ? -12 : 0, then ? `now ${now[c]}/${want}` : `${now[c]} of ${want}`, { size: then ? 15 : 19, weight: 700, fill: 'on', w: w - 52, lines: 1 }));
            if (then) t.append(K.text(mx, 12, c === l.off ? 'then shut' : `then ${then[c]}/${l.then[c]}`, { size: 15, weight: 600, fill: 'on', w: w - 52, lines: 1 }));
            if (ok) t.append(...tick(-w / 2 + 9, -24));
            top.append(over ? t : K.tap(t, () => { brush = c; K.sfx('tap'); paint(s); }, `Signs for shop ${c + 1}`));
          });
          // Where each of its people would go once that shop has shut.
          if (then) { const next = serve(n, s.at.filter((a) => a[1] !== l.off).map((a) => a[0])), rest = s.at.filter((a) => a[1] !== l.off); using.forEach((g, i) => { if (s.at.find((a) => a[0] === g)[1] === l.off) mid.append(K.circle(...at(slotDeg(i), RP + 27), 7, COL[rest[next[i]][1]], { stroke: 'soft', 'stroke-width': 2 })); }); }
          mid.append(K.text(CX, CY - 9, l.signs - s.used, { size: 38, weight: 700 }), K.text(CX, CY + 22, l.signs - s.used === 1 ? 'sign left' : 'signs left', { size: 15, fill: 'soft' }));
        }
        if (f === 3) {
          mid.append(K.text(CX, CY - 7, l.cap, { size: 30, weight: 700 }), K.text(CX, CY + 15, 'a shop', { size: 14, fill: 'soft' }));
          top.append(K.circle(38, 40, 21, 'butter'), K.person(l.face + l.big[0].i, 38, 41, 34), K.text(66, 40, 'share order', { size: 17, anchor: 'start' }), K.rect(196, 19, 42, 42, 'well', 21, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 6' }), K.line(211, 40, 223, 40, 'soft', 3), K.line(217, 34, 217, 46, 'soft', 3), K.text(248, 40, 'new shop', { size: 17, anchor: 'start' }));
        }
        if (f === 4) {
          const w = (340 - (l.errands.length - 1) * 6) / l.errands.length;
          l.errands.forEach((e, k) => {
            const c = K.g(10 + w / 2 + k * (w + 6), 40, K.rect(-w / 2, -26, w, 60, 'paper-d', 12), K.rect(-w / 2, -30, w, 60, 'paper', 12)), few = w > 100 ? 40 : 32, x = -w / 2 + few / 2 + 8, mx = (x + few / 2 + w / 2) / 2; top.append(c);
            c.append(K.g(x, 0, ...parcel(e.c, e.p, few)), K.text(mx, gaps.length ? -11 : 0, `×${e.t}`, { size: 19, weight: 700, fill: 'on' }));
            const m = gaps.length ? stops(l, s.order, gaps, e) : 0; for (let j = 0; j < m; j++) c.append(scaled(mx + (j - (m - 1) / 2) * 13, 13, 0.25, shopPic(m > 1 ? 'rose' : 'sage')));
          });
          const sorter = (m, y, kids, name) => { const t = K.tile({ x: CX, y, w: 96, h: 42, fill: 'paper', mark: s.by === m ? 'pick' : undefined, r: 14 }); t.append(...kids); mid.append(over ? t : K.tap(t, () => act({ by: m }), name)); };
          sorter('c', CY - 25, PCOL.map((c, k) => K.rect(-37 + k * 26, -11, 22, 22, c, 6, { stroke: `${c}-d`, 'stroke-width': 1.5 })), 'Sort by colour'); sorter('p', CY + 25, PART.map((p, k) => K.art(p, -26 + k * 26, 0, 25)), 'Sort by picture');
          s.order.forEach((it, i) => crowd[it].at(...slotAt(i)));
          top.append(K.text(46, 428, `Each holds ${l.cap}`, { size: 16, fill: 'soft', w: 64 }));
          const left = l.k - gaps.length; if (left) top.append(scaled(302, 430, 0.8, shopPic('lilac')), K.text(334, 430, `×${left}`, { size: 18, weight: 700 }));
        }
      }
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          const { over, won } = job.status(l, s);
          if (a.by) { K.sfx('whoosh'); await Promise.all(s.order.map((it, i) => crowd[it].move(...slotAt(i), 420))); paint(s); return undefined; }
          const was = users(l, prev), now = users(l, s), moved = l.who.map((_, i) => i).filter((i) => was[i] !== now[i] && f !== 4);
          K.sfx(over && !won ? 'no' : over ? 'good' : 'place'); paint(s);
          const fresher = [...shops.children].filter((p) => p.gap === a.o || a.h !== undefined);
          if (f === 1) K.float(stage, CX, CY - 40, `+${s.cost - prev.cost}`);
          await Promise.all([...moved.map((i) => crowd[i].pop(260)), ...fresher.map((p) => p.pop(260)), a.h !== undefined ? crowd[l.big[a.h].i].pop(260) : K.wait(120)]);
          if (over) await K.wait(420);
          return undefined;
        },
        where(s, a) {
          if (a.all) return [{ tap: [CX, CY] }];
          if (a.h !== undefined) return [{ tap: slotAt(l.big[a.h].i) }];
          if (a.by) return [{ tap: [CX, a.by === 'c' ? CY - 25 : CY + 25] }];
          if (f === 2) { const w = (340 - (l.want.length - 1) * 8) / l.want.length; return [{ tap: [10 + w / 2 + a.c * (w + 8), 40] }, { tap: gapAt(a.o) }]; }
          return [{ tap: gapAt(a.o ?? a.x) }];
        },
      };
    },
  };
  ODD.job(job);
}
})();
(() => {
// Sandwich Line: steps from top to bottom, minutes from left to right. Whatever you do, watch the flag.
{
  const { ODD } = globalThis;
  const PICS = { 2: ['bread', 'pot'], 3: ['bread', 'pot', 'parcel'], 4: ['bread', 'jar', 'pot', 'parcel'], 5: ['bread', 'jar', 'spoon', 'pot', 'parcel'] };
  const sum = (a) => a.reduce((x, y) => x + y, 0), upTo = (n) => [...Array(n).keys()], bump = (a, i) => a.map((x, j) => (j === i ? x + 1 : x));
  const memo = new Map();
  const once = (key, make) => { if (!memo.has(key)) { if (memo.size > 8000) memo.clear(); memo.set(key, make()); } return memo.get(key); };

  // 1. n sandwiches through the steps, each step with its own number of cooks. Whoever is free first takes the next one.
  const flow = (m, h, n) => {
    const ready = Array(n).fill(0), rows = m.map((mins, i) => { const free = Array(h[i]).fill(0); return ready.map((r, j) => { const lane = free.indexOf(Math.min(...free)), from = Math.max(r, free[lane]); ready[j] = free[lane] = from + mins; return { from, to: from + mins, lane }; }); });
    return { rows, end: Math.max(...ready) };
  };
  // 2. What is left of a step after one machine. 99 does away with the step, 1 cannot be hurried.
  const SLOTS = { 1: 0, 2: 2, 3: 2, 5: 1, 99: 1 };
  const cut = (t, d) => (d === 99 ? 0 : t / d);
  // 3. The least waiting still to come with r people in line.
  const waits = (l, r) => (r === 0 ? 0 : once(`w${l.warm}|${l.each}|${r}`, () => Math.min(...upTo(r).map((k) => r * (l.warm + (k + 1) * l.each) + waits(l, r - k - 1)))));
  // 4. Pieces are staircases. No two may use the same step in the same minute, and nothing waits between steps.
  const long = (p) => sum(p.m), endOf = (l, at) => Math.max(0, ...at.map((t, k) => (t === null ? 0 : t + long(l.jobs[k]))));
  const fits = (l, at, k, t) => at.every((u, q) => {
    if (u === null || q === k) return true;
    let a = t, b = u; return l.jobs[k].m.every((x, i) => { const y = l.jobs[q].m[i], ok = a + x <= b || b + y <= a; a += x; b += y; return ok; });
  });
  const firstFit = (l, at, k) => { let t = 0; while (!fits(l, at, k, t)) t++; return t; };
  const pack = (l, at) => once(`p${l.jobs.map((p) => p.m.join('')).join()}|${at}`, () => {
    const rest = upTo(l.jobs.length).filter((k) => at[k] === null); if (!rest.length) return { end: endOf(l, at), plan: [] };
    let top = { end: Infinity }; const tried = new Set();
    for (const k of rest) {
      const kind = l.jobs[k].m.join(); if (tried.has(kind)) continue; tried.add(kind);
      const t = firstFit(l, at, k), b = pack(l, at.map((u, q) => (q === k ? t : u))); if (b.end < top.end) top = { end: b.end, plan: [{ k, t }, ...b.plan] };
    }
    return top;
  });
  // 5. A step cannot let go of a sandwich until the next step, or a tray before it, has room.
  const chain = (p, b) => {
    const S = p.length, n = p[0].length, rows = p.map(() => []);
    for (let j = 0; j < n; j++) for (let i = 0; i < S; i++) {
      const from = Math.max(i ? rows[i - 1][j].out : 0, j ? rows[i][j - 1].out : 0), to = from + p[i][j];
      rows[i].push({ from, to, out: i < S - 1 && j - b[i] - 1 >= 0 ? Math.max(to, rows[i + 1][j - b[i] - 1].out) : to });
    }
    return { rows, end: rows[S - 1][n - 1].out };
  };

  const quick = (p, b) => { const out = p.map(() => []); for (let j = 0; j < p[0].length; j++) for (let i = 0; i < p.length; i++) { const to = Math.max(i ? out[i - 1][j] : 0, j ? out[i][j - 1] : 0) + p[i][j]; out[i][j] = i < p.length - 1 && j > b[i] ? Math.max(to, out[i + 1][j - b[i] - 1]) : to; } return out[p.length - 1][p[0].length - 1]; };
  const shareOut = (k, places) => (places === 1 ? [[k]] : upTo(k + 1).flatMap((x) => shareOut(k - x, places - 1).map((r) => [x, ...r])));

  const now = (l, s) => (l.facet === 0 ? flow(l.m, s.h, l.n).end : l.facet === 1 ? sum(s.t) : l.facet === 2 ? s.sum : l.facet === 3 ? endOf(l, s.at) : chain(l.p, s.b).end);
  // The best result still within reach from here, by trying everything that is left.
  const reach = (l, s) => {
    if (l.facet === 2) return s.sum + waits(l, l.n - s.done);
    if (l.facet === 3) return pack(l, s.at).end;
    return once(`${l.facet}|${l.m || l.p.join(';')}|${l.d}|${s.h || s.t || s.b}|${s.used}|${s.left}`, () => (s.left ? Math.min(...options(l, s).map((a) => reach(l, job.act(l, s, a)))) : now(l, s)));
  };
  const options = (l, s) => (l.facet === 0 ? upTo(l.m.length) : l.facet === 1 ? upTo(l.m.length).filter((i) => s.used[i] < SLOTS[l.d[i]]) : l.facet === 2 ? upTo(l.n).filter((i) => i >= s.done) : upTo(l.p.length - 1));
  // How often blind tapping would still end with three coins.
  const luck = (l, s = job.init(l)) => { if (reach(l, s) > l.par) return 0; const a = job.status(l, s).over ? [] : options(l, s); return a.length ? sum(a.map((x) => luck(l, job.act(l, s, x)))) / a.length : 1; };

  const job = {
    id: 'line',
    facets: [
      { nudge: 'Look for the row that never gets a rest.', aha: (l, s) => `From ${flow(l.m, l.h, l.n).end} minutes to ${now(l, s)}. The slowest row sets the pace for all the others.`,
        term: 'Bottleneck', idea: 'A line runs at the pace of its slowest step. Speeding up any other step only builds a pile or adds idle time. Fix the slowest one, then look again, because the slowest is now somewhere else.',
        formula: 'throughput = min over steps (workers ÷ time each)', use: 'More web servers change nothing while the database is the limit. The same goes for a job queue whose workers all wait on one slow service.',
        breaks: 'You added capacity and the total did not move. Find the step that is always busy with work piling up in front of it, and measure that one first.' },
      { nudge: 'Half of a lot beats all of a little.', aha: (l, s) => `${sum(l.m)} minutes became ${ODD_NUM(now(l, s))}. No machine can save more than its own step takes.`,
        term: 'Amdahl’s law', idea: 'Making one part faster saves at most the time that part takes. If a step is a tenth of the total, even an instant version saves only a tenth. Work on the biggest share, then measure again.',
        formula: 'speed-up = 1 ÷ ((1 − p) + p ÷ s)', use: 'Choosing what to optimise from a profile. It is also why 64 cores rarely make a job 64 times faster: the part that cannot be split sets the limit.',
        breaks: 'A function became ten times faster and nobody noticed. Check its share of the total time in a profile before you touch it.' },
      { nudge: 'Every warm-up holds up all the people still in line.', aha: (l, s) => `${s.sets.length} ${s.sets.length === 1 ? 'warm-up' : 'warm-ups'}, ${s.sum} minutes of waiting. Each one held up everybody still in line.`,
        term: 'Batching', idea: 'A fixed cost is shared by everything in the batch, but each item waits for the whole batch. Tiny batches pay the fixed cost again and again. Huge ones make everybody wait.',
        formula: 'batch time = set-up + k × time each', use: 'Many inserts in one transaction, Kafka producers that linger a few milliseconds to fill a batch, and model servers that group requests on a GPU.',
        breaks: 'Requests are slow when traffic is low, because a batch waits to fill up. Check that it is sent after a time limit as well as at a full size.' },
      { nudge: 'The next one can start before the last one is done.', aha: (l, s) => (now(l, s) < sum(l.jobs.map(long)) ? `Done in ${now(l, s)} minutes. One after another takes ${sum(l.jobs.map(long))}.` : 'Done, one after another. Starting the next one early would save time.'),
        term: 'Pipelining', idea: 'Start the next item while the first is still in a later step. No single item gets faster, but one comes out at every beat of the slowest step instead of after a full round.',
        formula: 'total = first + (n − 1) × slowest, for equal items', use: 'Processors overlap instructions this way. Redis pipelining sends the next command before the last reply is back, and video apps decode one frame while drawing another.',
        breaks: 'Uneven steps leave gaps, and an item that needs the result of the one before it has to wait. Look for the stage with the longest time, then for such stalls.' },
      { nudge: 'Look for full hands. A tray below them lets them carry on.', aha: (l, s) => `From ${chain(l.p, l.p.slice(1).map(() => 0)).end} minutes to ${now(l, s)}. Trays soak up a spill before it stops everyone.`,
        term: 'Buffers', idea: 'When steps vary, a stop in one blocks the step before it and starves the step after. A small store between them hides the stop. It smooths hiccups, but the slowest step still sets the average pace.',
        formula: 'time in buffer = items waiting ÷ throughput', use: 'Message queues between services, the seconds a video player loads ahead, and bounded channels between producers and consumers.',
        breaks: 'A buffer that is always full only adds delay, as in network bufferbloat. Find the slow step behind it, and give every buffer a size limit.' },
    ],
    goal: (l) => [`Place ${l.left} helpers. Bring the flag back to the dashed line.`, `One sandwich, ${l.left} machines. Bring the flag back to the dashed line.`, 'Tap the last guest of each batch. Keep the total waiting low.',
      `Food cannot wait between steps. Finish all ${l.jobs?.length} by the dashed line.`, `Place ${l.left} trays. Bring the flag back to the dashed line.`][l.facet],

    make(rng, f, step) { for (;;) { const l = this.draft(rng, f, step); if (l) return l; } },
    // One attempt at a level. Null when the obvious way works, or luck would do.
    draft(rng, f, step) {
      const l = { facet: f, step, face: rng.int(0, 90) }, S = [3, 4, 4, 5][step], lucky = (f === 1 ? [0.5, 0.2, 0.15, 0.1] : [0.5, 0.12, 0.1, 0.09])[step];
      if (f === 0) {
        l.n = 6; l.left = [2, 3, 4, 4][step]; l.m = upTo(S).map(() => rng.int(2, 6)); l.h = Array(S).fill(1);
        // The longest job has two cooks already, so it only looks like the slow one.
        if (step > 1) { const i = rng.int(0, S - 1); l.m[i] = rng.int(7, 8); l.h[i] = 2; if (Math.max(...l.m.map((x, j) => (j === i ? 0 : x))) <= l.m[i] / 2) return null; }
        l.par = reach(l, this.init(l)); const from = now(l, this.init(l)); l.near = l.par + Math.max(1, Math.round(l.par * 0.1));
        let h = l.h; for (let k = 0; k < l.left; k++) { const pace = l.m.map((x, i) => x / h[i]); h = bump(h, pace.indexOf(Math.max(...pace))); }
        if (l.par > from * 0.82 || flow(l.m, h, l.n).end > l.par) return null;
        if (step && upTo(S).some((i) => flow(l.m, l.h.map((x, j) => (i === j ? x + l.left : x)), l.n).end <= l.par)) return null;
      }
      if (f === 1) {
        l.left = [2, 3, 3, 4][step]; const kinds = rng.shuffle([[2, 3, 5], [2, 2, 3, 99], [2, 3, 5, 99], [1, 2, 2, 3, 99]][step]);
        l.d = kinds; l.m = kinds.map((d) => rng.pick({ 1: [5, 7, 9], 2: [8, 12, 16, 20], 3: [9, 18], 5: [5, 10], 99: [2, 3, 4, 5, 6] }[d]));
        l.par = reach(l, this.init(l)); l.near = l.par + Math.max(1, l.par * 0.1);
        if (new Set(l.m).size < S - 1) return null;
        // Going for the longest step on the label every time must not be enough either.
        if (step > 1) { let s = this.init(l); while (s.left) { const o = options(l, s), i = o.sort((a, b) => l.m[b] - l.m[a])[0]; s = this.act(l, s, i); } if (now(l, s) <= l.par) return null; }
      }
      if (f === 2) {
        l.n = [4, 6, 7, 9][step]; l.warm = rng.int(2, [3, 5, 6, 6][step]); l.each = rng.int(1, 2); l.par = waits(l, l.n); l.near = Math.round(l.par * 1.06) + 1; l.last = 0;
        const go = (sizes) => { let r = l.n, t = 0; for (const k of sizes) { if (!r) break; const q = Math.min(k, r); t += r * (l.warm + q * l.each); r -= q; } return t; };
        const same = upTo(l.n).filter((k) => go(Array(l.n).fill(k + 1)) <= l.par);
        if (same.some((k) => k === 0 || k === l.n - 1) || (step > 1 && same.length)) return null;
        let r = l.n; while (r) { const k = upTo(r).find((q) => r * (l.warm + (q + 1) * l.each) + waits(l, r - q - 1) === waits(l, r)) + 1; l.last += l.warm + k * l.each; r -= k; }
      }
      if (f === 3) {
        const rows = step ? 3 : 2, piece = (a, b) => { const m = upTo(rows).map(() => rng.int(1, 3)); return sum(m) >= a && sum(m) <= b ? m : piece(a, b); };
        const kinds = step < 2 ? [piece(4, 5)] : step === 2 ? [piece(4, 5), piece(4, 5)] : upTo(5).map(() => piece(3, 5));
        l.jobs = [[0, 0, 0], [0, 0, 0, 0], [0, 0, 1, 1], [0, 1, 2, 3, 4]][step].map((k, i) => ({ m: kinds[k], c: step === 2 ? k * 3 + 1 : i }));
        const none = l.jobs.map(() => null), all = sum(l.jobs.map(long)); if (all > 20 || new Set(kinds.map(String)).size < kinds.length || Math.max(...kinds[0]) < 2) return null;
        // How soon one piece can follow another, then every order of the pieces.
        const wait = l.jobs.map((_, j) => l.jobs.map((_, k) => { let t = 1; while (j !== k && !fits(l, none.map((u, q) => (q === j ? 0 : null)), k, t)) t++; return t; })), totals = [];
        const line = (left, last, t) => { if (!left.length) totals.push(t + long(l.jobs[last])); left.forEach((k) => line(left.filter((q) => q !== k), k, last === null ? 0 : t + wait[last][k])); }; line(upTo(l.jobs.length), null, 0);
        l.par = Math.min(...totals); l.near = l.par + 1; if (l.par > all * 0.8) return null;
        // Packed tight in the order they lie on the table must still be too slow, and few orders may do.
        if (step > 1 && (totals[0] <= l.par || totals.filter((t) => t === l.par).length / totals.length > [0, 0, 0.4, 0.25][step])) return null;
      }
      if (f === 4) {
        const n = 7, B = [2, 3, 4, 4][step]; l.left = B; l.p = upTo(S).map(() => Array(n).fill(rng.int(2, 3))); l.spill = [];
        while (l.spill.length < [3, 4, 4, 5][step]) { const i = rng.int(0, S - 1), j = rng.int(0, n - 1); if (l.spill.some((x) => x[0] === i && x[1] === j)) continue; l.p[i][j] += rng.int(6, 9); l.spill.push([i, j]); }
        // Every way to share out the trays, and how often blind tapping would end there.
        const ends = shareOut(B, S - 1).map((g) => [quick(l.p, g), [B, ...g].map((x) => [1, 1, 2, 6, 24][x]).reduce((x, y) => x / y) / (S - 1) ** B]);
        l.par = Math.min(...ends.map((e) => e[0])); l.near = l.par + Math.max(1, Math.round(l.par * 0.05));
        return l.par > now(l, this.init(l)) - 4 || sum(ends.map((e) => (e[0] === l.par ? e[1] : 0))) > [0.3, 0.12, 0.1, 0.09][step] || (step && now(l, { b: upTo(S - 1).map((g) => upTo(B).filter((k) => k % (S - 1) === g).length) }) <= l.par) ? null : l;
      }
      if (step && ODD.runLevel(this, l, this.naive(l)).status.tips === 3) return null;
      return f !== 3 && luck(l) > lucky ? null : l;
    },
    init: (l) => [() => ({ h: l.h.slice(), left: l.left }), () => ({ t: l.m.slice(), used: l.m.map(() => 0), left: l.left }), () => ({ done: 0, t: 0, sum: 0, sets: [] }), () => ({ at: l.jobs.map(() => null) }), () => ({ b: l.p.slice(1).map(() => 0), left: l.left })][l.facet](),

    // Actions: the row to help, the row for a machine, the last guest of the batch, { k: piece, t: minute }, or the gap for a tray.
    act(l, s, a) {
      const f = l.facet;
      if (f === 3) {
        if (!a || s.at[a.k] !== null || !Number.isInteger(a.t) || a.t < 0 || a.t > endOf(l, s.at) || !fits(l, s.at, a.k, a.t)) return s;
        return { at: s.at.map((t, k) => (k === a.k ? a.t : t)) };
      }
      if (typeof a !== 'number' || (f !== 2 && !s.left) || !options(l, s).includes(a)) return s;
      if (f === 0) return { h: bump(s.h, a), left: s.left - 1 };
      if (f === 1) return { t: s.t.map((x, i) => (i === a ? cut(x, l.d[i]) : x)), used: bump(s.used, a), left: s.left - 1 };
      if (f === 4) return { b: bump(s.b, a), left: s.left - 1 };
      const k = a - s.done + 1, mins = l.warm + k * l.each;
      return { done: a + 1, t: s.t + mins, sum: s.sum + (l.n - s.done) * mins, sets: [...s.sets, k] };
    },
    status(l, s) {
      const over = l.facet === 2 ? s.done === l.n : l.facet === 3 ? s.at.every((t) => t !== null) : s.left === 0, best = reach(l, s), x = ODD_NUM(now(l, s));
      return { over, won: over, tips: best <= l.par ? 3 : best <= l.near ? 2 : 1, text: l.facet === 2 ? `${x} min of waiting, best is ${l.par}` : `${x} min, best is ${ODD_NUM(l.par)}` };
    },
    solve(l, s = this.init(l)) {
      if (reach(l, s) > l.par) return null;
      if (l.facet === 3) return pack(l, s.at).plan;
      const moves = [];
      while (!this.status(l, s).over) { const a = options(l, s).find((x) => reach(l, this.act(l, s, x)) <= l.par); moves.push(a); s = this.act(l, s, a); }
      return moves;
    },
    // The obvious way: help from the top down, buy the strongest machine, fill the press, one sandwich after another, a tray in every gap.
    naive(l) {
      const f = l.facet;
      if (f === 0) return upTo(l.left).map((k) => k % l.m.length);
      if (f === 2) return [l.n - 1];
      if (f === 3) { let t = 0; return l.jobs.map((p, k) => { const a = { k, t }; t += long(p); return a; }); }
      if (f === 4) return upTo(l.left).map((k) => k % (l.p.length - 1));
      const moves = []; let s = this.init(l);
      while (s.left) { const a = options(l, s).sort((x, y) => l.d[y] - l.d[x] || x - y)[0]; moves.push(a); s = this.act(l, s, a); }
      return moves;
    },

    view(K, stage, l, act) {
      const f = l.facet, S = f === 3 ? l.jobs[0].m.length : f === 4 ? l.p.length : f === 2 ? l.n : l.m.length, pics = PICS[S], tint = (j) => (f === 4 ? ['sky', 'sage', 'butter', 'peach', 'lilac'][j % 5] : K.PASTELS[(j * 5 + 4) % 6]); // rose means full hands there
      const X0 = f === 3 ? 66 : f === 2 ? 76 : 100, W = 342 - X0, TOP = f === 3 ? 62 : f === 2 ? 84 : 96;
      const whole = f === 0 ? flow(l.m, l.h, l.n).end : f === 1 ? sum(l.m) : f === 3 ? sum(l.jobs.map(long)) : f === 4 ? chain(l.p, l.p.slice(1).map(() => 0)).end : 0;
      const back = K.g(), left = K.g(), work = K.g(), hand = K.g(), marks = K.g(), goal = K.g(); stage.append(back, ...(f === 1 ? [goal] : []), left, work, hand, ...(f === 1 ? [] : [goal]), marks); // numbers stay readable over the dashed line
      [left, work, goal, marks].forEach((g) => g.setAttribute('pointer-events', 'none')); if (f < 3 || f === 4) hand.setAttribute('pointer-events', 'none');
      const RH = f === 3 ? 168 / S : f === 2 ? Math.min(84, 342 / S) : f === 4 ? { 3: 66, 4: 48, 5: 33 }[S] : 318 / S, GAP = f === 4 ? { 3: 58, 4: 42, 5: 38 }[S] : 0, rowY = (i) => TOP + i * (RH + GAP), FOOT = rowY(S - 1) + RH, U = f === 2 ? 0 : W / whole;

      // Blocks that slide to their new place when the plan changes.
      const pieces = new Map(); let seen = new Set();
      const put = (id, x, y, w, h, fill, slow, ...more) => {
        let b = pieces.get(id); if (!b) { b = K.g(x, y); work.append(b); pieces.set(id, b); }
        K.clear(b); if (w > 0.5) b.append(K.rect(0, 0, w, h, `${fill}-d`, Math.min(7, w / 3)), K.rect(0, 0, w, h - Math.min(5, h / 4), fill, Math.min(7, w / 3)), ...more.filter(Boolean)); seen.add(id);
        return slow ? b.move(x, y, 340) : b.at(x, y);
      };
      const sweep = () => { for (const [id, b] of pieces) if (!seen.has(id)) { b.remove(); pieces.delete(id); } seen = new Set(); };
      const cog = (x, y, k = 1) => K.el('g', { transform: `translate(${x} ${y}) scale(${k})` }, ...[0, 45, 90, 135].map((a) => K.rect(-4, -20, 8, 40, 'lilac-d', 2, { transform: `rotate(${a})` })), K.circle(0, 0, 15, 'lilac'), K.circle(0, 0, 5.5, 'stage'));
      const tray = (x, y, w = 58) => [K.rect(x - w / 2, y - 2, w, 7, 'lilac-d', 3.5), K.rect(x - w / 2, y - 5, w, 7, 'lilac', 3.5)];

      // The flag stands where the work ends. The dashed line is where it could be.
      const flag = K.g(); let pole = null;
      if (f !== 2) {
        const px = X0 + l.par * U, high = TOP - 6; goal.append(K.line(px, high, px, FOOT + 4, 'good', 3, { 'stroke-dasharray': '2 8' })); marks.append(K.text(Math.min(px, 330), FOOT + 18, 'best', { size: 15, fill: 'soft' }), flag);
        pole = (mins, slow) => { K.clear(flag); const x = X0 + mins * U, side = x < 150 ? 1 : -1; flag.append(K.line(0, high - 26, 0, FOOT + 4, 'soft', 3), K.path(side < 0 ? `M0 ${high - 28}H-72l8 13-8 13H0Z` : `M0 ${high - 28}H72l-8 13 8 13H0Z`, 'butter'), K.text(side * 31, high - 15, `${ODD_NUM(mins)} min`, { size: 16, weight: 700, fill: 'on' })); return slow ? flag.move(x, 0, 340) : flag.at(x, 0); };
      }

      // Rows you can touch, and what stands on the left of each.
      if (f < 2) upTo(S).forEach((i) => back.append(K.tap(K.g(180, rowY(i) + RH / 2, K.rect(-170, -RH / 2 + 3, 340, RH - 6, 'well', 14)), () => act(i), f ? `Put a machine on step ${i + 1}` : `Add a helper to step ${i + 1}`)));
      if (f === 2) upTo(S).forEach((i) => back.append(K.tap(K.g(180, rowY(i) + RH / 2, K.rect(-170, -RH / 2 + 2, 340, RH - 4, 'well', 10)), () => act(i), `Fill the press up to guest ${i + 1}`)));
      if (f === 4) upTo(S).forEach((i) => {
        back.append(K.rect(10, rowY(i), 340, RH, 'well', 10));
        if (i < S - 1) back.append(K.tap(K.g(180, rowY(i) + RH + GAP / 2, K.rect(-170, -GAP / 2 + 2, 340, GAP - 4, 'stage', 10, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 6' })), () => act(i), `Put a tray below step ${i + 1}`));
      });

      const cooks = (i, h, x, y, size) => { const d = h > 1 ? Math.min(12, 18 / (h - 1)) : 0; return upTo(h).map((k) => K.person(l.face + i * 7 + k * 3, x + (k - (h - 1) / 2) * d, y, size)); };
      const helper = (k) => [180 + (k - (l.left - 1) / 2) * 54, 36];
      const FRACTION = { 2: 'half', 3: 'a third', 5: 'a fifth', 99: 'gone' };

      const paint = {
        0(s, slow) {
          const run = flow(l.m, s.h, l.n), going = []; K.clear(left); K.clear(hand);
          upTo(S).forEach((i) => {
            const y = rowY(i) + RH / 2, tall = RH > 90, lane = (RH - 16) / s.h[i];
            left.append(K.rect(14, y - RH / 2 + 7, 80, RH - 14, 'paper', 11), K.art(pics[i], tall ? 54 : 33, tall ? y - 20 : y, tall ? 40 : 32), ...cooks(i, s.h[i], tall ? 54 : 69, tall ? y + 21 : y, tall ? 38 : s.h[i] > 1 ? 30 : 34));
            run.rows[i].forEach((b, j) => going.push(put(`${i},${j}`, X0 + b.from * U + 0.8, rowY(i) + 9 + b.lane * lane, (b.to - b.from) * U - 1.6, lane - 3, tint(j), slow)));
          });
          for (let k = l.left - s.left; k < l.left; k++) hand.append(K.person(l.face + 50 + k * 3, ...helper(k), 48));
          sweep(); going.push(pole(run.end, slow)); return Promise.all(going);
        },
        1(s, slow) {
          let x = X0; const going = []; K.clear(left); K.clear(hand);
          upTo(S).forEach((i) => {
            const y = rowY(i) + RH / 2, d = l.d[i], w = s.t[i] * U, tall = RH > 90, h = Math.min(RH - 20, 64);
            left.append(K.rect(14, y - RH / 2 + 7, 80, RH - 14, 'paper', 11), K.art(pics[i], tall ? 54 : 32, tall ? y - 24 : y, tall ? 40 : 31));
            const cx = tall ? 54 : 70, cy = tall ? y + 16 : y - 10;
            if (d === 1) left.append(K.art('lock', cx, y, 32));
            else {
              left.append(K.text(cx, cy, FRACTION[d], { size: 15, weight: 700, fill: 'on', w: tall ? 70 : 47, lines: 1 }));
              const many = SLOTS[d]; upTo(many).forEach((k) => left.append(k < s.used[i] ? cog(cx + (k - (many - 1) / 2) * 21, cy + 20, 0.46) : K.circle(cx + (k - (many - 1) / 2) * 21, cy + 20, 7.5, 'none', { stroke: 'soft', 'stroke-width': 2, 'stroke-dasharray': '3 3' })));
            }
            const inside = w > 30, tag = K.text(inside ? w / 2 : w + 16, h / 2 - 2, ODD_NUM(s.t[i]), { size: 17, weight: 700, fill: inside ? 'on' : 'ink' });
            going.push(put(`${i}`, x, y - h / 2, Math.max(w, 0), h, tint(i), slow, tag)); x += w;
          });
          upTo(s.left).forEach((k) => hand.append(cog(180 + (k - (s.left - 1) / 2) * 50, 36, 1))); sweep(); going.push(pole(sum(s.t), slow)); return Promise.all(going);
        },
        2(s) {
          const u = (W - 40) / Math.max(l.last * 1.15, s.t); K.clear(left); K.clear(hand); K.clear(work);
          let i = 0; const batch = s.sets.flatMap((k, q) => Array(k).fill(q));
          for (; i < l.n; i++) {
            const y = rowY(i) + RH / 2, size = Math.min(RH - 2, 54), q = batch[i], h = RH - 8; let x = X0;
            left.append(K.rect(14, y - h / 2, 54, h, q === undefined ? 'paper' : tint(q), 9), K.person(l.face + i, 41, y, size));
            s.sets.slice(0, (q ?? 99) + 1).forEach((k) => { const a = l.warm * u, b = k * l.each * u; work.append(K.rect(x, y - h / 2, a, h, 'peach-d', 3), K.rect(x + a, y - h / 2, b, h, 'butter', 3)); x += a + b; });
            if (q === undefined) work.append(K.circle(328, y, Math.min(13, RH / 2 - 5), 'stage', { stroke: 'soft', 'stroke-width': 1.8, 'stroke-dasharray': '4 4' }), K.line(323, y, 333, y, 'soft', 2.6), K.line(328, y - 5, 328, y + 5, 'soft', 2.6));
            if (q !== undefined) work.append(K.art('sandwich', x + 17, y, Math.min(30, RH - 6)));
          }
          // What a batch costs, at the size it is drawn below.
          hand.append(K.rect(18, 16, 46, 13, 'lilac-d', 6), K.rect(18, 50, 46, 13, 'lilac', 6), K.art('sandwich', 41, 40, 27), K.rect(X0, 14, l.warm * u, 22, 'peach-d', 4), K.text(X0 + l.warm * u + 10, 25, `${l.warm} min to warm up`, { size: 16, anchor: 'start' }), K.rect(X0, 46, l.each * u, 22, 'butter', 4), K.text(X0 + l.each * u + 10, 57, `${l.each} min for each one`, { size: 16, anchor: 'start' }));
        },
        4(s, slow) {
          const run = chain(l.p, s.b), going = []; K.clear(left); K.clear(hand);
          upTo(S).forEach((i) => {
            const y = rowY(i), size = Math.min(RH - 3, 40);
            left.append(K.rect(13, y + 3, 82, RH - 6, 'paper', 9), K.art(pics[i], 34, y + RH / 2, size * 0.86), K.person(l.face + i * 7, 72, y + RH / 2, size));
            run.rows[i].forEach((b, j) => {
              const w = (b.to - b.from) * U - 1.6, h = RH - 8, spilt = l.spill.some((x) => x[0] === i && x[1] === j);
              if (b.out > b.to) going.push(put(`h${i},${j}`, X0 + b.to * U - 2, y + RH / 2 - 7, (b.out - b.to) * U, 14, 'rose', slow));
              going.push(put(`${i},${j}`, X0 + b.from * U + 0.8, y + 4, w, h, tint(j), slow, spilt && K.art('drop', w / 2, h / 2 - 1, Math.min(24, h - 6, w - 4))));
              if (i < S - 1 && run.rows[i + 1][j].from > b.out) { const deep = run.rows[i + 1].filter((c, q) => q < j && c.from > b.out).length; going.push(put(`t${i},${j}`, X0 + b.out * U, y + RH + (GAP - s.b[i] * 8) / 2 + deep * 8, (run.rows[i + 1][j].from - b.out) * U, 7, tint(j), slow)); }
            });
            if (i < S - 1) { const mid = y + RH + GAP / 2; if (s.b[i]) upTo(s.b[i]).forEach((k) => left.append(...tray(54, mid + (k - (s.b[i] - 1) / 2) * 9))); else left.append(K.line(48, mid, 60, mid, 'soft', 3), K.line(54, mid - 6, 54, mid + 6, 'soft', 3)); }
          });
          upTo(s.left).forEach((k) => hand.append(...tray(44 + (k % 2) * 66, 26 + Math.floor(k / 2) * 20)));
          hand.append(K.rect(188, 28, 26, 14, 'rose', 4), K.text(222, 35, 'hands full', { size: 16, anchor: 'start' }));
          sweep(); going.push(pole(run.end, slow)); return Promise.all(going);
        },
      };

      // Staircases: drag one onto the board, or tap it and then tap the minute it starts.
      let picked = null, live = null; const HOME = 272, homes = [], blocks = [];
      if (f === 3) {
        const spare = (336 - whole * U) / (l.jobs.length - 1); let x = 12;
        const board = K.g(0, 0, K.rect(X0 - 2, TOP, W + 6, 168, 'well', 10), ...upTo(whole + 1).map((t) => K.line(X0 + t * U, TOP + 4, X0 + t * U, TOP + 164, 'line', t % 5 ? 0.6 : 1.8))); back.append(board);
        upTo(S).forEach((i) => { left.append(K.rect(12, rowY(i) + 4, 46, RH - 8, 'paper', 10), K.art(pics[i], 35, rowY(i) + RH / 2, 36)); if (i) left.append(K.line(X0, rowY(i), X0 + W, rowY(i), 'line', 1.5)); });
        const go = (k, want) => {
          const end = endOf(l, live.at), t = Math.max(0, Math.min(end, want)), ok = (u) => u >= 0 && u <= end && fits(l, live.at, k, u), snug = (u) => ok(u) && (u === end || !ok(u - 1)), near = (test) => [0, -1, 1, -2, 2].map((d) => t + d).find(test);
          const u = near(snug) ?? near(ok); if (u === undefined) { K.sfx('no'); blocks[k].shake(); return false; }
          return act({ k, t: u });
        };
        K.tap(board, (e) => { if (picked === null) return; go(picked, e.clientX ? Math.floor((K.point(board, e)[0] - X0) / U) : firstFit(l, live.at, picked)); }, 'Start the chosen sandwich here');
        l.jobs.forEach((p, k) => {
          const b = K.g(), col = tint(p.c), wide = long(p) * U, widest = p.m.indexOf(Math.max(...p.m)); let off = 0; b.append(K.rect(0, 0, wide, 168, 'transparent', 0));
          p.m.forEach((m, i) => { if (i) b.append(K.line(off * U, i * RH - 14, off * U, i * RH + 14, `${col}-d`, 6)); off += m; }); off = 0;
          p.m.forEach((m, i) => { b.append(K.rect(off * U + 1, i * RH + 6, m * U - 2, RH - 12, `${col}-d`, 6), K.rect(off * U + 1, i * RH + 6, m * U - 2, RH - 17, col, 6, { class: 'top' })); if (i === widest && m > 1) b.append(K.art('sandwich', (off + m / 2) * U, i * RH + RH / 2 - 2, Math.min(32, m * U - 4))); off += m; });
          homes.push([x, HOME]); x += wide + spare; blocks.push(b); hand.append(b);
          K.drag(b, { label: `Sandwich ${k + 1}, ${p.m.join(' then ')} minutes`, zones: () => upTo(whole).map((t) => ({ id: t, x: X0 + t * U, y: TOP, w: U, h: RH })), onDrop: (t) => go(k, t), onTap: () => { picked = k; K.sfx('tap'); show(live); } });
        });
      }
      const show = (s, slow) => {
        live = s; if (picked === null || s.at[picked] !== null) { picked = s.at.indexOf(null); if (picked < 0) picked = null; }
        const going = blocks.map((b, k) => {
          const set = s.at[k] !== null, [x, y] = set ? [X0 + s.at[k] * U, TOP] : homes[k]; b.setAttribute('pointer-events', set ? 'none' : 'auto'); b.setAttribute('tabindex', set ? '-1' : '0');
          b.querySelectorAll('.top').forEach((r) => { if (k === picked) { r.setAttribute('stroke', K.c('ink')); r.setAttribute('stroke-width', 2.5); } else r.removeAttribute('stroke'); });
          return slow ? b.move(x, y, 260) : b.at(x, y);
        });
        going.push(pole(endOf(l, s.at), slow)); return Promise.all(going);
      };
      paint[3] = show;

      return {
        async draw(s, prev, a) {
          if (!prev) { paint[f](s); return undefined; }
          const { over } = job.status(l, s); K.sfx(over ? 'good' : 'place');
          if (f === 0) { const k = l.left - prev.left, p = K.g(...helper(k), K.person(l.face + 50 + k * 3, 0, 0, 48)); hand.children[0]?.remove(); marks.append(p); await p.move(66, rowY(a) + RH / 2, 260); p.remove(); }
          await paint[f](s, true);
          if (f === 2) await K.wait(200);
          if (over) { if (f !== 2) flag.pop(200); await K.wait(400); }
          return undefined;
        },
        where(s, a) {
          if (f === 3) { const wide = long(l.jobs[a.k]) * U; return [{ tap: [homes[a.k][0] + wide / 2, HOME + 84] }, { tap: [X0 + (a.t + 0.5) * U, TOP + RH / 2] }]; }
          return [{ tap: [f === 4 ? 230 : 200, rowY(a) + (f === 4 ? RH + GAP / 2 : RH / 2)] }];
        },
      };
    },
  };
  const ODD_NUM = (x) => Math.round(x * 100) / 100;
  ODD.job(job);
}
})();
(() => {
// Plan B: an evening at the town hall where something always fails. Spares, ways round, small tests, doors and small first helpings.
{
  const { ODD } = globalThis;
  const KIT = ['fuse-cell', 'fuse-switch', 'fuse-glass', 'fuse-coil'], MOST = 4;
  const sum = (a) => a.reduce((x, y) => x + y, 0), range = (n) => Array.from({ length: n }, (_, i) => i);
  const coins = (extra, slack = 1) => (extra <= 0 ? 3 : extra <= slack ? 2 : 1);
  const word = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  // The size of the smallest set of 0..n-1 that works, and how many sets of that size do.
  const smallest = (n, ok, top) => {
    for (let k = 0; k <= top; k++) { let count = 0; const go = (from, left, m) => { if (!left) { if (ok(m)) count++; return; } for (let i = from; i <= n - left; i++) go(i + 1, left - 1, m | (1 << i)); }; go(0, k, 0); if (count) return { k, count }; }
    return { k: Infinity, count: 0 };
  };
  // Takes links away at random, while everything stays joined.
  const joined = (links, n) => { const g = range(n), f = (i) => (g[i] === i ? i : (g[i] = f(g[i]))); links.forEach((k) => { g[f(k.a)] = f(k.b); }); return g.every((_, i) => f(i) === f(0)); };
  const thin = (rng, links, n, keep) => { let out = links; for (const k of rng.shuffle(links)) { if (out.length <= keep) break; const less = out.filter((x) => x !== k); if (joined(less, n)) out = less; } return out; };
  const pictures = (K) => K.addArt({
    'fuse-cell': () => [K.rect(-5, -21, 10, 7, 'paper-d', 2), K.rect(-12, -16, 24, 35, 'sage', 4), K.path('M4-16H8a4 4 0 0 1 4 4V15a4 4 0 0 1-4 4H4Z', 'sage-d'), K.rect(-12, 4, 24, 7, 'on', 0), K.path('M0-10V0M-5-5H5', 'none', { stroke: 'on', 'stroke-width': 2.6 })],
    'fuse-switch': () => [K.rect(-15, -19, 30, 38, 'sky', 6), K.path('M7-19H9a6 6 0 0 1 6 6V13a6 6 0 0 1-6 6H7Z', 'sky-d'), K.rect(-7, -11, 14, 22, 'paper', 4), K.rect(-7, 0, 14, 11, 'paper-d', 4), K.rect(-3, -8, 6, 2.6, 'on', 1)],
    'fuse-glass': () => [K.line(-23, 0, 23, 0, 'soft', 3), K.rect(-18, -9, 36, 18, 'sky', 8), K.path('M-9 0Q-4-7 0 0T9 0', 'none', { stroke: 'on', 'stroke-width': 2.4 }), K.rect(-19, -10, 10, 20, 'butter-d', 3), K.rect(9, -10, 10, 20, 'butter-d', 3)],
    'fuse-coil': () => [K.rect(-19, -14, 38, 6, 'soft', 3), K.rect(-19, 9, 38, 6, 'soft', 3), K.rect(-13, -9, 26, 19, 'peach', 2), K.path('M5-9H13V10H5Z', 'peach-d'), ...[-8, -2, 4, 10].map((x) => K.line(x, -8, x - 2, 9, 'on', 1.8))],
  });

  // ---- 1. Spares side by side: the line works only when every spot has something that works. ----
  const FAIL = range(6).map((p) => range(MOST + 1).map((k) => (p / 10) ** k)); // all of k parts failing, for a part that fails p times in 10
  const dark = (l, n) => { let a = 1; for (let i = 0; i < n.length; i++) a *= 1 - FAIL[l.parts[i].p / 10][n[i]]; return 100 * (1 - a); };
  const cheapest = (l, n) => { // the least still to spend, and on what
    const now = n.slice(), best = { cost: Infinity, buy: n.map(() => 0) };
    const go = (i, cost) => {
      if (cost >= best.cost) return;
      if (dark(l, now) <= l.limit) { best.cost = cost; best.buy = now.map((x, j) => x - n[j]); return; }
      if (i < n.length) { for (let k = n[i]; k <= MOST; k++) { now[i] = k; go(i + 1, cost + (k - n[i]) * l.parts[i].cost); } now[i] = n[i]; }
    };
    go(0, 0); return best;
  };
  const path = (l, rank) => { // what one simple rule would buy, all the way until nothing more fits
    const n = l.parts.map(() => 1), moves = []; let spent = 0;
    for (;;) { let i = -1; for (let j = 0; j < n.length; j++) if (n[j] < MOST && (i < 0 || rank(j, n) < rank(i, n) - 1e-12)) i = j; if (i < 0) return moves; n[i]++; spent += l.parts[i].cost; moves.push({ i, spent, dark: dark(l, n) }); }
  };
  const byRule = (l, rank) => { const all = path(l, rank); return all.slice(0, all.findIndex((m) => m.dark <= l.limit) + 1).map((m) => m.i); };
  const RULES = [(l) => (i, n) => -((l.parts[i].p / 100) ** n[i]), () => (i, n) => n[i], (l) => (i, n) => l.parts[i].cost * n[i]];
  const spares = {
    make(rng, step) {
      const [count, dear, low, high] = [[2, 1, 2, 3], [3, 2, 3, 4], [3, 4, 3, 5], [4, 4, 4, 6]][step];
      for (;;) {
        const l = { parts: rng.sample(KIT, count).map((art) => ({ art, p: 10 * rng.int(1, 4), cost: rng.int(1, dear) })) };
        if (new Set(l.parts.map((p) => p.p)).size < 2 || dark(l, l.parts.map(() => MOST)) > 2) continue;
        const rules = step ? RULES.slice(0, step === 1 ? 2 : 3).map((r) => path(l, r(l))) : [], all = [];
        const fill = (n, cost) => { if (n.length === count) all.push({ cost, spares: sum(n) - count, dark: dark(l, n) }); else for (let c = 1; c <= MOST; c++) fill([...n, c], cost + (c - 1) * l.parts[n.length].cost); };
        fill([], 0);
        for (const limit of rng.shuffle([2, 3, 4, 5, 6, 7, 8, 9])) {
          const best = all.reduce((a, b) => (b.dark <= limit && (!a || b.cost < a.cost) ? b : a), null);
          if (!best || best.spares < low || best.spares > high) continue;
          // Every simple rule must cost more, and no total may sit so close to the limit that the number on the board misleads.
          if (rules.some((r) => r.find((m) => m.dark <= limit).spent <= best.cost) || all.some((x) => Math.abs(x.dark - limit) < 0.06)) continue;
          return { ...l, limit, par: best.cost };
        }
      }
    },
    init: (l) => ({ n: l.parts.map(() => 1), spent: 0 }),
    act(l, s, i) {
      if (!(s.n[i] < MOST) || dark(l, s.n) <= l.limit) return s;
      return { n: s.n.map((x, j) => (j === i ? x + 1 : x)), spent: s.spent + l.parts[i].cost };
    },
    status(l, s) {
      const over = dark(l, s.n) <= l.limit;
      return { over, won: over, tips: coins(s.spent + cheapest(l, s.n).cost - l.par, Math.max(1, l.par * 0.15)), text: `${word(s.spent, 'coin')} spent, best is ${l.par}` };
    },
    solve: (l, s) => cheapest(l, s.n).buy.flatMap((k, i) => Array(k).fill(i)),
    naive: (l) => byRule(l, RULES[0](l)),
    view(K, stage, l, act) {
      const n = l.parts.length, cw = 264 / n, cx = (i) => 48 + cw * (i + 0.5), mid = 278, wide = Math.min(cw - 8, 104);
      const hall = K.g(), note = K.g(), wires = K.g(), row = K.g(), shelf = K.g(); stage.append(hall, note, wires, row, shelf);
      hall.append(K.path('M6 36 180 8 354 36Z', 'rose'), K.path('M180 8 354 36H236Z', 'rose-d'), K.rect(14, 36, 332, 116, 'lilac', 4));
      const panes = range(100).map((i) => { const p = K.rect(22 + Math.floor(i / 5) * 16, 43 + (i % 5) * 21.5, 12, 16, 'butter', 2); hall.append(p); return p; });
      const lights = (d) => {
        panes.forEach((p, i) => {
          const back = 99 - i, out = back < Math.floor(d + 0.02), part = !out && back < d - 0.05;
          p.setAttribute('fill', K.c(out ? 'on' : part ? 'butter-d' : 'butter'));
          p.setAttribute('stroke', K.c(back < l.limit ? 'good' : 'none')); p.setAttribute('stroke-width', 2.4);
        });
        K.clear(note); note.append(K.text(180, 171, `${K.num(Math.round(d * 10) / 10)} dark nights in 100, ${l.limit} is fine`, { size: 18, fill: 'ink' }));
      };
      const tiles = l.parts.map(() => []);
      const paint = (s) => {
        K.clear(wires); K.clear(row); K.clear(shelf);
        const gap = [0, 62, 62, 56, 43], high = [0, 54, 54, 48, 37]; // fewer in a stack, bigger pieces
        const ys = (i) => range(s.n[i]).map((k) => mid + (k - (s.n[i] - 1) / 2) * gap[s.n[i]]);
        wires.append(K.line(30, mid, 48, mid, 'butter-d', 5), K.line(312, mid, 330, mid, 'butter-d', 5));
        for (let b = 0; b <= n; b++) { const near = [mid, ...(b ? ys(b - 1) : []), ...(b < n ? ys(b) : [])], x = 48 + cw * b; wires.append(K.line(x, Math.min(...near), x, Math.max(...near), 'butter-d', 5)); }
        row.append(K.art('plug', 22, mid, 34), K.art('bulb', 338, mid, 34));
        l.parts.forEach((p, i) => {
          const fail = (p.p / 100) ** s.n[i];
          tiles[i] = ys(i).map((y) => { wires.append(K.line(48 + cw * i, y, 48 + cw * (i + 1), y, 'butter-d', 5)); const t = K.tile({ x: cx(i), y: y - 2, w: Math.min(cw - 14, 84), h: high[s.n[i]], r: 9, depth: 3, art: p.art, artSize: Math.min(cw - 18, high[s.n[i]] - 4) }); row.append(t); return t; });
          shelf.append(K.rect(cx(i) - wide / 2, 372, wide, 11, 'paper-d', 5), K.rect(cx(i) - wide / 2, 372, Math.max(3, wide * fail), 11, 'rose-d', Math.min(5, wide * fail / 2)));
          shelf.append(K.text(cx(i), 393, s.n[i] === 1 ? `${n < 4 ? 'fails ' : ''}${p.p / 10} in 10` : `${K.num(Math.round(fail * 1000) / 10)} in 100`, { size: 14, fill: 'ink', w: cw - 2, lines: 1 }));
          const full = s.n[i] >= MOST, b = K.tile({ x: cx(i), y: 428, w: wide, h: 40, r: 14, fill: full ? 'paper' : 'butter', dim: full });
          b.append(K.text(-19, 0, '+', { size: 24, weight: 700, fill: 'on' }), K.art('coin', 1, 0, 25), K.text(21, 0, p.cost, { size: 19, weight: 700, fill: 'on' }));
          shelf.append(K.tap(b, () => act(i), `Add a spare for ${word(p.cost, 'coin')}`));
        });
      };
      return {
        async draw(s, prev, i) {
          paint(s); if (!prev) return lights(dark(l, s.n));
          K.sfx('place'); const a = dark(l, prev.n), b = dark(l, s.n);
          tiles[i][s.n[i] - 1].enter(200);
          for (let k = 1; k <= 6; k++) { lights(a + ((b - a) * k) / 6); await K.wait(70); }
          lights(b); if (b <= l.limit) K.sfx('good');
          return undefined;
        },
        where: (s, i) => [{ tap: [cx(i), 428] }],
      };
    },
  };

  // ---- 2. The one part everything passes through. ----
  // Thing number v below the count of spots is a twin for that part. Above it, a new wire.
  const reaches = (l, got, dead) => {
    const seen = new Set([0]), todo = [0], wires = [...l.links, ...got.filter((g) => g >= l.spots.length).map((g) => l.extra[g - l.spots.length])];
    while (todo.length) { const v = todo.pop(); for (const [a, b] of wires) { const o = a === v ? b : b === v ? a : -1; if (o >= 0 && o !== dead && !seen.has(o)) { seen.add(o); todo.push(o); } } }
    return l.lamps.every((x) => seen.has(x));
  };
  const weak = (l, got) => range(l.spots.length).filter((v) => v && !l.lamps.includes(v) && !got.includes(v) && !reaches(l, got, v));
  const mend = (l, got) => { // try every set of new wires; whatever is still weak then needs a twin
    const n = l.spots.length, free = range(l.extra.length).map((e) => n + e).filter((e) => !got.includes(e)); let best = null;
    for (let m = 0; m < 1 << free.length; m++) { const add = free.filter((_, i) => (m >> i) & 1); if (best && add.length >= best.length) continue; const all = [...add, ...weak(l, [...got, ...add])]; if (!best || all.length < best.length) best = all; }
    return best;
  };
  const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  const off = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
  const half = (l, [a, b]) => ({ x: (l.spots[a].x + l.spots[b].x) / 2, y: (l.spots[a].y + l.spots[b].y) / 2 });
  const busy = (l) => { const deg = (v) => l.links.filter((k) => k.includes(v)).length; return range(l.spots.length).filter((v) => v && !l.lamps.includes(v)).sort((a, b) => deg(b) - deg(a) || a - b); };
  const route = {
    make(rng, step) {
      const [n, links, low, high, wires] = [[6, 7, 1, 1, 0], [8, 9, 2, 2, 0], [9, 10, 3, 3, 4], [10, 11, 3, 4, 5]][step];
      for (let p, tries = 0; ; tries++) {
        if (tries % 16 === 0) p = ODD.plan(rng, { n, links: 99, cols: n < 7 ? 2 : 3, x: n < 7 ? 66 : 46, y: 46, w: n < 7 ? 228 : 268, h: 364 });
        const l = { spots: p.spots.map((q, i) => ({ ...q, art: KIT[i % 4] })), links: thin(rng, p.links, n, links).map((k) => [k.a, k.b]), extra: [], lamps: [n - 1] };
        if (step === 3) l.lamps.push(rng.int(5, n - 2));
        const w = weak(l, []); if (w.length < low || w.length > high) continue;
        if (wires) {
          const P = l.spots, pairs = []; for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) if (!l.links.some((k) => k[0] === a && k[1] === b)) pairs.push([a, b]);
          for (const k of rng.shuffle(pairs)) {
            const A = P[k[0]], B = P[k[1]], len = Math.hypot(A.x - B.x, A.y - B.y), m = half(l, k), laid = [...l.links, ...l.extra];
            if (l.extra.length === wires || len < 110 || len > 260 || P.some((q, i) => !k.includes(i) && off(q, A, B) < 38) || P.some((q) => Math.hypot(q.x - m.x, q.y - m.y) < 52)) continue;
            if (laid.some((o) => cross(A, B, P[o[0]], P[o[1]])) || laid.some((o) => { const q = half(l, o); return Math.hypot(q.x - m.x, q.y - m.y) < 34; })) continue;
            l.extra.push(k);
          }
          if (l.extra.length < 3) continue;
        }
        l.par = mend(l, []).length;
        if (step > 1 && (l.par >= w.length || (step === 3 && l.par < 2))) continue;
        if (step === 1 && this.naive(l).length <= l.par) continue;
        return l;
      }
    },
    init: () => ({ got: [], last: null }),
    act(l, s, v) {
      const n = l.spots.length;
      if (!(v > 0) || v >= n + l.extra.length || s.got.includes(v) || l.lamps.includes(v) || !weak(l, s.got).length) return s;
      return { got: [...s.got, v], last: v };
    },
    status(l, s) {
      const more = mend(l, s.got).length, over = more === 0;
      return { over, won: over, tips: coins(s.got.length + more - l.par), text: `${word(s.got.length, l.extra.length ? 'fix' : 'spare', l.extra.length ? 'fixes' : 'spares')} used, best is ${l.par}` };
    },
    solve: (l, s) => mend(l, s.got),
    // Without wires on offer: the parts with the most wires first. With them: a spare for every weak part.
    naive(l) {
      if (l.extra.length) return weak(l, []);
      const moves = []; for (const v of busy(l)) { if (!weak(l, moves).length) break; moves.push(v); } return moves;
    },
    view(K, stage, l, act) {
      const n = l.spots.length, P = l.spots, base = K.g(), dashed = K.g(), top = K.g(), size = n < 8 ? 62 : 54; stage.append(base, dashed, top);
      const cords = l.links.map(([a, b]) => { const k = K.link(P[a].x, P[a].y, P[b].x, P[b].y, { w: 8, stroke: 'butter-d' }); base.append(k); return k; });
      const extra = l.extra.map((k, e) => {
        const [a, b] = k.map((v) => P[v]), g = K.g(), ln = K.line(a.x, a.y, b.x, b.y, 'line', 5, { 'stroke-dasharray': '3 11' }), m = half(l, k), knob = K.g(m.x, m.y, K.circle(0, 0, 20, 'transparent'), K.circle(0, 0, 15, 'paper', { stroke: 'line', 'stroke-width': 2 }), K.text(0, -0.5, '+', { size: 22, weight: 700, fill: 'on' }));
        g.append(ln, knob); g.ln = ln; g.knob = knob; dashed.append(K.tap(g, () => act(n + e), 'Lay a new wire')); return g;
      });
      const parts = P.map((p, v) => {
        const g = K.g(p.x, p.y); top.append(g); g.twin = null;
        g.main = K.tile({ w: size, h: size, fill: v === 0 ? 'peach' : l.lamps.includes(v) ? 'sky' : 'paper', art: v === 0 ? 'plug' : l.lamps.includes(v) ? 'bulb' : p.art }); g.append(g.main);
        return v && !l.lamps.includes(v) ? K.tap(g, () => act(v), `Add a spare for part ${v}`) : g;
      });
      const paint = (s) => {
        parts.forEach((g, v) => {
          const has = s.got.includes(v);
          if (has && !g.twin) { g.twin = K.tile({ x: 11, y: -11, w: size, h: size, fill: 'sage', art: P[v].art }); g.insertBefore(g.twin, g.main); g.main.at(-5, 5); }
          if (!has && g.twin) { g.twin.remove(); g.twin = null; g.main.at(0, 0); }
        });
        extra.forEach((g, e) => { const on = s.got.includes(n + e); g.ln.setAttribute('stroke', K.c(on ? 'butter-d' : 'line')); g.ln.setAttribute('stroke-dasharray', on ? 'none' : '3 11'); g.ln.setAttribute('stroke-width', on ? 8 : 5); g.knob.style.opacity = on ? 0 : 1; });
      };
      // Break one part for a moment. The lamps show whether anybody would notice.
      const snap = async (v, ms) => { const mine = cords.filter((_, i) => l.links[i].includes(v)); parts[v].main.fade(0.15, 60); if (!parts[v].twin) mine.forEach((c) => c.set({ stroke: 'line' })); await K.wait(ms); mine.forEach((c) => c.set({ stroke: 'butter-d' })); parts[v].main.fade(1, 60); };
      return {
        async draw(s, prev, v) {
          paint(s); if (!prev) return;
          K.sfx('place');
          const before = weak(l, prev.got), after = weak(l, s.got);
          if (v < n) { await parts[v].twin.enter(180); await snap(v, 200); K.float(stage, P[v].x, P[v].y - 30, before.includes(v) ? 'safe now' : 'was safe already'); }
          else { const m = half(l, l.extra[v - n]); K.float(stage, m.x, m.y, before.length > after.length ? `${before.length - after.length} safe now` : 'no help'); }
          await K.wait(140);
          if (!after.length) { for (let u = 1; u < n; u++) if (!l.lamps.includes(u)) await snap(u, 110); K.sfx('good'); await Promise.all(l.lamps.map((x) => parts[x].pop())); }
        },
        where: (s, v) => { const p = v < n ? P[v] : half(l, l.extra[v - n]); return [{ tap: [p.x, p.y] }]; },
      };
    },
  };

  // ---- 3. A kitchen that is down, and nobody says when it is back. ----
  // The worst that can still come, when the player does the best from here and the kitchen is as awkward as it can be.
  const ahead = (l, i, risk) => {
    if (i === l.size.length) return risk;
    const p = l.size[i];
    return Math.min(ahead(l, i + 1, risk + p), Math.max(l.wait * p + ahead(l, i + 1, 0), risk));
  };
  const bill = (l, rule) => { let s = hatch.init(l); while (s.i < l.size.length) s = hatch.act(l, s, rule(s.i) ? 'kitchen' : 'cold'); return s.paid; };
  const hatch = {
    make(rng, step) {
      const n = [5, 7, 8, 9][step];
      for (;;) {
        const l = { size: range(n).map(() => rng.int(1, 6)), wait: step === 3 ? 2 : 3, who: rng.int(0, 60), noUndo: true }; l.par = ahead(l, 0, 0);
        if (sum(l.size) > 30 || sum(l.size) - l.par < 2 || !l.size.includes(1)) continue;
        if (step === 0 && l.size.filter((x) => x === 1).length !== 1) continue;
        if (step && [() => true, () => false, (i) => i % 2 === 1, (i) => i % 3 === 2, (i) => i % 4 === 3].some((r) => bill(l, r) <= l.par)) continue;
        // Small tests that fail along the way must be part of the best plan. Waiting for one lucky try has to cost more.
        let s = this.init(l), lucky = false; for (const a of this.solve(l, s)) s = this.act(l, s, a);
        const tests = l.size.filter((_, i) => s.log[i] === 'waited'); if (tests.length < [1, 1, 2, 2][step] || Math.max(...tests) > 2) continue;
        for (let j = 1; j < n; j++) { let t = this.init(l); for (let i = 0; i < j; i++) t = this.act(l, t, 'cold'); t = this.act(l, t, 'kitchen'); if (t.back && t.paid <= l.par) lucky = true; }
        if (lucky) continue;
        // On the last steps, trying every party of one is not enough: when you try matters too.
        if (step > 1 && bill(l, (i) => l.size[i] === 1) <= l.par) continue;
        return l;
      }
    },
    init: () => ({ i: 0, risk: 0, paid: 0, log: [], back: false }),
    act(l, s, a) {
      const n = l.size.length, p = l.size[s.i];
      if (s.i >= n || (a !== 'kitchen' && a !== 'cold')) return s;
      const settle = (log, to) => log.map((x) => (x === 'cold' ? to : x));
      if (a === 'cold') {
        const t = { ...s, i: s.i + 1, risk: s.risk + p, log: [...s.log, 'cold'] };
        return t.i < n ? t : { ...t, paid: s.paid + t.risk, risk: 0, back: true, log: settle(t.log, 'missed') };
      }
      const down = l.wait * p + ahead(l, s.i + 1, 0) > s.risk;
      if (down) return { ...s, i: s.i + 1, risk: 0, paid: s.paid + l.wait * p, log: [...settle(s.log, 'fine'), 'waited'] };
      return { i: n, risk: 0, paid: s.paid + s.risk, back: true, log: [...settle(s.log, 'missed'), ...range(n - s.i).map(() => 'hot')] };
    },
    status(l, s) {
      const over = s.i === l.size.length;
      return { over, won: over, tips: coins(s.paid + (over ? 0 : ahead(l, s.i, s.risk)) - l.par, Math.max(1, l.par * 0.15)), text: `${word(s.paid, 'grumble')}, best is ${l.par}` };
    },
    solve(l, s) {
      const moves = [];
      while (s.i < l.size.length) { const p = l.size[s.i], a = ahead(l, s.i + 1, s.risk + p) <= Math.max(l.wait * p + ahead(l, s.i + 1, 0), s.risk) ? 'cold' : 'kitchen'; moves.push(a); s = this.act(l, s, a); }
      return moves;
    },
    naive: (l) => l.size.map(() => 'kitchen'),
    view(K, stage, l, act) {
      const n = l.size.length, cols = n <= 5 ? n : 5, rows = Math.ceil(n / cols), cw = 68, ch = rows === 1 ? 150 : 108;
      const spot = (i) => { const r = Math.floor(i / cols), wide = Math.min(cols, n - r * cols); return [180 + ((i % cols) - (wide - 1) / 2) * cw, 343 + (r - (rows - 1) / 2) * ch]; };
      const DOOR = { kitchen: [95, 118], cold: [265, 118] }, doors = K.g(), line = K.g(), air = K.g(); stage.append(doors, line, air);
      const crowd = (i, k = 1) => { const p = l.size[i], g = K.g(), per = p <= 1 ? 1 : p <= 4 ? 2 : 3, down = Math.ceil(p / per), size = p === 1 ? 46 : per === 2 ? 32 : 26; range(p).forEach((j) => { const r = Math.floor(j / per), w = Math.min(per, p - r * per); g.append(K.person(l.who + i * 7 + j, ((j % per) - (w - 1) / 2) * size * 0.72 * k, (r - (down - 1) / 2) * size * 0.95 * k, size * k)); }); return g; };
      const hot = K.tile({ x: 95, y: 118, w: 162, h: 206, fill: 'peach', r: 18 }), cold = K.tile({ x: 265, y: 118, w: 162, h: 206, fill: 'sky', r: 18 }), hotIn = K.g(), coldIn = K.g();
      hot.append(hotIn); cold.append(coldIn);
      doors.append(K.tap(hot, () => act('kitchen'), 'Try the kitchen'), K.tap(cold, () => act('cold'), 'Send to the cold table'));
      const cards = range(n).map((i) => { const g = K.g(...spot(i)); line.append(g); return g; });
      const paint = (s) => {
        const last = s.log[s.log.length - 1]; K.clear(hotIn); K.clear(coldIn);
        hotIn.append(K.art('pot', 0, -44, 92), K.text(0, 24, s.back ? 'cooking again' : last === 'waited' ? 'still down' : 'is it back?', { size: 19, weight: 700, fill: 'on' }), K.text(0, 54, 'If still down:', { size: 16, weight: 500, fill: 'on' }), K.text(0, 74, `${l.wait} grumbles each`, { size: 16, weight: 500, fill: 'on' }));
        if (s.back) hotIn.append(...[-16, 0, 16].map((x) => K.path(`M${x}-80q-6-5 0-10t0-9`, 'none', { stroke: 'paper', 'stroke-width': 4, 'stroke-linecap': 'round' })));
        coldIn.append(K.art('sandwich', 0, -62, 66));
        range(s.risk).forEach((k) => { const r = Math.floor(k / 10), w = Math.min(10, s.risk - r * 10); coldIn.append(K.circle(((k % 10) - (w - 1) / 2) * 14, -20 + r * 15, 6, 'paper', { stroke: 'sky-d', 'stroke-width': 2 })); });
        coldIn.append(K.text(0, 24, s.risk ? `${s.risk} eating cold` : 'cold table', { size: 19, weight: 700, fill: 'on' }), K.text(0, 54, 'If it was back:', { size: 16, weight: 500, fill: 'on' }), K.text(0, 74, '1 grumble each', { size: 16, weight: 500, fill: 'on' }));
        cards.forEach((g, i) => {
          const how = s.log[i], next = i === s.i, w = cw - 6, h = ch - 10; K.clear(g);
          const fill = next ? 'butter' : how === 'waited' || how === 'missed' ? 'rose' : how === 'fine' || how === 'hot' ? 'sage' : how === 'cold' ? 'sky' : 'paper';
          const note = next ? 'next' : how === 'waited' ? `+${l.wait * l.size[i]}` : how === 'missed' ? `+${l.size[i]}` : how === 'cold' ? 'cold' : how === 'fine' ? 'fine' : how === 'hot' ? 'hot' : `${l.size[i]}`;
          const people = crowd(i); people.at(0, -12);
          g.append(K.rect(-w / 2, -h / 2 + 4, w, h, `${fill}-d`, 12), K.rect(-w / 2, -h / 2, w, h, fill, 12, next ? { stroke: 'ink', 'stroke-width': 3 } : {}), people, K.text(0, h / 2 - 16, note, { size: 16, fill: 'on', w: w - 6, lines: 1 }));
        });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) return paint(s);
          const i = prev.i, walker = crowd(i, 1.1); walker.at(...spot(i)); air.append(walker); cards[i].style.opacity = 0.4; K.sfx('tap');
          await walker.move(DOOR[a][0], DOOR[a][1] - 20, 260); walker.remove(); cards[i].style.opacity = 1; paint(s);
          const add = s.paid - prev.paid, home = a === 'kitchen' && !s.back ? DOOR.kitchen : DOOR.cold;
          if (add) { K.sfx('no'); K.float(air, home[0], home[1] - 40, `+${word(add, 'grumble')}`); } else K.sfx(s.back ? 'good' : 'place');
          if (a === 'kitchen') await (s.back ? hot.pop(240) : hot.shake(280)); else await cold.pop(180);
          return undefined;
        },
        where: (s, a) => [{ tap: DOOR[a] }],
      };
    },
  };

  // ---- 4. Doors, so that one burst pipe stays where it is. ----
  const heaviest = (l, shut) => { // most boxes one burst can reach
    const n = l.load.length, g = new Int8Array(n), t = new Int16Array(n); for (let i = 0; i < n; i++) g[i] = i;
    const f = (i) => { while (g[i] !== i) i = g[i]; return i; };
    for (let e = 0; e < l.gaps.length; e++) if (!((shut >> e) & 1)) g[f(l.gaps[e][0])] = f(l.gaps[e][1]);
    let top = 0; for (let i = 0; i < n; i++) { const r = f(i); t[r] += l.load[i]; if (t[r] > top) top = t[r]; } return top;
  };
  const flooded = (l, shut) => { // the rooms of the worst burst, in the order the water gets there
    const top = heaviest(l, shut), run = (from) => { const out = [from]; for (const v of out) l.gaps.forEach(([a, b], e) => { if ((shut >> e) & 1) return; const o = a === v ? b : b === v ? a : -1; if (o >= 0 && !out.includes(o)) out.push(o); }); return out; };
    for (let i = 0; ; i++) { const r = run(i); if (sum(r.map((v) => l.load[v])) === top) return r; }
  };
  const PLANS = new WeakMap(); // fewest doors still needed, for every set of doors already shut
  const doorsLeft = (l) => {
    let t = PLANS.get(l); if (t) return t;
    const E = l.gaps.length; t = new Int8Array(1 << E);
    for (let m = (1 << E) - 1; m >= 0; m--) { if (heaviest(l, m) <= l.limit) continue; let b = 99; for (let e = 0; e < E; e++) if (!((m >> e) & 1)) b = Math.min(b, t[m | (1 << e)]); t[m] = b + 1; }
    PLANS.set(l, t); return t;
  };
  const bits = (list) => list.reduce((m, e) => m | (1 << e), 0);
  const flood = {
    make(rng, step) {
      const [cols, rows, loops, low, high] = [[2, 3, 0, 1, 2], [3, 3, 0, 2, 3], [3, 3, 2, 3, 4], [3, 4, 1, 3, 4]][step], n = cols * rows;
      for (;;) {
        const all = []; range(n).forEach((i) => { if (i % cols < cols - 1) all.push([i, i + 1]); if (i + cols < n) all.push([i, i + cols]); });
        const g = range(n), f = (i) => (g[i] === i ? i : f(g[i])), gaps = [], rest = [];
        for (const k of rng.shuffle(all)) { if (f(k[0]) !== f(k[1])) { g[f(k[0])] = f(k[1]); gaps.push(k); } else rest.push(k); }
        const l = { cols, rows, load: range(n).map(() => (step < 2 ? 1 : rng.int(1, 3))), gaps: [...gaps, ...rest.slice(0, loops)].sort((a, b) => a[0] - b[0] || a[1] - b[1]) };
        l.limit = rng.int(step === 0 ? 3 : Math.max(3, Math.ceil(sum(l.load) / 5)), step === 0 ? 4 : Math.ceil(sum(l.load) / 2.4));
        if (heaviest(l, 0) <= l.limit || (step && this.naive(l).length <= low)) continue;
        l.par = smallest(l.gaps.length, (m) => heaviest(l, m) <= l.limit, high).k; if (l.par < low || l.par > high || (step && this.naive(l).length <= l.par)) continue;
        return { ...l };
      }
    },
    init: () => ({ doors: [] }),
    act(l, s, e) { return !(e >= 0 && e < l.gaps.length) || s.doors.includes(e) || heaviest(l, bits(s.doors)) <= l.limit ? s : { doors: [...s.doors, e] }; },
    status(l, s) {
      const more = doorsLeft(l)[bits(s.doors)], over = more === 0;
      return { over, won: over, tips: coins(s.doors.length + more - l.par), text: `${word(s.doors.length, 'door')}, best is ${l.par}` };
    },
    solve(l, s) {
      const t = doorsLeft(l), moves = []; let m = bits(s.doors);
      while (t[m]) { const e = range(l.gaps.length).find((x) => !((m >> x) & 1) && t[m | (1 << x)] === t[m] - 1); moves.push(e); m |= 1 << e; }
      return moves;
    },
    // Cut the wet part as evenly as one door can, again and again.
    naive(l) {
      const moves = []; let m = 0;
      while (heaviest(l, m) > l.limit) {
        const wet = flooded(l, m), rate = (e) => { const part = { ...l, load: l.load.map((w, i) => (wet.includes(i) ? w : 0)) }; return heaviest(part, m | (1 << e)); };
        const e = range(l.gaps.length).filter((x) => !((m >> x) & 1) && wet.includes(l.gaps[x][0])).sort((a, b) => rate(a) - rate(b) || a - b)[0]; moves.push(e); m |= 1 << e;
      }
      return moves;
    },
    view(K, stage, l, act) {
      const top = 50, w = 336 / l.cols, h = 396 / l.rows, x0 = 12, at = (i) => [x0 + w * ((i % l.cols) + 0.5), top + h * (Math.floor(i / l.cols) + 0.5)];
      const head = K.g(), floor = K.g(), walls = K.g(), ways = K.g(); stage.append(head, floor, walls, ways);
      const rooms = l.load.map((n, i) => {
        const [x, y] = at(i), g = K.g(x, y), size = n === 1 ? Math.min(58, h * 0.5) : Math.min(40, h * 0.4); floor.append(g);
        g.wash = K.rect(-w / 2, -h / 2, w, h, 'paper', 0); g.wave = K.g(0, 0, K.path(`M${-w / 2 + 6} ${-h / 2 + 15}q8-7 16 0t16 0 16 0 16 0`, 'none', { stroke: 'sky-d', 'stroke-width': 4, 'stroke-linecap': 'round' }));
        g.append(g.wash, g.wave);
        range(n).forEach((k) => g.append(K.art('box', n === 1 ? 0 : n === 2 ? (k - 0.5) * size * 0.98 : [-0.5, 0.5, 0][k] * size * 0.98, n < 3 ? 4 : [0.42, 0.42, -0.34][k] * size + 2, size)));
        return g;
      });
      const drip = K.g(0, 0, K.circle(0, 0, 14, 'paper'), K.art('drop', 0, 0, 22)); floor.append(drip);
      const wall = (a, b, c, d) => walls.append(K.line(a, b, c, d, 'lilac-d', 7));
      wall(x0, top, x0 + 336, top); wall(x0, top + 396, x0 + 336, top + 396); wall(x0, top, x0, top + 396); wall(x0 + 336, top, x0 + 336, top + 396);
      const mids = l.gaps.map(([a, b]) => { const p = at(a), q = at(b); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, b === a + 1]; });
      l.load.forEach((_, i) => {
        const [x, y] = at(i), gap = (b) => l.gaps.some((k) => k[0] === i && k[1] === b);
        if (i % l.cols < l.cols - 1) { const X = x + w / 2; if (gap(i + 1)) { wall(X, y - h / 2, X, y - 23); wall(X, y + 23, X, y + h / 2); } else wall(X, y - h / 2, X, y + h / 2); }
        if (i + l.cols < l.load.length) { const Y = y + h / 2; if (gap(i + l.cols)) { wall(x - w / 2, Y, x - 23, Y); wall(x + 23, Y, x + w / 2, Y); } else wall(x - w / 2, Y, x + w / 2, Y); }
      });
      const doors = mids.map(([x, y, up], e) => { const g = K.g(x, y); ways.append(g); return K.tap(g, () => act(e), 'Put a door here'); });
      const shape = (g, up, shut) => {
        K.clear(g); const a = shut ? 14 : 12, b = shut ? 46 : 34; g.append(K.rect(-22, -22, 44, 44, 'transparent', 8));
        g.append(up ? K.rect(-a / 2, -b / 2, a, b, shut ? 'peach-d' : 'stage', 4, shut ? {} : { stroke: 'soft', 'stroke-width': 2, 'stroke-dasharray': '4 4' }) : K.rect(-b / 2, -a / 2, b, a, shut ? 'peach-d' : 'stage', 4, shut ? {} : { stroke: 'soft', 'stroke-width': 2, 'stroke-dasharray': '4 4' }));
        if (shut) g.append(K.circle(up ? 0 : 13, up ? 9 : 0, 3, 'butter'));
      };
      const paint = (s, upto = 99) => {
        const m = bits(s.doors), wet = flooded(l, m).slice(0, upto), n = heaviest(l, m);
        rooms.forEach((g, i) => { const on = wet.includes(i); g.wash.setAttribute('fill', K.c(on ? 'sky' : 'paper')); g.wave.style.opacity = on ? 1 : 0; });
        const [x, y] = at(wet[0]); drip.at(x + w / 2 - 22, y - h / 2 + 24);
        doors.forEach((g, e) => shape(g, mids[e][2], s.doors.includes(e)));
        K.clear(head); head.append(K.art('box', 44, 24, 34), K.text(196, 24, `A burst can wet ${n}, up to ${l.limit} is fine`, { size: 18, w: 270, lines: 1 }));
      };
      return {
        async draw(s, prev, e) {
          if (!prev) return paint(s);
          K.sfx('place'); const run = flooded(l, bits(s.doors)).length, ms = Math.min(70, 480 / run); paint(s, 1); doors[e].pop(160);
          for (let k = 2; k <= run; k++) { await K.wait(ms); paint(s, k); }
          await K.wait(120); paint(s); if (heaviest(l, bits(s.doors)) <= l.limit) K.sfx('good');
          return undefined;
        },
        where: (s, e) => [{ tap: mids[e].slice(0, 2) }],
      };
    },
  };

  // ---- 5. New soup: a few guests first, then more. ----
  // One guest in every so many cannot stand it. A rate that would have shown among the first c guests is already ruled out.
  const RISKS = new WeakMap();
  const worst = (l, c, left) => {
    if (c === l.n) return 0; if (!left) return Infinity;
    let memo = RISKS.get(l); if (!memo) RISKS.set(l, (memo = {}));
    const key = c * 10 + left; if (memo[key] !== undefined) return memo[key];
    let best = Infinity; for (const k of l.stops) if (k > c && (left > 1 || k === l.n)) best = Math.min(best, Math.max(Math.floor(k / (c + 1)), worst(l, k, left - 1)));
    return (memo[key] = best);
  };
  const soup = {
    make(rng, step) {
      for (;;) {
        const nights = [3, 4, 3, rng.int(3, 4)][step]; let rows;
        if (step === 3) rows = range(8).map(() => rng.int(1, 6)); else { const n = [7, rng.int(13, 15), rng.int(24, 26)][step], per = [4, 5, 6][step]; rows = range(Math.ceil(n / per)).map((r) => Math.min(per, n - r * per)); }
        const n = sum(rows), l = { n, nights, rows, stops: range(n).map((i) => i + 1), who: rng.int(0, 90), noUndo: true };
        if (step === 3) { l.stops = rows.map((_, r) => sum(rows.slice(0, r + 1))); l.tables = true; }
        l.par = worst(l, 0, nights);
        if (step === 3) {
          // Tables that leave only one good plan.
          let good = 0; const go = (c, left, bad) => { if (c === n) { if (bad <= l.par) good++; return; } if (left) for (const k of l.stops) if (k > c) go(k, left - 1, Math.max(bad, Math.floor(k / (c + 1)))); };
          go(0, nights, 0); if (good !== 1 || n < 24 || n > 34 || l.par < 2 || l.par > 3) continue;
        }
        if (ODD.runLevel(job, { facet: 4, ...l }, this.naive(l)).status.tips === 3) continue;
        return l;
      }
    },
    init: () => ({ to: [], every: 0, upset: 0, over: false }),
    act(l, s, k) {
      const c = s.to[s.to.length - 1] ?? 0, left = l.nights - s.to.length;
      if (s.over || !l.stops.includes(k) || k <= c || (left === 1 && k !== l.n)) return s;
      const hit = Math.floor(k / (c + 1)), later = worst(l, k, left - 1), found = hit > later; // the fault shows where it hurts most
      return { to: [...s.to, k], every: found ? c + 1 : 0, upset: found ? hit : 0, over: found || k === l.n };
    },
    status(l, s) {
      const c = s.to[s.to.length - 1] ?? 0, night = s.to.length + 1;
      return { over: s.over, won: s.over, tips: coins((s.over ? s.upset : worst(l, c, l.nights - s.to.length)) - l.par), text: s.over ? `${s.upset} upset, best is ${l.par}` : `Night ${night} of ${l.nights}, best is ${l.par} upset` };
    },
    solve(l, s) {
      const moves = [];
      while (!s.over) { const c = s.to[s.to.length - 1] ?? 0, left = l.nights - s.to.length, goal = worst(l, c, left), k = l.stops.find((x) => x > c && (left > 1 || x === l.n) && Math.max(Math.floor(x / (c + 1)), worst(l, x, left - 1)) === goal); moves.push(k); s = this.act(l, s, k); }
      return moves;
    },
    // The same number of guests every night.
    naive(l) {
      const moves = []; let s = this.init(l);
      while (!s.over) { const c = s.to[s.to.length - 1] ?? 0, want = (l.n * (s.to.length + 1)) / l.nights, k = l.stops.find((x) => x > c && x >= want - 0.01) ?? l.n; moves.push(k); s = this.act(l, s, k); }
      return moves;
    },
    view(K, stage, l, act) {
      const long = Math.max(...l.rows), cw = Math.min(84, 340 / long), ch = Math.min(132, 352 / l.rows.length), top = 276 - (ch * l.rows.length) / 2, seats = [];
      const tables = K.g(), head = K.g(), room = K.g(); stage.append(tables, head, room);
      l.rows.forEach((len, r) => { const y = top + ch * (r + 0.5); if (l.tables) tables.append(K.rect(180 - (len * cw) / 2 - 3, y - ch / 2 + 1, len * cw + 6, ch - 3, 'lilac-d', 12)); for (let c = 0; c < len; c++) seats.push([180 + (c - (len - 1) / 2) * cw, y]); });
      const size = Math.min(cw - 10, ch - (l.tables ? 14 : 30), 70);
      let now = null;
      const guests = seats.map(([x, y], i) => {
        const g = K.g(x, y); room.append(g);
        return K.tap(g, () => { const left = l.nights - (now ? now.to.length : 0); act(left === 1 ? l.n : l.stops.find((k) => k > i)); }, `Serve up to guest ${i + 1}`);
      });
      const nth = (k) => `${k}${k % 100 > 10 && k % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][k % 10] ?? 'th'}`;
      const guest = (g, i, how) => {
        K.clear(g); const w = cw - 6, h = ch - (l.tables ? 9 : 8), fill = how === 'upset' ? 'rose' : how === 'fed' ? 'sage' : 'paper', wide = w > h * 1.05;
        g.append(K.rect(-w / 2, -h / 2 + 3, w, h, `${fill}-d`, 9), K.rect(-w / 2, -h / 2, w, h, fill, 9));
        const px = l.tables && how ? -w * 0.16 : 0, bowl = K.g(l.tables ? w * 0.26 : 0, l.tables ? h * 0.18 : h / 2 - 13); g.append(K.person(l.who + i, px, l.tables || !how ? 0 : -9, wide ? Math.min(size, h - 6) : size));
        const k = l.tables ? 0.75 : Math.min(1.3, size / 40);
        if (how === 'fed') bowl.append(K.path(`M${-13 * k}-4H${13 * k}Q${11 * k} ${8 * k} 0 ${8 * k}T${-13 * k}-4Z`, 'peach-d'), K.rect(-14 * k, -6, 28 * k, 4, 'paper', 2));
        if (how === 'upset') bowl.append(K.circle(0, 0, 9 * k + 2, 'paper'), K.path(`M${-4 * k}${-4 * k}L${4 * k} ${4 * k}M${4 * k}${-4 * k}L${-4 * k} ${4 * k}`, 'none', { stroke: 'bad', 'stroke-width': 3.4, 'stroke-linecap': 'round' }));
        if (how) g.append(bowl);
      };
      const paint = (s, upto = l.n, tell = true) => {
        const c = Math.min(upto, s.to[s.to.length - 1] ?? 0), told = tell && s.every;
        guests.forEach((g, i) => guest(g, i, i >= c ? null : told && (i + 1) % s.every === 0 ? 'upset' : 'fed'));
        K.clear(head); head.append(K.art('pot', 38, 38, 56));
        range(l.nights).forEach((d) => {
          const w = 272 / l.nights, was = s.to[d], live = d === s.to.length && !s.over;
          head.append(K.tile({ x: 76 + w * (d + 0.5), y: 34, w: w - 8, h: 46, fill: live ? 'butter' : was ? 'sage' : 'paper', dim: !live && !was, label: was ? `+${was - (s.to[d - 1] ?? 0)}` : live ? (d === l.nights - 1 ? 'all left' : 'tonight') : `night ${d + 1}`, size: was ? 21 : l.nights > 3 ? 14 : 17 }));
        });
        head.append(K.text(180, 78, told ? (s.every === 1 ? 'Nobody can stand it' : `Every ${nth(s.every)} guest cannot stand it`) : 'One guest in every so many cannot stand it', { size: 16, fill: told ? 'ink' : 'soft' }));
      };
      return {
        async draw(s, prev) {
          now = s; if (!prev) return paint(s);
          K.sfx('tap'); const a = prev.to[prev.to.length - 1] ?? 0, b = s.to[s.to.length - 1], hops = Math.min(6, b - a);
          for (let k = 1; k <= hops; k++) { paint(s, a + Math.round(((b - a) * k) / hops), false); await K.wait(330 / hops); }
          await K.wait(140); paint(s);
          if (s.every) { K.sfx(s.upset > l.par ? 'no' : 'good'); await Promise.all(guests.filter((_, i) => i < b && (i + 1) % s.every === 0).map((g) => g.shake())); await K.wait(300); } else K.sfx('place');
          return undefined;
        },
        where: (s, k) => [{ tap: seats[k - 1] }],
      };
    },
  };

  const IDEAS = [spares, route, hatch, flood, soup];
  const job = {
    id: 'fuse',
    facets: [
      { nudge: 'Which bar shrinks the most for each coin?', aha: (l, s) => `Dark nights fell from ${Math.round(dark(l, l.parts.map(() => 1)) * 10) / 10} to ${Math.round(dark(l, s.n) * 10) / 10} in 100. A spot stops only when every part there fails.`,
        term: 'Series and parallel reliability', idea: 'Parts in a row must all work, so their chances of working multiply and the line is weaker than its weakest part. Spares side by side must all fail, so their chances of failing multiply instead.',
        formula: 'row: a₁ × a₂ × …   spares: 1 − (1 − a)ⁿ', use: 'Working out uptime. Three services in a row at 99.9% each give about 99.7%. Two copies at 99% give 99.99%, if they fail independently.',
        breaks: 'Copies that share a power feed, a region or a bad release fail together, so the sum lies. When a spare did not help, look first for what both had in common.' },
      { nudge: (l) => (l.extra.length ? 'One new wire can lead round more than one part.' : 'Cover a part with your thumb. Is there still a way to the lamp?'), aha: 'Any one part can break now, and the light still gets through.',
        term: 'Single point of failure', idea: 'A part that every route passes through stops everything when it stops. Ask of each part: if this one goes, what else goes? Then give it a twin or build a way round it.',
        use: 'One database, one load balancer, one DNS provider, or one person who holds the deploy key. Drawing every route from user to answer makes them stand out.',
        breaks: 'The whole product goes down while most machines look healthy. Check what all the failing requests share, including DNS, certificates, logins and configuration.' },
      { nudge: (l) => `A test costs ${l.wait} for each person sent. Who is cheap to send?`,
        aha: (l, s) => { const t = l.size.filter((_, i) => s.log[i] === 'waited'); return t.length === l.size.length ? `All ${sum(t)} waited at a dead kitchen. One small test would have said the same.` : t.length ? `${word(sum(t), 'person', 'people')} waited at a dead kitchen, not ${sum(l.size)}. The rest ate at once.` : s.log.includes('hot') ? `One try, after ${sum(l.size.filter((_, i) => s.log[i] === 'missed'))} cold plates, and the kitchen was back.` : 'Nobody tried the kitchen, so nobody knew when it was back.'; },
        term: 'Circuit breaker', idea: 'After repeated failures, stop calling the broken service and answer another way at once. After a pause, let one small request through. If it works, let everyone through again. If not, wait longer.',
        formula: 'closed → open → half-open → closed or open', use: 'Around calls to payments, search or any other service that can hang. Resilience4j for Java and Polly for .NET both provide one.',
        breaks: 'Without one, callers pile up on a dead service and use up threads or connections, so healthy pages fail too. Check timeouts first: a call that never ends never counts as failed.' },
      { nudge: 'Count boxes in from the far ends. Where does a group fill up?', aha: (l, s) => `${word(s.doors.length, 'door')}. Wherever a pipe bursts, no more than ${heaviest(l, bits(s.doors))} boxes get wet.`,
        term: 'Bulkheads', idea: 'Split shared resources into sealed compartments, so one failure can only use up its own share. Place the walls with care, because every wall also stops spare room from being shared.',
        formula: 'worst damage = largest compartment', use: 'A separate connection pool for each service, separate workers for slow jobs, or customers split into independent cells. Ships gave it the name.',
        breaks: 'One slow feature freezes unrelated ones because they all draw on one pool. Check which pool is full and who filled it, then give the slow work its own.' },
      { nudge: 'How many have tried it so far? Let that set tonight\'s size.', aha: (l, s) => (s.every > 1 ? `One guest in ${s.every} cannot stand it. After ${word(s.every - 1, 'taster')}, nobody could have known.` : 'Nobody could stand it, and the first night already showed that.'),
        term: 'Canary release', idea: 'Give a change to a few users, watch, then widen in growing steps. A fault that hits one user in a hundred will usually not show among ten, so each step must be earned by the last.',
        formula: 'steps ≈ log(users) ÷ log(growth per step)', use: 'App Store phased release goes 1, 2, 5, 10, 20, 50, then 100 percent over seven days. Google Play lets you set each step yourself.',
        breaks: 'The change passes at 1% and fails at 100%. Check that the small group was large enough, stayed long enough, and really used the part that changed.' },
    ],
    goal: (l) => [`Get down to ${l.limit} dark nights in 100. Spend as little as you can.`,
      l.extra?.length ? 'Any one part may break. Keep every lamp lit with the fewest fixes.' : 'Any one part may break. Keep the lamp lit with the fewest spares.',
      'The kitchen is down. Nobody says when it is back. Fewest grumbles.', `A pipe will burst somewhere. Wet at most ${l.limit} boxes. Fewest doors.`,
      `New soup for all ${l.n} in ${l.nights} nights. Tap tonight's last guest. Upset few.`][l.facet],
    make(rng, f, step) { return { facet: f, ...IDEAS[f].make(rng, step) }; },
    init: (l) => IDEAS[l.facet].init(l),
    act: (l, s, a) => IDEAS[l.facet].act(l, s, a),
    status: (l, s) => IDEAS[l.facet].status(l, s),
    solve(l, s = this.init(l)) { return IDEAS[l.facet].solve(l, s); },
    naive: (l) => IDEAS[l.facet].naive(l),
    view(K, stage, l, act) { pictures(K); return IDEAS[l.facet].view(K, stage, l, act); },
  };
  ODD.job(job);
}
})();
