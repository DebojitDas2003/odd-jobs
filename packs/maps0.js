// Old Quarter
(() => {
// Handshakes: places, the lines between them, and what you can tell by counting line ends.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()];
  const draw = (net, more = {}, rest = {}) => ({ type: 'net', spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links, directed: net.directed, ...rest });
  const outdegree = (net) => seq(net.n).map((i) => net.links.filter((e) => e.a === i).length);

  const middle = ({ n, spots }) => { const x = spots.reduce((t, p) => t + p.x, 0) / n, y = spots.reduce((t, p) => t + p.y, 0) / n, far = (i) => Math.hypot(spots[i].x - x, spots[i].y - y); return seq(n).sort((i, j) => far(i) - far(j))[0]; };

  // All rings through x that keep clear of the banned places, each as [x, ..., last].
  const rings = (net, x, banned) => { const out = G.out(net), all = [], go = (p) => { for (const { to } of out[p[p.length - 1]]) { if (to === x && p.length > 2) all.push(p); if (to !== x && !p.includes(to) && !banned.includes(to)) go([...p, to]); } }; go([x]); return all; };
  // Beads on tangled threads: the threads cross, but no thread passes behind a bead that is not on it.
  const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  const gap = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
  const tangle = (r, sizes) => {
    const n = sizes.reduce((p, q) => p + q, 0), { spots } = ODD.plan(r, { n, links: n, cols: 3, h: 320 }), ids = r.shuffle(seq(n)), threads = sizes.map((k) => ids.splice(0, k)), links = threads.flatMap((t) => t.slice(1).map((b, i) => ({ a: t[i], b })));
    const clear = links.every((e) => spots.every((p, i) => i === e.a || i === e.b || gap(p, spots[e.a], spots[e.b]) > 36)), over = links.filter((e, i) => links.some((f, j) => i !== j && cross(spots[e.a], spots[e.b], spots[f.a], spots[f.b]))).length;
    return clear && over >= 3 ? { n, spots, links } : null;
  };

  // Nets of four switches, told apart by how many cables end at each.
  const SMALL = [
    { t: '3 3 2 2', links: [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3]], why: 'Two letters turn up three times, the other two twice.' },
    { t: '2 2 2 2', links: [[0, 1], [1, 2], [2, 3], [3, 0]], why: 'All four letters turn up twice.' },
    { t: '3 2 2 1', links: [[0, 1], [0, 2], [1, 2], [0, 3]], why: 'One letter turns up three times, and one only once.' },
    { t: '3 1 1 1', links: [[0, 1], [0, 2], [0, 3]], why: 'One letter is in every pair, the others in one each.' },
    { t: '2 2 1 1', links: [[2, 0], [0, 1], [1, 3]], why: 'Two letters turn up twice, two only once.' },
    { t: '2 2 2 0', links: [[0, 1], [1, 2], [2, 0]], why: 'There is a 0 in it: one of the four letters never turns up.' },
    { t: '1 1 1 1', links: [[0, 1], [2, 3]], why: 'No letter turns up more than once.' },
  ];
  // Tree houses: with all of `links` every house has three bridges. Those in `more` are too many.
  const CAMPS = [
    { spots: [[2, 0], [0, 4], [4, 4], [2, 1.5], [1.3, 3], [2.7, 3]].map(([x, y]) => ({ x, y })), links: [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [0, 3], [1, 4], [2, 5]], more: [[1, 3], [2, 3], [0, 4]] },
    { spots: [[0, 0], [4, 0], [4, 4], [0, 4], [1.3, 1.2], [2.7, 1.2], [2.7, 2.8], [1.3, 2.8]].map(([x, y]) => ({ x, y })), links: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]], more: [[0, 5], [2, 7], [4, 6]] },
    { spots: [[1, 0], [0, 4], [2, 4], [1, 2.4], [4, 0], [3, 4], [5, 4], [4, 2.4]].map(([x, y]) => ({ x, y })), links: [[0, 1], [1, 2], [2, 0], [0, 3], [1, 3], [2, 3], [4, 5], [5, 6], [6, 4], [4, 7], [5, 7], [6, 7]], more: [[0, 4], [2, 5], [3, 7]] },
  ];

  ODD.set({
    id: 'handshakes',
    ideas: [
      {
        term: 'Nodes, edges and degree', idea: 'A graph is a set of things (nodes) and a set of pairs that belong together (edges). The degree of a node is the number of edges that end there. Where a node is drawn and how long a line is means nothing.',
        formula: 'degree(v) = number of edges at v', use: 'Friendships, cables, roads, links between pages. As soon as you draw dots and lines, you can use every graph method there is.',
        breaks: 'A count is too low or too high. Check that both ends of each edge are looked at, and that no edge is stored twice.',
        steps: [
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 7, links: 9 }), (x) => { const d = G.degree(x), top = Math.max(...d); return top >= 4 && d.filter((v) => v === top).length === 1 && d.indexOf(top) !== middle(x); }), d = G.degree(net), best = d.indexOf(Math.max(...d)), names = r.sample(['Ana', 'Raj', 'Mei', 'Tom', 'Zoe', 'Ali', 'Eva', 'Kim', 'Leo', 'Ife'], 7), next = middle(net);
            return { kind: 'trace', goal: 'Who shook the most hands?', say: 'Each line is a handshake between two guests.', pic: draw(net, names.map((t, i) => ({ t, person: (i * 13 + r.int(0, 9)) % 96 })), { size: 58 }), touch: 'nodes', path: [best], tempting: next, miss: Object.fromEntries(seq(7).filter((i) => i !== best).map((i) => [i, d[i] === 1 ? `Only one line ends at ${names[i]}.` : `${d[i]} lines end at ${names[i]}. Somebody has more.`])), nudge: 'Do not mind who stands in the middle. Count the lines at each person.', aha: `${names[best]}, with ${d[best]}. Where somebody stands in the picture says nothing. The lines tell.` };
          },
          (r) => {
            const full = G.until(r, () => G.make(r, { n: 7, links: 9 }), (x) => G.degree(x).includes(1)), alone = G.degree(full).indexOf(1), net = r.chance(0.6) ? G.without(full, { nodes: [alone] }) : full, d = G.degree(net), once = r.shuffle(seq(7).filter((i) => d.filter((v) => v === d[i]).length === 1)).slice(0, 4); if (once.length < 4) return null;
            const names = r.sample(['Quay', 'Mill', 'Park', 'Hill', 'Lake', 'Dock', 'Fair', 'Oak', 'Fort'], 7), said = once.map((i) => `${names[i]} ${d[i] || 'none'}`).join(', '), most = once.slice().sort((p, q) => d[q] - d[p])[0];
            return { kind: 'fill', goal: 'Four signs fell off. Which station is which?', say: `Each line is one track. The old list still says how many end at each: ${said}.`, pic: draw(net, names.map((t, i) => ({ t: once.includes(i) ? '' : t })), { square: true, size: 50 }), slots: once.slice().sort((p, q) => p - q), want: Object.fromEntries(once.map((i) => [i, names[i]])), tray: r.shuffle(once.map((i) => names[i])), no: 'Count the tracks at that station once more.', miss: Object.fromEntries(once.map((i) => [i, d[i] === 0 ? 'No track ends here. Which name goes with that?' : d[i] === 1 ? 'Only one track ends here.' : `${d[i]} tracks end here. Which name goes with that?`])), nudge: 'Go to one empty station and count the tracks that touch it.', aha: `${names[most]} is the only one with ${d[most]}. One count at each place, and the names were back.` };
          },
          (r) => {
            const four = r.sample(SMALL, 4), code = (links) => { const p = r.shuffle(seq(4)); return r.shuffle(links).map(([a, b]) => r.shuffle([L[p[a]], L[p[b]]]).join('')).join(' '); };
            return { kind: 'pair', from: 'Dita, network team', goal: 'Which counts belong to which cupboard?', say: 'Four cupboards, each with switches A to D. AB is a cable from A to B. The counts say how many cables end at each switch, highest first.', pairs: four.map((s) => [code(s.links), s.t, s.why]), mono: 'left', nudge: 'How often does one letter turn up in a row?', aha: 'A letter turns up once for each cable that ends there. You counted lines without a drawing.' };
          },
          { kind: 'trace', from: 'Nils, map team', goal: 'The number is too low. Tap the part that misses roads.', say: 'Each road is stored once, with its two ends. Four roads meet at the market. This says one.', pic: { type: 'tokens', lines: ['let n = ⟦zero:0⟧', 'for (const r of ⟦all:roads⟧) {', '  if (⟦one:r.from === id⟧) {', '    ⟦up:n += 1⟧', '  }', '}', 'return ⟦ret:n⟧'] }, path: ['one'], tempting: 'up', miss: { zero: 'Counting starts at nothing. Right.', all: 'It looks at every road. But what does it ask each one?', up: 'One more for each road that fits. But which ones fit?', ret: 'It gives back what it counted. The counting went wrong before.' }, nudge: 'The road from the harbour to the market: does it get counted?', aha: 'A road has two ends and neither comes first. Ask for from or to.' },
        ],
      },
      {
        term: 'Handshake lemma', idea: 'Add up the degrees of all nodes and you get twice the number of edges, because every edge has two ends and is counted at both. So the sum is always even, whatever the graph looks like.',
        formula: 'sum of degrees = 2 × edges', use: 'A quick check on imported or counted data: the ends must make an even number, and half of it is the number of links.',
        breaks: 'A total is exactly twice what it should be, or odd. Twice: each edge was counted at both ends. Odd: some count is wrong.',
        steps: [
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 5, links: r.int(6, 8) }), (x) => x.links.length > 5 && new Set(G.degree(x)).size > 1), d = G.degree(net), m = net.links.length, names = r.sample(['Ola', 'Rui', 'Bea', 'Kit', 'Mo', 'Isa', 'Dev', 'Lou'], 5);
            return { kind: 'pad', goal: 'How many games were played in all?', say: 'Table tennis night. Everybody says how many games they played, always one against one.', pic: { type: 'row', items: names.map((t, i) => ({ t, person: (i * 19 + r.int(0, 14)) % 96 })), under: d.map((v) => (v === 1 ? '1 game' : `${v} games`)) }, unit: 'games', answer: m, traps: [[2 * m, 'Those are the numbers added up. Who else counted your last game?'], [5, 'That is how many people came.'], [2 * m - 1, 'You added nearly all of them up. But is each game in there only once?']], nudge: 'Two people come off the table. How many of them count that game?', aha: `The numbers make ${2 * m}, the games ${m}. Each game was counted by both players.` };
          },
          (r) => {
            const c = r.pick(CAMPS), n = c.spots.length, m = c.links.length, lines = [...r.shuffle(c.links), ...c.more].map(([a, b]) => ({ a, b }));
            const frames = seq(lines.length + 1).map((k) => { const links = lines.slice(0, k), d = G.degree({ n, links }); return { type: 'net', size: 48, spots: c.spots.map((s, i) => ({ ...s, art: 'tree', t: String(d[i]), fill: d[i] === 3 ? 'butter' : d[i] > 3 ? 'rose' : 'paper' })), links }; });
            return { kind: 'dial', goal: 'Hang up rope bridges until every tree house has exactly three.', say: 'The number is how many bridges end at that tree.', frames, want: m, low: 'Some tree still has fewer than three.', high: 'One tree already has more than three.', ends: ['none', 'many'], nudge: 'How many numbers go up when one bridge is added?', aha: `${m} bridges for ${n} trees, not ${n * 3}. Each bridge counts for the tree at either end.` };
          },
          (r) => {
            const list = (x) => x.join(' '), good = [], bad = [], seen = new Set(), odd = r.int(2, 3);
            while (good.length < 6 - odd || bad.length < odd) {
              const net = G.make(r, { n: 5, links: r.int(4, 7) }), d = G.degree(net), wrong = bad.length < odd && r.chance(0.6); if (wrong) { const i = r.int(0, 4); d[i] += d[i] > 1 && r.chance(0.5) ? -1 : d[i] < 4 ? 1 : -1; }
              if (seen.has(d.slice().sort().join())) continue; if (!wrong && good.length === 6 - odd) continue; seen.add(d.slice().sort().join()); (wrong ? bad : good).push(d);
            }
            const all = r.shuffle([...good, ...bad]), sum = (d) => d.reduce((p, q) => p + q, 0), want = seq(6).filter((i) => sum(all[i]) % 2);
            return { kind: 'mark', from: 'Faisal, site survey', goal: 'Which reports cannot be right?', say: 'Six buildings, five rooms each: how many cables end in each room. Every cable runs from one room to another.', pic: { type: 'grid', cells: seq(3).map((k) => [list(all[k * 2]), list(all[k * 2 + 1])]), wide: 150, max: 60 }, want, fills: ['rose'], miss: Object.fromEntries(all.map((d, i) => [i, sum(d) % 2 ? `That makes ${sum(d)} ends. Each cable has two, so one end is missing.` : `That makes ${sum(d)} ends, enough for ${sum(d) / 2} whole cables.`])), nudge: 'Add up the ends in one building. How many cables would that be?', aha: 'Ends come in pairs, so the sum has to be even. You never saw a single cable.' };
          },
          (r) => { const total = r.int(9000, 48000) * 2 + 1; return { kind: 'choose', from: 'Wen, on call', goal: 'What does the total tell you?', say: `Every user has a friend counter. I added them all up, out of curiosity: ${ODD.num(total)}. That is an odd number.`, right: 'At least one counter is wrong', wrong: [['Nothing, a total may be odd or even', 'One friendship raises two counters. Can the total ever turn odd that way?'], ['Exactly one counter is wrong', 'Three wrong ones can make it odd as well.'], ['Somebody has an odd number of friends', 'Certainly, and that is allowed. Look at the total.']], nudge: 'What does one new friendship do to the total?', aha: 'Odd proves a mistake somewhere. Even proves nothing: two mistakes can cancel out.' }; },
        ],
      },
      {
        term: 'In-degree and out-degree', idea: 'When edges have a direction, each node has two counts: edges that come in and edges that go out. Every edge leaves once and arrives once, so over the whole graph both counts add up to the same number.',
        formula: 'sum of in = sum of out = edges', use: 'Followers against following, packages that need you against packages you need, calls received against calls sent.',
        breaks: 'The answer is right for the opposite question. Say aloud what one arrow means, "a needs b", before you count anything.',
        steps: [
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 7, links: 9, directed: true }), (x) => { const i = G.indegree(x), o = outdegree(x), none = i.filter((v) => !v).length; return none >= 1 && none <= 2 && Math.max(...i) >= 3 && o.every((v) => v > 0) && i.some((v, k) => !v && o[k] > 1); }), into = G.indegree(net), out = outdegree(net), want = seq(7).filter((i) => !into[i]), names = r.sample(['Pia', 'Sam', 'Nour', 'Ben', 'Lin', 'Ada', 'Max', 'Uma', 'Joe', 'Ayo'], 7), star = want.find((i) => out[i] > 1);
            return { kind: 'mark', goal: 'Who goes home without a gift?', say: 'Each arrow is a gift. It runs from the one who gives to the one who gets it.', pic: draw(net, names.map((t, i) => ({ t, person: (i * 17 + r.int(0, 12)) % 96 })), { size: 56 }), touch: 'nodes', want, fills: ['peach'], miss: Object.fromEntries(seq(7).map((i) => [i, into[i] ? `An arrow ends at ${names[i]}. That is a gift.` : `Every arrow at ${names[i]} leads away.`])), nudge: 'Follow each line to its arrowhead. Who never has one?', aha: `${names[star]} gave ${out[star]} and got 0. With arrows, each person has two counts, not one.` };
          },
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 6, links: 8, directed: true, jitter: 0.2 }), (x) => Math.max(...G.indegree(x)) >= 3), into = G.indegree(net), out = outdegree(net), three = r.sample(seq(6).filter((i) => into[i] !== out[i]), 3).sort((a, b) => a - b); if (three.length < 3) return null; const show = three.slice().sort((p, q) => Math.abs(into[q] - out[q]) - Math.abs(into[p] - out[p]))[0];
            return { kind: 'fill', goal: 'How many trams come in, and how many go out?', say: 'Every line is one tram, and it runs one way only.', pic: { type: 'group', share: [5, 4], pics: [draw(net), { type: 'grid', touch: true, head: three.map((i) => L[i]), side: ['in', 'out'], cells: [three.map(() => ''), three.map(() => '')], wide: 76, max: 40 }] }, slots: [0, 3, 1, 4, 2, 5], want: Object.fromEntries(three.flatMap((v, k) => [[k, into[v]], [k + 3, out[v]]])), tray: seq(Math.max(...into, ...out) + 1), reuse: true, no: 'An arrowhead at the stop means in. The other end of a line means out.', nudge: 'Go round one stop. Which lines point at it?', aha: `Stop ${L[show]}: ${into[show]} in, ${out[show]} out. Ask only "how many" and you get half an answer.` };
          },
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 7, links: 9, directed: true }), (x) => { const i = G.indegree(x), o = outdegree(x); return i.some((v, k) => v >= 2 && v <= 3 && o[k] >= 2); }), into = G.indegree(net), out = outdegree(net), at = r.pick(seq(7).filter((k) => into[k] >= 2 && into[k] <= 3 && out[k] >= 2)), names = r.sample(['auth', 'cart', 'date', 'form', 'icon', 'logs', 'mail', 'maps', 'chat', 'sync'], 7), want = net.links.filter((e) => e.b === at).map((e) => e.a), below = net.links.filter((e) => e.a === at).map((e) => e.b);
            return { kind: 'mark', from: 'Abebe, platform', goal: 'Which packages need it directly?', say: `An arrow points from a package to what it needs. "${names[at]}" is being withdrawn tonight.`, pic: draw(net, names.map((t, i) => ({ t, ...(i === at ? { fill: 'butter' } : {}) })), { size: 54, square: true }), touch: seq(7).filter((i) => i !== at), want, fills: ['peach'], tempting: below, miss: Object.fromEntries(seq(7).map((i) => [i, want.includes(i) ? `The arrow runs from ${names[i]} to ${names[at]}, so it needs it.` : below.includes(i) ? `It is the other way round: ${names[at]} needs ${names[i]}.` : `No arrow runs from ${names[i]} to ${names[at]}.`])), nudge: 'Read one arrow aloud: this one needs that one.', aha: 'Arrows in: who counts on you. Arrows out: whom you count on. Warn the first group.' };
          },
          (r) => {
            const call = () => r.int(1, 7) * 10, m = [[0, call(), call()], [call(), 0, call()], [call(), call(), 0]], sent = m.map((x) => x[0] + x[1] + x[2]), got = seq(3).map((j) => m[0][j] + m[1][j] + m[2][j]), lost = r.int(1, 4) * 10, to = r.int(0, 2); got[to] -= lost; if (got.some((v) => v < 10)) return null;
            const S = sent.reduce((p, q) => p + q, 0), T = S - lost, row = sent[0] - got[0]; if (Math.abs(row) === lost || !row || sent.some((v, i) => v === got[i])) return null; const gap2 = sent.reduce((t, v, i) => t + Math.max(0, v - got[i]), 0);
            return { kind: 'pad', from: 'Marek, payments', goal: 'How many calls got lost on the way?', say: 'These three services only call each other. Each counts what it sends and what it gets.', pic: { type: 'table', cols: ['service', 'sent', 'got'], rows: [['shop', sent[0], got[0]], ['bank', sent[1], got[1]], ['post', sent[2], got[2]]] }, unit: 'calls', answer: lost, traps: [[Math.abs(row), 'One service may send more than it gets. That is no loss. Look at all three.'], [gap2, 'You only counted those that sent more. The others got some of that.'], [0, 'Add up what was sent, and then what arrived.']], nudge: 'Every call leaves once. How often should it arrive?', aha: `${S} left, ${T} arrived. One service may send more than it gets, all three together may not.` };
          },
        ],
      },
      {
        term: 'Paths, simple paths and cycles', idea: 'A walk goes from node to node along edges. If it visits no node twice it is a simple path. If it comes back to its start without repeating anything else, it is a cycle. Every walk can be cut down to a simple path.',
        formula: 'walk − detours = simple path', use: 'Breadcrumbs, redirect chains, call chains, user journeys. Questions about "every way through" are questions about simple paths.',
        breaks: 'A search never ends or a list of ways explodes. Never ends: a cycle and no note of where you were. Explodes: you are listing all simple paths.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 8, links: r.int(9, 10) }), end = 7, options = [];
            for (const p of G.allPaths(net, 0, end)) if (p.length >= 4 && p.length <= 5) for (let k = 1; k < p.length - 1; k++) for (const c of rings(net, p[k], p)) { const all = [...p, ...c.slice(1)]; if (c.length <= 4 && net.links.filter((e) => all.includes(e.a) && all.includes(e.b)).length === all.length) options.push([p, k, c]); } if (!options.length) return null;
            const [p, k, c] = r.pick(options), x = p[k], walk = [...p.slice(0, k), ...c, ...p.slice(k)], loop = c.slice(1);
            return { kind: 'mark', goal: 'Which places could they have left out?', say: `They wanted to get from A to ${L[end]}. The dog had other plans: ${walk.map((i) => L[i]).join(', ')}.`, pic: draw(net), touch: 'nodes', want: loop, fills: ['rose'], miss: Object.fromEntries(seq(8).map((i) => [i, loop.includes(i) ? `${L[i]} lies between the two visits to ${L[x]}.` : !i ? 'A is where they set out.' : i === end ? `${L[i]} is where they wanted to go.` : p.includes(i) ? `Look at the lines. Without ${L[i]} they never get to ${L[end]}.` : `They never went to ${L[i]}.`])), nudge: 'Which place comes up twice in the walk?', aha: `They were at ${L[x]} twice. Cut out what lies between, and the way still holds.` };
          },
          (r) => {
            const net = G.make(r, { n: 6, links: 7, jitter: 0.25 }), ways = G.allPaths(net, 0, 5), a = ways.length, few = Math.min(...ways.map((p) => p.length)), short = ways.filter((p) => p.length === few).length, long = Math.max(...ways.map((p) => p.length)); if (a < 3 || a > 5 || long < few + 2) return null;
            return { kind: 'pad', goal: 'How many ways lead from the tent to the flag?', say: 'Visit no place twice. Two ways differ as soon as one road differs.', pic: draw(net, { 0: { art: 'tent', t: '', fill: 'butter' }, 5: { art: 'flag', t: '', fill: 'butter' } }), unit: 'ways', answer: a, traps: [[a - 1, 'One is still missing. Some ways first lead away from the flag.'], [short, 'Those are the shortest ones. Longer ways count too.'], [a + 1, 'One too many. Did one of them pass a place twice?'], [7, 'That is the number of roads.']], nudge: 'Leave the tent by one road and find all its ways. Then the next.', aha: `${a} ways, the longest over ${long - 1} roads. The ones that start in the wrong direction are easily missed.` };
          },
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 8, links: 8 }), (x) => { const b = G.bridges(x).length; return x.links.length === 8 && b >= 3 && b <= 5; }), cut = G.bridges(net), on = [...new Set(seq(8).filter((l) => !cut.includes(l)).flatMap((l) => [net.links[l].a, net.links[l].b]))], round = [on[0]]; const out = G.out(net);
            while (round.length < on.length) round.push(out[round[round.length - 1]].find((e) => on.includes(e.to) && !round.includes(e.to) && !cut.includes(e.l)).to);
            const near = G.bfs(net, on).dist, next = (i) => (on.includes(i) ? round[(round.indexOf(i) + 1) % round.length] : out[i].find((e) => near[e.to] < near[i]).to), links = seq(8).map((i) => ({ a: i, b: next(i) })), k = on.length;
            return { kind: 'mark', from: 'Hana, web team', goal: 'Which pages send each other round and round?', say: 'Each page sends you on to one other. The browser gives up: too many redirects.', pic: { type: 'net', directed: true, square: true, spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i] })), links }, touch: 'nodes', want: on, fills: ['rose'], tempting: seq(8), miss: Object.fromEntries(seq(8).map((i) => [i, on.includes(i) ? `Start at ${L[i]} and follow the arrows. You come back.` : `Nobody comes back to ${L[i]}. It only leads into the ring.`])), nudge: 'Start anywhere and follow the arrows until a page comes up again.', aha: `${k} pages make the ring, the other ${8 - k} only lead into it. Mend one of the ${k}.` };
          },
          (r) => {
            const limit = r.pick([100, 500, 1000, 5000, 10000, 50000, 100000]), k = Math.floor(Math.log2(limit)) + 1, spots = [], links = []; for (let i = 0; i < 4; i++) { spots.push({ x: i * 2, y: 1, t: String(2 ** i), fill: 'sky' }); if (i < 3) { spots.push({ x: i * 2 + 1, y: 0, t: '' }, { x: i * 2 + 1, y: 2, t: '' }); const s = i * 3; links.push({ a: s, b: s + 1 }, { a: s, b: s + 2 }, { a: s + 1, b: s + 3 }, { a: s + 2, b: s + 3 }); } }
            return { kind: 'dial', from: 'Jun, testing', goal: `What is the smallest number of steps with more than ${ODD.num(limit)} ways?`, say: 'Each step of the sign-up can go two ways. I want to test every way through. Blue: ways so far.', pic: { type: 'net', size: 34, spots, links }, ticks: seq(20).map((i) => (i ? `${i + 1} steps` : '1 step')), want: k - 1, low: 'Not enough yet. Each step doubles the number of ways.', high: 'You were past it earlier. Each step doubles the number of ways.', ends: ['1', '20'], nudge: 'Three steps make 8 ways. What does the fourth one do?', aha: `${k} steps, ${ODD.num(2 ** k)} ways. Test every fork both ways, not every way through.` };
          },
        ],
      },
      {
        term: 'Connected graphs and components', idea: 'A graph is connected when there is a way from every node to every other. If not, it falls into pieces called components. Inside a piece everybody can reach everybody, between pieces nobody can.',
        formula: 'to join c pieces: c − 1 edges', use: 'Network outages, orphaned records, groups of duplicate accounts, clusters of related tickets: each one is a component.',
        breaks: 'A search from one start misses things. They sit in another piece. Start again from anything not yet visited, until nothing is left.',
        steps: [
          (r) => {
            const net = G.until(r, () => tangle(r, r.pick([[4, 3, 2], [3, 3, 3], [4, 4]])), (x) => x), mine = G.reach(net, 0);
            return { kind: 'mark', goal: 'You lift bead A. Which beads come up with it?', say: 'Where threads cross, they are not tied together.', pic: draw(net, { 0: { fill: 'butter' } }), touch: seq(net.n).filter((i) => i), want: mine.filter((i) => i), fills: ['sky'], miss: Object.fromEntries(seq(net.n).map((i) => [i, mine.includes(i) ? `You can follow the threads from A to ${L[i]}, perhaps by way of other beads.` : `Nothing ties ${L[i]} to A, even where threads cross.`])), nudge: 'Start at A. Do not turn off where threads cross.', aha: `${mine.length} beads hang together. The others lie close by, but nothing ties them to A.` };
          },
          (r) => {
            const net = G.make(r, { n: 7, links: 9 }), order = r.shuffle(seq(9)), after = seq(8).map((k) => G.without(net, { links: order.slice(0, k) })), parts = after.map((x) => G.groups(x)), k = parts.findIndex((p) => p.length > 1); if (net.links.length !== 9 || k < 2 || k > 5) return null;
            const [a, b] = parts[k].map((p) => p.length).sort((p, q) => p - q), alone = after.findIndex((x) => G.degree(x).includes(0)); if (a < 2 || alone < 0) return null;
            return { kind: 'dial', goal: 'Stop when some houses can no longer reach the others.', say: 'A storm. At each step one more phone line comes down.', frames: after.map((x) => ({ type: 'net', spots: x.spots.map((s) => ({ x: s.x, y: s.y, art: 'house' })), links: x.links })), ticks: seq(8).map((i) => (i === 1 ? '1 line down' : `${i} lines down`)), want: k, tempting: alone, low: 'Every house can still reach every other, if need be the long way round.', high: 'It fell apart before that. No house has to be all alone for it.', ends: ['calm', 'storm'], nudge: 'Pick one house. Can it still get to all the others somehow?', aha: `After ${k} lines, ${a} houses were cut off from the other ${b}. Yet each still had a neighbour.` };
          },
          (r) => {
            const net = G.make(r, { n: 9, links: 11 }), keep = r.sample(seq(net.links.length), r.int(4, 6)), x = { ...net, links: net.links.filter((_, i) => keep.includes(i)) }, parts = G.groups(x), g = parts.length, lone = parts.filter((p) => p.length === 1).length; if (g < 3 || g > 5 || lone < 1 || lone > 2 || lone === g - 1) return null;
            return { kind: 'pad', from: 'Tala, IT', goal: 'What is the smallest number of new cables that joins everybody?', say: 'Two firms, one office network. A message may pass through as many desks as it likes.', pic: draw(x, seq(9).map(() => ({ art: 'laptop', t: '' }))), unit: 'cables', answer: g - 1, traps: [[g, `There are ${g} separate parts. How many cables join two parts?`], [lone, 'Not only single desks are cut off. Whole groups are too.'], [g + 1, 'Fewer will do. One cable can bring in a whole group.']], nudge: 'Circle what already hangs together. What does one new cable do?', aha: `${g} parts, ${g - 1} cables. Each new cable turns two parts into one.` };
          },
          (r) => { const n = r.int(9, 24); return { kind: 'choose', from: 'Rosa, field team', goal: 'Is everything joined up?', say: `We have ${n} weather stations and ${n - 1} radio links between them. Every station has at least one link.`, right: 'Maybe not, a ring would waste a link', wrong: [['Yes, that is exactly enough links', 'Enough, if none is wasted. A link inside a group brings nobody new.'], ['Yes, because no station is without a link', 'Two stations may be linked to each other and to nobody else.'], ['No, it takes a link for each station', `${n - 1} can do it: the first link joins two, each later one adds one.`]], nudge: 'Try it with 6 stations and 5 links. Start with a ring of 4.', aha: 'A ring of 4 and a pair: 6 stations, 5 links, two parts. The number alone proves nothing.' }; },
        ],
      },
    ],
  });
})();
})();
(() => {
// Map Maker: ways to write a net down. A table of pairs, a list for each place, one long list of lines, and when two drawings are the same net.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()];
  const draw = (net, more = {}, rest = {}) => ({ type: 'net', spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links, ...rest });
  const mates = (net) => G.out(net).map((o) => o.map((e) => e.to));
  const dot = (on, art) => (on ? { t: '', fill: 'sky-d', ...(art ? { art, fill: 'sky' } : {}) } : '');

  // Do two lines cross, and how close does a line come to a place that is not on it?
  const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x), cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
  const gap = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
  const trim = (a, b, by) => { const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, k = by / d; return k >= 0.5 ? null : [{ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k }, { x: b.x - (b.x - a.x) * k, y: b.y - (b.y - a.y) * k }]; };
  const knots = (spots, links, by = 0) => { const cut = links.map((e) => trim(spots[e.a], spots[e.b], by)); return links.reduce((t, e, i) => t + links.filter((f, j) => j > i && ![f.a, f.b].includes(e.a) && ![f.a, f.b].includes(e.b) && cut[i] && cut[j] && cross(...cut[i], ...cut[j])).length, 0); };
  const near = (spots, links) => Math.min(...links.flatMap((e) => spots.flatMap((p, i) => (i === e.a || i === e.b ? [] : [gap(p, spots[e.a], spots[e.b])]))));
  // Other places for the same net: at most `most` crossings, and no line behind a place that is not on it.
  const lay = (r, net, most) => { for (let k = 0; k < 40; k++) { const spots = r.shuffle(G.make(r, { n: net.n, links: net.n, jitter: 0.35 }).spots); if (near(spots, net.links) > 30 && knots(spots, net.links) <= most) return spots; } return null; };
  // All ways to give the places of net a the names of net b so that the lines fit.
  const fits = (a, b) => { const all = [], go = (f) => { const i = f.length; if (i === a.n) { all.push(f); return; } for (let x = 0; x < b.n; x++) if (!f.includes(x) && f.every((y, j) => (G.linkOf(a, i, j) >= 0) === (G.linkOf(b, x, y) >= 0))) go([...f, x]); }; go([]); return all; };

  // Five molecules with six atoms, and ways to draw them on squared paper.
  const ATOMS = { chain: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]], early: [[0, 1], [1, 2], [2, 3], [3, 4], [1, 5]], middle: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5]], two: [[0, 1], [1, 2], [2, 3], [1, 4], [2, 5]], four: [[0, 1], [1, 2], [2, 3], [1, 4], [1, 5]] };
  const sketch = (r, links) => {
    for (let k = 0; k < 200; k++) {
      const at = [[0, 0]], free = (x, y) => !at.some(([p, q]) => p === x && q === y); let ok = true;
      for (let i = 1; i < 6 && ok; i++) { const [px, py] = at[links.find((e) => e[1] === i)[0]], open = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, y]) => [px + x, py + y]).filter(([x, y]) => free(x, y)); if (!open.length) ok = false; else at.push(r.pick(open)); }
      if (!ok || at.some(([x, y], i) => at.some(([p, q], j) => j > i && Math.abs(x - p) + Math.abs(y - q) === 1 && !links.some((e) => e[0] === i && e[1] === j)))) continue;
      const xs = at.map((p) => p[0]), ys = at.map((p) => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys); if (h > 2 || w > 5) continue;
      return at.map(([x, y]) => [x - Math.min(...xs), y - Math.min(...ys)]);
    }
    return null;
  };
  const shape = (at, links) => { const turns = [([x, y]) => [x, y], ([x, y]) => [-x, y], ([x, y]) => [x, -y], ([x, y]) => [-x, -y], ([x, y]) => [y, x], ([x, y]) => [-y, x], ([x, y]) => [y, -x], ([x, y]) => [-y, -x]]; return turns.map((f) => { const p = at.map(f), x0 = Math.min(...p.map((q) => q[0])), y0 = Math.min(...p.map((q) => q[1])), k = p.map(([x, y]) => `${x - x0}.${y - y0}`); return links.map(([a, b]) => [k[a], k[b]].sort().join('-')).sort().join(' '); }).sort()[0]; };
  const atoms = (at, links, size) => ({ type: 'net', keep: true, size, spots: at.map(([x, y]) => ({ x, y, t: '', fill: 'sage' })), links: links.map(([a, b]) => ({ a, b })) });

  ODD.set({
    id: 'mapmaker',
    ideas: [
      {
        term: 'Adjacency matrix', idea: 'A table with a row and a column for every node. A box is filled when an edge runs from the row to the column. Asking about one pair takes one look. Without directions both halves mirror each other.',
        formula: 'n × n boxes, one look for each pair', use: 'Small or very full graphs, distance tables, heat maps of who calls whom, and all methods that work with matrices.',
        breaks: 'One link shows up in every row. All rows are the same array in memory. Make a new row for each node.',
        steps: [
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 6, links: 8 }), (x) => G.degree(x).includes(3)), all = mates(net), s = r.pick(seq(6).filter((i) => all[i].length === 3)), want = all[s];
            return { kind: 'mark', goal: `Where can you sail from ${L[s]} without changing boats?`, say: 'The wall chart shows a boat wherever a ferry joins two islands.', pic: { type: 'group', share: [5, 4], pics: [{ type: 'grid', head: seq(6).map((i) => L[i]), side: seq(6).map((i) => L[i]), cells: seq(6).map((i) => seq(6).map((j) => dot(all[i].includes(j), 'boat'))) }, { ...draw({ ...net, links: [] }, { [s]: { fill: 'butter' } }), touch: true }] }, touch: seq(6).filter((i) => i !== s), want, fills: ['sage'], miss: Object.fromEntries(seq(6).map((i) => [i, want.includes(i) ? `Row ${L[s]} has a boat under ${L[i]}.` : `Row ${L[s]} is empty under ${L[i]}.`])), nudge: `Put a finger on row ${L[s]} and go along it.`, aha: `One row told you all: from ${L[s]} to ${want.map((i) => L[i]).join(', ')}. You never needed the lines on a map.` };
          },
          (r) => {
            const net = G.make(r, { n: 4, links: r.int(3, 4) }), on = net.links.flatMap((e) => [e.a * 4 + e.b, e.b * 4 + e.a]), m = net.links.length;
            return { kind: 'mark', goal: 'Mark every box where a ski track joins the two huts.', say: 'Each row is a hut you start from, each column a hut you go to. Tracks run both ways.', pic: { type: 'group', share: [4, 5], pics: [draw(net, {}, { square: true }), { type: 'grid', touch: true, head: seq(4).map((i) => L[i]), side: seq(4).map((i) => L[i]), cells: seq(4).map((i) => seq(4).map((j) => (i === j ? null : ''))), wide: 58, max: 34 }] }, want: on, fills: ['sky'], tempting: net.links.map((e) => e.a * 4 + e.b), miss: Object.fromEntries(seq(16).map((i) => { const a = Math.floor(i / 4), b = i % 4; return [i, on.includes(i) ? `You can also ski from ${L[a]} to ${L[b]}.` : `No track joins ${L[a]} and ${L[b]}.`]; })), nudge: 'Take one row after the other: from here, where can I ski?', aha: `${m} tracks, ${2 * m} marks. Each track stands in the table twice, once from either side.` };
          },
          (r) => {
            const g = r.int(0, 5), f = r.pick(seq(6).filter((i) => i !== g)), half = r.int(2, 4), lone = r.int(1, 4), pic = (on) => ({ pic: { type: 'grid', cells: seq(6).map((i) => seq(6).map((j) => ({ t: '', fill: i !== j && on(i, j) ? 'sky-d' : 'paper-d' }))), gap: 2 } });
            const pairs = [[pic((i, j) => j === g), 'All the others call the same one', 'One full column: that one is called from every row.'], [pic((i) => i === f), 'One of them calls all the others', 'One full row: that one calls into every column.'], ...r.sample([[pic((i, j) => j === i + 1), 'Each one calls the next, like a chain', 'A staircase: each row calls the column after it.'], [pic((i, j) => (i < half) === (j < half)), 'Two teams that never call each other', 'Two blocks, and nothing where they would meet.'], [pic((i, j) => i !== lone && j !== lone), 'One is left out, the rest all call', 'One row and one column stay empty.']], 2)];
            return { kind: 'pair', from: 'Priya, operations', goal: 'Which picture shows which system?', say: 'Six services. A dark box means: the one in this row calls the one in this column.', pairs, nudge: 'Go along a row: whom does this one call?', aha: 'A full row calls everybody, a full column is called by everybody. One glance, whole system.' };
          },
          { kind: 'trace', from: 'Juma, seating plans', goal: 'Tap the piece that makes everybody a neighbour.', say: 'I link guest 1 with guest 3. Now the table says that every guest sits next to both of them.', pic: { type: 'tokens', lines: ['const row = ⟦zero:Array(n).fill(0)⟧', 'const m = ⟦rows:Array(n).fill(row)⟧', '', 'for (const [a, b] of ⟦links:links⟧) {', '  ⟦ab:m[a][b] = 1⟧', '  ⟦ba:m[b][a] = 1⟧', '}'] }, path: ['rows'], tempting: 'ba', miss: { zero: 'A row of zeros: nobody sits anywhere yet. Right.', links: 'It holds one pair, 1 and 3. That is all it should do.', ab: 'One box for this pair. But in how many rows does it show up?', ba: 'The same pair seen from the other guest. That belongs there.' }, nudge: 'How many rows does this code really make?', aha: 'fill(row) puts the same row in n times. Write in one, and all show it. Make a new row each time.' },
        ],
      },
      {
        term: 'Adjacency list', idea: 'Every node keeps a list of its own neighbours. Nothing is stored for pairs that have no edge, so the size follows the edges. "Who is next to me?" is answered by opening one short list.',
        formula: 'n lists, 2 entries for each edge', use: 'The usual form for walking through a graph: routes, crawlers, dependency trees, friends of friends.',
        breaks: 'An entry points to something that no longer exists. An edge without direction sits in two lists, and only one of them was changed.',
        steps: [
          (r) => {
            const wide = G.make(r, { n: 5, links: 8, jitter: 0.35 }), real = r.sample(seq(wide.links.length), 5), net = { ...wide, links: wide.links.filter((_, i) => real.includes(i)) }, all = mates(net); if (wide.links.length < 7 || all.some((x) => !x.length)) return null;
            return { kind: 'mark', goal: 'Which wires are really there?', say: 'Every house has noted where its own wires go. The dashed lines are only possible places for a wire.', pic: { type: 'group', way: 'across', share: [2, 3], pics: [{ type: 'table', cols: ['house', 'wires to'], rows: seq(5).map((i) => [L[i], all[i].map((j) => L[j]).join('  ')]), wide: [0.42, 0.58] }, { ...draw({ ...wide, links: wide.links.map(({ a, b }) => ({ a, b, dash: true })) }, seq(5).map((i) => ({ art: 'house', t: L[i] }))), touch: true }] }, touch: 'links', want: real.map((i) => `l${i}`), fills: ['sky'], miss: Object.fromEntries(wide.links.map(({ a, b }, i) => [`l${i}`, real.includes(i) ? `${L[a]} has ${L[b]} on its list.` : `${L[a]} does not name ${L[b]}, and ${L[b]} does not name ${L[a]}.`])), nudge: 'Stand at one house and go through its list.', aha: 'Each house knows only its own wires. Put their notes together and you have the whole map.' };
          },
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 5, links: 6, jitter: 0.35 }), (x) => { const d = G.degree(x); return Math.max(...d) === 3 && d.includes(1) && d.filter((v) => v === 1).length < 3; }), all = mates(net).map((x) => r.shuffle(x)), gone = all.map((x) => r.int(0, x.length - 1)), slots = seq(5).map((i) => i * 3 + gone[i]);
            return { kind: 'fill', goal: 'One name has worn off on every sign. Write it in again.', say: 'At each tram stop a sign names all the stops you can reach directly.', pic: { type: 'group', way: 'across', share: [6, 5], pics: [draw(net, {}, { size: 42 }), { type: 'grid', touch: true, side: seq(5).map((i) => L[i]), cells: all.map((x, i) => seq(3).map((k) => (k >= x.length ? null : k === gone[i] ? '' : { t: L[x[k]], fill: 'lilac' }))), max: 38 }] }, slots, want: Object.fromEntries(seq(5).map((i) => [slots[i], L[all[i][gone[i]]]])), tray: seq(5).map((i) => L[i]), reuse: true, miss: Object.fromEntries(seq(5).map((i) => [slots[i], all[i].length === 1 ? `Only one line leaves ${L[i]}. Where does it lead?` : `Follow the ${all[i].length} lines at ${L[i]}. Which end is not on its sign?`])), no: 'Compare the lines at that stop with the names on its sign.', nudge: 'Go to one stop. Which of its lines is missing on the sign?', aha: 'Three lines, three names. One line, one name. Nobody writes down where you cannot go.' };
          },
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 5, links: 6 }), (x) => { const d = G.degree(x); return Math.max(...d) === 3 && Math.min(...d) > 0; }), names = r.sample(['Ada', 'Raj', 'Mei', 'Tom', 'Zoe', 'Ali', 'Eva', 'Kim', 'Leo', 'Ife', 'Dina', 'Kofi'], 5), all = mates(net), x = r.pick(seq(5).filter((i) => all[i].length > 1)), id = (i, k) => i * 3 + k, cells = seq(5).flatMap((i) => all[i].map((j, k) => ({ i, j, at: id(i, k) }))), own = cells.filter((c) => c.i === x).map((c) => c.at), other = cells.filter((c) => c.j === x).map((c) => c.at);
            return { kind: 'mark', from: 'Omar, contacts', goal: 'Which entries have to be deleted?', say: `${names[x]} is closing the account. For every person we keep the list of their friends.`, pic: { type: 'grid', side: names, cells: all.map((l) => seq(3).map((k) => (k < l.length ? names[l[k]] : null))), wide: 72, max: 44 }, want: [...own, ...other], fills: ['rose'], tempting: own, miss: Object.fromEntries(cells.map((c) => [c.at, c.i === x ? `The whole list of ${names[x]} goes.` : c.j === x ? `The list of ${names[c.i]} would still name somebody who is gone.` : `Neither ${names[c.i]} nor ${names[c.j]} is leaving.`])), nudge: `Where does ${names[x]} turn up, apart from the own list?`, aha: `The own list says where to look: at ${all[x].map((j) => names[j]).join(all[x].length === 2 ? ' and ' : ', ')}. Nobody else needs checking.` };
          },
          { kind: 'choose', from: 'Tariq, chat', goal: 'What would you change?', say: 'We have 3 million users. For each message we ask: has the reader blocked this sender? One reader has a list of 200,000 blocked people, and messages to that inbox crawl.', right: 'Turn every block list into a set', wrong: [['Use one big table, everybody against everybody', '3 million by 3 million: 9 million million boxes, nearly all of them empty.'], ['Sort each list, the newest block first', 'Most senders are not on it. To be sure of that, you read to the end.'], ['Remember the answer for each pair', 'Every new sender is a first time, and the first time reads all 200,000.']], nudge: 'What does a list have to do to say no?', aha: 'A list says at once who is next to you. To ask "is this one in it?", use a set.' },
        ],
      },
      {
        term: 'Edge list', idea: 'Write down one line for each edge: from, to, and perhaps a number. It is the smallest and simplest form, easy to add to, to sort and to send. But it knows nothing about neighbours, so every such question reads the whole list.',
        formula: 'pair: table · neighbours: lists · all edges: edge list', use: 'Import files, join tables in SQL, event logs, and methods that take the edges from cheap to dear.',
        breaks: 'Each step of a search takes as long as reading all edges. Read the list once at the start and build a list for each node from it.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 7, links: 9 }), { prev, dist } = G.bfs(net, 0), end = 6, best = G.route(prev, end), long = G.allPaths(net, 0, end).filter((p) => p.length > best.length && p.length <= best.length + 2); if (net.links.length !== 9 || dist[end] < 3 || !long.length) return null;
            const list = r.shuffle(net.links).map(({ a, b }) => r.shuffle([L[a], L[b]]).join(' · '));
            return { kind: 'walk', goal: `Get from A to ${L[end]} through as few tunnels as you can.`, say: 'The cave map got wet. All that is left is the list of tunnels: each one joins two halls.', pic: { type: 'group', share: [3, 2], pics: [{ ...draw({ ...net, links: [] }, { 0: { fill: 'butter' } }), touch: true }, { type: 'grid', cells: seq(3).map((i) => list.slice(i * 3, i * 3 + 3).map((t) => ({ t, fill: 'lilac' }))), wide: 96, max: 36 }] }, net, from: 0, to: end, unit: 'tunnels', tempting: r.pick(long), nudge: `Start at the other end: which tunnels touch ${L[end]}?`, aha: 'In every hall you had to read the whole list again. It holds every tunnel, but knows no hall.' };
          },
          (r) => {
            const n = r.int(8, 14), m = r.int(n + 3, 2 * n), d = r.int(3, 5), [a, b] = r.sample([...'BCDEFG'], 2), tray = [1, d, n, m].sort((p, q) => p - q);
            const mini = [{ type: 'grid', cells: seq(5).map((i) => seq(5).map((j) => ({ t: '', fill: i !== j && [1, 4, 6].includes(i + j) ? 'sky-d' : 'paper-d' }))), max: 13, gap: 2 }, { type: 'grid', cells: [3, 1, 2, 3, 1].map((k) => seq(4).map((j) => (j > k ? null : { t: '', fill: j ? 'sky-d' : 'lilac-d' }))), max: 13, gap: 2 }, { type: 'grid', cells: seq(5).map(() => [{ t: '', fill: 'sky-d' }, { t: '', fill: 'sky-d' }]), max: 13, gap: 2 }];
            return { kind: 'fill', goal: 'How many entries must you read, at most?', say: `${n} places, ${m} roads, and ${d} of them meet at ${a}. The chart has a box for every pair, the cards name the neighbours, the log has a line for each road.`, pic: { type: 'group', share: [2, 3], pics: [{ type: 'group', way: 'across', share: [40, 20, 20, 20], pics: [{ type: 'text', t: ' ' }, ...mini] }, { type: 'table', touch: true, cols: ['', 'chart', 'cards', 'log'], rows: [[`${a} next to ${b}?`, '', '', ''], [`all next to ${a}`, '', '', '']], wide: [0.4, 0.2, 0.2, 0.2] }] }, slots: [1, 2, 3, 5, 6, 7], want: { 1: 1, 2: d, 3: m, 5: n, 6: d, 7: m }, tray, reuse: true, miss: { 1: `Row ${a}, column ${b}. That is a single box.`, 2: `Card ${a} has ${d} names, and ${b} may be the last one.`, 3: 'That road may stand in the last line, or in none.', 5: `A whole row, with one box for each of the ${n} places.`, 6: `Card ${a} names them all and nothing else.`, 7: `Roads from ${a} may stand anywhere in the log.` }, no: 'Where does your finger start on that page, and when may it stop?', nudge: 'Put a finger on the page. When may it stop?', aha: `The chart is best for one pair, the cards for all neighbours. The log can take all ${m} lines for either.` };
          },
          { kind: 'pair', from: 'Milo, data team', goal: 'Which form fits which job?', say: 'The same links, written down in three ways. Four jobs, and one of them none can do.', pairs: [['A table of all pairs', 'Ask all day long: are these two linked?', 'That is about two given nodes. Which form knows it after one look?'], ['A list for each node', 'Go on from page to page, link by link', 'At each page you need its own links, and nothing else.'], ['One long list of links', 'Hand all links to another team, as a file', 'One line for each link: easy to write, to send and to read in.']], extra: [['Name the shortest way without a search', 'None of the three knows ways. They only know single links.']], nudge: 'Ask of each job: what does it want to look up?', aha: 'No form is best. The question you ask most often picks it.' },
          { kind: 'choose', from: 'Ilse, fibre network', goal: 'Which form would you give it?', say: 'We sort 3,000 possible cables by price and go down the list once: dig this one, or not? A colleague wants to turn it all into a table first.', right: 'Leave it as one list of cables', wrong: [['Make the table, it answers faster', 'Faster for "are these two joined?" Nobody asks that here.'], ['Make a list of cables for each town', 'Good for going from town to town. This job goes from cheap to dear.'], ['Keep all three, to be safe', 'Then every new price has to be changed in three places.']], nudge: 'What does this job read, and in which order?', aha: 'Sort once, read once, from top to bottom. If nobody asks for neighbours, the plain list wins.' },
        ],
      },
      {
        term: 'Sparse and dense graphs', idea: 'Dense means that most possible edges are there, sparse that only a few are. Real graphs are nearly always sparse: a node keeps a handful of edges however large the whole grows. Then a table is nearly empty, and lists win.',
        formula: 'share filled ≈ average degree ÷ n', use: 'Choosing how to store a graph, and judging a method: n² is fine for a full graph and wasteful for one with 3 edges at each node.',
        breaks: 'Memory runs out although there are few edges. Something sets aside a box for every pair. Look for n × n.',
        steps: [
          (r) => {
            const k = r.pick([2, 2, 4]), f = k === 2 ? r.int(3, 6) : r.int(2, 3), at = k * f, sizes = seq(10).map((i) => i + 5), on = (n, i, j) => { const d = Math.min((i - j + n) % n, (j - i + n) % n); return d > 0 && d <= k / 2; };
            return { kind: 'dial', goal: `Let the club grow until only one box in ${f} is dark.`, say: `A dark box: these two know each other. However large the club gets, everybody knows exactly ${k} others.`, frames: sizes.map((n) => ({ type: 'grid', cells: seq(n).map((i) => seq(n).map((j) => ({ t: '', fill: on(n, i, j) ? 'sky-d' : 'paper-d' }))), max: 26, gap: 2 })), ticks: sizes.map((n) => `${n} members`), want: at - 5, start: at === 5 ? 9 : 0, low: 'It is still fuller than that. Count the dark boxes in one row.', high: 'It is emptier than that by now. Count the dark boxes in one row.', ends: ['small', 'large'], nudge: 'Every row looks alike, so one row will do.', aha: `${k} dark boxes in a row of ${at}. The club grows, the friends do not, so the table empties.` };
          },
          (r) => {
            const clubs = [G.make(r, { n: 4, links: 6 }), G.make(r, { n: 6, links: 8 }), G.make(r, { n: 7, links: r.int(9, 10) }), G.make(r, { n: 8, links: r.int(10, 12) })], size = (x) => x.links.length, all = (x) => x.n * (x.n - 1) / 2, pic = (x) => ({ pic: { type: 'net', size: 17, spots: x.spots.map((s) => ({ x: s.x, y: s.y, t: '', fill: 'peach' })), links: x.links.map(({ a, b }) => ({ a, b })) } }); if (size(clubs[0]) < 5 || clubs.slice(1).some((x) => size(x) / all(x) > 0.6 || size(x) < 8)) return null;
            const [best, ...rest] = clubs, wrong = rest.sort((p, q) => size(q) - size(p));
            return { kind: 'choose', goal: 'In which club does nearly everybody know everybody?', say: 'Each line joins two people who know each other.', right: pic(best), wrong: wrong.map((x) => [pic(x), `${size(x)} lines, but ${x.n} people could have ${all(x)}.`]), nudge: 'Do not count the lines. Look for two who do not know each other.', aha: `${size(best)} lines of ${all(best)} possible ones. The other clubs have more lines, and even more gaps.` };
          },
          (r) => {
            const u = r.pick([2000, 4000, 5000, 10000, 20000, 50000]), k = r.pick([20, 40, 50, 100, 200]), out = 1000 * k / u; if (!Number.isInteger(out) || out < 2 || out > 25) return null;
            return { kind: 'pad', from: 'Noor, social app', goal: 'Of every 1,000 boxes, how many are filled?', say: `We keep a table with a box for every two users. There are ${ODD.num(u)} users, and each has about ${k} friends.`, pic: { type: 'split', parts: [{ n: k, t: '', fill: 'rose' }, { n: u - k, t: `one row: ${ODD.num(u)} boxes`, fill: 'paper' }] }, answer: out, unit: 'boxes', traps: [[k, `That is a whole row, and a row has ${ODD.num(u)} boxes.`], [1000 - out, 'Those are the empty ones.'], [2 * out, `A row holds ${k} filled boxes, not ${2 * k}. Nothing is counted twice there.`]], nudge: 'Take one row. How long is it, and how much of it is filled?', aha: `${k} in ${ODD.num(u)} is ${out} in 1,000. The other ${1000 - out} boxes store that nothing is there.` };
          },
          (r) => {
            const full = r.sample([['Warehouses, distances', 300, 299], ['Songs, how alike', 5000, 4999], ['Currencies, rates', 160, 159], ['Teams, results', 20, 19], ['Colours, contrast', 256, 255]], r.int(2, 3)), thin = r.sample([['Street crossings', 40000, 3], ['Users, friends', 900000, 130], ['Web pages, links', 2000000, 40], ['Power poles', 12000, 2], ['Code packages', 30000, 8], ['Songs, next played', 5000, 6]], 6 - full.length), all = r.shuffle([...full, ...thin]);
            return { kind: 'mark', from: 'Petra, architecture', goal: 'Which of these would you keep in a table of pairs?', say: 'A table takes one box for every two of them, whether it is filled or not.', pic: { type: 'table', cols: ['what', 'how many', 'each linked to'], rows: all.map(([t, n, k]) => [{ t, fill: 'paper' }, ODD.num(n), ODD.num(k)]), wide: [0.46, 0.25, 0.29], first: false }, touch: seq(6).map((i) => i * 3), want: seq(6).filter((i) => full.includes(all[i])).map((i) => i * 3), fills: ['sage'], miss: Object.fromEntries(all.map(([, n, k], i) => [i * 3, k === n - 1 ? 'Each one is linked to all the others. No box stays empty.' : `A row would have ${ODD.num(n)} boxes, and only ${k} would be filled.`])), nudge: 'Compare the two numbers. How much of a row would be filled?', aha: 'Linked to nearly all: take the table. Linked to a few: take the lists. Size alone does not decide.' };
          },
        ],
      },
      {
        term: 'Graph isomorphism', idea: 'Two drawings show the same graph when you can rename the nodes of one so that all edges match the other. Bent lines, other places and crossings do not count. Only who is joined to whom does.',
        formula: 'same graph = same edges after renaming', use: 'Searching molecules, comparing network plans or circuit boards, and finding repeated structures in code.',
        breaks: 'Two different graphs pass as equal. Equal numbers of nodes, edges and degrees are necessary, but not enough. Compare who is next to whom.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 6, links: 8, jitter: 0.3 }), flat = net.spots.map((p) => ({ x: p.x, y: p.y * 1.7 })), mess = r.shuffle(flat), at = (t) => flat.map((p, i) => ({ x: Math.round(mess[i].x + (p.x - mess[i].x) * t), y: Math.round(mess[i].y + (p.y - mess[i].y) * t) }));
            const spots = seq(13).map((i) => at(Math.min(1, i / 10))), free = spots.map((s) => knots(s, net.links) === 0), lo = free.indexOf(true), hi = free.lastIndexOf(true); if (lo < 4 || free.slice(lo).includes(false) || knots(spots[0], net.links, 12) < 2 || near(spots[0], net.links) < 14) return null;
            if (spots.some((s) => s.some((p, i) => s.some((q, j) => j < i && Math.hypot(p.x - q.x, p.y - q.y) < 24)))) return null; // pins never sit on each other
            if (spots.some((s, i) => (free[i] ? near(s, net.links) < 16 : knots(s, net.links) < 1))) return null;
            return { kind: 'dial', goal: 'Slide the pins until no two threads cross.', say: 'Six pins on a board, with threads tied between them. No thread is cut and none is added.', frames: spots.map((s) => ({ type: 'net', size: 34, spots: s.map((p, i) => ({ ...p, t: L[i], fill: 'peach' })), links: net.links.map(({ a, b }) => ({ a, b })) })), ticks: seq(13).map((i) => (i ? `${i} cm` : 'start')), want: [lo, hi], start: 0, tempting: lo - 1, low: 'Two threads still cross.', high: 'They are free already.', nudge: 'Do not look at the whole heap. Follow one thread at a time.', aha: `The same ${net.links.length} threads between the same pins. Tangled or tidy, it was one net all along.` };
          },
          (r) => {
            const net = G.make(r, { n: 6, links: r.int(6, 8), jitter: 0.35 }), names = r.sample(['Ada', 'Raj', 'Mei', 'Tom', 'Zoe', 'Ali', 'Eva', 'Kim', 'Leo', 'Ife', 'Sol', 'Bo'], 6), p = r.shuffle(seq(6)), low = { n: 6, links: r.shuffle(net.links).map(({ a, b }) => ({ a: p.indexOf(a), b: p.indexOf(b) })) }, spots = lay(r, low, 1); if (!spots) return null;
            const set = r.sample(seq(6), 2), slots = seq(6).filter((i) => !set.includes(i)), d = G.degree(low); if (fits(low, net).filter((f) => set.every((i) => f[i] === p[i])).length !== 1) return null;
            return { kind: 'fill', goal: 'Who sits where after lunch?', say: 'A line joins two friends. After lunch the same six sat down in other places.', pic: { type: 'group', pics: [draw(net, names.map((t) => ({ t, fill: 'lilac' })), { size: 40 }), { ...draw({ ...low, spots }, seq(6).map((i) => ({ t: set.includes(i) ? names[p[i]] : '', fill: 'lilac' })), { size: 40 }), touch: true }] }, slots, want: Object.fromEntries(slots.map((i) => [i, names[p[i]]])), tray: r.shuffle(slots.map((i) => names[p[i]])), miss: Object.fromEntries(slots.map((i) => [i, `This one has ${d[i]} ${d[i] === 1 ? 'friend' : 'friends'}. Who above has as many, and the same ones?`])), no: 'Compare the friends, not the places.', nudge: `Start at ${names[p[set[0]]]}. Who are the friends above, and who below?`, aha: 'No friendship changed. A place in the net is known by its neighbours, not by where it is drawn.' };
          },
          (r) => {
            const t = r.pick(['early', 'middle', 'two']), first = sketch(r, ATOMS[t]), again = sketch(r, ATOMS[t]); if (!first || !again || shape(first, ATOMS[t]) === shape(again, ATOMS[t])) return null;
            const why = { chain: 'One long chain. The one above branches.', early: t === 'two' ? 'It branches at one atom only. Above there are two.' : 'Here the branch is next to an end. Above it is in the middle.', middle: t === 'two' ? 'It branches at one atom only. Above there are two.' : 'Here the branch is in the middle. Above it is next to an end.', two: 'It branches at two atoms. Above there is only one.', four: 'One atom has four neighbours. There is none like that above.' };
            const wrong = [...(t === 'early' ? ['middle'] : t === 'middle' ? ['early'] : [r.pick(['early', 'middle'])]), ...r.sample(['chain', 'four', ...(t === 'two' ? [] : ['two'])], 2)].map((k) => [k, sketch(r, ATOMS[k])]); if (wrong.some((x) => !x[1])) return null;
            return { kind: 'choose', from: 'Bela, chemistry', goal: 'Which drawing shows the same molecule as the one on top?', say: 'Our search only finds a molecule if it is drawn in the same way. Atoms are dots.', pic: atoms(first, ATOMS[t], 22), right: { pic: atoms(again, ATOMS[t], 15) }, wrong: wrong.map(([k, at]) => [{ pic: atoms(at, ATOMS[k], 15) }, why[k]]), nudge: 'Find the atom with three neighbours. How far is it from the ends?', aha: 'All have six atoms and five bonds. Only the way they are joined tells them apart.' };
          },
          (r) => {
            const now = G.make(r, { n: 7, links: 9, jitter: 0.35 }), out = r.pick(seq(now.links.length).filter((i) => !G.bridges(now).includes(i))), old = { n: 7, links: now.links.filter((_, i) => i !== out) }, spots = lay(r, old, 1); if (out === undefined || !spots) return null; const { a: x, b: y } = now.links[out], len = (e) => Math.hypot(now.spots[e.a].x - now.spots[e.b].x, now.spots[e.a].y - now.spots[e.b].y), far = seq(now.links.length).filter((i) => i !== out).sort((i, j) => len(now.links[j]) - len(now.links[i]))[0];
            return { kind: 'trace', from: 'Joris, network map', goal: 'One cable was not there on Monday. Tap it.', say: 'Monday is on top, today is below. The tool draws the picture anew every time.', pic: { type: 'group', pics: [draw({ ...old, spots }, seq(7).map(() => ({ fill: 'lilac' })), { size: 34, square: true }), { ...draw(now, {}, { size: 34, square: true }), touch: true }] }, touch: 'links', path: [`l${out}`], tempting: `l${far}`, miss: Object.fromEntries(now.links.map(({ a, b }, i) => [`l${i}`, `${L[a]} and ${L[b]} were joined on Monday too.`])), nudge: 'Take one place. Does it have the same neighbours in both pictures?', aha: `${L[x]} to ${L[y]} is new. The names stayed, so you could check cable by cable. Without names it is hard.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// One Town: the same dots and lines, with numbers, doubles, pieces, every pair, and the missing pairs.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()];
  const draw = (net, more = {}) => ({ type: 'net', spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links, directed: net.directed });
  const names = ['Ana', 'Bo', 'Cem', 'Dia', 'Eli', 'Fay', 'Gus', 'Hua', 'Ivo'];
  const ring = [{ x: 1, y: 0 }, { x: 2, y: 1 }, { x: 1.7, y: 2 }, { x: 0.3, y: 2 }, { x: 0, y: 1 }];
  const k5 = { n: 5, links: seq(5).flatMap((a) => seq(5).filter((b) => b > a).map((b) => ({ a, b, w: 1 }))) };
  const stops = ['Oak', 'Mill', 'Park', 'Quay'];
  ODD.set({
    id: 'sametown',
    ideas: [
      {
        term: 'Weighted graph', idea: 'A graph is places and the lines between them. When each line carries a number, such as minutes or price, the graph is weighted, and the best way is the one with the smallest total, not the fewest lines.',
        formula: 'cost of a way = sum of its line numbers', use: 'Maps, flight fares, network delay and delivery costs. The same drawing gives different answers for each kind of number.',
        breaks: 'The route looks short and arrives late. Check whether the code counts lines when it should add the numbers on them.',
        steps: [
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 6, links: 8, weights: [1, 9] }), (x) => G.dijkstra({ ...x, links: x.links.map((e) => ({ ...e, w: e.w + 100 })) }, 0).dist[5] % 100 > G.dijkstra(x, 0).dist[5]), d = G.dijkstra(net, 0);
            return { kind: 'walk', goal: 'Sail from A to F and pay as few coins as you can.', say: 'A number is the price of that ferry, in coins.', pic: draw(net), net, from: 0, to: 5, unit: 'coins', nudge: 'The way with the fewest ferries costs more than it needs to.', aha: `${d.dist[5]} coins. You add the prices, you do not count the boats.` };
          },
          (r) => {
            const net = G.make(r, { n: 6, links: 9, weights: [1, 9] });
            return { kind: 'mark', goal: 'Lay cable so every house is joined, at the lowest total price.', say: 'A number is the price of laying that cable.', pic: draw(net, Object.fromEntries(seq(6).map((i) => [i, { art: 'house' }]))), rule: { name: 'joined' }, net, nudge: 'Could a cheaper cable do the job of an expensive one?', aha: 'Joined is enough. A cable that closes a ring is money for nothing.' };
          },
          { kind: 'choose', from: 'Priya', goal: 'What is the map missing?', say: 'The shop is 2 roads away, so the app said 4 minutes. The rider took 25. One road is a long hill.', right: 'A number on each road for its own minutes', wrong: [['A bigger number of minutes for each road, the same for all', 'The flat roads would now be wrong. One size does not fit a hill.'], ['An extra junction in the middle of the hill', 'Then the hill counts as two roads. That is a number, badly hidden.'], ['A drawing to exact scale', 'The code reads the data, not the drawing. And scale knows no hills.']], nudge: 'Are all roads the same to a rider?', aha: 'When lines differ, the difference has to be written on the line.' },
          { kind: 'pair', goal: 'Which number goes on each line?', say: 'Four apps, one rail map. Each wants a different best way.', pairs: [['Cheapest trip', 'The price of that leg', 'Money adds up, so price goes on the line.'], ['Soonest arrival', 'The minutes that leg takes', 'Time is what adds up here.'], ['Fewest stops', 'A 1 on every line', 'With all ones, the total is the number of hops.'], ['Greenest trip', 'The grams of carbon for that leg', 'Carbon adds up leg by leg.']], extra: [['The colour of the line', 'Colours do not add up. Nobody gets there sooner for blue.']], nudge: 'Ask of each app: what would you add up along the way?', aha: 'Same dots, same lines, new numbers, and the best way can change.' },
        ],
      },
      {
        term: 'Double lines and self-loops', idea: 'Two places may be joined by more than one line, and a line may start and end at the same place. A graph with double lines is a multigraph. A line back to itself is a self-loop, and it has two ends there.',
        formula: 'a self-loop adds 2 to the degree', use: 'Several flights between two cities, repeated payments, a state that stays as it is after a button press.',
        breaks: 'A record vanishes or a count is off by one. Check whether one slot per pair overwrites, and whether a thing can point to itself.',
        steps: [
          (r) => {
            const [a, b, c, d] = r.shuffle(stops), rows = r.shuffle([[a, b], [a, b], [b, a], [a, c], [b, c], [d, d]]), first = rows.findIndex((x) => x.includes(a) && x.includes(b));
            const want = seq(6).filter((i) => i !== first && rows[i].includes(a) && rows[i].includes(b));
            return { kind: 'mark', goal: `Tap the other buses that join the same two stops as bus ${first + 1}.`, say: 'Each bus goes both ways between its two stops.', pic: { type: 'grid', head: ['runs between'], side: seq(6).map((i) => 'bus ' + (i + 1)), cells: rows.map((x) => [x.join(' + ')]), wide: 170, max: 36 }, want, nudge: 'The order of the two stops does not matter for a two-way bus.', aha: `Three buses, one pair of stops: ${a} and ${b}. A town map would draw only one line.` };
          },
          (r) => {
            const [p, a, b, c] = r.shuffle(stops), pool = [[p, a], [a, b], [p, b], [b, c], [a, c], [p, c]], rows = r.shuffle([[p, p], ...r.sample(pool, 5)]), ends = rows.flat().filter((s) => s === p).length;
            if (ends < 3) return null;
            return { kind: 'pad', goal: `How many bus ends stand at ${p}?`, say: 'Each bus has two ends, one in each row. One bus only goes round the block.', pic: { type: 'grid', head: seq(6).map((i) => String(i + 1)), side: ['from', 'to'], cells: [rows.map((x) => x[0]), rows.map((x) => x[1])], max: 46 }, answer: ends, traps: [[ends - 1, 'You counted buses. The round-the-block bus has two ends there.']], nudge: 'Count ends, not buses.', aha: `${ends} ends. A bus that leaves and returns to ${p} counts twice.` };
          },
          { kind: 'choose', from: 'Rafael', goal: 'Which line stops this?', say: 'Our friends table has a row (7, 7). That user is their own friend, and the count shows one too many.', right: 'if (a === b) return', mono: true, wrong: [['if (a > b) return', 'That throws away half of all real friendships.'], ['if (!a || !b) return', 'Both are there. The trouble is that they are the same.'], ['if (a !== b) return', 'Now only self-friends get in.']], nudge: 'What do the two numbers in the bad row have in common?', aha: 'A line from a place to itself is allowed in graphs. Your app may not want it.' },
          (r) => {
            const [a, b, c] = r.sample(seq(18).map((i) => (i + 2) * 5), 3);
            return { kind: 'pad', goal: 'What total does the screen show for Kim to Lee?', say: 'Kim paid Lee three times. Each payment is stored like this.', pic: { type: 'code', lines: [`pay.set('Kim>Lee', ${a})`, `pay.set('Kim>Lee', ${b})`, `pay.set('Kim>Lee', ${c})`, "total = pay.get('Kim>Lee')"] }, answer: c, traps: [[a + b + c, 'That is what was paid. The map keeps only one value for each key.'], [a, 'The first one was written over.'], [a + b, 'Nothing here adds. set replaces.']], nudge: 'What does set do when the key is already there?', aha: `${c}, not ${a + b + c}. One slot per pair cannot hold several lines.` };
          },
        ],
      },
      {
        term: 'Induced subgraph', idea: 'A subgraph is some of the places and some of the lines of a graph, where every kept line still has both its ends. It is induced when you keep every line that runs between the places you kept.',
        formula: 'induced: chosen places + all lines among them', use: 'Exporting a few records with their links, showing one team inside a company chart, testing on a slice of real data.',
        breaks: 'A view shows links to things that are not there, or loses links between things that are. Check the rule for keeping a line.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 7, links: 9 }), set = r.sample(seq(7), 4), inside = seq(net.links.length).filter((l) => set.includes(net.links[l].a) && set.includes(net.links[l].b));
            if (inside.length < 2 || inside.length > 5) return null;
            return { kind: 'mark', goal: 'The four with a ticket go by boat. Tap the friendships aboard.', say: 'A line means two people are friends.', pic: draw(net, Object.fromEntries(seq(7).map((i) => [i, { t: names[i], ...(set.includes(i) ? { fill: 'butter', art: 'ticket' } : {}) }]))), want: inside.map((l) => 'l' + l), nudge: 'A friendship needs both friends on the boat.', aha: `${inside.length} come aboard. Choose the people and the lines among them follow.` };
          },
          (r) => {
            const net = G.make(r, { n: 8, links: 11 }), gone = r.sample(seq(8), 3), left = G.without(net, { nodes: gone }).links.length, touching = net.links.filter((e) => !gone.includes(e.a) || !gone.includes(e.b)).length;
            if (left < 2 || left === touching) return null;
            return { kind: 'pad', goal: 'The flood takes the marked islands. How many bridges still work?', say: 'A bridge needs an island at both ends.', pic: draw(net, Object.fromEntries(gone.map((i) => [i, { fill: 'sky', art: 'drop' }]))), answer: left, traps: [[touching, 'Some of those end in the water.'], [net.links.length, 'That was before the flood.']], nudge: 'Check both ends of each bridge.', aha: `${left} bridges. Remove a place and every line touching it goes too.` };
          },
          { kind: 'choose', from: 'Ji-woo', goal: 'Which rule should the export use?', say: 'People export a few notes. The file has links that point to notes which are not in it.', pic: { type: 'net', spots: [{ x: 0, y: 0, t: 'A', fill: 'butter' }, { x: 1, y: 0, t: 'B', fill: 'butter' }, { x: 2, y: 0, t: 'C' }], links: [{ a: 0, b: 1 }, { a: 1, b: 2 }] }, right: 'Keep a link when both its notes are picked', wrong: [['Keep a link when one of its notes is picked', 'That is the bug you have. B to C goes in, and C does not.'], ['Export every note in the app, to be on the safe side', 'People picked a few. The private ones go along too.'], ['Leave all links out of the file', 'No broken links, and no links. A to B was fine.']], nudge: 'Only the yellow notes are picked. What about B to C?', aha: 'Both ends in, or the line stays out.' },
          { kind: 'choose', from: 'Ana', goal: 'Is this view an induced subgraph?', say: 'We hide weak friendships, under 5. Everybody stays on screen.', pic: { type: 'net', spots: [{ x: 0, y: 1, t: 'A' }, { x: 1, y: 0, t: 'B' }, { x: 2, y: 1, t: 'C' }], links: [{ a: 0, b: 1, w: 8 }, { a: 1, b: 2, w: 7 }, { a: 0, b: 2, w: 2, dash: true }] }, right: 'No, a line between shown people is gone', wrong: [['Yes, because every single person is still on screen', 'Keeping all the people means keeping all their lines too.'], ['No, induced must have fewer people', 'The whole graph counts as induced. Size is not the point.'], ['Yes, weak lines do not count', 'In the data they are lines like any other.']], nudge: 'A and C are both on screen. Is their line?', aha: 'Filtering lines gives a subgraph. Induced only lets you choose the places.' },
        ],
      },
      {
        term: 'Complete graph', idea: 'A graph is complete when every pair of places has a line. With n places each one has n − 1 lines, and every line was counted from both ends, so there are n(n − 1) / 2 of them.',
        formula: 'n(n − 1) / 2', use: 'Comparing every item with every other, everyone calling everyone, testing all pairs of settings. All grow with the square of the size.',
        breaks: 'Fine with 10, unusable with 1,000. Look for a loop inside a loop over the same list.',
        steps: [
          { kind: 'walk', goal: 'Every pair swaps one photo. Walk each line once, ending at home.', say: 'Five friends. A line is one swap.', pic: { type: 'net', spots: ring.map((s, i) => ({ ...s, t: names[i] })), links: k5.links.map((e) => ({ a: e.a, b: e.b })) }, net: k5, from: 0, to: 0, rule: 'lines', nudge: 'Go round the outside first, then the star.', aha: 'Five friends, ten swaps. Each of them was in four.' },
          (r) => {
            const n = r.int(6, 9);
            return { kind: 'pad', goal: `${n} players, each pair plays once. How many games?`, pic: { type: 'row', items: seq(n).map((i) => ({ t: names[i], person: i * 7 })) }, answer: n * (n - 1) / 2, traps: [[n * (n - 1), 'Ana against Bo and Bo against Ana are one game. You counted it twice.'], [n - 1, 'That is how many games one player has.'], [n * n, 'Nobody plays against themselves, and each game has two players.']], nudge: 'How many games does one player have? Then who counted them twice?', aha: `${n} × ${n - 1} / 2 = ${n * (n - 1) / 2}. Each game was seen by both players.` };
          },
          (r) => {
            const n = r.int(5, 9);
            return { kind: 'pad', from: 'Devi', goal: 'How many video streams are flying?', say: `${n} people in our call. Each phone sends its own video straight to every other phone.`, answer: n * (n - 1), traps: [[n * (n - 1) / 2, 'That counts pairs. Each pair needs two streams, one each way.'], [n, 'One camera each, but each sends many copies.'], [n * n, 'No phone sends video to itself.']], nudge: 'Does Ana sending to Bo cover Bo sending to Ana?', aha: `${n} × ${n - 1} = ${n * (n - 1)}. This is why big calls go through a server.` };
          },
          (r) => {
            const max = r.int(20, 90), ns = seq(13).map((i) => i + 3), want = ns.filter((n) => n * (n - 1) / 2 <= max).length - 1;
            return { kind: 'dial', goal: `Turn to the largest team with at most ${max} pairs.`, say: 'The new tool must compare every pair of people in a team.', frames: ns.map((n) => ({ type: 'text', t: `${n} people` })), want, start: 0, low: 'There is room for more people.', high: 'Too many pairs.', ends: ['few', 'many'], nudge: 'Multiply the size by one less, then halve.', aha: `${ns[want]} people make ${ns[want] * (ns[want] - 1) / 2} pairs. One more person adds ${ns[want]}.` };
          },
        ],
      },
      {
        term: 'Complement of a graph', idea: 'Take the same places and flip the lines: join every pair that was not joined, and remove every line that was there. A graph and its complement together make the complete graph.',
        formula: 'lines = n(n − 1) / 2 − old lines', use: 'People you do not follow yet, seats that can be shared because no clash exists, pairs never tested together.',
        breaks: 'The list of missing pairs grows huge, or suggests you to yourself. Store what exists, work out the rest, and leave out self.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 7, links: 9 }), me = r.int(0, 6), friends = G.out(net)[me].map((e) => e.to), want = seq(7).filter((i) => i !== me && !friends.includes(i));
            if (want.length < 2 || friends.length < 2) return null;
            return { kind: 'mark', goal: `Tap everyone ${names[me]} has not met.`, say: 'A line means two people have met.', pic: draw(net, Object.fromEntries(seq(7).map((i) => [i, { t: names[i], ...(i === me ? { fill: 'butter' } : {}) }]))), want, nudge: 'Look for who has no line to the yellow one.', miss: { [me]: 'Some self-discovery is fine, but they have met.' }, aha: `${want.length} strangers. They are the lines that are not there.` };
          },
          (r) => {
            const pairs = ['A+B', 'A+C', 'B+C', 'B+D', 'C+D'], met = seq(5).map(() => (r.chance(0.5) ? 'yes' : 'no'));
            if (new Set(met).size < 2) return null;
            return { kind: 'fill', goal: 'Fill the second map: who still needs an introduction?', pic: { type: 'grid', head: pairs, side: ['met', 'introduce'], cells: [met, seq(5).map(() => '')], max: 46 }, slots: [5, 6, 7, 8, 9], want: Object.fromEntries(met.map((m, i) => [i + 5, m === 'yes' ? 'no' : 'yes'])), tray: ['yes', 'no'], reuse: true, no: 'Introduce the pairs that have not met.', nudge: 'Would you introduce two people who already met?', aha: 'Every yes turns to no, and every no to yes.' };
          },
          (r) => {
            const n = r.int(20, 90), f = r.int(5, 15);
            return { kind: 'pad', from: 'Omar', goal: 'How many people can the screen suggest?', say: `The club app has ${n} members. You follow ${f} of them. We suggest all the others.`, answer: n - 1 - f, traps: [[n - f, 'That list includes you. Following yourself can wait.'], [n, 'That includes the people you follow already.']], nudge: 'Who must not be on the list, apart from the followed?', aha: `${n} − ${f} − 1 = ${n - 1 - f}. The one is you.` };
          },
          { kind: 'choose', from: 'Mei', goal: 'Which list do you store?', say: '100,000 users, about 200 friends each. A screen needs people you are not friends with yet.', right: 'Friendships, and work out strangers when asked', wrong: [['A list of all strangers, so the screen is ready at once', 'About 5 billion pairs, against 10 million friendships.'], ['Both, and keep the two in step', 'You pay for 5 billion rows and then keep them true.'], ['A yes or no for every pair of users', 'That is 5 billion answers, and nearly all say no.']], nudge: 'Which side is small: who you know, or who you do not?', aha: 'The complement of a thin graph is enormous. Keep the thin one.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Signposts: deciding what a dot is and what a line is, before any searching starts.
(() => {
  const G = ODD.g, seq = (n) => [...Array(n).keys()];
  // Steps over a grid of w by h squares, from one square, round the walls.
  const near = (i, w, h) => [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w].filter((j) => j >= 0 && j < w * h);
  const flood = (w, h, walls, from) => { const d = Array(w * h).fill(-1), ways = Array(w * h).fill(0), line = [from]; d[from] = 0; ways[from] = 1; while (line.length) { const i = line.shift(); for (const j of near(i, w, h)) { if (walls.includes(j)) continue; if (d[j] < 0) { d[j] = d[i] + 1; line.push(j); } if (d[j] === d[i] + 1) ways[j] += ways[i]; } } return { d, ways }; };
  const rows = (cells, w) => seq(cells.length / w).map((y) => cells.slice(y * w, y * w + w));
  const bank = ['FWSC', 'WC', 'FWC', 'W', 'C', 'FWS', 'FSC', 'S', 'FS', 'none'];
  const river = { n: 10, links: [[0, 1], [1, 2], [2, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 7], [7, 8], [8, 9]].map(([a, b]) => ({ a, b, w: 1 })) };
  const spot = [[1, 0], [1, 1], [1, 2], [0, 3], [2, 3], [0, 4], [2, 4], [1, 5], [1, 6], [1, 7]];
  ODD.set({
    id: 'signposts',
    ideas: [
      {
        term: 'States as nodes', idea: 'A node does not have to be a place. It can be a whole situation: who is on which bank, which screen is open, what you carry. A line is one allowed move. Solving the problem is then finding a way.',
        formula: 'node = situation, edge = one move', use: 'Order status, login flows, game puzzles and protocol handling are all maps of situations.',
        breaks: 'The app reaches a situation nobody planned. Draw the states and lines, then check each arrow the code allows.',
        steps: [
          (r) => {
            const next = (s, a) => (a === 'tap' ? (s + 1) % 3 : 0); let s = 0; const acts = [], path = [];
            for (let k = 0; k < 5; k++) { const a = s && r.chance(0.35) ? 'hold' : 'tap'; s = next(s, a); acts.push(a); path.push(s); }
            if (!acts.includes('hold')) return null;
            return { kind: 'trace', goal: 'The lamp starts Off. Tap where each press leaves it.', say: 'A tap moves along the arrows. A long hold always goes to Off.', pic: { type: 'net', directed: true, spots: [{ x: 0, y: 1, t: 'Off', art: 'bulboff' }, { x: 1, y: 0, t: 'Dim', art: 'bulb' }, { x: 2, y: 1, t: 'Bright', art: 'bulb' }], links: [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 0 }] }, touch: 'nodes', path, asks: acts.map((a, i) => `Press ${i + 1}: ${a}.`), no: 'Follow the press from where the lamp is now.', nudge: 'Start from where you are, not from Off.', aha: 'Where you go depends only on the state you are in and the press.' };
          },
          { kind: 'walk', goal: 'Get everyone across. Each sign shows who is still on this bank.', say: 'F farmer, W wolf, S sheep, C cabbage. Only safe moments are drawn.', pic: { type: 'net', spots: bank.map((t, i) => ({ x: spot[i][0], y: spot[i][1], t: '', under: t })), links: river.links.map((e) => ({ a: e.a, b: e.b })) }, net: river, from: 0, to: 9, unit: 'trips', nudge: 'Start at the top. Every line is one boat trip.', aha: 'A famous riddle, and it is a short walk once situations are the dots.' },
          { kind: 'mark', from: 'Hana', goal: 'Tap the arrows that should not exist.', say: 'No cancelling after shipping. Nothing goes back to Paid.', pic: { type: 'net', directed: true, spots: [{ x: 0, y: 0, t: '', under: 'Cart' }, { x: 1, y: 0, t: '', under: 'Paid' }, { x: 2, y: 0, t: '', under: 'Shipped' }, { x: 2, y: 2, t: '', under: 'Arrived' }, { x: 0, y: 2, t: '', under: 'Cancelled' }], links: [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 0, b: 4 }, { a: 1, b: 4 }, { a: 2, b: 4 }, { a: 3, b: 1 }] }, want: ['l5', 'l6'], nudge: 'Check each arrow against the two rules.', aha: 'A bug in a status field is often one arrow too many.' },
          (r) => {
            const rooms = r.int(20, 60), k = r.int(2, 4);
            return { kind: 'pad', goal: 'At most how many states can the search meet?', say: `A game level has ${rooms} rooms and ${k} keys. A key, once taken, stays with you.`, answer: rooms * 2 ** k, traps: [[rooms, 'Same room with a key and without it are different moments.'], [rooms * k, 'You can hold several keys at once, in any mix.'], [rooms * (k + 1), 'That assumes keys are picked up in one fixed order.']], nudge: 'Each key is either held or not. How many mixes is that?', aha: `${rooms} rooms × ${2 ** k} key mixes = ${rooms * 2 ** k}. The state is room plus pocket.` };
          },
        ],
      },
      {
        term: 'Grid as a graph', idea: 'Each open square is a node, and it has a line to the open squares beside it. You never need to draw the lines: from row and column you can work them out, and every graph method then works on the grid.',
        formula: 'neighbours: up, down, left, right', use: 'Game maps, image fill tools, spreadsheet regions, warehouse robots.',
        breaks: 'A path jumps from one edge of the board to the other. Check the bounds on each of the four neighbours.',
        steps: [
          (r) => {
            const walls = r.sample(seq(14).map((i) => i + 1), 4), { d, ways } = flood(4, 4, walls, 0);
            if (d[15] < 6 || ways[15] !== 1) return null;
            const back = [15]; while (back[0] !== 0) back.unshift(near(back[0], 4, 4).find((j) => d[j] === d[back[0]] - 1));
            return { kind: 'trace', goal: 'Guide the robot from R to the box, in the fewest steps.', say: 'It moves up, down, left or right. Never through a wall.', pic: { type: 'grid', cells: rows(seq(16).map((i) => (walls.includes(i) ? { art: 'wall' } : i === 0 ? { t: 'R', fill: 'butter' } : i === 15 ? { art: 'box' } : '')), 4) }, touch: seq(16).filter((i) => i && !walls.includes(i)), path: back.slice(1), count: true, trail: 'sky', no: 'That is not the next step of a shortest way.', nudge: 'Find the gap in the walls before you start.', aha: `${d[15]} steps. Each square is a dot, each open side a line.` };
          },
          (r) => {
            const walls = r.sample(seq(11).map((i) => i + 1), 3), { d } = flood(4, 3, walls, 0), free = seq(12).filter((i) => i && !walls.includes(i));
            if (free.some((i) => d[i] < 0) || Math.max(...d) > 6 || Math.max(...d) < 4) return null;
            return { kind: 'fill', goal: 'Write the fewest steps from the door D on each open square.', pic: { type: 'grid', cells: rows(seq(12).map((i) => (walls.includes(i) ? { art: 'wall' } : i === 0 ? { t: 'D', fill: 'butter' } : '')), 4) }, slots: free.slice().sort((a, b) => d[a] - d[b]), want: Object.fromEntries(free.map((i) => [i, d[i]])), tray: seq(Math.max(...d)).map((i) => i + 1), reuse: true, no: 'It should be one more than the smallest number beside it.', nudge: 'Do all the ones first, then all the twos.', aha: 'The numbers spread like a ripple. That is a search, done by hand.' };
          },
          (r) => {
            const marks = seq(16).map(() => (r.chance(0.5) ? 'x' : 'o')), at = r.int(0, 15), got = [at];
            for (let k = 0; k < got.length; k++) for (const j of near(got[k], 4, 4)) if (marks[j] === marks[at] && !got.includes(j)) got.push(j);
            if (got.length < 4 || got.length > 9 || marks.filter((m) => m === marks[at]).length === got.length) return null;
            return { kind: 'mark', from: 'Marco', goal: 'Paint bucket on the yellow square. Tap all it should colour.', say: 'It spreads to the same letter, through sides only. Corners do not count.', pic: { type: 'grid', cells: rows(marks.map((m, i) => (i === at ? { t: m, fill: 'butter' } : m)), 4) }, want: got, nudge: 'From each painted square, look at its four sides.', aha: `${got.length} squares. The bucket tool is a walk over a graph nobody drew.` };
          },
          (r) => {
            const w = r.int(4, 5), want = seq(w * 3).filter((i) => i % w === w - 1);
            return { kind: 'mark', goal: 'Tap each square where i + 1 is not its right neighbour.', say: `The board is stored as one list, ${w} to a row. The code says: right = i + 1.`, pic: { type: 'grid', cells: rows(seq(w * 3).map(String), w) }, want, nudge: 'Where does i + 1 land from the end of a row?', aha: `From the right edge, i + 1 is on another row or off the board. Check i % ${w} first.` };
          },
        ],
      },
      {
        term: 'Implicit graph', idea: 'You do not have to store a graph to search it. It is enough to have a rule that gives the neighbours of any node. Nodes are made only when the search reaches them.',
        formula: 'neighbours(state) → next states', use: 'Puzzle solvers, word ladders, chess engines and route search over huge spaces.',
        breaks: 'The app runs out of memory before searching. Look for code that builds every state first.',
        steps: [
          (r) => {
            const from = r.int(2, 4), moves = (v) => [v * 2, v + 3]; const ways = [];
            const go = (v, path) => { if (path.length === 3) { ways.push(path); return; } for (const x of moves(v)) go(x, [...path, x]); }; go(from, []);
            const [a, b, to] = r.pick(ways);
            const short = ways.filter((p) => p[2] === to), sooner = moves(from).includes(to) || moves(from).some((v) => moves(v).includes(to));
            if (short.length !== 1 || sooner) return null;
            return { kind: 'fill', goal: `Get from ${from} to ${to} in three presses. Fill the screen after each.`, say: 'Two keys only: × 2 and + 3.', pic: { type: 'grid', head: ['start', '1st', '2nd', '3rd'], cells: [[String(from), '', '', String(to)]] }, slots: [1, 2], want: { 1: a, 2: b }, tray: [...new Set([a, b, from * 2, from + 3, to - 3, a + 3, a * 2])].filter((v) => v !== to).slice(0, 7).sort((x, y) => x - y), reuse: true, no: 'Each number must be the one before, doubled or plus 3.', nudge: 'Work from both ends. What can turn into the last number?', aha: 'You made each number as you needed it. Nobody listed them first.' };
          },
          (r) => {
            const n = r.int(11, 45), bits = n.toString(2), ans = bits.length - 1 + bits.split('1').length - 2;
            return { kind: 'pad', goal: `Fewest presses to get from 1 to ${n}?`, say: 'A calculator with two keys: + 1 and × 2.', answer: ans, unit: 'presses', traps: [[n - 1, 'That is all + 1. The other key is much faster.'], [bits.length - 1, 'Doubling alone lands short of the number. The presses of + 1 count too.']], nudge: 'Go backwards from the number: halve when even, take 1 when odd.', aha: `${ans} presses. The graph of numbers never ends, and you saw only a corner.` };
          },
          { kind: 'choose', from: 'Sofia', goal: 'How do you fix the loading screen?', say: 'Our 4×4 sliding puzzle solver first builds every board, then searches. It never gets past loading.', right: 'Make neighbours only when the search gets there', wrong: [['Build the boards once, when the app installs', 'There are about 10 trillion. The install would not end either.'], ['Put the boards in a database first', 'Same number of boards, now with a slower disk.'], ['Build them on several threads at once', 'Eight threads make 10 trillion eight times sooner. Still never.']], nudge: 'How many boards does one solution really pass through?', aha: 'The rule for a move is the graph. There is nothing to load.' },
          (r) => {
            const len = r.int(3, 7);
            return { kind: 'pad', goal: 'How many candidate words are next to one word?', say: `Word ladder: change one letter per step. The word has ${len} letters, from an alphabet of 26.`, answer: len * 25, traps: [[len * 26, 'Swapping a letter for itself gives the same word back.'], [25, 'That changes one position. Any position may change.'], [26 * 26, 'Only one letter changes at a time.']], nudge: 'Pick a position, then pick a different letter.', aha: `${len} × 25 = ${len * 25} tries, checked against a dictionary. No map of all words needed.` };
          },
        ],
      },
      {
        term: 'Data on nodes or edges', idea: 'A fact about one thing belongs on the node. A fact about two things together belongs on the edge between them. If a method only reads edge costs, a node cost can be moved onto the edges leading in.',
        formula: 'one thing → node, a pair → edge', use: 'Database design: join tables are edges with their own columns. Route costs, follow dates, permission levels.',
        breaks: 'The same fact is stored twice and the copies disagree, or a second link overwrites it. It was put on the wrong thing.',
        steps: [
          (r) => {
            const [t1, t2, f1, f2] = [r.int(5, 9), r.int(2, 4), r.int(10, 14), r.int(15, 19)];
            return { kind: 'pad', goal: 'You start in A. Ride to C and visit B and C. Total coins?', say: 'A line is a bus fare. A place shows its entry ticket.', pic: { type: 'net', spots: [{ x: 0, y: 0, t: 'A', under: 'free' }, { x: 1, y: 1, t: 'B', under: `entry ${f1}` }, { x: 2, y: 0, t: 'C', under: `entry ${f2}` }], links: [{ a: 0, b: 1, w: t1 }, { a: 1, b: 2, w: t2 }] }, answer: t1 + t2 + f1 + f2, traps: [[t1 + t2, 'Those are the rides. The doors charge too.'], [f1 + f2, 'Those are the tickets. The bus was not free.']], nudge: 'Some prices sit on lines, others on places.', aha: `${t1 + t2} for the rides, ${f1 + f2} for the doors.` };
          },
          (r) => {
            const facts = r.shuffle([...r.sample([['city name', 'place'], ['city size', 'place'], ['airport code', 'place']], 2), ...r.sample([['flight time', 'line'], ['ticket fare', 'line'], ['distance', 'line']], 3)]);
            return { kind: 'fill', goal: 'A flight map. Where does each fact go?', pic: { type: 'table', cols: ['fact', 'goes on'], rows: facts.map((f) => [f[0], '']) }, slots: seq(5).map((i) => i * 2 + 1), want: Object.fromEntries(facts.map((f, i) => [i * 2 + 1, f[1]])), tray: ['place', 'line'], reuse: true, no: 'Ask: is it about one city, or about going between two?', nudge: 'Could you say it about a single city?', aha: 'About one thing: the dot. About two things together: the line.' };
          },
          { kind: 'choose', from: 'Li Na', goal: 'Where should the date live?', say: 'We keep one "friends since" date on each user. With a second friend, the first date is gone.', right: 'On the line between the two friends', wrong: [['In a list of dates on each user', 'Which date is for which friend? And each is stored twice.'], ['On whichever user joined first', 'That user has many friends too.'], ['In a second field on each user', 'The third friend would like a word.']], nudge: 'Is the date about one person, or about two?', aha: 'A friendship is a line, and a line can hold data. In a database it is a join table.' },
          (r) => {
            const atB = r.int(1, 4) * 15, atC = r.int(1, 4) * 15, legs = [atB, atC, atC].map((wait) => [r.int(3, 9) * 10, wait]), names = ['A to B', 'B to C', 'A to C'];
            if (new Set(legs.map((x) => x[0] + x[1])).size < 3) return null;
            const opts = [...new Set([...legs.map((x) => x[0] + x[1]), ...legs.map((x) => x[0])])].sort((a, b) => a - b).slice(0, 9);
            if (legs.some((x) => !opts.includes(x[0] + x[1]))) return null;
            return { kind: 'fill', goal: 'Move each wait onto the flights that land there.', say: 'The route finder reads only one number per flight. Times are in minutes.', pic: { type: 'table', cols: ['flight', 'air', 'wait there', 'new'], rows: legs.map((x, i) => [names[i], String(x[0]), String(x[1]), '']) }, slots: [3, 7, 11], want: { 3: legs[0][0] + legs[0][1], 7: legs[1][0] + legs[1][1], 11: legs[2][0] + legs[2][1] }, tray: opts, reuse: true, no: 'Flying time plus the wait where you land.', nudge: 'You cannot land without waiting.', aha: 'A cost on a dot became a cost on the lines in. The method needs no change.' };
          },
        ],
      },
      {
        term: 'Matching people to tasks', idea: 'The nodes fall into two sides, and every line goes from one side to the other. People and the tasks they can do is the usual case. Giving out tasks means choosing lines that share no end.',
        formula: 'lines only between the two sides', use: 'Rotas, drivers and rides, reviewers and pull requests, users and the groups they belong to.',
        breaks: 'Someone gets two jobs while one waits, or a full assignment exists and is missed. Early picks must be allowed to change.',
        steps: [
          { kind: 'mark', goal: 'Give everyone one job they can do, no job twice.', say: 'A line means this person can do this job.', pic: { type: 'net', spots: [{ x: 0, y: 0, t: 'Ira' }, { x: 0, y: 1, t: 'Juan' }, { x: 0, y: 2, t: 'Kit' }, { x: 2, y: 0, t: 'Cook' }, { x: 2, y: 1.5, t: 'Drive' }, { x: 2, y: 3, t: 'Sing' }], links: [{ a: 0, b: 3 }, { a: 0, b: 4 }, { a: 1, b: 3 }, { a: 2, b: 4 }, { a: 2, b: 5 }, { a: 0, b: 5 }] }, net: { n: 6, links: [{ a: 0, b: 3 }, { a: 0, b: 4 }, { a: 1, b: 3 }, { a: 2, b: 4 }, { a: 2, b: 5 }, { a: 0, b: 5 }] }, touch: 'links', rule: { name: 'pairs' }, nudge: 'Who has only one possible job?', aha: 'Serve the person with one choice first. The others can still move.' },
          (r) => {
            const people = ['Lee', 'Mo', 'Nia', 'Ola'], jobs = ['paint', 'bake', 'sew', 'fix'], mine = r.shuffle(jobs), can = [[mine[0]], [mine[1], mine[0]], [mine[2], mine[1]], [mine[3], mine[2]]], order = r.shuffle([0, 1, 2, 3]);
            return { kind: 'fill', goal: 'Each person gets one job. No job is given twice.', pic: { type: 'table', cols: ['who', 'can do', 'gets'], rows: order.map((p) => [people[p], r.shuffle(can[p]).join(', '), '']) }, slots: [2, 5, 8, 11], want: Object.fromEntries(order.map((p, row) => [row * 3 + 2, mine[p]])), tray: jobs, no: 'Someone else needs that job more.', nudge: 'Start with the person who has no choice.', aha: 'One forced pick freed the next, like dominoes.' };
          },
          { kind: 'choose', from: 'Chidi', goal: 'How do you draw the shift with two seats?', say: 'The night shift needs two nurses. My matching code gives each shift only one.', right: 'Two nodes for that shift, one for each seat', wrong: [['Two nodes for each nurse who can do nights', 'The shift is still one node, so it still gets only one nurse.'], ['A line between the two nurses on nights', 'That joins two on the same side, and seats nobody.'], ['Run the matching twice on the same map', 'The second run may give the same nurse again.']], nudge: 'The code fills each node once. What needs filling twice?', aha: 'Copy the seat, not the person. The code stays as it is.' },
          (r) => {
            const p = r.int(4, 9), j = r.int(3, 8);
            if (p === j) return null;
            return { kind: 'pad', goal: 'How many lines can this map have at most?', say: `${p} reviewers and ${j} pull requests. A line means "may review". Lines join a person to a request only.`, answer: p * j, traps: [[(p + j) * (p + j - 1) / 2, 'That also joins people to people and request to request.'], [p + j, 'Each reviewer may take every request.'], [Math.min(p, j), 'That is the most pairs working at once, not the lines.']], nudge: 'How many lines can one reviewer have?', aha: `${p} × ${j} = ${p * j}. Only lines across the two sides count.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// One-Way Streets: arrows, what can reach what, where things start and end, and rings squeezed into one.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()];
  const draw = (net, more = {}) => ({ type: 'net', spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links.map((e) => ({ a: e.a, b: e.b })), directed: true });
  const flip = (net) => ({ ...net, links: net.links.map((e) => ({ ...e, a: e.b, b: e.a })) });
  // Three rings (or a ring and loners) joined by one-way arrows that never lead back.
  const at = [[0, 0], [1, 0], [0.5, 1], [2, 0], [3, 0], [2.5, 1], [1.5, 2]];
  const blobs = (r) => {
    const sizes = r.pick([[3, 3, 1], [3, 2, 1, 1], [2, 2, 3], [3, 1, 2, 1], [2, 3, 1, 1]]), group = [], links = []; let i = 0;
    sizes.forEach((s, g) => { const mine = seq(s).map((k) => i + k); if (s > 1) mine.forEach((a, k) => links.push({ a, b: mine[(k + 1) % s] })); mine.forEach(() => group.push(g)); i += s; });
    sizes.slice(1).forEach((_, g) => { links.push({ a: group.lastIndexOf(g), b: group.indexOf(g + 1) }); });
    return { net: { n: 7, directed: true, links, spots: at.map(([x, y]) => ({ x, y })) }, group, k: sizes.length, rings: sizes.filter((s) => s > 1).length };
  };
  const caves = { n: 6, directed: true, links: [[0, 1], [1, 2], [2, 0], [2, 3], [3, 4], [4, 5], [5, 3]].map(([a, b]) => ({ a, b })), spots: [[0, 0], [1, 0], [0.5, 1], [1.5, 2], [2.5, 2], [2, 1]].map(([x, y]) => ({ x, y })) };
  ODD.set({
    id: 'oneway',
    ideas: [
      {
        term: 'Strongly connected', idea: 'A directed graph, or a part of it, is strongly connected when from every node you can reach every other node by following the arrows. There is always a way there and a way back.',
        formula: 'a → … → b and b → … → a', use: 'One-way street plans, app navigation that must not trap people, services that must be able to call back.',
        breaks: 'People get somewhere and cannot return. Search from one node, then search again with the arrows reversed.',
        steps: [
          (r) => {
            const good = (x, e) => e.b === 0 && G.bfs(x, 0).dist[e.a] >= 3;
            const net = G.until(r, () => G.make(r, { n: 6, links: 8, directed: true }), (x) => G.strong(x).length === 1 && x.links.some((e) => good(x, e)));
            const b = net.links.find((e) => good(net, e)).a, d = G.bfs(net, 0).dist[b];
            return { kind: 'walk', goal: `One arrow leads from ${L[b]} to A. You are at A: get to ${L[b]}.`, say: 'One-way streets. No reversing, officer is watching.', pic: draw(net), net: { ...net, links: net.links.map((e) => ({ ...e, w: 1 })) }, from: 0, to: b, unit: 'streets', nudge: 'That short arrow points the wrong way for you.', aha: `1 street from ${L[b]} to A, but ${d} the other way. There is a way, only longer.` };
          },
          (r) => {
            const net = G.make(r, { n: 7, links: 9, directed: true }), s = r.int(0, 6), mine = G.strong(net).find((c) => c.includes(s)), there = G.reach(net, s);
            if (mine.length < 3 || there.length <= mine.length) return null;
            return { kind: 'mark', goal: `Tap every other place you can visit from ${L[s]} and return from.`, pic: draw(net, { [s]: { fill: 'butter' } }), want: mine.filter((i) => i !== s), miss: Object.fromEntries(there.filter((i) => !mine.includes(i)).map((i) => [i, 'You can get there. Now try to come back.'])), nudge: 'Check both directions for each place.', aha: `They and ${L[s]} can all reach one another. Getting there is only half.` };
          },
          { kind: 'choose', from: 'Yuki', goal: 'Which new tunnel means nobody gets stuck?', say: 'Players who go down from C never see the surface again. I can dig one one-way tunnel.', pic: draw(caves), right: 'From E to A', wrong: [['From A to E', 'Another way down. The problem was getting up.'], ['From D to F', 'That shortens a walk inside the lower caves.'], ['From B to D', 'Also a way down. Now there are two traps.']], nudge: 'The new arrow has to leave the lower ring.', aha: 'One arrow back up joins the two rings into one strongly connected map.' },
          { kind: 'choose', from: 'Arun', goal: 'How do you check this cheaply?', say: 'Our map has 100,000 screens. I must know that every screen can reach every other.', right: 'Search from one screen, then again with arrows reversed', wrong: [['Check that each and every screen has an arrow in and an arrow out', 'Two rings with one arrow between pass that, and fail you.'], ['Search from every screen in turn', 'True, and 100,000 searches instead of 2.'], ['Search once from the home screen', 'That shows you can go out. Not that you can come home.']], nudge: 'Reaching all is half. Who can reach the start?', aha: 'Two searches: I can reach all, and all can reach me. So all reach all.' },
        ],
      },
      {
        term: 'Reachability and transitive closure', idea: 'Node b is reachable from a when some chain of arrows leads there. The transitive closure adds a direct arrow for every such pair, so each question is one look-up.',
        formula: 'closure: a ⇒ b if any path a → … → b', use: 'Role inheritance, dependency checks, family and folder ancestry.',
        breaks: 'Look-ups are stale after an arrow changes, or the table grows huge. Count the pairs before you store them all.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 7, links: 8, directed: true }), s = r.int(0, 6), want = G.reach(net, s).filter((i) => i !== s);
            if (want.length < 2 || want.length > 4) return null;
            return { kind: 'mark', goal: `${L[s]} shares a secret. Tap everyone who will hear it.`, say: 'People tell it on along their arrows, and only that way.', pic: draw(net, { [s]: { fill: 'butter' } }), want, nudge: 'Do not stop at the first hop.', aha: `${want.length} people, some at second hand. Reachable means any number of hops.` };
          },
          (r) => {
            const net = G.make(r, { n: 4, links: 4, directed: true, cols: 2 }), from = r.sample(seq(4), 2), can = from.map((a) => G.reach(net, a));
            const slots = [], want = {}; from.forEach((a, row) => seq(4).forEach((b) => { if (a !== b) { slots.push(row * 4 + b); want[row * 4 + b] = can[row].includes(b) ? 'yes' : 'no'; } }));
            if (new Set(Object.values(want)).size < 2) return null;
            return { kind: 'fill', goal: 'Can you get there? Fill the table, hops allowed.', pic: { type: 'group', way: 'down', pics: [draw(net), { type: 'grid', touch: true, head: seq(4).map((i) => L[i]), side: from.map((a) => 'from ' + L[a]), cells: from.map((a) => seq(4).map((b) => (a === b ? '-' : ''))), max: 40 }] }, slots, want, tray: ['yes', 'no'], reuse: true, no: 'Follow the arrows forwards, as far as they go.', nudge: 'Start at the row letter and see where the arrows lead.', aha: 'Do this for every row and each later question is one look.' };
          },
          { kind: 'choose', from: 'Nadia', goal: 'How do you make the check fast?', say: 'Roles include other roles. "Does this role reach that one?" runs thousands of times a second. Roles change monthly.', right: 'Work out every reachable pair once, then look it up', wrong: [['Walk the role graph again from the start on every single request', 'The same walk, thousands of times a second, for one answer a month.'], ['Remember only the direct includes', 'That is what you have. The chain still has to be walked.'], ['Flatten by hand into one list per role', 'Works until someone edits a role and forgets the other nine.']], nudge: 'Which happens more often: questions or changes?', aha: 'Read often, change rarely: store the closure and rebuild it on change.' },
          (r) => {
            const n = r.int(5, 20);
            return { kind: 'pad', goal: 'How many rows will the full look-up table have?', say: `${n} folders, each inside the one before. One row for each pair "folder contains folder", at any depth.`, pic: { type: 'row', chain: true, items: ['1', '2', '3', '…', String(n)] }, answer: n * (n - 1) / 2, traps: [[n - 1, 'Those are the direct ones. Grandchildren count too.'], [n * n, 'A folder does not contain its parents.']], nudge: 'The top folder holds how many? And the next?', aha: `${n - 1} + ${n - 2} + … + 1 = ${n * (n - 1) / 2}, from only ${n - 1} arrows.` };
          },
        ],
      },
      {
        term: 'Sources and sinks', idea: 'A source has no arrow coming in. A sink has no arrow going out. A directed graph with no rings always has at least one of each, and ordering work starts at the sources.',
        formula: 'source: in = 0, sink: out = 0', use: 'Build order, data pipelines, finding dead-end screens or unused modules.',
        breaks: 'A tool finds nothing to start with. Every node waits for another, so there is a ring somewhere.',
        steps: [
          (r) => {
            const net = G.makeDag(r, { n: 7, links: 8 }), into = G.indegree(net), out = G.out(net).map((x) => x.length), springs = seq(7).filter((i) => !into[i]), seas = seq(7).filter((i) => !out[i] && into[i]);
            if (!seas.length || springs.length + seas.length > 5) return null;
            return { kind: 'mark', goal: 'Colour the springs first colour, the places water stops second.', say: 'Water follows the arrows. A spring has nothing flowing in.', pic: draw(net), want: Object.fromEntries([...springs.map((i) => [i, 1]), ...seas.map((i) => [i, 2])]), fills: ['sky', 'rose'], nudge: 'For each place, look for arrowheads arriving and arrows leaving.', aha: `${springs.length} with nothing in, ${seas.length} with nothing out.` };
          },
          (r) => {
            const net = G.makeDag(r, { n: 4, links: 4, cols: 2 }), into = G.indegree(net), out = G.out(net).map((x) => x.length);
            return { kind: 'fill', goal: 'Count the arrows in and out of each place.', pic: { type: 'group', way: 'down', pics: [draw(net), { type: 'grid', touch: true, head: seq(4).map((i) => L[i]), side: ['in', 'out'], cells: [seq(4).map(() => ''), seq(4).map(() => '')], max: 40 }] }, slots: [0, 4, 1, 5, 2, 6, 3, 7], want: Object.fromEntries(seq(4).flatMap((i) => [[i, into[i]], [i + 4, out[i]]])), tray: [0, 1, 2, 3], reuse: true, no: 'Arrowheads at the place are in, tails are out.', nudge: 'One arrow adds one to an out and one to an in.', aha: 'A zero under "in" is a start. A zero under "out" is an end.' };
          },
          { kind: 'mark', from: 'Diego', goal: 'Tap the screens where people get stuck.', say: 'Arrows are buttons. Ending on Receipt is fine. No other screen should be an end.', pic: { type: 'net', directed: true, spots: [{ x: 0, y: 0, t: '', under: 'Home' }, { x: 1, y: 0, t: '', under: 'Basket' }, { x: 2, y: 0, t: '', under: 'Pay' }, { x: 3, y: 0, t: '', under: 'Receipt' }, { x: 0, y: 1, t: '', under: 'Help' }, { x: 2, y: 1, t: '', under: 'Error' }], links: [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 1, b: 0 }, { a: 0, b: 4 }, { a: 2, b: 5 }] }, want: [4, 5], miss: { 3: 'That one is meant to be the end.', 2: 'Pay has ways on.' }, nudge: 'Which screens have no arrow leaving them?', aha: 'Two sinks nobody wanted. Each needs a way back.' },
          { kind: 'choose', from: 'Fatima', goal: 'Why is there nothing to start with?', say: 'Our build tool picks a module that needs nothing. Today it finds none, and gives up.', pic: { type: 'net', directed: true, spots: [{ x: 0, y: 0, t: 'ui' }, { x: 1, y: 0, t: 'auth' }, { x: 0.5, y: 1, t: 'data' }], links: [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 0 }] }, right: 'The modules wait on each other in a ring', wrong: [['There are too many modules to search', 'There are three. It has coped with worse.'], ['A module that nobody needs is missing from the list', 'That would be an end, not a start.'], ['The modules are listed in the wrong order', 'The tool reads the arrows, not the order of the list.']], nudge: 'Follow the arrows and see where you finish.', aha: 'No source means a ring. A graph without rings always has one.' },
        ],
      },
      {
        term: 'Reversed graph', idea: 'Turn every arrow round and keep the nodes. Following arrows in the new graph answers "who leads here?" in the old one. Sources become sinks, and strongly connected parts stay the same.',
        formula: 'a → b becomes b → a', use: 'Followers from following lists, "what depends on this package", impact of changing a module.',
        breaks: 'A "who uses this" screen is slow or wrong. Check that a reversed index exists and is updated with the forward one.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 6, links: 8, directed: true }), k = r.int(0, 5), want = net.links.filter((e) => e.b === k).map((e) => e.a), mine = net.links.filter((e) => e.a === k).map((e) => e.b);
            if (want.length < 2 || !mine.length) return null;
            return { kind: 'mark', goal: `Tap everyone who follows ${L[k]}.`, say: 'An arrow from one person to another means "follows".', pic: draw(net, { [k]: { fill: 'butter' } }), want, miss: Object.fromEntries(mine.map((i) => [i, 'That arrow goes the other way.'])), nudge: 'Look at the arrowheads.', aha: 'The data lists whom each one follows. Followers are the same arrows read backwards.' };
          },
          (r) => {
            const net = G.makeDag(r, { n: 7, links: 9 }), t = r.int(0, 6), want = seq(7).filter((i) => i !== t && G.reach(net, i).includes(t));
            if (want.length < 2 || want.length > 4) return null;
            return { kind: 'mark', goal: `Library ${L[t]} changes. Tap everything that must be tested again.`, say: 'An arrow means "uses". Users of users count too.', pic: draw(net, { [t]: { fill: 'butter', art: 'wrench' } }), want, nudge: 'Walk against the arrows from the yellow one.', aha: `${want.length} to retest. Turn the arrows round and it is an ordinary search.` };
          },
          { kind: 'choose', from: 'Ravi', goal: 'Which line builds the reverse list?', say: 'For each arrow a → b, I want to ask later: who points at b?', right: 'rev[b].push(a)', mono: true, wrong: [['rev[a].push(b)', 'That is the forward list again.'], ['rev[b] = [a]', 'Each arrow wipes the one before. Only the last survives.'], ['rev[a] = b', 'Forward, and only one neighbour. Two bugs.']], nudge: 'Look-ups will start from b. Where must a go?', aha: 'One pass over the arrows, each written the other way round.' },
          { kind: 'choose', goal: 'All arrows turn round. What stays true?', pic: draw(caves), right: 'Which pairs reach each other', wrong: [['Which ring you can never leave', 'It was D, E, F. Now it is A, B, C.'], ['Which places A can reach', 'Now it is the places that could reach A.'], ['How many arrows enter each of the places', 'In and out swap.']], nudge: 'A there-and-back pair: turn both ways round. What do you have?', aha: 'There and back stays there and back. Strong parts survive the flip.' },
        ],
      },
      {
        term: 'Condensation', idea: 'Squeeze each strongly connected part into a single node and keep the arrows between different parts. The result can never have a ring, so it can be put in order.',
        formula: 'one node per strong component → no rings', use: 'Ordering modules that import each other, analysing call graphs, spreadsheet formulas that refer in circles.',
        breaks: 'Ordering fails on a ring. Group the ring first, or break it, then order the groups.',
        steps: [
          (r) => {
            const { net, k, rings } = blobs(r);
            return { kind: 'pad', goal: 'Each set that can all reach each other shares a taxi. How many taxis?', say: 'Arrows are one-way roads. A lonely place gets its own taxi.', pic: draw(net), answer: k, traps: [[rings, 'You counted the rings. The loners need taxis too.'], [7, 'Places in one ring can all reach each other.'], [1, 'Some arrows never lead back.']], nudge: 'Find the rings first. Then count who is left over.', aha: `${k} groups. Each ring shrinks to one.` };
          },
          (r) => {
            const { net, group } = blobs(r), want = seq(net.links.length).filter((l) => group[net.links[l].a] !== group[net.links[l].b]);
            return { kind: 'mark', goal: 'Each group becomes one dot. Tap the arrows that survive.', say: 'The word under a place names its group.', pic: draw(net, Object.fromEntries(seq(7).map((i) => [i, { under: 'group ' + (group[i] + 1) }]))), want: want.map((l) => 'l' + l), nudge: 'An arrow inside a group disappears into the dot.', aha: `${want.length} arrows left, and none leads back. The mess became a line.` };
          },
          { kind: 'choose', from: 'Elena', goal: 'How can the build order work again?', say: 'Some modules import each other in circles. The ordering tool gives up.', right: 'Treat each circle as one unit, then order the units', wrong: [['Order the modules by file name', 'The names do not know who needs whom.'], ['Remove one import at random, and then see what breaks', 'The circle breaks, and probably the build with it.'], ['Start anywhere and hope the rest follows', 'The first one needs the last one. It is not there yet.']], nudge: 'What if a whole circle were one box?', aha: 'Shrink the circles and what remains always has an order.' },
          { kind: 'choose', from: 'Kofi', goal: 'Can the squeezed map still have a ring?', say: 'My code squeezes each strong part into one dot. Should it check for rings afterwards?', right: 'No, a ring of dots would be one strong part', wrong: [['Yes, if the first map was very large', 'Size changes nothing about the argument.'], ['Yes, whenever two of the dots point at each other', 'Then each reaches the other, so they were one part.'], ['Only if some part had one place', 'Loners obey the same rule as the rest.']], nudge: 'If dot 1 and dot 2 reach each other, what were they?', aha: 'Any ring would have been squeezed already. The result is always ring-free.' },
        ],
      },
    ],
  });
})();
})();
