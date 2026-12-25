// Top Shelf
(() => {
// Top Table: the best few, without putting everybody in order.
(() => {
  const seq = (n) => [...Array(n).keys()], unique = (a) => [...new Set(a)], up = (a) => a.slice().sort((x, y) => x - y), nth = (n) => `${n}${['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th'}`;
  ODD.set({
    id: 'toptable',
    ideas: [
      {
        term: 'Kth Largest Element in a Stream', idea: 'Keep only the k best values seen so far. The weakest of them is the gatekeeper: a new value is compared with that one alone. A heap is a pile that always has its gatekeeper on top.',
        formula: 'k places, about log₂ k steps for each value', use: 'High scores, alerts on the worst cases, trending topics: lists that never end but must be right at any moment.',
        breaks: 'It fails in the first minutes, while fewer than k values have come in. Decide what to show until the table is full.',
        steps: [
          (r) => {
            const s = r.sample(seq(60).map((i) => i + 30), 4), low = Math.min(...s), top = Math.max(...s), x = r.int(low + 2, top - 1); if (s.includes(x) || low + 2 > top - 1) return null;
            return { kind: 'trace', goal: `A guest with ${x} points walks in. Tap the one who must worry.`, say: 'The top table has four chairs, for the four best so far.', pic: { type: 'row', items: s.map((n) => ({ art: 'chair', t: String(n) })), max: 76 }, path: [s.indexOf(low)], tempting: s.indexOf(top), no: 'Somebody at this table has fewer points.', nudge: 'Who would be the first to lose the chair?', aha: `Only the ${low} is compared with the newcomer. The other three do not even look up.` };
          },
          (r) => {
            const s = r.sample(seq(60).map((i) => i + 12), 7), third = seq(7).map((i) => up(s.slice(0, i + 1)).reverse()[2] ?? null), ids = [9, 10, 11, 12, 13]; if (unique(third.slice(2)).length < 3 || unique(third.slice(2)).length > 4) return null;
            return { kind: 'fill', goal: 'After each guest: who is third best so far?', say: 'The guests come from left to right. The table has three chairs, so the third best is the one at risk.', pic: { type: 'grid', side: ['in', '3rd'], cells: [s.map((n) => ({ t: String(n), fill: 'sky' })), ['-', '-', '', '', '', '', '']], max: 46 }, slots: ids, want: Object.fromEntries(ids.map((id) => [id, third[id - 7]])), tray: up(s), reuse: true, miss: Object.fromEntries(ids.map((id) => [id, `Take the first ${id - 6} guests. Which is their third largest?`])), no: 'Put the guests so far in order and take the third from the top.', nudge: 'Of the first three guests, which has the fewest points?', aha: `It ends at ${third[6]} and never went down. Guests below the third best change nothing.` };
          },
          { kind: 'choose', from: 'Ayo, backend', goal: 'What does the machine keep?', say: '40 million requests a day. I want to know the 100 slowest, and there is very little memory.', right: 'The 100 slowest so far, with the fastest of them in front', wrong: [['All of them, sorted once at midnight when it is quiet', '40 million lines in memory, to use a hundred of them.'], ['The slowest request of each minute, 1,440 in all', 'One bad minute can hold half of the hundred.'], ['Every request that takes longer than two seconds', 'On a good day that is 3. On a bad day 3 million.']], nudge: 'With which one do you compare a new request?', aha: '100 places, and one comparison is enough for nearly all of the 40 million.' },
          { kind: 'trace', from: 'Signe, review', goal: 'It should keep the five best and keeps the five worst. Tap why.', say: 'Everybody sits down first. If it gets too full, somebody has to go.', pic: { type: 'tokens', lines: ['for (const x of ⟦all:scores⟧) {', '  ⟦push:heap.push(x)⟧', '  if (⟦size:heap.size > 5⟧)', '    ⟦pop:heap.removeLargest()⟧', '}', 'return ⟦end:heap⟧'] }, path: ['pop'], tempting: 'size', miss: { all: 'It does look at every score. Fine.', push: 'Everybody gets a chance. Fine.', size: 'Five chairs, so a sixth is one too many. Fine.', end: 'Whoever still sits there is the answer. Fine.' }, nudge: 'Six people, five chairs. Who has to leave?', aha: 'To keep the largest, throw out the smallest. So the smallest belongs on top of the heap.' },
        ],
      },
      {
        term: 'Last Stone Weight', idea: 'Again and again the two largest are taken out and their difference goes back in. A heap always has the largest on top and lets a new value in without putting all the others in order.',
        formula: 'each round: two out, at most one in', use: 'Schedulers, merging jobs, every loop that takes the most urgent item and may put something back.',
        breaks: 'It crashes at the end: the last round finds one item, or none. Handle both endings, one left and nothing left.',
        steps: [
          (r) => {
            const [b, a] = up(r.sample(seq(14).map((i) => i + 12), 2)), rest = r.sample(seq(b - 3).map((i) => i + 2), 4), d = a - b; if (rest.includes(d)) return null; const row = r.shuffle([...rest, d]), top = up(row).slice(-2), at = row.indexOf(d);
            return { kind: 'mark', goal: 'The two heaviest collide next. Mark them.', say: `The ${a} and the ${b} have collided. What is left of them, a ${d}, has rolled back to the others.`.replace(/\b([Aa]) (8|11)\b/g, '$1n $2'), pic: { type: 'row', items: row.map((n, i) => (i === at ? { art: 'marble', t: String(n), fill: 'butter' } : { art: 'marble', t: String(n) })), max: 64 }, want: top.map((n) => row.indexOf(n)), miss: Object.fromEntries(row.map((n, i) => [i, top.includes(n) ? 'At most one of the others is heavier than this one.' : i === at ? 'It is back in the game, but it is light now.' : 'Two others are heavier than this one.'])), nudge: 'Look at the whole row again, with the newcomer.', aha: 'After each collision the order is new. What is left can land anywhere in it.' };
          },
          (r) => {
            const s = r.sample(seq(18).map((i) => i + 2), 5), live = new Map(s.map((n, i) => [i, n])), path = [], looks = [{}], labels = {}, gone = []; let round = 0;
            while (live.size > 1) { const o = [...live].sort((x, y) => y[1] - x[1]); if (o.length > 2 && o[1][1] === o[2][1]) return null; const [p, q] = o; path.push([p[0], q[0]]); live.delete(p[0]); live.delete(q[0]); gone.push(p[0], q[0]); if (p[1] > q[1]) { live.set(5 + round, p[1] - q[1]); labels[5 + round] = String(p[1] - q[1]); round++; } looks.push(looks[looks.length - 1], { labels: { ...labels }, dims: gone.slice() }); } if (path.length < 3) return null; const left = [...live.values()][0];
            return { kind: 'trace', goal: 'Always collide the two heaviest. Tap them, pair by pair.', say: 'What is left of a pair drops into the lower row and plays on. Equal ones vanish.', pic: { type: 'grid', cells: [s.map((n) => ({ t: String(n), fill: 'sky' })), ['', '', '', '', null]], max: 58 }, path, looks, no: 'Look at both rows, at all that is still in play. Take the heaviest.', nudge: 'Both rows count. Which two are the heaviest right now?', aha: `${left ? `A ${left} is left`.replace(/A (8|11|18) /, 'An $1 ') : 'Nothing is left'}. Each round needed only the two largest, never the whole order.` };
          },
          { kind: 'choose', from: 'Paloma, trips app', goal: 'What finds the next pair fast?', say: 'Whoever owes most pays whoever is owed most. The rest of the larger amount goes back on its list. The club has 30,000 people.', right: 'Two heaps, one for each list', wrong: [['Both lists sorted once, then walked from the top', 'A rest belongs further down. After one payment the order is out of date.'], ['Both lists sorted again after every payment', 'Right each time, and 30,000 names are sorted because one changed.'], ['A look through all names for every payment', 'Up to 30,000 looks for a single pair.']], nudge: 'You need only the largest, and each time something comes back.', aha: 'Take out the largest, put a rest back in. That is what a heap is made for.' },
          (r) => {
            const n = 2 * r.int(6, 30);
            return { kind: 'pad', from: 'Eskil, review', goal: 'How many collisions can there be at most?', say: `The heap makes each round cheap. But how many rounds? ${n} marbles, and always the two heaviest collide until fewer than two are left.`, answer: n - 1, traps: [[n / 2, 'Only if both vanish every time. Often a smaller one comes back.'], [n, 'With one marble left, nobody can collide.'], [n * (n - 1) / 2, 'That is every possible pair. Each collision removes at least one marble.']], nudge: 'How many marbles fewer are there after a round, at the least?', aha: `Each round removes at least one, so ${n - 1} at most. Each costs only a few steps in the heap.` };
          },
        ],
      },
      {
        term: 'K Closest Points to Origin', idea: 'To find the k nearest points, compare squared distances. The root is not needed, because it does not change the order. And instead of sorting all points, hold on to the k best so far.',
        formula: 'compare x² + y², no root', use: 'Nearest shops, similar colours, similar texts: things become points, and near means alike.',
        breaks: 'On a map, degrees are not metres: away from the equator, a degree to the east is shorter than one to the north. Convert first.',
        steps: [
          (r) => {
            const spots = [{ x: r.int(2, 5), y: r.int(1, 4) }]; for (let k = 0; k < 200 && spots.length < 9; k++) { const p = { x: r.int(0, 7), y: r.int(0, 5) }; if (spots.every((q) => Math.hypot(p.x - q.x, p.y - q.y) > 1.3)) spots.push(p); } if (spots.length < 9) return null; const d = spots.map((p) => Math.hypot(p.x - spots[0].x, p.y - spots[0].y)), o = seq(9).slice(1).sort((a, b) => d[a] - d[b]); if (d[o[3]] - d[o[2]] < 0.75) return null;
            return { kind: 'mark', goal: 'Mark the three bikes nearest to your door.', say: 'As the crow flies. Fences are for other people.', pic: { type: 'net', keep: true, size: 40, links: [], spots: spots.map((p, i) => ({ ...p, art: i ? 'bike' : 'door', fill: i ? 'paper' : 'butter' })) }, want: o.slice(0, 3), miss: Object.fromEntries(seq(9).map((i) => [i, !i ? 'That is your door.' : o.indexOf(i) < 3 ? 'At most two bikes are nearer than this one.' : 'Three others are nearer.'])), nudge: 'Let a circle grow around the door. Which three does it touch first?', aha: 'You found the best three and never put all eight in order.' };
          },
          (r) => {
            const p = seq(4).map(() => [r.int(1, 7), r.int(1, 7)]), s = p.map(([x, y]) => x * x + y * y), names = ['A', 'B', 'C', 'D']; if (unique(s).length < 4 || p.some(([x, y]) => x === y)) return null; const near = s.indexOf(Math.min(...s)), tray = up(unique([...s, ...p.map(([x, y]) => (x + y) ** 2)])).slice(0, 9); if (s.some((x) => !tray.includes(x))) return null;
            return { kind: 'fill', goal: 'Square both steps and add them up. One number for each bike.', say: 'The steps are counted from your door. The further away, the larger the number.', pic: { type: 'table', cols: ['Bike', 'right', 'up', 'squares'], rows: p.map(([x, y], i) => [names[i], String(x), String(y), '']) }, slots: [3, 7, 11, 15], want: Object.fromEntries(s.map((x, i) => [i * 4 + 3, x])), tray, reuse: true, no: 'Square each step by itself, then add the two.', nudge: `For A: ${p[0][0]} times ${p[0][0]}, plus ${p[0][1]} times ${p[0][1]}.`, aha: `${names[near]} is nearest with ${s[near]}. A root would make all four smaller and change no order.` };
          },
          (r) => {
            const pool = r.sample(seq(90).map((i) => 10 * (i + 5)), 6), now = pool.slice(0, 4), path = [], looks = [{}]; for (let k = 0; k < 3; k++) { const out = now.indexOf(Math.max(...now)); if (path.includes(out)) return null; path.push(out); if (k < 2) { now[out] = now[3]; now[3] = pool[4 + k]; } else if (out !== 3) { now[out] = now[3]; now[3] = ''; } else now[3] = ''; looks.push({ labels: Object.fromEntries(now.map((n, i) => [i, String(n)])) }); }
            return { kind: 'trace', from: 'Joana, courier app', goal: 'The map shows the three nearest. Each time, tap the one to drop.', say: 'Somebody new has come online, on the far right. The numbers are metres.', asks: ['Somebody new has come online, on the far right. The numbers are metres.', 'And one more has come online. Same question.', 'One last newcomer on the far right.', 'Three are left, and they are the nearest of all six.'], pic: { type: 'row', items: pool.slice(0, 4).map((n) => String(n)), under: ['', '', '', 'new'], max: 72 }, path, looks, trail: 'paper', no: 'Somebody else is further away.', nudge: 'The nearest three stay. Who is the furthest of the four?', aha: 'To keep the nearest, watch the furthest. That is the one on top of the heap.' };
          },
          { kind: 'choose', from: 'Arjun, city guide', goal: 'What do you do before measuring anything?', say: '900,000 cafes in the database. Somebody in Lisbon wants the nearest five. Measuring all distances takes far too long.', right: 'Drop all cafes outside a square around Lisbon', wrong: [['Hold the nearest five in a heap', 'Saves the sorting. You still measure 900,000 times.'], ['Sort all cafes by their distance', 'To sort them you have to measure them first. All of them.'], ['Leave out the root in the formula', 'A little faster each time, and still 900,000 times.']], nudge: 'Which cafes can you rule out without measuring?', aha: 'An index finds the square at once. If fewer than five are nearer than its edge, make it larger.' },
        ],
      },
      {
        term: 'Kth Largest Element in an Array', idea: 'Pick a marker and move everything larger to one side. Now the marker knows its own rank, and you know on which side the wanted one is. Drop the other side and start again. This is called quickselect.',
        formula: 'rank of the marker = how many are larger + 1', use: 'Medians and percentiles of long lists, or the top 100 when their order among themselves does not matter.',
        breaks: 'The result is off by one place. With three larger ones, the marker is number four, not number three.',
        steps: [
          (r) => {
            const g = r.int(3, 8), s = r.int(3, 8), k = r.int(2, g + s); if (k === g + 1) return null; const left = k <= g;
            return { kind: 'trace', goal: `You look for the ${nth(k)} tallest. Tap the group to keep.`, say: `All who are taller than Kim have stepped to the left. The others stand on the right.`, pic: { type: 'row', items: [{ t: `${g} taller`, fill: 'sky' }, { t: 'Kim', fill: 'butter' }, { t: `${s} shorter`, fill: 'peach' }], max: 104 }, path: [left ? 0 : 2], tempting: left ? 2 : 0, miss: { 0: `Those are the ${g} tallest. You look for number ${k}.`, 1: `Kim is number ${g + 1}. You look for number ${k}.`, 2: `Everybody there comes after Kim, who is number ${g + 1}.` }, nudge: 'Counted from the tallest, which number is Kim?', aha: `Kim is number ${g + 1}, so number ${k} is on the ${left ? 'left' : 'right'}. Everybody else can sit down.` };
          },
          (r) => {
            const v = r.sample(seq(80).map((i) => i + 11), 9), m = r.int(0, 8), p = v[m], big = seq(9).filter((i) => v[i] > p), low = seq(9).filter((i) => v[i] < p), g = big.length, k = r.int(2, 8); if (g < 2 || low.length < 2 || k === g + 1) return null; const want = k <= g ? big : low; if (want.length > 6) return null;
            return { kind: 'mark', goal: `You want the ${nth(k)} largest. Mark all that can still be it.`, say: `Compare them with the yellow ${p} and with nothing else.`, pic: { type: 'grid', cells: [0, 3, 6].map((q) => [0, 1, 2].map((c) => (q + c === m ? { t: String(p), fill: 'butter' } : String(v[q + c])))), max: 62, wide: 84 }, want, miss: Object.fromEntries(seq(9).map((i) => [i, i === m ? `The ${p} is number ${g + 1}, counted from the largest.` : want.includes(i) ? 'This one is still in the running.' : k <= g ? `Smaller than ${p}, and ${p} is already number ${g + 1}.` : `Larger than ${p}, so it is one of the top ${g}.`])), nudge: `How many are larger than ${p}?`, aha: `${g} are larger, so ${p} is number ${g + 1}. ${9 - want.length} of 9 are out after one round.` };
          },
          (r) => {
            const e = r.int(4, 7), n = 2 ** e, tail = seq(e + 1).slice(1).map((i) => n / 2 ** i);
            return { kind: 'pad', from: 'Milan, statistics', goal: 'How many looks is that in all rounds together?', say: `I need one value out of ${n}. Each round looks at all that are left and drops half of them. The last round looks at one.`, pic: { type: 'split', total: n, rows: [[{ n, t: String(n), fill: 'sky' }], tail.map((x, i) => ({ n: x, t: i < 2 ? String(x) : '', fill: ['peach', 'sage', 'lilac', 'butter', 'rose', 'sky', 'peach'][i] }))] }, answer: 2 * n - 1, traps: [[n, 'That is the first round alone.'], [n * (e + 1), 'As if every round looked at all of them again.'], [2 * n, 'So close. The second bar is one short of the first.']], nudge: 'Put the later rounds side by side. How long is that bar?', aha: `All later rounds together make ${n - 1}. So ${2 * n - 1} looks, where sorting takes about ${n * e}.` };
          },
          { kind: 'choose', from: 'Zuri, on call', goal: 'Which list makes it crawl?', say: 'It looks for the middle one of 100,000 values. As the marker it always takes the first value in the list.', right: 'A list that is already in order', wrong: [['A list in complete disorder', 'That is a good day. The marker lands somewhere in between.'], ['A list that was shuffled on purpose', 'Shuffling is the cure here, not the illness.'], ['A list with a few huge values in it', 'It asks who is larger, not by how much.']], nudge: 'When does a round throw out only one value?', aha: 'In a sorted list the first value splits off only itself. Pick the marker at random.' },
        ],
      },
      {
        term: 'Find Median from Data Stream', idea: 'Keep the smaller half and the larger half in two heaps. One has its largest on top, the other its smallest. So the middle is always found at the two tops, however many values have come in.',
        formula: 'sizes differ by one at most', use: 'Typical values, live: response times, prices, delivery times. One extreme case does not spoil them as it spoils an average.',
        breaks: 'The middle drifts away because one half has grown too long. After each new value, move one across if the sizes differ by two.',
        steps: [
          (r) => {
            const s = up(r.sample(seq(70).map((i) => i + 15), 7)), low = r.shuffle(s.slice(0, 4)), high = r.shuffle(s.slice(4));
            return { kind: 'trace', goal: 'Tap the middle one of all seven.', say: 'The four smaller ones lie in the upper row, the three larger ones in the lower row. Each row is a mess.', pic: { type: 'grid', cells: [low.map((n) => ({ t: String(n), fill: 'sky' })), [...high.map((n) => ({ t: String(n), fill: 'peach' })), null]], max: 64 }, path: [low.indexOf(s[3])], tempting: 4 + high.indexOf(s[4]), miss: Object.fromEntries([[4 + high.indexOf(s[4]), 'Four are smaller than this one, only two are larger.'], ...low.map((n, i) => [i, 'Something in this row is larger, so more than three are.'])]), no: 'All four in the upper row are smaller. That is one too many.', nudge: 'Three must be smaller than it, and three larger.', aha: `${s[3]}, the largest of the smaller ones. Neither row had to be put in order.` };
          },
          (r) => {
            const v = r.sample(seq(80).map((i) => i + 11), 7), s = up(v), at = v.map((n) => s.indexOf(n));
            return { kind: 'mark', goal: 'Paint the three smallest blue and the three largest red.', say: 'One tap for blue, a second tap for red. One of them stays as it is.', pic: { type: 'row', items: v.map(String), max: 46 }, want: Object.fromEntries(at.flatMap((k, i) => (k === 3 ? [] : [[i, k < 3 ? 1 : 2]]))), fills: ['sky', 'rose'], miss: Object.fromEntries(at.map((k, i) => [i, k === 3 ? 'Three are smaller and three are larger. It stays plain.' : k < 3 ? 'At most two are smaller than this one, so it is blue.' : 'At most two are larger than this one, so it is red.'])), nudge: 'Find the smallest and the largest, then work inwards.', aha: `${s[3]} is left over: three below it, three above. That is all that "middle" means.` };
          },
          (r) => {
            const a = r.int(8, 30), b = a + r.int(3, 14), n = r.pick([200, 500, 800]);
            return { kind: 'pad', from: 'Sunniva, clinic app', goal: 'What is the middle waiting time?', say: `The ${n} shorter waits lie in one heap, the ${n} longer ones in another. The longest of the short ones is ${a} minutes, the shortest of the long ones ${b}.`, answer: (a + b) / 2, unit: 'min', traps: [[a, `That one has ${n} above it and only ${n - 1} below. The middle lies between two values.`], [b, `That one has ${n} below it and only ${n - 1} above. The middle lies between two values.`], [a + b, 'Now take half of it.']], nudge: 'No wait lies between these two. So where is the middle?', aha: `Halfway between ${a} and ${b}. ${2 * n} values, and two of them were enough.` };
          },
          { kind: 'choose', from: 'Hugo, ratings', goal: 'What would you store?', say: 'Four million ratings a day, each from 1 to 5 stars. The page shows the middle rating, live. There is room for a handful of numbers.', right: 'One counter for each number of stars', wrong: [['Two heaps, the lower and the upper half', 'Right answers, and millions of stored ratings. There is no room for them.'], ['The sum and the number of ratings', 'That gives the average. A few angry ones pull it down.'], ['The last thousand ratings', 'Fits nowhere here, and it forgets the morning by noon.']], nudge: 'How many different ratings are there?', aha: 'Few different values: count them. The middle is where the counters pass one half.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Dispatcher: who goes next? Five problems that all look at what is left, or who is here, right now.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  const list = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  const traps = (answer, all) => { const seen = new Set([answer]); return all.filter(([n]) => n > 0 && !seen.has(n) && seen.add(n)); };
  ODD.set({
    id: 'dispatcher',
    ideas: [
      {
        term: 'Task Scheduler', idea: 'The same kind of job needs a rest before it runs again. Place the commonest kind first: its jobs and their rests make a frame. As long as the others fit into the gaps, that kind alone sets the length.',
        formula: 'frame = (most − 1) × (rest + 1) + ties', use: 'Calls to a partner who allows one request every few seconds, retries with a pause, machines that must cool down.',
        breaks: 'The plan is full of waiting although work is left. Check whether the rare jobs went first: the commonest kind has to start at once.',
        steps: [
          (() => {
            const R = 3, n = 8, want = [0, R, 2 * R], word = 'two';
            return { kind: 'mark', from: 'Pilar, fireworks', goal: 'Tap the three beats for the red cannon.', say: `Red has three shots. After each it cools for ${word} beats. Fire as early as you can.`, pic: { type: 'row', items: seq(n).map((i) => String(i + 1)), max: 38 }, want, fills: ['rose'],
              miss: Object.fromEntries(seq(n).map((i) => [i, i === 0 ? 'Nothing stops it from firing on beat 1.' : want.includes(i) ? `By beat ${i + 1} it is cool again.` : i > 2 * R ? 'All three shots can be gone by then.' : `It fires on beat ${Math.floor(i / R) * R + 1}. Here it is still cooling.`])),
              nudge: 'Fire, then count the beats it rests.', aha: `Two gaps of ${word} beats are left between the reds. The other cannons can fire there.` };
          })(),
          (r) => {
            const rest = r.pick([2, 3]), a = r.int(3, 5), b = r.int(1, a), c = r.int(1, b), ties = [a, b, c].filter((x) => x === a).length, total = a + b + c, answer = Math.max(total, (a - 1) * (rest + 1) + ties); if (answer === total) return null;
            const cans = r.shuffle([['red', 'rose'], ['blue', 'sky'], ['green', 'sage']]), n = [a, b, c], order = r.shuffle([0, 1, 2]);
            return { kind: 'pad', goal: 'How many beats until the last shot, waiting beats included?', say: `The numbers are shots still to fire, one a beat. The same cannon rests ${rest} beats between two shots.`, pic: { type: 'row', items: order.map((i) => ({ t: String(n[i]), fill: cans[i][1] })), under: order.map((i) => cans[i][0]), max: 72 }, answer, unit: 'beats',
              traps: traps(answer, [[total, 'That is all the shots without any waiting.'], [a * (rest + 1), 'After the very last shot nobody has to wait.'], [(a - 1) * (rest + 1), 'Those are the full rounds. The last shot needs a beat too.'], [(a - 1) * (rest + 1) + 1, 'How many cannons still have a shot left in the last round?']]),
              nudge: 'Place the cannon with the most shots first. Where do the others go?', aha: `${a - 1} rounds of ${rest + 1} beats, then a last round of ${ties}: ${answer}. The busiest cannon sets the length.` };
          },
          { kind: 'choose', from: 'Tunde, shop platform', goal: 'What would make it finish sooner?', say: '1,500 calls to make, one a second. 1,000 of them go to one big shop, and it takes a call every 5 seconds only. That is 83 minutes.', right: 'Ask the big shop to take several orders in one call', wrong: [['Send the calls from two machines', 'Two machines, and the big shop still takes a call every 5 seconds.'], ['Do the small shops first, then the big one', 'Then the big one starts later and ends later.'], ['Mix the calls at random', 'Its 1,000 calls with their pauses still take 83 minutes or more.']],
            nudge: 'Which shop decides when you are done?', aha: 'One shop with 1,000 calls sets the length. Everything else fits into its gaps.' },
          { kind: 'choose', from: 'Elif, review', goal: 'It says 7 beats for 9 shots. What should the last line be?', say: 'Three cannons with three shots each, and one beat of rest. One shot a beat.', pic: { type: 'code', lines: ['const rounds = most - 1', 'const frame =', '  rounds * (rest + 1) + ties', 'return frame'] }, mono: true, right: 'return Math.max(frame, shots)', wrong: [['return shots', 'Fine here. One cannon alone with three shots needs five beats, not three.'], ['return frame + shots', '16. Nine beats are enough for these nine shots.'], ['return Math.min(frame, shots)', 'That is the 7 again. Nine shots do not fit into it.']],
            nudge: 'Count the shots. Can one beat hold two of them?', aha: 'With so many cannons nobody ever waits. Then the number of shots is the length.' },
        ],
      },
      {
        term: 'Single-Threaded CPU', idea: 'One worker, and jobs that come in over time. Whenever the worker is free, look only at the jobs that are already here and take the shortest. A heap keeps them ready, so the next one is always on top.',
        formula: 'sort by arrival, heap by length: n log n', use: 'Any single line of work: print queues, builds on one machine, a help desk with one person.',
        breaks: 'Long jobs never get their turn, because something short always comes in. Look at the oldest job that waits, and let its age count for something.',
        steps: [
          { kind: 'trace', from: 'Ski repair', goal: 'Who goes next?', say: 'It is 10:00 and the bench is free. House rule: of those who are here, the shortest job goes first.', pic: { type: 'table', cols: ['Skier', 'Came at', 'Takes'], rows: [['Lotte', '9:20', '40 min'], ['Emre', '9:45', '15 min'], ['Sigrid', '9:50', '25 min'], ['Paolo', '10:05', '5 min']] }, touch: [0, 3, 6, 9], path: [3], tempting: 9,
            miss: { 0: 'Lotte has waited longest. The rule of the house is shortest first.', 6: '25 minutes. Somebody who is here is quicker.', 9: 'Paolo comes at 10:05. It is 10:00.' }, nudge: 'Cross out who is not here yet. Then compare.', aha: 'Two questions, in this order: who is here, and who of them is quickest?' },
          (r) => {
            const L = ['A', 'B', 'C', 'D'], takes = r.sample([2, 3, 4, 5, 6, 7, 8, 9], 4), later = r.sample(seq(12).map((i) => i + 1), 3).sort((x, y) => x - y), come = [0, ...later];
            const done = [], notes = []; let now = 0, split = false;
            while (done.length < 4) { const here = seq(4).filter((i) => !done.includes(i) && come[i] <= now); if (!here.length) return null; const next = here.slice().sort((x, y) => takes[x] - takes[y])[0]; if (here.length > 1 && next !== here[0]) split = true; notes.push(here.length === 1 ? `At minute ${now} only ${L[here[0]]} is here.` : `At minute ${now}, ${list(here.map((i) => L[i]))} are here. Which is the shortest?`); done.push(next); now += takes[next]; }
            const byLength = [0, ...[1, 2, 3].sort((x, y) => takes[x] - takes[y])]; if (!split || done.join() === byLength.join()) return null;
            return { kind: 'fill', goal: 'In which order do they run?', say: 'One machine. When it is free, the shortest of the jobs that are here goes next.', pic: { type: 'group', way: 'down', share: [5, 2], pics: [{ type: 'table', cols: ['Job', 'Comes at minute', 'Takes'], rows: seq(4).map((i) => [L[i], String(come[i]), String(takes[i])]) }, { type: 'row', touch: true, items: ['', '', '', ''], max: 56 }] }, slots: [0, 1, 2, 3], want: Object.fromEntries(done.map((j, k) => [k, L[j]])), tray: L, miss: Object.fromEntries(notes.map((t, k) => [k, t])), no: 'Look at the clock, then at who is here.', nudge: 'When one ends, what time is it? Who has come in by then?', aha: `${done.map((j) => L[j]).join(', ')}. After each job you looked again at who had come in.` };
          },
          { kind: 'choose', from: 'Olga, video team', goal: 'Who should go next whenever it is free?', say: 'One encoder, and a job cannot be paused. Clips of 10 seconds wait behind films of 3 hours. Everybody shouts.', right: 'The shortest job that is waiting then', wrong: [['The one that came first', 'Fair, and forty clips wait three hours for one film.'], ['The next one on a list sorted at midnight', 'At midnight most jobs of the day have not come in yet.'], ['The one of the most important customer', 'Then everybody calls to say how important they are.']],
            nudge: 'Which choice keeps the most people from waiting?', aha: 'Short jobs first, out of those that are here: the average wait drops.' },
          { kind: 'trace', from: 'Haruto, on call', goal: 'Tap the part that burns the time.', say: 'The order is right. But it hangs when the next job comes a day later. Times are in milliseconds.', pic: { type: 'tokens', lines: ['while (left > 0) {', '  ⟦in:letIn(now)⟧', '  const job = ⟦pop:heap.pop()⟧', '  if (⟦none:!job⟧) {', '    ⟦tick:now += 1⟧; continue', '  }', '  ⟦run:now += job.takes⟧', '  left -= 1', '}'] }, path: ['tick'], tempting: 'pop',
            miss: { in: 'It puts everybody who has come by now on the heap. That is needed.', pop: 'Taking the top of a heap is quick, even with a million jobs.', none: 'A fair question: is nobody here? What happens next is the trouble.', run: 'The clock jumps by a whole job. That is the good kind of step.' }, nudge: 'Nobody is here for a day. What does the clock do?', aha: 'It ticks 86 million times through an empty day. Jump to the next arrival instead.' },
        ],
      },
      {
        term: 'Reorganize String', idea: 'Arrange things so that no two equal ones stand side by side. Always place the kind with the most left, unless it was placed last: then take the second. The commonest kind is the one that can get stuck, so use it up early.',
        formula: 'a heap of what is left: n log k for k kinds', use: 'Playlists without the same artist twice in a row, feeds that mix their sources, test runs that should not hit one server twice in a row.',
        breaks: 'At the end only one kind is left. Either there was too much of it from the start, or the rare kinds were used up first.',
        steps: [
          { kind: 'fill', from: 'Gardener', goal: 'Plant the five spots.', say: 'I have three roses and two ferns. Two of a kind side by side do not thrive.', pic: { type: 'row', items: ['', '', '', '', ''], under: ['1', '2', '3', '4', '5'], max: 64 }, want: { 0: 'rose', 1: 'fern', 2: 'rose', 3: 'fern', 4: 'rose' }, tray: ['rose', 'fern'], reuse: true, miss: { 0: 'Begin with a fern, and later two roses must stand together.' }, no: 'Look at the neighbour on the left.', nudge: 'Which plant do you have most of?', aha: 'The three roses take spots 1, 3 and 5. The ferns only keep them apart.' },
          (r) => {
            const names = ['white', 'grey', 'green'], fills = ['paper', 'lilac', 'sage'], start = r.shuffle([r.int(3, 4), r.int(1, 2), r.int(1, 2)]), left = start.slice(), total = left.reduce((x, y) => x + y, 0), big = left.indexOf(Math.max(...left)); if (total > 7 || left[big] > total - left[big] + 1) return null;
            const path = [], looks = [], whys = []; let last = null;
            const snap = () => ({ labels: Object.fromEntries(left.map((v, i) => [i, String(v)])), dims: last === null ? [] : [last] });
            while (path.length < total) { const open = [0, 1, 2].filter((i) => i !== last && left[i] > 0); if (!open.length) return null; const top = Math.max(...open.map((i) => left[i])), next = open.find((i) => left[i] === top); looks.push(snap()); whys.push(last === null ? 'Start with the pile that has the most.' : `The last tile was ${names[last]}. Of the other piles, take the highest. Tie: the left one.`); path.push(next); left[next] -= 1; last = next; }
            looks.push(snap());
            return { kind: 'trace', goal: 'Lay the border: tap the pile for each next tile.', say: 'No two alike side by side. Take from the highest pile that was not the last one. Tie: the left pile.', pic: { type: 'row', items: start.map((v, i) => ({ t: String(v), fill: fills[i] })), under: names, max: 84 }, path, looks, whys, tempting: [0, 1, 2].find((i) => i !== path[0]), no: 'Another pile comes first.', nudge: 'Which pile was last? Compare the other two.', aha: `${total} tiles, no two alike touching. The ${names[big]} pile was used up in time.` };
          },
          (r) => {
            const n = r.int(60, 240), answer = Math.ceil(n / 2), odd = n % 2 === 1;
            return { kind: 'pad', from: 'Sofia, radio ads', goal: 'How many places can the sponsor get at most?', say: `The ad block has ${n} places. One sponsor wants as many of them as possible, but never two in a row.`, answer, unit: 'places', traps: odd ? [[answer - 1, 'Begin with the sponsor and end with the sponsor. One more fits.'], [n, 'Then they all stand in a row.'], [answer + 1, 'Then two of them stand side by side somewhere.']] : [[answer + 1, 'With an even number, one end belongs to somebody else.'], [answer - 1, 'Begin on the very first place. One more fits.'], [n, 'Then they all stand in a row.']],
              nudge: 'Try it with 5 places, then with 6.', aha: odd ? `Places 1, 3, 5 and so on up to ${n}: half of them, rounded up.` : `Every other place, so half of ${n}. No order of the others can change that.` };
          },
          { kind: 'mark', goal: 'Which boxes cannot be laid without two alike touching?', say: 'Each letter is one tile. Every tile in the box has to be used.', pic: { type: 'grid', cells: [['AAB', 'AAAB', 'AABB'], ['AAABC', 'AAAABC', 'AAAABBC']], wide: 108, max: 62 }, want: [1, 4], fills: ['rose'], miss: { 0: 'A B A works.', 2: 'A B A B works.', 3: 'A B A C A works.', 5: 'A B A B A C A works.', 1: 'Three As, and a single B to keep them apart.', 4: 'Four As have three gaps between them. There are two other tiles.' },
            nudge: 'How many others does the commonest letter need between its tiles?', aha: 'Four of one kind need three others. With fewer, no clever order will help.' },
        ],
      },
      {
        term: 'Longest Happy String', idea: 'Make the longest row in which no kind comes three times in a row. Take from the biggest pile, two at most, then one from another pile as a divider. When no divider is left, stop, even if the big pile is not empty.',
        formula: 'd dividers make room for 2 × (d + 1) of the biggest', use: 'Shift plans, playlists and feeds where two in a row are fine and three are too many.',
        breaks: 'Three alike stand at the end of the row. The rule was not checked again after the last divider.',
        steps: [
          { kind: 'dial', from: 'Jeweller', goal: 'Slide to the longest chain I would sell.', say: 'One pearl and plenty of gold beads. But three gold beads in a row look cheap.', frames: seq(8).map((k) => ({ type: 'row', items: [...seq(Math.ceil(k / 2)).map(() => ({ t: 'G', fill: 'butter' })), { t: 'P', fill: 'sky' }, ...seq(Math.floor(k / 2)).map(() => ({ t: 'G', fill: 'butter' }))], max: 38 })), start: 7, want: 4, low: 'One more gold bead still fits.', high: 'Three or more gold beads touch on one side.', ends: ['short', 'long'], nudge: 'How many may stand on each side of the pearl?', aha: 'Two, a pearl, two. With one pearl, four gold beads are the most.' },
          (r) => {
            const g = r.int(6, 12), p = r.int(1, 3), s = r.int(1, 2), d = p + s, room = 2 * (d + 1), answer = Math.min(g, room) + d, all = g <= room;
            return { kind: 'pad', goal: 'How many beads has the longest chain?', say: 'No three alike in a row. Beads may be left over.', pic: { type: 'row', items: [{ t: String(g), fill: 'butter' }, { t: String(p), fill: 'sky' }, { t: String(s), fill: 'rose' }], under: ['gold', 'pearl', 'shell'], max: 76 }, answer, unit: 'beads',
              traps: traps(answer, all ? [[3 * d + 2, `There is room for ${room} gold beads, but you have only ${g}.`], [g, 'Those are the gold ones. The others are in the chain too.'], [3 * d < answer ? 3 * d : 0, 'Gold can stand at both ends of the chain.']] : [[g + d, 'With all of them, three gold beads touch somewhere.'], [3 * d, 'Gold can stand at both ends of the chain. Two more fit.'], [room, 'Those are the gold ones. The others are in the chain too.']]),
              nudge: 'Every pearl or shell keeps two groups of gold apart.', aha: all ? `All ${answer} fit: ${d} others leave room for ${room} gold beads, and you have ${g}.` : `${d} others leave ${d + 1} places for two gold beads: ${room} + ${d} = ${answer}.` };
          },
          { kind: 'choose', from: 'Ivo, museum guard', goal: 'What helps most?', say: 'Nobody does three nights in a row. Anton offers 25 nights, Bela 8. Together they cover 26 nights. How do we get further?', right: 'Ask Bela for one more night', wrong: [['Ask Anton for five more nights', 'Anton already has 7 nights that fit nowhere.'], ['Start with Bela instead of Anton', 'Then Anton loses a pair of nights at the front.'], ['Give Bela two nights in a row', 'That spends two dividers where one would do.']],
            nudge: 'Who fills the nights, and who keeps them apart?', aha: 'One more night from Bela opens room for two of Anton: 29 nights instead of 26.' },
          { kind: 'trace', from: 'Nadia, review', goal: 'Tap what makes it too careful.', say: 'It never breaks the rule, but its rows are short. Four a and one b give aba, not aabaa.', pic: { type: 'tokens', lines: ['while (true) {', '  const [a, b] = ⟦sort:mostLeft()⟧', '  const full = ⟦look:out.endsWith(a.t)⟧', '  const p = ⟦pick:full ? b : a⟧', '  if (⟦stop:p.left === 0⟧) break', '  out += p.t', '  ⟦use:p.left -= 1⟧', '}'] }, path: ['look'], tempting: 'pick',
            miss: { sort: 'Biggest pile first. That is right.', pick: 'If a is not allowed now, take b. Fine. But when is a not allowed?', stop: 'With nothing left to place, it has to stop.', use: 'One used, one fewer left. Right.' }, nudge: 'How many a at the end should stop the next a?', aha: 'It looked at one letter. Two alike are allowed, so look at the last two.' },
        ],
      },
      {
        term: 'Design Twitter', idea: 'Show the newest posts of everybody you follow. The posts of each person are in order already, so only the newest of each can be next. Put those on a heap, take the best, and let the next one of that person move up.',
        formula: 'a heap with one entry for each person', use: 'Feeds, one inbox for several accounts, search results from several servers: whenever sorted lists have to become one.',
        breaks: 'Each person shows up with one post and never again. Check that the next post of the same person moves up after one is taken.',
        steps: [
          { kind: 'mark', from: 'Village news', goal: 'Which notes do you have to compare?', say: 'Each neighbour has a pile of notes, the newest on top. I want the newest of all.', pic: { type: 'grid', head: ['Ada', 'Cem', 'Rosa', 'Yi'], cells: [0, 1, 2].map(() => [0, 1, 2, 3].map(() => ({ art: 'letter' }))), max: 56 }, want: [0, 1, 2, 3], fills: ['butter'], miss: Object.fromEntries(seq(12).map((i) => [i, i < 4 ? 'This one is on top. It could be the newest of all.' : 'The note above it is newer for sure.'])), nudge: 'Can a note from the middle of a pile be the newest?', aha: 'Four notes, not twelve. The order inside each pile is work already done.' },
          (r) => {
            const nums = r.sample(seq(40).map((i) => i + 10), 12), cols = [0, 1, 2].map((c) => nums.slice(c * 4, c * 4 + 4).sort((x, y) => y - x)), all = cols.flatMap((col, c) => col.map((v, k) => ({ v, id: k * 3 + c, c }))).sort((x, y) => y.v - x.v), five = all.slice(0, 5), took = [0, 1, 2].map((c) => five.filter((x) => x.c === c).length); if (Math.max(...took) > 3 || took.filter((n) => n > 1).length < 2) return null;
            const low = [0, 1, 2].sort((x, y) => cols[x][0] - cols[y][0])[0]; if (low === five[0].id) return null;
            return { kind: 'trace', goal: 'Tap the five newest, the newest first.', say: 'Three friends, their posts in piles. The higher the number, the newer the post.', pic: { type: 'grid', cells: seq(4).map((k) => cols.map((col) => String(col[k]))), max: 58 }, path: five.map((x) => x.id), count: true, trail: 'sky', tempting: low, no: 'Compare only what lies on top of each pile now. One of them is newer.', nudge: 'After you take one, the next in that pile is on top.', aha: 'For five posts you looked at 7 of the 12: three tops, and four that moved up.' };
          },
          { kind: 'choose', from: 'Hana, on call', goal: 'Which plan is the quickest?', say: '40 servers, one log file each, 2 million lines in order of time. I need the last 100 lines across all of them.', right: 'Take the newest of the last lines, repeat', wrong: [['Join all the files, sort them, read the end', '80 million lines sorted, to read 100.'], ['Take the last three lines of every file', 'If one server caused the trouble, all 100 lines may be from there.'], ['Read only the largest file', 'Busy is not the same as recent.']],
            nudge: 'Which line of each file can be the last of all?', aha: 'Forty candidates at any time, not 80 million. Take one, and its file offers the next.' },
          (r) => {
            const f = r.int(60, 300), k = r.pick([5, 10, 20, 50]), answer = f + k - 1;
            return { kind: 'pad', from: 'Luis, backend', goal: 'How few posts are enough to look at?', say: `The feed follows ${f} people, and each has plenty of posts, newest first. It shows the newest ${k} of all.`, answer, unit: 'posts', traps: traps(answer, [[f * k, `That is ${k} from everybody. Most of them never had a chance.`], [f + k, 'After the last one is taken, nobody has to move up.'], [k, 'You cannot know the newest without a look at every top.'], [f, 'That finds the first. Each one you take uncovers another.']]),
              nudge: 'One top for each person. What happens after you take one?', aha: `${f} tops and ${k - 1} that moved up: ${answer}. Not ${fmt(f * k)}.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Word Wheel: words that share their beginnings, and what is within reach. Four problems on letters, one on stars.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const traps = (answer, all) => { const seen = new Set([answer]); return all.filter(([n]) => n > 0 && !seen.has(n) && seen.add(n)); };
  // A tree of letters: each node has a letter, its children by letter and its depth. Node 0 is the start.
  const trie = (words) => { const nodes = [{ t: '•', kids: {}, d: 0 }]; words.forEach((w) => { let i = 0; for (const c of w) { if (nodes[i].kids[c] === undefined) { nodes.push({ t: c, kids: {}, d: nodes[i].d + 1 }); nodes[i].kids[c] = nodes.length - 1; } i = nodes[i].kids[c]; } }); return nodes; };
  const picOf = (nodes) => ({ type: 'tree', nodes: nodes.map((n) => n.t), kids: nodes.map((n) => Object.values(n.kids)) });
  const walk = (nodes, word) => { let i = 0; return [...word].map((c) => (i = nodes[i].kids[c])); };
  ODD.set({
    id: 'wordwheel',
    ideas: [
      {
        term: 'Implement Trie', idea: 'Store words as paths of letters. Words with the same beginning share the first part of the path. A look-up takes one step for each letter, no matter how many words are in there.',
        formula: 'one step for each letter of the word', use: 'Suggestions while you type, spell checkers, and every question of the form: what begins with this?',
        breaks: 'It eats far more memory than the words themselves. Look for long tails without a fork: they can be folded into one step.',
        steps: [
          (() => {
            const nodes = trie(['CAR', 'CAT', 'CUP', 'DOG']), [c, a, t] = walk(nodes, 'CAT'), R = walk(nodes, 'CAR')[2], [, u, p] = walk(nodes, 'CUP'), [d, o, g] = walk(nodes, 'DOG');
            return { kind: 'trace', from: 'Garden path', goal: 'Walk to the stone where CAT ends.', say: 'The stepping stones spell names. One letter a step, from the top.', pic: picOf(nodes), path: [c, a, t], tempting: R, miss: { 0: 'You are standing there. Take the first step.', [R]: 'That way ends at CAR.', [u]: 'That way leads to CUP.', [p]: 'That way leads to CUP.', [d]: 'That way leads to DOG.', [o]: 'That way leads to DOG.', [g]: 'That way leads to DOG.' }, no: 'One letter at a time, from the top.', nudge: 'Which letter comes first?', aha: 'CAR and CAT share the stones C and A. They part only at the last letter.' };
          })(),
          (r) => {
            const fams = r.sample([['SEA', 'SEAL', 'SEAT', 'SET'], ['CAR', 'CARD', 'CART', 'CAT'], ['PAN', 'PANT', 'PAINT', 'PIN'], ['BUS', 'BUSH', 'BUT', 'BURN'], ['TEA', 'TEAM', 'TEN', 'TENT'], ['HAT', 'HAND', 'HARP', 'HIP']], 2), words = r.shuffle([...r.sample(fams[0], 3), r.pick(fams[1])]), answer = trie(words).length - 1, total = words.join('').length, kinds = new Set(words.join('')).size; if (kinds === answer) return null;
            return { kind: 'pad', from: 'Stone mason', goal: 'How many stones do you need for these four?', say: 'One letter on each stone. Words that begin alike share those stones, then they part.', pic: { type: 'grid', cells: [words.slice(0, 2), words.slice(2)], wide: 140, max: 56 }, answer, unit: 'stones',
              traps: traps(answer, [[total, 'That gives every word its own stones. Which beginnings are the same?'], [kinds, 'The same letter in another place is another stone.'], [answer + 1, 'The spot where you start has no letter.']]), nudge: 'Put the words in one after the other. Which letters are new?', aha: `${total} letters in the words, ${answer} stones. The shared beginnings are laid once.` };
          },
          { kind: 'choose', from: 'Femi, phone company', goal: 'How do you find it quickly?', say: 'A call comes in. Its number can begin with any of 90,000 prefixes, like 44, 4420 or 44207. I need the longest one that fits.', right: 'Go digit by digit down a tree of prefixes', wrong: [['Look the full number up in a set of prefixes', 'The full number is not in there, only its beginning.'], ['Try the prefixes one by one, the longest first', 'Right answer, after up to 90,000 tries for each call.'], ['Keep only the country codes', 'Then 4420 and 44207 are never found.']],
            nudge: 'What do all the prefixes that fit have in common?', aha: 'At most one step for each digit of the number, however many prefixes there are.' },
          { kind: 'trace', from: 'Dmitri, review', goal: 'Tap the word that is too quick to agree.', say: 'We put in nothing but "cart". Now has("car") says true.', pic: { type: 'tokens', lines: ['let at = root', 'for (const c of word) {', '  ⟦move:at = at.kids[c]⟧', '  if (⟦gone:!at⟧) return ⟦no:false⟧', '}', 'return ⟦yes:true⟧'] }, path: ['yes'], tempting: 'gone', miss: { move: 'One step for one letter. Right.', gone: 'No such branch, so no such word. Right.', no: 'Where the way ends early, false is right.' },
            nudge: 'The walk for "car" works. What did nobody ask at the end?', aha: 'You can walk to the r, but no word ends there. Mark the ends and return at.end.' },
        ],
      },
      {
        term: 'Add and Search Words', idea: 'A question mark fits any letter. With a letter you follow one branch, with a question mark you follow every branch that exists, each on its own. If one of them reaches the end of a word, the pattern fits.',
        formula: 'a letter: one way, a question mark: all of them', use: 'Search with wildcards: file names, crossword helpers, event names with a star in them.',
        breaks: 'It says no although a word fits. One branch came back empty and the search gave up, instead of trying the next branch.',
        steps: [
          { kind: 'mark', from: 'Harbour', goal: 'Tap every name that fits C?T.', say: 'Rain washed one letter off the boat. Exactly one, and it can have been any.', pic: { type: 'grid', cells: [['CAT', 'COAT', 'CUT'], ['CAR', 'COT', 'ACT']], wide: 104, max: 60 }, want: [0, 2, 4], fills: ['sage'], miss: { 0: 'C, one letter, T. It fits.', 1: 'Two letters between C and T. Only one is gone.', 2: 'C, one letter, T. It fits.', 3: 'It ends in R. The T on the boat is still there.', 4: 'C, one letter, T. It fits.', 5: 'The first letter is C. That much is readable.' }, nudge: 'What do you know for sure, and in which place?', aha: 'The first and the last letter decide. In the middle, anything goes.' },
          (r) => {
            const words = r.sample(['BAD', 'BAG', 'BIG', 'BIT', 'PIG', 'PIT', 'PEG', 'PET'], 6).sort(), nodes = trie(words), w = r.pick(words), q = r.int(0, 2), pat = [...w].map((c, i) => (i === q ? '?' : c)), path = []; let at = [0]; const sizes = [1];
            for (const c of pat) { at = at.flatMap((i) => Object.entries(nodes[i].kids).filter(([k]) => c === '?' || k === c).map(([, v]) => v)); path.push(at.length === 1 ? at[0] : at); sizes.push(at.length); }
            if (nodes.length > 13 || sizes[q + 1] < 2) return null; const hit = path.flat(), first = [path[0]].flat(), other = seq(nodes.length).slice(1).filter((i) => !hit.includes(i)); if (!other.length || !first.length) return null;
            const before = sizes[q], after = sizes[q + 1];
            return { kind: 'trace', goal: `Follow ${pat.join('')} down. Tap every place you can still be in.`, say: 'One letter after the other. At the question mark, every way counts.', pic: picOf(nodes), path, trail: 'sky', tempting: other[0], miss: { 0: 'That is where you start.' }, whys: pat.map((c) => (c === '?' ? 'Any letter will do, right below a place you have reached.' : `You need ${c}, right below a place you have reached.`)), no: 'Nothing leads there.', nudge: 'Which places lie right below those you have reached?', aha: `The question mark turned ${before} ${before === 1 ? 'place' : 'places'} into ${after}. A letter keeps one way, a question mark keeps them all.` };
          },
          { kind: 'choose', from: 'Noa, parking', goal: 'What should the search do at the question mark?', say: 'A camera read K?7. Two million plates are stored as a tree, one sign after the other.', right: 'Go down every branch that is there', wrong: [['Skip it and look for the 7 right below K', 'That is one level too high. The 7 is the third sign.'], ['Take the branch that occurs most often', 'Likely, and the car has the other plate.'], ['Stop, because the plate is not complete', 'Some plates fit. Somebody would like to see them.']],
            nudge: 'Which plates could it be, and where do they part?', aha: 'Not knowing one sign means several ways on, but only at that place.' },
          { kind: 'pair', goal: 'Match each search with the work it makes.', say: 'A tree of all short words. A question mark means any letter.', mono: 'left', pairs: [['cat', 'one way down, three steps', 'One way all along: that search has no question mark.'], ['ca?', 'two steps, then every letter below', 'It is one way first and fans out at the very end.'], ['?at', 'every first letter, then two more each', 'It fans out at the top, and the letters come later.'], ['???', 'everything, three letters deep', 'That one has no letter to hold on to.']], nudge: 'Where does each search fan out?', aha: 'A question mark at the front costs more than one at the end. Nothing but question marks visits everything.' },
        ],
      },
      {
        term: 'Extra Characters in a String', idea: 'Cut known words out of a row of letters and waste as few letters as possible. Work from the end. For each place there are two kinds of choice: drop this letter, or take a word that fits and jump behind it.',
        formula: 'n places × the words that may fit there', use: 'Splitting hashtags, reading scanned text without spaces, cutting a length of material with little waste.',
        breaks: 'You find a better cut by hand than the program does. Look for a choice that is made too early, such as always the longest word.',
        steps: [
          { kind: 'mark', from: 'Ribbon shop', goal: 'Which two words waste the least?', say: 'Cut words out of the ribbon. The letters left over go in the bin.', pic: { type: 'group', way: 'down', share: [1, 2], pics: [{ type: 'row', items: [...'SEATOP'], max: 48 }, { type: 'grid', touch: true, cells: [['SEAT', 'TOP'], ['EAT', 'SEA']], wide: 120, max: 54 }] }, want: [1, 3], fills: ['sage'], miss: { 0: 'SEAT takes the T that TOP needs. O and P go in the bin.', 1: 'TOP uses up the end of the ribbon.', 2: 'EAT takes the T, and S, O and P go in the bin.', 3: 'SEA stops right before the T.' }, nudge: 'There is only one T. Who should get it?', aha: 'The longest word first leaves two letters over. SEA and TOP leave none.' },
          (r) => {
            const [s, pool] = r.pick([['BARNOWL', ['BARN', 'BAR', 'OWL', 'NOW']], ['PLANTEN', ['PLAN', 'PLANT', 'TEN', 'ANT']], ['STARMAP', ['STAR', 'TAR', 'ARM', 'MAP']], ['SHOEARN', ['SHOE', 'HOE', 'EAR', 'EARN']], ['BUSTOPS', ['BUS', 'BUST', 'TOP', 'STOP']]]), words = r.sample(pool, 3), n = s.length, best = Array(n + 1).fill(0), fits = [];
            for (let i = n - 1; i >= 0; i--) { fits[i] = words.filter((w) => s.startsWith(w, i)); best[i] = Math.min(best[i + 1] + 1, ...fits[i].map((w) => best[i + w.length])); }
            if (best[0] < 1 || new Set(best.slice(0, n)).size < 3) return null; const most = Math.max(...best);
            return { kind: 'fill', goal: 'Under each letter: the fewest wasted letters from there on.', say: `The words are ${words.slice(0, 2).join(', ')} and ${words[2]}. Go from right to left. Taking a word brings you behind it.`, pic: { type: 'grid', cells: [[...s].map((t) => ({ t, fill: 'sky' })), [...s].map(() => '')], max: 46 }, slots: seq(n).reverse().map((i) => n + i), want: Object.fromEntries(seq(n).map((i) => [n + i, best[i]])), tray: seq(Math.min(9, most + 2)), reuse: true, no: 'Drop this letter, or take a word that starts here. Which wastes less?',
              miss: Object.fromEntries(seq(n).map((i) => [n + i, i === n - 1 ? 'One letter is left, and no word is that short.' : fits[i].length > 1 ? `${fits[i].join(' and ')} fit here. Take the one with the smaller number behind it.` : fits[i].length ? `${fits[i][0]} fits here. Compare the number behind it with wasting this letter.` : 'No word starts here. One more wasted than at the next letter.'])), nudge: 'Does a word start here? What is written behind it?', aha: `${best[0]} of ${n} letters wasted. Each place only needed the places to its right.` };
          },
          { kind: 'choose', from: 'Greta, holiday flat', goal: 'Which plan is sure to find the best answer in time?', say: 'The flat is free for 60 nights. 40 requests, each with fixed dates, and many overlap. I want the fewest empty nights.', right: 'From the last night back: book it or leave it empty', wrong: [['Take the longest request first, then whatever still fits', 'Fourteen nights can block two stays of ten.'], ['Take them in the order they came in', 'Quick to decide, and the early bird may block the good ones.'], ['Try every mix of the 40 requests', 'A million million mixes. The season will be over.']],
            nudge: 'If the nights were letters, what would the requests be?', aha: 'Each request is a word on the ribbon: take it and jump behind it, or lose a night.' },
          { kind: 'choose', from: 'Anouk, pairing', goal: 'Which line comes first, before any word is tried?', say: 'We fill best from the right. best[i] is the fewest wasted letters from place i on. After this line, each word that fits may improve it.', mono: true, right: 'best[i] = best[i + 1] + 1', wrong: [['best[i] = best[i + 1]', 'Without a word, this letter is waste. Somebody has to count it.'], ['best[i] = best[i - 1] + 1', 'It fills from the right. On the left nothing is known yet.'], ['best[i] = 0', 'Nothing can beat zero, so it would claim that nothing is ever wasted.']],
            nudge: 'What happens to the letter at i, and where do you go on?', aha: 'One letter lost, and the rest is solved already. Then each word that fits may beat it.' },
        ],
      },
      {
        term: 'Word Search II', idea: 'Look for many words on one board at once. Put all the words in a tree of letters, then walk the board and the tree together. When the tree has no branch for the next tile, turn back: no word goes that way.',
        formula: 'one walk for all words, not one for each', use: 'Word games, spotting many product names in one text, scanners that look for thousands of patterns in the same file.',
        breaks: 'It is as slow as searching word by word. Check that the walk stops at a missing branch and does not wander on over the board.',
        steps: [
          { kind: 'trace', from: 'Tiled floor', goal: 'Walk the one that works.', say: 'Step up, down, left or right. The list: STONE, STORM, STOP. Only one of them is on the floor.', pic: { type: 'grid', cells: [['S', 'T', 'E'], ['R', 'O', 'P'], ['N', 'A', 'M']], max: 66 }, path: [0, 1, 4, 5], tempting: 3, miss: { 2: 'STONE needs an N first, and there is none beside the O.', 3: 'The R is for STORM, and no M stands beside that R.', 6: 'The N is for STONE, and it does not stand beside the O.', 7: 'No word on the list has an A.', 8: 'The M is for STORM, and it does not stand beside the R.' }, no: 'One letter after the other, S first.', nudge: 'All three begin alike. Where do they part?', aha: 'S, T, O you walked once for all three words. Only then did they part.' },
          (r) => {
            const [words, walked, next] = r.pick([[['SEAL', 'SEND', 'SUN'], 'SE', 'AN'], [['CARD', 'CAVE', 'COW'], 'CA', 'RV'], [['TRAM', 'TREE', 'TOP'], 'TR', 'AE'], [['PLUM', 'PLAN', 'PIE'], 'PL', 'UA'], [['BONE', 'BOAT', 'BUS'], 'BO', 'NA']]), around = r.shuffle([1, 3, 5, 7]), from = around[0], free = around.slice(1), g = r.int(1, 2), good = r.shuffle([...next]), bad = r.sample([...'KGWXZHD'], 6), cells = Array(9).fill('');
            cells[4] = walked[1]; cells[from] = walked[0]; free.forEach((id, k) => { cells[id] = k < g ? good[k] : bad.pop(); }); r.shuffle([0, 2, 6, 8]).forEach((id, k) => { cells[id] = k === 0 ? good[1] : bad.pop() || 'Q'; });
            const want = free.slice(0, g), dud = cells[free[2]], miss = Object.fromEntries(seq(9).map((id) => [id, id === 4 || id === from ? 'You have been there already.' : want.includes(id) ? `${words.find((w) => w.startsWith(walked + cells[id]))} goes on here.` : free.includes(id) ? `No word on the list begins ${walked}${cells[id]}.` : 'That tile does not touch yours. Up, down, left and right only.']));
            return { kind: 'mark', goal: 'Tap every tile that is worth the next step.', say: `The list: ${words.join(', ')}. You came from ${walked[0]} and stand on ${walked[1]}, in the middle.`, pic: { type: 'grid', cells: seq(3).map((y) => seq(3).map((x) => { const id = y * 3 + x; return id === 4 || id === from ? { t: cells[id], fill: 'butter' } : cells[id]; })), max: 66 }, want, fills: ['sage'], miss, nudge: `Which words on the list begin ${walked}?`, aha: `${good.slice(0, g).join(' and ')} ${g === 1 ? 'goes' : 'go'} on. No word begins ${walked}${dud}, so that way ends at once.` };
          },
          { kind: 'choose', from: 'Yusuf, chat app', goal: 'What is the better plan?', say: 'We search each message 20,000 times, once for each forbidden phrase. Many phrases have three or four words.', right: 'All phrases in one letter tree, followed along the text', wrong: [['All phrases in a set, and each word of the text looked up', '"free money now" is three words. None of them is in the set.'], ['Only the 100 commonest phrases', 'The other 19,900 say thank you.'], ['The same search on ten machines', 'A tenth of the wait, and all of the work.']],
            nudge: 'Many phrases begin alike. Who reads that beginning, and how often?', aha: 'All phrases are followed at once. The walk stops where no phrase goes on.' },
          { kind: 'choose', from: 'Beatriz, review', goal: 'What goes right after out.push(node.word)?', say: 'SEA lies on the board in two places, and the answer lists it twice. Each word should come once. SEAL is on the list as well.', mono: true, right: 'node.word = null', wrong: [['return', 'Then SEAL is never found. It goes on right after SEA.'], ['node = root', 'Then the walk forgets where in the word it is.'], ['out.pop()', 'Found, and thrown away at once.']],
            nudge: 'What should the second find see when it gets there?', aha: 'Found once, then taken off the tree. The walk still goes on to longer words.' },
        ],
      },
      {
        term: 'IPO', idea: 'You may do a few projects, one after the other. Each asks for some capital to be there and adds a profit. Of all that you can start now, take the most profitable. The growth brings new ones within reach. Then look again.',
        formula: 'sort by need, heap by profit: n log n', use: 'Choosing what to do next when each success opens a door: growth plans, skill trees in games, markets to enter.',
        breaks: 'Big projects are never reached. Check that new ones are put on the heap after every round, not only at the start.',
        steps: [
          { kind: 'trace', from: 'Busker, first week', goal: 'Which gigs, to end with the most stars?', say: 'You have 2 stars and time for two gigs.', asks: ['You have 2 stars and time for two gigs. A gig wants to see your stars, and you keep them.', 'Now you have 5 stars. There is time for one more.', 'Fourteen stars.'], pic: { type: 'table', cols: ['Gig', 'Wants to see', 'Brings'], rows: [['Park', '0 stars', '2 stars'], ['Wedding', '3 stars', '4 stars'], ['Birthday', '1 star', '3 stars'], ['City hall', '5 stars', '9 stars']] }, touch: [0, 3, 6, 9], path: [6, 9], tempting: 9,
            miss: { 0: 'That brings 2 stars. Something better is open to you.', 3: { 0: 'They want to see 3 stars. You have 2.', 1: 'That brings 4 stars. Something better is open to you.' }, 6: { 1: 'You have played there already.' }, 9: { 0: 'They want to see 5 stars. You have 2.' } }, no: 'Something better is open to you.', nudge: 'Which gigs would take you with the stars you have?', aha: 'The best within reach, then look again: 5 stars opened a door that 2 could not.' },
          (r) => {
            const names = r.sample(['Market', 'Pub', 'School fair', 'Boat', 'Theatre', 'Radio', 'Hotel', 'Gym'], 5), s = r.int(2, 4), brings = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 5), asks = names.map(() => r.int(0, 14)), took = []; let have = s;
            for (let k = 0; k < 3; k++) { const open = seq(5).filter((i) => !took.includes(i) && asks[i] <= have).sort((x, y) => brings[y] - brings[x]); if (!open.length) return null; took.push(open[0]); have += brings[open[0]]; }
            const top = brings.slice().sort((x, y) => y - x).slice(0, 3).reduce((x, y) => x + y, 0) + s; if (top === have || took.every((i) => asks[i] <= s)) return null;
            return { kind: 'pad', goal: 'How many stars can you have after three gigs?', say: `You have ${s} stars. A gig wants to see your stars, and you keep them. Each gig once.`, pic: { type: 'table', cols: ['Gig', 'Wants to see', 'Brings'], rows: names.map((n, i) => [n, String(asks[i]), String(brings[i])]) }, answer: have, unit: 'stars', traps: traps(have, [[top, 'Those are the three that bring most. You cannot get into all of them in time.'], [have - brings[took[2]], 'That is after two gigs. There is time for a third.'], [have - s, `That is what you earned. You had ${s} before.`]]),
              nudge: 'Cover the gigs you cannot get yet. Which of the others brings most?', aha: `${took.map((i) => names[i]).join(', ')}: ${s} + ${took.map((i) => brings[i]).join(' + ')} = ${have}. You looked again after each.` };
          },
          { kind: 'choose', from: 'Thandi, start-up', goal: 'How do you choose?', say: 'Each feature needs some users to make sense, and brings new ones. We have 500 users, 200 ideas and time to build four.', right: 'Of those possible now, build the best, then look again', wrong: [['Build the four that bring the most users, the best one first', 'The top one needs 50,000 users to make sense. You have 500.'], ['Always build the one that needs the fewest users', 'Easy, small, and the year is over after four.'], ['Work out every order of four', '200 ideas have over a billion of those.']],
            nudge: 'What is within reach today? And after the first one?', aha: 'The gigs again: a heap of what is within reach, best on top, refilled as you grow.' },
          { kind: 'choose', from: 'Marek, finance', goal: 'In which case can this rule give a bad answer?', say: 'We take the best project within reach, again and again. It worked for the stars. Now we use it for everything.', right: 'The stake is spent and does not come back', wrong: [['Two projects bring the same', 'Take either. The other one is still there in the next round.'], ['Nothing is within reach at the start', 'Then it stops at once, and that is the true answer.'], ['There are more rounds left than projects to choose from', 'Then it takes all that it can reach, and stops.']],
            nudge: 'What happened to the stars that you showed?', aha: 'Stars are shown and kept. Money that is spent is gone, and the best pick can leave you stuck.' },
        ],
      },
    ],
  });
})();
})();
