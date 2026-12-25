// Tree House
(() => {
// Strolls: five ways to walk through the same tree. What must be done first decides the way.
(() => {
  const seq = (n) => [...Array(n).keys()], up = (a, b) => a - b, ABC = [...'ABCDEFGHKLMNPRST'], fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  // A tree of n places, at most two below each: left[i], right[i], parent[i], depth[i]. Place 0 is the top.
  const grow = (r, n, deep) => {
    const T = { n, left: [null], right: [null], parent: [null], depth: [0] };
    for (let i = 1; i < n; i++) { const free = seq(i).flatMap((p) => (T.depth[p] < deep ? [T.left[p] === null ? [p, 'left'] : null, T.right[p] === null ? [p, 'right'] : null].filter(Boolean) : [])); if (!free.length) return null; const [p, s] = r.pick(free); T[s][p] = i; T.left[i] = null; T.right[i] = null; T.parent[i] = p; T.depth[i] = T.depth[p] + 1; }
    return T;
  };
  const below = (T, i) => [T.left[i], T.right[i]].filter((c) => c !== null), kids = (T) => seq(T.n).map((i) => (below(T, i).length ? [T.left[i], T.right[i]] : []));
  const pre = (T, i = 0) => (i === null ? [] : [i, ...pre(T, T.left[i]), ...pre(T, T.right[i])]), mid = (T, i = 0) => (i === null ? [] : [...mid(T, T.left[i]), i, ...mid(T, T.right[i])]), post = (T, i = 0) => (i === null ? [] : [...post(T, T.left[i]), ...post(T, T.right[i]), i]);
  const floors = (T) => { const out = []; let now = [0]; while (now.length) { out.push(now); now = now.flatMap((i) => below(T, i)); } return out; };
  const list = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}` : String(l[0]));
  ODD.set({
    id: 'strolls',
    ideas: [
      {
        term: 'Inorder Traversal', idea: 'Visit everything on the left, then the place itself, then everything on the right, and do the same inside each side. In a search tree, where smaller is left and larger is right, the values come out sorted.',
        formula: 'left, self, right', use: 'Reading a database index in order, the next or the previous entry, the tenth smallest value.',
        breaks: 'The values do not come out rising. Then either the walk visits the place itself at the wrong moment, or the tree is no search tree.',
        steps: [
          (r) => {
            const T = grow(r, 7, 3); if (!T || floors(T).length < 3 || T.left[0] === null || T.right[0] === null) return null; const L = r.sample(ABC, 7), order = mid(T), links = seq(6).map((i) => ({ a: T.parent[i + 1], b: i + 1 }));
            return { kind: 'trace', goal: 'Every apple falls straight down. Tap them as they lie, from left to right.', say: 'An apple tree, seen from the front. The wind is taking the day off.', pic: { type: 'net', spots: seq(7).map((i) => ({ x: order.indexOf(i), y: T.depth[i], t: L[i], fill: 'rose' })), links }, touch: 'nodes', path: order, count: true, trail: 'sage', tempting: order[0] === 0 ? order[1] : 0, no: 'Another one hangs further to the left.',
              nudge: 'Which of those that are left hangs furthest to the left?', aha: 'At every fork: first all on its left, then the fork itself, then all on its right.' };
          },
          (r) => {
            const T = grow(r, 6, 3); if (!T || floors(T).length !== 3) return null; const v = r.sample(seq(80).map((i) => i + 11), 6).sort(up), order = mid(T), nodes = seq(6).map((i) => v[order.indexOf(i)]);
            return { kind: 'fill', goal: 'Write the numbers down in that order.', say: 'At every place: first everything on its left, then itself, then everything on its right.', pic: { type: 'group', way: 'down', share: [5, 2], pics: [{ type: 'tree', nodes: nodes.map((t) => ({ t, fill: 'sky' })), kids: kids(T) }, { type: 'row', touch: true, items: Array(6).fill(''), max: 46 }] }, slots: seq(6), want: Object.fromEntries(v.map((x, i) => [i, x])), tray: r.shuffle(v),
              no: 'Is everything on its left written down already?', nudge: 'Go left until there is no more left.', aha: 'They come out sorted. In this tree the smaller numbers hang left and the larger ones right.' };
          },
          { kind: 'choose', from: 'Iwan, price index', goal: 'How do you get them with the least reading?', say: 'Four million prices in a search tree. A visitor is looking at 49.90 and wants the next twenty prices, cheapest first.', right: 'Go to 49.90 and walk on, left, self, right',
            wrong: [['Take the twenty that hang below 49.90', 'Some do. But the next price may well hang higher up.'], ['Read out the whole tree and cut out twenty', 'The right twenty, after reading four million.'], ['Copy the prices, sort them, then search', 'The tree is in order already. Why pay for that twice?']], nudge: 'In which order does the walk from before meet the prices?', aha: 'The walk meets the prices in order. So you can get on anywhere and get off after twenty.' },
          (r) => {
            const s = r.sample(seq(80).map((i) => i + 11), 8).sort(up), low = r.chance(0.5), v = Array(7);
            [3, 1, 4, 0, 5, 2, 6].forEach((id, i) => { v[id] = s[i + (low ? 0 : 1)]; }); const bad = low ? 4 : 5;
            if (low) { v[4] = r.int(v[0] + 1, 95); } else { v[5] = r.int(5, v[0] - 1); } if (new Set(v).size < 7) return null;
            const onLeft = (i) => [1, 3, 4].includes(i);
            return { kind: 'trace', from: 'Ama, search team', goal: 'Which number hangs on the wrong side of the top?', say: 'Each number fits its own parent: smaller left, larger right. Still, the search never finds one of them.', pic: { type: 'tree', nodes: v.map((t) => ({ t, fill: 'sky' })), kids: [[1, 2], [3, 4], [5, 6], [], [], [], []] }, touch: 'nodes', path: [bad], tempting: 0,
              miss: { 0: 'The top is what you compare with.', ...Object.fromEntries([1, 2, 3, 4, 5, 6].filter((i) => i !== bad).map((i) => [i, `${v[i]} is ${v[i] < v[0] ? 'smaller' : 'larger'} than ${v[0]} and hangs on the ${onLeft(i) ? 'left' : 'right'}. Fine.`])) }, nudge: 'Hold everything on the left against the top, then everything on the right.',
              aha: `${v[bad]} is ${low ? 'larger' : 'smaller'} than ${v[0]}, yet hangs on its ${low ? 'left' : 'right'}. Read left, self, right, and the row drops.` };
          },
        ],
      },
      {
        term: 'Preorder Traversal', idea: 'Visit the place itself, then everything on its left, then everything on its right, and do the same inside each side. Parents always come before what hangs below them, and each branch stays together.',
        formula: 'self, left, right', use: 'Contents pages, indented comment threads, saving a page tree so that it can be built again from the top.',
        breaks: 'Something turns up before its parent, or left and right are swapped. If you keep your own pile, look at the order in which things go on it.',
        steps: [
          (r) => {
            const T = grow(r, 6, 2); if (!T || floors(T).length !== 3 || below(T, 0).length < 2) return null; const W = ['The Sea', ...r.sample(['Fish', 'Boats', 'Wind', 'Salt', 'Gulls', 'Mud', 'Rope', 'Tar'], 5)], order = pre(T);
            return { kind: 'fill', goal: 'A book about the sea. Write its contents page, from front to back.', say: 'Under each heading hang its parts, left before right. A heading is printed before its parts.', pic: { type: 'group', way: 'across', share: [3, 2], pics: [{ type: 'tree', square: true, nodes: W.map((t, i) => ({ t: i ? t : 'Sea', fill: i ? 'sky' : 'butter' })), kids: kids(T) }, { type: 'grid', touch: true, cells: seq(5).map(() => ['']), wide: 100, max: 46 }] }, slots: seq(5), want: Object.fromEntries(order.slice(1).map((x, i) => [i, W[x]])), tray: r.shuffle(W.slice(1)),
              no: 'All parts of a heading come before the next heading beside it.', nudge: 'After a heading comes its own first part, not its neighbour.', aha: 'A heading, then all its parts, then the next heading. A contents page is a walk.' };
          },
          (r) => {
            const T = grow(r, 8, 3); if (!T || floors(T).length !== 4 || below(T, 0).length < 2) return null; const L = r.sample(ABC, 8), path = pre(T);
            return { kind: 'trace', goal: 'At every place: itself first, then all on its left, then its right.', say: 'You walk along the lines and knock on every door as soon as you reach it.', pic: { type: 'tree', nodes: L.map((t) => ({ t, fill: 'sky' })), kids: kids(T) }, touch: 'nodes', path, count: true, trail: 'butter', tempting: path[1],
              whys: path.map((x, i) => { if (!i) return 'The top itself comes first.'; const p = T.parent[x], side = T.left[p] === x ? 'left' : 'right'; return p === path[i - 1] ? `You are at ${L[p]}. Its ${side} side comes next, one step down.` : `That side is finished. Go back up to ${L[p]}, whose right side is still open.`; }), nudge: 'When a side is finished, go back up to the nearest open fork.', aha: 'Draw a line round the tree, starting down its left side. It meets the places in this order.' };
          },
          { kind: 'choose', from: 'Bogdan, file sync', goal: 'In which order should they go?', say: 'I create 8,000 folders on a server, one by one. Half of them fail with "parent folder does not exist".', right: 'Each folder before everything inside it',
            wrong: [['The deepest folders first', 'Those are the ones that need the most others to be there.'], ['The folders with the shortest names first', 'A folder called "a" may lie five levels deep.'], ['In the order of their last change', 'A parent can be changed long after what is in it.']], nudge: 'What must be there before a folder can be made?', aha: 'Itself first, then what is inside. Floor by floor would do too: parents still come first.' },
          { kind: 'trace', from: 'Kerstin, review', goal: 'It reads the right side first. Which line has to come last?', say: 'Wanted: itself, left side, right side. A pile does the remembering.', pic: { type: 'tokens', lines: ['const pile = [root]', 'while (pile.length) {', '  const n = ⟦pop:pile.pop()⟧', '  if (!n) continue', '  ⟦out:out.push(n.v)⟧', '  ⟦left:pile.push(n.left)⟧', '  ⟦right:pile.push(n.right)⟧', '}'] }, path: ['left'], tempting: 'right',
            miss: { pop: 'It takes what lies on top. That is fine, if the right thing lies there.', out: 'Itself before its two sides. Fine.', right: 'It comes last already, and that is why the right side lies on top.' }, nudge: 'Which of the two lies on top of the pile afterwards?', aha: 'What goes on the pile last comes off first. So push right, then left.' },
        ],
      },
      {
        term: 'Postorder Traversal', idea: 'Visit everything on the left, then everything on the right, and the place itself last. When its turn comes, all the answers from below are there. That is the order for whatever is put together from its parts.',
        formula: 'left, right, self', use: 'Heights and totals in a tree, freeing memory, building packages after the ones they need.',
        breaks: 'A total is too small, or something is removed while others still need it. Look whether a place is handled before both its sides are done.',
        steps: [
          (r) => {
            const T = grow(r, 8, 3); if (!T || floors(T).length < 3) return null; const shut = new Set(), ready = () => seq(8).filter((i) => !shut.has(i) && below(T, i).every((c) => shut.has(c)));
            const k = r.int(2, 4); for (let i = 0; i < k; i++) shut.add(r.pick(ready())); const want = ready(); if (want.length < 2 || want.length > 3 || !want.some((i) => below(T, i).length) || want.includes(0)) return null;
            const L = r.sample(ABC, 8);
            return { kind: 'mark', goal: 'Moving house: which boxes can be shut right now?', say: 'Boxes inside boxes. A box can be shut when everything in it is shut. Those with a lock are done.', pic: { type: 'tree', square: true, nodes: seq(8).map((i) => (shut.has(i) ? { art: 'lock', fill: 'sage' } : { t: L[i], fill: 'paper' })), kids: kids(T) }, touch: seq(8).filter((i) => !shut.has(i)), want, fills: ['butter'], tempting: [want[0]],
              miss: Object.fromEntries(seq(8).filter((i) => !shut.has(i)).map((i) => [i, !want.includes(i) ? `${L[below(T, i).find((c) => !shut.has(c))]} is in there and still open.` : below(T, i).length ? 'All that is in it is shut already.' : 'Nothing is in it, so nothing holds it up.'])), nudge: 'Look at what hangs right below each box.', aha: 'The inside first, then the box around it. The outermost one is always the last.' };
          },
          (r) => {
            const L = [null], R = [null], D = [0]; for (let k = 0; k < 4; k++) { const leaf = r.pick(seq(L.length).filter((i) => L[i] === null && D[i] < 3)); if (leaf === undefined) return null; L[leaf] = L.length; D.push(D[leaf] + 1); L.push(null); R.push(null); R[leaf] = L.length; D.push(D[leaf] + 1); L.push(null); R.push(null); }
            const T = { n: 9, left: L, right: R, depth: D }, own = seq(9).map(() => r.int(1, 9)), size = (i) => (L[i] === null ? own[i] : size(L[i]) + size(R[i])), order = post(T).filter((i) => L[i] !== null), sums = order.map(size); if (new Set(sums).size < 4) return null;
            const near = [...new Set([sums[3] - 1, sums[0] + 1, sums[2] + 2, sums[3] + 3])].filter((x) => !sums.includes(x) && x > 0).slice(0, 3);
            return { kind: 'fill', goal: 'Write the total into each folder, from the inside out.', say: 'The numbers are files, in GB. A folder is as large as everything in it.', pic: { type: 'tree', square: true, nodes: seq(9).map((i) => (L[i] === null ? { t: own[i], fill: 'sky' } : '')), kids: seq(9).map((i) => (L[i] === null ? [] : [L[i], R[i]])) }, slots: order, want: Object.fromEntries(order.map((x, i) => [x, sums[i]])), tray: [...sums, ...near].sort(up), no: 'Add the two things right below it.',
              miss: Object.fromEntries(order.map((x) => [x, `Right below it: ${size(L[x])} and ${size(R[x])}.`])), nudge: 'Begin with a folder that holds only files.', aha: `${sums[3]} GB in all. The top one could only be known after everything below it.` };
          },
          { kind: 'choose', from: 'Thandi, admin tools', goal: 'In which order can the whole branch be deleted?', say: 'Deleting a department fails: "others still report to it". The branch has 800 departments, nested six deep.', right: 'Each department after all the ones below it',
            wrong: [['The top one first, then the rest is loose', 'The top one is refused for exactly that reason.'], ['The departments with the fewest people first', 'Few people, perhaps. Others can still report to it.'], ['The newest departments first', 'An old one may have been moved below a new one. Then it fails.']], nudge: 'Which of them could be deleted right away?', aha: 'The ones below first, their parent after the last of them. The top one goes at the very end.' },
          (r) => {
            const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9), kind = r.int(0, 2), last = [b + c, a + b, b - c][kind], out = [a * (b + c), (a + b) * c, a - (b - c)][kind], flat = [a * b + c, a + b * c, a - b - c][kind]; if (out === flat || out === last || out < 1 || flat < 0 || last < 1) return null;
            const shape = [{ nodes: ['×', a, '+', b, c], kids: [[1, 2], [], [3, 4], [], []] }, { nodes: ['×', '+', c, a, b], kids: [[1, 2], [3, 4], [], [], []] }, { nodes: ['−', a, '−', b, c], kids: [[1, 2], [], [3, 4], [], []] }][kind];
            return { kind: 'pad', goal: 'What comes out at the top?', say: 'This is how a spreadsheet keeps a formula. Each sign works on the two things right below it.', pic: { type: 'tree', nodes: shape.nodes.map((t) => ({ t, fill: typeof t === 'number' ? 'sky' : 'butter' })), kids: shape.kids }, answer: out, traps: [[flat, `That is ${[`${a} × ${b} + ${c}`, `${a} + ${b} × ${c}`, `${a} − ${b} − ${c}`][kind]}. But the lower sign has to finish first.`], [last, 'That is the lower sign. The top one is still waiting.']],
              nudge: 'Which sign can start right away?', aha: `${[`${b} + ${c}`, `${a} + ${b}`, `${b} − ${c}`][kind]} is ${last}, then ${[`${a} × ${last}`, `${last} × ${c}`, `${a} − ${last}`][kind]} is ${out}. A sign waits for both its sides.` };
          },
        ],
      },
      {
        term: 'Level Order Traversal', idea: 'Go through the tree floor by floor. Keep a waiting line: take the front one, visit it, and put what hangs below it at the end. Everything near the top comes before everything deeper, so the first hit is also the nearest.',
        formula: 'out at the front, in at the end', use: 'The nearest match in a menu, org charts by rank, a change that spreads through components step by step.',
        breaks: 'It dives down one branch instead of going across. Then things are taken from the same end where they were put in.',
        steps: [
          (r) => {
            const T = grow(r, 10, 3), d = r.int(2, 3); if (!T) return null; const want = floors(T)[d] || []; if (want.length < 2 || want.length > 4 || floors(T).length < 4) return null; const L = r.sample(ABC, 10);
            return { kind: 'mark', goal: `Who hears the news in round ${d}?`, say: 'The one at the top knows it. In every round, all who heard it last tell those right below them.', pic: { type: 'tree', nodes: L.map((t) => ({ t, fill: 'sky' })), kids: kids(T) }, touch: 'nodes', want, fills: ['butter'], tempting: [floors(T)[1][0]], miss: Object.fromEntries(seq(10).map((i) => [i, T.depth[i] === 0 ? 'The one at the top knew it before round 1.' : T.depth[i] < d ? `This one heard it in round ${T.depth[i]}.` : T.depth[i] > d ? `This one has to wait until round ${T.depth[i]}.` : `The news takes ${d} steps to get here.`])),
              nudge: 'Count the lines from the top down to each one.', aha: `Round ${d} reaches everybody ${d} steps down, on whichever branch. News travels one floor at a time.` };
          },
          (r) => {
            const T = grow(r, 9, 3), k = r.int(2, 3); if (!T || floors(T)[1].length < 2) return null; const L = r.sample(ABC, 9), line = [0], called = []; for (let i = 0; i < k; i++) { const x = line.shift(); called.push(x); line.push(...below(T, x)); } if (line.length < 3 || line.length > 5) return null;
            return { kind: 'fill', goal: `${list(called.map((i) => L[i]))} have been called. Who waits in line now?`, say: 'Whoever is called leaves the front and sends those right below to the end, left one first. The front is on the left here.', pic: { type: 'group', way: 'down', share: [3, 2], pics: [{ type: 'tree', nodes: L.map((t, i) => ({ t, fill: called.includes(i) ? 'butter' : 'sky' })), kids: kids(T) }, { type: 'row', touch: true, items: Array(line.length).fill(''), max: 50 }] }, slots: seq(line.length), want: Object.fromEntries(line.map((x, i) => [i, L[x]])), tray: [...L].sort(),
              no: 'First those who were waiting already, then the ones sent last.', nudge: 'Begin with the top alone in the line. Then call one by one.', aha: `${L[line[0]]} is next. A whole floor is called before anybody from the floor below it.` };
          },
          { kind: 'choose', from: 'Lupe, web crawler', goal: 'Where in the waiting line should new links go?', say: 'The site has 200,000 pages. I have time for 5,000 and want those closest to the home page. It got lost in a calendar, 900 clicks deep.', right: 'To the end, behind all the others',
            wrong: [['To the front, before all the others', 'That is what led it down the calendar, month after month.'], ['To a random place among the others', 'Then a deep page may be drawn long before a near one.'], ['Into the bin, once they are ten clicks deep', 'Within ten clicks there may be 100,000 pages. Which 5,000 come first?']], nudge: 'Which pages would the news reach first?', aha: 'First come, first served: all pages one click away, then two clicks. The calendar waits its turn.' },
          { kind: 'pair', goal: 'Four jobs, four walks. Which walk does each job need?', say: 'The same large tree every time. What has to be done before what?', pairs: [['Make every folder', 'the place itself, then what is below', 'Parents have to exist first.'], ['Delete every folder', 'what is below, then the place itself', 'A folder must be empty before it can go.'], ['Print floor by floor', 'one whole depth, then the next', 'Folders could be made that way too. But only one job asks for floors.'], ['List numbers sorted', 'left side, itself, right side', 'In a search tree the smaller ones hang left.']],
            nudge: 'Ask for each job: what must be finished first?', aha: 'Ask what comes first: the parent, the ones below, the left side or the whole floor.' },
        ],
      },
      {
        term: 'Right Side View', idea: 'Go floor by floor and keep the last one of each floor. Or walk down with the right side first and keep the first one you meet at each new depth. Going down only on the right is not enough: the left side may be deeper.',
        formula: 'one for each floor: the last in its row', use: 'Outlines, timelines and previews that show one entry for each level: the newest, the largest, the last.',
        breaks: 'The list is shorter than the tree is deep. Then the walk followed a single branch, and that branch ended early.',
        steps: [
          (r) => {
            const n = [4, 4, 4, 4].map(() => r.sample(seq(5), r.int(2, 4)).sort(up)), ends = n.map((x) => x[x.length - 1]); if (new Set(ends).size < 3) return null; const want = ends.map((x, y) => y * 5 + x);
            return { kind: 'mark', goal: 'You look along the shelves from the right. Which cats do you see?', say: 'Four shelves full of cats. On each shelf, the first cat you see hides the ones behind it.', pic: { type: 'grid', cells: n.map((row) => seq(5).map((x) => (row.includes(x) ? { art: 'cat', fill: 'peach' } : null))), max: 50 }, want, fills: ['butter'], tempting: want.slice(0, 1),
              miss: Object.fromEntries(n.flatMap((row, y) => row.map((x) => [y * 5 + x, x === ends[y] ? 'Nobody sits to its right, so you see it.' : 'Another cat sits to its right and hides it.']))), nudge: 'Take one shelf at a time, beginning at its right end.', aha: 'One cat for each shelf: the last one in its row. The other shelves have no say in that.' };
          },
          (r) => {
            const T = grow(r, 8, 3); if (!T || floors(T).length !== 4 || below(T, 0).length < 2) return null; const path = floors(T).map((f) => f[f.length - 1]), inside = (i) => (i === null ? false : i === T.left[0] || inside(T.parent[i])), x = path.find((i) => inside(i)); if (x === undefined) return null; const L = r.sample(ABC, 8);
            return { kind: 'trace', goal: 'You stand right of the tree. Tap what you see, from the top.', say: 'On every floor you see one place, the one furthest to the right.', pic: { type: 'tree', nodes: L.map((t) => ({ t, fill: 'sky' })), kids: kids(T) }, touch: 'nodes', path, count: true, trail: 'sage', tempting: path[1], whys: ['Begin with the top floor.', ...[2, 3, 4].map((f) => `Floor ${f} is next. Which one there is furthest to the right?`)],
              nudge: 'What do you see where the right side has already ended?', aha: `${L[x]} shows, although it hangs on the left side. Nothing on its floor is further right.` };
          },
          { kind: 'choose', from: 'Elif, forum app', goal: 'Which way of reading gives that?', say: 'A thread with 40,000 replies to replies. Down the side I want one reply for each depth: the newest one there.', right: 'Depth by depth, keeping the newest of each',
            wrong: [['From the newest reply down through its answers', 'It stops where that branch stops. Deeper talk elsewhere never shows.'], ['Along the longest branch, from top to bottom', 'Its replies may be the oldest ones at their depth.'], ['All replies by time, and then the last few', 'The last ten may all sit at the same depth.']], nudge: 'Think of the shelves. What did each one show you?', aha: 'Look at a whole floor, then keep one. A single branch never reaches every floor for sure.' },
          (r) => {
            const d = r.int(3, 8), all = 2 ** d - 1, traps = [[2 ** d, 'One too many. Add up 1 + 2 + 4: that is 7, not 8.'], [2 ** (d - 1), 'That is the lowest floor alone.'], [d, 'Those are the ones you see.'], [2 * d, 'A floor can hold twice as many as the one above, not two more.']];
            return { kind: 'pad', goal: 'How many places can the tree have at most?', say: `From the right you see ${d} places, one on each floor. No place has more than two right below it.`, answer: all, unit: 'places', traps: traps.filter(([n], i) => n !== all && !traps.slice(0, i).some(([m]) => m === n)), nudge: 'One at the top, two below it, then four.', aha: `${d} floors: 1, 2, 4 and so on make ${fmt(all)}. You see ${d}, and up to ${fmt(all - d)} are hidden.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Mirrors: five questions about the shape of a tree, all answered by asking the two sides first.
(() => {
  const G = ODD.g, seq = (n) => [...Array(n).keys()], real = (k) => k.filter((c) => c !== null), tidy = (kids) => kids.map((k) => (real(k).length ? k : []));
  const deep = (kids, i) => (i === null ? 0 : 1 + Math.max(0, ...real(kids[i]).map((c) => deep(kids, c))));
  const pre = (kids, i = 0) => [i, ...real(kids[i]).flatMap((c) => pre(kids, c))], post = (kids, i = 0) => [...real(kids[i]).flatMap((c) => post(kids, c)), i];
  const wide = (kids) => kids.reduce((s, k) => s + (k.length ? k.length - real(k).length : 1), 0), sides = (kids, i) => { const [a = null, b = null] = kids[i]; return [deep(kids, a), deep(kids, b)]; };
  const lean = (kids, i) => { const [a, b] = sides(kids, i); return Math.abs(a - b); };
  // A random two-sided tree of n boxes that fits the board. Box 0 is on top.
  const shape = (r, n, floors = 4, most = 7) => { for (let k = 0; k < 80; k++) { const kids = tidy(G.searchTree(r.shuffle(seq(n))).kids); if (deep(kids, 0) <= floors && wide(kids) <= most) return kids; } return null; };
  const depths = (kids) => { const d = []; const go = (i, k) => { d[i] = k; real(kids[i]).forEach((c) => go(c, k + 1)); }; go(0, 0); return d; };
  const TOYS = ['star', 'fish', 'bird', 'drop', 'bell', 'key', 'cup', 'flower', 'cat', 'boat', 'apple', 'hat'], L = 'ABCDEFGHKLMNPRSTU'.split('');
  ODD.set({
    id: 'mirrors',
    ideas: [
      {
        term: 'Invert Binary Tree', idea: 'Mirror a tree by swapping the two sides at every fork, from the top to the bottom. Each swap is small and knows nothing of the others. An empty place is the end: there is nothing to swap.',
        formula: 'swap both sides, then the same below: n visits', use: 'Flipped game boards, seating plans seen from the stage, mirrored menus: anything nested where swapping the outermost pair is not enough.',
        breaks: 'The top is turned and the lower floors look as before. Check that the swap calls itself for both sides.',
        steps: [
          (r) => {
            const a = r.sample(TOYS, 4), row = (x) => ({ pic: { type: 'row', items: x.map((art) => ({ art })), max: 40 } });
            return { kind: 'choose', from: 'Toy shop', goal: 'What does the bottom row look like from the street, left to right?', say: 'The mobile hangs in our window and you stand inside. A child outside sees it from behind.', pic: { type: 'tree', nodes: ['', '', '', ...a.map((art) => ({ art }))], kids: [[1, 2], [3, 4], [5, 6], [], [], [], []] },
              right: row([a[3], a[2], a[1], a[0]]), wrong: [[row([a[2], a[3], a[0], a[1]]), 'The two halves changed places. Inside each half, nothing moved.'], [row([a[1], a[0], a[3], a[2]]), 'Each pair turned around. The two halves have to change places too.'], [row(a), 'That is the view from your side of the glass.']],
              nudge: 'Which toy is nearest to the left hand of the child?', aha: 'From behind, the halves change places, and so does every pair inside them.' };
          },
          (r) => {
            const nodes = r.sample(L, 7), kids = [r.shuffle([1, 2]), r.shuffle([3, 4]), [], r.shuffle([5, 6]), [], [], []], forks = [0, 1, 3];
            const look = (k) => ({ pic: { type: 'tree', nodes, kids: kids.map((x, i) => (forks.slice(0, k).includes(i) ? x.slice().reverse() : x)) } });
            return { kind: 'trace', goal: 'Turn the whole tree around. Tap the forks from the top down.', say: 'A tap on a fork makes its two sides change places, with everything that hangs on them.', pic: { type: 'tree', nodes, kids }, path: forks, looks: [0, 1, 2, 3].map(look), miss: { 0: 'That one is turned already.', 1: 'One floor after the other, from the top down.', 3: 'A fork above it comes first.' }, no: 'Nothing hangs there that could change places.', nudge: 'A fork is a box with two things below it.', aha: 'Three forks, three swaps. The bottom is mirrored too, not only the top.' };
          },
          { kind: 'fill', from: 'Samir, web shop', goal: 'Write the toolbar from left to right, fully mirrored.', say: 'Our Arabic version runs from right to left. I swapped the three coloured boxes, and people still complain.', pic: { type: 'grid', side: ['old', 'new'], wide: 60, max: 54, cells: [[{ t: 'Back', fill: 'peach' }, { t: 'Logo', fill: 'sky' }, { t: 'Title', fill: 'sky' }, { t: 'Find', fill: 'sage' }, { t: 'Bell', fill: 'sage' }], ['', '', '', '', '']] }, slots: [5, 6, 7, 8, 9], want: { 5: 'Bell', 6: 'Find', 7: 'Title', 8: 'Logo', 9: 'Back' }, tray: ['Back', 'Bell', 'Find', 'Logo', 'Title'],
            miss: { 5: 'The green box comes first. Is its inside mirrored too?', 6: 'Still the green box, turned around inside.', 7: 'The blue box is in the middle. Is its inside mirrored too?', 8: 'Still the blue box, turned around inside.', 9: 'What stood on the far left goes to the far right.' }, no: 'Read the old row from its right end.', nudge: 'What stands on the far right today?', aha: 'Swapping the outer boxes is only the first fork. The boxes inside have to turn too.' },
          { kind: 'trace', from: 'Greta, review', goal: 'Both sides come out the same. Tap the word that reads too late.', say: 'Two sides change places here. At least, that was the plan.', pic: { type: 'tokens', lines: ['function flip(n) {', '  if (!n) return ⟦nil:null⟧', '  n.left = flip(⟦one:n.right⟧)', '  n.right = flip(⟦two:n.left⟧)', '  return ⟦back:n⟧', '}'] }, path: ['two'], tempting: 'one',
            miss: { nil: 'An empty place stays empty. Fine.', one: 'It reads the right side while that is still there. Fine.', back: 'The caller wants the tree back. Fine.' }, nudge: 'What does n.left hold by the time line four runs?', aha: 'By then n.left is already the new one. Put the old left into a variable first.' },
        ],
      },
      {
        term: 'Maximum Depth of Binary Tree', idea: 'How many floors has a tree? Each box asks its sides, takes the larger answer and adds one for itself. An empty place answers 0. So the number grows from the bottom to the top.',
        formula: 'depth = 1 + max(left, right)', use: 'Folders in folders, nested menus, chains of approval: whenever the longest chain decides how much room or time you need.',
        breaks: 'An empty tree gives 1 instead of 0, or a crash. Let the empty place answer 0 and build on that.',
        steps: [
          (r) => {
            const n = r.int(7, 9), kids = shape(r, n); if (!kids) return null; const d = depths(kids), want = Math.max(...d); if (want < 2 || want > 3) return null;
            const frame = (m) => ({ type: 'tree', nodes: seq(n).map((i) => ({ ...(d[i] <= m ? { art: 'phone', fill: 'butter' } : { t: '' }), ...(i ? {} : { under: `minute ${m}` }) })), kids });
            return { kind: 'dial', goal: 'Stop at the first minute when everybody knows.', say: 'The top hears the news at minute 0. Each minute, whoever knows tells the ones right below, all in one call.', frames: seq(8).map(frame), want, start: 0, low: 'Somebody further down has not heard it yet.', high: 'By now it is old news. When did the last one hear it?', ends: ['start', 'later'], nudge: 'Who is the last to pick up a phone?', aha: `${n} people, ${want} minutes. The longest way down counts, not how many there are.` };
          },
          (r) => {
            const kids = shape(r, r.int(6, 7)); if (!kids || !kids.some((_, i) => { const [a, b] = sides(kids, i); return a && b && a !== b; })) return null; const n = kids.length, top = deep(kids, 0); if (top < 3) return null;
            return { kind: 'fill', goal: 'Count the floors from each box down, the box itself included.', say: 'Work from the bottom up. A box with nothing below it is 1.', pic: { type: 'tree', size: 40, nodes: seq(n).map(() => ''), kids }, slots: post(kids), want: Object.fromEntries(seq(n).map((i) => [i, deep(kids, i)])), tray: [1, 2, 3, 4], reuse: true, no: 'One more than the deeper of its two sides.', nudge: 'Begin with the boxes that have nothing below them.', aha: `The top says ${top}. Each box asked only the ones right below it.` };
          },
          (r) => {
            const n = r.int(6, 7), up = [0, ...seq(n - 1).map((i) => r.int(1, i + 1))], lvl = []; up.forEach((p, i) => { lvl[i] = p ? lvl[p - 1] + 1 : 0; }); const most = Math.max(...lvl), px = r.pick([8, 12, 16]); if (most < 2 || most > 4 || lvl[n - 1] === most) return null;
            const traps = [[(most + 1) * px, 'The first comment sits at 0. Count the steps, not the comments.'], [(n - 1) * px, 'That would be one long chain. Here some answer the same comment.'], [lvl[n - 1] * px, 'That is the newest one. An older one sits deeper.']]; if (new Set([most * px, ...traps.map((t) => t[0])]).size < 4) return null;
            return { kind: 'pad', from: 'Olu, forum app', goal: 'How far in does the deepest comment sit, in pixels?', say: `Every answer sits ${px} pixels further in than the comment it answers. The first comment sits at 0.`, pic: { type: 'table', cols: ['Comment', 'answers'], rows: up.map((p, i) => [String(i + 1), p ? String(p) : 'nobody']) }, answer: most * px, unit: 'px', traps, nudge: 'Follow a comment back to the first one. Which chain is longest?', aha: `${most} steps of ${px} pixels. The longest chain decides, never the number of comments.` };
          },
          { kind: 'choose', from: 'Birgit, on call', goal: 'Which thread brings this function down?', say: 'It measures a thread by calling itself for every answer. Each call stays open until everything below it is measured.', right: '100,000 comments, each answering the one before', wrong: [['100,000 comments, all of them answering the first', 'Wide, not deep. Never more than two calls are open at once.'], ['100,000 comments, and not a single answer', 'Each is measured by itself. One call, done.'], ['No comments at all', 'Nothing to measure. It goes home early.']],
            nudge: 'How many calls are waiting at the same moment?', aha: 'Open calls pile up with depth, not with size. Very deep input needs a loop and a stack of your own.' },
        ],
      },
      {
        term: 'Diameter of Binary Tree', idea: 'The longest way between any two places has one highest point, where it turns. There it is as long as the way down on the left plus the way down on the right. Try every box as that point, in one round from the bottom up.',
        formula: 'longest = largest left + right of all boxes', use: 'Cable nets without rings, river systems, cave maps: the two ends that are furthest apart, without comparing all pairs.',
        breaks: 'The result is one off. Some people count the places on the way, others the steps between them. Settle that first.',
        steps: [
          (r) => {
            const n = r.int(7, 9), kids = shape(r, n); if (!kids) return null; const d = depths(kids), above = (i) => { const p = [i]; for (let x = i; x;) { x = kids.findIndex((k) => k.includes(x)); p.push(x); } return p; };
            const pairs = seq(n).flatMap((a) => seq(a).map((b) => { const m = above(a).find((x) => above(b).includes(x)); return { a, b, m, d: d[a] + d[b] - 2 * d[m] }; })).sort((x, y) => y.d - x.d), top = pairs[0]; if (top.d < 4 || pairs[1].d === top.d) return null;
            return { kind: 'mark', goal: 'Mark the two huts with the longest walk between them.', say: 'You can only walk along the paths, and no path twice. Count paths, not metres.', pic: { type: 'tree', nodes: seq(n).map(() => ({ art: 'house' })), kids }, want: [top.a, top.b], miss: Object.fromEntries(seq(n).map((i) => [i, i === top.a || i === top.b ? 'The longest walk ends here.' : 'There is a longer walk that does not end here.'])), nudge: 'Both ends of the walk are huts at the edge.', aha: top.m ? `${top.d} paths, and the walk never touches the top hut.` : `${top.d} paths, down one side and down the other. This time it turns at the top.` };
          },
          (r) => {
            const kids = shape(r, 7); if (!kids) return null; const add = seq(7).map((i) => { const [a, b] = sides(kids, i); return a + b; }), inner = post(kids).filter((i) => kids[i].length), most = Math.max(...add); if (inner.length < 3 || most < 4 || add.filter((x) => x === most).length > 1) return null;
            return { kind: 'fill', goal: 'For each box: how long is the longest walk with that box on top?', say: 'Steps down on its left plus steps down on its right. An empty side adds nothing.', pic: { type: 'tree', size: 40, nodes: seq(7).map((i) => (kids[i].length ? '' : '0')), kids }, slots: inner, want: Object.fromEntries(inner.map((i) => [i, add[i]])), tray: [1, 2, 3, 4, 5, 6], reuse: true, no: 'Longest way down on the left, plus longest way down on the right.', nudge: 'How far can you climb down on each side of it?', aha: `The largest is ${most}, so that is the longest walk of all. No two ends were ever compared.` };
          },
          (r) => {
            const w = [r.int(1, 5), r.int(1, 5), ...seq(4).map(() => r.int(3, 15))], left = [w[2], w[3]], right = [w[4], w[5]], sum = (x) => x[0] + x[1], best = sum(left) > sum(right) ? left : right, over = w[0] + Math.max(...left) + w[1] + Math.max(...right), down = Math.max(w[0] + Math.max(...left), w[1] + Math.max(...right)), all = w.reduce((a, b) => a + b, 0), ans = sum(best); if (ans <= over || sum(left) === sum(right)) return null;
            return { kind: 'pad', from: 'Mateus, networks', goal: 'What is the longest way between any two offices?', say: 'I owe the client the worst delay. The numbers are milliseconds for each cable.', pic: { type: 'net', spots: [{ x: 3, y: 0, t: 'HQ', fill: 'butter' }, { x: 1.4, y: 1, t: 'A' }, { x: 4.6, y: 1, t: 'B' }, { x: 0.4, y: 2, t: 'C' }, { x: 2.3, y: 2, t: 'D' }, { x: 3.7, y: 2, t: 'E' }, { x: 5.6, y: 2, t: 'F' }], links: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].map(([a, b], i) => ({ a, b, w: w[i] })) }, answer: ans, unit: 'ms', traps: [[over, 'That way goes through HQ. A longer one stays on one side.'], [down, 'That starts at HQ. Both ends may be offices further out.'], [all, 'All cables together. A message takes one way.']],
              nudge: 'Try each box as the turning point, not only HQ.', aha: `${best[0]} + ${best[1]} = ${ans} ms, and HQ has no part in it. The longest way may turn anywhere.` };
          },
          { kind: 'choose', from: 'Priya, review', goal: 'What must a box tell the one above it?', say: 'best holds the longest walk so far, in steps. An empty side answers 0.', pic: { type: 'code', lines: ['const l = down(n.left)', 'const r = down(n.right)', 'best = Math.max(best, l + r)', 'return ____'] }, mono: true, right: '1 + Math.max(l, r)', wrong: [['1 + l + r', 'Whoever comes from above can go down one side, not both.'], ['Math.max(l, r)', 'That forgets the step from above into this box.'], ['best', 'That walk may lie far below. Nothing can be added to it from above.']],
            nudge: 'Coming from above, how many sides can you go down?', aha: 'Two numbers: l + r for the record, the longer side plus one for the way up.' },
        ],
      },
      {
        term: 'Balanced Binary Tree', idea: 'A tree is balanced when at every box the depths of the two sides differ by at most one. Measure from the bottom up: each box hands up its depth, or a sign that something below is already crooked.',
        formula: '|left − right| ≤ 1 at every box', use: 'Search trees are fast only while they are balanced: about 20 steps for a million entries. Red-black and AVL trees straighten themselves after each change.',
        breaks: 'It says yes although something hangs crooked further down. Then only the top was measured. Every box has to pass.',
        steps: [
          (r) => {
            const n = r.int(7, 9), kids = shape(r, n); if (!kids) return null; const bad = seq(n).filter((i) => lean(kids, i) > 1); if (bad.length !== 1 || bad[0] === 0) return null; const b = bad[0], [x, y] = sides(kids, b), [tl, tr] = sides(kids, 0);
            return { kind: 'trace', goal: 'Tap the box that breaks the house rule.', say: 'At every box, one side may hang at most one floor deeper than the other. An empty side counts as 0 floors.', pic: { type: 'tree', nodes: seq(n).map(() => ''), kids }, path: [b], tempting: 0, miss: Object.fromEntries(seq(n).filter((i) => i !== b).map((i) => [i, i === 0 ? `Left ${tl}, right ${tr}. The top is within the rule.` : kids[i].length ? 'Its two sides are close enough.' : 'Nothing hangs there on either side.'])), nudge: 'Look for an empty side next to a long one.', aha: `One side ${Math.max(x, y)}, the other ${Math.min(x, y)}. The top looked fine, so a look at the top is not enough.` };
          },
          (r) => {
            const n = r.int(5, 6), kids = shape(r, n, 3); if (!kids || seq(n).some((i) => lean(kids, i) > 1)) return null;
            const full = kids.map((k) => (k.length ? k.slice() : [null, null])), hooks = []; full.forEach((k, i) => k.forEach((c, s) => { if (c === null) { hooks.push([i, s]); k[s] = n + hooks.length - 1; } }));
            const ok = hooks.map(([i, s]) => { const t = kids.map((k) => (k.length ? k.slice() : [null, null])); t[i][s] = n; t.push([]); const u = tidy(t); return seq(n + 1).every((j) => lean(u, j) <= 1); }), want = seq(hooks.length).filter((h) => ok[h]).map((h) => n + h); if (want.length < 2 || want.length > 5 || hooks.length - want.length < 2) return null;
            return { kind: 'mark', goal: 'Mark every hook where one more box is allowed.', say: 'The rule: at no box may one side hang more than one floor deeper than the other.', pic: { type: 'tree', nodes: [...seq(n).map(() => ({ t: '', fill: 'sky' })), ...hooks.map(() => '+')], kids: [...full, ...hooks.map(() => [])] }, want, fills: ['sage'], miss: Object.fromEntries([...seq(n).map((i) => [i, 'That is a box. Look for a plus.']), ...hooks.map((_, h) => [n + h, ok[h] ? 'One box here would break nothing.' : 'Then a box further up has one side two floors deeper.'])]), nudge: 'Hang it there in your mind, then check every box above it.', aha: 'A new box at the bottom can upset one far above it. So check all the way up.' };
          },
          { kind: 'choose', from: 'Chidi, contacts app', goal: 'Why does it crawl?', say: 'A search tree: smaller names left, larger names right. I filled it from a sorted file with a million names. One search takes ages.', right: 'Each name went to the right of the last one', wrong: [['A million names are too many for one tree', 'With two even sides at every fork, about 20 steps would do.'], ['A search has to look at both sides', 'It takes one side at each fork. That is the point of the tree.'], ['Names take longer to compare than numbers', 'A little longer. Not a million times.']], nudge: 'Where does Bea go after Adam? And Cem after Bea?', aha: 'Sorted input made one long chain: up to a million steps instead of 20.' },
          (r) => {
            const n = r.int(6, 9), ans = n * (n - 1) / 2;
            return { kind: 'pad', from: 'Elif, review', goal: 'How many boxes does it count in all, trips added up?', say: 'From every box, this check sends somebody down to count all boxes hanging below it. Here they hang in one chain.', pic: { type: 'row', items: seq(n).map((i) => String(i + 1)), chain: true, max: 40 }, answer: ans, traps: [[n - 1, 'That is the trip from the top box alone.'], [n * (n - 1), 'Each trip is one shorter than the one before.'], [n * (n + 1) / 2, 'A box counts what hangs below it, not itself.'], [n * n, 'Each trip is one shorter than the one before.']], nudge: `The first trip counts ${n - 1} boxes. And the second?`, aha: `${n - 1} + ${n - 2} + … + 1 = ${ans}. If each box hands its depth up, ${n} visits are enough.` };
          },
        ],
      },
      {
        term: 'Same Tree', idea: 'Two trees are the same when their tops hold the same value, their left sides are the same and their right sides are the same. Walk through both at once and stop at the first difference. Two empty places match, one empty and one filled do not.',
        formula: 'same top, same left, same right', use: 'Comparing two versions of a document, a settings file or a folder: go down both at once instead of flattening them first.',
        breaks: 'It crashes on trees of different shapes, because it reads a value where one side is empty. Ask about empty places before comparing values.',
        steps: [
          (r) => {
            const toys = r.sample(TOYS, 7), flip = r.chance(0.5), odd = r.pick([0, 2, 4, 5]), base = [[1, 2], [3, null], [4, 5], [], [], []], copy = [[1, 2], [null, 3], [4, 5], [], [], []], turn = (kids) => (flip ? kids.map((k) => k.slice().reverse()) : kids), nodes = toys.slice(0, 6).map((art) => ({ art }));
            return { kind: 'mark', from: 'Nursery', goal: 'Mark everything on the right that differs from the left.', say: 'I ordered a copy of the mobile on the left. This is what came.', pic: { type: 'group', way: 'across', pics: [{ type: 'tree', nodes, kids: turn(base), size: 36 }, { type: 'tree', nodes: nodes.map((x, i) => (i === odd ? { art: toys[6] } : x)), kids: turn(copy), size: 36, touch: true }] }, want: [3, odd], miss: Object.fromEntries(seq(6).map((i) => [i, i === 3 ? 'The same toy. But on which side does it hang?' : i === odd ? 'That is another toy.' : 'This one is the same on both.'])), fills: ['rose'], nudge: 'Look at what hangs there, and on which side it hangs.', aha: 'The same toys are not enough. They must hang in the same places too.' };
          },
          (r) => {
            const kids = shape(r, 6, 4, 4); if (!kids) return null; const order = pre(kids), p = r.int(2, 4), vals = r.sample(seq(60).map((i) => i + 12), 7), nodes = vals.slice(0, 6).map(String), other = nodes.map((x, i) => (i === order[p] ? String(vals[6]) : x));
            return { kind: 'trace', goal: 'Compare box by box. Tap on the right until the two differ.', say: 'First the box itself, then all of its left side, then its right side. Stop at the first difference.', pic: { type: 'group', way: 'across', pics: [{ type: 'tree', nodes, kids, size: 36 }, { type: 'tree', nodes: other, kids, size: 36, touch: true }] }, path: order.slice(0, p + 1), count: true, miss: { [order[p]]: 'That is where they differ. Compare the ones before it first.' }, no: 'The box itself, then its whole left side, then its right.', nudge: 'Start at the top, then go left as long as you can.', aha: `Different at box ${p + 1}, so it stops there. The rest is never looked at.` };
          },
          { kind: 'mark', from: 'Jonas, web', goal: 'Mark everything that is thrown away and built anew.', say: 'New screen against old, from the top. Another type in the same place: that whole branch is rebuilt. The div is now a section.', pic: { type: 'tree', size: 50, nodes: ['App', 'Head', { t: 'div', fill: 'butter' }, 'Logo', 'Form', 'List', 'Name', 'Mail'], kids: [[1, 2], [3], [4, 5], [], [6, 7], [], [], []] }, want: [2, 4, 5, 6, 7], fills: ['rose'], miss: { 0: 'The same type as before. It stays.', 1: 'The same type as before. It stays.', 3: 'Nothing above it has changed. It stays.', 2: 'It was a div and is a section now.', 4: 'It hangs under the part that changed.', 5: 'It hangs under the part that changed.', 6: 'It hangs two floors below the part that changed.', 7: 'It hangs two floors below the part that changed.' }, nudge: 'What hangs below the part that changed its type?', aha: 'One new wrapper, and the half-typed name and mail are gone with the old one.' },
          { kind: 'choose', from: 'Hana, review', goal: 'Which two trees does it call equal by mistake?', say: 'It writes each tree as a list, top first, then left, then right. Empty places are left out. Then it compares the lists.', right: 'A with B on its left, A with B on its right', wrong: [['A with B left and C right, A with C left and B right', 'A B C and A C B. It notices.'], ['A on top of B, B on top of A', 'A B and B A. It notices.'], ['A on top of B, A all alone', 'A B and A. One list is shorter.']], nudge: 'Write both lists down. Which pair reads the same?', aha: 'Both read A B. Write down the empty places too, or walk both trees side by side.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Family Tree: who belongs to whom, who is above whom, and who has to leave.
(() => {
  const G = ODD.g, seq = (n) => [...Array(n).keys()], real = (k) => k.filter((c) => c !== null), tidy = (kids) => kids.map((k) => (real(k).length ? k : []));
  const deep = (kids, i = 0) => 1 + Math.max(0, ...real(kids[i]).map((c) => deep(kids, c)));
  const pre = (kids, i = 0) => [i, ...real(kids[i]).flatMap((c) => pre(kids, c))], post = (kids, i = 0) => [...real(kids[i]).flatMap((c) => post(kids, c)), i];
  const wide = (kids) => kids.reduce((s, k) => s + (k.length ? k.length - real(k).length : 1), 0);
  const fits = (kids, floors, most) => deep(kids) <= floors && wide(kids) <= most;
  const shape = (r, n, floors = 4, most = 7) => { for (let k = 0; k < 80; k++) { const kids = tidy(G.searchTree(r.shuffle(seq(n))).kids); if (fits(kids, floors, most)) return kids; } return null; };
  const above = (kids, i) => { const out = []; for (let x = i; x;) { x = kids.findIndex((k) => k.includes(x)); out.push(x); } return out; };
  const L = 'ABCDEFGHKLMNPRSTU'.split(''), SIGNS = ['star', 'fish', 'bird', 'key', 'cup', 'flower', 'cat', 'boat', 'apple', 'hat', 'bell', 'cake'];
  // The brightest set of places with no two joined, and whether there is only one such set.
  const lamps = (kids, v) => { const n = v.length, links = kids.flatMap((k, i) => real(k).map((c) => [i, c])); let best = 0, sets = []; for (let m = 1; m < 1 << n; m++) { if (links.some(([a, b]) => (m >> a & 1) && (m >> b & 1))) continue; const s = seq(n).reduce((t, i) => t + (m >> i & 1 ? v[i] : 0), 0); if (s > best) { best = s; sets = [m]; } else if (s === best) sets.push(m); } return { best, only: sets.length === 1, set: seq(n).filter((i) => sets[0] >> i & 1), links }; };
  ODD.set({
    id: 'familytree',
    ideas: [
      {
        term: 'Subtree of Another Tree', idea: 'Does a small tree occur inside a big one? At every box ask whether the tree hanging there is the same as the small one, all the way down. Equal tops are only the invitation to look closer.',
        formula: 'at worst: big × small looks', use: 'Finding copied parts in documents, page trees and code: the same top is common, the same branch is rare.',
        breaks: 'It finds pieces that have something extra at the bottom. A branch counts only with everything below it, empty places included.',
        steps: [
          (r) => {
            const s = r.sample(SIGNS, 9).map((art) => ({ art })), [T, X, Y, Z, top, side, lone] = s, first = r.chance(0.5), a = first ? [X, Y] : r.pick([[X, Z], [Z, Y]]), b = first ? r.pick([[X, Z], [Z, Y]]) : [X, Y];
            return { kind: 'trace', goal: 'Where did the torn-off piece hang? Tap the box for its top.', say: 'A piece is a box with everything below it, down to the last tip.', pic: { type: 'group', way: 'across', share: [1, 2], pics: [{ type: 'tree', nodes: [T, X, Y], kids: [[1, 2], [], []], size: 40 }, { type: 'tree', nodes: [top, T, side, ...a, lone, T, ...b], kids: [[1, 2], [3, 4], [5, 6], [], [], [], [7, 8], [], []], size: 38, touch: true }] }, path: [first ? 1 : 6], tempting: first ? 6 : 1, miss: { [first ? 6 : 1]: 'The same sign on top. Now compare what hangs under it.' }, no: 'Its sign is not the one on top of the piece.', nudge: 'Find the same top first, then look below it.', aha: 'Two boxes had the right top. Only one had the right things below it.' };
          },
          (r) => {
            const [T, B, C, D, top, mid] = r.sample(L, 6), types = r.shuffle(r.pick([['same', 'same', 'extra'], ['same', 'swapped', 'same'], ['same', 'swapped', 'extra'], ['same', 'short', 'extra'], ['same', 'short', 'swapped']])), nodes = [top, mid], kids = [[1], []], roots = [];
            types.forEach((type, k) => { const id = nodes.length; roots.push(id); nodes.push(T); kids.push([]); kids[k < 2 ? 1 : 0].push(id); if (type === 'short') { nodes.push(B); kids.push([]); kids[id] = [id + 1, null]; return; } nodes.push(...(type === 'swapped' ? [C, B] : [B, C])); kids.push([], []); kids[id] = [id + 1, id + 2]; if (type === 'extra') { nodes.push(D); kids.push([]); kids[id + 2] = [id + 3]; } });
            const why = { same: 'Compare this one again, box by box.', swapped: 'Its two sides are swapped.', extra: 'Something hangs further down that the small one does not have.', short: 'One of the two below it is missing.' }, want = roots.filter((_, k) => types[k] === 'same');
            return { kind: 'mark', goal: 'Mark the top of each piece that is exactly like the small one.', say: 'The same letters in the same places, and nothing extra further down.', pic: { type: 'group', way: 'across', share: [1, 3], pics: [{ type: 'tree', nodes: [T, B, C], kids: [[1, 2], [], []], size: 36 }, { type: 'tree', nodes, kids, size: 36, touch: true }] }, want, miss: Object.fromEntries(seq(nodes.length).map((i) => [i, roots.includes(i) ? why[types[roots.indexOf(i)]] : 'Its letter is not the top of the small one.'])), nudge: `Three boxes say ${T}. Look below each of them.`, aha: `Three boxes had the right top. ${want.length === 1 ? 'One' : 'Two'} had all the rest as well.` };
          },
          { kind: 'choose', from: 'Wei, backup tool', goal: 'What would you compare?', say: '90,000 folders, and many are full copies of others, with all files and subfolders. I want to find the copies.', right: 'One fingerprint for each folder, made from those inside', wrong: [['Every folder with every other, file by file', 'About four billion pairs of folders. See you in spring.'], ['The names of the folders', 'Half of them are called "new". The other half "new 2".'], ['The total size of each folder, down to the last byte', 'A quick first sieve. Two folders can weigh the same and differ.']], nudge: 'What could a folder work out from the things inside it?', aha: 'Equal fingerprints, equal branches. One round from the bottom up, and no pairs.' },
          { kind: 'mark', from: 'Nadia, review', goal: 'Which does it find although the tree has no such branch?', say: 'Trees as text, # for an empty place. The big one is "12 5 # # 31 # #". It asks big.includes(small).', pic: { type: 'grid', cells: [['2 5 # # 31 # #', '5 # #'], ['1 # #', '31 # #'], ['12 # #', '7 # #']], wide: 160, max: 58 }, want: [0, 2], fills: ['rose'], miss: { 0: 'Look for this text inside the 12.', 1: 'Found, and rightly: the 5 does hang there.', 2: 'Look for this text inside the 31.', 3: 'Found, and rightly: the 31 does hang there.', 4: 'Not found. After the 12 comes a 5.', 5: 'Not found. There is no 7 anywhere.' }, nudge: 'Can a number hide inside another number?', aha: 'A 2 was found inside 12, a 1 inside 31. Put a separator in front of every value.' },
        ],
      },
      {
        term: 'Lowest Common Ancestor of a BST', idea: 'In a search tree smaller values hang left and larger ones right. Start at the top. While both values are smaller, go left. While both are larger, go right. The first box where they part is the lowest one above both.',
        formula: 'one walk down, no way back', use: 'Finding the smallest region, price band or block of numbers that still holds two given values.',
        breaks: 'It runs past the answer when one of the two values is itself the meeting place. Equal is neither smaller nor larger: stop there.',
        steps: [
          (r) => {
            const a = r.int(10, 24), b = r.int(a + 14, 50); if (a % 4 === 0 || b % 4 === 0) return null; const signs = seq(14).map((i) => 4 * (i + 1)), inside = seq(14).filter((i) => signs[i] > a && signs[i] < b);
            return { kind: 'dial', goal: 'Set a sign that sends your two guests different ways.', say: `Smaller seat numbers go left, larger ones go right. Ada has seat ${a}, Ben has seat ${b}.`, frames: signs.map((s) => ({ type: 'tree', size: 64, nodes: [{ t: String(s), fill: 'butter' }, { t: s > b ? 'Ada Ben' : s > a ? 'Ada' : '', fill: 'sky' }, { t: s < a ? 'Ada Ben' : s < b ? 'Ben' : '', fill: 'peach' }], kids: [[1, 2], [], []] })), want: [inside[0], inside[inside.length - 1]], start: 0, low: 'Both seats are larger. They still walk right together.', high: 'Both seats are smaller. They still walk left together.', ends: ['4', '56'], nudge: 'One seat must be smaller than the sign, the other larger.', aha: `Any number between ${a} and ${b} parts them. Outside that, they stay together.` };
          },
          (r) => {
            const t = G.searchTree(r.sample(seq(80).map((i) => i + 10), 9)), kids = tidy(t.kids), v = t.nodes; if (!fits(kids, 4, 7)) return null;
            const [x, y] = r.sample(seq(9), 2), ax = above(kids, x), ay = above(kids, y), m = ax.find((i) => ay.includes(i)); if (!m || ax.includes(y) || ay.includes(x)) return null; const path = [m, ...above(kids, m)].reverse(); if (path.length < 2 || path.length > 3) return null; const a = Math.min(v[x], v[y]), b = Math.max(v[x], v[y]);
            return { kind: 'trace', goal: `Walk down to where ${a} and ${b} part. Tap each stop.`, say: 'Smaller numbers hang left, larger ones right. Start at the top.', pic: { type: 'tree', nodes: v.map((q, i) => (i === x || i === y ? { t: String(q), fill: 'sky' } : String(q))), kids }, path, count: true, no: 'Compare both numbers with the box you stand on.', nudge: 'Are both smaller, both larger, or one of each?', aha: `At ${v[m]} one goes left and the other goes right. ${path.length} looks, and most boxes were never touched.` };
          },
          (r) => {
            const chain = [512]; let half = 256; const len = r.int(3, 4); while (chain.length < len) { chain.push(chain[chain.length - 1] + (r.chance(0.5) ? half : -half)); half /= 2; } const m = chain[len - 1], gap = half * 2, a = r.int(m - gap + 5, m - 4), b = r.int(m + 4, m + gap - 5), mid = Math.round((a + b) / 2); if (a < 1 || Math.abs(mid - m) < 3 || mid === chain[len - 2]) return null;
            return { kind: 'pad', from: 'Rosa, database', goal: 'At which split do the two ends go different ways?', say: `I want the orders from ${a} to ${b}. The index covers 0 to 1,024. It splits at 512, then each half in its middle, and so on.`, answer: m, traps: [[mid, 'That is halfway between your two numbers. The splits stand at fixed places.'], [chain[len - 2], 'At that split both ends still go the same way.'], [512, 'At 512 both ends still go the same way.']].filter((t, i, all) => all.findIndex((u) => u[0] === t[0]) === i), nudge: 'At 512: are both smaller, both larger, or one of each?', aha: `${chain.join(', ')}. Only below ${m} do the two ends need separate walks.` };
          },
          { kind: 'trace', from: 'Tomek, review', goal: 'For 12 and 31 it runs past the 20. Tap the culprit.', say: 'They should part at 20. Instead it walks on to the right.', pic: { type: 'tokens', lines: ['while (n) {', '  if (⟦less:a < n.v && b < n.v⟧)', '    n = ⟦left:n.left⟧', '  else if (a > n.v ⟦or:||⟧ b > n.v)', '    n = ⟦right:n.right⟧', '  else return ⟦end:n⟧', '}'] }, path: ['or'], tempting: 'right', miss: { less: 'Both smaller, so go left. Fine.', left: 'Smaller ones hang left. Fine.', right: 'Larger ones hang right. But who sent it there?', end: 'If neither case holds, this is the place. Fine.' }, nudge: 'At 20: is 12 larger? Is 31? What does line four say?', aha: 'One larger number was enough to send it right. Both must be larger: && instead of ||.' },
        ],
      },
      {
        term: 'Count Good Nodes in Binary Tree', idea: 'Count the boxes that are at least as large as everything above them. Walk down and hand each branch the largest value met so far. No box needs to know more than this one number.',
        formula: 'count it if value ≥ largest above', use: 'Anything inherited from above: walk down with the strictest rule so far, instead of looking all the way up again from each place.',
        breaks: 'The count is too low by one: the top was forgotten. Nothing stands above it, so it always counts.',
        steps: [
          (r) => {
            const h = r.sample(seq(10).map((i) => i + 3), 8), see = seq(8).filter((i) => h.slice(0, i).every((x) => x < h[i])); if (see.length < 3 || see.length > 5) return null;
            return { kind: 'trace', goal: 'Tap everyone who can see the stage, from front to back.', say: 'The stage is on the left. You see it if nobody in front of you is taller.', pic: { type: 'row', bars: true, items: h.map((n) => ({ n, t: String(n) })), max: 40 }, path: see, miss: Object.fromEntries(see.map((i) => [i, 'That one sees the stage too. Go from front to back.'])), no: 'Somebody taller stands in front.', nudge: 'Keep the tallest so far in mind. Does the next one beat it?', aha: `${see.length} of 8 can see. One number was enough for that: the tallest so far.` };
          },
          (r) => {
            const kids = shape(r, 8); if (!kids) return null; const v = r.sample(seq(18).map((i) => i + 2), 8), big = seq(8).map((i) => Math.max(0, ...above(kids, i).map((a) => v[a]))), want = seq(8).filter((i) => v[i] > big[i]); if (want.length < 3 || want.length > 5) return null; if (!seq(8).some((i) => i && !want.includes(i) && v[i] > v[above(kids, i)[0]])) return null;
            return { kind: 'mark', goal: 'Mark everybody with nobody taller above them.', say: 'The numbers are heights. Above means: on the way from the box up to the top.', pic: { type: 'tree', nodes: v.map(String), kids }, want, miss: Object.fromEntries(seq(8).map((i) => [i, want.includes(i) ? 'Nobody above this one is taller.' : `There is ${/^(8|11|18)$/.test(big[i]) ? 'an' : 'a'} ${big[i]} above this one.`])), nudge: 'Go down branch by branch and remember the tallest so far.', aha: `${want.length} in all. Each branch carries its own tallest so far down with it.` };
          },
          (r) => {
            const kids = shape(r, 8); if (!kids) return null; const v = r.sample(seq(18).map((i) => 5 * (i + 1)), 8), dead = seq(8).filter((i) => above(kids, i).some((a) => v[a] < v[i])).length, near = seq(8).filter((i) => i && v[above(kids, i)[0]] < v[i]).length; if (dead < 3 || near >= dead || near < 1 || 8 - dead === dead || 8 - dead === near) return null;
            return { kind: 'pad', from: 'Dewi, storage', goal: 'How many of these limits never do anything?', say: 'A folder must keep to its own limit in GB and to every limit above it. We have 6,000 folders. This is one corner.', pic: { type: 'tree', nodes: v.map(String), kids }, answer: dead, traps: [[near, 'You compared with the folder right above. Look further up as well.'], [8 - dead, 'Those are the limits that do count.']], nudge: 'A limit of 50 under a limit of 20: when would it stop you?', aha: `${dead} of 8 can go. Carry the smallest limit so far down each branch.` };
          },
          (r) => {
            const kids = shape(r, 7); if (!kids) return null; const v = r.sample(seq(18).map((i) => i + 2), 7), good = (i) => above(kids, i).every((a) => v[a] < v[i]); let top = 0; const lost = [], at = {}; pre(kids).forEach((i) => { if (v[i] < top && good(i)) { lost.push(i); at[i] = top; } top = Math.max(top, v[i]); }); if (lost.length !== 1) return null; const m = lost[0], bad = seq(7).filter((i) => !good(i)); if (!bad.length) return null;
            return { kind: 'trace', from: 'Amara, review', goal: 'It should count boxes with nothing larger above. Which is missed?', say: 'It goes top, left side, right side, and keeps one "largest so far" for the whole tree.', pic: { type: 'tree', nodes: v.map(String), kids }, path: [m], tempting: bad[0], miss: Object.fromEntries(seq(7).filter((i) => i !== m).map((i) => [i, good(i) ? 'This one is counted, and rightly.' : `Rightly left out. There is a ${Math.max(...above(kids, i).map((a) => v[a]))} above it.`.replace(/a (8|11|18) /, 'an $1 ')])), nudge: 'What does it still remember when it comes back from the left?', aha: `It still had the ${at[m]} from another branch in its head. Hand the number down, do not share it.` };
          },
        ],
      },
      {
        term: 'House Robber III', idea: 'Choose boxes in a tree for the largest sum, but never two that are directly joined. Each box hands up two numbers: the best of its branch with itself taken, and the best without. The one above needs nothing more.',
        formula: 'with me = my value + both sides without', use: 'Choices where direct neighbours exclude each other: adverts in nested blocks, shifts back to back, noisy work on two floors.',
        breaks: 'It becomes very slow on larger trees: the same branch is worked out again and again. Return both numbers at once.',
        steps: [
          (r) => {
            const kids = shape(r, 6, 4, 5); if (!kids) return null; const v = r.sample(seq(9).map((i) => i + 1), 6), b = lamps(kids, v); if (!b.only || b.set.length < 2 || b.set.length > 4) return null;
            return { kind: 'mark', goal: 'Switch on the lamps that give the most light together.', say: 'Two lamps joined by a wire must never burn at the same time, or the fuse blows.', pic: { type: 'tree', nodes: v.map(String), kids }, want: b.set, fills: ['butter'], miss: Object.fromEntries(seq(6).map((i) => [i, b.set.includes(i) ? 'Without this one it stays darker than it could be.' : 'It keeps neighbours dark that are brighter together.'])), nudge: 'A bright lamp can cost you two good neighbours.', aha: `${b.best} together. What counts is not one lamp alone, but what it keeps dark.` };
          },
          (r) => {
            const [a, b, c, d, t] = seq(5).map(() => r.int(1, 9)), aOn = a, aOff = c + d, tOn = t + aOff, tOff = Math.max(aOn, aOff) + b; if (tOn === tOff || aOn === aOff) return null; const tray = [...new Set([aOn, aOff, tOn, tOff, t + a, Math.min(aOn, aOff) + b, t + aOff + b])].sort((x, y) => x - y);
            return { kind: 'fill', goal: 'Fill in the best light for A and T, switched on or off.', say: 'Each lamp reports the most light from its branch: once if it burns, once if not. A tip reports its number or 0. Joined lamps never burn together.', pic: { type: 'group', way: 'across', share: [1, 1], pics: [{ type: 'tree', size: 42, nodes: [`T ${t}`, `A ${a}`, `B ${b}`, `C ${c}`, `D ${d}`], kids: [[1, 2], [3, 4], [], [], []] }, { type: 'grid', touch: true, head: ['on', 'off'], side: ['A', 'T'], cells: [['', ''], ['', '']], max: 56 }] }, slots: [0, 1, 2, 3], want: { 0: aOn, 1: aOff, 2: tOn, 3: tOff }, tray, reuse: true, miss: { 0: 'With A burning, C and D are dark.', 1: 'With A dark, both C and D may burn.', 2: 'With T burning, A and B are dark. Take their numbers for off.', 3: 'With T dark, A and B each give their better number.' }, no: 'On: its own light plus both sides off. Off: the better number from each side.', nudge: 'First the line for A, then the line for T.', aha: `The larger of ${tOn} and ${tOff} wins. Two numbers for each lamp, one round.` };
          },
          (r) => {
            const n = r.int(6, 7), kids = shape(r, n, 4, 6); if (!kids) return null; const v = r.sample(seq(19).map((i) => i + 2), n), b = lamps(kids, v), on = []; seq(n).sort((x, y) => v[y] - v[x]).forEach((i) => { if (!b.links.some(([x, y]) => (x === i && on.includes(y)) || (y === i && on.includes(x)))) on.push(i); }); const big = on.reduce((s, i) => s + v[i], 0), floor = [0, 0]; seq(n).forEach((i) => { floor[above(kids, i).length % 2] += v[i]; }); const alt = Math.max(...floor), all = v.reduce((x, y) => x + y, 0); if (new Set([b.best, big, alt, all]).size < 4) return null;
            return { kind: 'pad', from: 'Dario, operations', goal: 'How many minutes can one night save at most?', say: 'The numbers are minutes saved by restarting a service. It must not restart in the same night as the one it hangs from.', pic: { type: 'tree', nodes: v.map(String), kids }, answer: b.best, unit: 'min', traps: [[big, 'That is biggest first. It shuts out neighbours that are worth more together.'], [alt, 'Every second floor is a good guess. But each branch may choose for itself.'], [all, 'All in one night, and joined ones go down together.']], nudge: 'For each box, compare it with what its neighbours bring.', aha: `${b.best} minutes. Taking the biggest first gives only ${big}.` };
          },
          { kind: 'choose', from: 'Sanna, review', goal: 'What goes into the gap?', say: 'l and r are the reports from its two sides: the best light with that lamp on, and with it off. Joined lamps never burn together.', pic: { type: 'code', lines: ['const on = n.v + l.off + r.off', 'const off = ____'] }, mono: true, right: 'Math.max(l.on, l.off)\n+ Math.max(r.on, r.off)', wrong: [['l.on + r.on', 'With this lamp off, the next ones may burn. They do not have to.'], ['Math.max(l.on + r.on,\nl.off + r.off)', 'The left one may burn while the right one is off.'], ['l.off + r.off', 'That keeps two floors dark for no reason.']], nudge: 'This lamp is off. What are its two sides allowed to do?', aha: 'Off above leaves both choices open below, and each side picks its own better one.' },
        ],
      },
      {
        term: 'Delete Leaves With a Given Value', idea: 'Remove every leaf with a certain value. That can turn the box above into a leaf, which may have to go as well. So one round from the bottom up is enough, where a round from the top would have to be repeated.',
        formula: 'the ones below first, then me', use: 'Unused code, dead entries in a settings tree, folders with nothing in them: removing one thing can make the next one removable.',
        breaks: 'The top itself should vanish and stays. Let the function return what is left, which may be nothing, and use that result.',
        steps: [
          (r) => {
            const n = r.int(8, 9), kids = shape(r, n); if (!kids) return null; const dry = seq(n).map((i) => i > 0 && r.chance(0.6)), gone = {}; post(kids).forEach((i) => { gone[i] = dry[i] && real(kids[i]).every((c) => gone[c]); }); const want = seq(n).filter((i) => gone[i]); if (want.length < 3 || want.length > 6 || !want.some((i) => kids[i].length) || !seq(n).some((i) => dry[i] && !gone[i])) return null;
            return { kind: 'mark', goal: 'Mark every twig that is gone in the end.', say: 'Cut dry twigs only at the tips. When all below a dry twig is cut, it is a tip itself.', pic: { type: 'tree', nodes: dry.map((d) => (d ? { t: 'dry', fill: 'peach' } : { t: 'ok', fill: 'sage' })), kids }, want, fills: ['rose'], miss: Object.fromEntries(seq(n).map((i) => [i, !dry[i] ? 'That one is green. It stays.' : gone[i] ? 'Nothing green hangs below this one, so it goes.' : 'Something green still hangs below it.'])), nudge: 'Begin at the tips, then look again at what was behind them.', aha: `${want.length} cuts, and not all of them were tips at the start.` };
          },
          (r) => {
            const n = 8, kids = shape(r, n); if (!kids) return null; const x = r.int(2, 9), other = r.shuffle(seq(9).map((i) => i + 1).filter((q) => q !== x)), v = seq(n).map((i) => (i && r.chance(0.5) ? x : other[i])), left = new Set(seq(n)), path = [];
            for (;;) { const now = [...left].filter((i) => v[i] === x && !real(kids[i]).some((c) => left.has(c))); if (now.length > 1) return null; if (!now.length) break; path.push(now[0]); left.delete(now[0]); } const stay = seq(n).filter((i) => v[i] === x && left.has(i)); if (path.length < 2 || path.length > 4 || stay.length !== 1) return null;
            return { kind: 'trace', goal: `Remove every ${x} that sits at a tip. Tap them as they can go.`, say: 'A box is at a tip when nothing hangs below it any more.', pic: { type: 'tree', nodes: v.map(String), kids }, path, looks: seq(path.length + 1).map((k) => ({ dims: path.slice(0, k) })), miss: Object.fromEntries([...path, ...stay].map((i) => [i, 'Something still hangs below it.'])), no: `Only the boxes with ${x} go.`, nudge: `Which ${x} has nothing below it right now?`, aha: `${path.length} gone, each time from the bottom up. The last ${x} still carries something, so it stays.` };
          },
          { kind: 'choose', from: 'Rafa, admin panel', goal: 'Why do empty groups still show up?', say: 'First I hide the menu items a person may not use. Then I go through the menu once, from the top down, and drop every empty group.', right: 'A group can become empty after its turn', wrong: [['The items are hidden too late', 'They are hidden first. That part is in time.'], ['Some items are hidden twice', 'Twice hidden is still hidden.'], ['The menu has too many groups for one round', 'Size makes it slow, not wrong.']], nudge: 'A group holds only one thing: an empty group. Which is checked first?', aha: 'Work from the inside out: first what is in a group, then the group itself.' },
          { kind: 'trace', from: 'Ilse, review', goal: 'It leaves new tips behind. Tap what is asked too early.', say: 'A 2 over a 2 over a 2, and x is 2. Afterwards one of them is gone, two are left.', pic: { type: 'tokens', lines: ['const prune = (n) => {', '  if (!n) return ⟦nil:null⟧', '  if (⟦tip:isTip(n) && n.v === x⟧)', '    return null', '  n.left = ⟦left:prune(n.left)⟧', '  n.right = ⟦right:prune(n.right)⟧', '  return ⟦back:n⟧', '}'] }, path: ['tip'], tempting: 'left', miss: { nil: 'An empty place stays empty. Fine.', left: 'The cleaned side goes back where it came from. Fine.', right: 'The same as on the left. Fine too.', back: 'What is not removed is kept. Fine.' }, nudge: 'When it asks "are you a tip?", what has been done below?', aha: 'Ask after both sides have been cleaned. Only then is it clear who is a tip.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Left or Right: search trees. Smaller goes left, larger goes right, and everything follows from that.
(() => {
  const G = ODD.g, seq = (n) => [...Array(n).keys()], real = (k) => k.filter((c) => c !== null), tidy = (kids) => kids.map((k) => (real(k).length ? k : []));
  const deep = (kids, i = 0) => 1 + Math.max(0, ...real(kids[i]).map((c) => deep(kids, c)));
  const pre = (kids, i = 0) => [i, ...real(kids[i]).flatMap((c) => pre(kids, c))];
  const wide = (kids) => kids.reduce((s, k) => s + (k.length ? k.length - real(k).length : 1), 0);
  // Where the board draws each box from left to right, the same way as the picture does it.
  const places = (kids) => { const x = []; let slot = 0; const lay = (i) => { const m = kids[i].map((c) => (c === null ? slot++ : lay(c))); x[i] = m.length ? (m[0] + m[m.length - 1]) / 2 : slot++; return x[i]; }; lay(0); return x; };
  const neat = (kids) => { const x = places(kids), o = G.inorder(kids); return o.every((i, k) => !k || x[i] - x[o[k - 1]] > 0.3); };
  // A random search tree of n numbers that fits the board: v[i] is the number in box i, box 0 is on top and came first.
  const grow = (r, n, floors = 4, most = 7) => { for (let k = 0; k < 80; k++) { const t = G.searchTree(r.sample(seq(86).map((i) => i + 10), n)), kids = tidy(t.kids); if (deep(kids) <= floors && wide(kids) <= most && neat(kids)) return { v: t.nodes, kids }; } return null; };
  const above = (kids, i) => { const out = []; for (let x = i; x;) { x = kids.findIndex((k) => k.includes(x)); out.push(x); } return out; };
  const L = 'ABCDEFGHKLMNPRSTU'.split('');
  const orders = (() => { const out = []; const go = (a, rest) => { if (!rest.length) out.push(a); rest.forEach((x) => go([...a, x], rest.filter((y) => y !== x))); }; go([], [1, 2, 3, 4, 5]); return out; })();
  const chain = (o) => deep(tidy(G.searchTree(o).kids)) === 5, straight = (o) => o.join('') === '12345' || o.join('') === '54321';
  ODD.set({
    id: 'leftright',
    ideas: [
      {
        term: 'Insert into a BST', idea: 'BST is short for binary search tree. To add a value, walk down as if you were looking for it: smaller left, larger right. Where the walk ends at an empty place, the new value is hung up. Nothing else moves.',
        formula: 'steps = depth, about log₂ n when balanced', use: 'Sorted data that changes all the time: calendars, price lists, the indexes of a database.',
        breaks: 'Searching gets slower every week although the data hardly grows. Measure the depth: a lopsided tree is a list in disguise.',
        steps: [
          (r) => {
            const t = grow(r, 5, 3); if (!t) return null; const x = r.int(12, 94); if (t.v.includes(x)) return null; const full = t.kids.map((k) => (k.length ? k.slice() : [null, null])); let id = 5; full.forEach((k) => k.forEach((c, s) => { if (c === null) k[s] = id++; })); const path = [0]; while (path[path.length - 1] < 5) { const i = path[path.length - 1]; path.push(full[i][x < t.v[i] ? 0 : 1]); } if (path.length < 4) return null;
            return { kind: 'trace', goal: `Where does the ${x} go? Tap your way down to a free hook.`, say: 'At each box: smaller numbers go left, larger ones go right. A plus is a free hook. Start at the top.', pic: { type: 'tree', nodes: [...t.v.map((n) => ({ t: String(n), fill: 'sky' })), ...seq(6).map(() => '+')], kids: [...full, ...seq(6).map(() => [])] }, path, no: `Compare ${x} with the box you stand on. Left or right?`, nudge: `Is ${x} smaller or larger than ${t.v[0]}?`, aha: `${path.length - 1} comparisons, and the ${x} hangs. Nobody else had to move.` };
          },
          (r) => {
            const t = grow(r, 6); if (!t || t.kids[0].length < 2 || t.kids[0].includes(null)) return null; const x = places(t.kids), d = seq(6).map((i) => above(t.kids, i).length), slots = seq(6).slice(1).sort((a, b) => d[a] - d[b] || x[a] - x[b]); if (slots.every((s, k) => s === k + 1)) return null;
            return { kind: 'fill', goal: 'Hang up the numbers in the order in which they come.', say: `They come like this: ${t.v.join(', ')}. Smaller goes left, larger goes right.`, pic: { type: 'tree', size: 40, nodes: t.v.map((n, i) => (i ? '' : { t: String(n), fill: 'sky' })), kids: t.kids }, slots, want: Object.fromEntries(slots.map((i) => [i, t.v[i]])), tray: t.v.slice(1).sort((a, b) => a - b), no: 'Send the numbers down one by one, in the order in which they come.', nudge: `The ${t.v[1]} comes second. Left or right of ${t.v[0]}?`, aha: `The ${t.v[0]} came first and stays on top. The order of arrival makes the shape.` };
          },
          { kind: 'choose', from: 'Kofi, game server', goal: 'What saves all the moving?', say: 'A live ranking of 50,000 players, kept as one sorted list. When a new score is pushed in, everybody behind it moves one place.', right: 'Hang each new score into a search tree', wrong: [['Find the right place faster, by halving', 'Finding it was never slow. The moving is.'], ['Sort the whole list again after each score', 'That moves even more of them, every time.'], ['Add scores at the end and sort at night', 'Cheap. And the live ranking is from yesterday.']], nudge: 'In which of them does nobody have to make room?', aha: 'About 16 comparisons in a balanced tree, one new box, and everybody else stays put.' },
          (r) => {
            const bent = orders.filter((o) => chain(o) && !straight(o)), rest = orders.filter((o) => !chain(o)), list = r.shuffle([...r.sample(bent, r.int(1, 2)), r.pick([[1, 2, 3, 4, 5], [5, 4, 3, 2, 1]]), ...r.sample(rest, 4)]).slice(0, 6), want = seq(6).filter((i) => chain(list[i])); if (want.length < 2 || !want.some((i) => !straight(list[i]))) return null;
            const fork = (o) => { const t = G.searchTree(o); return t.nodes[tidy(t.kids).findIndex((k) => real(k).length === 2)]; };
            return { kind: 'mark', goal: 'Which orders of arrival give one long chain?', say: 'They come from left to right. Smaller goes left, larger goes right. A chain is as slow as a list.', pic: { type: 'grid', cells: [0, 2, 4].map((i) => [list[i], list[i + 1]].map((o) => o.join(' '))), wide: 150, max: 58 }, want, fills: ['rose'], miss: Object.fromEntries(list.map((o, i) => [i, chain(o) ? 'Hang them up one by one. No box ever gets two below it.' : `The ${fork(o)} gets one on each side, so it is no chain.`])), nudge: 'Is each number smaller, or larger, than all that come after it?', aha: 'Sorted is not the only bad order. Always taking one from either end does it too.' };
          },
        ],
      },
      {
        term: 'Delete Node in a BST', idea: 'When a box with two sides leaves a search tree, its place goes to the next larger value. Then all smaller values are still on the left and all larger ones on the right. The next smaller value would do as well.',
        formula: 'next larger = right once, then left to the end', use: 'Database indexes and sorted maps do this on every delete, so that one change touches a few boxes and not the whole tree.',
        breaks: 'After a delete, a search finds nothing although the value was there. Read the tree from left to right: is it still sorted, and complete?',
        steps: [
          (r) => {
            const t = grow(r, 8); if (!t) return null; const o = G.inorder(t.kids), at = o.indexOf(0), p = o[at - 1], s = o[at + 1]; if (at < 2 || at > 5 || t.kids[p].length || t.kids[s].length) return null;
            return { kind: 'mark', goal: 'Which two could take the top place without moving anybody else?', say: `The ${t.v[0]} on top leaves. Smaller numbers hang left, larger ones right, and that has to stay true.`, pic: { type: 'tree', nodes: t.v.map((n, i) => (i ? String(n) : { t: '?', fill: 'butter' })), kids: t.kids }, want: [p, s], miss: Object.fromEntries(seq(8).map((i) => [i, i === 0 ? 'That place is empty now.' : i === p ? 'Nothing on the left side is larger than this one.' : i === s ? 'Nothing on the right side is smaller than this one.' : t.v[i] < t.v[0] ? `Then the ${t.v[p]} on the left would be larger than the top.` : `Then the ${t.v[s]} on the right would be smaller than the top.`])), nudge: 'All on the left must be smaller, all on the right larger.', aha: `Only the neighbours in size will do: ${t.v[p]} from the left, ${t.v[s]} from the right.` };
          },
          (r) => {
            const t = grow(r, 9); if (!t) return null; const path = [0, t.kids[0][1] ?? null]; if (path[1] === null) return null; for (;;) { const k = t.kids[path[path.length - 1]]; if (!k.length || k[0] === null) break; path.push(k[0]); } const s = path[path.length - 1]; if (path.length < 3 || t.kids[s].length) return null;
            return { kind: 'trace', goal: `Walk from the ${t.v[0]} to the next larger number.`, say: `The ${t.v[0]} leaves, and the next larger one gets the top place. Smaller hangs left, larger hangs right.`, pic: { type: 'tree', nodes: t.v.map((n, i) => (i ? String(n) : { t: String(n), fill: 'butter' })), kids: t.kids }, path, looks: seq(path.length + 1).map((k) => (k === path.length ? { labels: { 0: String(t.v[s]) }, dims: [s] } : {})), no: 'Larger than the top, but as small as possible.', nudge: 'One step to the larger ones. And then?', aha: `Right once, then left to the end: ${t.v[s]} is the smallest of all the larger ones.` };
          },
          { kind: 'pair', from: 'Tunde, indexes', goal: 'Match each box with the smallest repair after deleting it.', say: 'A million entries in the index. Deleting one must disturb as few others as possible.', pairs: [['Nothing below it', 'cut it off', 'Then everything below it would be lost.'], ['One side below it', 'that side moves up one place', 'That works only with exactly one side.'], ['Both sides below it', 'the next larger value takes its place', 'Nobody has to look for a stand-in here.']], extra: [['all entries are hung up again', 'A million moves to get rid of one.']], nudge: 'Start with the box that has nothing below it.', aha: 'Three cases, and never more than one walk down. The rest of the million stays put.' },
          (r) => {
            const t = grow(r, 9); if (!t) return null; let s = t.kids[0][1] ?? null; if (s === null) return null; while (t.kids[s].length && t.kids[s][0] !== null) s = t.kids[s][0]; const want = pre(t.kids, s).slice(1); if (!want.length || want.length > 2) return null; const x = t.v[s];
            return { kind: 'mark', from: 'Marisol, review', goal: 'Which numbers disappear by mistake?', say: `To delete the ${t.v[0]}, it copies the ${x} to the top. Then it cuts off the old ${x} with all that hangs on it.`, pic: { type: 'tree', nodes: t.v.map((n, i) => (i === 0 ? { t: String(n), fill: 'butter' } : i === s ? { t: String(n), fill: 'sky' } : String(n))), kids: t.kids }, want, fills: ['rose'], miss: Object.fromEntries(seq(9).map((i) => [i, i === s ? 'This one should go. Its copy sits on top.' : i === 0 ? 'That one was meant to go.' : want.includes(i) ? `It hangs on the old ${x}.` : 'It does not hang on the part that is cut off. It stays.'])), nudge: `What hangs below the ${x}?`, aha: `The old ${x} had something on its right. That side has to move up, not vanish.` };
          },
        ],
      },
      {
        term: 'Validate Binary Search Tree', idea: 'A tree is a search tree only if every value fits all the boxes above it, not only the one directly above. So walk down with two limits, and let every box on the way make them tighter.',
        formula: 'lower limit < value < upper limit', use: 'Nested rules, price bands, permissions: a rule deep inside is bound by everything around it.',
        breaks: 'Equal values slip through or are refused by surprise. Decide whether they are allowed, and on which side they hang.',
        steps: [
          (r) => {
            const t = grow(r, 8); if (!t) return null; const m = r.pick(seq(8).filter((i) => !t.kids[i].length && above(t.kids, i).length > 1) .concat([-1])); if (m < 0) return null; const up = above(t.kids, m), p = up[0], right = t.kids[p][1] === m, x = r.int(11, 94); if (t.v.includes(x) || (x > t.v[p]) !== right) return null;
            const turn = up.slice().reverse().find((a) => { const goes = t.kids[a][0] !== null && pre(t.kids, t.kids[a][0]).includes(m) ? 'left' : 'right'; return (x < t.v[a] ? 'left' : 'right') !== goes; }); if (turn === undefined) return null; const v = t.v.map((n, i) => (i === m ? x : n));
            return { kind: 'trace', goal: 'One number can never be found by searching. Tap it.', say: 'A search starts at the top. Smaller goes left, larger goes right.', pic: { type: 'tree', nodes: v.map(String), kids: t.kids }, path: [m], tempting: p, no: 'Follow the signs from the top. You do get there.', nudge: 'Compare with all boxes above it, not only with the next one.', aha: `${x} fits under ${v[p]}. But at ${v[turn]} a search for ${x} turns the other way.` };
          },
          (r) => {
            const a = 5 * r.int(3, 7), m = a + 5 * r.int(3, 6), b = m + 5 * r.int(2, 6), want = [`under ${a}`, `${a} to ${m}`, `${m} to ${b}`, `over ${b}`], x = [String(m), String(a), String(b)].map((t) => ({ t, fill: 'sky' }));
            return { kind: 'fill', goal: 'Which numbers may hang at each free place?', say: 'Smaller goes left, larger goes right. That holds for everything further down as well.', pic: { type: 'tree', size: 58, nodes: [...x, '', '', '', ''], kids: [[1, 2], [3, 4], [5, 6], [], [], [], []] }, slots: [3, 4, 5, 6], want: Object.fromEntries(want.map((t, i) => [i + 3, t])), tray: r.shuffle([...want, `over ${a}`, `under ${b}`]), miss: { 3: `Left of ${a}. Is there a lower limit?`, 4: `Larger than ${a}, and still on the left of ${m}.`, 5: `Smaller than ${b}, and still on the right of ${m}.`, 6: `Right of ${b}. Is there an upper limit?` }, no: 'Check it against both boxes on the way up.', nudge: 'Come down from the top and collect what each box allows.', aha: `Right of ${a} means ${a} to ${m}, not everything over ${a}. Limits add up on the way down.` };
          },
          { kind: 'trace', from: 'Leila, ticket desk', goal: 'One of these prices can never be charged. Tap it.', say: 'Our price rules grew over the years. Somebody says that one of them is dead.', pic: { type: 'tokens', lines: ['if (age < 40) {', "  if (age < 18) ⟦a:return 'A'⟧", "  if (age > 65) ⟦b:return 'B'⟧", "  ⟦c:return 'C'⟧", '}', "if (age < 65) ⟦d:return 'D'⟧", "⟦e:return 'E'⟧"] }, path: ['b'], tempting: 'c', miss: { a: 'A guest of 12 pays this one.', c: 'A guest of 30 pays this one.', d: 'A guest of 50 pays this one.', e: 'A guest of 70 pays this one.' }, nudge: 'Which ages are still possible inside the first block?', aha: 'Inside "under 40" nobody is over 65. A limit from above holds for everything nested in it.' },
          { kind: 'choose', from: 'Petra, review', goal: 'What belongs in place of A and B?', say: 'Every value must be larger than lo and smaller than hi. Each side gets its own limits.', pic: { type: 'code', lines: ['const ok = (n, lo, hi) => !n ||', '  (lo < n.v && n.v < hi &&', '   ok(n.left, lo, A) &&', '   ok(n.right, B, hi))'] }, mono: true, right: 'A = n.v, B = n.v', wrong: [['A = hi, B = lo', 'Only the limits from above. This box would have no say.'], ['A = n.left.v, B = n.right.v', 'No value can be its own limit. And it may not even exist.'], ['A = lo, B = hi', 'Nothing fits between lo and lo.']], nudge: 'Going left, which of the two limits gets tighter?', aha: 'On the left this box becomes the upper limit, on the right the lower one.' },
        ],
      },
      {
        term: 'Kth Smallest Element in a BST', idea: 'Read a search tree in this order: the left side, the box itself, the right side. Then the values come out sorted. So the k-th smallest is the k-th one you meet, and you can stop there.',
        formula: 'left, me, right = sorted', use: 'Every sorted listing from an index: the database walks through the tree in exactly this order.',
        breaks: 'It reads the whole tree to give you the first three values. Check that the walk really stops once the count is reached.',
        steps: [
          (r) => {
            const n = r.int(5, 6), t = grow(r, n, 3); if (!t) return null; const sorted = t.v.slice().sort((a, b) => a - b);
            return { kind: 'fill', goal: 'In which order do they land, from left to right?', say: 'Smaller hangs left, larger hangs right. Now all strings break, and every number drops straight down.', pic: { type: 'group', way: 'down', share: [5, 2], pics: [{ type: 'tree', nodes: t.v.map(String), kids: t.kids, size: 38 }, { type: 'row', items: seq(n).map(() => ''), max: 48, touch: true }] }, slots: seq(n), want: Object.fromEntries(sorted.map((x, i) => [i, x])), tray: r.shuffle(t.v), no: 'Of those still hanging, which one is furthest to the left?', nudge: 'Which number hangs furthest to the left?', aha: 'Sorted, and nobody sorted anything. The tree had the order in it all the time.' };
          },
          (r) => {
            const t = grow(r, 8); if (!t) return null; const k = r.int(4, 5), path = G.inorder(t.kids).slice(0, k);
            return { kind: 'trace', goal: `The numbers are covered. Tap the ${k} smallest, smallest first.`, say: 'All you know: below each box, smaller ones hang left and larger ones hang right.', pic: { type: 'tree', nodes: seq(8).map(() => ''), kids: t.kids }, path, looks: seq(k + 1).map((q) => ({ labels: Object.fromEntries(path.slice(0, q).map((i) => [i, String(t.v[i])])) })), no: 'There is a smaller one that you have not tapped yet.', nudge: 'From the top, keep going left until there is no left.', aha: `Left side, the box, right side. At number ${k} you stop, and the rest stays covered.` };
          },
          (r) => {
            const size = r.pick([20, 25, 50]), p = r.int(6, 40), ans = (p - 1) * size;
            return { kind: 'pad', from: 'Ingrid, web shop', goal: `How many entries are passed before page ${p} begins?`, say: `Sorted by price, ${size} on a page. The index is a search tree, and the database walks it from the cheapest on. Late pages are slow.`, answer: ans, traps: [[p * size, `Page ${p} itself does not count yet.`], [p - 1, `Those are pages. Each of them holds ${size} entries.`]], nudge: 'How many full pages lie before it?', aha: `${ans} entries read and thrown away. "Continue after the last price seen" goes straight there.` };
          },
          (r) => {
            const t = grow(r, 9); if (!t) return null; const size = seq(9).map((i) => pre(t.kids, i).length), o = G.inorder(t.kids), at = r.int(2, 8), goal = o[at], path = [goal, ...above(t.kids, goal)].reverse(); if (path.length < 3) return null; const moves = path.slice(1).map((c, i) => t.kids[path[i]].indexOf(c)); if (!moves.includes(1)) return null;
            return { kind: 'trace', goal: `Find number ${at + 1}, counted from the smallest. Skip what you can.`, say: 'A search tree with covered values. Each box shows how many boxes are in its branch, itself included. Start at the top.', pic: { type: 'tree', nodes: size.map(String), kids: t.kids }, path, no: 'Count the whole left side, then the box. Is your number reached?', nudge: 'How many are in the left side of the top box?', aha: `${path.length} taps for number ${at + 1}. A left side that is too small is skipped whole and subtracted.` };
          },
        ],
      },
      {
        term: 'Construct Tree from Preorder and Inorder', idea: 'Preorder names a top before everything below it. Inorder goes from left to right. The first name in preorder is the top. Its place in inorder cuts the rest into a left and a right side. Then the same again for each side.',
        formula: 'first of preorder cuts inorder in two', use: 'Restoring a structure from logs or lists: ask which facts together leave only one possible tree.',
        breaks: 'Two equal values make it unclear where to cut. Give each box an id of its own before you flatten the tree.',
        steps: [
          (r) => {
            const n = r.int(6, 8), names = r.sample(L, n), k = r.int(2, n - 3), T = names[k];
            return { kind: 'mark', goal: `${T} was the top of the tree. Mark all from its left side.`, say: 'The tree was pressed flat for the photo. Everybody kept their place from left to right.', pic: { type: 'row', items: names.map((t, i) => (i === k ? { t, fill: 'butter' } : t)), max: 44 }, want: seq(k), miss: Object.fromEntries(seq(n).map((i) => [i, i === k ? 'That is the top itself.' : i < k ? `In the photo it stands left of ${T}.` : `In the photo it stands right of ${T}, so it hung there too.`])), nudge: `The photo falls into two parts at ${T}.`, aha: `One name cuts the photo in two: ${k} from the left side, ${n - 1 - k} from the right.` };
          },
          (r) => {
            const t = grow(r, 7); if (!t) return null; const name = r.sample(L, 7), P = pre(t.kids).map((i) => name[i]), O = G.inorder(t.kids).map((i) => name[i]), at = O.indexOf(P[0]), left = O.slice(0, at), right = O.slice(at + 1); if (left.length < 2 || right.length < 2) return null; const tl = P[1], tr = P[1 + left.length]; if (tl === left[0] && tr === right[0]) return null;
            const tray = [...new Set([P[0], left.join(' '), right.join(' '), tl, tr, left[0], right[0], O[0]])]; if (tray.length > 9) return null;
            return { kind: 'fill', goal: 'Rebuild the tree from these two lists.', say: `Each top before those below it: ${P.join(' ')}. Pressed flat, left to right: ${O.join(' ')}.`, pic: { type: 'grid', head: ['left side', 'top of all', 'right side'], side: ['who', 'top'], cells: [['', '', ''], ['', null, '']], wide: 98, max: 48 }, slots: [1, 0, 2, 3, 5], want: { 1: P[0], 0: left.join(' '), 2: right.join(' '), 3: tl, 5: tr }, tray: r.shuffle(tray), miss: { 1: 'Which list always begins with the top?', 0: 'In the flat list: who stands left of the top?', 2: 'In the flat list: who stands right of the top?', 3: 'Of those on the left, who comes first in the first list?', 5: 'Of those on the right, who comes first in the first list?' }, no: 'The first list tells you the top, the flat one tells you the sides.', nudge: 'The first list names each top before the ones below it.', aha: `${P[0]} is named first, so it is the top. It cuts the flat list in two, and the game starts again.` };
          },
          { kind: 'choose', from: 'Bao, outline app', goal: 'What else must the export keep?', say: 'The export holds only the rows, from top to bottom: Drinks, Tea, Green, Coffee, Cake. Nobody can tell what belonged under what.', right: 'How far in each row stood', wrong: [['The same rows sorted by name', 'That says who comes first in the alphabet, not who sits under whom.'], ['When each row was written', 'A row can be moved long after it was written.'], ['How many rows there are', 'Five. They fit into many different outlines.']], nudge: 'What did you see on the screen that the list has lost?', aha: 'One order alone fits many trees. A second fact about each row settles it.' },
          { kind: 'trace', from: 'Stefan, review', goal: 'Right, but slow for 100,000 boxes. Tap the reason.', say: 'pre is the list with every top first. row is the list from left to right.', pic: { type: 'tokens', lines: ['const build = (lo, hi) => {', '  if (lo > hi) return null', '  const v = ⟦next:pre[i++]⟧', '  const at = ⟦find:row.indexOf(v)⟧', '  const l = ⟦left:build(lo, at - 1)⟧', '  const r = ⟦right:build(at + 1, hi)⟧', '  return ⟦make:{ v, l, r }⟧', '}'] }, path: ['find'], tempting: 'left', miss: { next: 'One step forward in a list. Nothing is cheaper.', left: 'Every box is built once. That is fair.', right: 'One call for each box, no more.', make: 'One small object for each box.' }, nudge: 'Which of them reads through a long list again and again?', aha: 'Every box searches the row from the start. Note all positions in a map once, then look up.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Old Oak: bigger questions about trees. What travels up, what travels down, and what must be written at an empty place.
(() => {
  const G = ODD.g, seq = (n) => [...Array(n).keys()], real = (k) => k.filter((c) => c !== null), tidy = (kids) => kids.map((k) => (real(k).length ? k : []));
  const deep = (kids, i = 0) => 1 + Math.max(0, ...real(kids[i]).map((c) => deep(kids, c)));
  const pre = (kids, i = 0) => [i, ...real(kids[i]).flatMap((c) => pre(kids, c))], post = (kids, i = 0) => [...real(kids[i]).flatMap((c) => post(kids, c)), i];
  const wide = (kids) => kids.reduce((s, k) => s + (k.length ? k.length - real(k).length : 1), 0);
  const shape = (r, n, floors = 4, most = 7) => { for (let k = 0; k < 80; k++) { const kids = tidy(G.searchTree(r.shuffle(seq(n))).kids); if (deep(kids) <= floors && wide(kids) <= most) return kids; } return null; };
  const above = (kids, i) => { const out = []; for (let x = i; x;) { x = kids.findIndex((k) => k.includes(x)); out.push(x); } return out; };
  const L = 'ABCDEFGHKLMNPRSTU'.split(''), sg = (v) => (v > 0 ? `+${v}` : `−${-v}`), unique = (a) => [...new Set(a)];
  // The tree as a line: the box, its left side, its right side, # for an empty place.
  const line = (kids, name, i = 0) => (i === null ? ['#'] : [name[i], ...line(kids, name, kids[i][0] ?? null), ...line(kids, name, kids[i][1] ?? null)]);
  ODD.set({
    id: 'bigtree',
    ideas: [
      {
        term: 'Binary Tree Maximum Path Sum', idea: 'The best path has one highest point. There it may use both sides. Further up, only one side can be passed on. A side that brings less than 0 is left out. One round from the bottom up tries every box as the highest point.',
        formula: 'at its highest box: value + left + right', use: 'The most profitable stretch in anything shaped like a tree: routes, river arms, cost centres.',
        breaks: 'The result is too large: both sides were passed upwards, so the path had a branch. Upwards goes the value plus the better side only.',
        steps: [
          (r) => {
            const a = seq(4).map(() => r.int(1, 7) * (r.chance(0.5) ? 1 : -1)), b = seq(4).map(() => r.int(1, 9) * (r.chance(0.5) ? 1 : -1)), best = a.map((x, i) => x + Math.max(0, b[i])), want = seq(4).filter((i) => best[i] > 0).map((i) => i + 1); if (best.includes(0) || want.length < 2 || want.length > 3 || !want.some((i) => a[i - 1] < 0) || !want.some((i) => a[i - 1] + b[i - 1] <= 0)) return null;
            return { kind: 'mark', goal: 'Which branches are worth a trip? Mark their first box.', say: 'Plus is nuts found, minus is nuts lost to the neighbours. The bird may stop after any box.', pic: { type: 'tree', nodes: [{ art: 'bird', fill: 'butter' }, ...a.map(sg), ...b.map(sg)], kids: [[1, 2, 3, 4], [5], [6], [7], [8], [], [], [], []] }, want, miss: Object.fromEntries(seq(9).map((i) => [i, !i ? 'The bird sits there already.' : i > 4 ? 'You mark the first box of a branch, right below the bird.' : want.includes(i) ? 'One of its two stretches brings nuts home.' : 'However far it goes here, it loses nuts.'])), nudge: 'For each branch: what is the best stretch, one box or two?', aha: 'A branch that can only lose counts as nothing. You leave it out.' };
          },
          (r) => {
            const kids = shape(r, 6, 3, 5); if (!kids) return null; const v = r.sample([-7, -6, -5, -4, -3, -2, 1, 2, 3, 4, 5, 6, 7, 8, 9], 6), best = []; let cut = false; post(kids).forEach((i) => { const under = Math.max(...real(kids[i]).map((c) => best[c]), -99); if (under > -99 && under < 0) cut = true; best[i] = v[i] + Math.max(0, under); }); if (!cut || best.includes(0) || best[0] < 1 || v.filter((x) => x < 0).length > 3) return null;
            const slip = post(kids).filter((i) => kids[i].length).map((i) => v[i] + real(kids[i]).reduce((s, c) => s + best[c], 0)), tray = unique([...best, ...slip]).slice(0, 9).sort((x, y) => x - y);
            return { kind: 'fill', goal: 'What is the best haul from each box, going down only?', say: 'The small number is what the box itself gives. Add the better side below it, or none if both only lose.', pic: { type: 'tree', size: 40, nodes: v.map((x) => ({ t: '', under: sg(x) })), kids }, slots: post(kids), want: Object.fromEntries(best.map((x, i) => [i, x])), tray, reuse: true, no: 'Its own number, plus the better side below if that is above 0.', nudge: 'Start at the tips. There is nothing below them.', aha: `${best[0]} is the most you can bring home from the top. Each box asked only the ones right below.` };
          },
          (r) => {
            const kids = shape(r, 7, 4, 6); if (!kids) return null; const v = r.sample([-9, -8, -6, -5, -4, -3, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 7), down = [], turn = []; post(kids).forEach((i) => { const s = real(kids[i]).map((c) => Math.max(0, down[c])); down[i] = v[i] + Math.max(0, ...s); turn[i] = v[i] + s.reduce((x, y) => x + y, 0); }); const best = Math.max(...turn), at = seq(7).filter((i) => turn[i] === best), all = v.reduce((x, y) => x + y, 0), single = Math.max(...v); if (at.length > 1 || v.filter((x) => x < 0).length < 2 || best === single || at[0] === 0) return null;
            const traps = [[down[0], 'That walk starts at the top. It may start anywhere.'], [turn[0], 'That walk goes through the top. The best one does not.'], [all, 'All stalls together. One walk cannot branch.'], [single, 'That is one stall alone. A longer walk collects more.']].filter((t, i, a) => t[0] > 0 && t[0] !== best && a.findIndex((u) => u[0] === t[0]) === i); if (traps.length < 2) return null;
            return { kind: 'pad', from: 'Nkechi, city events', goal: 'What is the most that one walk can collect?', say: 'The tin goes from stall to stall along the lines, no stall twice. It starts and ends where you like. Minus means it costs us.', pic: { type: 'tree', nodes: v.map(sg), kids }, answer: best, traps, nudge: 'Every walk has one highest box. Try each of them.', aha: `${best}, and the highest box of that walk is the ${sg(v[at[0]])}. The top has no part in it.` };
          },
          { kind: 'trace', from: 'Oskar, review', goal: 'With nothing but losses it answers 0. Tap what lets it cheat.', say: 'The walk must hold at least one box. If the best box is a −3, the answer is −3.', pic: { type: 'tokens', lines: ['let best = ⟦zero:0⟧', 'const down = (n) => {', '  if (!n) return ⟦nil:0⟧', '  const l = max(⟦cut:0⟧, down(n.left))', '  const r = max(0, down(n.right))', '  best = max(best, ⟦turn:n.v + l + r⟧)', '  return n.v + ⟦up:max(l, r)⟧', '}'] }, path: ['zero'], tempting: 'cut', miss: { nil: 'Below a tip there is nothing to gain. Fine.', cut: 'A side that only loses is left out. Fine.', turn: 'A walk may turn here and use both sides. Fine.', up: 'Going up, only one side can come along. Fine.' }, nudge: 'Every box loses something. What is still larger than all of them?', aha: 'With best at 0, "no walk at all" always wins. Start with -Infinity.' },
        ],
      },
      {
        term: 'Serialize and Deserialize Binary Tree', idea: 'Write a tree as one line: the box, then its left side, then its right side, with a sign for each empty place. Reading goes in the same order: take the next entry, and if it is a box, read its two sides.',
        formula: 'n boxes need n + 1 empty signs', use: 'Saving a nested structure to a file, sending it over the network, copying it: whenever a tree has to pass through a line of text.',
        breaks: 'The tree comes back in another shape. Either empty places were not written, or writer and reader take the sides in different orders.',
        steps: [
          { kind: 'choose', from: 'Ruth, family album', goal: 'What was missing on the phone?', say: 'Everybody in my tree has a left and a right place below. I read it out, top, left, right: Ada, Ben, Cem. My cousin drew another tree.', right: 'A word for every empty place', wrong: [['The number of people in it', 'Three. They fit into five different trees.'], ['A slower and clearer voice', 'Slow and clear, and still five possible trees.'], ['Starting with the last one', 'Another order, the same doubt.']], nudge: 'Is Cem below Ben, or below Ada?', aha: 'Say "nobody" at each empty place, and only one tree fits.' },
          (r) => {
            const kids = shape(r, 4, 3, 4); if (!kids) return null; const name = r.sample(L, 4), t = line(kids, name);
            return { kind: 'fill', goal: 'Write the tree down as one line.', say: 'The box, then its whole left side, then its right side. Write # for each empty place.', pic: { type: 'group', way: 'down', share: [3, 1], pics: [{ type: 'tree', size: 38, nodes: name, kids }, { type: 'row', items: t.map(() => ''), max: 38, touch: true }] }, slots: seq(9), want: Object.fromEntries(t.map((x, i) => [i, x])), tray: [...name.slice().sort(), '#'], reuse: true, no: 'Finish the left side, with its empty places, before you go right.', nudge: 'A box with nothing below it still has two empty places.', aha: '4 boxes, 5 empty places. It is always one more, so the line has 9 entries.' };
          },
          (r) => {
            const list = [], open = []; for (let k = 0; k < 6; k++) { const n = r.int(2, 3), kids = shape(r, n, 3, 4); if (!kids) return null; const t = line(kids, r.sample(L, n)), cut = r.pick([0, 0, 1, 2]); list.push(t.slice(0, t.length - cut).join(' ')); open.push(cut); } const want = seq(6).filter((i) => !open[i]); if (want.length < 2 || want.length > 4 || new Set(list).size < 6) return null;
            return { kind: 'mark', from: 'Farid, sync', goal: 'Which of these trees arrived whole?', say: 'Each letter opens two places below it. A # fills a place with nothing. Some messages were cut off at the end.', pic: { type: 'grid', cells: [0, 2, 4].map((i) => [list[i], list[i + 1]]), wide: 150, max: 58 }, want, fills: ['sage'], miss: Object.fromEntries(seq(6).map((i) => [i, !open[i] ? 'Count again. Every open place gets filled.' : open[i] === 1 ? 'One place is still open at the end.' : 'Two places are still open at the end.'])), nudge: 'Start with one open place. A letter: one more. A #: one less.', aha: 'When the last open place is filled, the tree is whole. No length is needed.' };
          },
          { kind: 'choose', from: 'Vera, import', goal: 'Which name breaks the file?', say: 'We save the tree as one line: the names with commas between them, and a # wherever a place is empty.', right: 'Lee, Ann', wrong: [['#1 Dad', 'Only a # on its own means empty. This entry is longer.'], ["O'Brien", 'An apostrophe cuts nothing here.'], ['Anne-Marie', 'A hyphen cuts nothing here.']], nudge: 'Which one looks like two entries when the line is cut up again?', aha: 'One name became two, and all after it slid along. Escape it, or let JSON do the quoting.' },
        ],
      },
      {
        term: 'Construct Quad Tree', idea: 'Cut a square picture into four quarters. A quarter with one colour is finished and becomes one box. A mixed one is cut in four again. Large plain areas cost one box, details cost many.',
        formula: 'plain: stop. mixed: four more boxes', use: 'Map tiles, simple image formats, finding what is near a point on a map or in a game world.',
        breaks: 'Quarters end up in the wrong corner. Fix the order once, such as top left, top right, bottom left, bottom right, for writing and for reading.',
        steps: [
          (r) => {
            const bits = seq(4).map(() => (r.chance(0.5) ? seq(4).map(() => r.int(0, 1)) : Array(4).fill(r.int(0, 1)))), mixed = bits.filter((q) => new Set(q).size > 1).length; if (mixed < 1 || mixed > 3) return null; const ans = 4 + 3 * mixed, cell = (y, x) => bits[(y > 1 ? 2 : 0) + (x > 1 ? 1 : 0)][(y % 2) * 2 + x % 2];
            return { kind: 'pad', goal: 'How many slabs do you order for this floor?', say: 'Look at the four quarters. One colour: one big slab. Mixed: four small ones.', pic: { type: 'grid', max: 52, cells: seq(4).map((y) => seq(4).map((x) => (cell(y, x) ? { t: '•', fill: 'sky' } : { t: '', fill: 'butter' }))) }, answer: ans, traps: [[16, 'That is tile by tile. The plain quarters are cheaper.'], [4 * mixed, 'The plain quarters need a slab too.'], [4 + 4 * mixed, 'A mixed quarter gets four small slabs and no big one.'], [4, 'Four would do if every quarter had one colour.']].filter((t, i, a) => a.findIndex((u) => u[0] === t[0]) === i), nudge: 'One quarter at a time: plain or mixed?', aha: `${ans} instead of 16. The plain parts are cheap, only the busy ones cost.` };
          },
          (r) => {
            const m = r.int(0, 3), bits = seq(4).map((q) => (q === m ? seq(4).map(() => r.int(0, 1)) : Array(4).fill(r.int(0, 1)))); if (new Set(bits[m]).size < 2) return null; const cell = (y, x) => bits[(y > 1 ? 2 : 0) + (x > 1 ? 1 : 0)][(y % 2) * 2 + x % 2], want = {}; seq(4).forEach((q) => { want[q] = q === m ? 'mix' : String(bits[q][0]); want[q + 4] = String(bits[m][q]); });
            return { kind: 'fill', goal: 'Write the whole picture down in two lines.', say: 'Upper line: the four quarters, each as 0, 1 or mix. Lower line: the mixed quarter, cut in four again. TL is top left, BR is bottom right.', pic: { type: 'group', way: 'across', share: [2, 3], pics: [{ type: 'grid', max: 36, gap: 2, cells: seq(4).map((y) => seq(4).map((x) => ({ t: String(cell(y, x)), fill: cell(y, x) ? 'sky' : 'paper' }))) }, { type: 'grid', touch: true, max: 44, head: ['TL', 'TR', 'BL', 'BR'], side: ['all', 'mix'], cells: [['', '', '', ''], ['', '', '', '']] }] }, slots: seq(8), want, tray: ['0', '1', 'mix'], reuse: true, no: 'Look at that piece alone. Is it all 0, all 1, or both?', nudge: 'Which of the four quarters holds both numbers?', aha: '16 squares became 9 pieces: the whole, its four quarters, and four small ones.' };
          },
          { kind: 'choose', from: 'Yusuf, sea charts', goal: 'How would you store the chart?', say: '4,096 by 4,096 points, nearly all plain blue, a few islands. The app often asks: what colour is this point?', right: 'Cut it in four until each piece has one colour', wrong: [['Store the colour of every single point', 'It works, and says "blue" over 16 million times.'], ['Store only the islands, as long lists of points', 'Short. But for each question you search all the lists.'], ['Shrink the picture until it is small enough', 'Then the smallest island is gone. Ships notice.']], nudge: 'How would you describe the open sea in one word?', aha: 'Plain areas end early. You pay for detail only where there is detail.' },
          (r) => {
            const k = r.int(1, 3), n = 2 ** k, cells = n * n, sum = (4 ** (k + 1) - 1) / 3, odd = r.int(0, 1), hue = r.pick(['sky', 'sage', 'lilac', 'peach']);
            return { kind: 'pad', from: 'Anouk, review', goal: 'How many boxes does the tree for this board have?', say: 'Cut in four until each piece has one colour. Every piece on the way is a box, and so is the whole board.', pic: { type: 'grid', max: 60, cells: seq(n).map((y) => seq(n).map((x) => ((x + y + odd) % 2 ? { t: '', fill: hue } : ''))) }, answer: sum, traps: [[cells, 'Those are the squares. The larger pieces above them are boxes too.'], [sum - 1, 'The whole board is a box as well.']].filter((t, i) => !i || t[0] !== cells), nudge: 'Count floor by floor. Every cut makes four out of one.', aha: `${sum} boxes for ${cells} squares. Without plain areas the tree costs more than the picture.` };
          },
        ],
      },
      {
        term: 'Path Sum', idea: 'Is there a way from the top to a leaf with exactly this sum? Take each value off on the way down and hand on only what is left. A leaf that brings it to 0 means yes.',
        formula: 'rest for both sides = rest − value', use: 'Budgets, chains of options, the time left along a chain of calls: pass down what remains instead of collecting sums.',
        breaks: 'It gives up too early when values can be negative. A rest below 0 can still come back to 0.',
        steps: [
          (r) => {
            const kids = shape(r, 8); if (!kids) return null; const v = seq(8).map(() => r.int(1, 9)), exits = seq(8).filter((i) => !kids[i].length), sum = (i) => v[i] + above(kids, i).reduce((s, a) => s + v[a], 0), e = r.pick(exits), T = sum(e), path = [e, ...above(kids, e)].reverse(); if (exits.length < 3 || path.length < 3 || exits.filter((i) => sum(i) === T).length > 1) return null;
            return { kind: 'trace', goal: `Spend exactly ${T} on your way from the top to an exit.`, say: 'Each box costs its number. An exit is a box with nothing below it.', pic: { type: 'tree', nodes: v.map(String), kids }, path, no: `This box is not on the way that costs ${T}.`, nudge: `Add up as you go. Which exit makes it ${T}?`, aha: `${path.map((i) => v[i]).join(' + ')} = ${T}. All the other exits cost something else.` };
          },
          (r) => {
            const kids = shape(r, 6, 3, 5); if (!kids) return null; const v = seq(6).map(() => r.int(2, 9)), sum = (i) => v[i] + above(kids, i).reduce((s, a) => s + v[a], 0), sums = seq(6).map(sum), T = Math.max(...sums); if (sums.filter((x) => x === T).length > 1 || seq(6).filter((i) => !kids[i].length).length < 2) return null; const rest = sums.map((x) => T - x), tray = unique([...rest, ...v.map((x) => T - x)]).slice(0, 9).sort((a, b) => a - b);
            return { kind: 'fill', goal: `You start with ${T}. How much is left after each box?`, say: 'The small number is what the box costs. You go down from the top.', pic: { type: 'tree', size: 40, nodes: v.map((x) => ({ t: '', under: String(x) })), kids }, slots: pre(kids), want: Object.fromEntries(rest.map((x, i) => [i, x])), tray, reuse: true, no: 'Take what was left in the box above, minus the cost of this one.', nudge: `At the top it is ${T} minus ${v[0]}.`, aha: `One exit shows 0, so that way costs exactly ${T}. Nobody had to remember a sum.` };
          },
          (r) => {
            const kids = shape(r, 10); if (!kids) return null; const v = seq(10).map(() => r.int(1, 6)), sums = seq(10).map((i) => v[i] + above(kids, i).reduce((s, a) => s + v[a], 0)), ends = seq(10).filter((i) => !kids[i].length), T = r.pick(sums), full = ends.filter((i) => sums[i] === T).length, half = seq(10).filter((i) => kids[i].length && sums[i] === T).length; if (full < 1 || half < 1 || full > 3 || new Set([full, half, full + half, ends.length]).size < 4 - (full === half ? 1 : 0)) return null;
            return { kind: 'pad', from: 'Thandi, bike shop', goal: `How many finished bikes cost exactly ${T}?`, say: 'Customers choose part after part, from the top down. A bike is finished when no choice is left. The numbers are prices.', pic: { type: 'tree', nodes: v.map(String), kids }, answer: full, traps: [[full + half, 'You counted a sum that fits half-way. There are still parts to choose below it.'], [ends.length, `Those are all finished bikes. Which of them cost ${T}?`]], nudge: 'Add up from the top to each box with nothing below it.', aha: `${full} of ${ends.length} finished bikes. A sum that fits half-way down is not a bike yet.` };
          },
          { kind: 'trace', from: 'Kaito, review', goal: 'It says yes for 5, but no way costs 5. Tap the reason.', say: 'The top costs 5. One box hangs below it and costs 3. So the only full way costs 8.', pic: { type: 'tokens', lines: ['const hit = (n, rest) => {', '  if (!n) return ⟦nil:rest === 0⟧', '  const now = ⟦sub:rest - n.v⟧', '  return ⟦l:hit(n.left, now)⟧', '    ⟦or:||⟧ ⟦r:hit(n.right, now)⟧', '}'] }, path: ['nil'], tempting: 'sub', miss: { sub: '5 minus 5 is 0. The sum is right.', l: 'It has to ask the left side. Fine.', or: 'One good way is enough. Fine.', r: 'It has to ask the right side as well. Fine.' }, nudge: 'The top has one empty side. What is answered there?', aha: 'An empty place is not the end of a way. Check for 0 at a box with nothing below it.' },
        ],
      },
      {
        term: 'Lowest Common Ancestor (Binary Tree)', idea: 'Each box asks its two sides whether they have seen one of the two. If both sides report something, this box is the meeting place. If only one does, its report is handed up unchanged.',
        formula: 'a report from both sides: here', use: 'Which manager two people share, where two file paths part, which section of a document holds two notes.',
        breaks: 'It mixes up two boxes that hold equal values. Compare the boxes themselves, not what is written on them.',
        steps: [
          (r) => {
            const kids = shape(r, 9); if (!kids) return null; const [a, b] = r.sample(seq(9), 2), ua = above(kids, a), ub = above(kids, b), both = ua.filter((i) => ub.includes(i)); if (ua.includes(b) || ub.includes(a) || both.length < 2) return null; const mail = { art: 'letter', fill: 'sky' };
            return { kind: 'mark', goal: 'Mark every box that both letters pass.', say: 'Two letters start in the blue boxes and go up to the top, floor by floor.', pic: { type: 'tree', nodes: seq(9).map((i) => (i === a || i === b ? mail : '')), kids }, want: both, miss: Object.fromEntries(seq(9).map((i) => [i, i === a || i === b ? 'Only one letter starts here.' : both.includes(i) ? 'Both letters come through here.' : ua.includes(i) || ub.includes(i) ? 'Only one of the letters comes through here.' : 'No letter comes through here.'])), nudge: 'Follow each letter up by itself, then compare.', aha: `${both.length} boxes in common. From the first one on, the letters travel together.` };
          },
          (r) => {
            const n = r.int(6, 7), kids = shape(r, n, 3); if (!kids) return null; const [a, b] = r.sample(seq(n), 2), ua = above(kids, a), ub = above(kids, b); if (ua.includes(b) || ub.includes(a)) return null; const count = seq(n).map((i) => pre(kids, i).filter((x) => x === a || x === b).length);
            return { kind: 'fill', goal: 'How many of the two blue boxes are in the branch of each box?', say: 'A branch is the box itself with everything below it. Work from the bottom up.', pic: { type: 'tree', size: 40, nodes: seq(n).map((i) => (i === a || i === b ? { t: '', fill: 'sky', under: 'blue' } : '')), kids }, slots: post(kids), want: Object.fromEntries(count.map((x, i) => [i, x])), tray: [0, 1, 2], reuse: true, no: 'Add what its two sides say, plus one if the box is blue.', nudge: 'Start at the tips: 1 if it is blue, otherwise 0.', aha: 'The lowest box that says 2 is the place where their ways meet.' };
          },
          { kind: 'trace', from: 'Malik, app team', goal: 'Tap the lowest part that can own the search text.', say: 'Find and Card both need the search text. A part can hand things down only to what hangs below it.', pic: { type: 'tree', size: 50, nodes: ['App', 'Nav', 'Shop', 'Logo', 'Menu', { t: 'Find', fill: 'sky' }, 'List', { t: 'Card', fill: 'sky' }, 'Page'], kids: [[1, 2], [3, 4], [5, 6], [], [], [], [7, 8], [], []] }, path: [2], tempting: 0, miss: { 0: 'It works. But then each typed letter concerns the Nav as well.', 1: 'Neither of the two hangs below Nav.', 3: 'Nothing hangs below Logo.', 4: 'Nothing hangs below Menu.', 5: 'Card does not hang below Find.', 6: 'Find does not hang below List.', 7: 'Find does not hang below Card.', 8: 'Nothing hangs below Page.' }, nudge: 'Both blue parts have to hang below it.', aha: 'The nearest box above both: high enough for the two, low enough to leave the rest alone.' },
          { kind: 'choose', from: 'Ulla, review', goal: 'When does the answer mislead?', say: 'On the way down it stops at the first of the two that it meets and reports that one up. If only one report arrives, that is the answer.', right: 'The other one is not in the tree at all', wrong: [['The other one hangs somewhere below the first', 'Then the first one is the meeting place itself. Right answer.'], ['Both of them hang under the same box', 'Then two reports arrive, and that box is the answer.'], ['One of the two is the top itself', 'Then the top is the answer, and that is what it says.']], nudge: 'It never looks below the first one. What would it not notice?', aha: 'One report means "the other is below" or "there is no other". Check first that both exist.' },
        ],
      },
    ],
  });
})();
})();
