// Stepping Street
(() => {
// Stairwell: long questions that become short when you ask only about the last step.
(() => {
  const seq = (n) => [...Array(n).keys()], uniq = (a) => [...new Set(a)];
  const slips = (ans, list) => list.filter(([n], i) => n !== ans && n > 0 && list.findIndex(([m]) => m === n) === i);
  // All sets of places out of n that pass the test, with their sums, the largest sum first.
  const sets = (v, test) => seq(1 << v.length).map((m) => seq(v.length).filter((i) => m & (1 << i))).filter(test).map((on) => ({ on, sum: on.reduce((s, i) => s + v[i], 0) })).sort((a, b) => b.sum - a.sum);
  const loose = (on) => on.every((i) => !on.includes(i + 1));
  const calls = (n) => { const nodes = [], kids = [], go = (k) => { const me = nodes.length; nodes.push(String(k)); kids.push([]); if (k > 1) kids[me] = [go(k - 1), go(k - 2)]; return me; }; go(n); return { nodes, kids }; };
  // The best total so far for a row in which no two neighbours may both be taken.
  const best = (v) => { const b = []; v.forEach((x, i) => b.push(Math.max(b[i - 1] ?? 0, x + (b[i - 2] ?? 0)))); return b; };

  ODD.set({
    id: 'stairs',
    ideas: [
      {
        term: 'Climbing Stairs', idea: 'The last step was a single or a double. So the ways to step n are the ways to step n − 1 plus the ways to step n − 2. Start at the bottom and add your way up.',
        formula: 'ways(n) = ways(n − 1) + ways(n − 2)', use: 'Counting in how many ways something can be put together from pieces of fixed length: tile patterns, timetables, layouts.',
        breaks: 'All numbers are shifted by one. Check the start: there is exactly one way to stand at the bottom, which is to do nothing.',
        steps: [
          { kind: 'mark', goal: 'Which rows of slabs fill the path exactly?', say: 'A garden path of 4 metres. Slabs are 1 or 2 metres long, and none may be cut.', pic: { type: 'grid', cells: [['1 1 2', '2 2'], ['1 2 2', '2 1 1'], ['1 1 1', '1 2 1'], ['1 1 1 1', '2 1 2']], wide: 150, max: 54 }, want: [0, 1, 3, 5, 6], fills: ['sage'], miss: { 2: 'That is 5 metres. The neighbour will not be pleased.', 4: 'That is 3 metres, and one metre of mud.', 7: 'That is 5 metres as well.', 0: '1, 1 and 2 make 4.', 1: 'Two long ones make 4.', 3: '2, 1 and 1 make 4.', 5: '1, 2 and 1 make 4.', 6: 'Four short ones make 4.' }, nudge: 'Add up each row. Another order is another path.', aha: 'Five paths. Three end with a 1, two end with a 2. There is no other way to end.' },
          (r) => {
            const n = r.int(6, 8), b = r.int(3, n - 2), w = [1, 1]; for (let i = 2; i <= n; i++) w[i] = i === b ? 0 : w[i - 1] + w[i - 2]; const slots = seq(n + 1).filter((i) => i > 2 && i !== b);
            return { kind: 'fill', goal: 'How many ways lead to each step? Fill them in.', say: `The cat goes up one or two steps at a time. Step ${b} is broken, so it never lands there.`, pic: { type: 'row', items: w.map((x, i) => (i < 3 ? { t: String(x), fill: 'sky' } : i === b ? { t: '0', fill: 'rose' } : '')), under: w.map((_, i) => String(i)), max: 42 }, slots, want: Object.fromEntries(slots.map((i) => [i, w[i]])), tray: uniq([...slots.map((i) => w[i]), 1, 4, 7, w[n] + w[n - 1]]).sort((p, q) => p - q), reuse: true, no: 'The last jump came from one step below or from two. Add those two numbers.', nudge: 'Where can the last jump have come from?', aha: `${w[n]} ways to step ${n}. One small sum for each step, and no way was ever written down.` };
          },
          { kind: 'choose', from: 'Rafael, call centre', goal: 'How do you get the number for 30?', say: 'A day has 30 half hours. A call fills one, a demo fills two. How many different days are there? My program is listing them.', right: 'Add the counts for 29 and for 28', wrong: [['Double the count for 29', 'Only if as many days ended with a demo as with a call. Fewer do.'], ['Let the program finish its list', '1.3 million days, and next week somebody asks about 60 half hours.'], ['Multiply 30 by 29', 'That counts pairs of half hours, not days.']], nudge: 'What can the last thing of the day be?', aha: 'The day ends with a call or with a demo. Take it off, and two smaller counts are left.' },
          { kind: 'pad', from: 'Amina, review', goal: 'How many different numbers does it ask about?', say: 'ways(5) asks ways(4) and ways(3), and so on down to 1 and 0. That makes 15 calls.', pic: { type: 'tree', ...calls(5) }, answer: 6, traps: [[15, 'That is every call. Many of them ask the same thing again.'], [5, 'From 5 down to 0. Count the 0 as well.'], [8, 'Those are the calls at the bottom.']], nudge: 'Count each number once, however often it turns up.', aha: 'Six questions, asked 15 times. For 40 steps it is 41 questions, asked 331 million times.' },
        ],
      },
      {
        term: 'Min Cost Climbing Stairs', idea: 'To stand on a stair costs its own price plus the cheaper total of the two stairs before it. Fill in the totals from the bottom. No route is ever compared with another.',
        formula: 'n steps, two numbers in memory', use: 'The cheapest way through a line of stages where you may skip one: fuel stops, service stations, toll gates.',
        breaks: 'The first stairs come out too dear. You may begin on either of the first two, so each of them starts with its own price only.',
        steps: [
          (r) => {
            const v = seq(5).map(() => r.int(1, 9)), all = sets(v, (on) => seq(4).every((i) => on.includes(i) || on.includes(i + 1))).reverse(), win = all[0]; if (win.sum === all[1].sum || win.on.length < 2) return null; const out = seq(5).filter((i) => !win.on.includes(i)).sort((a, b) => v[a] - v[b]); if (!out.length || v[out[0]] >= Math.max(...win.on.map((i) => v[i]))) return null;
            return { kind: 'mark', goal: 'Which trolls do you pay, so that crossing costs as little as possible?', say: 'Five trolls on a bridge, each with a price. You can jump over one troll, but not over two in a row.', pic: { type: 'row', items: v.map((x) => ({ art: 'mask', t: String(x) })), max: 64 }, want: win.on, fills: ['butter'], tempting: [out[0]], miss: Object.fromEntries(seq(5).map((i) => [i, win.on.includes(i) ? 'Without that one it gets dearer, or the jump is too long.' : 'Paying that one makes the crossing dearer.'])), nudge: 'Of any two neighbours, you have to pay at least one.', aha: `${win.sum} coins. A cheap troll can still be a bad choice. The whole way counts.` };
          },
          (r) => {
            const c = seq(5).map(() => r.int(1, 9)), s = [c[0], c[1]]; for (let i = 2; i < 5; i++) s[i] = c[i] + Math.min(s[i - 1], s[i - 2]); s[5] = Math.min(s[4], s[3]); if (s[3] === s[4] || s[0] === s[1] || s[3] > s[4] === s[2] > s[3]) return null; const slots = [8, 9, 10, 11];
            return { kind: 'fill', goal: 'Fill in the least strength the frog needs to get that far.', say: 'Each leaf costs some strength. The frog hops to the next leaf or over one, and may begin on leaf 1 or 2.', pic: { type: 'grid', head: ['1', '2', '3', '4', '5', 'bank'], side: ['leaf', 'so far'], cells: [[...c, 0].map((x) => ({ t: String(x), fill: 'sky' })), [String(s[0]), String(s[1]), '', '', '', '']], max: 48 }, slots, want: Object.fromEntries(slots.map((k) => [k, s[k - 6]])), tray: uniq([...s.slice(2), s[4] + 1, c[2] + Math.max(s[0], s[1]), c[4] + Math.max(s[3], s[2]), Math.max(s[3], s[4])]).slice(0, 8).sort((p, q) => p - q), reuse: true, no: 'Its own number plus the smaller of the two totals before it.', nudge: 'The bank costs nothing. From which two leaves can it be reached?', aha: `${s[5]} for the whole pond. Every box looked at two totals and no further back.` };
          },
          { kind: 'choose', from: 'Petra, video editor', goal: 'Chapter 100 gets a save point. What is the cheapest total up to there?', say: 'A film of 5,000 chapters. A save point costs seconds, more in some chapters than in others. We may leave one chapter out, never two in a row.', right: 'Its cost plus the smaller total of 99 and 98', wrong: [['Its cost plus the smaller cost of 99 and 98', 'A cheap chapter can sit at the end of a dear way. Compare totals.'], ['Its cost plus the total up to 99, since that is the chapter before', 'You may leave 99 out.'], ['The sum of every second chapter', 'That is one plan out of a great many.']], nudge: 'Where was the save point before this one?', aha: 'Totals, not single costs. The save point before brings its whole past with it.' },
          { kind: 'choose', from: 'Marek, review', goal: 'c holds the price of each stair. What does the top cost?', say: 'a and b are the cheapest totals for standing on the last two stairs. The top is one step past the last stair.', pic: { type: 'code', lines: ['let a = c[0], b = c[1]', 'for (let i = 2; i < n; i++)', '  [a, b] = [b, c[i] + min(a, b)]', 'return ____'] }, mono: true, right: 'min(a, b)', wrong: [['b', 'b stands on the last stair. You can also jump over that one.'], ['a + b', 'One person, two places at once.'], ['a', 'That always jumps over the last stair, even when it is cheap.']], nudge: 'The top itself is free. Who can reach it?', aha: 'The top is one past the last stair. You reach it from the last one or from the one before.' },
        ],
      },
      {
        term: 'N-th Tribonacci Number', idea: 'Each number is the sum of the three before it. You do not need the whole row to go on: keep three numbers, add them up, drop the oldest.',
        formula: 'n steps, three numbers in memory', use: 'Any value that depends only on a few earlier ones: moving averages, sound filters, simple forecasts.',
        breaks: 'The first numbers come out wrong. Check the three start values, and whether you count from 0 or from 1.',
        steps: [
          (r) => {
            const [a, b, c] = seq(3).map(() => r.int(1, 4)), d = a + b + c, e = b + c + d; if (a === b && b === c) return null;
            return { kind: 'pad', goal: 'How many stitches does the next row get?', say: 'A scarf that gets out of hand. Each row has as many stitches as the three rows before it together.', pic: { type: 'bars', items: [a, b, c, d, '?'], under: ['1', '2', '3', '4', '5'] }, answer: e, unit: 'stitches', traps: slips(e, [[c + d, 'Only two rows. It takes three.'], [a + b + c + d, 'Four rows. The first one is out by now.'], [2 * d, 'It does not double. Add the last three.']]), nudge: 'Count three rows back from the question mark.', aha: `${b} + ${c} + ${d} = ${e}. The very first row no longer matters.` };
          },
          (r) => {
            const [a, b, c] = r.sample([1, 2, 3, 4, 5], 3), s = a + b + c, t = b + c + s, want = [b, c, s, c, s, t];
            return { kind: 'fill', goal: 'Do two rounds on this little board.', say: 'It has room for three numbers. Each round the oldest one goes, and the sum of all three comes in on the right.', pic: { type: 'grid', cells: [[a, b, c].map((x) => ({ t: String(x), fill: 'sky' })), ['', '', ''], ['', '', '']], side: ['start', '1', '2'], max: 62 }, slots: [3, 4, 5, 6, 7, 8], want: Object.fromEntries(want.map((x, i) => [i + 3, x])), tray: uniq([a, b, c, s, t, c + s, a + s]).slice(0, 8).sort((p, q) => p - q), reuse: true, no: 'Two numbers move one place to the left. The new one is the sum of the row above.', nudge: 'Which number drops out on the left?', aha: `Three places are enough, even after a million rounds. The ${a} is gone, and nobody asks for it.` };
          },
          (r) => {
            const k = r.int(4, 8);
            return { kind: 'dial', from: 'Dmitri, sensors', goal: 'What is the smallest number of old readings it must keep?', say: `Each new reading is guessed from the one before and the one ${k} back. The box kept 2 million and ran out of memory.`, frames: seq(10).map((i) => ({ type: 'row', items: seq(10).map((j) => (10 - j <= i + 1 ? { art: 'jar', fill: 'sage' } : '')), under: seq(10).map((j) => String(10 - j)), max: 34 })), ticks: seq(10).map((i) => `keep the last ${i + 1}`), want: k - 1, start: 0, low: `The reading ${k} back is gone before it is needed.`, high: 'It works, but the oldest ones are never asked again.', ends: ['few', 'many'], nudge: 'The number below a jar says how far back it is.', aha: `Two are used, ${k} are kept: the ones between are still waiting for their turn.` };
          },
          (r) => {
            const [a, b, c] = seq(3).map(() => r.int(1, 7)), ans = b + c + c; if (a === c || a === b || b === c) return null;
            return { kind: 'pad', from: 'Ngozi, review', goal: 'What is in c at the end?', say: 'It should be the sum of the old three.', pic: { type: 'code', lines: [`let a = ${a}, b = ${b}, c = ${c}`, 'a = b', 'b = c', 'c = a + b + c'] }, answer: ans, traps: slips(ans, [[a + b + c, 'That was the plan. But a and b were changed on the way.'], [3 * c, 'a took over the old b, not the c.'], [b + c, 'Three numbers go into the sum.']]), nudge: 'Go line by line and write down all three.', aha: `${ans}, not ${a + b + c}. Work out the sum first, then move the numbers along.` };
          },
        ],
      },
      {
        term: 'House Robber', idea: 'No two neighbours may be chosen. For each one compare two totals: take it and add the best from two back, or skip it and keep the best so far. One pass is enough.',
        formula: 'n steps, two totals in memory', use: 'Picking the most valuable things that may not stand next to each other: shifts with a rest between them, seats, bookings.',
        breaks: 'It fails when all values are negative. Decide whether choosing nothing is allowed, then start with 0 or with the first value.',
        steps: [
          (r) => {
            const v = seq(5).map(() => r.int(2, 12)), all = sets(v, loose), win = all[0], top = v.indexOf(Math.max(...v)); if (win.sum === all[1].sum || win.on.includes(top) || top === 0 || top === 4 || v.filter((x) => x === v[top]).length > 1) return null;
            return { kind: 'mark', goal: 'Which bushes give the most berries?', say: 'The hedgehog clears a bush, and the wasps move to the bushes beside it. Those are off the menu.', pic: { type: 'row', items: v.map((x) => ({ art: 'bush', t: String(x) })), max: 64 }, want: win.on, fills: ['butter'], tempting: [top], miss: Object.fromEntries(seq(5).map((i) => [i, win.on.includes(i) ? 'The best round includes that one.' : 'With that one you end up with fewer berries.'])), nudge: 'What do you lose when you take the fullest one?', aha: `${win.sum} berries. The fullest bush has ${v[top]} and costs you both its neighbours.` };
          },
          (r) => {
            const n = 6, v = seq(n).map(() => r.int(2, 9)), b = best(v), sing = v.map((x, i) => x + (b[i - 2] ?? 0)), rest = v.map((_, i) => b[i - 1] ?? 0), pick = seq(n).slice(1).map((i) => sing[i] > rest[i]); if (seq(n).some((i) => sing[i] === rest[i]) || pick.filter((x) => !x).length < 2 || pick.filter((x) => x).length < 2) return null;
            const upto = (k) => Object.fromEntries(seq(k + 1).flatMap((i) => [[n + i, String(sing[i])], [2 * n + i, String(rest[i])]])), ask = (i) => `Evening ${i + 1}. Sing: ${v[i]} + ${b[i - 2] ?? 0}. Rest: ${b[i - 1]}.`, asks = [...seq(n - 1).map((k) => ask(k + 1)), `Six evenings, ${b[n - 1]} coins at best.`];
            return { kind: 'trace', goal: 'Never sing two evenings in a row. Tap what brings more so far.', say: asks[0], asks, pic: { type: 'grid', head: seq(n).map((i) => String(i + 1)), side: ['fee', 'sing', 'rest'], cells: [v.map((x) => ({ t: String(x), fill: 'sky' })), seq(n).map((i) => (i ? '' : String(sing[0]))), seq(n).map((i) => (i ? '' : '0'))], max: 48 }, path: pick.map((x, i) => (x ? n : 2 * n) + i + 1), touch: [...seq(n - 1).map((i) => n + 1 + i), ...seq(n - 1).map((i) => 2 * n + 1 + i)], tempting: (pick[0] ? 2 * n : n) + 1, looks: seq(n).map((k) => ({ labels: upto(Math.min(k + 1, n - 1)) })), no: 'Look at the evening in the bubble, and take its larger box.', nudge: 'To sing adds to the best total of two evenings ago.', aha: `${b[n - 1]} coins. Each evening asks one thing: sing on top of two back, or rest?` };
          },
          { kind: 'choose', from: 'Leonie, news feed', goal: 'Which rule gets the most value out of it?', say: '10,000 places in a feed. An ad has a different value in each place, and no two ads may stand side by side.', right: 'Place by place: the better of take and skip', wrong: [['Take the best place, strike its neighbours, and repeat', 'With 6, 9, 7 it grabs the 9 and misses 13.'], ['Every second place, odd or even', 'With 9, 1, 1, 9 the best two are the ends. Neither half has both.'], ['Try every choice of places', 'With 10,000 places the sun goes out first.']], nudge: 'Try each rule on 6, 9, 7 and on 9, 1, 1, 9.', aha: 'Take: this value plus the best two back. Skip: the best one back. The larger one stays.' },
          { kind: 'trace', from: 'Tunde, review', goal: 'For 6, 9, 7 it says 22. Tap the wrong part.', say: 'No two neighbours may be taken. take: the best total with this one in it. skip: the best total without it.', pic: { type: 'tokens', lines: ['let take = 0, skip = 0', 'for (const v of values) {', '  const was = ⟦was:take⟧', '  take = ⟦sum:take + v⟧', '  skip = ⟦best:Math.max(skip, was)⟧', '}', 'return ⟦end:Math.max(take, skip)⟧'] }, path: ['sum'], tempting: 'best', miss: { was: 'It keeps the old number before it changes. Careful, and right.', best: 'Leave this one out, and the one before may be in or out. Right.', end: 'The last one may be in or out. Right.' }, nudge: '6 + 9 + 7 is 22. Who lets neighbours in?', aha: 'If this one is taken, the one before was skipped: skip + v. That gives 13.' },
        ],
      },
      {
        term: 'House Robber II', idea: 'In a ring the first and the last are neighbours, so at most one of them is chosen. Solve the row without the last one, then the row without the first one, and take the larger answer.',
        formula: 'two rows instead of one ring', use: 'Anything that wraps round: hours that run past midnight, lamps on a wheel, seats at a round table.',
        breaks: 'The first and the last are both chosen. Somewhere the ring is still treated as a row: print which ones were taken.',
        steps: [
          (r) => {
            const v = r.sample([3, 4, 5, 6, 7, 8, 9, 10, 11, 12], 5), ans = Math.max(...seq(5).map((i) => v[i] + v[(i + 2) % 5])), big = seq(5).sort((a, b) => v[b] - v[a]), gap = Math.abs(big[0] - big[1]); if (gap !== 1 && gap !== 4) return null; const three = Math.max(...seq(5).map((i) => v[i] + v[(i + 2) % 5] + v[(i + 4) % 5]));
            return { kind: 'pad', goal: 'How many biscuits can you take at most?', say: 'A round table with five plates. Clear as many as you like, but never two side by side. Aunt Vera is watching.', pic: { type: 'net', spots: [[1.5, 0], [3, 1.1], [2.4, 2.6], [0.6, 2.6], [0, 1.1]].map(([x, y], i) => ({ x, y, t: String(v[i]), fill: 'butter' })), links: seq(5).map((i) => ({ a: i, b: (i + 1) % 5 })) }, answer: ans, unit: 'biscuits', traps: slips(ans, [[v[big[0]] + v[big[1]], 'Those two plates stand side by side.'], [three, 'Three plates never fit round five. Two of them touch.'], [v[big[0]], 'That is one plate. There is room for a second.']]), nudge: 'How many plates fit, if no two may touch?', aha: `${ans} biscuits from two plates. In a row of five you could take three. Bent into a ring, its ends touch.` };
          },
          (r) => {
            const v = seq(5).map(() => r.int(2, 9)), one = best(v.slice(0, 4)), two = best(v.slice(1)), x = one[3], y = two[3], flat = best(v)[4]; if (x === y || flat === Math.max(x, y)) return null; const want = { 6: one[1], 7: one[2], 8: one[3], 12: two[1], 13: two[2], 14: two[3] };
            return { kind: 'fill', goal: 'Cut the ring twice, and fill in the best so far.', say: 'Five lamps on a wheel, so 5 touches 1. Lamps that touch may not both be on. How bright can it get?', pic: { type: 'grid', head: ['1', '2', '3', '4', '5'], side: ['lamp', 'no 5', 'no 1'], cells: [v.map((t) => ({ t: String(t), fill: 'sky' })), [String(one[0]), '', '', '', null], [null, String(two[0]), '', '', '']], max: 54 }, slots: [6, 7, 8, 12, 13, 14], want, tray: uniq([...Object.values(want), v[0] + v[1], flat]).slice(0, 9).sort((p, q) => p - q), reuse: true, no: 'The larger of two: the box before, or this lamp plus the box two back.', nudge: 'In the second row lamp 5 does not exist. In the third, lamp 1.', aha: `Without lamp 5: ${x}. Without lamp 1: ${y}. The larger one is the best the ring can do.` };
          },
          { kind: 'choose', from: 'Hamza, radio rota', goal: 'How do you find the best week?', say: 'The star host takes some days, never two in a row. Each day is worth a number of listeners. The plan repeats every week.', right: 'Solve it without Monday, then without Sunday', wrong: [['Solve it as a row of seven days', 'It may pick Monday and Sunday. Next week they touch.'], ['Solve the row, and drop Sunday if it clashes with Monday', 'Another week may be better than one with a hole in it.'], ['Solve two weeks and keep the first', 'The best fortnight need not have two equal halves.']], nudge: 'Which two days touch, although it does not look like it?', aha: 'Repeating makes a ring. Monday and Sunday are never both in, so one of them can always go.' },
          { kind: 'choose', from: 'Sofia, review', goal: 'Which ring gets a wrong answer?', say: 'No two neighbours may be taken. row gives the best sum for a row, and 0 for an empty one.', pic: { type: 'code', lines: ['const a = row(v.slice(1))', 'const b = row(v.slice(0, -1))', 'return Math.max(a, b)'] }, mono: true, right: '[7]', wrong: [['[7, 2]', 'Without the first: 2. Without the last: 7. The answer 7 is right.'], ['[5, 5, 5]', 'Any two of them touch, so 5 is right.'], ['[]', 'Nothing in, 0 out. That is right.']], nudge: 'Cut off the first, then the last. What is left?', aha: 'A ring of one loses its only lamp both times and gives 0. Answer that case first.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Coin Trays: put a total together from fixed pieces. Fewest pieces, number of ways, can it be done at all?
(() => {
  const seq = (n) => [...Array(n).keys()], uniq = (a) => [...new Set(a)], sum = (a) => a.reduce((s, x) => s + x, 0);
  const slips = (ans, list) => list.filter(([n], i) => n !== ans && n > 0 && list.findIndex(([m]) => m === n) === i);
  const fewest = (coins, n) => { const f = [0]; for (let x = 1; x <= n; x++) f[x] = 1 + Math.min(...coins.filter((c) => c <= x).map((c) => f[x - c]), Infinity); return f; };
  const orders = (parts, n) => { const f = [1]; for (let x = 1; x <= n; x++) f[x] = sum(parts.map((p) => f[x - p] ?? 0)); return f; };
  const picks = (parts, n) => { const f = [1, ...Array(n).fill(0)]; for (const p of parts) for (let x = p; x <= n; x++) f[x] += f[x - p]; return f; };
  const SQ = seq(12).slice(1).map((i) => i * i), need = fewest(SQ, 100);
  const split = (n) => { const out = []; while (n) { const q = SQ.filter((s) => s <= n && need[n - s] === need[n] - 1).pop(); out.push(q); n -= q; } return out; };
  const largestFirst = (n) => { const out = []; while (n) { const q = SQ.filter((s) => s <= n).pop(); out.push(q); n -= q; } return out; };

  ODD.set({
    id: 'coins',
    ideas: [
      {
        term: 'Coin Change', idea: 'Find the fewest coins for every amount from 0 up. For each amount try every coin as the last one: take it off, look up what is left, add one, keep the smallest. Starting with the largest coin can go wrong.',
        formula: 'amount × number of kinds of coins', use: 'Change machines, cutting to fixed lengths, packing in fixed sizes: the pieces are given, and each piece costs.',
        breaks: 'It returns Infinity or a huge number. Some amounts cannot be paid at all. Say so clearly, and test a set without a coin of 1.',
        steps: [
          (r) => {
            const [b, c, T] = r.pick([[5, 6, 10], [4, 6, 8], [3, 4, 6], [7, 10, 14]]), values = r.shuffle([c, b, b, 1, 1, 1, 1]);
            return { kind: 'mark', goal: `Put exactly ${T} on the parcel, with as few stamps as you can.`, say: 'These are all the stamps in the drawer. Grandpa collects them and hates to part with any.', pic: { type: 'row', items: values.map((v) => ({ t: String(v), fill: 'butter' })), max: 52 }, rule: { name: 'sum', values, want: T, count: true }, unit: 'stamps', nudge: 'What happens if the largest one stays in the drawer?', aha: `Two stamps of ${b}. With the ${c} you would need ${1 + T - c}.` };
          },
          (r) => {
            const [b, c] = r.pick([[3, 4], [4, 5], [3, 5], [4, 6], [5, 6]]), f = fewest([1, b, c], 8), slots = [3, 4, 5, 6, 7, 8];
            return { kind: 'fill', goal: 'What is the smallest number of coins for each amount?', say: `A machine gives change with coins of 1, ${b} and ${c}. The amount is written below each box.`, pic: { type: 'row', items: f.map((x, i) => (i < 3 ? { t: String(x), fill: 'sky' } : '')), under: f.map((_, i) => String(i)), max: 40 }, slots, want: Object.fromEntries(slots.map((i) => [i, f[i]])), tray: [1, 2, 3, 4], reuse: true, no: 'Take one coin off. Which leftover needs the fewest? Then add one.', nudge: `For 8, look at the boxes 7, ${8 - b} and ${8 - c}.`, aha: `8 takes ${f[8]} coins. You looked into three boxes, never at all the ways to pay.` };
          },
          (r) => {
            const b = r.int(6, 10), k = r.int(2, 4), T = k * b, c = r.int((k - 1) * b + 1, T - k), first = 1 + T - c;
            return { kind: 'pad', from: 'Aisha, downloads', goal: `How many requests does a file of ${T} MB need at least?`, say: `The server hands out blocks of exactly 1, ${b} or ${c} MB. We fetch 40,000 such files a night, so each request counts.`, pic: { type: 'row', items: ['1', String(b), String(c)].map((t) => ({ t, art: 'box' })), max: 84 }, answer: k, traps: slips(k, [[first, `${c} first, then single ones. Try it without the ${c}.`], [2, `No two blocks make exactly ${T}.`], [T, 'Only single blocks. There are larger ones.']]), nudge: 'The largest block is not always part of the best answer.', aha: `${k} blocks of ${b}. Starting with the ${c} costs ${first}, and nothing warns you.` };
          },
          { kind: 'choose', from: 'Radu, review', goal: 'f[x] is the fewest coins for x. How must the last line end?', say: 'All boxes except the first one start at Infinity.', pic: { type: 'code', lines: ['f[0] = 0', 'for (let x = 1; x <= sum; x++)', '  for (const c of coins)', '    if (c <= x)', '      f[x] = min(f[x], ____)'] }, mono: true, right: 'f[x - c] + 1', wrong: [['f[x - c] + c', 'That adds the value of the coin. You are counting coins.'], ['f[x - 1] + 1', 'That always pays with a coin of 1.'], ['f[c] + 1', 'That is the best way to pay c itself, and one coin more.']], nudge: 'One coin c goes on the table. What is left to pay?', aha: 'The rest is worked out already, and this coin is one more. If the rest is Infinity, so is this.' },
        ],
      },
      {
        term: 'Combination Sum IV', idea: 'Count the ways to reach a total when the order matters. Every way ends with some part. Take that part off and look up how many ways there were for the rest. Add this up over all possible last parts.',
        formula: 'total × number of parts', use: 'Rhythms, key sequences, plans made of steps: counting rows of things and not heaps of things.',
        breaks: 'The numbers explode or overflow. Such counts grow very fast, so ask early whether only a remainder is wanted.',
        steps: [
          (r) => {
            const [a, b, n] = r.pick([[1, 3, 4], [1, 2, 3], [1, 4, 5], [2, 3, 7], [2, 5, 9], [1, 3, 5]]), ans = orders([a, b], n)[n], few = picks([a, b], n)[n];
            return { kind: 'pad', goal: `How many different rhythms fill a bar of ${n} beats?`, say: `A drummer knows two notes. The short one lasts ${a === 1 ? '1 beat' : `${a} beats`}, the long one ${b}.`, pic: { type: 'row', items: Array(n).fill(''), under: seq(n).map((i) => String(i + 1)), max: 44 }, answer: ans, unit: 'rhythms', traps: slips(ans, [[few, 'Long then short sounds different from short then long.'], [ans + 1, 'One of them does not fill the bar, or you have it twice.'], [ans - 1, 'There is one more. Move the long note around.']]), nudge: 'Swap two notes. Do you hear the difference?', aha: `${ans} rhythms, but only ${few === 1 ? '1 way' : `${few} ways`} to pick the notes. The order makes the difference.` };
          },
          (r) => {
            const [a, b] = r.pick([[1, 3], [1, 4], [2, 3], [1, 2], [1, 5]]), top = b + 3, f = orders([a, b], top); if (f[top] < 2) return null;
            const known = (x) => Object.fromEntries(seq(x).map((i) => [i, String(f[i])])), ask = (x) => `Box ${x}: a string of that length ends with a bead of ${a} or of ${b}. Which two boxes count what came before?`, asks = [...seq(4).map((k) => ask(b + k)), `${f[top]} strings of length ${top}.`];
            return { kind: 'trace', goal: 'Tap the two boxes that make the next number.', say: asks[0], asks, pic: { type: 'row', items: seq(top + 1).map((i) => (i < b ? String(f[i]) : i === b ? { t: '?', fill: 'butter' } : '')), under: seq(top + 1).map(String), max: 44 }, path: seq(4).map((k) => [b + k - a, b + k - b]), looks: seq(5).map((k) => (k < 4 ? { labels: { ...known(b + k), [b + k]: '?' }, fills: { [b]: k ? 'paper' : 'butter', [b + k]: 'butter' } } : { labels: known(top + 1), fills: { [top]: 'sage' } })), tempting: b, no: `Take the last bead off. The string gets ${a} or ${b} shorter.`, nudge: 'The number under a box is the length of the string.', aha: `Every possible last bead has its own box. So the order counts without anybody thinking of it.` };
          },
          { kind: 'mark', from: 'Wen, analytics', goal: 'Where is 1 then 2 not the same as 2 then 1?', say: 'We count the ways to reach a total. I need to know where the order counts.', pic: { type: 'grid', cells: [['notes in a bar', 'coins in a till'], ['stamps on a letter', 'moves in a dance'], ['days of a tour', 'weights on a scale']], wide: 150, max: 58 }, want: [0, 3, 4], fills: ['sage'], miss: { 1: 'Shake the till. It still holds the same money.', 2: 'The post office adds them up in any order.', 5: 'The scale shows the same in the end.', 0: 'Long then short is another rhythm.', 3: 'Swap two moves and it is another dance.', 4: 'First the sea, then the hills: that is another tour.' }, nudge: 'Swap two parts in your head. Does it become something else?', aha: 'Ask it before you count: would anybody notice if two parts changed places?' },
          { kind: 'trace', from: 'Carlos, review', goal: 'It counts "1, 2" and "2, 1" as one. Which loop belongs inside?', say: 'It should count every order. One loop goes over the notes, one over the lengths.', pic: { type: 'tokens', lines: ['⟦zero:count[0] = 1⟧', 'for (⟦note:const c of notes⟧)', '  for (⟦len:let x = c; x <= n; x++⟧)', '    ⟦add:count[x] += count[x - c]⟧', 'return ⟦ret:count[n]⟧'] }, path: ['note'], tempting: 'len', miss: { zero: 'One way to fill nothing. That is right.', len: 'It is inside already. That is the trouble.', add: 'The sum is right. It is done in the wrong turns.', ret: 'That is the box you want.' }, nudge: 'Here all the 1s are used up before the first 2 comes.', aha: 'Lengths outside, notes inside. Then each length tries every note as its last one.' },
        ],
      },
      {
        term: 'Perfect Squares', idea: 'It is the coin problem with square coins: 1, 4, 9, 16 and so on. For each number try every square as the last one, look up the rest, add one and keep the smallest.',
        formula: 'n × √n steps', use: 'Rarely as it stands. It shows that a problem without coins can still be the coin problem. Look for what plays the coin.',
        breaks: 'It takes the largest square first and gets 4 for 12, where 3 are enough. Compare it with a slow search on small numbers.',
        steps: [
          (r) => {
            const [n, good, first, odd, more] = r.pick([[12, [4, 4, 4], [9, 1, 1, 1], [9, 3], [4, 4, 1, 1, 1, 1]], [18, [9, 9], [16, 1, 1], [10, 8], [9, 4, 4, 1]], [32, [16, 16], [25, 4, 1, 1, 1], [20, 12], [16, 4, 4, 4, 4]], [72, [36, 36], [64, 4, 4], [40, 32], [36, 16, 16, 4]]]), pic = (a) => ({ pic: { type: 'row', items: a.map(String), max: 40 } });
            return { kind: 'choose', goal: `${n} dancers form square blocks. Which split has the fewest blocks?`, say: 'Four dancers make a block of 2 by 2, nine make 3 by 3. Every block has to be a square.', right: pic(good), wrong: [[pic(first), `${first.length} blocks. The largest block first is not always best.`], [pic(odd), `${odd[0] === 9 ? odd[1] : odd[0]} dancers do not make a square.`], [pic(more), 'Those are all squares, but there are more blocks than needed.']], nudge: 'Check first that every number is a square.', aha: `${good.length} blocks of ${good[0]}. The ${first[0]} looks tempting and leaves crumbs.` };
          },
          (r) => {
            const n = r.int(10, 15), qs = [1, 4, 9], want = Object.fromEntries(qs.flatMap((q, i) => [[i * 4 + 1, n - q], [i * 4 + 3, need[n - q] + 1]]));
            return { kind: 'fill', goal: 'Fill in what is left, and how many patches that makes.', say: `A quilt of ${n} fields, sewn from square patches of 1, 4 or 9. Sew one patch, then look up the rest.`, pic: { type: 'table', cols: ['patch', 'left', 'rest needs', 'total'], rows: qs.map((q) => [String(q), '', String(need[n - q]), '']) }, slots: [1, 3, 5, 7, 9, 11], want, tray: uniq([...Object.values(want), 2, 4, n - 5]).slice(0, 9).sort((p, q) => p - q), reuse: true, no: `Left: ${n} minus the patch. Total: one more than the rest needs.`, nudge: 'Row by row. The rest has been worked out for you.', aha: `${n} needs ${need[n]} patches. Three tries, instead of every way to cut up ${n}.` };
          },
          (r) => {
            const n = r.pick([12, 18, 32, 41, 43, 48, 61, 72]), ans = need[n], first = largestFirst(n);
            return { kind: 'pad', from: 'Anouk, solar roofs', goal: `An order of exactly ${n} panels: how many fields at least?`, say: 'Panels come in square fields of 1, 4, 9, 16 and so on. Each field needs its own converter, and those are dear.', pic: { type: 'row', items: SQ.slice(0, 7).map(String), max: 46 }, answer: ans, unit: 'fields', traps: slips(ans, [[first.length, `${first[0]} first, then crumbs. Try it without the ${first[0]}.`], [ans + 1, 'One fewer is enough.'], [1, `${n} is not a square itself.`]]), nudge: 'Leave the largest field out for once.', aha: `${split(n).join(' + ')} = ${n}. Look for the best rest, not for the largest start.` };
          },
          { kind: 'choose', from: 'Ravi, load test', goal: 'Of all numbers up to a million: how many squares can one need?', say: 'I add squares until the number is reached, and always with as few as possible. I want to know when an answer is suspicious.', right: 4, wrong: [[20, 'A good guess for halving. Squares do better.'], [1000, 'That is the side of the largest square, not a count.'], [1000000, 'Only if you never use anything but ones.']], nudge: 'Try 7, then 12, then 23. Does it keep growing?', aha: 'Four are always enough, for any whole number. An answer of 5 means a bug.' },
        ],
      },
      {
        term: 'Partition Equal Subset Sum', idea: 'Two equal halves exist when some of the things add up to exactly half of the total. Keep the set of sums you can reach. Each new thing adds itself to every sum so far.',
        formula: 'number of things × half the total', use: 'Dividing luggage, teams or an estate in two, and finding out whether an exact match exists at all.',
        breaks: 'It searches for a long time and finds nothing. If the total is odd, or one thing weighs more than half, stop before you start.',
        steps: [
          (r) => {
            const v = seq(6).map(() => r.int(1, 9)), all = sum(v), h = all / 2; if (all % 2 || v.includes(h) || Math.max(...v) > h) return null; const hits = seq(64).filter((m) => sum(v.filter((_, i) => m & (1 << i))) === h).length; if (!hits || hits > 6) return null;
            return { kind: 'mark', goal: 'Put half of the weight into the left hand.', say: 'Six bags to carry home. If one side is heavier, you walk in circles.', pic: { type: 'row', items: v.map((x) => ({ art: 'bag', t: String(x) })), max: 58 }, rule: { name: 'sum', values: v, want: h }, unit: 'kg', nudge: 'How much is half? Then forget about the right hand.', aha: `Half is ${h} kg. Once one hand is right, the other one is right by itself.` };
          },
          (r) => {
            const w = r.sample([1, 2, 3, 4, 5, 6, 7, 8], 3), groups = []; let lit = [0]; for (const x of w) { const add = lit.map((t) => t + x); groups.push(add); lit = [...lit, ...add]; } if (new Set(lit).size < 8 || Math.max(...lit) > 14) return null;
            const on = (k) => [0, ...groups.slice(0, k).flat()], asks = [`Three weights, one after the other. First a ${w[0]}: add it to every lit total.`, `Now a ${w[1]}. Add it to every lit total.`, `Last a ${w[2]}. Add it to every lit total.`, 'All three weights are in.'];
            return { kind: 'trace', goal: 'Which totals can you weigh now? Tap the new ones.', say: asks[0], asks, pic: { type: 'grid', cells: seq(3).map((y) => seq(5).map((x) => (y + x ? String(y * 5 + x) : { t: '0', fill: 'butter' }))), max: 56 }, path: groups, looks: seq(4).map((k) => ({ fills: Object.fromEntries(on(k).map((i) => [i, 'butter'])) })), trail: 'butter', no: 'No lit total plus this weight makes that.', nudge: 'Start from 0, then from each other lit number.', aha: 'Three weights, seven totals. Each new weight adds itself to everything that was there.' };
          },
          { kind: 'choose', from: 'Ilse, test runs', goal: 'Which question do you ask the computer?', say: '200 tests, and I know the seconds for each: 3,600 in all. Two machines. Can both finish in the same second?', right: 'Do some of the tests add up to 1,800?', wrong: [['Can each of the two machines get 100 tests?', 'Equal in number is not equal in seconds.'], ['Is the longest test under 1,800?', 'A good sign, but not an answer.'], ['Is it even when we deal them out in turns?', 'That tries one split out of far too many.']], nudge: 'If one machine is right, what about the other?', aha: 'Two machines, one question: is exactly half within reach? The other half follows.' },
          { kind: 'choose', from: 'Pablo, review', goal: 'Each weight may be used once. Which loop fits in the gap?', say: 'can[s] says whether s is within reach. With weights of 3 and 5 it claims to reach 6.', pic: { type: 'code', lines: ['const can = [true]', 'for (const w of weights)', '  for (____)', '    if (can[s - w]) can[s] = true', 'return can[half]'] }, mono: true, right: 'let s = half; s >= w; s--', wrong: [['let s = w; s <= half; s++', '0 lights 3, and 3 lights 6 in the same round. One weight, used twice.'], ['let s = half; s > w; s--', 'It stops too early. A weight on its own is never counted.'], ['let s = 0; s < w; s++', 'These totals are all smaller than the weight.']], nudge: 'What does it read: totals from before, or from this round?', aha: 'From the top down, each total only reads smaller ones that this weight has not touched yet.' },
        ],
      },
      {
        term: 'Integer Break', idea: 'Cut a number into whole parts so that their product is as large as possible. A part of 5 or more always gains when it is cut, so only small parts remain. Two threes beat three twos, so threes come first.',
        formula: '3 × 3 > 2 × 2 × 2', use: 'Sharing a fixed budget between things that multiply: wheels of a lock, stages of a gear, rows and columns.',
        breaks: 'The product overflows for large numbers. It grows like 3 to the power of n / 3, so use big integers or keep a remainder.',
        steps: [
          (r) => {
            const n = r.int(8, 13), a = Math.floor(n / 2), b = n - a, most = a * b;
            return { kind: 'dial', goal: 'Two wheels share the teeth. When are there the most codes?', say: `A bicycle lock with ${n} teeth in all. Wheels with 2 and 5 teeth would make 2 × 5 codes.`, frames: seq(n - 1).map((i) => ({ type: 'bars', max: most * 1.1, items: [{ n: i + 1, t: 'wheel 1', fill: 'sky' }, { n: n - i - 1, t: 'wheel 2', fill: 'sky' }, { n: (i + 1) * (n - i - 1), t: 'codes', fill: 'butter' }] })), ticks: seq(n - 1).map((i) => `${i + 1} and ${n - i - 1} teeth`), want: a === b ? a - 1 : [a - 1, b - 1], start: 0, low: 'The first wheel is too small. It holds the codes down.', high: 'Now the second wheel is too small.', ends: ['1 tooth', 'nearly all'], nudge: 'Turn a little and watch the last bar.', aha: `${a} × ${b} = ${most} codes. The more equal the two wheels, the more codes.` };
          },
          (r) => {
            const p = [2, 3, ...r.sample([4, 5, 6, 7, 8], 3).sort((a, b) => a - b)], cut = p.map((x) => Math.floor((x * x) / 4));
            return { kind: 'fill', goal: 'Cut each number in two. What is the largest product?', say: 'A wheel of 9 could become 2 and 7. That makes 14 codes instead of 9. Better cuts exist.', pic: { type: 'grid', cells: [p.map((x) => ({ t: String(x), fill: 'sky' })), p.map(() => '')], side: ['whole', 'cut'], max: 58 }, slots: seq(5).map((i) => i + 5), want: Object.fromEntries(cut.map((x, i) => [i + 5, x])), tray: [1, 2, 4, 6, 9, 12, 16], reuse: true, no: 'Cut as near to the middle as you can, then multiply.', nudge: 'Is the product larger than the number itself?', aha: 'A 2 or a 3 loses when you cut it, a 4 comes out the same, and everything larger gains.' };
          },
          (r) => {
            const n = r.int(10, 16), k = n % 3 === 1 ? (n - 4) / 3 : Math.floor(n / 3), parts = [...Array(k).fill(3), ...(n % 3 === 1 ? [4] : n % 3 === 2 ? [2] : [])], ans = parts.reduce((a, x) => a * x, 1), half = Math.floor(n / 2);
            return { kind: 'pad', from: 'Yusuf, game balance', goal: `What is the highest damage with ${n} points?`, say: `A player shares ${n} whole points among any number of boosts. The damage is all the boosts multiplied.`, answer: ans, traps: slips(ans, [[half * (n - half), 'Two big boosts. Cut them up and you gain.'], ...(n % 3 === 1 ? [[3 ** (k + 1), 'One boost is only a 1, which is a waste. Turn 3 and 1 into 2 and 2.']] : []), ...(n % 2 === 0 ? [[2 ** half, 'All twos. Three twos make 8, two threes make 9.']] : []), [n, 'All points in one boost. Share them out.']]), nudge: 'Which parts are worth cutting, and which are not?', aha: `${parts.join(' × ')} = ${ans}. Threes wherever you can, and never a 1.` };
          },
          { kind: 'mark', from: 'Mira, review', goal: 'One cut is a must. For which n is this code wrong?', say: 'It should give the largest product when n is cut at least once.', pic: { type: 'group', way: 'down', share: [2, 1], pics: [{ type: 'code', lines: ['const r = n % 3, k = (n - r) / 3', 'if (r == 0) return 3 ** k', 'if (r == 1) return 3 ** (k-1) * 4', 'return 3 ** k * 2'] }, { type: 'row', items: ['2', '3', '4', '5', '6', '7'], max: 50, touch: true }] }, want: [0, 1], fills: ['rose'], miss: { 0: 'Cut a 2 and you get 1 × 1. What does the code say?', 1: 'Cut a 3 and you get 2 × 1. What does the code say?', 2: '2 × 2 is 4, and that is one cut. Right.', 3: '3 × 2 is 6. Right.', 4: '3 × 3 is 9. Right.', 5: '3 × 4 is 12. Right.' }, nudge: 'Which numbers does it hand back without cutting them?', aha: '2 and 3 are better left whole, but the cut is a must. Small cases need a line of their own.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Ribbons: mirrors, cuts and rising lines in one long strip.
(() => {
  const seq = (n) => [...Array(n).keys()], uniq = (a) => [...new Set(a)], big = (n) => n.toLocaleString('en-GB');
  const slips = (ans, list) => list.filter(([n], i) => n !== ans && n > 0 && list.findIndex(([m]) => m === n) === i);
  // How many steps outwards still match, starting with l and r.
  const grow = (s, l, r) => { let k = 0; while (l - k >= 0 && r + k < s.length && s[l - k] === s[r + k]) k += 1; return k; };
  const mirrors = (s) => seq(s.length).flatMap((i) => seq(s.length - i).map((k) => [i, i + k])).filter(([a, b]) => seq(b - a + 1).every((k) => s[a + k] === s[b - k])).sort((p, q) => q[1] - q[0] - p[1] + p[0]);
  // Readings of a row of digits as 1 to 26. loose: treats a 0 as if it were like any other digit.
  const readings = (d, loose = false) => { const f = [1]; d.forEach((x, i) => { const two = i ? d[i - 1] * 10 + x : 0; f.push((x || loose ? f[i] : 0) + (i && two <= 26 && (loose ? two > 0 : two >= 10) ? f[i - 1] : 0)); }); return f; };
  const rising = (v) => { const out = seq(1 << v.length).map((m) => seq(v.length).filter((i) => m & (1 << i))).filter((on) => on.every((i, k) => !k || v[on[k - 1]] < v[i])).sort((a, b) => b.length - a.length); return { on: out[0], only: out[0].length > out[1].length }; };

  ODD.set({
    id: 'ribbons',
    ideas: [
      {
        term: 'Longest Palindromic Substring', idea: 'A piece that reads the same from both ends has a middle. Try every possible middle and grow outwards as long as both sides agree. Keep the longest piece you see.',
        formula: 'about n × n steps, no extra memory', use: 'Mirrored patterns in genes, sounds and pictures, and loops that must run backwards without a jump.',
        breaks: 'It crawls on long texts. Somebody cuts out every piece and turns it round. Start from the middle and compare two letters at a time.',
        steps: [
          (r) => {
            const arts = r.sample(['star', 'drop', 'flower', 'bell', 'cup', 'key', 'cake'], 3), s = seq(8).map(() => r.int(0, 2)), m = mirrors(s), len = m[0][1] - m[0][0] + 1; if (len < 4 || len > 6 || m[1][1] - m[1][0] + 1 === len) return null; const want = seq(len).map((k) => m[0][0] + k);
            return { kind: 'mark', goal: 'Mark the longest piece that looks the same from both ends.', say: 'A customer wants a bracelet from this string. One piece, no gaps, the same in the mirror.', pic: { type: 'row', items: s.map((x) => ({ art: arts[x] })), max: 44 }, want, fills: ['butter'], miss: Object.fromEntries(seq(8).map((i) => [i, want.includes(i) ? 'The longest piece goes through that bead.' : 'The longest piece does not reach that bead.'])), nudge: 'Find a middle, then compare left and right.', aha: `${len} beads. Start in the middle, compare pair by pair, and stop at the first that differs.` };
          },
          (r) => {
            const s = seq(7).map(() => r.pick(['A', 'B', 'C'])), len = seq(7).map((i) => 2 * grow(s, i, i) - 1), most = Math.max(...len); if (most < 5 || uniq(len).length < 3) return null; const slots = [1, 2, 3, 4, 5];
            return { kind: 'fill', goal: 'For each middle, how long does the mirrored piece get?', say: 'Try every letter as the middle. One step left and one step right, as long as the two match.', pic: { type: 'grid', cells: [s.map((t) => ({ t, fill: 'sky' })), len.map((x, i) => (slots.includes(i) ? '' : String(x)))], max: 46 }, slots: slots.map((i) => i + 7), want: Object.fromEntries(slots.map((i) => [i + 7, len[i]])), tray: [1, 3, 5, 7], reuse: true, no: 'Go out step by step. Both sides must show the same letter.', nudge: 'The piece is one letter long before you take a step.', aha: `${most} is the longest with a letter in the middle. You never had to turn a piece round.` };
          },
          { kind: 'choose', from: 'Tove, animation', goal: 'Which search would you write?', say: '5,000 frames of film. I want the longest stretch that looks the same when it runs backwards, so that it can swing to and fro.', right: 'From each middle, outwards while both sides match', wrong: [['Test every stretch of the film, beginning with the longest', '12 million stretches, and each one is compared frame by frame.'], ['Turn the film round and find the longest match', 'A scene and its mirror may both be in the film, far apart.'], ['From both ends of the film, inwards', 'That tells you about the whole film only.']], nudge: 'Where do you stand to check a stretch with little looking?', aha: 'A bad middle is given up after one look. That is where the time is saved.' },
          { kind: 'choose', from: 'Piet, review', goal: 'It finds "level", but never "noon". Which line is missing?', say: 'grow(l, r) goes outwards from l and r as long as both letters match.', pic: { type: 'code', lines: ['for (let i = 0; i < n; i++) {', '  grow(i, i)', '  ____', '}'] }, mono: true, right: 'grow(i, i + 1)', wrong: [['grow(i + 1, i + 1)', 'The next letter as the middle. The loop gets there by itself.'], ['grow(i - 1, i + 1)', 'Again with a letter in the middle. There is none in noon.'], ['grow(0, i)', 'That ties the left end to the first letter.']], nudge: 'What is exactly in the middle of noon?', aha: 'The middle can be the gap between two letters. Each turn tries the letter and the gap after it.' },
        ],
      },
      {
        term: 'Palindromic Substrings', idea: 'Count the pieces that read the same both ways. Grow from each middle: every step outwards that still matches is one more piece. Equal pieces in different places count separately.',
        formula: 'pieces = matching steps from all middles', use: 'Symmetry in genes, signals and patterns: finding out how often something mirrors itself, not only where it does so best.',
        breaks: 'The count is too low for a word like AABB. Check that the gaps between the letters are tried as middles too.',
        steps: [
          { kind: 'mark', goal: 'Which pieces of BANANA read the same both ways?', say: 'Stickers for a glass door. People read them from inside and from outside.', pic: { type: 'grid', cells: [['BAN', 'ANA'], ['ANANA', 'NANA'], ['NAN', 'ANAN']], wide: 150, max: 58 }, want: [1, 2, 4], fills: ['sage'], miss: { 0: 'From the other end it says NAB.', 3: 'From the other end it says ANAN.', 5: 'From the other end it says NANA.', 1: 'Read ANA from the right.', 2: 'Read ANANA from the right.', 4: 'Read NAN from the right.' }, nudge: 'Compare the first letter with the last, then the next two.', aha: 'Take both ends off ANANA: NAN. Again: A. What is left is always a mirror piece too.' },
          (r) => {
            const s = seq(4).map(() => r.pick(['A', 'B'])), at = seq(7).map((k) => grow(s, k >> 1, (k + 1) >> 1)), all = at.reduce((a, b) => a + b, 0); if (all < 6 || all > 9 || !at.includes(0)) return null; const slots = [1, 2, 3, 4, 5];
            return { kind: 'fill', goal: 'How many mirrored pieces grow from each middle?', say: 'A middle is a letter or the gap between two. A letter alone is a piece, and so is each wider one that still matches.', pic: { type: 'grid', cells: [seq(7).map((k) => (k % 2 ? 'gap' : { t: s[k / 2], fill: 'sky' })), at.map((x, k) => (slots.includes(k) ? '' : String(x)))], max: 46 }, slots: slots.map((k) => k + 7), want: Object.fromEntries(slots.map((k) => [k + 7, at[k]])), tray: [0, 1, 2, 3], reuse: true, no: 'Go outwards from there and count for as long as both sides match.', nudge: 'A gap starts at 0, a letter starts at 1.', aha: `${all} pieces from 7 middles. Add them up, and none is counted twice.` };
          },
          (r) => {
            const n = r.pick([10, 20, 30, 40, 50, 100]), ans = (n * (n + 1)) / 2;
            return { kind: 'pad', from: 'Khalid, monitoring', goal: `${n} readings, all equal. How many rows does that make?`, say: 'My sensor says OK all day. We store every stretch that reads the same backwards, one row in the table for each.', answer: ans, unit: 'rows', traps: slips(ans, [[n, 'Those are the single ones. Two in a row look the same backwards too.'], [n * n, 'From a to b and from b to a is one stretch.'], [(n * (n - 1)) / 2, 'The single readings are missing.']]), nudge: 'Every stretch counts here. How many start at the first reading?', aha: `${n} readings, ${big(ans)} rows. Counting them is cheap, storing them is not.` };
          },
          { kind: 'trace', from: 'Signe, review', goal: 'In "level" it finds 5 of the 7 pieces. Tap why.', say: 'grow starts at a middle and moves outwards. n is the length of the word.', pic: { type: 'tokens', lines: ['const grow = (l, r) => {', '  while (⟦lo:l > 0⟧ && ⟦hi:r < n⟧', '    && ⟦same:s[l] === s[r]⟧) {', '    ⟦more:total += 1⟧', '    ⟦left:l -= 1⟧', '    ⟦right:r += 1⟧', '  }', '}'] }, path: ['lo'], tempting: 'hi', miss: { hi: 'The last letter is n − 1, so below n is right.', same: 'Both sides must match. That is the whole idea.', more: 'One more piece for each step that matches. Right.', left: 'One to the left. Right.', right: 'One to the right. Right.' }, nudge: 'Which two pieces are missing, and where do they begin?', aha: 'The first letter is 0, so l may be 0: l >= 0. L and LEVEL both begin there.' },
        ],
      },
      {
        term: 'Decode Ways', idea: 'Digits stand for letters, 1 to 26, without gaps. A reading ends with one digit or with two. So the readings up to a place are those one back plus those two back, as far as these endings are letters at all.',
        formula: 'ways(i) = ways(i − 1) + ways(i − 2), where allowed', use: 'Codes without separators: how many meanings does one message have, and is that a problem?',
        breaks: 'All counts come out as 0. An empty text has exactly one reading, so the very first box is 1 and not 0.',
        steps: [
          { kind: 'mark', goal: 'Which letters can the ribbon mean?', say: 'A is 1, B is 2, up to Z is 26. The ribbon says 2 1 5, and nobody left any gaps.', pic: { type: 'grid', cells: [['BAE', 'TOE'], ['UE', 'BO'], ['BAD', 'U']], wide: 130, max: 58 }, want: [0, 2, 3], fills: ['sage'], miss: { 0: 'B is 2, A is 1, E is 5.', 2: 'U is 21, E is 5.', 3: 'B is 2, O is 15.', 1: 'T is 20. There is no 0 on the ribbon.', 4: 'D is 4. The ribbon ends with a 5.', 5: 'U is 21. Then the 5 is left over.' }, nudge: 'Write the numbers of the letters side by side.', aha: 'Three readings. Each one ends with a 5 or with a 15. There is no third way to end.' },
          (r) => {
            const d = seq(5).map(() => r.pick([1, 1, 2, 2, 3, 4, 5, 6, 7, 8])), f = readings(d), pairs = seq(4).filter((i) => d[i] * 10 + d[i + 1] <= 26).length; if (f[5] < 3 || pairs < 2 || pairs > 3) return null; const slots = [8, 9, 10, 11];
            return { kind: 'fill', goal: 'How many readings are there up to each digit?', say: 'A is 1, Z is 26. A digit stands alone, or it joins the one before it if that makes 10 to 26.', pic: { type: 'grid', cells: [[null, ...d.map((t) => ({ t: String(t), fill: 'sky' }))], ['1', '1', '', '', '', '']], side: ['digit', 'ways'], max: 50 }, slots, want: Object.fromEntries(slots.map((k) => [k, f[k - 6]])), tray: uniq([1, 2, 3, 4, 5, 6, f[5], f[4]]).sort((a, b) => a - b), reuse: true, no: 'Alone: one box back. Joined with the digit before: two boxes back. Add what is allowed.', nudge: 'Is the pair 26 or less? Then two boxes count.', aha: `${f[5]} readings. Each box asked one box back, and two back if the pair was 26 or less.` };
          },
          { kind: 'choose', from: 'Devi, old machines', goal: 'What would you tell the team?', say: 'The machine prints its events, numbered 1 to 26, without gaps. The log of last night is forty ones in a row.', right: 'Print a gap after each event', wrong: [['Read one digit at a time', 'Event 11 turns into event 1, twice.'], ['Take two digits whenever they fit', 'Then event 1 followed by event 1 never happened.'], ['List all the readings and pick the likely one', 'Forty ones can be read in 165 million ways.']], nudge: 'Can anybody tell "1, 1" from "11" here?', aha: 'Sometimes the answer is not a better reader but a better format.' },
          (r) => {
            const d = [...r.pick(['102', '210', '1203', '2102', '1201', '11021', '2011', '1120', '12102', '2206', '11203', '21011'])].map(Number), ans = readings(d).pop(), loose = readings(d, true).pop(); if (ans < 1 || loose === ans) return null;
            return { kind: 'pad', goal: 'How many ways are there to read these digits?', say: 'A is 1, Z is 26, and no letter is 0.', pic: { type: 'row', items: d.map(String), max: 62 }, answer: ans, unit: ans === 1 ? 'way' : 'ways', traps: slips(ans, [[loose, 'A 0 alone is no letter, and 03 is not a 3.'], [ans === 1 ? 2 : 1, ans === 1 ? 'One of those leaves a 0 on its own.' : 'There is more than one. Look at the digits without a 0.']]), nudge: 'Who can the 0 pair up with?', aha: `${ans === 1 ? 'Only one' : `${ans} ways`}. A 0 always belongs to the digit before it, as 10 or as 20.` };
          },
        ],
      },
      {
        term: 'Word Break', idea: 'Go through the places from left to right. A cut works at a place if a word ends there and that word starts where a cut already works. The last place gives the answer for the whole text.',
        formula: 'places × length of the longest word', use: 'Web addresses, product codes and languages written without gaps: can this be read as words, and where are the cuts?',
        breaks: 'It says no although a cut exists. Check the start: before the first letter a cut always works.',
        steps: [
          (r) => {
            const [a, b, c] = r.pick([['CAR', 'CARPET', 'PETS'], ['SUN', 'SUNSET', 'SETS'], ['RAIN', 'RAINBOW', 'BOWS'], ['TEA', 'TEAPOT', 'POTS'], ['DOOR', 'DOORBELL', 'BELLS']]), s = a + c;
            return { kind: 'trace', goal: 'One cut makes two good labels. Tap the last letter before it.', say: `The label printer forgot the gap. The only words we sell are ${a}, ${b} and ${c}.`, pic: { type: 'row', items: [...s], max: 46 }, path: [a.length - 1], tempting: b.length - 1, miss: { [b.length - 1]: `${b} is fine, but then an S is left over.` }, no: 'The part before that cut is none of our words.', nudge: 'Look at what is left behind the cut, too.', aha: `The longest word first leaves an S. ${a} and ${c} work, because both sides are words.` };
          },
          (r) => {
            const [s, words] = r.pick([['NIGHTSHIFT', ['NIGHT', 'NIGHTS', 'SHIFT', 'HI', 'IF']], ['SUNFLOWERS', ['SUN', 'FLOW', 'FLOWERS', 'OWE', 'LOW']], ['HEADLINES', ['HE', 'HEAD', 'AD', 'IN', 'LINE', 'LINES']], ['COWBOYHATS', ['COW', 'COWBOY', 'BOY', 'AT', 'HATS']]]), ok = [true]; for (let i = 1; i <= s.length; i++) ok[i] = words.some((w) => i >= w.length && ok[i - w.length] && s.slice(i - w.length, i) === w); const want = seq(s.length).filter((i) => ok[i + 1]);
            return { kind: 'mark', goal: 'After which letters can you cut, so that all before is words?', say: `Allowed words: ${words.join(', ')}. The end counts as a cut too.`, pic: { type: 'row', items: [...s], max: 38 }, want, fills: ['sage'], miss: Object.fromEntries(seq(s.length).map((i) => [i, ok[i + 1] ? 'A word ends there, and it starts at the front or at a good cut.' : 'No word ends there that also starts at a good cut.'])), nudge: 'A word counts only if it starts where a cut is possible.', aha: `${want.length} good places, and the end is one of them. So the whole ribbon is made of words.` };
          },
          { kind: 'choose', from: 'Mehmet, tag search', goal: 'What do you change?', say: 'Tags come without gaps, up to 40 letters long. The list has 50,000 words. My search tries every way to cut a tag.', right: 'Note for each place whether a cut works there', wrong: [['Always take the longest word that fits, then the next one', 'Fine for most tags. Then one of them leaves a lonely S.'], ['Always take the shortest word that fits', 'A is a word. It takes the A and is stuck with the rest.'], ['Put the search on a faster server', '39 gaps make 550 billion ways to cut.']], nudge: 'In how many different places can the rest begin?', aha: '40 places, each answered once. How you got to a place does not matter.' },
          { kind: 'choose', from: 'Linnea, on call', goal: 'Which tag brings the server to its knees?', say: 'The words are a, aa and aaa. The search tries every cut and remembers nothing.', mono: true, right: `${'a'.repeat(33)}b`, wrong: [['a'.repeat(34), 'It finds a way at the first try and stops.'], [`b${'a'.repeat(33)}`, 'No word begins with b. It gives up at once.'], ['aab', 'Two ways to reach the b. Done before you blink.']], nudge: 'When does it have to try everything?', aha: 'It fails in every possible way before it says no. With notes, each place fails once.' },
        ],
      },
      {
        term: 'Longest Increasing Subsequence', idea: 'Put each number on the leftmost pile whose top is not smaller, or open a new pile on the right. The tops stay sorted, so the right pile is found by halving. The number of piles is the length.',
        formula: 'n × log n instead of n × n', use: 'Trends in noisy numbers, boxes that fit into each other, lining up two texts.',
        breaks: 'Equal numbers are counted as rising. Decide whether equal is allowed, then check if you look for a larger top or for one that is not smaller.',
        steps: [
          (r) => {
            const v = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 7), { on, only } = rising(v); if (!only || on.length < 3 || on.length > 4 || on.every((i, k) => !k || i === on[k - 1] + 1)) return null;
            return { kind: 'mark', goal: 'Who stays standing, so that heights rise and most can stay?', say: 'A team photo. Nobody swaps places, and the others kneel. From left to right it must go up.', pic: { type: 'row', bars: true, items: v.map((n) => ({ n, t: String(n) })), max: 46 }, want: on, fills: ['butter'], miss: Object.fromEntries(seq(7).map((i) => [i, on.includes(i) ? 'The longest rising line needs that one.' : 'With that one standing, fewer can stay in all.'])), nudge: 'A tall one early on leaves little room for others.', aha: `${on.length} of 7 stay. They need not stand side by side, only rise.` };
          },
          (r) => {
            const v = r.sample(seq(13).map((i) => i + 1), 7), tops = [], path = [], shots = [[]], whys = []; for (const c of v) { const k = tops.findIndex((t) => t > c), at = k < 0 ? tops.length : k; whys.push(k < 0 ? `No top card is larger than ${c}. It opens the next pile.` : `${c} goes on a larger card, as far left as possible.`); tops[at] = c; path.push(at); shots.push([...tops]); } if (tops.length < 3 || tops.length > 4) return null;
            const asks = [...v.map((c, i) => `Card ${i + 1} of 7 is a ${c}. Where does it go?`), `The cards were ${v.join(', ')}.`];
            return { kind: 'trace', goal: 'Leftmost pile with a larger top card. If none, the next empty place.', say: asks[0], asks, pic: { type: 'row', items: Array(5).fill(''), under: seq(5).map((i) => `pile ${i + 1}`), max: 62 }, path, whys, looks: shots.map((t, i) => ({ labels: Object.fromEntries(t.map((c, k) => [k, String(c)])), fills: Object.fromEntries(t.map((_, k) => [k, i && k === path[i - 1] ? 'butter' : 'sky'])) })), tempting: 1, no: 'As far left as possible, on a larger card.', nudge: 'Go from the left. The first larger top card takes it.', aha: `${tops.length} piles. The longest rising row among the cards has ${tops.length} as well, and that is no accident.` };
          },
          (r) => {
            const v = r.shuffle([1, 2, 3, 4, 5, 6, 7]), keep = rising(v).on.length, ans = 7 - keep, off = v.filter((x, i) => x !== i + 1).length; if (ans < 2 || ans > 4 || off <= ans) return null;
            return { kind: 'pad', from: 'Kwame, app lists', goal: 'How many rows must move at least?', say: 'The list was 1 to 7, and this is the new order. Moving a row costs time, staying is free. Real lists have 500 rows.', pic: { type: 'row', items: v.map(String), max: 48 }, answer: ans, unit: 'rows', traps: slips(ans, [[off, 'Many of them only slid along when another one moved.'], [keep, 'That is how many can stay.'], [ans + 1, 'One more of them can stay.']]), nudge: 'Which rows can stay, because their numbers still rise?', aha: `${keep} rows still rise and can stay. The other ${ans} move around them.` };
          },
          { kind: 'choose', from: 'Astrid, review', goal: 'What do the top cards tell you?', say: 'Three cards came: 5, 8, 3. I get two piles, with 3 and 8 on top. So the longest rising row is 3, 8, yes?', pic: { type: 'row', items: ['5', '8', '3'], under: ['first', 'second', 'third'], max: 74 }, right: 'How long the row is, not which cards', wrong: [['Yes, the longest rising row is 3 and then 8', 'The 3 came after the 8. It cannot stand before it.'], ['Nothing, the piles only tidy up', 'Two piles, two cards in the row. That much is certain.'], ['That 3 is the best card to begin with', 'No card comes after the 3. A row from there has one card.']], nudge: 'Compare the tops with the order in which the cards came.', aha: 'The row is 5, 8. To get the cards, note for each one which card tops the pile to its left.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Hot Streak: what is worth carrying along a row, and what is better dropped.
(() => {
  const seq = (n) => [...Array(n).keys()], sum = (a) => a.reduce((x, y) => x + y, 0), mul = (a) => a.reduce((x, y) => x * y, 1);
  const mi = (x) => (x < 0 ? `−${-x}` : String(x)), sg = (x) => (x > 0 ? `+${x}` : mi(x));
  const runs = (a, f) => seq(a.length).flatMap((i) => seq(a.length - i).map((k) => ({ i, j: i + k, v: f(a.slice(i, i + k + 1)) }))).sort((p, q) => q.v - p.v);
  const some = (r, n, lo, hi) => seq(n).map(() => { let x = 0; while (!x) x = r.int(lo, hi); return x; });
  const trayOf = (want, more, m = 8) => { const w = [...new Set(want)]; return [...w, ...[...new Set(more)].filter((x) => !w.includes(x))].slice(0, Math.max(m, w.length)).sort((a, b) => a - b); };
  const clean = (ans, traps) => traps.filter(([n], i) => n !== ans && traps.findIndex((t) => t[0] === n) === i);
  const zig = (a) => { const c = [1]; for (let i = 1; i < a.length; i++) { const d = Math.sign(a[i] - a[i - 1]), e = i > 1 ? Math.sign(a[i - 1] - a[i - 2]) : 0; c.push(d === 0 ? 1 : d === -e ? c[i - 1] + 1 : 2); } return c; };
  const leads = (a, k = 3) => { const L = Array(a.length + 1).fill(0); for (let i = a.length - 1; i >= 0; i--) { let s = 0, b = -Infinity; for (let j = i; j < Math.min(a.length, i + k); j++) { s += a[j]; b = Math.max(b, s - L[j + 1]); } L[i] = b; } return L; };
  ODD.set({
    id: 'hotstreak',
    ideas: [
      {
        term: 'Maximum Subarray', idea: 'Walk along once. At each place the best run that ends there is either this number alone, or the run so far plus this number. Once the run so far is below zero it only weighs you down, so a new one starts. Remember the best you have seen.',
        formula: 'run = max(x, run + x), n steps', use: 'The best stretch in a row of ups and downs: profit by day, goals by minute. Subtract what is normal first, or everything is positive and the best run is everything.',
        breaks: 'The answer is a heap of single good days with gaps between them. A run is one piece: check that it does not add up all positive numbers.',
        steps: [
          (r) => {
            const a = some(r, 7, -6, 6), q = runs(a, sum), b = q[0], len = b.j - b.i + 1, on = a.slice(b.i, b.j + 1); if (q[1].v === b.v || len < 3 || len > 5 || !on.some((x) => x < 0)) return null;
            return { kind: 'mark', from: 'Tomasz, drummer', goal: 'Mark the evenings in a row with the best total.', say: 'Each evening on tour: what came in, minus the van. Which evenings in a row should the poster brag about?', pic: { type: 'row', items: a.map(sg), max: 48 }, want: seq(len).map((k) => b.i + k), fills: ['sage'],
              miss: Object.fromEntries(a.map((x, i) => [i, i >= b.i && i <= b.j ? (x < 0 ? 'A bad evening, but it links two good parts.' : 'That one belongs to the run. It lifts the total.') : x > 0 ? 'Getting there costs more than it brings.' : 'That evening pulls the total down.'])),
              nudge: 'A bad evening in the middle need not end the run.', aha: `Best total: ${b.v}. A bad evening may stay, as long as the run before it brought more.` };
          },
          (r) => {
            const a = some(r, 6, -7, 7), e = []; a.forEach((x, i) => e.push(i ? Math.max(x, e[i - 1] + x) : x)); if (!seq(5).some((i) => e[i] < 0 && a[i + 1] > 0) || new Set(e.slice(1)).size > 8 || Math.max(...e) < 5) return null;
            const tray = trayOf(e.slice(1), a.map((x, i) => (i ? e[i - 1] + x : x)));
            return { kind: 'fill', goal: 'Under each: the best run that ends on this evening.', say: 'Each evening has two choices: join the run so far, or begin a new one.', pic: { type: 'grid', cells: [a.map((x) => ({ t: sg(x), fill: 'sky' })), a.map((_, i) => (i ? '' : { t: mi(e[0]), fill: 'paper' }))], side: ['day', 'run'], max: 54 }, slots: seq(5).map((i) => 7 + i), want: Object.fromEntries(seq(5).map((i) => [7 + i, mi(e[i + 1])])), tray: tray.map(mi), reuse: true,
              no: 'Take the larger: this evening alone, or added to the run before.', nudge: 'When is the run so far a weight, and not a help?', aha: `Best of all: ${Math.max(...e)}. Below zero, the run so far is dropped and a new one begins.` };
          },
          { kind: 'choose', from: 'Amara, growth', goal: 'Which plan finds it in one pass?', say: 'For 900 days we know how far sign-ups were above or below normal. When was our best stretch? The page tries every start with every end.', right: 'Add up, and start afresh when the sum is below zero', wrong: [['Take the longest row of days above normal, without a break', 'One slightly bad day would cut a great quarter in two.'], ['Go from the first good day to the last good day', 'That takes in the awful spring in the middle as well.'], ['Pick the best month in the calendar', 'The best stretch does not care when a month begins.']],
            nudge: 'When is what came before no longer any help?', aha: '900 steps. Every start with every end would be over 400,000 sums.' },
          { kind: 'trace', from: 'Sven, review', goal: 'Three bad days, and it answers 0. Tap the cause.', say: 'items is [−4, −2, −7]. The best run is −2, one single day.', pic: { type: 'tokens', lines: ['let ⟦best:best = 0⟧, run = 0', 'for (const x of items) {', '  run = ⟦pick:Math.max(x, run + x)⟧', '  best = ⟦keep:Math.max(best, run)⟧', '}', 'return ⟦end:best⟧'] }, path: ['best'], tempting: 'keep', miss: { pick: 'This day alone, or added to the run. That is right.', keep: 'It keeps the better of the two. But what was in best before the first day?', end: 'It hands back what it has. Who put a 0 in there?' }, nudge: 'No day was worth 0. So where does the 0 come from?', aha: 'A start value of 0 beats every honest loss. Start with the first item instead.' },
        ],
      },
      {
        term: 'Maximum Product Subarray', idea: 'With factors, a minus turns everything round: the worst product so far becomes the best. So carry two numbers along, the largest and the smallest product that end here. Each new factor has three candidates: itself, times the largest, times the smallest.',
        formula: 'largest = max(x, x × largest, x × smallest)', use: 'Chains of factors that may be negative. And the wider habit: when one step can turn the order round, carry the worst along with the best.',
        breaks: 'After a 0 every product is 0 for ever. The factor alone must be one of the candidates, so that a new run can start behind the 0.',
        steps: [
          (r) => {
            const top = r.int(5, 9), low = -r.int(3, 9), mid = r.sample([1, 2, 3, 4, -1, -2], 2), s = r.shuffle([top, low, ...mid]), ans = -2 * low; if (ans === top || ans === 2 * top || -low === top || mid.some((x) => x <= low)) return null;
            return { kind: 'pad', goal: 'Next card: every score times −2. What does the new leader have?', say: 'Four at the table, with the scores before the card.', pic: { type: 'row', items: s.map((x, i) => ({ t: sg(x), person: [4, 23, 47, 71][i] })), max: 76 }, answer: ans, traps: clean(ans, [[2 * top, 'Twice as much, but the plus turns into a minus.'], [top, 'That was the leader before the card.'], [-low, 'The sign turns, and it doubles as well.']]), nudge: 'Who gains most from a minus?', aha: `From ${mi(low)} to ${sg(ans)}: last place became first. A bad score is worth keeping an eye on.` };
          },
          (r) => {
            const a = r.shuffle([r.pick([-1, -2, -3]), r.pick([-2, -3]), r.pick([1, 2, 3]), r.pick([2, 3, -1])]), hi = [a[0]], lo = [a[0]]; for (let i = 1; i < 4; i++) { const c = [a[i], a[i] * hi[i - 1], a[i] * lo[i - 1]]; hi.push(Math.max(...c)); lo.push(Math.min(...c)); }
            const top = Math.max(...hi), at = hi.indexOf(top), w = [...hi.slice(1), ...lo.slice(1)]; if (at < 1 || hi.lastIndexOf(top) !== at || a[at] > 0 || lo[at - 1] >= 0 || top !== a[at] * lo[at - 1] || new Set(w).size > 7 || seq(3).some((i) => hi[i + 1] === lo[i + 1])) return null;
            const slots = [5, 9, 6, 10, 7, 11], want = Object.fromEntries(slots.map((s) => [s, mi(s < 8 ? hi[s - 4] : lo[s - 8])]));
            return { kind: 'fill', goal: 'Fill in the largest and the smallest product of a run that ends there.', say: 'On top: the factors. A run may begin anywhere.', pic: { type: 'grid', cells: [a.map((x) => ({ t: mi(x), fill: 'sky' })), a.map((_, i) => (i ? '' : { t: mi(hi[0]), fill: 'paper' })), a.map((_, i) => (i ? '' : { t: mi(lo[0]), fill: 'paper' }))], side: ['×', 'most', 'least'], max: 54 }, slots, want, tray: trayOf(w, a).map(mi), reuse: true,
              no: 'Three candidates: the factor alone, times the largest, times the smallest.', nudge: 'A negative factor swaps the two. Try both products.', aha: `Largest of all: ${top}. It came from the smallest product, turned round by a minus.` };
          },
          { kind: 'choose', from: 'Dilnoza, audio', goal: 'What do you carry from stage to stage, to be done in one pass?', say: 'A signal runs through 800 stages. Each one multiplies it, some turn it upside down. Which stages in a row have the largest product?', right: 'The largest and the smallest product ending here', wrong: [['Only the largest product ending here', 'The next stage is −3. The −40 you threw away would now be 120.'], ['The largest product since the last negative stage', 'Two negative stages make a positive. You cut off the best part.'], ['The product of every stretch up to here', 'At the last stage that is 800 products. Two of them are enough.']],
            nudge: 'What does a negative stage do to a very bad product?', aha: 'Keep both ends. After the next minus, the worst may be the best.' },
          (r) => {
            const naive = (a) => { let run = a[0], b = a[0]; for (const x of a.slice(1)) { run = Math.max(x, x * run); b = Math.max(b, run); } return b; };
            const made = seq(40).map(() => some(r, r.int(3, 4), -4, 4)).filter((a) => a.some((x) => x < 0)).map((a) => ({ t: a.map(mi).join(', '), n: naive(a), b: runs(a, mul)[0].v })), k = r.int(2, 3), uniq = made.filter((m, i) => made.findIndex((x) => x.t === m.t) === i);
            const bad = uniq.filter((m) => m.n !== m.b).slice(0, k), ok = uniq.filter((m) => m.n === m.b).slice(0, 6 - k), all = r.shuffle([...bad, ...ok]); if (bad.length < k || all.length < 6) return null;
            return { kind: 'mark', from: 'Jonas, review', goal: 'For which rows does it miss the best run?', say: 'Somebody saved a line: it now carries only the largest product, not the smallest.', pic: { type: 'grid', cells: seq(3).map((i) => [all[2 * i].t, all[2 * i + 1].t]), wide: 150, max: 62 }, want: seq(6).filter((i) => all[i].n !== all[i].b), fills: ['rose'], miss: Object.fromEntries(all.map((m, i) => [i, m.n === m.b ? `It finds ${mi(m.n)}, and that is right.` : `It finds ${mi(m.n)}. The best run is worth ${m.b}.`])),
              nudge: 'Look for two minuses, then play the row with one number in hand.', aha: 'It fails when a second minus could have saved a bad product. Only the smallest remembers that one.' };
          },
        ],
      },
      {
        term: 'Maximum Sum Circular Subarray', idea: 'In a ring, a stretch either lies within the list, or it passes the join. If it passes the join, what it leaves out is one stretch in the middle. So the best of that sort is the total minus the worst run. Take the better of the two.',
        formula: 'max(best run, total − worst run)', use: 'Things that go round: days of a week, a ring buffer, a carousel. When a stretch may pass the join, look at what it leaves out.',
        breaks: 'The stretch is longer than the ring. That happens when you write the list twice: limit the length to n, or work with the total.',
        steps: [
          (r) => {
            const a = some(r, 8, -5, 6), all = seq(8).flatMap((s) => seq(7).map((k) => ({ s, n: k + 1, v: sum(seq(k + 1).map((d) => a[(s + d) % 8])) }))).sort((p, q) => q.v - p.v), b = all[0]; if (all[1].v === b.v || b.n < 3 || b.n > 5 || b.s + b.n <= 8 || sum(a) >= b.v) return null;
            const path = seq(b.n).map((d) => (b.s + d) % 8), at = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]], plain = runs(a, sum)[0].i;
            return { kind: 'trace', goal: `Tap the best ${b.n} spots in a row, clockwise.`, say: 'A path runs round the pond. Each spot lifts your mood or spoils it, by so much.', pic: { type: 'net', directed: true, spots: a.map((x, i) => ({ x: at[i][0], y: at[i][1], t: sg(x), under: String(i + 1) })), links: seq(8).map((i) => ({ a: i, b: (i + 1) % 8 })) }, touch: 'nodes', path, count: true, trail: 'sage', ...(plain !== path[0] ? { tempting: plain } : {}), whys: ['Starting there gives less.'], no: 'Go on clockwise, one spot after the other.',
              nudge: 'Nobody says that you have to begin at spot 1.', aha: `Total ${b.v}, across spots 8 and 1. A ring has no beginning, only the list has one.` };
          },
          (r) => {
            const a = some(r, 7, -6, 7), T = sum(a), q = runs(a, sum), best = q[0].v, low = q[q.length - 1], ans = T - low.v; if (T <= 0 || low.v >= -2 || ans <= best || low.i === 0 || low.j === 6 || q[q.length - 2].v === low.v) return null;
            return { kind: 'pad', goal: 'The last is next to the first. What does the best stretch bring?', say: 'You need not try them all. Add up everything, then leave out the worst stretch.', pic: { type: 'row', items: a.map(sg), max: 48 }, answer: ans, traps: clean(ans, [[best, 'That is the best without going past the end.'], [T, 'That is the whole ring. Which part is better left out?'], ...(T + low.v >= 0 ? [[T + low.v, 'Leaving out a loss makes the total larger, not smaller.']] : [])]), nudge: `All together: ${T}. Now find the stretch that costs most.`, aha: `${T} − (${mi(low.v)}) = ${ans}. The best stretch past the end is what the worst one leaves over.` };
          },
          { kind: 'choose', from: 'Elena, solar pumps', goal: 'How do you find the best stretch for each site?', say: 'Each minute of a normal day brings or costs money. The pump runs once a day, in one stretch, past midnight if it likes. 5,000 sites a night.', right: 'Best run, or the whole day minus the worst run', wrong: [['Best run between 00:00 and 24:00', 'Midnight is only where our list begins. The best stretch may pass it.'], ['Write the day down twice and take the best run in that', 'It may run for 30 hours and count the good ones twice.'], ['Try every start with every length', 'Two million sums for one site, 5,000 times. Breakfast is earlier.']],
            nudge: 'A stretch past midnight: which part of the day does it leave out?', aha: 'Past midnight means all but one stretch of the day. So look for the worst one.' },
          (r) => {
            const a = seq(3).map(() => -r.int(1, 9)), best = Math.max(...a), T = sum(a);
            return { kind: 'pad', from: 'Pilar, review', goal: 'Every hour costs money. What does the last line return?', say: 'The switch is on for at least one hour, says the contract.', sign: true, pic: { type: 'code', lines: [`day   = [${a.map(mi).join(', ')}]`, `best  = ${mi(best)}  // best run`, `worst = ${mi(T)}  // worst run`, `total = ${mi(T)}`, 'max(best, total - worst)'] }, answer: 0, traps: clean(0, [[best, 'That is the true answer. But max takes the larger of the two.'], [2 * T, 'Taking away a minus is adding.'], [T, 'That is the total alone. Now take the worst run away from it.']]), nudge: 'Work out total − worst first. Mind the two minuses.', aha: 'All minus all is an empty run, and that was not allowed. If best is below zero, return best.' };
          },
        ],
      },
      {
        term: 'Longest Turbulent Subarray', idea: 'The longest stretch where up and down take turns. Carry one count: if the direction turned, the stretch is one longer. If not, a new stretch begins, and the last two already belong to it. One pass, and nothing else to remember but the last direction.',
        formula: 'turned? run + 1, if not: begin again', use: 'Finding what flaps: a sensor, a price, a service that goes up and down. The turns matter, not how far it swings.',
        breaks: 'The count is one too small all along. Somebody counts steps, somebody else counts points: two points are one step. Decide which one you return.',
        steps: [
          (r) => {
            const a = seq(8).map(() => r.int(1, 9)); if (seq(7).some((i) => a[i] === a[i + 1])) return null; const c = zig(a), L = Math.max(...c), at = c.indexOf(L); if (c.lastIndexOf(L) !== at || L < 4 || L > 6) return null; const from = at - L + 1;
            return { kind: 'mark', goal: 'Mark the longest stretch where up and down take turns.', say: 'The dunes behind the campsite. A ride is fun until it climbs twice running, or drops twice.', pic: { type: 'row', items: a.map((n) => ({ t: String(n), n })), bars: true, max: 40 }, want: seq(L).map((k) => from + k), fills: ['butter'], miss: Object.fromEntries(seq(8).map((i) => [i, i >= from && i <= at ? 'It still swings there. The ride can go on.' : 'Between there and the best ride, it goes the same way twice.'])), nudge: 'Follow the tops: up, down, up. Where does it repeat itself?', aha: `${L} dunes. Twice the same way, and a new ride begins with the last two.` };
          },
          (r) => {
            const a = seq(7).map(() => r.int(1, 9)); if (seq(6).some((i) => a[i] === a[i + 1])) return null; const c = zig(a), L = Math.max(...c); if (L < 4 || !c.slice(3).includes(2)) return null;
            return { kind: 'fill', goal: 'Under each height: how long is the zigzag that ends there?', say: 'A zigzag goes up, down, up, or down, up, down. Two neighbours are already one of length 2.', pic: { type: 'grid', cells: [a.map((t) => ({ t: String(t), fill: 'sky' })), a.map((_, i) => (i ? '' : { t: '1', fill: 'paper' }))], max: 50 }, slots: seq(6).map((i) => 8 + i), want: Object.fromEntries(seq(6).map((i) => [8 + i, c[i + 1]])), tray: seq(Math.min(7, L + 1)).map((i) => i + 1), reuse: true, no: 'Did the direction turn? One more. The same way again? Back to 2.', nudge: 'Compare the last step with the step before it.', aha: `Longest: ${L}. All you carried along was one count and the last direction.` };
          },
          { kind: 'choose', from: 'Sami, heating', goal: 'Which plan finds it in one pass?', say: 'Some boilers flap: warmer, colder, warmer, colder, minute after minute. 2 million readings for each boiler. How long was its longest flap?', right: 'Count on while it turns, else start again', wrong: [['Count how often the direction turns in a whole day', 'Many short flaps look the same as one long one.'], ['From every reading, walk on until the flap ends', 'It walks through each long flap again and again, once from every reading in it.'], ['Take the warmest reading minus the coldest', 'One slow sunny day has that too. A flap is about the turns.']],
            nudge: 'What must you remember about the readings so far?', aha: 'One count, one direction, one pass. The rest of the past is not needed.' },
          { kind: 'trace', from: 'Hiroshi, review', goal: 'For [7, 7, 7] it answers 2. It should say 1. Tap why.', say: 'a and b are two neighbours. Flat is neither up nor down.', pic: { type: 'tokens', lines: ['const dir = ⟦sign:Math.sign(b - a)⟧', 'if (dir === 0) run = ⟦flat:2⟧', 'else if (dir === ⟦turn:-last⟧) run += 1', 'else run = ⟦fresh:2⟧', 'last = dir'] }, path: ['flat'], tempting: 'fresh', miss: { sign: 'Up is 1, down is −1, flat is 0. That works.', turn: 'The opposite of the last direction: that is a turn.', fresh: 'Here it goes the same way again. The last two make a new zigzag of 2.' }, nudge: 'Which line runs when both are 7?', aha: 'Two equal ones are no zigzag. Only the second one is a start, so run is 1.' },
        ],
      },
      {
        term: 'Stone Game III', idea: 'Two players take turns, both play their best. Do not store points, store the lead: how far ahead the one whose turn it is can finish from here. A move is worth what you take minus the lead you leave to the other. Fill it in from the end.',
        formula: 'lead here = max(taken − lead there)', use: 'Game opponents, bidding robots, any contest in turns where all is on the table. One number for each position serves both sides.',
        breaks: 'The other side seems strangely kind. Look for a plus where a minus belongs: their lead is your loss.',
        steps: [
          (r) => {
            const a = some(r, 4, -6, 7), L = leads(a), take = [1, 2, 3].map((k) => sum(a.slice(0, k))), v = take.map((s, i) => s - L[i + 1]), top = Math.max(...v), k = v.indexOf(top), eager = take.indexOf(Math.max(...take)); if (v.filter((x) => x === top).length > 1 || eager === k || top <= 0 || take[k] <= 0) return null;
            return { kind: 'trace', goal: 'You begin. Tap the last envelope of your first move.', say: 'In turns, each takes one, two or three from the left, until all are gone. Some hold bills. Finish as far ahead as you can.', pic: { type: 'row', items: a.map((x) => ({ art: 'letter', t: sg(x) })), max: 76 }, path: [k], tempting: eager, miss: Object.fromEntries(seq(4).map((i) => [i, i > 2 ? 'Three at most in one go.' : `You take ${mi(take[i])}, and what you leave is worth ${mi(L[i + 1])} to the next one.`])), nudge: 'Look at what you would leave behind.', aha: `That puts you ${top} ahead. What you leave counts as much as what you take.` };
          },
          (r) => {
            const a = some(r, 5, -4, 6), L = leads(a).slice(0, 5); if (new Set(L).size < 3 || new Set(L).size > 5 || !a.some((x) => x < 0)) return null;
            return { kind: 'fill', goal: 'Start at the right end and fill in the leads.', say: 'Same game. Under each place: how far ahead the one whose turn it is there can finish.', pic: { type: 'grid', cells: [a.map((x) => ({ t: sg(x), fill: 'sky' })), a.map(() => '')], max: 56 }, slots: [9, 8, 7, 6, 5], want: Object.fromEntries(L.map((x, i) => [5 + i, mi(x)])), tray: trayOf(L, [...a, ...L.map((x) => x + 1)], 7).map(mi), reuse: true, no: 'Take one, two or three, then subtract the lead of the place you leave.', nudge: 'At the last place there is only one thing to do.', aha: `The first place says ${mi(L[0])}. That is settled before anybody has moved.` };
          },
          { kind: 'choose', from: 'Ilse, card game app', goal: 'How should the robot work it out?', say: 'Two players take one to three open cards from the top of a pile of 5,000, each with points. Our robot tries every line of play, and hangs.', right: 'Go back from the last card, with one lead for each place', wrong: [['Take whatever brings the most points now', 'It hands over the card worth 40 right behind.'], ['Look ten moves ahead and guess the rest', 'Better, and wrong as soon as move eleven matters.'], ['Note the points of both players at every place, card by card', 'Points already won do not change the best next move. That is a lot of notes for nothing.']],
            nudge: 'Which position in this game is the easiest of all?', aha: '5,000 places, three options each. It knows the end before the first card is taken.' },
          (r) => {
            const k = r.int(3, 8), N = r.pick([2000, 5000, 8000]);
            return { kind: 'pad', from: 'Ewa, embedded', goal: 'How many leads must it keep in memory at a time?', say: `New rule: take 1 to ${k} cards. The pile has ${N.toLocaleString('en-US')}, and we work back from the last one. The memory is tiny.`, answer: k, traps: clean(k, [[N, 'The far ones are never asked for again.'], [1, 'A move can leave any of the next few places, not only the first.'], [2 * k, 'Both play by the same rule. One lead for each place serves both.'], [k + 1, `One move reaches ${k} places on, not more.`]]), nudge: 'Which places can one move leave behind?', aha: `Only the next ${k} places are ever asked. The size of the pile does not matter.` };
          },
        ],
      },
    ],
  });
})();
})();
