// Footpaths
(() => {
// Drop a Stone: near before far. A search that spreads like a wave, and the waiting line that makes it do so.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()];
  const draw = (net, more = {}, rest = {}) => ({ type: 'net', spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links, directed: net.directed, ...rest });
  const next = (net, i) => [...new Set(G.out(net)[i].map((e) => e.to))], names = (list) => list.map((i) => L[i]).join(' and ').replace(/ and (?=.* and )/g, ', ');
  const gap = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };

  // The pond: a wave of radius R round the stone, cut off at the shore.
  const POND = [10.4, 11], shore = { pts: [[0, 0], [POND[0], 0], POND, [0, POND[1]], [0, 0]], fill: 'sky' };
  const wave = ([cx, cy], R) => { const all = []; let now = []; for (let i = 0; i <= 60; i++) { const x = cx + R * Math.cos(i * Math.PI / 30), y = cy + R * Math.sin(i * Math.PI / 30); if (x > 0 && x < POND[0] && y > 0 && y < POND[1]) now.push([+x.toFixed(2), +y.toFixed(2)]); else if (now.length) { all.push(now); now = []; } } if (now.length) all.push(now); return all.filter((p) => p.length > 1).map((pts) => ({ pts, fill: 'sky' })); };

  // Could this order come from a level-by-level search that takes neighbours as it likes? If not: who was served when it went wrong.
  const fault = (net, order) => { const seen = [order[0]]; for (const v of order) { const fresh = next(net, v).filter((i) => !seen.includes(i)), got = order.slice(seen.length, seen.length + fresh.length); if (fresh.some((i) => !got.includes(i))) return { v, fresh }; seen.push(...got); } return null; };
  const orders = (list) => (list.length < 2 ? [list] : list.flatMap((x, i) => orders([...list.slice(0, i), ...list.slice(i + 1)]).map((o) => [x, ...o])));
  const deep = (net, order) => { const seen = [order[0]], line = [order[0]]; for (const v of order.slice(1)) { while (line.length && !next(net, line[line.length - 1]).some((i) => !seen.includes(i))) line.pop(); if (!line.length || !next(net, line[line.length - 1]).includes(v)) return false; seen.push(v); line.push(v); } return true; };

  // What you may want as little of as possible. ok: every step counts the same, so the fewest steps win.
  const WISHES = [
    { t: 'Clicks from home to checkout', ok: true, why: 'Each click counts as one. The fewest steps win.' },
    { t: 'Train changes on the way to Lima', ok: true, why: 'Each change counts as one. The fewest steps win.' },
    { t: 'Moves to solve a puzzle cube', ok: true, why: 'One move is as good as another. The fewest steps win.' },
    { t: 'People between you and a stranger', ok: true, why: 'Each person counts as one. The fewest steps win.' },
    { t: 'Kilometres to the airport', why: 'One road is 2 km long, the next one 40. Few roads can be far.' },
    { t: 'Minutes through rush hour', why: 'One street takes a minute, the next one twenty.' },
    { t: 'Price of a flight with stops', why: 'The direct flight is one step, and often the dearest.' },
    { t: 'Metres to climb on a hike', why: 'One path is flat, the next one goes over the top.' },
  ];

  ODD.set({
    id: 'dropstone',
    ideas: [
      {
        term: 'Breadth-first search (BFS)', idea: 'Look at everything one step from the start, then at everything two steps away, and so on. Whoever is found first also has its neighbours looked at first. So near things always come before far ones.',
        formula: 'time V + E, memory up to V', use: 'Whenever the nearest match should win: fewest clicks, closest friend of a friend, the settings file nearest to the top folder.',
        breaks: 'It wanders deep into one corner before it looks next door. Check which one comes out of the waiting list next: it must be the oldest.',
        steps: [
          (r) => {
            const stone = [r.int(30, 70) / 10, r.int(35, 75) / 10], pads = []; for (let k = 0; k < 300 && pads.length < 7; k++) { const p = [r.int(8, 96) / 10, r.int(8, 102) / 10], far = Math.hypot(p[0] - stone[0], p[1] - stone[1]); if (far > 1.5 && pads.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1]) > 1.9 && Math.abs(q[2] - far) > 0.45)) pads.push([...p, far]); } if (pads.length < 6) return null;
            const path = seq(pads.length).sort((i, j) => pads[i][2] - pads[j][2]), pond = (R) => ({ type: 'plot', x: [0, POND[0]], y: [0, POND[1]], grid: false, curves: [shore, ...[R, R - 1, R - 2].filter((x) => x > 0.4).flatMap((x) => wave(stone, x))], dots: [...pads.map(([x, y], i) => ({ x, y, t: L[i], touch: true, fill: 'sage' })), { x: stone[0], y: stone[1], fill: 'rose', r: 9 }] }), tags = { arts: Object.fromEntries(path.map((i) => [i, 'flower'])), labels: Object.fromEntries(path.map((i) => [i, ''])), badges: Object.fromEntries(path.map((i) => [i, L[i]])) };
            return { kind: 'trace', goal: 'Tap the lily pads in the order in which the wave reaches them.', say: 'A stone falls in at the red dot. The wave runs out evenly on all sides.', pic: pond(0.8), touch: seq(pads.length), path, tempting: path[2], looks: [{ ...tags, pic: pond(0.8) }, ...path.map((p, k) => ({ ...tags, pic: pond(pads[p][2]), fills: Object.fromEntries(path.slice(0, k + 1).map((i) => [i, 'sky'])) }))], no: 'The wave gets to another pad before that one.', nudge: 'Measure from the red dot, not from the last pad you tapped.', aha: 'Near before far, on all sides at once. No corner is finished before the others start.' };
          },
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 7, links: 8 }), (x) => { const { order, dist } = G.bfs(x, 0); return Math.max(...dist) >= 3 && next(x, 0).length >= 2 && String(order) !== String(seq(7)) && String(order) !== String(G.dfs(x, 0).order); }), { order, prev } = G.bfs(net, 0), dive = G.dfs(net, 0).order, wrong = dive.find((v, i) => v !== order[i]), second = order[1];
            return { kind: 'trace', goal: 'Tap the people in the order in which they hear the news.', say: 'There is one phone. A rings all friends in alphabetical order. Then whoever heard it first rings theirs, and so on.', pic: draw(net, seq(7).map((i) => ({ person: (i * 11 + r.int(0, 9)) % 96, ...(i ? {} : { fill: 'butter' }) })), { size: 52 }), touch: seq(7).slice(1), path: order.slice(1), count: true, trail: 'sky', tempting: wrong === order[1] ? order[2] : wrong, whys: order.slice(1).map((v) => `${L[prev[v]]} has the phone now, and rings whoever has not heard yet, in alphabetical order.`), no: 'Somebody else hears it first.', nudge: 'Who heard it first after A? That one gets the phone next.', aha: `First all friends of A, then all friends of ${L[second]}. Whoever hears first also rings first.` };
          },
          (r) => {
            const tree = G.until(r, () => G.makeTree(r, { n: r.int(9, 12), most: 3, deep: 4 }), (x) => x.kids[0].length > 1 && Math.max(...x.depth) === 3), wide = G.levels(tree.kids).flat(), dive = G.pre(tree.kids), at = r.pick(seq(tree.n).filter((i) => tree.depth[i] >= 2)), a = wide.indexOf(at) + 1, b = dive.indexOf(at) + 1; if (Math.abs(a - b) < 2 || a === tree.n) return null;
            return { kind: 'pad', from: 'Imani, file search', goal: 'How many folders does it open until it has found the star?', say: 'It starts at the top and goes level by level, each level from left to right. Only an open folder shows whether the star is in it.', pic: { type: 'tree', size: 32, nodes: seq(tree.n).map((i) => (i === at ? { art: 'star', fill: 'butter' } : { t: '' })), kids: tree.kids }, unit: 'folders', answer: a, traps: [[b, 'That is what it takes if it dives down on the left first.'], [a - 1, 'The one with the star has to be opened too.'], [tree.n, 'Those are all of them. It stops at the star.']], nudge: 'Read the picture like a page: line by line.', aha: `${a} folders: everything on the levels above, then along the row up to the star.` };
          },
          (r) => {
            const net = G.make(r, { n: 6, links: 6 }), all = r.shuffle(orders([1, 2, 3, 4, 5])).map((o) => [0, ...o]), { dist } = G.bfs(net, 0), good = all.filter((o) => !fault(net, o)), bad = all.filter((o) => fault(net, o)), dive = bad.find((o) => deep(net, o)), near = bad.find((o) => o.every((v, i) => !i || dist[v] >= dist[o[i - 1]])); if (good.length < 4 || !dive || !near) return null;
            const lists = r.shuffle([good[0], good[1], dive, near]), want = seq(4).filter((i) => !fault(net, lists[i]));
            return { kind: 'mark', from: 'Goran, log review', goal: 'Which of these orders are possible?', say: 'It starts at A. Whoever is found first has its neighbours looked at first. Neighbours of one place come in any order.', pic: { type: 'group', share: [3, 2], pics: [draw(net), { type: 'grid', touch: true, cells: [[0, 1], [2, 3]].map((row) => row.map((i) => lists[i].map((v) => L[v]).join(' '))), wide: 160, max: 48 }] }, want, fills: ['sage'], miss: Object.fromEntries(lists.map((o, i) => { const f = fault(net, o); return [i, f ? `When ${L[f.v]} has its turn, ${names(f.fresh)} must come next.` : 'Go through this one again, place by place. It holds.']; })), nudge: 'Take one list. Do all neighbours of A come first? And then whose?', aha: 'Two different orders, both right. What must hold: whoever is found first also goes first.' };
          },
        ],
      },
      {
        term: 'The queue in BFS', idea: 'New finds go in at the back, the next one to look at comes out at the front. First in, first out: that alone keeps the levels in order. Swap it for a stack, and the same code dives deep first.',
        formula: 'in at the back, out at the front', use: 'Job lists, event loops, crawlers. The queue is also your memory bill, because it can hold a whole level at once.',
        breaks: 'It gets slow when the list is long. In JavaScript, shift may move everything that is left: keep a reading position instead.',
        steps: [
          { kind: 'choose', from: 'Otto, pen friend', goal: 'What would you change?', say: 'I answer the letter on top. That brings two new ones, and they go on top. One letter has been waiting since March.', pic: { type: 'row', items: seq(5).map(() => ({ art: 'letter', fill: 'sky' })), under: ['today', 'today', 'Monday', 'April', 'March'], arrows: [{ at: 0, t: 'top' }, { at: 4, t: 'bottom' }], max: 58 }, right: 'Put new letters under the pile', wrong: [['Answer twice as fast', 'Each answer brings two more. March still lies at the bottom.'], ['Turn the pile over now and then', 'Then March gets its turn, and the next poor soul begins to wait.'], ['Answer the short ones first', 'March is eleven pages long.']], nudge: 'When does the letter at the bottom get its turn?', aha: 'New ones in at one end, the next one out at the other. The oldest always goes first.' },
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 7, links: 9 }), (x) => { const seen = [0], line = [0]; let turns = 0; while (seen.length < 7) { const fresh = next(x, line.shift()).filter((i) => !seen.includes(i)); if (!fresh.length) return false; seen.push(...fresh); line.push(...fresh); turns++; } return turns >= 3 && turns <= 4; });
            const seen = [0], line = [0], done = [], path = [], looks = [], asks = [], whys = [], shot = () => ({ fills: { ...Object.fromEntries(done.map((i) => [i, 'sage'])), ...Object.fromEntries(line.map((i, k) => [i, k ? 'sky' : 'butter'])) }, pic: { type: 'group', share: [3, 1], pics: [{ ...draw(net), touch: true }, { type: 'row', items: line.map((i, k) => ({ t: L[i], fill: k ? 'sky' : 'butter' })), arrows: [{ at: 0, t: 'front' }], max: 44 }] } });
            while (seen.length < 7) { const v = line[0], fresh = next(net, v).filter((i) => !seen.includes(i)); looks.push(shot()); asks.push(`${L[v]} gets bread and tells all friends. Who joins at the back?`); whys.push(`Only friends of ${L[v]} who have not been in the line yet.`); path.push(fresh); line.shift(); done.push(v); seen.push(...fresh); line.push(...fresh); }
            looks.push(shot()); asks.push('Now everybody is in the line, or has bread already.');
            const old = seq(7).find((i) => i && !path[0].includes(i));
            return { kind: 'trace', goal: 'Free bread. Tap everybody who joins the line now.', say: asks[0], pic: looks[0].pic, touch: seq(7), path, looks, asks, whys, trail: 'sky', tempting: old, nudge: 'Friends of the one at the front, but nobody who was in line before.', aha: 'New ones at the back, the next one from the front. The line alone keeps near before far.' };
          },
          { kind: 'trace', from: 'Lupe, social app', goal: 'It runs down one chain of friends first. Tap why.', say: 'Friends should come up first, then friends of friends. Mine starts with the cousin of a stranger.', pic: { type: 'tokens', lines: ['const line = [⟦start:me⟧]', 'while (⟦more:line.length⟧) {', '  const a = line.⟦take:pop⟧()', '  for (const b of ⟦nb:friends[a]⟧)', '    if (⟦ask:!seen.has(b)⟧) {', '      ⟦mark:seen.add(b)⟧', '      line.⟦put:push⟧(b)', '    }', '}'] }, path: ['take'], tempting: 'put', miss: { start: 'It has to begin somewhere. You are a good place.', more: 'As long as somebody is waiting. Right.', nb: 'All friends of a. Right.', ask: 'Only people who are new. Right.', mark: 'Marked at once, so nobody gets in twice. Right.', put: 'New ones go to the back. Fine, but from which end do you take?' }, nudge: 'Who comes out next: the one who waits longest, or the newest?', aha: 'pop takes the newest, shift the oldest. One word, and near before far is gone.' },
          (r) => {
            const b = r.pick([10, 20, 30, 40, 50, 60]);
            return { kind: 'pad', from: 'Sanna, site checker', goal: 'How many pages are waiting on the list now?', say: `${b + 1} pages are done: the start page and the ${b} it links to. Each of those ${b} had ${b} links to new pages. The list was never this long.`, pic: { type: 'tree', size: 38, nodes: [{ art: 'house', fill: 'sage' }, { t: '1', fill: 'sage' }, { t: '2', fill: 'sage' }, { t: '…', fill: 'sage' }, '?', '?', '?', '?', '?', '?'], kids: [[1, 2, 3], [4, 5], [6, 7], [8, 9], [], [], [], [], [], []] }, unit: 'pages', answer: b * b, traps: [[b, `Those ${b} are done. But each of them put new ones on the list.`], [b * b + b, `The ${b} behind the start page are off the list already.`], [2 * b, `Not ${b} more in all, but ${b} more for each page.`]], nudge: 'What did each finished page leave on the list?', aha: `${b} × ${b} = ${ODD.num(b * b)}, after only ${b + 1} pages. The line holds a whole level, and each is ${b} times longer.` };
          },
        ],
      },
      {
        term: 'Distance layers', idea: 'The start is layer 0, its neighbours are layer 1, their new neighbours layer 2. One layer is finished before the next begins. So the number a place gets when it is first found is its true distance from the start.',
        formula: 'layer(new) = layer(found from) + 1', use: 'Friends of friends, "within three hops" rules, how far an outage spreads, how many calls deep a function sits.',
        breaks: 'A number is too large, or two neighbours differ by more than 1. Something was numbered before the layer above was complete.',
        steps: [
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 9, links: 10 }), (x) => { const { dist } = G.bfs(x, 0); return dist.filter((d) => d === 2).length >= 2 && dist.filter((d) => d > 2).length >= 3; }), { dist, prev } = G.bfs(net, 0), want = seq(9).filter((i) => dist[i] === 1 || dist[i] === 2);
            return { kind: 'mark', goal: 'Your ticket is good for two stops. Where can you get off?', say: 'You get on at A. Each line is one stop, and you may change on the way.', pic: draw(net, { 0: { fill: 'butter' } }, { square: true }), touch: seq(9).slice(1), want, fills: ['sky'], tempting: want.filter((i) => dist[i] === 2), miss: Object.fromEntries(seq(9).slice(1).map((i) => [i, dist[i] === 1 ? `${L[i]} is one stop away. You may get off early.` : dist[i] === 2 ? `${L[i]} is two stops away, by way of ${L[prev[i]]}.` : `${L[i]} is ${dist[i]} stops away, even by the shortest way.`])), nudge: 'First all stops next to A. Then all stops next to those.', aha: `${dist.filter((d) => d === 1).length} at one stop, ${dist.filter((d) => d === 2).length} at two. The second group hangs on the first.` };
          },
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 7, links: 8 }), (x) => { const { dist } = G.bfs(x, 0); return Math.max(...dist) === 3 && dist.filter((d) => d === 2).length >= 2; }), { dist } = G.bfs(net, 0), end = dist.indexOf(3);
            return { kind: 'fill', goal: 'Write on each island how many ferry rides it is from the harbour.', say: 'The boat lies in the harbour. Each line is one ride, there or back.', pic: draw(net, seq(7).map((i) => (i ? { t: '' } : { t: '', art: 'boat' }))), slots: G.bfs(net, 0).order.slice(1), want: Object.fromEntries(seq(7).slice(1).map((i) => [i, dist[i]])), tray: [1, 2, 3, 4], reuse: true, miss: Object.fromEntries(seq(7).slice(1).map((i) => [i, dist[i] === 1 ? 'The harbour is next door to this one.' : `One of its neighbours is only ${dist[i] - 1} ${dist[i] === 2 ? 'ride' : 'rides'} away.`])), no: 'There is another count for that island. Look at its neighbours.', nudge: 'Write all the 1s first. The 2s are next to them.', aha: `The 1s gave you the 2s, the 2s gave you the ${dist.filter((d) => d === 3).length > 1 ? '3s' : '3'}. Nothing had to be corrected.` };
          },
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 8, links: 10 }), (x) => Math.max(...G.bfs(x, 0).dist) >= 3), { dist } = G.bfs(net, 0), bad = r.pick(seq(8).filter((i) => dist[i] >= 2 && next(net, i).length > 1)); if (bad === undefined) return null;
            const says = dist[bad] + r.pick([1, 2, -1]), shown = dist.map((d, i) => (i === bad ? says : d)), low = Math.min(...next(net, bad).map((i) => dist[i])), away = next(net, bad).find((i) => i); if (says < 1) return null;
            return { kind: 'trace', from: 'Vikram, networks', goal: 'One number was typed wrong. Tap it.', say: 'Each number says how many hops it is from the router, the one with the 0.', pic: draw(net, shown.map((d, i) => ({ t: String(d), ...(i ? {} : { fill: 'butter' }) })), { square: true }), touch: seq(8).slice(1), path: [bad], tempting: away, miss: Object.fromEntries(seq(8).filter((i) => i && i !== bad).map((i) => [i, `Count from the router: it really is ${dist[i]} ${dist[i] === 1 ? 'hop' : 'hops'} to that one.`])), nudge: 'Each place must be one more than its lowest neighbour.', aha: `Its lowest neighbour has ${low}, so it must be ${low + 1}, not ${says}. No line jumps over a number.` };
          },
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 8, links: 8 }), (x) => Math.max(...G.bfs(x, 0).dist) >= 4), { dist } = G.bfs(net, 0), pairs = []; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) if (G.linkOf(net, a, b) < 0 && Math.abs(dist[a] - dist[b]) >= 2 && net.spots.every((p, i) => i === a || i === b || gap(p, net.spots[a], net.spots[b]) > 36)) pairs.push({ a, b, dash: true }); if (!pairs.length) return null;
            const fresh = r.pick(pairs), after = G.bfs({ ...net, links: [...net.links, fresh] }, 0).dist, want = seq(8).filter((i) => after[i] < dist[i]); if (want.length < 2 || want.length > 4) return null;
            return { kind: 'mark', from: 'Ayumi, metro', goal: 'Who gets a smaller number when the dashed line opens?', say: 'The number says how many stops it is from the main station, the 0.', pic: { ...draw(net, dist.map((d, i) => ({ t: String(d), ...(i ? {} : { fill: 'butter' }) }))), links: [...net.links, fresh] }, touch: seq(8).slice(1), want, fills: ['sage'], miss: Object.fromEntries(seq(8).slice(1).map((i) => [i, after[i] < dist[i] ? `Over the new line it is ${after[i]} from the main station, not ${dist[i]}.` : `Still ${dist[i]}. The new line brings no shorter way here.`])), nudge: 'What does the far end of the new line get? Then ask its neighbours.', aha: `${want.length} came nearer, nobody moved away. A new line can only make ways shorter.` };
          },
        ],
      },
      {
        term: 'Shortest path without weights', idea: 'When every step costs the same, the first time you reach a place is by a shortest way. So the search may stop as soon as it finds the goal. As soon as steps have different costs, that is no longer true.',
        formula: 'shortest = fewest edges', use: 'Fewest clicks, hops, changes or moves in a puzzle. For minutes, money or kilometres take Dijkstra instead.',
        breaks: 'It proposes a way with few steps that takes ages. The steps cost different amounts, and this search cannot see that.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 9, links: 12 }), end = 8, { dist } = G.bfs(net, 0), far = (i) => Math.hypot(net.spots[i].x - net.spots[end].x, net.spots[i].y - net.spots[end].y), way = [0]; if (dist[end] < 3) return null;
            while (way[way.length - 1] !== end && way.length < 9) { const step = next(net, way[way.length - 1]).filter((i) => !way.includes(i)).sort((p, q) => far(p) - far(q))[0]; if (step === undefined) return null; way.push(step); } if (way.length - 1 <= dist[end]) return null;
            return { kind: 'walk', goal: 'Get from your desk to the exit through as few doors as you can.', say: 'Each circle is a room, each line is a door between two rooms.', pic: draw(net, seq(9).map((i) => (i === 0 ? { t: '', art: 'chair' } : i === end ? { t: '', art: 'door' } : { t: '' }))), net, from: 0, to: end, unit: 'doors', tempting: way, nudge: 'Do not only try the rooms that lie towards the exit.', aha: `${dist[end]} doors. Always heading straight for the exit would have taken ${way.length - 1}.` };
          },
          (r) => {
            const net = G.make(r, { n: 8, links: 10 }), end = 7, a = G.bfs(net, 0).dist, b = G.bfs(net, end).dist, D = a[end], ways = G.allPaths(net, 0, end).filter((p) => p.length === D + 1); if (D < 3 || ways.length !== 2) return null; const want = seq(8).slice(1, 7).filter((i) => a[i] + b[i] === D); if (want.length < 3 || want.length > 4) return null;
            return { kind: 'mark', goal: 'Two ways are equally short. Mark every place that lies on them.', say: `You go from A to ${L[end]}. Each line is one step.`, pic: draw(net, { 0: { fill: 'butter' }, [end]: { fill: 'butter' } }), touch: seq(8).slice(1, 7), want, fills: ['sage'], tempting: ways[0].slice(1, -1), miss: Object.fromEntries(seq(8).slice(1, 7).map((i) => [i, a[i] + b[i] === D ? `By way of ${L[i]} it also takes ${D} steps.` : `By way of ${L[i]} it takes at least ${a[i] + b[i]} steps. The shortest takes ${D}.`])), nudge: 'Find one short way. Is there another that needs no more steps?', aha: `Both take ${D} steps. A search hands you one of them: whichever it happens to meet first.` };
          },
          (r) => {
            const net = G.make(r, { n: 6, links: 9, directed: true, jitter: 0.25 }), end = r.int(3, 5), d = G.bfs(net, 0).dist[end], u = G.bfs({ ...net, directed: false }, 0).dist[end]; if (!(d < 6) || d < 3 || u >= d) return null;
            return { kind: 'pad', from: 'Oriol, web shop', goal: 'What is the smallest number of clicks from "home" to "bye"?', say: 'Each arrow is a link. On the page "bye" you can cancel. People say it is well hidden.', pic: draw(net, seq(6).map((i) => (i === 0 ? { t: 'home', fill: 'butter' } : i === end ? { t: 'bye', fill: 'butter' } : { t: '' })), { square: true, size: 52 }), unit: 'clicks', answer: d, traps: [[u, 'On that way, one of the links only leads in the other direction.'], [d + 1, 'That is the number of pages. Count the clicks between them.'], ...(d - 1 === u ? [] : [[d - 1, 'One click short. Follow the arrowheads.']])], nudge: 'Go out from home along the arrows: one click, two clicks, three.', aha: `${d} clicks. Without the arrowheads it looks like ${u}. A link leads one way only.` };
          },
          (r) => {
            const list = r.shuffle([...r.sample(WISHES.filter((x) => x.ok), r.int(2, 3)), ...r.sample(WISHES.filter((x) => !x.ok), 3)]).slice(0, 6), want = seq(list.length).filter((i) => list[i].ok); while (list.length < 6) list.push(WISHES.filter((x) => !x.ok && !list.includes(x))[0]);
            return { kind: 'mark', from: 'Bram, tech lead', goal: 'For which of these is the way with the fewest steps always best?', say: 'We want as little as possible of each. Going level by level finds the fewest steps, and nothing else.', pic: { type: 'grid', cells: [[0, 1], [2, 3], [4, 5]].map((row) => row.map((i) => list[i].t)), wide: 164, max: 66 }, want, fills: ['sage'], miss: Object.fromEntries(list.map((x, i) => [i, x.why])), nudge: 'Does every step on the way count the same?', aha: 'If each step costs one, count steps. If one step can cost more than another, count the cost.' };
          },
        ],
      },
      {
        term: 'The visited set', idea: 'Mark a place at the moment it goes into the queue, not when it comes out. Between those two moments others can find it too, and each of them would put in another copy. The mark also stops you from running round a ring.',
        formula: 'mark on entering: one entry per node', use: 'Crawlers, code that follows imports, workers that pick up jobs: claim a thing first, then work on it.',
        breaks: 'The queue holds far more entries than there are nodes, or the search never ends. Look where the mark is set, and whether it is asked.',
        steps: [
          { kind: 'choose', from: 'Ece, flat of four', goal: 'When should we tick it off?', say: 'No milk. All four of us saw the note, and now we have this. We tick things off when they are in the fridge.', pic: { type: 'row', items: seq(4).map(() => ({ art: 'milk', fill: 'peach' })), max: 62 }, right: 'When somebody sets out to buy it', wrong: [['When somebody has paid for it', 'By then two others stand at the till, with milk.'], ['When somebody has opened it', 'Then there would be five, and one of them open.'], ['Every evening, after dinner', 'All four walk past a shop before dinner.']], nudge: 'From when on should nobody else go for it?', aha: 'Tick it when it is claimed, not when it is done. In between, others claim it too.' },
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 7, links: r.int(9, 11), cols: 4, jitter: 0.25 }), (x) => { const place = x.spots.map((s, i) => [s.y * 0.6 + s.x + r.int(0, 80), i]).sort((p, q) => p[0] - q[0]).map(([, i]) => i); x.directed = true; x.links = x.links.map(({ a, b }) => (place.indexOf(a) < place.indexOf(b) ? { a, b } : { a: b, b: a })); return G.indegree(x).every((v, i) => !v === !i); }), many = seq(7).map((i) => G.allPaths(net, 0, i).length), top = Math.max(...many), all = many.reduce((p, q) => p + q, 0); if (top < 3 || top > 6) return null; const into = (i) => net.links.filter((e) => e.b === i).map((e) => many[e.a]);
            return { kind: 'fill', goal: 'How many copies of the chain letter does each of them get?', say: 'It starts at the envelope. For each copy you get, you send one along every arrow. Nobody asks who has it already.', pic: draw(net, seq(7).map((i) => (i ? { t: '' } : { t: '', art: 'letter', fill: 'peach' })), { size: 44 }), slots: G.topo(net).slice(1), want: Object.fromEntries(seq(7).slice(1).map((i) => [i, many[i]])), tray: seq(top).map((i) => i + 1), reuse: true, miss: Object.fromEntries(seq(7).slice(1).map((i) => [i, into(i).length > 1 ? `Add up what comes in: ${into(i).join(' + ')}.` : `Only one arrow comes in, and it brings ${into(i)[0]}.`])), no: 'Add up what comes in along the arrows.', nudge: 'Who only gets letters from the start? Then add up along the arrows.', aha: `${all - 1} letters for 6 people, ${top} of them for one. Asking "do you have it?" would save ${all - 7}.` };
          },
          { kind: 'trace', from: 'Femi, link checker', goal: 'One line is in the wrong place. Tap it.', say: 'The site has 21 pages. By the end, 2,047 entries had gone through the list.', pic: { type: 'tokens', lines: ['while (⟦more:line.length⟧) {', '  const a = line.⟦take:shift⟧()', '  ⟦mark:seen.add(a)⟧', '  for (const b of ⟦nb:links[a]⟧)', '    if (⟦ask:!seen.has(b)⟧)', '      line.⟦put:push⟧(b)', '}'] }, path: ['mark'], tempting: 'ask', miss: { more: 'As long as something is waiting. Right.', take: 'The oldest comes out first. Right.', nb: 'All pages that a links to. Right.', ask: 'A good question. But from when on is the answer yes?', put: 'New ones go to the back. What should happen in the same breath?' }, nudge: 'How long does a page wait in the list without a tick?', aha: 'Tick b when you push it, not a when you take it out. While it waits, others find it again.' },
          { kind: 'choose', from: 'Yara, file sync', goal: 'Can we drop the set?', say: '40 million folders, each lies in exactly one other, and we only ever go down. The set of visited ones takes 3 GB.', right: 'Yes, there is only one way to each folder', wrong: [['No, without it the search never ends', 'It would run round a ring for ever. Going down only, there is no ring.'], ['No, two folders can have the same name', 'Same name, other place. Each is still found once.'], ['Yes, if we go deep first', 'The order does not matter. Would level by level find a folder twice?']], nudge: 'How could the search get to the same folder a second time?', aha: 'One way in, no ticks needed. The first shortcut between two folders brings them back.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Deep Lane: go as far as you can, step back, and what that leaves behind.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()];
  const draw = (net, more = {}) => ({ type: 'net', spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links.map((e) => ({ a: e.a, b: e.b })) });
  // Deep-first from A, earliest letter first: who came from whom, in what order.
  const walk = (net) => { const out = G.out(net), order = [], from = Array(net.n).fill(-1), seen = new Set(); const go = (i) => { seen.add(i); order.push(i); for (const { to } of out[i]) if (!seen.has(to)) { from[to] = i; go(to); } }; go(0); return { order, from }; };
  const could = (net, order) => { const out = G.out(net), stack = [order[0]], seen = new Set(stack); for (const v of order.slice(1)) { while (stack.length && !out[stack[stack.length - 1]].some((e) => e.to === v)) { if (out[stack[stack.length - 1]].some((e) => !seen.has(e.to))) return false; stack.pop(); } if (!stack.length) return false; stack.push(v); seen.add(v); } return true; };
  const tree = (r, n) => { const t = G.makeTree(r, { n, most: 2, deep: 4 }); return { kids: t.kids.map((k) => [k[0] ?? null, k[1] ?? null]), parent: t.parent }; };
  const times = (kids) => { let t = 0; const tin = [], tout = []; const go = (i) => { tin[i] = ++t; kids[i].filter((c) => c !== null).forEach(go); tout[i] = ++t; }; go(0); return { tin, tout }; };
  const screens = ['Home', 'Settings', 'Account', 'Privacy', 'Devices', 'Sessions', 'Alerts'];
  ODD.set({
    id: 'deeplane',
    ideas: [
      {
        term: 'Depth-first search order', idea: 'Go to a new neighbour, then from there to another new one, as far as you can. Only when stuck, step back to the last place with an unvisited neighbour.',
        formula: 'DFS: visit, recurse on each unvisited neighbour', use: 'Folder walks, maze generators, dependency checks, most tree and graph code.',
        breaks: 'It dives down one endless branch and never looks at the others. Set a depth limit, or search level by level.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 7, links: 8 }), { order } = walk(net), flat = G.bfs(net, 0).order;
            if (order.join() === flat.join()) return null;
            return { kind: 'trace', goal: 'Explore the caves from A. Tap each new cave as you enter.', say: 'Take the earliest new letter next door. Stuck? Step back until you are not.', pic: draw(net), touch: 'nodes', path: order.slice(1), count: true, trail: 'sky', no: 'Go on from where you are before you go back.', nudge: 'From the cave you just entered, is there a new one?', aha: 'Deep first, then back. Neighbours of A may wait a long time.' };
          },
          (r) => {
            const { kids } = tree(r, 7), order = G.pre(kids);
            if (order.join() === G.levels(kids).flat().join()) return null;
            return { kind: 'fill', goal: 'Number the folders in the order a deep search opens them.', say: 'Left before right. A whole folder is finished before the next begins.', pic: { type: 'tree', nodes: seq(7).map(() => ''), kids }, slots: order, want: Object.fromEntries(order.map((v, i) => [v, i + 1])), tray: [1, 2, 3, 4, 5, 6, 7], no: 'Finish everything under a folder before its neighbour.', nudge: 'The top one is 1. Then go down the left side.', aha: 'The left branch gets all its numbers before the right one gets any.' };
          },
          { kind: 'choose', from: 'Tom', goal: 'What is the crawler doing wrong?', say: 'An hour in, our crawler is in the year 2931. It clicks "next month", then "next month" again.', right: 'It goes deep first, with no limit on depth', wrong: [['It goes level by level and is too wide', 'Level by level would have seen the other menu links first.'], ['It forgets which pages it has seen', 'Every month is a new page. Remembering does not help.'], ['The calendar server answers too slowly', 'It got through about 11,000 months. The server is fine.']], nudge: 'What does it do before it tries the second link on the home page?', aha: 'An endless branch traps a deep search. Limit the depth.' },
          (r) => {
            const net = G.make(r, { n: 5, links: 5 }), perms = []; const go = (p, rest) => { if (!rest.length) perms.push(p); else rest.forEach((x) => go([...p, x], rest.filter((y) => y !== x))); }; go([0], [1, 2, 3, 4]);
            const yes = perms.filter((p) => could(net, p)), no = perms.filter((p) => !could(net, p) && net.links.some((e) => (e.a === 0 && e.b === p[1]) || (e.b === 0 && e.a === p[1])));
            if (!yes.length || no.length < 3) return null;
            const show = (p) => p.map((i) => L[i]).join(' ');
            return { kind: 'choose', goal: 'Any neighbour order now. Which visit could be deep-first?', pic: draw(net), mono: true, right: show(r.pick(yes)), wrong: r.sample(no, 3).map((p) => [show(p), 'Somewhere it left a place too early, or jumped with no line.']), nudge: 'After each letter, was there a new neighbour it skipped?', aha: 'It may only step back when the current place has nothing new left.' };
          },
        ],
      },
      {
        term: 'The stack of DFS', idea: 'While searching deep, the places you are still inside form a stack: the last one entered is the first one left. Code gets it free from recursion, or keeps it in a list.',
        formula: 'push on entering, pop on leaving', use: 'Back buttons, undo, call stacks, breadcrumbs.',
        breaks: 'The search spreads wide, not deep: something takes the oldest item instead of the newest.',
        steps: [
          (r) => {
            const open = ['Home', ...r.sample(screens.slice(1), 4)];
            return { kind: 'trace', goal: 'Press Back again and again. Tap each screen as it appears.', say: 'Screens were opened left to right. You are on the last one.', pic: { type: 'row', chain: true, items: open }, touch: [0, 1, 2, 3], path: [3, 2, 1, 0], count: true, trail: 'sky', no: 'Back shows the one opened just before.', nudge: 'Which was opened most recently?', aha: 'Last opened, first shown. That pile is called a stack.' };
          },
          (r) => {
            const net = G.make(r, { n: 7, links: 8 }), { order, from } = walk(net), deep = order.map((v) => G.up(from, v).reverse()).filter((p) => p.length === 4);
            if (!deep.length) return null;
            const way = r.pick(deep), end = L[way[3]];
            return { kind: 'fill', goal: `The search has reached ${end}. Write the stack, oldest first.`, say: 'Deep-first from A, earliest letter first. The stack holds places not yet left.', pic: { type: 'group', way: 'down', share: [3, 1], pics: [draw(net), { type: 'row', touch: true, items: ['', '', '', ''] }] }, slots: [0, 1, 2, 3], want: Object.fromEntries(way.map((v, i) => [i, L[v]])), tray: seq(7).map((i) => L[i]), no: 'Places already finished have left the stack.', nudge: 'Walk the search and drop each place you back out of.', aha: `The stack is the way from A to ${end}. Dead ends are no longer in it.` };
          },
          (r) => {
            const { kids } = tree(r, r.int(8, 10)), deep = G.levels(kids).length, n = kids.length;
            return { kind: 'pad', from: 'Ama', goal: 'How tall does the stack get, at its tallest?', say: 'I visit every node of this tree deep-first. Each node waits on the stack until its children are done.', pic: { type: 'tree', nodes: seq(n).map((i) => L[i]), kids }, answer: deep, traps: [[n, 'Finished branches leave the stack. They do not all wait at once.'], [deep - 1, 'Count the nodes on the longest way down, the top one too.']], nudge: 'Who is waiting when you stand at the lowest node?', aha: `${deep}, not ${n}. The stack is as deep as the tree, not as large.` };
          },
          { kind: 'trace', goal: 'This should go deep but goes wide. Tap the slip.', pic: { type: 'tokens', lines: ['const todo = [⟦start:start⟧]', 'while (⟦open:todo.length⟧) {', '  const at = ⟦take:todo.shift()⟧', '  if (⟦seen:seen.has(at)⟧) continue', '  ⟦add:seen.add(at)⟧', '  todo.⟦put:push⟧(...next[at])', '}'] }, path: ['take'], no: 'That part is fine. Ask which end of the list is served.', miss: { put: 'Adding at the end is fine. Look at which end comes out.', seen: 'Without that check a ring would run for ever.', open: 'Work while anything waits. Right.', start: 'It has to begin somewhere.' }, nudge: 'Which end of the list does the next place come from?', aha: 'shift takes the oldest: a queue. pop takes the newest: a stack.' },
        ],
      },
      {
        term: 'Entry and exit times', idea: 'Tick a clock when the search enters a node and again when it leaves. A node lies under another exactly when its two times fall inside the other pair. Stepping back to try the next choice is backtracking.',
        formula: 'u under v: in(v) < in(u) and out(u) < out(v)', use: 'Fast "is this inside that?" checks for comment threads, folders and org charts. Backtracking solves puzzles and schedules.',
        breaks: 'A later branch wrongly behaves as if something is taken. A choice was not undone on the way back.',
        steps: [
          (r) => {
            const { kids } = tree(r, 6), order = G.post(kids);
            return { kind: 'trace', goal: 'You clean each room after all rooms below it. Tap the order.', say: 'Go left first. A room is done when everything under it is done.', pic: { type: 'tree', nodes: seq(6).map((i) => L[i]), kids }, path: order, count: true, trail: 'sage', no: 'Something under that room still waits.', nudge: 'Which room has nothing below it, furthest left?', aha: 'The top room, entered first, is finished last.' };
          },
          (r) => {
            const { kids } = tree(r, 4), { tin, tout } = times(kids);
            return { kind: 'fill', goal: 'A clock ticks on entering and on leaving. Write the ticks.', say: 'First tick is 1, on entering A. Left before right.', pic: { type: 'group', way: 'down', pics: [{ type: 'tree', nodes: seq(4).map((i) => L[i]), kids }, { type: 'grid', touch: true, head: seq(4).map((i) => L[i]), side: ['in', 'out'], cells: [seq(4).map(() => ''), seq(4).map(() => '')], max: 40 }] }, slots: [0, 4, 1, 5, 2, 6, 3, 7], want: Object.fromEntries(seq(4).flatMap((i) => [[i, tin[i]], [i + 4, tout[i]]])), tray: [1, 2, 3, 4, 5, 6, 7, 8], no: 'Every door crossed, in or out, moves the clock by one.', nudge: 'Walk the tree aloud and count each in and each out.', aha: 'A has 1 and 8. Every other pair sits inside that.' };
          },
          (r) => {
            const { kids } = tree(r, 8), { tin, tout } = times(kids), top = r.int(1, 7), want = seq(8).filter((i) => tin[i] > tin[top] && tout[i] < tout[top]);
            if (want.length < 2) return null;
            return { kind: 'mark', from: 'Pavel', goal: `Tap every reply under comment ${L[top]}, using only the numbers.`, say: 'Each comment shows its in and out ticks.', pic: { type: 'tree', nodes: seq(8).map((i) => L[i]), kids, tags: seq(8).map((i) => `${tin[i]}-${tout[i]}`) }, want, nudge: `Which pairs sit between the two numbers of ${L[top]}?`, aha: `Inside ${tin[top]} to ${tout[top]} means underneath. Two comparisons, no walking.` };
          },
          { kind: 'choose', goal: 'Which line is missing after the recursive call?', say: 'It should try every seating order, but it stops after the first.', pic: { type: 'code', lines: ['for (const p of people) {', '  if (used.has(p)) continue', '  used.add(p)', '  seat([...row, p])', '  // ???', '}'] }, mono: true, right: 'used.delete(p)', wrong: [['used.clear()', 'That also frees the people still sitting earlier in the row.'], ['return', 'Then only the first person is ever tried in each seat.'], ['used.add(p)', 'Already added. Adding twice changes nothing.']], nudge: 'When you step back, is p still sitting there?', aha: 'Choose, go deeper, undo. Forget the undo and the next branch starts dirty.' },
        ],
      },
      {
        term: 'Tree edges and back edges', idea: 'The lines a depth-first search walks to reach new nodes form a tree. In an undirected graph every other line goes back to an ancestor, so each such line closes a ring.',
        formula: 'tree edges: n − 1 (connected), the rest are back edges', use: 'Ring detection, finding spare links, finding single points of failure in networks.',
        breaks: 'A spare-link report is wrong. Check that the edge just walked in by is not counted as a way back.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 6, links: 8 }), { from } = walk(net), want = seq(5).map((i) => 'l' + G.linkOf(net, i + 1, from[i + 1]));
            return { kind: 'mark', goal: 'Explore from A. Tap only the tunnels you crawl into something new.', say: 'Deep-first, earliest new letter first.', pic: draw(net), want, nudge: 'A tunnel to a cave you know already is not crawled.', aha: '6 caves, 5 tunnels. Those form a tree; the rest lead back.' };
          },
          (r) => {
            const n = r.int(8, 30), m = n + r.int(3, 20);
            return { kind: 'pad', goal: 'How many doors lead back to somewhere already on the way?', say: `A connected building: ${n} rooms, ${m} doors. You explore it all, deep-first.`, answer: m - n + 1, traps: [[m - n, `New rooms need ${n - 1} doors, not ${n}. You start inside one.`], [n - 1, 'Those are the doors that found a new room.'], [m, 'Some doors led somewhere new.']], nudge: 'How many doors does it take to discover all the rooms?', aha: `${m} − ${n - 1} = ${m - n + 1}. Every new room used up one door.` };
          },
          (r) => {
            const net = G.make(r, { n: 7, links: 7 }), br = G.bridges(net), free = seq(7).filter((i) => !br.includes(i));
            if (br.length < 3) return null;
            const show = (l) => `${L[net.links[l].a]} to ${L[net.links[l].b]}`;
            return { kind: 'choose', from: 'Zanele', goal: 'Which cable can go, with every machine still joined?', pic: draw(net, Object.fromEntries(seq(7).map((i) => [i, { art: 'server' }]))), right: show(r.pick(free)), wrong: r.sample(br, 3).map((l) => [show(l), 'Pull it and one side is cut off. There is no other way round.']), nudge: 'Which cable has another way round?', aha: 'Only a cable on a ring is spare.' };
          },
          { kind: 'choose', goal: 'Can a door join two different branches?', say: 'After a deep search, X and Y sit on separate branches. Neither is above the other. Can a door join them?', right: 'No, the search would have gone through it', wrong: [['Yes, any two rooms may be joined', 'In the building, yes. But then the branches would not be separate.'], ['Yes, if the building is large', 'Size does not change what the search does at a door.'], ['Only if X was found before Y', 'Then from X it saw the door and went to Y.']], nudge: 'Standing in X, would it walk past a door to an unseen room?', aha: 'Deep search finishes X only after its new neighbours. So no cross doors.' },
        ],
      },
      {
        term: 'Cycle in an undirected graph', idea: 'While searching, meeting a visited neighbour that is not the one you just came from means there is a ring. Without rings, a graph with n nodes in k separate pieces has exactly n − k lines.',
        formula: 'ring if visited neighbour ≠ parent', use: 'Checking that a network or a set of links is a tree, spotting redundant connections.',
        breaks: 'Every single line is reported as a ring. The check counts the way you came in.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 7, links: 7 }), br = G.bridges(net), want = seq(7).filter((i) => !br.includes(i));
            if (want.length < 3 || want.length > 5) return null;
            return { kind: 'mark', goal: 'One rope here makes a loop. Tap the ropes of the loop.', pic: draw(net), want: want.map((l) => 'l' + l), nudge: 'A rope leading to a dead end is in no loop.', aha: `${want.length} ropes go round. Cut any one of them and the loop is gone.` };
          },
          (r) => {
            const pairs = r.shuffle(seq(6).flatMap((a) => seq(6).filter((b) => b > a).map((b) => [a, b]))).slice(0, 7), g = seq(6), f = (i) => (g[i] === i ? i : f(g[i]));
            let hit = -1; for (let k = 0; k < 7 && hit < 0; k++) { const [a, b] = pairs[k]; if (f(a) === f(b)) hit = k; else g[f(a)] = f(b); }
            if (hit < 3) return null;
            return { kind: 'trace', goal: 'Cables are plugged in left to right. Tap the first that makes a loop.', say: 'Each card is one cable between two machines.', pic: { type: 'row', items: pairs.map(([a, b]) => `${L[a]}+${L[b]}`) }, path: [hit], no: 'Before that cable, were its two ends already joined somehow?', nudge: 'Keep track of which machines are already in one group.', aha: 'A loop appears when a cable joins two machines that were joined already.' };
          },
          { kind: 'trace', from: 'Karim', goal: 'One single line is called a ring. Tap the line to mend.', pic: { type: 'tokens', lines: ['function ring(at, from) {', '  ⟦add:seen.add(at)⟧', '  for (const n of ⟦next:next[at]⟧) {', '    if (⟦back:seen.has(n)⟧) return true', '    if (⟦deep:ring(n, at)⟧)', '      return true', '  }', '  ⟦end:return false⟧', '}'] }, path: ['back'], miss: { add: 'Marking the place on arrival is right.', next: 'Every neighbour must be looked at.', deep: 'Going deeper with at as the parent is right.', end: 'No ring found from here. Right.' }, nudge: 'From B, which visited neighbour do you always see?', aha: 'Add n !== from. The door you came in by is not a ring.' },
          (r) => {
            const n = r.int(9, 30), k = r.int(2, 5);
            return { kind: 'pad', goal: 'How many lines are there, exactly?', say: `${n} houses form ${k} separate groups. Each group is joined up, with no loop anywhere.`, answer: n - k, traps: [[n - 1, 'That is one single group. Here there are several.'], [n, 'With as many lines as houses, a loop appears.'], [n + k, 'Fewer groups need more lines, not the other way.']], nudge: 'A loop-free group of 4 houses has how many lines?', aha: `${n} − ${k} = ${n - k}. One more line inside a group would close a loop.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Red Thread: rings in one-way maps, finding the way back, and what recursion really keeps.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()];
  const draw = (net, more = {}) => ({ type: 'net', spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links.map((e) => ({ a: e.a, b: e.b })), directed: net.directed });
  const tree = (r, n) => { const t = G.makeTree(r, { n, most: 2, deep: 4 }); return { kids: t.kids.map((k) => [k[0] ?? null, k[1] ?? null]), parent: t.parent }; };
  const walk = (net) => { const out = G.out(net), order = [], from = Array(net.n).fill(-1), seen = new Set(); const go = (i) => { seen.add(i); order.push(i); for (const { to } of out[i]) if (!seen.has(to)) { from[to] = i; go(to); } }; go(0); return { order, from }; };
  // The pile version: take the top, put its children on, left child first.
  const pile = (kids) => { const todo = [0], seen = [], states = []; while (todo.length) { const at = todo.pop(); seen.push(at); todo.push(...kids[at].filter((c) => c !== null)); states.push([...todo]); } return { seen, states }; };
  const people = ['Ada', 'Ben', 'Cleo', 'Dan', 'Eve', 'Finn'];
  ODD.set({
    id: 'redthread',
    ideas: [
      {
        term: 'Three colours', idea: 'White: not yet seen. Grey: entered and not finished, so it is on the current path. Black: finished. An arrow into a grey node closes a ring. An arrow into a black node does not.',
        formula: 'ring if an arrow reaches a grey node', use: 'Spreadsheet circular references, import cycles, deadlock checks.',
        breaks: 'Shared dependencies are reported as circular. The code treats "seen before" as "on the path".',
        steps: [
          (r) => {
            const net = G.make(r, { n: 6, links: 7, directed: true }), big = G.strong(net).filter((c) => c.length > 1);
            if (big.length !== 1 || big[0].length < 3 || big[0].length > 4) return null;
            const ring = big[0], inner = net.links.filter((e) => ring.includes(e.a) && ring.includes(e.b)).length;
            if (inner !== ring.length) return null;
            return { kind: 'mark', goal: 'Tap everyone who is, in the end, waiting for themselves.', say: 'An arrow means "is waiting for". Each waits for all it points to.', pic: draw(net), want: ring, miss: Object.fromEntries(seq(6).filter((i) => !ring.includes(i) && G.reach(net, i).includes(ring[0])).map((i) => [i, 'Stuck too, behind the circle. But nothing leads back here.'])), nudge: 'Who can follow the arrows and arrive back at themselves?', aha: `${ring.length} wait in a circle. None of them can ever go first.` };
          },
          (r) => {
            const net = G.makeDag(r, { n: 5, links: 6 }), { order, from } = walk(net);
            if (order.length < 5) return null;
            const k = r.int(2, 3), now = order[k], grey = G.up(from, now), done = order.slice(0, k).filter((v) => !grey.includes(v));
            if (!done.length) return null;
            const col = (v) => (grey.includes(v) ? 'grey' : done.includes(v) ? 'black' : 'white');
            return { kind: 'fill', goal: `The search has just entered ${L[now]}. Colour every place.`, say: 'Deep-first from A, earliest letter first. White: unseen. Grey: not left yet. Black: left.', pic: { type: 'group', way: 'down', share: [3, 2], pics: [draw(net), { type: 'grid', touch: true, head: seq(5).map((i) => L[i]), cells: [seq(5).map(() => '')], max: 44 }] }, slots: seq(5), want: Object.fromEntries(seq(5).map((v) => [v, col(v)])), tray: ['white', 'grey', 'black'], reuse: true, no: 'Grey is only the way from A to here. Finished places are black.', nudge: 'Walk it from A and note which places you backed out of.', aha: 'Grey places form the current path, the red thread from A.' };
          },
          { kind: 'choose', from: 'Lucia', goal: 'Why does it report a ring here?', say: 'B and C both use D. Our sheet says "circular reference", but I see no circle.', pic: { type: 'net', directed: true, spots: [{ x: 1, y: 0, t: 'A' }, { x: 0, y: 1, t: 'B' }, { x: 2, y: 1, t: 'C' }, { x: 1, y: 2, t: 'D' }], links: [{ a: 0, b: 1 }, { a: 0, b: 2 }, { a: 1, b: 3 }, { a: 2, b: 3 }] }, right: 'It mixes up finished cells with cells on the path', wrong: [['Two users of one cell do make a circle', 'Follow the arrows from D. Nothing leads out.'], ['It should have started the search at D', 'From D it would see nothing else. The bug would only hide.'], ['A diamond shape needs a special formula of its own to work', 'It needs no special case, only the right colour check.']], nudge: 'When C looks at D, is D still open?', aha: 'Seen is not the same as open. Black means done and harmless.' },
          { kind: 'trace', goal: 'This also flags diamonds. Tap the wrong word.', pic: { type: 'tokens', lines: ['function ring(at) {', '  colour[at] = ⟦g:GREY⟧', '  for (const n of next[at]) {', '    if (colour[n] !== ⟦w:WHITE⟧)', '      return true', '    if (⟦deep:ring(n)⟧) return true', '  }', '  colour[at] = ⟦b:BLACK⟧', '  return false'] }, path: ['w'], miss: { g: 'On entering, grey is right.', deep: 'White neighbours should be explored. But look before this.', b: 'Finished places turn black. Right.' }, nudge: 'Which colour alone proves a ring?', aha: 'It should be colour[n] === GREY, and recurse only into WHITE.' },
        ],
      },
      {
        term: 'Parent map', idea: 'When the search first reaches a node, note which node it came from. To rebuild the way, start at the goal, follow the notes back to the start, and reverse the list.',
        formula: 'parent[child] = node that found it', use: 'Route results, breadcrumbs, "who imported this" messages.',
        breaks: 'The way loops or is wrong. A parent was overwritten after the first visit.',
        steps: [
          (r) => {
            const who = r.shuffle(seq(6)), parent = Array(6).fill(-1), chain = [0]; who.forEach((p, i) => { if (i) parent[p] = i < 4 ? who[i - 1] : who[r.int(0, i - 1)]; });
            const last = who[3], way = G.up(parent, last);
            return { kind: 'trace', goal: `${people[last]} heard the gossip. Tap back to who started it.`, say: 'Each card says who told that person.', pic: { type: 'row', items: people.map((t, i) => ({ t, person: i * 11 })), under: parent.map((p) => (p < 0 ? 'started' : 'by ' + people[p])) }, path: way.slice(1), touch: seq(6).filter((i) => i !== last), no: 'Read who told the one you are on.', nudge: `Start with the card under ${people[last]}.`, aha: 'One name each is enough to unwind the whole chain.' };
          },
          (r) => {
            const net = G.make(r, { n: 6, links: 8 }), { from } = walk(net), bf = G.bfs(net, 0).prev;
            if (from.join() === bf.join()) return null;
            return { kind: 'fill', goal: 'Search deep from A. Note where each place was found from.', say: 'Earliest new letter first. Write the first finder only.', pic: { type: 'group', way: 'down', share: [3, 2], pics: [draw(net), { type: 'grid', touch: true, head: seq(5).map((i) => L[i + 1]), side: ['from'], cells: [seq(5).map(() => '')], max: 44 }] }, slots: seq(5), want: Object.fromEntries(seq(5).map((i) => [i, L[from[i + 1]]])), tray: seq(6).map((i) => L[i]), reuse: true, no: 'Follow the search order. A neighbour is not always the finder.', nudge: 'Walk deep and write each note as you arrive.', aha: 'The notes are a tree with A on top, one parent each.' };
          },
          (r) => {
            const net = G.makeTree(r, { n: 7, most: 3, deep: 5 }), deep = seq(7).map((i) => G.up(net.parent, i)).sort((a, b) => b.length - a.length)[0];
            if (deep.length < 4) return null;
            const map = r.shuffle(seq(6).map((i) => `${L[i + 1]}: '${L[net.parent[i + 1]]}'`));
            return { kind: 'pad', from: 'Ibrahim', goal: `How many steps is the way from A to ${L[deep[0]]}?`, say: 'This is the "came from" map our search returned.', pic: { type: 'code', lines: ['const from = {', `  ${map.slice(0, 3).join(', ')},`, `  ${map.slice(3).join(', ')}`, '}'] }, answer: deep.length - 1, traps: [[deep.length, 'You counted places. Steps are the gaps between them.'], [6, 'Not every note is on the way to your goal.']], nudge: 'Look up the goal, then look up the answer, until A.', aha: `${deep.length - 1} steps, read from the goal backwards.` };
          },
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 7, links: 10 }), (x) => G.up(walk(x).from, 6).length - 1 >= G.bfs(x, 0).dist[6] + 2);
            const found = G.up(walk(net).from, 6).reverse(), one = { ...net, links: net.links.map((e) => ({ ...e, w: 1 })) };
            return { kind: 'walk', goal: 'A deep search found this way to G. Walk the shortest one.', say: `It returned ${found.map((i) => L[i]).join(' ')}.`, pic: draw(net), net: one, from: 0, to: 6, unit: 'steps', nudge: 'Is there a line it walked past?', aha: `${G.bfs(net, 0).dist[6]} steps, not ${found.length - 1}. Deep-first gives a way, not the shortest.` };
          },
        ],
      },
      {
        term: 'Iterative and recursive DFS', idea: 'Recursion keeps the unfinished nodes on the call stack. The loop version keeps them in your own list. Both can go deep, but the list hands back the last child added first.',
        formula: 'push children reversed to keep left first', use: 'Turning recursive walkers into loops so that deep data cannot crash them.',
        breaks: 'Output comes in mirrored order, or work meant for after the children runs before them.',
        steps: [
          (r) => {
            const { kids } = tree(r, 6), { seen } = pile(kids);
            if (seen.join() === G.pre(kids).join()) return null;
            return { kind: 'trace', goal: 'Open the top folder of the pile. Tap folders as you open them.', say: 'Opening a folder puts its subfolders on the pile, left one first.', pic: { type: 'tree', nodes: seq(6).map((i) => L[i]), kids }, path: seen, count: true, trail: 'sky', no: 'The one put on last lies on top.', nudge: 'Which of two children was put on the pile last?', aha: 'Last on, first off: the right side gets opened first.' };
          },
          (r) => {
            const { kids } = tree(r, 7), { seen, states } = pile(kids), k = states.findIndex((s) => s.length === 3);
            if (k < 1) return null;
            const list = states[k];
            return { kind: 'fill', goal: `${L[seen[k]]} was just opened. Write the pile, bottom first.`, say: 'Loop version: pop the top, then push its children, left first.', pic: { type: 'group', way: 'down', share: [3, 1], pics: [{ type: 'tree', nodes: seq(7).map((i) => L[i]), kids }, { type: 'row', touch: true, items: ['', '', ''] }] }, slots: [0, 1, 2], want: Object.fromEntries(list.map((v, i) => [i, L[v]])), tray: seq(7).map((i) => L[i]), no: 'Opened folders are gone. New children go on the top.', nudge: 'Replay it from A: take one off, put its children on.', aha: 'The pile holds the branches you still owe a visit.' };
          },
          { kind: 'choose', from: 'Grace', goal: 'How do you get the old order back?', say: 'I swapped recursion for a loop with a stack. Now folders print right to left.', right: 'Push the children in reverse order', wrong: [['Take from the front of the list instead', 'That goes level by level. A different order again.'], ['Sort the printed lines at the end', 'Then the folders no longer sit under their parents.'], ['Push every child twice', 'Twice the work, and still right to left.']], nudge: 'Which child must end up on top?', aha: 'Push the last child first, so the first child is on top.' },
          { kind: 'choose', from: 'Hugo', goal: 'What must the stack hold as well?', say: 'My loop must add up folder sizes. A folder total is ready only after all its subfolders.', right: 'A mark: this folder is waiting for its children', wrong: [['Only the folder names, as before', 'You pop the parent once, before any child has a size.'], ['A second copy of the whole tree of folders, kept on the side', 'Much memory, and no hint of when a folder is finished.'], ['The number of files in the root', 'One number cannot say which folder is finished.']], nudge: 'Recursion comes back after the calls. How would a loop know?', aha: 'Push the folder back, marked, under its children. It returns after them.' },
        ],
      },
      {
        term: 'Recursion depth', idea: 'Each unfinished call takes space on the call stack, and the stack has a limit. Depth is what counts, not the total number of calls. A balanced tree is shallow, a long chain is deep.',
        formula: 'balanced: about log₂ n deep, chain: n', use: 'Walking comment threads, linked lists, nested data from users.',
        breaks: 'It works in tests and crashes on big input with "stack overflow". Check how deep the data can go.',
        steps: [
          (r) => {
            const n = r.int(3, 9);
            return { kind: 'pad', goal: `count(${n}) is running. How many calls are open at the deepest?`, pic: { type: 'code', lines: ['function count(n) {', '  if (n === 0) return', '  count(n - 1)', '}'] }, answer: n + 1, traps: [[n, 'count(0) is a call too. It is open when it returns.'], [1, 'No call closes until the one inside it closes.']], nudge: 'List the calls from the first down to the last.', aha: `${n + 1} calls, count(${n}) down to count(0), all waiting on each other.` };
          },
          (r) => {
            const { kids, parent } = tree(r, 9), low = seq(9).filter((i) => G.up(parent, i).length >= 3);
            if (!low.length) return null;
            const x = r.pick(low), way = G.up(parent, x);
            return { kind: 'mark', goal: `The search is inside ${L[x]}. Tap every call still open.`, say: 'visit(node) calls visit on each child. Left first.', pic: { type: 'tree', nodes: seq(9).map((i) => L[i]), kids }, want: way, nudge: 'Which calls are still waiting for an answer?', aha: `${way.length} open: the way from the top to ${L[x]}. Finished branches cost nothing.` };
          },
          { kind: 'choose', from: 'Noor', goal: 'What fixes this for good?', say: 'Showing a reply chain 50,000 long crashes: "Maximum call stack size exceeded".', right: 'Walk it with a loop, not with recursion', wrong: [['Catch the error, then call the same function again', 'Same chain, same depth, same crash.'], ['Shorten the names inside the function', 'Saves a few letters, not one level of depth.'], ['Test with a chain of 100 first', 'The test passes and the users still have 50,000.']], nudge: 'What grows with every reply in the chain?', aha: 'A loop keeps its place in ordinary memory, which is far bigger than the stack.' },
          (r) => {
            const [n, d] = r.pick([[1000, 10], [32000, 15], [1000000, 20], [1000000000, 30]]);
            return { kind: 'choose', goal: 'About how deep does the recursion go?', say: `A balanced search tree holds ${n.toLocaleString('en-GB')} items. A search calls itself once per level.`, unit: 'calls', right: d, wrong: [[n, 'That is a chain, every item below the last.'], [n / 2, 'Halving once is one level. Keep halving.'], [d * d, 'Depth grows by one each time the size doubles.']], nudge: 'How many times can you halve it before 1 is left?', aha: `About ${d}. A balanced tree is wide, not deep.` };
          },
        ],
      },
      {
        term: 'Counting connected components', idea: 'A component is a group of nodes joined to each other and to nothing else. Go through all nodes, and each time you find one not yet visited, count one and search its whole group.',
        formula: 'count = number of searches started', use: 'Merging duplicate accounts, finding islands in images, checking a network is in one piece.',
        breaks: 'The count is too small or too large. Lonely nodes were skipped, or nodes are subtracted for links that joined nothing new.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 9, links: 11 }), cut = G.without(net, { links: r.sample(seq(net.links.length), 6) }), k = G.groups(cut).length;
            if (k < 3 || k > 5) return null;
            return { kind: 'pad', goal: 'How many separate island groups are there?', say: 'A line is a bridge. You cannot swim.', pic: draw(cut), answer: k, traps: [[cut.links.length, 'You counted bridges.'], [9, 'Islands with a bridge between them are one group.']], nudge: 'An island with no bridge is a group of its own.', aha: `${k} groups, counting any island that stands alone.` };
          },
          (r) => {
            const net = G.make(r, { n: 8, links: 10 }), cut = G.without(net, { links: r.sample(seq(net.links.length), 6) }), firsts = G.groups(cut).map((c) => Math.min(...c)).sort((a, b) => a - b);
            if (firsts.length < 3 || firsts.join() === seq(firsts.length).join()) return null;
            return { kind: 'trace', goal: 'Go A, B, C and on. Tap where a new search must start.', say: 'A search paints all it can reach. Then you move to the next letter.', pic: draw(cut), touch: 'nodes', path: firsts, looks: seq(firsts.length + 1).map((k) => ({ fills: Object.fromEntries(firsts.slice(0, k).flatMap((v) => G.reach(cut, v)).map((i) => [i, 'sage'])) })), no: 'That one is already painted, or an earlier letter comes first.', nudge: 'Take the earliest letter that is still unpainted.', aha: `${firsts.length} searches started, so ${firsts.length} groups.` };
          },
          (r) => {
            const [a, b, c, d, e] = r.shuffle(seq(7)), pairs = r.shuffle([[a, b], [b, c], [a, c], [d, e]]), show = (p) => p.slice().sort((x, y) => x - y).map((i) => i + 1).join(' & ');
            return { kind: 'pad', from: 'Wei', goal: 'Seven accounts. How many real people are behind them?', say: 'Each column is a pair of accounts sharing a phone number: the same person.', pic: { type: 'grid', head: ['pair 1', 'pair 2', 'pair 3', 'pair 4'], cells: [pairs.map(show)] }, answer: 4, traps: [[3, 'You took one off for each pair. One pair told you nothing new.'], [2, 'Those are the people with several accounts. Count the others too.'], [7, 'Shared numbers merge some accounts.']], nudge: 'Do any three pairs speak about the same three accounts?', aha: `${[a, b, c].map((i) => i + 1).sort((x, y) => x - y).join(', ')} are one person, ${show([d, e])} another, and two stand alone.` };
          },
          { kind: 'choose', from: 'Sami', goal: 'How do you keep the count live?', say: 'New links arrive all day, among millions of nodes. The dashboard must show the number of groups after each one.', right: 'Track each node\'s group and merge on a link', wrong: [['Take one off the count for every single new link', 'A link inside one group joins nothing. The count drifts low.'], ['Search the whole graph after each link', 'Correct, and millions of nodes are read for one new line.'], ['Count the nodes that have no link', 'Groups of two or more vanish from the count.']], nudge: 'Does every new link join two different groups?', aha: 'Merge only when the two groups differ. This is called union-find.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Many Doors: searches with several starts, two ends, free doors, keys in the pocket, and puzzles that are maps.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJKL', seq = (n) => [...Array(n).keys()], until = (r, build, good) => G.until(r, build, good, 4000);
  const draw = (net, more = {}) => ({ type: 'net', spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links, directed: net.directed });
  const cells = (R, C, f) => seq(R).map((y) => seq(C).map((x) => f(y * C + x)));
  const beside = (R, C, i) => { const y = Math.floor(i / C), x = i % C; return [y > 0 && i - C, x > 0 && i - 1, x < C - 1 && i + 1, y < R - 1 && i + C].filter((v) => v !== false); };
  // Cheapest cost from the starts when stepping on tile i costs price(i); Infinity shuts a tile.
  const costs = (R, C, from, price) => { const d = Array(R * C).fill(Infinity); from.forEach((i) => { d[i] = 0; }); for (let hit = true; hit;) { hit = false; for (const i of seq(R * C)) for (const j of beside(R, C, i)) if (d[i] + price(j) < d[j]) { d[j] = d[i] + price(j); hit = true; } } return d; };
  const WORDS = ['CAT', 'COT', 'COG', 'DOG', 'DOT', 'CAR', 'CAP', 'CUP', 'CUT', 'HUT', 'HOT', 'HAT', 'BAT', 'BAG', 'BIG', 'DIG', 'DUG', 'MUG', 'MUD', 'BUD', 'BED', 'RED', 'ROD', 'NOD', 'NOT', 'NET', 'PET', 'PIT', 'PIG', 'TAP', 'TOP', 'TEN', 'PEN', 'PAN', 'MAN', 'MAP'];
  const apart = (a, b) => [...a].filter((c, i) => c !== b[i]).length;
  ODD.set({
    id: 'manydoors',
    ideas: [
      {
        term: 'Multi-source BFS', idea: 'Put every starting place into the queue before the search begins, all with distance 0. The rings then grow from all of them at once, and each place is reached first by the start that is nearest to it.',
        formula: 'V + E, however many starts', use: 'Nearest hospital for every street, spreading fire or rumours, distance to the nearest wall in a game map.',
        breaks: 'It gets slower with every start you add. Then somebody runs one search per start. There should be a single queue that holds all of them at the beginning.',
        steps: [
          (r) => {
            const net = until(r, () => { const x = G.make(r, { n: 9, links: 11 }); x.two = r.sample(seq(9), 2); return x; }, (x) => { const { dist } = G.bfs(x, x.two), m = Math.max(...dist); return m >= 2 && m < 9 && dist.filter((d) => d === m).length === 1; }), { dist } = G.bfs(net, net.two), m = Math.max(...dist), last = dist.indexOf(m);
            const one = G.bfs(net, net.two[0]).dist, far = one.indexOf(Math.max(...one));
            return { kind: 'trace', goal: 'Two people know the secret. Who hears it last?', say: 'A line means: these two talk. Every minute, all who know it tell all their friends.', pic: draw(net, Object.fromEntries(net.two.map((i) => [i, { fill: 'butter', under: 'knows' }]))), touch: seq(9).filter((i) => !net.two.includes(i)), path: [last], ...(far !== last && !net.two.includes(far) ? { tempting: far } : {}), no: 'Somebody else is still waiting when this one hears it.', nudge: 'Go out from both yellow ones at once, minute by minute.', aha: `${L[last]} hears it after ${m} minutes. Only the nearer of the two counts for each person.` };
          },
          (r) => {
            const R = 3, C = 4, pick = until(r, () => { const s = r.sample(seq(12), 4), d = costs(R, C, s.slice(0, 2), (i) => (s.slice(2).includes(i) ? Infinity : 1)); return { s, d }; }, ({ s, d }) => { const v = seq(12).filter((i) => !s.includes(i)).map((i) => d[i]); return v.every((x) => x < 9) && Math.max(...v) >= 3; }), jugs = pick.s.slice(0, 2), walls = pick.s.slice(2), slots = seq(12).filter((i) => !pick.s.includes(i)), most = Math.max(...slots.map((i) => pick.d[i]));
            return { kind: 'fill', goal: 'How many steps is each room from the nearest jug?', say: 'Two rooms have a water jug. You walk through shared sides, never through a wall.', pic: { type: 'grid', cells: cells(R, C, (i) => (jugs.includes(i) ? { art: 'jug', fill: 'sky' } : walls.includes(i) ? { art: 'wall', fill: 'peach' } : '')) }, slots, want: Object.fromEntries(slots.map((i) => [i, pick.d[i]])), tray: seq(most + 1).map((i) => i + 1), reuse: true, no: 'Count again, to whichever jug is nearer. Walls are in the way.', nudge: 'Write all the ones first, round both jugs. Then the twos.', aha: 'All the ones, all the twos, and so on. One round trip served both jugs.' };
          },
          { kind: 'choose', from: 'Emeka, parcel lockers', goal: 'What gives the same answer with the least work?', say: 'We have 40 lockers and 90,000 addresses. Each address needs its nearest locker along the streets. Today we search the whole city once per locker.', right: 'One search that starts at all 40', wrong: [['One search from each address instead', 'That is 90,000 searches. Each one is short, but there are so many.'], ['Straight lines on the map, no search', 'Across the river it is 200 metres. By the bridge it is 3 kilometres.'], ['Forty searches on forty machines', 'You wait less, and every street is still walked forty times.']], nudge: 'What if the lockers did not take turns?', aha: 'Treat the 40 lockers as one big start. Each street is walked once, and the nearest locker wins.' },
          { kind: 'trace', from: 'Dagny, review', goal: 'Near most shops the distance is far too long. Tap the slip.', pic: { type: 'tokens', lines: ['const queue = [⟦start:shops[0]⟧]', 'for (const s of shops) ⟦set:dist[s] = 0⟧', 'while (⟦loop:queue.length⟧) {', '  const a = ⟦take:queue.shift()⟧', '  for (const b of ⟦out:near[a]⟧) {', '    if (⟦new:b in dist⟧) continue', '    ⟦step:dist[b] = dist[a] + 1⟧', '    queue.push(b)', '} }'] }, path: ['start'], tempting: 'set', miss: { set: 'Every shop is at distance 0 from itself. Right.', loop: 'As long as somebody is waiting. Right.', take: 'First in, first out. Right.', out: 'All neighbours of a. Right.', new: 'Whoever has a number keeps it. Right.', step: 'One step farther than a. Right.' }, nudge: 'Who is in the queue when the loop begins?', aha: 'Only the first shop ever spreads. Every shop has to be in the queue from the start.' },
        ],
      },
      {
        term: 'Bidirectional search', idea: 'Search from the start and from the goal, ring by ring in turns. When the two searches touch, the way is found. Rings grow by multiplication, so two half searches are far smaller than a full one.',
        formula: '2 × b^(d/2) in place of b^d', use: 'How two people are connected, long routes on road maps, short solutions to puzzles.',
        breaks: 'The way found is one step too long. The two searches took turns place by place and stopped at the first touch. Let them take turns by whole rings.',
        steps: [
          (r) => {
            const net = until(r, () => G.make(r, { n: 10, links: 12 }), (x) => { const a = G.bfs(x, 0).dist, b = G.bfs(x, 9).dist; return a[9] === 4 && seq(10).filter((i) => a[i] === 2 && b[i] === 2).length === 1; }), a = G.bfs(net, 0).dist, b = G.bfs(net, 9).dist, mid = seq(10).find((i) => a[i] === 2 && b[i] === 2);
            return { kind: 'trace', goal: `Water runs in at A and at ${L[9]}. Tap where they first meet.`, say: 'Each line is a pipe. Both waters move one pipe a minute, in all directions.', pic: draw(net, { 0: { art: 'tapwater', t: undefined, fill: 'sky', under: 'A' }, 9: { art: 'tapwater', t: undefined, fill: 'sky', under: L[9] } }), touch: seq(9).slice(1), path: [mid], no: 'They meet somewhere else before that.', nudge: 'Let both run for one minute, then for another.', aha: 'They meet after 2 minutes. Water from one side alone would need 4.' };
          },
          (r) => {
            const b = r.int(3, 9), want = { 4: b * b, 5: 2 * b * b, 7: b ** 3, 10: b ** 4 }, tray = [...new Set([...Object.values(want), 4 * b, 2 * b ** 3])].sort((p, q) => p - q);
            return { kind: 'fill', goal: 'How many new people are asked at each step?', say: `Everybody knows ${b} people who are new to you. The person you look for is 4 steps away.`, pic: { type: 'table', cols: ['step', 'from one side', 'from both sides'], rows: [['1', String(b), String(2 * b)], ['2', '', ''], ['3', '', 'met'], ['4', '', 'met']], wide: [0.2, 0.4, 0.4] }, slots: [4, 5, 7, 10], want, tray, reuse: true, no: `Each step has ${b} times as many as the one above it.`, nudge: 'Every step multiplies. On the right, two small searches are added up.', aha: `The last step asks ${b ** 4} people from one side. From both sides it never gets past ${2 * b * b}.` };
          },
          { kind: 'choose', from: 'Linnea, contacts app', goal: 'What makes this search small?', say: 'How are these two connected? Everybody has about 100 contacts, and the two are 4 handshakes apart. Our search opens up to 100 million people.', right: 'Search from both people until they meet', wrong: [['Follow one chain of friends to its end first', 'You will find some chain. Perhaps one with 900 handshakes.'], ['Stop the search after three handshakes', 'Small, and it never finds these two. They are 4 apart.'], ['Ask only the ten most popular friends', 'The link may be a quiet cousin with four contacts.']], nudge: 'How many people are only two handshakes away?', aha: 'Two handshakes from each side: about 20,000 people in place of 100 million.' },
          { kind: 'choose', goal: 'Which search has only one end to start from?', say: 'You want to save work by searching from both ends. For one of these it cannot be done.', right: 'The nearest page that mentions otters', wrong: [['From one metro station to another', 'Both stations are known. Start at each of them.'], ['From one word to another, a letter at a time', 'The last word is given, so you can work back from it.'], ['From a mixed-up cube to the solved one', 'You know what solved looks like, and every turn can be undone.']], nudge: 'Where would the second search begin?', aha: 'You need to know the goal before you find it, and be able to walk backwards from it.' },
        ],
      },
      {
        term: '0-1 BFS', idea: 'Every move costs either nothing or one. Then the open places only ever hold two costs, the current one and one more. A simple line can stay sorted, and no heap is needed.',
        formula: 'V + E, no log factor', use: 'Fewest walls to break, fewest changes of train, fewest edits, fewest turns against the arrow.',
        breaks: 'The answer is right on most maps and too high on some. A place was counted as finished when it was first seen, and a free way to it came later.',
        steps: [
          (r) => {
            const net = until(r, () => G.make(r, { n: 8, links: 11, weights: [0, 1] }), (x) => { const d = G.dijkstra(x, 0).dist[7], few = G.route(G.bfs(x, 0).prev, 7); return d >= 1 && G.pathCost(x, few) > d; }), d = G.dijkstra(net, 0).dist[7], pic = draw(net); pic.links = net.links.map((e) => ({ a: e.a, b: e.b, t: String(e.w) }));
            return { kind: 'walk', goal: `Get from A to ${L[7]} for as few coins as you can.`, say: 'A 0 is an open door. A 1 is a gate that takes one coin. Walking is free.', pic, net, from: 0, to: 7, unit: 'coins', nudge: 'A long way through open doors may beat a short one.', aha: `${d === 1 ? 'One coin is' : `${d} coins are`} enough. Use up the free doors first, then pay, then look for free doors again.` };
          },
          (r) => {
            const x = until(r, () => { const s = r.sample(seq(16), 8), walls = s.slice(1), d = costs(4, 4, [s[0]], (i) => (walls.includes(i) ? 1 : 0)); return { at: s[0], walls, d }; }, ({ at, walls, d }) => { const v = seq(16).filter((i) => i !== at && !walls.includes(i)).map((i) => d[i]); return Math.max(...v) === 2 && v.filter((n) => n === 0).length >= 2 && v.filter((n) => n === 1).length >= 2; }), slots = seq(16).filter((i) => i !== x.at && !x.walls.includes(i));
            return { kind: 'fill', goal: 'How many walls must you break to reach each room?', say: 'You start at the door and move through shared sides. Free rooms cost nothing.', pic: { type: 'grid', cells: cells(4, 4, (i) => (i === x.at ? { art: 'door', fill: 'butter' } : x.walls.includes(i) ? { art: 'wall', fill: 'peach' } : '')), max: 54 }, slots, want: Object.fromEntries(slots.map((i) => [i, x.d[i]])), tray: [0, 1, 2, 3], reuse: true, no: 'Follow it again. Which way there breaks the fewest walls?', nudge: 'Fill in all the zeros first. Then break one wall and go on.', aha: 'All zeros, then all ones, then the twos. Nothing had to be sorted.' };
          },
          { kind: 'choose', from: 'Rafiq, belt robots', goal: 'What can take the place of the heap?', say: 'Moving with the belt is free, moving against it costs 1. A heap keeps the open cells sorted by cost. With a million cells that is slow.', right: 'A line with two ends: free in front, paid behind', wrong: [['A plain line: everyone joins at the back', 'A free move would wait behind the paid ones. It has to come first.'], ['A stack: the newest cell comes first', 'That runs off in one direction, paid or not.'], ['No line at all: follow the belt', 'You end up where the belt ends, not where you want to go.']], nudge: 'Which costs can be open at the same time?', aha: 'Only two costs wait at any time: now, and now plus 1. The two ends keep them apart.' },
          { kind: 'choose', goal: 'For which door prices does the line with two ends fail?', say: 'The rule was: free doors join in front, paid doors at the back. The line must stay sorted by itself.', right: '0, 1 or 2 coins', wrong: [['0 or 5 coins', 'Still two prices. Free in front, 5 at the back, and it stays sorted.'], ['1 coin for every door', 'All join at the back. That is plain breadth-first search.'], ['0 coins for every door', 'All join in front, and every place costs 0. Nothing can go wrong.']], nudge: 'Which newcomer would have to squeeze into the middle?', aha: 'A 2 joins at the back, then comes a 1 that belongs before it. Now you need a heap.' },
        ],
      },
      {
        term: 'BFS with keys or fuel', idea: 'Sometimes the same place means something else, because you now hold a key or have less fuel. Then search over pairs: place and what you carry. Each pair is one node, and plain breadth-first search works again.',
        use: 'Locked doors, battery range, a limited number of free tickets, a checkout with a voucher that works once.',
        breaks: 'The search says "no way" although there is one. It ticked off a place on the first visit, and the second visit with the key was thrown away.',
        steps: [
          (r) => {
            const x = until(r, () => { const net = G.make(r, { n: 8, links: 9 }), [k, e] = r.sample(seq(8).slice(1), 2); return { net, k, e }; }, ({ net, k, e }) => { const a = G.bfs(net, 0).dist, b = G.bfs(net, k).dist; return a[k] >= 2 && b[e] >= 2 && a[k] + b[e] > a[e] + 1 && G.bfs({ ...net, links: net.links.filter((l) => l.a !== e && l.b !== e) }, 0).dist[k] === a[k]; }), a = G.bfs(x.net, 0).dist, b = G.bfs(x.net, x.k).dist, sum = a[x.k] + b[x.e];
            return { kind: 'pad', goal: 'How many corridors do you walk until you are out?', say: 'You stand at A. The exit is locked, and its key lies in another room. Each line is a corridor.', pic: draw(x.net, { 0: { fill: 'butter' }, [x.k]: { art: 'key', t: undefined }, [x.e]: { art: 'lock', t: undefined } }), unit: 'corridors', answer: sum, traps: [[a[x.e], 'You stand at the exit, and it is locked. Get the key first.'], [a[x.k], 'That gets you the key. Now you still have to go to the exit.'], [b[x.e], 'That is from the key to the exit. You start at A.']].filter(([n]) => n !== sum), nudge: 'Two trips, one after the other.', aha: `${a[x.k]} to the key, ${b[x.e]} to the exit. Seeing a room twice is fine when your pocket has changed.` };
          },
          (r) => {
            const [s, k1, k2, e] = r.pick([[1, 0, 3, 5], [1, 0, 4, 5], [2, 1, 4, 5], [1, 0, 3, 4], [2, 1, 3, 5]]), flip = r.chance(0.5), m = (i) => (flip ? 5 - i : i), S = m(s), E = m(e) + 6, keys = [m(k1), m(k2)], links = [...seq(5).flatMap((i) => [{ a: i, b: i + 1 }, { a: i + 6, b: i + 7 }]), ...keys.map((k) => ({ a: k, b: k + 6 }))];
            // The walk begins at place 0, so the starting room swaps numbers with the first one.
            const id = (i) => (i === S ? 0 : i === 0 ? S : i), road = links.map((l) => ({ a: id(l.a), b: id(l.b) }));
            return { kind: 'walk', goal: `From ${L[S]} above to ${L[E - 6]} below, in as few steps as you can.`, say: 'Above: the rooms while you have no key. Below: the same rooms with a key. A line down: a key lies there.', pic: { type: 'net', spots: seq(12).map(id).map((i) => ({ x: i % 6, y: i < 6 ? 0 : 2, t: L[i % 6], fill: i >= 6 ? 'sage' : keys.includes(i) ? 'butter' : 'paper' })), links: road }, net: { n: 12, links: road.map((l) => ({ ...l, w: 1 })) }, from: 0, to: id(E), unit: 'steps', nudge: 'There are two keys. Compare the whole way, not the way to the key.', aha: 'A key on your way costs no detour. Room plus pocket is what counts as one place here.' };
          },
          { kind: 'choose', from: 'Baraka, drone routes', goal: 'What should the search tick off?', say: 'Our search ticks off each landing pad once. Sometimes it says "no way", although a drone could go back, charge and make it.', right: 'The pad together with the charge left', wrong: [['Nothing at all, pads may come up again', 'Then it may fly in circles, and the list of open pads never ends.'], ['Only pads that have a charger', 'The others would come up again and again, for ever.'], ['The pad, but only on the second visit', 'Two visits are not enough if the third one has the full battery.']], nudge: 'Is a pad with 2 bars left the same as with 9?', aha: 'Same pad, other battery: a new situation. It deserves its own tick.' },
          (r) => {
            const R = r.pick([10, 20, 30, 40, 50]), K = r.int(3, 6), all = R * 2 ** K;
            return { kind: 'pad', from: 'Tamsin, escape game', goal: 'How many situations are there at most?', say: `The house has ${R} rooms and ${K} different keys. A situation is: the room I am in, and the keys I hold.`, answer: all, unit: 'situations', traps: [[R * K, 'Each key is held or not. That doubles the number each time.'], [2 ** K, 'Those are the bunches of keys. You can hold each of them in every room.'], [R * (2 ** K - 1), 'You may also hold no key at all.']], nudge: 'How many different bunches can the keys make? None counts too.', aha: `${R} rooms times ${2 ** K} bunches. One more key would double it again.` };
          },
        ],
      },
      {
        term: 'Word and lock puzzles as graphs', idea: 'Many puzzles are maps in disguise. A position of the puzzle is a place, a legal move is a line. The fewest moves are then a shortest way, and breadth-first search finds it.',
        use: 'Word ladders, combination locks, sliding tiles, cubes. At work: the fewest edits, clicks or conversions from one form to another.',
        breaks: 'The memory runs full. Count the positions before you search: they multiply with every wheel, tile or letter.',
        steps: [
          (r) => {
            const x = until(r, () => { const w = r.sample(WORDS, 9), links = seq(9).flatMap((a) => seq(9).filter((b) => b > a && apart(w[a], w[b]) === 1).map((b) => ({ a, b }))), net = { n: 9, links }, [a, b] = r.sample(seq(9), 2), d = G.bfs(net, a).dist[b]; if (d < 3 || d > 4) return null; const ways = G.allPaths(net, a, b).filter((p) => p.length === d + 1); return { w, a, b, ways, d }; }, (y) => y.ways.length === 1);
            return { kind: 'trace', goal: `From ${x.w[x.a]} to ${x.w[x.b]}, changing one letter at a time.`, say: `Tap the words of the shortest chain, up to ${x.w[x.b]}.`, pic: { type: 'grid', wide: 88, cells: cells(3, 3, (i) => (i === x.a ? { t: x.w[i], fill: 'butter' } : x.w[i])) }, touch: seq(9).filter((i) => i !== x.a), path: x.ways[0].slice(1), count: true, trail: 'sky', no: 'More than one letter changes, or it is a detour.', nudge: `Look from the end as well: what is one letter away from ${x.w[x.b]}?`, aha: `${x.d} changes. Every word was a place, and one changed letter was a road.` };
          },
          (r) => {
            const d = [r.int(1, 9), r.int(0, 9), r.int(1, 9)], turns = d.map((v) => Math.min(v, 10 - v)), sum = turns.reduce((p, q) => p + q, 0), plain = d.reduce((p, q) => p + q, 0), moved = d.filter((v) => v).length; if (!d.some((v) => v > 6) || !d.some((v) => v > 1 && v < 5) || sum === moved) return null;
            return { kind: 'pad', goal: `Fewest clicks from 000 to ${d.join('')}?`, say: 'One click turns one wheel by one digit, up or down. After 9 comes 0 again.', pic: { type: 'row', items: d, max: 60 }, unit: 'clicks', answer: sum, traps: [[plain, 'Some wheels are quicker the other way: from 0 back to 9 is one click.'], [moved, 'A click moves a wheel by one digit only.']], nudge: 'For each wheel: is it shorter up, or down?', aha: `${turns.join(' + ')} = ${sum}. The lock has 1,000 places, and each one has six neighbours.` };
          },
          { kind: 'pair', goal: 'If the puzzle is a map, what is one place on it?', pairs: [['Lock with four wheels', 'the four digits it shows', 'That fits something with wheels.'], ['Word chain', 'a single word', 'That fits a game of words.'], ['Sliding tiles', 'where every tile lies now', 'That fits a frame full of tiles.'], ['Knight on a board', 'the square it stands on', 'Only one piece moves there.']], extra: [['one turn of a wheel', 'That is a road from one place to the next, not a place.']], nudge: 'What would you photograph to go on tomorrow?', aha: 'A place is all you need to know to go on. A move takes you to the next one.' },
          (r) => {
            const n = r.int(3, 9), all = 25 * n;
            return { kind: 'pad', from: 'Yara, word game', goal: 'How many spellings differ from a word in one letter?', say: `My words have ${n} letters, out of an alphabet of 26. I count every spelling, sense or nonsense.`, answer: all, unit: 'spellings', traps: [[26 * n, 'Each place has one letter that changes nothing: the one it has.'], [25, `That is for one place. There are ${n} to choose from.`], [26, 'That is the whole alphabet, in one place only.']], nudge: 'Pick one place. How many new letters can go there?', aha: `${all} spellings to look up. Cheaper than comparing the word with a list of 200,000.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Flood Gate: paint, water and sheep on a field of tiles. Who is reached, who is shut in, and what counts as a neighbour.
(() => {
  const G = ODD.g, seq = (n) => [...Array(n).keys()], until = (r, build, good) => G.until(r, build, good, 6000), all = (ids, t) => Object.fromEntries(ids.map((i) => [i, typeof t === 'function' ? t(i) : t]));
  const cells = (R, C, f) => seq(R).map((y) => seq(C).map((x) => f(y * C + x)));
  const beside = (R, C, i, corners) => { const y = Math.floor(i / C), x = i % C, o = []; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if ((!a && !b) || (!corners && a && b)) continue; const u = x + a, v = y + b; if (u >= 0 && u < C && v >= 0 && v < R) o.push(v * C + u); } return o; };
  const rim = (R, C) => seq(R * C).filter((i) => i < C || i >= C * (R - 1) || i % C === 0 || i % C === C - 1);
  // Steps from the starts over the tiles in `land` (a list of ids).
  const flood = (R, C, land, from, corners) => { const d = Array(R * C).fill(Infinity), line = [].concat(from).filter((i) => land.includes(i)); line.forEach((i) => { d[i] = 0; }); while (line.length) { const i = line.shift(); for (const j of beside(R, C, i, corners)) if (land.includes(j) && d[j] === Infinity) { d[j] = d[i] + 1; line.push(j); } } return d; };
  const parts = (R, C, land, corners) => { const seen = new Set(), out = []; for (const i of land) if (!seen.has(i)) { const d = flood(R, C, land, i, corners), g = land.filter((j) => d[j] < Infinity); g.forEach((j) => seen.add(j)); out.push(g); } return out; };
  const some = (r, n, p) => seq(n).filter(() => r.chance(p));
  const less = (n, out) => seq(n).filter((i) => !out.includes(i));
  const rings = (d, ids) => { const m = Math.max(...ids.map((i) => d[i])), out = []; for (let k = 0; k <= m; k++) { const g = ids.filter((i) => d[i] === k); if (g.length) out.push(g.length === 1 ? g[0] : g); } return out; };
  const grow = (r, R, C, from, size, shut = []) => { const g = [from]; while (g.length < size) { const next = [...new Set(g.flatMap((i) => beside(R, C, i)))].filter((i) => !g.includes(i) && !shut.includes(i)); if (!next.length) return null; g.push(r.pick(next)); } return g; };
  const WALL = { art: 'wall', fill: 'peach' }, SEA = { t: '~', fill: 'sky' };
  ODD.set({
    id: 'floodgate',
    ideas: [
      {
        term: 'Flood fill', idea: 'Start at one tile. Visit each neighbour of the same kind, then their neighbours, and mark each tile the moment you reach it. The mark is what stops the search from going round in circles.',
        formula: 'time and memory: number of tiles', use: 'The paint bucket, magic wand selections, opening empty fields in a mine game, finding the room a robot stands in.',
        breaks: 'It runs for ever or crashes. Look at two things: is a tile marked before its neighbours are visited, and where do the tiles wait that still have to be done?',
        steps: [
          (r) => {
            const x = until(r, () => { const dark = some(r, 16, 0.58), at = r.pick(dark.length ? dark : [0]), d = flood(4, 4, dark, at); return { dark, at, hit: dark.filter((i) => d[i] < Infinity) }; }, ({ dark, hit }) => hit.length >= 5 && hit.length <= 9 && dark.length - hit.length >= 2);
            return { kind: 'mark', goal: 'Blue paint lands on the drop. Which other tiles turn blue?', say: 'Paint runs from dotted tile to dotted tile, across shared sides.', pic: { type: 'grid', cells: cells(4, 4, (i) => (i === x.at ? { art: 'drop', fill: 'sky' } : x.dark.includes(i) ? { t: '●', fill: 'lilac' } : '')), max: 54 }, touch: less(16, [x.at]), want: x.hit.filter((i) => i !== x.at), fills: ['sky'], miss: all(less(16, x.hit), (i) => (x.dark.includes(i) ? 'No dotted tile leads there. Touching at a corner is not enough.' : 'No dot. The paint stays on dotted tiles.')), nudge: 'Go from the drop to its neighbours, then to theirs.', aha: `${x.hit.length} tiles are blue now. No tile saw the whole picture, each asked its four neighbours.` };
          },
          (r) => {
            const x = until(r, () => { const land = less(20, r.sample(seq(20), 7)), at = r.pick(land); return { land, at, d: flood(4, 5, land, at) }; }, ({ land, d }) => land.every((i) => d[i] < Infinity) && Math.max(...land.map((i) => d[i])) >= 4), rest = x.land.filter((i) => i !== x.at), most = Math.max(...rest.map((i) => x.d[i]));
            return { kind: 'trace', goal: 'Tap the fields in the order in which they get wet.', say: 'Water needs a minute from one field to the next, across shared sides. Walls hold.', pic: { type: 'grid', cells: cells(4, 5, (i) => (i === x.at ? { art: 'tapwater', fill: 'sky' } : x.land.includes(i) ? '' : WALL)) }, touch: rest, path: rings(x.d, rest), trail: 'sky', count: true, no: 'Another dry field is nearer to the tap.', nudge: 'First all fields that touch the tap, then all that touch those.', aha: `After ${most} minutes the last field is wet. Ring by ring, nobody is forgotten.` };
          },
          { kind: 'choose', from: 'Farah, drawing app', goal: 'How do you keep the bucket from crashing?', say: 'On a blank canvas of 4,000 by 4,000, the bucket crashes. Each tile calls the function again for its neighbours, millions of calls deep.', right: 'Keep the waiting tiles in a list of your own', wrong: [['Ask only two of the four neighbours of each tile', 'Then paint never runs back, and whole corners stay white.'], ['Fill 10,000 tiles for each tap', 'Then the sky needs 1,600 taps.'], ['Allow deeper calls for this function', 'It holds until somebody opens a larger canvas.']], nudge: 'Where are the unfinished tiles waiting right now?', aha: 'The same search, only the waiting line moves out of the call stack into a plain list.' },
          { kind: 'choose', goal: 'Which tap of the bucket never comes to an end?', pic: { type: 'code', lines: ['function fill(x, y, old, paint) {', '  if (outside(x, y)) return', '  if (pic[y][x] !== old) return', '  pic[y][x] = paint', '  // then the same for 4 neighbours', '}'] }, right: 'Blue on tiles that are already blue', wrong: [['Blue on one white tile in a red field', 'The red neighbours are not white. It is over at once.'], ['Blue on the very last row', 'Beyond the edge it returns. Line two takes care of that.'], ['Blue on a picture that is all white', 'Long, but each tile turns blue once. Then it is over.']], nudge: 'How does the code know that it has been here before?', aha: 'New colour equals old colour: the mark is invisible. One line at the top ends it early.' },
        ],
      },
      {
        term: 'Flood from the border', idea: 'To find what is shut in, do not start inside. Start outside, let the flood come in through every gap in the border, and mark what it reaches. Whatever has no mark at the end is enclosed.',
        formula: 'one flood in place of one per tile', use: 'Closed rooms in a floor plan, enclosed stones on a board, lakes and sea, holes in a scanned letter.',
        breaks: 'Open areas are reported as closed. Check where the flood began. An area may reach the border at a place where nobody let the water in.',
        steps: [
          (r) => {
            const x = until(r, () => { const land = less(25, r.sample(seq(25), 11)), d = flood(5, 5, land, rim(5, 5)), sheep = r.sample(land.filter((i) => !(rim(5, 5).includes(i))), 5); return { land, d, sheep, stuck: sheep.filter((i) => d[i] === Infinity) }; }, ({ sheep, stuck }) => sheep.length === 5 && stuck.length >= 2 && stuck.length <= 3);
            return { kind: 'mark', goal: 'Which sheep cannot get out to the meadow? Tap them.', say: 'All round the picture is open meadow. Sheep walk across shared sides, never through a hedge.', pic: { type: 'grid', cells: cells(5, 5, (i) => (x.sheep.includes(i) ? { art: 'sheep', fill: 'paper' } : x.land.includes(i) ? '' : { art: 'bush', fill: 'sage' })), max: 50 }, touch: x.sheep, want: x.stuck, fills: ['butter'], miss: all(x.sheep.filter((i) => !x.stuck.includes(i)), 'This one finds a gap. Follow it outwards.'), nudge: 'Take the way of a wolf: come in from outside.', aha: 'You could ask each sheep. Or walk in from outside: whoever you never meet is shut in.' };
          },
          (r) => {
            const x = until(r, () => { const land = less(25, r.sample(seq(25), 14)), d = flood(5, 5, land, rim(5, 5)); return { land, d, wet: land.filter((i) => d[i] < Infinity) }; }, ({ land, d, wet }) => wet.length < land.length && wet.filter((i) => d[i] > 0).length >= 2 && wet.length >= 6 && Math.max(...wet.map((i) => d[i])) >= 2), dry = x.land.filter((i) => !x.wet.includes(i));
            return { kind: 'trace', goal: 'First every open field on the edge, then further in. Tap them.', say: 'The river comes from all sides. Go on until the water can get no farther.', pic: { type: 'grid', cells: cells(5, 5, (i) => (x.land.includes(i) ? '' : WALL)), max: 50 }, touch: x.land, path: rings(x.d, x.wet), trail: 'sky', miss: all(dry, 'No water gets in here. The walls are closed.'), no: 'A field nearer to the edge is still dry.', nudge: 'Walk round the outer rows and columns first.', aha: 'Whatever is still white is shut in. A single flood from outside has found it.' };
          },
          { kind: 'choose', from: 'Nadia, floor plans', goal: 'How do you find the closed rooms faster?', say: 'We look for areas that nobody can leave. From each of 10,000 tiles we search for the edge of the plan. It takes minutes.', right: 'Search once, inwards from every edge tile', wrong: [['Stop each search as soon as it sees the edge', 'Better, and still thousands of searches. The shut-in ones never see it.'], ['Look only at tiles next to the edge', 'Those can leave. The trouble sits deeper inside.'], ['Report every tile with three walls', 'It has a fourth side. And a big closed hall may have no such tile.']], nudge: 'Everybody looks for the same edge. Who could look back?', aha: 'Turn the question round: not "who gets out", but "how far does the outside get in".' },
          (r) => {
            const R = 4, C = 5, x = until(r, () => { const land = less(20, r.sample(seq(20).slice(1), 9)), a = flood(R, C, land, 0), b = flood(R, C, land, rim(R, C)); return { land, home: land.filter((i) => a[i] < Infinity), miss: land.filter((i) => a[i] === Infinity && b[i] < Infinity), shut: land.filter((i) => b[i] === Infinity) }; }, ({ home, miss, shut }) => home.length >= 2 && miss.length >= 2 && miss.length <= 6 && shut.length >= 1);
            return { kind: 'mark', from: 'Bruno, map tool', goal: 'Which fields does the tool call shut in by mistake?', say: 'My flood starts at the top left corner and nowhere else. What stays dry, I report as shut in.', pic: { type: 'grid', cells: cells(R, C, (i) => (i === 0 ? { art: 'drop', fill: 'sky' } : x.land.includes(i) ? '' : WALL)) }, touch: x.land.filter((i) => i), want: x.miss, fills: ['rose'], miss: { ...all(x.home.filter((i) => i), 'The flood from the corner gets here.'), ...all(x.shut, 'Shut in indeed. The tool is right about this one.') }, nudge: 'Which dry fields have a way to the edge?', aha: 'Walls cut the edge into pieces. The flood has to begin at every open edge field.' };
          },
        ],
      },
      {
        term: 'Four-way and eight-way neighbours', idea: 'On a grid you must say who is a neighbour: the four tiles that share a side, or all eight including the corners. Both are right somewhere, and they give different regions, distances and counts.',
        formula: '4 sides, or 4 sides + 4 corners', use: 'Taxis and robots on rails use four, chess kings and mine games use eight.',
        breaks: 'Counts are off by a few, or something slips through a closed line. Two parts of the program use different neighbours.',
        steps: [
          (r) => {
            const x = until(r, () => { const land = less(16, r.sample(seq(16), 7)), at = r.pick(land), a = flood(4, 4, land, at), b = flood(4, 4, land, at, true); return { land, at, a, b, only: land.filter((i) => a[i] === Infinity && b[i] < Infinity) }; }, ({ land, a, only }) => only.length >= 2 && only.length <= 5 && land.filter((i) => a[i] < Infinity).length >= 3);
            return { kind: 'mark', goal: 'Tap every field that the cat reaches and the snail does not.', say: 'Both start where the cat sits. The snail needs a shared side. The cat also slips across corners, even between walls.', pic: { type: 'grid', cells: cells(4, 4, (i) => (i === x.at ? { art: 'cat', fill: 'butter' } : x.land.includes(i) ? '' : WALL)), max: 54 }, touch: x.land.filter((i) => i !== x.at), want: x.only, fills: ['lilac'], miss: all(x.land.filter((i) => !x.only.includes(i)), (i) => (x.a[i] < Infinity ? 'The snail gets there too. It takes the afternoon.' : 'Not even the cat gets there.')), nudge: 'Let the snail go everywhere it can. Then look for corners.', aha: 'One map, two rules, two answers. Settle who counts as a neighbour before you count anything.' };
          },
          (r) => {
            const lamps = r.sample(seq(12), 4), slots = less(12, lamps), n = (i, c) => beside(3, 4, i, c).filter((j) => lamps.includes(j)).length; if (!slots.some((i) => n(i, true) >= 3) || slots.filter((i) => n(i, true) !== n(i, false)).length < 4) return null;
            return { kind: 'fill', goal: 'How many lamps shine on each empty tile?', say: 'A lamp lights all the tiles it touches, at the sides and at the corners.', pic: { type: 'grid', cells: cells(3, 4, (i) => (lamps.includes(i) ? { art: 'bulb', fill: 'butter' } : '')) }, slots, want: all(slots, (i) => n(i, true)), tray: seq(5), reuse: true, no: 'Go round the tile once more, sides and corners.', nudge: 'Move clockwise round the tile and count lamps.', aha: 'A tile in the middle has eight neighbours, one at the edge five, one in a corner three.' };
          },
          { kind: 'choose', from: 'Otto, tile game', mono: true, goal: 'Which test skips everything but the four straight neighbours?', say: 'Two loops run dx and dy from −1 to 1, that makes nine tiles. If the test is true, we skip the tile.', right: 'abs(dx) + abs(dy) !== 1', wrong: [['dx === 0 && dy === 0', 'That skips the tile itself. All four corners stay in.'], ['dx === dy', 'Two corners survive: (1, −1) and (−1, 1).'], ['dx * dy === 0', 'The wrong way round: it skips the straight ones and keeps the corners.']], nudge: 'Try each test on (1, 0), on (1, −1) and on (0, 0).', aha: 'A straight neighbour is one step away in total. A corner is two, the tile itself is none.' },
          { kind: 'choose', from: 'Mateo, paint app', goal: 'How do you stop the leak?', say: 'I draw a thin slanted line right across. Then I pour paint on one side, and it comes out on the other.', pic: { type: 'grid', cells: cells(5, 5, (i) => (i % 5 === 4 - Math.floor(i / 5) ? { t: '●', fill: 'lilac' } : i === 0 ? { art: 'drop', fill: 'sky' } : '')), max: 40 }, right: 'Let paint cross shared sides only', wrong: [['Let paint cross corners as well', 'It does already. That is the leak.'], ['Stop after a fixed number of tiles', 'Then large areas stay half painted.'], ['Pour from the other side of the line', 'The same gap, seen from behind.']], nudge: 'How does paint get from one side of the line to the other?', aha: 'If lines may join at corners, paint must not. One of the two gets the corners, never both.' },
        ],
      },
      {
        term: 'Labelling regions', idea: 'Go over the grid once. At each tile without a label, start a flood and give the whole region the next number. Every tile is flooded once, so the work grows with the grid, not with the number of regions.',
        formula: 'regions = floods started', use: 'Counting cells under a microscope, objects in a photo, provinces on a game map.',
        breaks: 'One region has two numbers. Usually the numbers were given row by row, without a flood, and two arms of a region met only further down.',
        steps: [
          (r) => {
            const x = until(r, () => { const water = some(r, 25, 0.44); return { water, a: parts(5, 5, water).length, b: parts(5, 5, water, true).length }; }, ({ water, a, b }) => a >= 3 && a <= 6 && b < a && water.length <= 13);
            return { kind: 'pad', goal: 'How many ponds are in this garden?', say: 'Water tiles belong to one pond when they share a side.', pic: { type: 'grid', cells: cells(5, 5, (i) => (x.water.includes(i) ? SEA : '')), max: 48 }, unit: 'ponds', answer: x.a, traps: [[x.b, 'Two ponds that meet at a corner are still two.'], [x.water.length, 'Those are the water tiles. How many ponds do they make?']].filter(([n]) => n !== x.a), nudge: 'Put a finger into one pond and follow it to its end.', aha: `${x.a} ponds, because you had to put your finger in ${x.a} times.` };
          },
          (r) => {
            const x = until(r, () => { const land = some(r, 16, 0.55); return { land, g: parts(4, 4, land) }; }, ({ land, g }) => land.length >= 7 && land.length <= 9 && g.length >= 3 && g.length <= 4 && g.some((p) => p.length >= 3)), want = {}; x.g.forEach((p, k) => p.forEach((i) => { want[i] = k + 1; }));
            return { kind: 'fill', goal: 'Give every land tile the number of its island.', say: 'Read row by row from the top left. Each new island gets the next number. Only shared sides join.', pic: { type: 'grid', cells: cells(4, 4, (i) => (x.land.includes(i) ? '' : SEA)), max: 54 }, slots: x.g.flat(), want, tray: seq(x.g.length + 1).map((i) => i + 1), reuse: true, no: 'Not the number of this island. What does it touch, and what came before it?', nudge: 'Number one whole island before you read on.', aha: `${x.g.length} islands. You read the map once, and no tile was numbered twice.` };
          },
          { kind: 'choose', from: 'Wen, lake survey', goal: 'How do you answer that at once?', say: 'People tap two spots and ask: is that the same lake? Each question starts a new search through the water. The map never changes.', right: 'Number all lakes once, then compare numbers', wrong: [['Search from the first spot, stop at the second', 'That is what happens today, once for each question.'], ['Compare the colour of the two spots', 'All lakes are blue. That is rather their thing.'], ['Check whether the spots are close together', 'Two ponds can be neighbours, and one lake can be 60 km long.']], nudge: 'What stays true from one question to the next?', aha: 'One pass before the first question. After that, each answer is a look at two numbers.' },
          (r) => {
            const x = until(r, () => { const land = some(r, 16, 0.5), g = parts(4, 4, land), of = {}; g.forEach((p) => p.forEach((i) => { of[i] = p; })); const sea = less(16, land), tot = all(sea, (i) => 1 + [...new Set(beside(4, 4, i).filter((j) => of[j]).map((j) => of[j]))].reduce((s, p) => s + p.length, 0)), raw = all(sea, (i) => 1 + beside(4, 4, i).filter((j) => of[j]).reduce((s, j) => s + of[j].length, 0)), top = [...sea].sort((p, q) => tot[q] - tot[p]), bait = [...sea].sort((p, q) => raw[q] - raw[p])[0]; return { land, g, of, sea, tot, raw, top, bait }; }, (y) => y.g.length >= 3 && y.sea.length >= 6 && y.tot[y.top[0]] > y.tot[y.top[1]] && y.bait !== y.top[0] && y.raw[y.bait] > y.raw[y.top[0]]), best = x.top[0];
            return { kind: 'trace', goal: 'Fill in one water tile to get the largest island. Which one?', say: 'The number on a land tile is the size of its island. Only shared sides join.', pic: { type: 'grid', cells: cells(4, 4, (i) => (x.of[i] ? { t: String(x.of[i].length), fill: 'sage' } : { t: '', fill: 'sky' })), max: 54 }, touch: x.sea, path: [best], tempting: x.bait, miss: { [x.bait]: 'It touches one island on more than one side. That island counts once.' }, no: 'Another tile joins more land. Add up the islands it touches, each one once.', nudge: 'For each gap: which different islands does it touch?', aha: `That makes ${x.tot[best]} tiles. With the sizes written down, each gap is checked in a moment.` };
          },
        ],
      },
      {
        term: 'Islands and holes', idea: 'A flood over the land finds the pieces. A flood over the water, begun outside, finds the sea, and any water it misses is a hole. Borders, bridges and dams are questions about the tiles in between.',
        use: 'Reading letters and stamps, checking that a 3D print is closed, drawing outlines round an area on a map.',
        breaks: 'The outer sea is counted as a hole, or an inner shore is missing from the outline. Test with a ring: one piece, one hole, two shores.',
        steps: [
          { kind: 'pair', goal: 'I print letters. How many pieces of ink, how many holes?', pairs: [['B', 'one piece, two holes', 'That one has two closed bellies.'], ['A', 'one piece, one hole', 'That one has a little roof with a window.'], ['i', 'two pieces, no hole', 'That one has a dot floating above it.'], ['ö', 'three pieces, one hole', 'That one wears two dots.']], extra: [['two pieces, two holes', 'None of these four looks like that.']], nudge: 'Dots count as pieces. A hole has ink all round it.', aha: 'Pieces and holes stay the same when a letter is stretched, turned or printed larger.' },
          (r) => {
            const land = grow(r, 4, 4, r.int(0, 15), r.int(6, 9)), has = (i) => land.includes(i), shared = land.reduce((s, i) => s + beside(4, 4, i).filter(has).length, 0) / 2, n = land.length, holes = less(16, land).filter((i) => beside(4, 4, i).length === 4 && beside(4, 4, i).every(has)).length, ans = 4 * n - 2 * shared;
            return { kind: 'pad', goal: 'How many pieces of fence go along the water?', say: 'One piece for each side where a field meets water. Beyond the picture there is water too.', pic: { type: 'grid', cells: cells(4, 4, (i) => (has(i) ? { t: '', fill: 'sage' } : SEA)), max: 54 }, unit: 'pieces', answer: ans, traps: [[4 * n, 'Where two fields touch there is no fence.'], [4 * n - shared, 'A shared side is missing from both fields, so it goes twice.'], ...(holes ? [[ans - 4 * holes, 'There is water in the middle too. It needs a fence as well.']] : [])], nudge: 'Field by field: how many of its four sides face water?', aha: `${4 * n} sides, less two for each of the ${shared} places where fields touch: ${ans}.` };
          },
          (r) => {
            const x = until(r, () => { const a = grow(r, 5, 5, r.int(0, 4) * 5, r.int(3, 5)), b = grow(r, 5, 5, r.int(0, 4) * 5 + 4, r.int(3, 5), a); if (!b) return null; const gap = (f) => Math.min(...a.flatMap((i) => b.map((j) => f(Math.abs((i % 5) - (j % 5)), Math.abs(Math.floor(i / 5) - Math.floor(j / 5)))))); return { a, b, d: gap((p, q) => p + q) - 1, k: gap((p, q) => Math.max(p, q)) - 1 }; }, (y) => y.d >= 2);
            return { kind: 'pad', from: 'Tove, ferry office', goal: 'How many water tiles must be filled in at least?', say: 'We want a dry way between the two islands. Tiles only join along their sides.', pic: { type: 'grid', cells: cells(5, 5, (i) => (x.a.includes(i) ? { t: '1', fill: 'sage' } : x.b.includes(i) ? { t: '2', fill: 'butter' } : SEA)), max: 48 }, unit: 'tiles', answer: x.d, traps: [[x.d + 1, 'The last step lands on dry ground. That tile is there already.'], [x.k, 'You cut a corner. Tiles that meet at a corner do not join.']].filter(([n]) => n !== x.d && n > 0), nudge: 'Let the first island grow by one ring, then by another.', aha: `${x.d} tiles. Flood one island first, then let all its shore spread at once until it lands.` };
          },
          (r) => {
            const top = seq(5), low = top.map((i) => i + 20), runs = (land) => { const d = flood(5, 5, land, top); return low.some((i) => d[i] < Infinity); };
            const x = until(r, () => { const land = less(25, r.sample(seq(25), r.int(9, 11))); return { land, cut: runs(land) ? land.filter((i) => !runs(land.filter((j) => j !== i))) : [] }; }, (y) => y.cut.length === 1 && y.cut[0] > 4 && y.cut[0] < 20);
            return { kind: 'trace', goal: 'One more rock must stop the river from top to bottom. Where?', say: 'Water comes in along the whole top edge. It crosses shared sides, corners are too narrow for it.', pic: { type: 'grid', cells: cells(5, 5, (i) => (x.land.includes(i) ? '' : { art: 'mountain', fill: 'peach' })), max: 50 }, touch: x.land, path: x.cut, trail: 'rose', no: 'The water finds a way round that rock.', nudge: 'Where do all the ways down squeeze through one tile?', aha: 'A chain of rocks from side to side is enough, even if they only touch at the corners.' };
          },
        ],
      },
    ],
  });
})();
})();
