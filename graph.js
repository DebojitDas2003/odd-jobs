// Graph tools for making levels and knowing their true answers. A net is { n, links: [{ a, b, w }], directed }.
(function (root) {
  const { ODD } = root, G = (ODD.g = {}), range = (n) => [...Array(n).keys()];
  // Neighbours: out[i] = [{ to, w, l }] where l is the number of the link. Sorted by `to`.
  G.out = (net) => { const o = range(net.n).map(() => []); net.links.forEach((e, l) => { o[e.a].push({ to: e.b, w: e.w ?? 1, l }); if (!net.directed) o[e.b].push({ to: e.a, w: e.w ?? 1, l }); }); o.forEach((r) => r.sort((p, q) => p.to - q.to || p.l - q.l)); return o; };
  G.linkOf = (net, a, b) => net.links.findIndex((e) => (e.a === a && e.b === b) || (!net.directed && e.a === b && e.b === a));

  // ---- making nets ------------------------------------------------------------------------------
  // A joined-up net whose lines do not cross. links: how many lines to aim for. weights: [lo, hi] gives each line a number.
  G.make = (rng, { n, links = n + 2, cols = 3, weights, directed, jitter } = {}) => {
    const rows = Math.ceil(n / cols), p = ODD.plan(rng, { n, links, cols, h: Math.max(1, rows - 1) * 125, ...(jitter === undefined ? {} : { jitter }) }), net = { n, spots: p.spots, directed: !!directed, links: p.links.map((l) => (directed && rng.chance(0.5) ? { a: l.b, b: l.a } : { a: l.a, b: l.b })) };
    if (weights) net.links.forEach((l) => { l.w = rng.int(...weights); }); return net;
  };
  // A directed net without rings: every arrow goes from a lower place in a hidden order to a higher one.
  G.makeDag = (rng, { n, links = n + 2, cols = 3, weights } = {}) => { const net = G.make(rng, { n, links, cols, weights }), place = net.spots.map((s, i) => [s.y * 3 + s.x + rng() * 60, i]).sort((p, q) => p[0] - q[0]).reduce((r, [, i], k) => { r[i] = k; return r; }, []); net.directed = true; net.links = net.links.map((l) => (place[l.a] < place[l.b] ? l : { ...l, a: l.b, b: l.a })); return net; };
  // A random tree as { n, kids, parent }. most: how many children at most.
  G.makeTree = (rng, { n, most = 2, deep = 4 } = {}) => { const kids = [[]], parent = [-1], depth = [0]; while (kids.length < n) { const free = range(kids.length).filter((i) => kids[i].length < most && depth[i] < deep - 1), p = rng.pick(free); kids[p].push(kids.length); parent.push(p); depth.push(depth[p] + 1); kids.push([]); } return { n, kids, parent, depth }; };
  // Tries until the net has what the level needs.
  G.until = (rng, build, good, tries = 400) => { for (let i = 0; i < tries; i++) { const x = build(rng, i); if (x && good(x)) return x; } throw new Error('no fitting net found'); };

  // ---- walking ----------------------------------------------------------------------------------
  G.bfs = (net, from) => { const out = G.out(net), dist = Array(net.n).fill(Infinity), prev = Array(net.n).fill(-1), order = []; const line = [].concat(from); line.forEach((i) => { dist[i] = 0; }); while (line.length) { const i = line.shift(); order.push(i); for (const { to } of out[i]) if (dist[to] === Infinity) { dist[to] = dist[i] + 1; prev[to] = i; line.push(to); } } return { dist, prev, order }; };
  G.dfs = (net, from) => { const out = G.out(net), seen = new Set(), order = [], leave = []; const go = (i) => { seen.add(i); order.push(i); for (const { to } of out[i]) if (!seen.has(to)) go(to); leave.push(i); }; go(from); return { order, leave }; };
  G.dijkstra = (net, from) => { const out = G.out(net), dist = Array(net.n).fill(Infinity), prev = Array(net.n).fill(-1), order = [], open = new Set(range(net.n)); dist[from] = 0; while (open.size) { const i = [...open].sort((p, q) => dist[p] - dist[q] || p - q)[0]; if (dist[i] === Infinity) break; open.delete(i); order.push(i); for (const { to, w } of out[i]) if (dist[i] + w < dist[to]) { dist[to] = dist[i] + w; prev[to] = i; } } return { dist, prev, order }; };
  // Works with negative numbers. ring is true when a ring keeps getting cheaper.
  G.bellman = (net, from) => { const dist = Array(net.n).fill(Infinity), prev = Array(net.n).fill(-1), all = net.directed ? net.links : net.links.flatMap((e) => [e, { ...e, a: e.b, b: e.a }]), rounds = []; dist[from] = 0; for (let k = 0; k < net.n; k++) { let hit = false; for (const e of all) if (dist[e.a] + (e.w ?? 1) < dist[e.b]) { dist[e.b] = dist[e.a] + (e.w ?? 1); prev[e.b] = e.a; hit = true; } rounds.push(dist.slice()); if (!hit) return { dist, prev, rounds, ring: false }; } return { dist, prev, rounds, ring: true }; };
  G.route = (prev, to) => { const r = []; for (let i = to; i >= 0; i = prev[i]) r.unshift(i); return r; };
  G.pathCost = (net, nodes) => { const out = G.out(net); let t = 0; for (let i = 1; i < nodes.length; i++) t += Math.min(...out[nodes[i - 1]].filter((e) => e.to === nodes[i]).map((e) => e.w)); return t; };
  G.allPaths = (net, from, to, most = 3000) => { const out = G.out(net), all = [], go = (path) => { const i = path[path.length - 1]; if (i === to) { all.push(path); return; } if (all.length > most) return; for (const e of out[i]) if (!path.includes(e.to)) go([...path, e.to]); }; go([from]); return all; };
  // The way whose worst line is as small as possible (or whose smallest line is as large as possible).
  G.minimax = (net, from, to) => G.allPaths(net, from, to).map((p) => ({ p, v: Math.max(...p.slice(1).map((x, i) => G.pathCost(net, [p[i], x]))) })).sort((a, b) => a.v - b.v || a.p.length - b.p.length)[0];

  // ---- structure --------------------------------------------------------------------------------
  G.groups = (net) => { const g = range(net.n), f = (i) => (g[i] === i ? i : (g[i] = f(g[i]))); net.links.forEach((e) => { g[f(e.a)] = f(e.b); }); const map = {}; range(net.n).forEach((i) => (map[f(i)] ||= []).push(i)); return Object.values(map); };
  G.without = (net, { nodes = [], links = [] }) => ({ ...net, links: net.links.filter((e, i) => !links.includes(i) && !nodes.includes(e.a) && !nodes.includes(e.b)) });
  G.bridges = (net) => { const base = G.groups(net).length; return range(net.links.length).filter((i) => G.groups(G.without(net, { links: [i] })).length > base); };
  G.cutNodes = (net) => { const base = G.groups(net).length; return range(net.n).filter((i) => G.groups(G.without(net, { nodes: [i] })).length - 1 > base); };
  G.degree = (net) => range(net.n).map((i) => net.links.filter((e) => e.a === i).length + net.links.filter((e) => e.b === i).length);
  G.indegree = (net) => range(net.n).map((i) => net.links.filter((e) => e.b === i).length);
  G.ready = (net, done) => range(net.n).filter((i) => !done.includes(i) && net.links.every((e) => e.b !== i || done.includes(e.a))); // what may come next in an order that respects the arrows
  G.topo = (net) => { const done = []; for (;;) { const r = G.ready(net, done); if (!r.length) return done.length === net.n ? done : null; done.push(r[0]); } };
  G.hasRing = (net) => (net.directed ? G.topo(net) === null : net.links.length > net.n - G.groups(net).length);
  G.sides = (net) => { const side = Array(net.n).fill(-1), out = G.out({ ...net, directed: false }); for (let s = 0; s < net.n; s++) { if (side[s] >= 0) continue; side[s] = 0; const line = [s]; while (line.length) { const i = line.shift(); for (const { to } of out[i]) { if (side[to] < 0) { side[to] = 1 - side[i]; line.push(to); } else if (side[to] === side[i]) return null; } } } return side; }; // two teams, or null when an odd ring forbids it
  G.reach = (net, from) => { const { dist } = G.bfs(net, from); return range(net.n).filter((i) => dist[i] < Infinity); };
  G.strong = (net) => { const seen = new Set(), all = []; for (const i of range(net.n)) if (!seen.has(i)) { const mine = G.reach(net, i).filter((j) => G.reach(net, j).includes(i)); mine.forEach((j) => seen.add(j)); all.push(mine); } return all; };

  // ---- best answers -----------------------------------------------------------------------------
  G.mst = (net) => { const g = range(net.n), f = (i) => (g[i] === i ? i : (g[i] = f(g[i]))), order = range(net.links.length).sort((p, q) => net.links[p].w - net.links[q].w || p - q), took = []; for (const i of order) { const e = net.links[i]; if (f(e.a) !== f(e.b)) { g[f(e.a)] = f(e.b); took.push(i); } } return { links: took, cost: took.reduce((t, i) => t + net.links[i].w, 0) }; };
  G.joins = (net, links) => G.groups({ ...net, links: links.map((i) => net.links[i]) }).length === 1;
  G.maxflow = (net, from, to) => { const cap = range(net.n).map(() => Array(net.n).fill(0)); net.links.forEach((e) => { cap[e.a][e.b] += e.w; if (!net.directed) cap[e.b][e.a] += e.w; }); const left = cap.map((r) => r.slice()), rounds = []; let flow = 0; for (;;) { const prev = Array(net.n).fill(-1), line = [from]; prev[from] = from; while (line.length) { const i = line.shift(); for (let j = 0; j < net.n; j++) if (prev[j] < 0 && left[i][j] > 0) { prev[j] = i; line.push(j); } } if (prev[to] < 0) { const near = range(net.n).filter((i) => prev[i] >= 0); return { flow, rounds, side: near, cut: range(net.links.length).filter((i) => { const e = net.links[i]; return (near.includes(e.a) && !near.includes(e.b)) || (!net.directed && near.includes(e.b) && !near.includes(e.a)); }) }; } const path = [to]; while (path[0] !== from) path.unshift(prev[path[0]]); const add = Math.min(...path.slice(1).map((x, i) => left[path[i]][x])); path.slice(1).forEach((x, i) => { left[path[i]][x] -= add; left[x][path[i]] += add; }); flow += add; rounds.push({ path, add }); } };
  // Smallest or largest set of `count` things (nodes or links) that passes the test. For up to about 16 things.
  G.bestSet = (count, test, want = 'small') => { let best = null; const all = []; for (let m = 0; m < 1 << count; m++) { let size = 0; for (let k = m; k; k &= k - 1) size += 1; all.push([size, m]); } all.sort((p, q) => (want === 'small' ? p[0] - q[0] : q[0] - p[0]) || p[1] - q[1]); for (const [, m] of all) { const set = range(count).filter((i) => m >> i & 1); if (test(set)) { best = set; break; } } return best; };
  G.covers = (net, set) => net.links.every((e) => set.includes(e.a) || set.includes(e.b)); // every line has an end in the set
  G.apart = (net, set) => net.links.every((e) => !(set.includes(e.a) && set.includes(e.b))); // no two in the set are neighbours
  G.near = (net, set) => range(net.n).every((i) => set.includes(i) || net.links.some((e) => (e.a === i && set.includes(e.b)) || (e.b === i && set.includes(e.a)))); // everyone is in the set or next to it
  G.clique = (net, set) => set.every((a, i) => set.slice(i + 1).every((b) => G.linkOf(net, a, b) >= 0));
  G.pairs = (net, links) => { const used = links.flatMap((i) => [net.links[i].a, net.links[i].b]); return new Set(used).size === used.length; }; // a matching: nobody is in two pairs
  G.colours = (net) => { for (let k = 1; ; k++) { const c = Array(net.n).fill(-1), go = (i) => { if (i === net.n) return true; for (let x = 0; x < k; x++) if (net.links.every((e) => (e.a !== i || c[e.b] !== x) && (e.b !== i || c[e.a] !== x))) { c[i] = x; if (go(i + 1)) return true; c[i] = -1; } return false; }; if (go(0)) return { k, colour: c }; } };
  // Every line once: the nodes of such a walk, or null. ring: it must end where it began.
  G.euler = (net, ring = false) => { const go = (path, used) => { if (used.length === net.links.length) return !ring || path[0] === path[path.length - 1] ? path : null; const i = path[path.length - 1]; for (const [l, e] of net.links.entries()) { if (used.includes(l)) continue; const to = e.a === i ? e.b : !net.directed && e.b === i ? e.a : -1; if (to < 0) continue; const r = go([...path, to], [...used, l]); if (r) return r; } return null; }; const deg = G.degree(net), odd = range(net.n).filter((i) => deg[i] % 2); if (!net.directed && odd.length > (ring ? 0 : 2)) return null; for (const s of odd.length ? odd : range(net.n)) { const r = go([s], []); if (r) return r; } return null; };
  // Every node once: a walk, or null. With numbers on the lines it is the cheapest one. ring: back to the start.
  G.hamilton = (net, { from = 0, ring = false } = {}) => { const out = G.out(net); let best = null; const go = (path, cost) => { if (best && cost >= best.cost) return; const i = path[path.length - 1]; if (path.length === net.n) { if (!ring) { best = { path, cost }; return; } const back = out[i].find((e) => e.to === from); if (back && (!best || cost + back.w < best.cost)) best = { path: [...path, from], cost: cost + back.w }; return; } for (const e of out[i]) if (!path.includes(e.to)) go([...path, e.to], cost + e.w); }; go([from], 0); return best; };
  G.rank = (net, rounds = 60, stay = 0.85) => { let r = Array(net.n).fill(1 / net.n); const out = G.out(net); for (let k = 0; k < rounds; k++) { const next = Array(net.n).fill((1 - stay) / net.n); out.forEach((o, i) => { if (o.length) o.forEach((e) => { next[e.to] += stay * r[i] / o.length; }); else next.forEach((_, j) => { next[j] += stay * r[i] / net.n; }); }); r = next; } return r; };

  // ---- trees ------------------------------------------------------------------------------------
  G.pre = (kids, i = 0) => [i, ...kids[i].filter((c) => c !== null).flatMap((c) => G.pre(kids, c))];
  G.post = (kids, i = 0) => [...kids[i].filter((c) => c !== null).flatMap((c) => G.post(kids, c)), i];
  G.inorder = (kids, i = 0) => { const [l = null, r = null] = kids[i]; return [...(l === null ? [] : G.inorder(kids, l)), i, ...(r === null ? [] : G.inorder(kids, r))]; };
  G.levels = (kids) => { const out = []; let row = [0]; while (row.length) { out.push(row); row = row.flatMap((i) => kids[i].filter((c) => c !== null)); } return out; };
  G.up = (parent, i) => { const r = [i]; while (parent[r[r.length - 1]] >= 0) r.push(parent[r[r.length - 1]]); return r; };
  G.meet = (parent, a, b) => { const up = G.up(parent, a); return G.up(parent, b).find((i) => up.includes(i)); };
  // A search tree from values put in one by one: { nodes, kids: [[left|null, right|null]] }.
  G.searchTree = (values) => { const nodes = [], kids = []; for (const v of values) { const me = nodes.length; nodes.push(v); kids.push([null, null]); if (!me) continue; for (let i = 0; ;) { const side = v < nodes[i] ? 0 : 1; if (kids[i][side] === null) { kids[i][side] = me; break; } i = kids[i][side]; } } return { nodes, kids: kids.map((k) => (k[0] === null && k[1] === null ? [] : k)) }; };
})(typeof globalThis !== 'undefined' ? globalThis : this);
