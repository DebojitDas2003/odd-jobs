// Long Game
(() => {
// Dungeon: five plans where the obvious next step is wrong. What has to be remembered is the whole art.
(() => {
  const L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()], uniq = (a) => [...new Set(a)], up = (a, b) => a - b, sum = (a) => a.reduce((x, y) => x + y, 0), sign = (v) => (v < 0 ? `−${-v}` : `+${v}`);
  const lanes = (list, first, n, max = 26) => ({ type: 'grid', side: list.map((_, i) => L[i]), head: seq(n).map((i) => String(first + i)), cells: list.map(([a, b]) => seq(n).map((i) => ({ t: '', fill: first + i >= a && first + i <= b ? 'sky' : 'paper' }))), max });
  ODD.set({
    id: 'dungeon',
    ideas: [
      {
        term: 'Dungeon Game', idea: 'Cross a grid where squares give or take, and never fall below the limit. From the front you would need two numbers at once: what you hold and how low you have been. From the end one number is enough: what you need on arrival.',
        formula: 'rows × columns squares, one look each', use: 'The least budget, battery or credit for a plan with ups and downs. Ask from the goal backwards what is still needed.',
        breaks: 'The start value is too small although the way ends rich. Something won late on the way was used to pay for something earlier.',
        steps: [
          (r) => {
            const v = seq(4).map(() => r.pick([-5, -4, -3, -2, 2, 3, 4, 5, 6])), at = []; v.forEach((x, i) => at.push(x + (at[i - 1] || 0))); const low = Math.min(...at), need = -low;
            if (need < 3 || need > 9 || at[3] <= low || at.indexOf(low) < 1 || at.filter((x) => x === low).length > 1) return null;
            return { kind: 'dial', goal: 'What is the least to start with, so the purse never runs short?', say: 'Four gates, from left to right. Some take coins, some give. At zero you may pass, below zero you may not.', ticks: seq(12).map(String), pic: { type: 'row', items: v.map((x) => ({ t: sign(x), fill: x < 0 ? 'rose' : 'sage' })), max: 70, chain: true }, want: need, start: 0, low: 'Somewhere on the way you owe a gate money.', high: 'That works, with coins to spare. Less will do.', ends: ['empty', 'full'], nudge: 'Walk along and note the lowest point.', aha: `${need}. The deepest point on the way decides, not what is left at the end.` };
          },
          (r) => {
            const v = seq(6).map(() => r.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4])), need = Array(6); if (v[5] > 0) return null;
            for (let i = 5; i >= 0; i--) { const next = [i % 3 < 2 ? need[i + 1] : null, i < 3 ? need[i + 3] : null].filter((x) => x !== null); need[i] = Math.max(0, (next.length ? Math.min(...next) : 0) - v[i]); }
            if (need[0] < 2 || uniq(need).length < 4 || need[1] === need[3]) return null; const top = Math.max(...need), tray = uniq([...need, 0, 1, top + 1, top + 2]).slice(0, 9).sort(up), cut = (a) => [a.slice(0, 3), a.slice(3)];
            return { kind: 'fill', goal: 'How many coins must you have when you arrive at each square?', say: 'Left: what each square gives or takes. You go right or down, to the last corner. Never below zero.', pic: { type: 'group', way: 'across', pics: [{ type: 'grid', cells: cut(v.map((x) => ({ t: sign(x), fill: x < 0 ? 'rose' : 'sage' }))), max: 48 }, { type: 'grid', touch: true, cells: cut(v.map(() => '')), max: 48 }] }, slots: [5, 4, 3, 2, 1, 0], want: Object.fromEntries(need.map((x, i) => [i, x])), tray, reuse: true, no: 'Take the smaller need of right and below, minus what this square gives. Never under zero.', nudge: 'The last corner has nothing after it. What does it take?', aha: `${need[0]} at the start. From the back, each square knows what it still has to be ready for.` };
          },
          { kind: 'choose', from: 'Priya, finance', goal: 'Which plan can start with the least money in the bank?', say: 'Each plan has three months, money in and out in thousands. The bank closes the account at the first minus. I have 900 such plans to check.', right: '−20, −30, +40', wrong: [['−90, +200, +10', 'It ends richest. But the first month alone takes 90.'], ['+10, −80, +90', 'After the second month you are 70 down.'], ['−60, +70, −65', 'The first month alone takes 60.']], nudge: 'How deep does each plan go before it gets better?', aha: 'It needs 50, the others 60, 70 and 90. The richest end asked for the most at the start.' },
          { kind: 'choose', from: 'Tomasz, review', goal: 'We fill in the needs from the last square back. Which line?', say: 'gain is what the square gives, below zero when it takes. right and down are the needs of the next two squares.', mono: true, right: 'max(0, min(right, down) - gain)', wrong: [['min(right, down) - gain', 'After a rich square that falls below zero, as if you could arrive with debts.'], ['max(0, max(right, down) - gain)', 'You choose the way. Why prepare for the dearer one?'], ['max(0, min(right, down) + gain)', 'A square that gives coins should make the need smaller.']], nudge: 'Try it with a square that gives 10.', aha: 'The cheaper way, minus the gain, never below zero. A rich square cannot pay for tolls before it.' },
        ],
      },
      {
        term: 'Cherry Pickup', idea: 'Go through a grid and back, taking each thing once. The way back, reversed, is a second way there. So let two walkers start together and step at the same time. When they stand on the same square, it counts once.',
        formula: 'n³ situations instead of n⁴', use: 'Two robots on one floor, two vans in one town, out and back deliveries: when two choices get in each other\'s way, describe both in one state.',
        breaks: 'The total is too high: a square that both walk over was counted twice. Or a blocked square was taken as worth zero, and somebody walked through the wall.',
        steps: [
          (r) => {
            const ways = [[1, 2, 5], [1, 4, 5], [1, 4, 7], [3, 4, 5], [3, 4, 7], [3, 6, 7]].map((w) => [0, ...w, 8]), [a, b] = r.sample(ways, 2), v = seq(9).map(() => r.int(1, 5)), A = sum(a.map((i) => v[i])), B = sum(b.map((i) => v[i])), both = a.filter((i) => b.includes(i)), S = sum(both.map((i) => v[i])), ans = A + B - S;
            if (uniq([ans, A + B, A, ans - S]).length < 4) return null; const draw = (w, fill) => ({ type: 'grid', cells: [0, 3, 6].map((y) => [0, 1, 2].map((x) => (w.includes(y + x) ? { t: String(v[y + x]), fill } : { t: '', fill: 'paper' }))), max: 48 });
            return { kind: 'pad', goal: 'How many nuts do the two bring home together?', say: 'One orchard, two ways through it. The numbers are the nuts under each tree, and each nut is there only once.', pic: { type: 'group', way: 'across', pics: [draw(a, 'sky'), draw(b, 'peach')] }, answer: ans, unit: 'nuts', traps: [[A + B, 'Some trees are on both ways. Their nuts are gone after the first visit.'], [ans - S, 'Trees on both ways count too, once.'], [A, 'That is the left one alone.']], nudge: 'Which trees are on both ways?', aha: `${A} + ${B} − ${S} = ${ans}. What is on both ways counts once, so the ways depend on each other.` };
          },
          (r) => {
            const [R, C] = r.pick([[3, 4], [3, 5], [4, 4]]), k = r.int(2, 4), d = (i) => Math.floor(i / C) + i % C;
            return { kind: 'mark', goal: `Both have made ${k} steps. Mark every tree where they can be.`, say: 'They started at the yellow tree at the same time. Each step goes one tree right or one tree down.', pic: { type: 'grid', cells: seq(R).map((y) => seq(C).map((x) => ({ art: 'tree', ...(x + y ? {} : { fill: 'butter' }) }))), max: 62 }, want: seq(R * C).filter((i) => d(i) === k), miss: Object.fromEntries(seq(R * C).map((i) => [i, d(i) === 0 ? 'That is where they started.' : d(i) === k ? `It takes exactly ${k} steps to get there.` : `That takes ${d(i) === 1 ? '1 step' : `${d(i)} steps`}, not ${k}.`])), nudge: 'Three right, or two right and one down: is that the same number?', aha: 'All on one slant. If you know the step and the row, you know the column as well.' };
          },
          { kind: 'choose', from: 'Sanne, warehouse', goal: 'What would you change?', say: 'A picker walks to the far gate and back. We plan the best way out, then the best way back with what is left. In a hall of 50 by 50 we miss a tenth of the goods.', right: 'Plan the way out and the way back together', wrong: [['Plan the best way back first, then the way out', 'The same trouble, seen from the other gate.'], ['Leave a few full shelves for the way back', 'Which ones? That is the question you wanted answered.'], ['Go round a third time for what was left', 'More walking. The planning is still one way at a time.']], nudge: 'The best first way may spoil the second.', aha: 'Best first, then best of the rest, is not best together. Send two pickers at once on paper.' },
          { kind: 'choose', from: 'Yusuf, review', goal: 'Two pickers step together. What must each box of the table know?', say: 'A hall of 50 by 50. The table keeps the best haul for every situation the two can be in. It should be small.', right: 'The step, and the row of each', wrong: [['The row and the column of each', 'It works, with 6,250,000 boxes. But a step and a row already give the column.'], ['The row and the column of one', 'And where is the other one?'], ['Which shelves are empty by now', 'Far too many combinations. At the same step they can only share the same shelf.']], nudge: 'After 20 steps, somebody is 5 rows down. Which column?', aha: '99 steps × 50 rows × 50 rows is 247,500 boxes instead of 6,250,000.' },
        ],
      },
      {
        term: 'Frog Jump', idea: 'A frog may leap as far as last time, one less or one more, and only onto stones. Trying every row of leaps explodes. Many of them end in the same situation, so check each situation once and remember the answer. The art is to say what belongs to it.',
        formula: 'n stones, at most n² situations', use: 'Plans where the next step depends on the last one: raising the load of a server, training plans, tempo changes between songs.',
        breaks: 'It says "no" too often, or it takes for ever. Ask what two visits to the same stone have in common, and what they do not.',
        steps: [
          (r) => {
            const k = r.int(2, 3), p = r.int(k, 7 - k), n = 10, must = [0, p - k, p, p + k + 2], open = [p + k - 1, p + k, p + k + 1], gone = r.pick(open), post = uniq([...must, ...open.filter((x) => x !== gone), ...(k > 2 ? [p + 1] : []), Math.min(9, p + k + 4)]).filter((x) => x < n), want = open.filter((x) => x !== gone);
            return { kind: 'mark', goal: `The last leap was ${k}. Mark every post the cat can leap to now.`, say: 'A leap is as long as the last one, or one shorter, or one longer. Only forward. Where there is no post, there is water.', pic: { type: 'grid', cells: [seq(n).map((i) => (!post.includes(i) ? null : i === p ? { t: 'cat', fill: 'butter' } : { t: String(i), fill: 'sage' }))], max: 44 }, want, miss: Object.fromEntries(post.map((x) => { const d = x - p; return [x, d === 0 ? 'The cat sits there.' : d < 0 ? 'Only forward.' : want.includes(x) ? `A leap of ${d} is allowed.` : `A leap of ${d} is too ${d < k ? 'short' : 'long'} after a leap of ${k}.`]; })), nudge: `The cat sits at ${p}. Try leaps of ${k - 1}, ${k} and ${k + 1}.`, aha: `Leaps of ${k - 1}, ${k} or ${k + 1}. Had it come with another leap, other posts would be open.` };
          },
          (r) => {
            const way = [0, 1]; let k = 1; for (let i = 0; i < 4; i++) { k = Math.max(1, k + r.pick([-1, 0, 1, 1])); way.push(way[way.length - 1] + k); } const end = way[5]; if (end < 9 || end > 16) return null;
            const other = seq(end).filter((x) => !way.includes(x)); if (other.length < 3) return null; const post = [...way, ...r.sample(other, 3)].sort(up);
            const ways = (at, last) => (at === end ? 1 : sum([last - 1, last, last + 1].filter((s) => s > 0 && post.includes(at + s)).map((s) => ways(at + s, s)))); if (ways(1, 1) !== 1) return null;
            const leaps = way.slice(1).map((x, i) => x - way[i]); if (uniq(leaps).length < 2) return null;
            return { kind: 'trace', goal: 'Bring the cat to the last post. Tap every post it lands on.', say: 'It sits on 0 and the first leap is 1. After that, each leap is as long as the last, one shorter, or one longer.', pic: { type: 'row', items: post.map((x) => (x ? String(x) : { t: '0', fill: 'butter' })), max: 42 }, path: way.slice(1).map((x) => post.indexOf(x)), count: true, no: 'Not one of the three leaps it may make now, or nothing leads on from there.', nudge: 'Stuck? Work back from the last post.', aha: `Leaps of ${leaps.join(', ')}. Whether a post is good depends on the leap that brought you.` };
          },
          { kind: 'choose', from: 'Kofi, running plans', goal: 'What else has to be noted for each day?', say: 'The gap to the next run is the last gap, one day more or one less. Some days are blocked. For each of 1,100 days I note if it can be reached. Some plans come out wrong.', right: 'Which gaps can lead to it', wrong: [['How many runs there were before', 'Two or ten, the next gap does not care.'], ['The full list of runs before it', 'The lists explode, and only the last gap matters.'], ['How many days are left', 'The date tells you that already.']], nudge: 'Same day, two ways to get there. What differs?', aha: 'The day and the last gap together decide what comes next. The day alone is half the truth.' },
          { kind: 'trace', from: 'Ingrid, review', goal: 'It never leaps further than 2. Tap the guilty part.', say: 'It begins with go(1, 1): on post 1, after a leap of 1. posts holds all the places.', pic: { type: 'tokens', lines: ['function go(at, k) {', '  if (at === ⟦end:last⟧) return true', '  for (const s of [⟦list:k-1, k, k+1⟧])', '    if (s ⟦pos:> 0⟧ && ⟦has:posts.has⟧(at + s)', '    && go(at + s, ⟦k:k⟧)) return true', '  return false', '}'] }, path: ['k'], tempting: 'list', miss: { end: 'Arrived is arrived. Right.', list: 'One shorter, the same, one longer. Right.', pos: 'Without it the cat hops on the spot for ever. Right.', has: 'No post, no leap. Right.' }, nudge: 'What does the next call know about this leap?', aha: 'Hand on s, the leap it makes now, not the old k. Otherwise every leap is compared with the first.' },
        ],
      },
      {
        term: 'Russian Doll Envelopes', idea: 'One envelope fits into another when both sides are smaller. Sort by width, so that this side is settled, and look for the longest rising row in the heights. Two conditions turn into one sorted row and one well-known question.',
        formula: 'n log n: sort, then the longest rising row', use: 'Upgrades, version ranges, nested boxes: whenever something must be better in both, sort by one and search in the other.',
        breaks: 'The chain is too long and holds two of the same width. Test with three envelopes that differ only in height: the answer must be 1.',
        steps: [
          (r) => {
            const W = r.int(6, 8), H = r.int(6, 8), w = [[W, H - r.int(1, 2)], [W - r.int(1, 3), H + r.int(1, 2)], [W + r.int(1, 2), H - r.int(1, 3)], ...seq(3).map(() => [W - r.int(1, 4), H - r.int(1, 4)])]; if (uniq(w.map(String)).length < 6) return null;
            const f = r.shuffle(w), fits = ([a, b]) => a < W && b < H;
            return { kind: 'mark', goal: `Which frames fit inside one of ${W} by ${H}?`, say: 'Width by height. No turning and no squeezing: both sides must be smaller.', pic: { type: 'grid', cells: [0, 2, 4].map((i) => [i, i + 1].map((j) => `${f[j][0]} by ${f[j][1]}`)), wide: 130, max: 58 }, want: seq(6).filter((i) => fits(f[i])), miss: Object.fromEntries(f.map(([a, b], i) => [i, fits([a, b]) ? `${a} is less than ${W}, and ${b} less than ${H}.` : a >= W ? `${a} is not less than ${W}. The width stops it.` : `${b} is not less than ${H}. The height stops it.`])), nudge: 'One side is not enough. Check both.', aha: 'Two conditions at once. That is what makes a long chain of frames hard to see.' };
          },
          (r) => {
            const h = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 6), w = r.sample([2, 3, 4, 5, 6, 7, 8, 9], 6).sort(up), rise = seq(64).map((m) => seq(6).filter((i) => m >> i & 1)).filter((s) => s.every((i, k) => !k || h[i] > h[s[k - 1]])), len = Math.max(...rise.map((s) => s.length)), best = rise.filter((s) => s.length === len);
            if (best.length !== 1 || len < 3 || len > 4) return null;
            return { kind: 'trace', goal: 'Tap the longest chain of nested frames, from the smallest out.', say: 'Sorted from narrow to wide. The bar is the height, the small number the width. The next frame must also be higher.', pic: { type: 'row', items: h.map((x) => ({ t: String(x), n: x })), under: w.map(String), bars: true }, path: best[0], count: true, no: 'It is not higher than the last one, or the chain ends up shorter than it could be.', nudge: 'The widths are settled. Look at the heights only.', aha: `${len} frames, with heights ${best[0].map((i) => h[i]).join(', ')}. Sorting by width turned two questions into one.` };
          },
          { kind: 'choose', from: 'Camila, phone plans', goal: 'How would you find it?', say: '100,000 phone plans. A fair upgrade has more data and more minutes. What is the longest row of upgrades we could sell to one person?', right: 'Sort by data, then find the longest rise in minutes', wrong: [['From each plan, go to the next one better in both', 'It may have so many minutes that nothing fits after it.'], ['Sort by data plus minutes and take them all', 'A larger sum can still mean fewer minutes.'], ['Compare every plan with every other plan', 'Five billion comparisons. The customer has moved on.']], nudge: 'Can sorting take care of one of the two conditions?', aha: 'Sort by one side, and the other becomes a plain row of numbers. The longest rise is quick to find.' },
          { kind: 'choose', from: 'Bogdan, review', goal: 'Two frames of equal width must never nest. Which sort?', say: 'After the sort, the code takes the longest rise in the heights and forgets the widths.', mono: true, right: 'a.w - b.w || b.h - a.h', wrong: [['a.w - b.w || a.h - b.h', 'Equal widths would rise in height, and the chain takes them all.'], ['a.w - b.w', 'Equal widths stay as they came. Sometimes that is a rise.'], ['a.h - b.h || a.w - b.w', 'Then the heights never fall, and nobody looks at the widths.']], nudge: 'Take 4 by 5 and 4 by 6. Which should stand first?', aha: 'Taller first among equals: there the heights fall, and no rise can take two of them.' },
        ],
      },
      {
        term: 'Maximum Profit in Job Scheduling', idea: 'Sort the jobs by end. For each one compare two totals: leave it and keep the best so far, or take it and add the best of those that were over before it starts. The ends are sorted, so binary search finds that earlier one quickly.',
        formula: 'best = max(leave it, pay + best before it)', use: 'Ad slots, rooms, machines, freelance work: anything with a start, an end and a price, where two cannot run at once.',
        breaks: 'It earns less than a plan you find by hand. Check the sort first: by start or by price, the look-up finds the wrong neighbour.',
        steps: [
          { kind: 'mark', from: 'Maren, van hire', goal: 'One van. Mark the bookings that bring in the most.', say: 'Blue: the hours each booking needs the van. Below: what it pays. Never two at a time.', pic: { type: 'group', way: 'down', share: [3, 1], pics: [lanes([[1, 3], [2, 6], [4, 6], [7, 8], [5, 8]], 1, 8), { type: 'row', touch: true, items: ['A', 'B', 'C', 'D', 'E'], under: ['40', '80', '50', '30', '70'], max: 54 }] }, want: [0, 2, 3], miss: { 0: 'It pays 40. Together with C that is more than B alone.', 1: 'It pays the most, and blocks A and C. They pay 90 together.', 2: 'It pays 50 and fits in after A.', 3: 'It pays 30 at the end of the day, when the van is free.', 4: 'It pays 70, and blocks C and D. They pay 80 together.' }, nudge: 'What does the best paid booking push out?', aha: 'A, C and D bring 120. The best paid one would have pushed out two of them.' },
          (r) => {
            const n = 9, end = r.sample([2, 3, 4, 5, 6, 7, 8, 9], 5).sort(up), job = end.map((e) => [Math.max(1, e - r.int(0, 4)), e]), pay = seq(5).map(() => r.int(2, 9) * 10), best = [], took = [];
            job.forEach(([s], i) => { let p = 0; for (let j = 0; j < i; j++) if (end[j] < s) p = best[j]; const take = pay[i] + p, skip = best[i - 1] || 0; if (take === skip) took.push('same'); else took.push(take > skip ? (p ? 'add' : 'take') : 'skip'); best.push(Math.max(take, skip)); });
            if (took.includes('same') || !took.includes('skip') || took.filter((x) => x === 'add').length < 1 || uniq(best).length < 3) return null;
            const wrong = seq(4).map((i) => best[i] + pay[i + 1]), tray = uniq([...best, ...wrong]).slice(0, 8).sort(up);
            return { kind: 'fill', goal: 'Up to each booking: what is the most the van can earn?', say: 'Sorted by the end. Blue: when the van is out. Two bookings never share an hour.', pic: { type: 'group', way: 'down', share: [3, 2], pics: [lanes(job, 1, n, 24), { type: 'grid', touch: true, side: ['pays', 'best'], cells: [pay.map((t) => ({ t: String(t), fill: 'sky' })), pay.map(() => '')], max: 44 }] }, slots: seq(5).map((i) => i + 5), want: Object.fromEntries(best.map((b, i) => [i + 5, b])), tray, reuse: true, no: 'Leave it: copy the number to the left. Take it: its pay plus the best that was over before.', nudge: 'Take it or leave it: which total is higher?', aha: `${best[4]} in the end. Every booking was asked one question: take it or leave it?` };
          },
          { kind: 'choose', from: 'Anselm, big machine', goal: 'Which plan always finds the most money?', say: 'One very large machine and 50,000 requests for it, each with a start, an end and a price. Only one can run at a time.', right: 'For each: take it with the best before, or leave it', wrong: [['Highest price first, skip whatever overlaps', 'One long, dear job can push out ten good ones.'], ['Earliest end first, skip whatever overlaps', 'That gives the most jobs, not the most money.'], ['Highest price per hour first, skip what overlaps', 'Better, and still fooled: a short gem can block a long, well paid job.']], nudge: 'Which plan weighs both answers for every request?', aha: 'Rules of thumb pick one answer and never look back. This one compares both.' },
          { kind: 'trace', from: 'Nilufar, review', goal: 'It never takes two bookings back to back. Tap the guilty part.', say: 'One ends at 11, the next starts at 11. That should be fine.', pic: { type: 'tokens', lines: ['jobs.sort(⟦sort:byEnd⟧)', 'for (const j of jobs) {', '  const old = best.⟦last:findLast⟧(', '    b => b.end ⟦lt:<⟧ j.start)', '  const take = j.pay + ⟦old:old.sum⟧', '  const skip = ⟦skip:best.at(-1)⟧.sum', '  best.push({ end: j.end,', '    sum: ⟦max:max⟧(take, skip) })', '}'] }, path: ['lt'], tempting: 'last', miss: { sort: 'By end is right. The look-up needs it.', last: 'The latest one that is over. Right.', old: 'Its pay plus the best before it. Right.', skip: 'Leave it, and the total stays as it was. Right.', max: 'The better of the two. Right.' }, nudge: 'Put 11 on both sides and read it aloud.', aha: 'With "less than", a booking that ends at 11 is not over at 11. It has to be "at most".' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Wild Card: five puzzles with words, beads and paint. Each is solved by asking about the ends first.
(() => {
  const seq = (n) => [...Array(n).keys()], uniq = (a) => [...new Set(a)], up = (a, b) => a - b, mirror = (a) => a.every((x, i) => x === a[a.length - 1 - i]);
  const listed = (a) => (a.length < 2 ? String(a[0]) : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`);
  const ring = (n) => seq(n).map((i) => ({ x: Math.cos((i / n - 0.25) * 2 * Math.PI) * 2, y: Math.sin((i / n - 0.25) * 2 * Math.PI) * 2 })), round = (a, b, n) => Math.min(Math.abs(a - b), n - Math.abs(a - b)), loop = (n) => seq(n).map((i) => ({ a: i, b: (i + 1) % n }));
  const paint = { R: 'rose', B: 'sky', G: 'sage' }, board = (c) => ({ t: c, fill: paint[c] });
  // The fewest strokes for a fence.
  const strokes = (s) => { const n = s.length, best = seq(n).map(() => Array(n).fill(0)); for (let i = n - 1; i >= 0; i--) { best[i][i] = 1; for (let j = i + 1; j < n; j++) { best[i][j] = s[i] === s[j] ? best[i][j - 1] : Math.min(...seq(j - i).map((k) => best[i][i + k] + best[i + k + 1][j])); } } return best[0][n - 1]; };
  // All different mirror strings that are left when letters are struck out.
  const inside = (s) => uniq(seq(1 << s.length).slice(1).map((m) => [...s].filter((_, i) => m >> i & 1)).filter(mirror).map((a) => a.join(''))).sort((a, b) => a.length - b.length || (a < b ? -1 : 1));
  ODD.set({
    id: 'wildcard',
    ideas: [
      {
        term: 'Wildcard Matching', idea: 'A question mark stands for one character, a star for any run of them, even an empty one. Compare beginnings: does the first part of the text fit the first part of the pattern? At a star, either it hides nothing, or one character more.',
        formula: 'text length × pattern length boxes', use: 'File filters, ignore lists, access rules, search boxes. Where safety depends on it, take the text apart and check each part by itself.',
        breaks: 'It hangs on some patterns, or lets in more than you meant. Test a star at the end, two stars in a row, and an empty text.',
        steps: [
          { kind: 'mark', from: 'Odile, front door', goal: 'The guest list says B, a stain, L. Mark every name that fits.', say: 'Coffee, of course. The stain may hide a lot of letters, or a few, or none.', pic: { type: 'grid', cells: [['BILL', 'BELLA'], ['ABEL', 'BL'], ['BLAIR', 'BASIL']], wide: 140, max: 62 }, want: [0, 3, 5], miss: { 0: 'B, then something, then L at the end.', 1: 'It ends with A. The list ends with L.', 2: 'It begins with A.', 3: 'Nothing under the stain at all. That is allowed.', 4: 'After the L there is more. On the list, L is the end.', 5: 'B, then something, then L at the end.' }, nudge: 'What must be at the front, and what at the end?', aha: 'The front and the end are fixed. The stain takes whatever is between, even nothing.' },
          (r) => {
            const [w, y] = r.pick([['BALL', 'L'], ['NOON', 'N'], ['TENT', 'T'], ['SEES', 'E'], ['COOK', 'O'], ['ROAR', 'R'], ['DEED', 'E'], ['KICK', 'K'], ['MEET', 'E']]), x = w[0], heads = seq(4).map((i) => w.slice(0, i + 1)), rows = [heads.map((h) => h === x), heads.map(() => true), heads.map((h) => h.length > 1 && h.endsWith(y))], word = (b) => (b ? 'yes' : 'no');
            return { kind: 'fill', goal: 'Does the text on top fit the pattern on the left?', say: 'A star stands for any letters, even none. The first row is done.', pic: { type: 'grid', head: heads, side: [x, `${x}*`, `${x}*${y}`], cells: [rows[0].map((b) => ({ t: word(b), fill: 'paper' })), ['', '', '', ''], ['', '', '', '']], max: 58 }, slots: seq(8).map((i) => i + 4), want: Object.fromEntries([...rows[1], ...rows[2]].map((b, i) => [i + 4, word(b)])), tray: ['yes', 'no'], reuse: true, no: 'Check the first letter and the last one. The star hides what is between.', nudge: 'Does it end as the pattern ends? The star hides the rest.', aha: `Once "${x}" fits, "${x}*" fits everything longer. Each box only had to ask its neighbours.` };
          },
          { kind: 'mark', from: 'Renuka, security', goal: 'Which addresses does this rule let in? Mark them all.', say: 'Logins may come from *.shop.test. The star stands for any text, even none, and nobody looks at what it hides.', pic: { type: 'grid', cells: [['shop.test', 'my.shop.test'], ['a.b.shop.test', 'myshop.test'], ['bad.test/.shop.test', 'shop.test.bad']], wide: 160, max: 58 }, want: [1, 2, 4], fills: ['rose'], miss: { 0: 'The rule has a dot in front of "shop". This one has none.', 1: 'The star hides "my".', 2: 'The star hides "a.b". A dot is text too.', 3: 'The rule wants a dot before "shop". Here it is a y.', 4: 'Read it from the back. It ends in .shop.test.', 5: 'It would have to end in .shop.test.' }, nudge: 'Read each one from the back. What must the star hide?', aha: 'The star also hides "bad.test/". Say what a star may stand for, not only where it stands.' },
          { kind: 'choose', from: 'Stellan, review', goal: 'Which pattern keeps this matcher busy for ages?', say: 'At each star it tries every length, one after the other. The text is the letter a, 40 times.', mono: true, right: 'a*a*a*a*a*a*b', wrong: [['a?a?a?a?a?a?b', 'Just as long. But each ? takes one letter, so there is nothing to try.'], ['a*', 'One star, about 40 lengths to try at most.'], ['*b', 'One star, 41 lengths to try, no b. Done.']], nudge: 'One star has some 40 choices. What do several make together?', aha: 'Six stars and a b that never comes: millions of ways to fail. Going back to the last star is enough.' },
        ],
      },
      {
        term: 'Palindrome Partitioning II', idea: 'Cut a text into as few palindromes as possible, pieces that read the same both ways. For each place, ask which palindrome could be the last piece. Then the answer is one cut more than the best answer for everything before that piece.',
        formula: 'n² pieces to check, n answers to keep', use: 'Splitting text into words, a route into day trips, a file into blocks: the fewest valid pieces, decided by the last piece.',
        breaks: 'It crawls on long texts, because every piece is checked letter by letter. Note for each pair of ends whether it is a palindrome, short pieces first.',
        steps: [
          (r) => {
            const [a, b, c, d] = r.sample(['star', 'drop', 'flower', 'bell', 'key', 'cup', 'coin'], 4), left = r.pick([[a, b, a], [a, b, b, a]]), right = r.pick([[c, d, c], [c, a, c], [b, c, b], [c, d, d, c]]), all = [...left, ...right], cuts = seq(all.length - 1).filter((i) => mirror(all.slice(0, i + 1)) && mirror(all.slice(i + 1))); if (cuts.length !== 1) return null;
            return { kind: 'trace', from: 'Amara, bead shop', goal: 'Cut once, so that both pieces look the same from either end.', say: 'Tap the last bead of the left piece. The scissors are ready.', pic: { type: 'row', items: all.map((art) => ({ art })), max: 46 }, path: [left.length - 1], tempting: 0, miss: { [all.length - 1]: 'Nothing is left to cut off there.' }, no: 'Then one of the pieces looks different from its other end.', nudge: 'Where does the first bead turn up again?', aha: `${left.length} beads and ${right.length} beads, one cut. With every bead on its own it would be ${all.length - 1} cuts.` };
          },
          (r) => {
            const s = seq(6).map(() => r.pick(['A', 'B', 'C'])), cuts = s.map((_, e) => e); for (let e = 0; e < 6; e++) for (let f = 0; f <= e; f++) if (mirror(s.slice(f, e + 1))) cuts[e] = Math.min(cuts[e], f ? cuts[f - 1] + 1 : 0);
            if (uniq(cuts).length < 3 || !seq(5).some((i) => cuts[i + 1] < cuts[i]) || cuts[5] < 1) return null;
            return { kind: 'fill', goal: 'Up to each bead: how few cuts leave only mirror pieces?', say: 'A mirror piece reads the same from both ends. A single bead is one too.', pic: { type: 'grid', side: ['bead', 'cuts'], cells: [s.map((t) => ({ t, fill: 'sky' })), [{ t: '0', fill: 'paper' }, '', '', '', '', '']], max: 50 }, slots: [7, 8, 9, 10, 11], want: Object.fromEntries([1, 2, 3, 4, 5].map((i) => [i + 6, cuts[i]])), tray: [0, 1, 2, 3, 4], reuse: true, no: 'Take a mirror piece that ends here and add 1 to the best before it. A whole mirror row needs 0.', nudge: 'Which mirror pieces end at this bead?', aha: `${cuts[5] === 1 ? '1 cut' : `${cuts[5]} cuts`} for all six. Each bead asked one thing: where does my last piece begin?` };
          },
          { kind: 'choose', from: 'Nadia, search', goal: 'What do you work out instead?', say: 'People type hashtags of 60 letters without a space. We cut them into the fewest words from the dictionary. Taking the longest word first gives odd results.', right: 'For each place, the best cut that ends there', wrong: [['The longest word that fits, from the back', 'The same habit from the other end. It still never looks back.'], ['Every possible way to cut the text', 'Between 60 letters there are 59 places to cut or not. The page is still loading.'], ['The most common word that fits, then the rest', 'Common does not mean few. And the rest may fit nothing.']], nudge: 'What does the best way to letter 40 tell you about letter 45?', aha: 'For each place, try every last word, and add one to the best result before it.' },
          { kind: 'trace', from: 'Per, review', goal: 'The number of cuts comes out wrong. Tap the guilty part.', say: 'mirror[at][end] is true when the piece from at to end reads the same both ways.', pic: { type: 'tokens', lines: ['cuts = Array(n).⟦fill:fill(n)⟧', 'for (end = 0; end < n; end++)', '  for (at = 0; ⟦upto:at <= end⟧; at++)', '    if (mirror[at][end])', '      cuts[end] = ⟦min:min⟧(cuts[end],', '        at ? ⟦look:cuts[at]⟧ + 1 : ⟦zero:0⟧)'] }, path: ['look'], tempting: 'upto', miss: { fill: 'Begin too high, then go down. Right.', upto: 'The last letter alone is a piece too. Right.', min: 'The fewest so far. Right.', zero: 'The whole beginning is one piece, so no cut. Right.' }, nudge: 'The last piece begins at "at". Where does the part before it end?', aha: 'What comes before the piece ends one place earlier, at "at" minus 1. Look up that one.' },
        ],
      },
      {
        term: 'Strange Printer', idea: 'One stroke paints one colour over any row of boards, and later strokes cover earlier ones. Think of the longest strokes first. When both ends of a stretch have the same colour, they can share a stroke, and the rest is painted over it.',
        formula: 'n² stretches, up to n places to split: n³', use: 'The fewest commands to set ranges in a calendar, a price table or a row of cells, when a later command overwrites an earlier one.',
        breaks: 'It counts every patch as a stroke of its own. Test red, blue, red: that is two strokes, not three.',
        steps: [
          (r) => {
            const [a, b, c] = r.shuffle(['R', 'B', 'G']), pots = r.shuffle(['R', 'B', 'G']), name = { R: 'red', B: 'blue', G: 'green' };
            return { kind: 'trace', goal: 'Three strokes made this fence. Tap the colours, first stroke first.', say: 'One stroke paints as many boards in a row as you like, and covers what was there.', pic: { type: 'group', way: 'down', pics: [{ type: 'row', items: [a, b, c, b, a].map(board), max: 58 }, { type: 'row', touch: true, items: pots.map((p) => ({ t: name[p], fill: paint[p] })), max: 76 }] }, path: [a, b, c].map((x) => pots.indexOf(x)), tempting: pots.indexOf(c), no: 'That one lies on top of a colour you have not tapped yet.', nudge: 'Which colour shows at both ends?', aha: `First ${name[a]} over all five boards, then ${name[b]} over three, then ${name[c]}. Nobody painted the far end twice.` };
          },
          (r) => {
            const n = r.int(6, 7), s = seq(n).map(() => r.pick(['R', 'B', 'G'])), runs = s.filter((c, i) => c !== s[i - 1]).length, kinds = uniq(s).length, ans = strokes(s); if (kinds !== 3 || ans < 4 || ans >= runs) return null;
            const traps = [[runs, 'One stroke for each patch. But a long one can lie under others.'], [kinds, 'One for each colour is not enough here. At least one needs a second go.']]; if (runs !== n) traps.push([n, 'One board at a time. The brush can do more.']);
            return { kind: 'pad', goal: 'How few strokes paint this fence?', say: 'A stroke has one colour. It covers any number of boards side by side, and whatever was on them.', pic: { type: 'row', items: s.map(board), max: 48 }, answer: ans, unit: 'strokes', traps, nudge: 'Two boards of one colour can share a stroke, with others painted over it.', aha: `${ans} strokes for ${runs} patches. The long ones go on first, the short ones over them.` };
          },
          { kind: 'choose', from: 'Aroha, hotel app', goal: 'Three commands are enough. Which one goes first?', say: 'A command sets one price for a row of days, and later ones overwrite. Each locks 3,000 calendars. The week should read 90, 90, 120, 120, 90, 150, 90.', right: 'Day 1 to 7: 90', wrong: [['Day 1 to 2: 90', 'Then the 90 for days 5 and 7 needs another one. That makes four.'], ['Day 3 to 4: 120', 'A long 90 after it would wipe it out.'], ['Day 6: 150', 'It has to wait for the 90 around it.']], nudge: 'Which price shows at both ends of the week?', aha: 'First 90 for all seven days, then 120 and 150 on top. Three locks instead of five.' },
          { kind: 'choose', from: 'Cosmin, review', goal: 'Boards i and j have the same colour. What is best[i][j]?', say: 'best[a][b] is the fewest strokes for the boards from a to b. i comes before j.', mono: true, right: 'best[i][j - 1]', wrong: [['best[i][j - 1] + 1', 'The stroke for board i can run on to j. Why pay again?'], ['best[i + 1][j - 1]', 'That paints what is between. Who paints the two ends?'], ['1', 'Only if everything between has that colour too.']], nudge: 'Board j can come along for free. With whom?', aha: 'Leave out the last board: the stroke that begins at i takes it along.' },
        ],
      },
      {
        term: 'Freedom Trail', idea: 'A ring of letters turns under a pointer, and you must spell a word. A letter may be there several times. The nearest copy can lead away from the next letter, so do not settle too early: where you stand is part of the price of what comes next.',
        formula: 'letters × copies × copies steps', use: 'Tool changers, revolving shelves, print heads: the order of the jobs is fixed, but each job has several places where it can be done.',
        breaks: 'It is right for short words and too dear for long ones. Somewhere a copy was chosen before the rest of the word was known.',
        steps: [
          (r) => {
            const n = r.int(8, 11), p = r.int(2, n - 2), a = Math.min(p, n - p), b = n - a; if (a === b || a < 2) return null;
            return { kind: 'pad', goal: 'How few notches bring the bag to the counter?', say: 'The rail at the dry cleaner turns both ways, one hook at a time. The yellow hook is at the counter.', pic: { type: 'net', spots: ring(n).map((s, i) => ({ ...s, ...(i === 0 ? { t: 'here', fill: 'butter' } : i === p ? { art: 'bag' } : { t: '' }) })), links: loop(n) }, answer: a, unit: 'notches', traps: [[b, 'That is the long way round.'], [a + 1, 'You counted the hooks. Count the steps between them.']].filter((t, i, all) => !i || t[0] !== all[0][0]), nudge: 'It turns both ways.', aha: `${a} one way, ${b} the other. On a ring there are always two ways to compare.` };
          },
          (r) => {
            const n = 10, [h1, h2, b] = r.sample(seq(n - 1).map((i) => i + 1), 3), cost = (h) => round(0, h, n) + round(h, b, n), [near, far] = round(0, h1, n) < round(0, h2, n) ? [h1, h2] : [h2, h1]; if (round(0, h1, n) === round(0, h2, n) || cost(far) >= cost(near)) return null;
            return { kind: 'trace', goal: 'First a hat, then the bell, with the fewest notches. Tap both.', say: 'The yellow hook is at the counter now. The hat you choose will be there next. It turns both ways.', pic: { type: 'net', spots: ring(n).map((s, i) => ({ ...s, ...(i === 0 ? { t: 'here', fill: 'butter' } : i === b ? { art: 'bell' } : i === h1 || i === h2 ? { art: 'hat' } : { t: '' }) })), links: loop(n) }, touch: 'nodes', path: [far, b], tempting: near, miss: { [near]: 'It is nearer now. But from there it is too far to the bell.' }, no: 'First a hat, then the bell.', nudge: 'Add up both turns, for each of the two hats.', aha: `${round(0, far, n)} + ${round(far, b, n)} = ${cost(far)} notches. The nearer hat would have cost ${cost(near)}.` };
          },
          { kind: 'choose', from: 'Joon, machine shop', goal: 'What do you keep for each step of the job?', say: 'The drill wheel has 60 slots, and some drills hang there twice. A job asks for 4,000 drills in a fixed order. We always turn to the nearest, and it is not the fastest.', right: 'The best total for every slot that fits', wrong: [['The nearest slot, looking one drill ahead', 'Better. But the trap can also lie two drills ahead.'], ['The total when turning one way only', 'Fair, and nearly always longer.'], ['The slot where this drill was found last time', 'Habit. The next drill may hang on the other side.']], nudge: 'You do not know yet which of the twins will pay off.', aha: 'Keep both twins in the race, each with its best total. The end shows which one was right.' },
          { kind: 'trace', from: 'Meike, review', goal: 'From slot 1 to 59 of 60 it turns 58 notches. Tap why.', say: 'n is the number of slots. It should take the short way round.', pic: { type: 'tokens', lines: ['const gap = ⟦abs:abs⟧(from - to)', 'const turn = ⟦min:min⟧(gap, ⟦round:n + gap⟧)', 'const sum = old[from] + ⟦turn:turn⟧', 'best[to] = ⟦best:min⟧(best[to], sum)'] }, path: ['round'], tempting: 'abs', miss: { abs: 'Left or right, the distance is the same. Right.', min: 'The shorter of two ways. Right idea.', turn: 'It adds the turn it worked out. Right.', best: 'The best total for this slot. Right.' }, nudge: 'How long is the other way round?', aha: 'The other way is 60 minus 58, so 2 notches. n + gap is never the shorter one.' },
        ],
      },
      {
        term: 'Count Different Palindromic Subsequences', idea: 'Strike out letters and count the different palindromes that can be left. If both ends are equal, each palindrome inside can also be wrapped by them. If they differ, no palindrome uses both ends, so shorter texts already know the answer.',
        formula: 'n² stretches, each answered from shorter ones', use: 'Counting different things instead of all finds: unique visitors, distinct search hits, possible settings. The work is in not counting anything twice.',
        breaks: 'The numbers explode and turn negative or imprecise. Such results are wanted modulo a large prime, so reduce after every step, also after a subtraction.',
        steps: [
          { kind: 'mark', goal: 'Take beads away, keep the order. Mark the mirror strings you can get.', say: 'The string reads N, O, O, N. A mirror string looks the same from both ends.', pic: { type: 'grid', cells: [['NON', 'ONO'], ['OO', 'NO'], ['NOO', 'NN']], wide: 130, max: 58 }, want: [0, 2, 5], miss: { 0: 'Take away one O.', 1: 'A mirror. But there is no N between the two Os.', 2: 'Take away both Ns.', 3: 'You can get it. But from the other end it reads ON.', 4: 'You can get it. But from the other end it reads OON.', 5: 'Take away both Os.' }, nudge: 'Two checks: can you get it, and is it a mirror?', aha: 'NON comes up twice, with the first O or with the second. It is still one string.' },
          (r) => {
            const [x, y] = r.sample(['B', 'C', 'D', 'E', 'F', 'G'], 2), mid = r.pick([[x, y], [x, x], [x, y, y], [x, x, y], [x, y, x], [x, x, x]]).join(''), k = inside(mid), all = inside(`A${mid}A`); if (all.length !== 2 * k.length + 2) return null; const n = k.length;
            return { kind: 'pad', goal: 'How many different mirror strings can you get from this one?', say: `Without the outer beads there are ${n}: ${listed(k)}. Each can stay as it is, or get an A at both ends.`, pic: { type: 'row', items: [`A`, ...mid, `A`].map((t, i, a) => ({ t, fill: i === 0 || i === a.length - 1 ? 'butter' : 'sky' })), max: 58 }, answer: 2 * n + 2, traps: [[2 * n, 'Good so far. What about A on its own, and AA?'], [2 * n + 1, 'A on its own, or AA: one of the two is missing.'], [n, 'Those are the ones without any A.']], nudge: 'What can you get when nothing at all is left inside?', aha: `2 × ${n} + 2 = ${2 * n + 2}. The last two are A and AA, with nothing inside.` };
          },
          { kind: 'choose', from: 'Rui, newsletter', goal: 'What else do you need to know?', say: 'On Saturday we had 40,000 different readers, on Sunday 25,000. My boss wants the number of different readers for the whole weekend.', right: 'How many came on both days', wrong: [['Nothing, it is 65,000', 'Whoever came twice is two people in that sum.'], ['How many pages each of them read', 'Interesting. It does not change how many there are.'], ['How many came on Friday', 'Friday is not part of the question. Friday has its own troubles.']], nudge: 'Who might be counted twice?', aha: 'Add the two, then take off those in both. The same goes for strings found left and right.' },
          { kind: 'mark', from: 'Ewa, review', goal: 'For which words is "twice the inside, plus 2" too many?', say: 'First and last letter are equal. The rule takes the mirror strings inside, wraps each of them, and adds two.', pic: { type: 'grid', cells: [['LULL', 'SEES'], ['KIOSK', 'STATS'], ['ALASKA', 'MAXIMUM']], wide: 140, max: 58 }, want: [0, 4, 5], fills: ['rose'], miss: { 0: 'Is there an L inside as well?', 1: 'There is no S inside. The rule holds.', 2: 'There is no K inside. The rule holds.', 3: 'There is no S inside. The rule holds.', 4: 'Is there an A inside as well?', 5: 'Is there an M inside as well?' }, nudge: 'When was the outer letter on its own counted before?', aha: 'If the outer letter is inside as well, it was counted there. Adding it again is one too many.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Egg Drop: hard problems that give in once you ask what the past still has to tell you.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const uniq = (list) => [...new Set(list)];
  const top = (list) => list.reduce((a, b) => Math.max(a, b), 0);
  // Best single deal in a row of prices, 0 when there is none.
  const deal = (p) => { let low = Infinity, best = 0; for (const x of p) { low = Math.min(low, x); best = Math.max(best, x - low); } return best; };
  const crates = [4, 2, 3, 9, 7, 8, 6];
  ODD.set({
    id: 'eggs',
    ideas: [
      {
        term: 'Super Egg Drop', idea: 'Turn the question round. Do not ask how many drops a height needs, ask how much height a number of drops can settle. Each drop splits it: below, if the sample broke, you have one sample less. Above, if it held, you still have them all.',
        formula: 'reach = broke + held + 1, each with one drop less', use: 'Any search where a failed try costs you something: test accounts that get locked, hardware that burns out, customers who leave. Few spares mean small, careful steps.',
        breaks: 'You run out of samples with heights still open. Check the branch where it broke: it has one sample less, so only so much height may lie below.',
        steps: [
          { kind: 'trace', from: 'Ottoline, lamp maker', goal: 'One lamp left. From which stair do you drop it first?', say: 'I must name the highest stair it survives, for certain. If it breaks, I have no other. If it holds, I use it again.',
            pic: { type: 'row', items: seq(7).map((i) => ({ t: String(i + 1), n: i + 1 })), bars: true }, path: [0], tempting: 3,
            miss: { 3: 'It breaks there. Is 1, 2 or 3 the highest safe one? Nothing left to drop.', 6: 'If it breaks, you know next to nothing, and the lamp is gone.' }, no: 'If it breaks there, what lies below stays a mystery.',
            nudge: 'Suppose it breaks on the first try. What do you know then?', aha: 'With one lamp you climb stair by stair. A broken one must leave no question below it.' },
          (r) => {
            const d = r.int(3, 5), n = d * (d + 1) / 2, cols = d === 3 ? 3 : 5, base = r.int(1, 6) * 10, path = []; let at = 0;
            for (let t = d; t > 0; t--) { at += t; path.push(at - 1); }
            return { kind: 'trace', goal: `Two lamps, ${d} drops, stairs ${base + 1} to ${base + n}. It never breaks. Tap your drops.`, say: 'Below these stairs a lamp always survives. Go as high as you dare: if it breaks, the other must settle the rest in the drops left.',
              pic: { type: 'grid', cells: seq(n / cols).map((y) => seq(cols).map((x) => String(base + y * cols + x + 1))), max: 54 }, path, count: true, tempting: { 3: 3, 4: 4, 5: 7 }[d],
              whys: path.map((_, i) => (d - i === 1 ? 'One drop left and one stair open. It is the last one.' : `${d - i} drops left: this one, and ${d - i - 1} for the stairs between. How many stairs up is that?`)),
              nudge: `If the first one breaks, ${d - 1} drops are left for single stairs.`, aha: `Stairs ${path.map((i) => base + i + 1).join(', ')}. Each drop you use up makes the next jump one shorter.` };
          },
          { kind: 'choose', from: 'Rashida, load tests', goal: 'Which plan needs the fewest tries if luck is against you?', say: 'Which is the lowest of 100 traffic levels that locks an account? I have two test accounts, and each lock is for good. Every try takes an hour.',
            right: 'Level 14, then 27, then 39, in ever shorter jumps', wrong: [['Level 50 first, then halve whatever range is still open', 'Locked at 50? One account left, and 49 levels to climb one by one.'], ['Go up in tens, then one by one', 'Up to 19 tries: ten for the tens, nine for the last stretch.'], ['Climb from level 1, one level at a time', 'Safe, and up to 100 tries. The second account never gets to work.']],
            nudge: 'After the first lock you must go one level at a time.', aha: 'Fourteen tries at most. The jumps shrink because each try is already spent.' },
          (r) => {
            const d0 = r.int(1, 3), slots = r.pick([[6, 7, 10, 11], [5, 6, 10, 11], [5, 7, 9, 11], [6, 7, 9, 11], [7, 9, 10, 11]]), rows = [seq(7).map((d) => d), [0], [0]]; for (const k of [1, 2]) for (let d = 1; d < 7; d++) rows[k][d] = rows[k][d - 1] + rows[k - 1][d - 1] + 1;
            const cols = seq(4).map((i) => d0 + i), cells = rows.map((row, k) => cols.map((d, i) => (slots.includes(k * 4 + i) ? '' : k === 0 ? { t: String(row[d]), fill: 'sky' } : String(row[d]))));
            const val = (id) => rows[Math.floor(id / 4)][cols[id % 4]], tray = uniq(slots.flatMap((id) => [val(id), val(id) - 1])).sort((a, b) => a - b).map(String);
            return { kind: 'fill', goal: 'Columns are drops, rows are lamps. How many stairs can you settle?', say: 'If it holds, look left. If it breaks, look left and one up. Add both, and 1 for the stair you tried.',
              pic: { type: 'grid', cells, head: cols.map(String), side: ['1', '2', '3'], max: 58 }, slots, want: Object.fromEntries(slots.map((id) => [id, String(val(id))])), tray, reuse: true, no: 'Left, plus left and one up, plus 1 for the stair you tried.',
              nudge: 'Start with two lamps. The row above is already full.', aha: `Three lamps and ${cols[3]} drops settle ${val(11)} stairs. Ask how far the drops reach, not how many you need.` };
          },
        ],
      },
      {
        term: 'Buy and Sell Stock III', idea: 'Two deals, one after the other, always leave a day between them where you can cut. Find the best single deal up to each day from the left, and the best one from each day on from the right. Then try every cut.',
        formula: 'best = max over days of left[d] + right[d]', use: 'Two campaigns, two charging cycles, two discount weeks: whenever two stretches must not overlap, cut the time line once and solve each side as a single one.',
        breaks: 'The total is higher than any two deals can make. The two halves overlap: check that the left side looks only back and the right side only ahead.',
        steps: [
          { kind: 'trace', from: 'Matteo, flea market', goal: 'Tap buy, sell, buy, sell, so that the most is left.', say: 'I know what this old radio will fetch each week. Two deals at most, and only one radio fits in the van.',
            pic: { type: 'row', items: [2, 7, 3, 8, 5].map((n) => ({ t: String(n), n })), under: ['wk 1', 'wk 2', 'wk 3', 'wk 4', 'wk 5'], bars: true }, path: [0, 1, 2, 3], count: true, tempting: 3,
            whys: ['Start at the lowest price, before the first climb.', 'Hold on until 8 and you make 6. Sell before the dip instead.', 'Buy again at the bottom of the dip.', 'Sell where the second climb ends.'],
            nudge: 'Where does the price climb, and where does it fall back?', aha: '5 and 5 make 10. One deal from 2 to 8 makes only 6.' },
          (r) => {
            const p = r.sample(seq(9).map((i) => i + 1), 6), left = p.map((_, i) => deal(p.slice(0, i + 1))), right = p.map((_, i) => deal(p.slice(i))), raw = p.map((x, i) => x - Math.min(...p.slice(0, i + 1)));
            const sums = left.map((x, i) => x + right[i]), total = Math.max(...sums), tray = uniq([...left.slice(1), ...raw.slice(1)]).sort((a, b) => a - b);
            if (total <= deal(p) || uniq(left).length < 3 || !left.some((x, i) => i > 1 && raw[i] > 0 && raw[i] < x) || tray.length < 4) return null;
            return { kind: 'fill', goal: 'Middle row: the best single deal up to and including that day.', say: 'The bottom row is done: the best single deal from that day on.',
              pic: { type: 'grid', cells: [p.map((t) => ({ t: String(t), fill: 'sky' })), left.map((x, i) => (i ? '' : String(x))), right.map(String)], side: ['price', 'up to', 'from'], max: 48 }, slots: seq(5).map((i) => i + 7),
              want: Object.fromEntries(seq(5).map((i) => [i + 7, String(left[i + 1])])), tray: tray.map(String), reuse: true, no: 'That day minus the lowest so far. Unless an older deal was better.',
              nudge: 'Keep the lowest price so far in mind as you walk.', aha: `Middle plus bottom is highest on day ${sums.indexOf(total) + 1}: ${total}. Two deals, one cut, no pairs tried.` };
          },
          { kind: 'choose', from: 'Fernanda, home battery', goal: 'Which plan finds the best two cycles in time?', say: 'The power price changes every minute, 1,440 prices a day. We may fill the battery and sell it empty twice. When?',
            right: 'Each minute: the best before it plus the best after it', wrong: [['Take the best cycle, then the best in the time that is left', 'One long cycle can swallow the day. The dip inside it was worth more.'], ['Try every choice of four minutes', 'About 178 billion choices. The day is over before you are.'], ['Buy in the two cheapest minutes, sell in the two dearest', 'They may all lie in the same hour, or in the wrong order.']],
            nudge: 'Between two cycles there is always a minute where the battery is empty.', aha: 'One walk from the left, one from the right, one to add them up.' },
          (() => {
            const rows = [[2, 6, 4, 9], [5, 8, 1, 7], [3, 4, 6, 9], [1, 9, 5, 7], [1, 4, 2, 9], [3, 5, 4, 7]];
            return { kind: 'mark', from: 'Igor, review', goal: 'Tap the price rows where this plan makes too little. Two deals at most.', say: 'It takes the best single deal first, then the best one in the days left before or after it.',
              pic: { type: 'grid', cells: [0, 2, 4].map((i) => [rows[i].join(', '), rows[i + 1].join(', ')]), wide: 150, max: 62 }, want: [0, 4, 5], fills: ['rose'],
              miss: { 0: 'It takes 2 to 9. What was the dip to 4 worth?', 1: '1 to 7 first, then 5 to 8 is still free. It finds both.', 2: 'One climb, no dip. A single deal is all there is.', 3: '1 to 9 first, then 5 to 7. Nothing is lost.', 4: 'It takes 1 to 9. What was the dip to 2 worth?', 5: 'It takes 3 to 7. What was the dip to 4 worth?' },
              nudge: 'When does the best single deal climb right over a dip?', aha: 'Best first goes wrong when one deal covers both climbs. Cut the days instead.' };
          })(),
        ],
      },
      {
        term: 'Buy and Sell Stock IV', idea: 'With k deals allowed, your past boils down to one of a few boxes: how many deals you have made, and whether you are holding something. Keep the most money possible for each box. Every day, each box asks: stay, or come from the box before?',
        formula: 'box = max(stay, box before ± today\'s price)', use: 'Budgets of all kinds: at most k retries, k stopovers, k open windows. Give every step of the budget its own box and carry only the best value in each.',
        breaks: 'It sells what was never bought, or counts a deal twice. Check where each box gets its money from: only itself, or the one right before it.',
        steps: [
          { kind: 'trace', from: 'Solveig, antiques', goal: 'It is Friday morning. Tap the box you are in.', say: 'One shelf, two deals this month. Monday I bought a vase. Tuesday I sold it. Wednesday nobody came. Thursday I bought another.',
            pic: { type: 'row', items: ['shelf', 'vase', 'shelf', 'vase', 'shelf'].map((art) => ({ art })), under: ['start', '1st in', '1st sold', '2nd in', '2nd sold'], chain: true }, path: [3], tempting: 2,
            miss: { 0: 'That was before Monday.', 1: 'That vase went on Tuesday.', 2: 'Until Wednesday. What happened on Thursday?', 4: 'Nobody has bought the second one yet.' },
            nudge: 'Follow the days with a finger. A quiet day moves nothing.', aha: 'A whole week fits into one of five boxes. The rest of the past can be forgotten.' },
          (r) => {
            const big = Math.max, days = seq(5).map(() => r.int(2, 15)), p = r.int(2, 15); let old = Array(4).fill(-Infinity);
            const cand = (o, x) => [20 - x, o[0] + x, o[1] - x, o[2] + x]; for (const x of days) { const c = cand(old, x); old = old.map((v, i) => big(v, c[i])); }
            if (old.some((v) => !(v > 0)) || old[1] <= 20) return null;
            const c = cand(old, p), now = old.map((v, i) => big(v, c[i])), moved = now.filter((v, i) => v > old[i]).length; if (c.some((v, i) => v === old[i] || v < 1) || now[3] === old[3] || moved > 3 || moved < 2) return null;
            const n1 = big(old[1], now[0] + p), n2 = big(old[2], n1 - p), n3 = big(old[3], n2 + p); if (n1 !== now[1] || n2 !== now[2] || n3 !== now[3]) return null;
            const tray = uniq([...old, ...c]).sort((a, b) => a - b).map(String); if (tray.length < 6) return null;
            return { kind: 'fill', goal: 'Fill in tonight. Stay, or step in from the box before it?', say: `Today a vase costs ${p}. You started with 20. Each box keeps the most money you could have in it.`,
              pic: { type: 'grid', cells: [old.map((v) => ({ t: String(v), fill: 'sky' })), ['', '', '', '']], head: ['1st in', '1st sold', '2nd in', '2nd sold'], side: ['old', 'new'], wide: 68, max: 56 }, slots: [4, 5, 6, 7], want: Object.fromEntries(now.map((v, i) => [i + 4, String(v)])), tray, reuse: true,
              miss: { 4: `Stay at ${old[0]}, or buy with 20 in hand: ${c[0]}. The larger one.`, 5: `Stay at ${old[1]}, or sell: ${old[0]} + ${p} = ${c[1]}. The larger one.`, 6: `Stay at ${old[2]}, or buy: ${old[1]} − ${p} = ${c[2]}. The larger one.`, 7: `Stay at ${old[3]}, or sell: ${old[2]} + ${p} = ${c[3]}. The larger one.` }, no: `The old number, or the box before it with ${p} added or taken off.`,
              nudge: 'Buying takes the price off, selling adds it. Use the old row.', aha: `The last box now says ${now[3]}. Four numbers a day, however long the past is.` };
          },
          { kind: 'choose', from: 'Otis, game events', goal: 'What do you carry from hour to hour?', say: 'Each hour of the year, double points would either gain or lose us money. We may switch it on at most 20 times, for as long as we like.',
            right: 'For each count of switches: best total while on, and while off', wrong: [['The best total so far, and the hour in which it was reached', 'Is it on right now? How many switches are left? The next hour must know.'], ['The 20 best hours so far, and what each of them brings in', 'Those are single hours. One good stretch can last for days.'], ['Every choice of 20 stretches, with its total', 'There are more of those than atoms in the building.']],
            nudge: 'What would you have to know to decide about the next hour?', aha: 'Twenty switches, on or off: about 40 numbers an hour, whatever the year was like.' },
          (r) => {
            const n = r.int(7, 15), [k, text] = r.pick([[1e9, 'a billion'], [2e9, 'two billion'], [5e9, 'five billion']]), a = Math.floor(n / 2);
            return { kind: 'pad', from: 'Wanjiru, review', goal: `${n} prices. How many deals do you need at most to catch every rise?`, say: `One price a day. The table has a row for each allowed deal. Somebody allowed ${text}, and it ran out of memory.`, answer: a,
              traps: [[n, 'A deal needs two prices: one to buy at, one to sell at.'], [n - 1, 'Two rises in a row are one deal: keep holding.'], [k, 'Allowed, yes. There are not that many climbs to catch.'], ...(n % 2 ? [[a + 1, 'One price is left over. A purchase without a sale earns nothing.']] : [])],
              nudge: 'The most climbs you can have: low, high, low, high.', aha: `${a} deals catch everything. If k is at least that, take every rise and skip the table.` };
          },
        ],
      },
      {
        term: 'Minimum Difficulty of a Job Schedule', idea: 'The order is fixed, so a plan is only a set of cuts. Look at the last day alone: try each place where it can start, add its worst item, and take the best known plan for everything before it.',
        formula: 'best(d, end) = min over starts of best(d − 1, start) + worst', use: 'Splitting a fixed row into parts where each part costs as much as its largest member: batches, shifts, pages, hired machines sized for the peak.',
        breaks: 'It finds a plan although there are more days than items, so some day stays empty. Check that first, and let the last day start late enough.',
        steps: [
          { kind: 'dial', from: 'Halvard, harbour', goal: 'Slide the cut to where two days of crane hire cost least.', say: 'Crates come off the ship in this order. Each day I hire one crane, and its price is the heaviest crate of that day.',
            frames: seq(6).map((i) => ({ type: 'group', way: 'down', share: [3, 1], pics: [{ type: 'row', bars: true, items: crates.map((n, x) => ({ t: String(n), n, fill: x <= i ? 'sky' : 'butter' })), under: crates.map((_, x) => (x <= i ? 'day 1' : 'day 2')) }, { type: 'text', t: `day one ${top(crates.slice(0, i + 1))}, day two ${top(crates.slice(i + 1))}` }] })),
            want: [0, 2], start: 3, low: 'Day one could carry a little more.', high: 'Day one pays for the 9, and day two pays for the 8 or the 6 as well.', ends: ['day one short', 'day one long'],
            nudge: 'Somebody has to pay for the 9. Who should travel with it?', aha: 'Day one pays 4, day two pays 9. Next to a heavy crate the others travel free.' },
          (r) => {
            const c = seq(6).map(() => r.int(1, 9)), two = (s) => Math.min(...seq(s - 1).map((i) => top(c.slice(0, i + 1)) + top(c.slice(i + 1, s)))), starts = [2, 3, 4, 5], sums = starts.map((s) => two(s) + top(c.slice(s))), low = Math.min(...sums), hit = starts[sums.indexOf(low)];
            if (hit === 2 || sums.filter((x) => x === low).length > 1 || uniq(c).length < 5) return null;
            return { kind: 'trace', goal: 'Three days. Tap the crate where the last day should start.', say: 'A day costs its heaviest crate. Below: the least that the first two days cost if the last one starts there.',
              pic: { type: 'grid', cells: [c.map((n) => ({ t: String(n), fill: 'sky' })), c.map((_, i) => (i < 2 ? null : String(two(i))))], side: ['crate', 'before'], max: 50 }, touch: starts, path: [hit], tempting: 2,
              miss: Object.fromEntries(starts.filter((s) => s !== hit).map((s) => [s, `${two(s)} before it, plus ${top(c.slice(s))} for the last day: ${two(s) + top(c.slice(s))}. There is a cheaper start.`])),
              nudge: 'Bottom number, plus the heaviest crate from there to the end.', aha: `${two(hit)} + ${top(c.slice(hit))} = ${low}. The days before were already solved, so four starts were all you had to try.` };
          },
          { kind: 'choose', from: 'Fatoumata, data jobs', goal: 'How do you find the cheapest split?', say: '300 jobs run in a fixed order over 10 nights, each night on one rented server. It must fit that night\'s largest job, and size costs money.',
            right: 'Try each start of the last night, plus the best before it', wrong: [['Cut the row so that the total work of each night is about equal', 'You pay for the largest job, not for the sum.'], ['Thirty jobs a night, so that every night is alike', 'Alike in number. Every night may still need a giant server.'], ['Sort the jobs by size, then cut the row into ten', 'Cheap, if they could move. The order is fixed.']],
            nudge: 'What is left to decide once the last night is fixed?', aha: 'Peel off the last night, and a smaller copy of the question is left.' },
          { kind: 'trace', from: 'Bogdan, review', goal: 'It should return the cheapest plan. Tap the guilty word.', say: 'It returns the dearest one. before[j] is the best plan for the d days that end before job j.',
            pic: { type: 'tokens', lines: ['let worst = ⟦zero:0⟧, costs = []', 'for (let j = i; j >= ⟦stop:d⟧; j--) {', '  worst = ⟦day:Math.max⟧(worst, job[j])', '  costs.push(⟦prev:before[j]⟧ + ⟦add:worst⟧)', '}', 'return ⟦pick:Math.max⟧(...costs)'] }, path: ['pick'], tempting: 'day',
            miss: { zero: 'Nothing loaded yet, nothing to pay. Right.', stop: 'Each earlier day needs at least one job. Right.', day: 'A day does cost its largest job. That one is right.', prev: 'The best plan for everything before job j. Right.', add: 'The last day costs its largest job. Right.' },
            nudge: 'Two words look alike. One asks about a day, one about plans.', aha: 'Largest within a day, smallest among the plans. The two sit close together and get swapped.' },
        ],
      },
      {
        term: 'Tallest Billboard', idea: 'Build both towers at once and remember only how far apart they are. For each gap, keep the tallest pair you found: whatever closes the gap for one pair closes it for all. A new piece goes left, right, or nowhere.',
        formula: 'for each gap: the tallest pair so far', use: 'Two sides that must end up equal: fair teams, balanced loads, split bills. Track the difference, not the two totals, and most of the cases melt together.',
        breaks: 'The towers end up nearly equal, not equal. Only the entry for gap 0 is an answer. Read that one, not the entry with the smallest gap.',
        steps: [
          { kind: 'trace', from: 'Amahle, stage crew', goal: 'Tap the beginning you would carry on with.', say: 'Two speaker towers must end up equally high, as high as we can. Here are three beginnings. The same crates are left for each.',
            pic: { type: 'grid', cells: [['4 and 7', '9 and 12', '2 and 5']], wide: 100, max: 62 }, path: [1], tempting: 0, miss: { 0: 'Three apart, like the others, and not the highest.', 2: 'Three apart, like the others, and the lowest.' },
            nudge: 'How far apart are the two towers in each?', aha: 'All three are 3 apart, so the same crates level them. Only the highest is worth keeping.' },
          (r) => {
            const a = r.int(4, 8), g = r.int(2, 5), b = a + g, c = r.int(3, 9), less = Math.abs(g - c); if (new Set([g, g + c, less, c]).size < 4 || less === 0) return null;
            return { kind: 'pair', goal: 'A new crate. Match each move with the gap it leaves.', say: `The towers stand at ${a} and ${b}. The crate is ${c} high.`, pic: { type: 'bars', items: [{ n: a, t: String(a), fill: 'sky' }, { n: b, t: String(b), fill: 'sky' }, { n: c, t: String(c), fill: 'butter' }], under: ['left', 'right', 'crate'] },
              pairs: [['Leave it out', `${g} apart`, 'That is the gap as it stands now.'], ['On the taller tower', `${g + c} apart`, 'There the gap grows by the whole crate. Which move does that?'], ['On the shorter tower', `${less} apart`, 'There the crate works against the gap. Which move does that?']],
              extra: [[`${c} apart`, 'That is the height of the crate, not the gap.']], nudge: 'Work out both heights first, then take one from the other.', aha: `From a gap of ${g} you can reach ${g + c} or ${less}, or stay. Only the gap decides what fits later.` };
          },
          { kind: 'choose', from: 'Luciana, radio ads', goal: 'Which plan is exact and still quick?', say: 'Two ad breaks of exactly the same length, as long as possible, from 20 clips. Clips may be left out, and none runs twice.',
            right: 'For each gap in seconds, keep only the longest pair', wrong: [['Put each clip into the break that is shorter right now', 'You end up close. Close is not the same length.'], ['Try every clip in the first break, the second or neither', 'Three choices for each of 20 clips: 3.5 billion tries.'], ['Pair up clips of equal length and leave out the rest', 'Then 10 + 20 against 30 is never found.']],
            nudge: 'Breaks of 40 and 50, or 70 and 80. What do they share?', aha: 'Pairs with the same gap have the same future, so the longest one speaks for all.' },
          { kind: 'choose', from: 'Nikolai, precision lab', goal: 'Which way is exact, with the least work here?', say: 'Only 8 blocks, measured to a thousandth of a millimetre. The gap can be anything up to 2,000,000 units. Two equal towers, please.',
            right: 'Try every block left, right or out', wrong: [['A table with a place for every possible gap', 'Two million places, for blocks that can be laid in 6,561 ways.'], ['Round to whole centimetres first, then use the table', 'Equal on paper. The glass on top will disagree.'], ['Always put the largest block on the lower tower', 'Quick, and it ends close. Equal was the wish.']],
            nudge: 'How many ways are there to place 8 blocks, three choices each?', aha: 'Eight threes multiplied are 6,561. Few pieces with long numbers: try them all.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Schemes: five hard counting and choosing problems, each tamed by throwing most of the past away.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const uniq = (list) => [...new Set(list)];
  const neg = (x) => (x < 0 ? `−${-x}` : String(x));
  const comma = (x) => String(x).replace(/\B(?=(\d{3})+$)/g, ',');
  const stripes = (row) => row.filter((x, i) => i === 0 || x !== row[i - 1]).length;
  ODD.set({
    id: 'schemes',
    ideas: [
      {
        term: 'Profitable Schemes', idea: 'Count the choices by two things: helpers used and money made. Money above the goal makes no difference any more, so all of it shares one last box called "enough". That keeps the table small, however rich a plan gets.',
        formula: 'everything from the goal up counts as the goal', use: 'Free delivery from a certain sum, a pass mark, a quota reached: when only "enough or not" counts, stop counting at the limit.',
        breaks: 'The table grows with the largest gain instead of with the goal, or plans beyond the goal vanish. Look at what happens to a plan that shoots past it.',
        steps: [
          { kind: 'mark', from: 'Esperanza, choir', goal: 'Tap every tin that goes into the drawer "enough".', say: 'The new piano costs 500. Each tin is one way the spring fair could end. I need only two drawers: short, and enough.',
            pic: { type: 'grid', cells: [['350', '500', '900'], ['499', '510', '1,200']], wide: 92, max: 62 }, want: [1, 2, 4, 5], fills: ['sage'],
            miss: { 0: 'That is 150 short.', 1: '500 is exactly enough.', 2: 'Far more than needed is still enough.', 3: 'One short is short.', 4: 'Ten over. Enough is enough.', 5: 'More than twice the price, and still one piano.' },
            nudge: 'The piano does not get better if you pay more.', aha: '500 and 1,200 lead to the same piano. From the goal on, one drawer will do.' },
          (r) => {
            const T = r.int(4, 6), g = r.int(2, 3), last = `${T}+`, name = (x) => (x >= T ? last : String(x)), had = seq(T + 1), tray = uniq([...had.map((x) => name(x + g)), String(T + 1), String(T + g)]);
            return { kind: 'fill', goal: `The cake stall brings in ${g}. Where does each box move to?`, say: `The goal is ${T}. The last box, ${last}, stands for ${T} or more.`,
              pic: { type: 'grid', cells: [had.map((x) => ({ t: name(x), fill: 'sky' })), had.map(() => '')], side: ['had', 'has'], max: 50 }, slots: had.map((x) => T + 1 + x), want: Object.fromEntries(had.map((x) => [T + 1 + x, name(x + g)])), tray, reuse: true,
              no: `Add ${g}. If that is ${T} or more, it is the last box.`, nudge: `Add ${g}, and mind what the last box stands for.`, aha: `${g + 1} of the ${T + 1} boxes land in the last one. There is no box beyond it.` };
          },
          { kind: 'choose', from: 'Hyun-woo, festival', goal: 'Which table counts them with the least work?', say: '40 talks to choose from. We have 8 hours and need at least 60 sponsor points. How many programmes are possible? All talks together bring 4,000 points.',
            right: 'Hours used by points, where the last column means 60 or more', wrong: [['Hours used by points, with a column for each total up to 4,000', 'Nearly 4,000 columns that all mean the same: yes.'], ['Points only, in columns from 0 up to 60', 'Then a programme of 20 hours counts as well.'], ['A list of all programmes that fit into the day', 'That can be billions of lines, written down only to be counted.']],
            nudge: 'What is the difference between 61 points and 900 points here?', aha: '61 columns instead of 4,001. The hours still need their own side of the table.' },
          { kind: 'trace', from: 'Ingrid, review', goal: 'It calls every plan enough. Tap the guilty word.', say: 'h counts helpers, m counts money. The goal is 50, and a plan that makes 20 lands in column 50.',
            pic: { type: 'tokens', lines: ['const cap = (m) =>', '  ⟦cap:Math.max⟧(goal, m)', 'for (let h = ⟦top:H⟧; h >= need; h--)', '  for (let m = 0; m <= ⟦goal:goal⟧; m++)', '    ways[h][cap(⟦sum:m + gain⟧)] ⟦add:+=⟧', '      ways[⟦less:h - need⟧][m]'] }, path: ['cap'], tempting: 'sum',
            miss: { top: 'From the top down, so that no stall is booked twice. Right.', goal: 'The last column is the goal. Right.', sum: 'Old money plus new money. Right so far.', add: 'It counts ways, so adding is right.', less: 'The helpers of this stall are taken off. Right.' },
            nudge: 'Read line two aloud with 20 for m and 50 for goal.', aha: 'The larger of 20 and 50 is never below 50. To stop at a limit, take the smaller.' },
        ],
      },
      {
        term: 'Student Attendance Record II', idea: 'To count long rows that obey a rule, forget the row and remember only what the rule still asks about: how the row ends, and what has been used up. Rows that agree on that go into one box and are counted together.',
        formula: 'a few counters per place, not 3ⁿ rows', use: 'Retry limits, password rules, rate limits with a streak: a small machine with a handful of states is enough, however long the input.',
        breaks: 'The count is too high because a forbidden row slips in. Write out all rows of length three or four by hand and compare.',
        steps: [
          { kind: 'trace', from: 'Dimitra, radio', goal: 'Tap only the slots you must look at to decide.', say: 'S is a song, J a jingle. Never three jingles in a row, or the phone rings. May the next one be a jingle?',
            pic: { type: 'row', items: [...'JJSJSSJJ'].map((t) => ({ t, fill: t === 'J' ? 'lilac' : 'sky' })).concat([{ t: '?' }]), max: 44 }, touch: seq(8), path: [[6, 7]], tempting: 3, miss: { 5: 'That song ended the older row. What came after it?' }, no: 'A song came after that. It can no longer be part of a row of three.',
            nudge: 'How far back can a row of three reach?', aha: 'Two slots back is all the rule can see. The rest of the day can be forgotten.' },
          (r) => {
            const t = r.int(3, 6); let v = [1, 1, 0]; for (let i = 1; i < t; i++) v = [v[0] + v[1] + v[2], v[0], v[1]]; const [a, b, c] = v, s = a + b + c, tray = uniq([s, a, b, c, 2 * a, a + b]).sort((x, y) => x - y).map(String);
            return { kind: 'fill', goal: 'One slot more: S or J, never JJJ. How many rows of each kind?', say: 'The rows are sorted by how they end: on a song, on one jingle, or on two.',
              pic: { type: 'grid', cells: v.map((x) => [{ t: String(x), fill: 'sky' }, '']), head: [`${t} slots`, `${t + 1} slots`], side: ['…S', '…J', '…JJ'], wide: 92, max: 54 }, slots: [1, 3, 5], want: { 1: String(s), 3: String(a), 5: String(b) }, tray, reuse: true,
              miss: { 1: `A song may follow anything: ${a} + ${b} + ${c}.`, 3: `One jingle at the end: before it came a song. That is ${a}.`, 5: `Two at the end: before that there was one. That is ${b}.` }, no: 'Ask what the row looked like one slot earlier.',
              nudge: 'Which endings may be followed by a song? By a jingle?', aha: `${a} + ${b} + ${c} = ${s}, and the other two move down one line. No row was written out.` };
          },
          { kind: 'pad', from: 'Tendai, backups', goal: 'Nights so far, all within the rules. How many boxes to sort them?', say: 'Each night a backup is fine, slow or failed. A good month has at most one failure and never three slow in a row. How many good months are possible?', answer: 6,
            traps: [[5, 'Two failure counts and three streaks: every mix is possible, so times, not plus.'], [3, 'That covers the slow streak. What about the failure?'], [2, 'That covers the failure. What about the slow streak?'], [30, 'One for each night? What counts is how things stand now.'], [9, 'Two failures in a month are out already.'], [8, 'Three slow in a row are out already.']],
            nudge: 'Failures so far: 0 or 1. And the slow nights at the end?', aha: '2 × 3 = 6 boxes, for 30 nights or for 3,000.' },
          { kind: 'choose', from: 'Aroha, capacity', goal: 'What makes it much faster?', say: 'The same backup rule, now for a billion nights. Six numbers a night, and every night needs the one before. It takes too long.',
            right: 'Combine steps: one night, two, four, eight', wrong: [['Give each of the six numbers a thread of its own', 'They wait for each other every night. A billion meetings.'], ['Save the answer for every length in a table first', 'Somebody still has to fill a billion rows.'], ['Multiply by three each night, for the three outcomes', 'That counts the forbidden months as well.']],
            nudge: 'If you know what two nights do to the boxes, what do four do?', aha: 'A step that is the same every night can be doubled. About 30 doublings cover a billion.' },
        ],
      },
      {
        term: 'Maximum Sum of 3 Non-Overlapping Subarrays', idea: 'Three stretches that must not overlap look hard. Put your finger on the middle one: what is left of it needs only its own best stretch, and so does what is right of it. Prepare both once, then slide the middle.',
        formula: 'best = left[m − k] + sum[m] + right[m + k]', use: 'Picking three slots of equal length for shows, maintenance or adverts. With three parts, fixing the one in the middle splits the rest into two easy halves.',
        breaks: 'Two of the three overlap, or a slot at the edge is never tried. Check the first and the last place where the middle one may start.',
        steps: [
          { kind: 'mark', from: 'Leocadia, busker', goal: 'Add the best set before it and the best set after it.', say: 'Coins per hour at the fountain. I play three sets of two hours each. The middle one is fixed: hours 4 and 5.',
            pic: { type: 'row', items: [2, 6, 5, 8, 7, 3, 9, 1].map((n, i) => ({ t: String(n), n, ...(i === 3 || i === 4 ? { fill: 'butter' } : {}) })), under: seq(8).map((i) => String(i + 1)), bars: true }, want: [1, 2, 5, 6], fills: ['sky'],
            miss: { 0: '2 + 6 is less than 6 + 5.', 1: '6 + 5 is the best pair before it.', 2: '6 + 5 is the best pair before it.', 3: 'That hour is taken already.', 4: 'That hour is taken already.', 5: '3 + 9 is the best pair after it.', 6: '3 + 9 is the best pair after it.', 7: '9 + 1 is less than 3 + 9.' },
            nudge: 'Two hours in a row. Compare the pairs on each side.', aha: 'With the middle fixed, each side is a small question of its own: 11 before, 12 after.' },
          (r) => {
            const h = seq(10).map(() => r.int(1, 7)), w = seq(9).map((i) => h[i] + h[i + 1]), mids = [2, 3, 4, 5, 6], L = mids.map((m) => Math.max(...w.slice(0, m - 1))), M = mids.map((m) => w[m]), R = mids.map((m) => Math.max(...w.slice(m + 2))), sum = mids.map((_, i) => L[i] + M[i] + R[i]);
            const best = Math.max(...sum), at = sum.indexOf(best), big = Math.max(...M), lure = M.indexOf(big); if (lure === at || sum.filter((x) => x === best).length > 1 || M.filter((x) => x === big).length > 1) return null;
            return { kind: 'trace', goal: 'Which middle set makes the most together with its two neighbours?', say: 'Each column is one choice for the middle set. Above it the best set before, below it the best one after.',
              pic: { type: 'grid', cells: [L.map(String), M.map((x) => ({ t: String(x), fill: 'butter' })), R.map(String)], side: ['before', 'middle', 'after'], max: 52 }, touch: seq(5).map((i) => i + 5), path: [at + 5], tempting: lure + 5,
              miss: Object.fromEntries(seq(5).filter((i) => i !== at).map((i) => [i + 5, `${L[i]} + ${M[i]} + ${R[i]} = ${sum[i]}. Another column makes more.`])),
              nudge: 'Do not look at the middle row alone. Add up each column.', aha: `${L[at]} + ${M[at]} + ${R[at]} = ${best}. The largest middle set, ${big}, only gets to ${sum[lure]}.` };
          },
          { kind: 'choose', from: 'Quang, operations', goal: 'Which plan finds the best three, and in time?', say: 'We need three maintenance windows of 30 minutes in one week, where the fewest orders come in. A week has 10,080 minutes.',
            right: 'Try each minute as the middle, with the best on both sides', wrong: [['Take the quietest, then the next quietest that fits, and again', 'The quietest can sit across two good ones and spoil both.'], ['Try every set of three start minutes', 'More than 160 billion sets. The week will be over.'], ['Take the quietest one in each third of the week', 'All three may lie in the same quiet night.']],
            nudge: 'Which of the three splits the week into two simple halves?', aha: 'About 10,000 middles with two look-ups each. No window gets in the way of the others.' },
          { kind: 'trace', from: 'Zeynep, review', goal: 'Two sets tie. We want the earlier one. Tap what goes wrong.', say: 'This remembers where the best set so far begins. The sums are 7, 9, 4, 9, and it ends up with the last one.',
            pic: { type: 'tokens', lines: ['let best = ⟦zero:0⟧', 'for (let i = 1; i < ⟦len:n⟧; i++) {', '  if (sum[i] ⟦cmp:>=⟧ sum[⟦old:best⟧])', '    ⟦set:best = i⟧', '  left[i] = ⟦out:best⟧', '}'] }, path: ['cmp'], tempting: 'set',
            miss: { zero: 'Somebody has to go first. Right.', len: 'It looks at every set. Right.', old: 'It compares with the best so far. Right.', set: 'Moving on is right when the new one is better. Is it?', out: 'It writes down the best up to here. Right.' },
            nudge: 'What happens when the new sum is 9 and the best is 9?', aha: 'With >= a tie moves on to the later set. With > the earlier one stays.' },
        ],
      },
      {
        term: 'Constrained Subsequence Sum', idea: 'For every stone, keep the best total of a path that ends on it: its own value, plus the best of the last k totals if that is above zero. A short line of candidates hands you that best without looking at all k.',
        formula: 'total[i] = value[i] + max(0, best of last k totals)', use: 'Choosing from a stream with a limit on the gaps: readings to keep, stops to make, frames to send. Each choice looks back a fixed distance only.',
        breaks: 'It slows down as k grows, because every step searches the whole window again. Keep the candidates in a line instead of searching.',
        steps: [
          { kind: 'trace', from: 'Joaquin, river game', goal: 'Tap the stones you step on for the fullest purse.', say: 'Each stone gives coins or takes a toll. Jump one or two stones ahead. Start and stop on any stone.',
            pic: { type: 'row', items: [5, -4, -1, 6, -3, 2].map((n) => ({ t: neg(n), fill: n > 0 ? 'sage' : 'rose' })), max: 56 }, path: [0, 2, 3, 5], count: true, tempting: 3,
            whys: ['The 5 at the start is worth the small toll after it.', 'One stone ahead costs 4, two ahead costs only 1. Further you cannot jump.', 'The 6 is right in front of you.', 'Skip the toll. Two stones ahead there are 2 more coins.'],
            nudge: 'A small toll is fine if more waits behind it.', aha: '5 − 1 + 6 + 2 = 12. The small toll was the bridge to the rest.' },
          (r) => {
            const v = seq(6).map(() => r.int(-6, 8)), t = []; v.forEach((x, i) => t.push(x + Math.max(0, ...t.slice(Math.max(0, i - 2)))));
            const fresh = seq(5).some((i) => Math.max(...t.slice(Math.max(0, i - 1), i + 1)) < 0), back = seq(4).some((i) => t[i] > t[i + 1] && t[i] > 0); if (v.includes(0) || t.includes(0) || !fresh || !back || v.filter((x) => x < 0).length < 2) return null;
            const tray = uniq([...t.slice(1), ...v.slice(1).map((x, i) => x + t[i])]).sort((a, b) => a - b); if (tray.length > 9 || tray.length < 5 || uniq(t).length < 4) return null;
            return { kind: 'fill', goal: 'Below each stone: the best total of a path that ends there.', say: 'Jumps go one or two stones ahead. A path may also begin on the stone itself.',
              pic: { type: 'grid', cells: [v.map((x) => ({ t: neg(x), fill: x > 0 ? 'sage' : 'rose' })), t.map((x, i) => (i ? '' : neg(x)))], side: ['stone', 'total'], max: 48 }, slots: seq(5).map((i) => i + 7), want: Object.fromEntries(seq(5).map((i) => [i + 7, neg(t[i + 1])])), tray: tray.map(neg), reuse: true,
              miss: Object.fromEntries(seq(5).map((i) => [i + 7, i ? `${neg(v[i + 1])}, plus the better of ${neg(t[i - 1])} and ${neg(t[i])} if it is above zero.` : `${neg(v[1])}, plus ${neg(t[0])} if that is above zero.`])), no: 'Its own number, plus the better of the last two totals if above zero.',
              nudge: 'Look at the last two totals only. Is one of them worth having?', aha: `The best path makes ${neg(Math.max(...t))}. Every stone asked the two totals before it and nobody else.` };
          },
          { kind: 'mark', from: 'Kaveh, sensors', goal: 'Tap the totals that will never be the best from now on.', say: 'A million readings, each asks for the best of the last 1,000 totals. Here are five in a row. The oldest is on the left and leaves first.',
            pic: { type: 'row', items: ['8', '3', '6', '2', '4'], max: 60 }, want: [1, 3], fills: ['rose'], miss: { 0: 'It is the best right now.', 1: 'The 6 is larger and stays longer.', 2: 'Once the 8 has left, it is the best of these.', 3: 'The 4 is larger and stays longer.', 4: 'The youngest. It outlives them all.' },
            nudge: 'The 3 and the 6: which of them leaves first?', aha: 'Throw out whoever is smaller and older. The best is then always at the front of the line.' },
          { kind: 'choose', from: 'Signe, review', goal: 'It answers 0. What should come out?', say: 'The code starts with best = 0 and raises it for a higher total. At least one reading must be taken. Today all three lose.', pic: { type: 'row', items: ['−4', '−2', '−7'].map((t) => ({ t, fill: 'rose' })), max: 64 },
            right: '−2', wrong: [['−13', 'You must take one. Nobody makes you take all three.'], ['−4', 'That is the first, not the best.'], ['−6', 'That is −4 and −2 together. One of them alone loses less.']],
            nudge: 'Every choice loses. Which one loses least?', aha: 'Start with the first total, not with 0. Zero is a result nobody can reach here.' },
        ],
      },
      {
        term: 'Paint House III', idea: 'Walk along the row and remember three things: where you are, the colour you used last, and how many stripes you have begun. The same colour again keeps the stripe count, another one adds one. Keep the cheapest cost for each case.',
        formula: 'place × last colour × stripes so far', use: 'Machines that cost time to switch, text that may change style only so often, schedules with a fixed number of changes.',
        breaks: 'The number of stripes is off by one. Check the very first place: it opens a stripe although nothing changed before it.',
        steps: [
          { kind: 'mark', from: 'Nomvula, seamstress', goal: 'Tap every flag that begins a new stripe.', say: 'Blue, red and yellow flags on a string. The customer pays by the stripe, not by the flag.',
            pic: { type: 'row', items: [...'BBRRBYY'].map((t) => ({ t, fill: { B: 'sky', R: 'rose', Y: 'butter' }[t] })), max: 50 }, want: [0, 2, 4, 5], fills: ['sage'],
            miss: { 0: 'The first flag begins a stripe too.', 1: 'Blue, like its left neighbour.', 2: 'Blue ends, red begins.', 3: 'Red, like its left neighbour.', 4: 'Blue again, but red came between. A new stripe.', 5: 'Blue ends, yellow begins.', 6: 'Yellow, like its left neighbour.' },
            nudge: 'Compare each flag with the one on its left.', aha: 'Four stripes. One begins wherever the colour changes, and at the very first flag.' },
          (r) => {
            const fixed = r.sample(seq(5), 2), row = Array(5).fill(''); [row[fixed[0]], row[fixed[1]]] = ['R', 'B']; const open = seq(5).filter((i) => !row[i]), cost = seq(5).map(() => ({ R: r.int(1, 9), B: r.int(1, 9) })); if (open.some((i) => cost[i].R === cost[i].B)) return null;
            const all = seq(8).map((n) => { const x = [...row]; open.forEach((i, j) => { x[i] = n >> j & 1 ? 'R' : 'B'; }); return { x, n: stripes(x), c: open.reduce((s, i) => s + cost[i][x[i]], 0) }; }), free = all.slice().sort((a, b) => a.c - b.c)[0], g = r.int(2, 4), fit = all.filter((o) => o.n === g).sort((a, b) => a.c - b.c);
            if (free.n === g || fit.length < 2 || fit[0].c === fit[1].c) return null;
            return { kind: 'fill', goal: `Exactly ${g} stripes, as cheap as you can. Fill in R or B.`, say: 'R is red, B is blue. Two flags are sewn already. Below each gap: what red and blue would cost.',
              pic: { type: 'grid', cells: [row.map((t) => (t ? { t, fill: t === 'R' ? 'rose' : 'sky' } : '')), row.map((t, i) => (t ? null : String(cost[i].R))), row.map((t, i) => (t ? null : String(cost[i].B)))], side: ['flag', 'red', 'blue'], max: 50 }, slots: open, want: Object.fromEntries(open.map((i) => [i, fit[0].x[i]])), tray: ['R', 'B'], reuse: true,
              no: `Then it is not ${g} stripes, or there is a cheaper way.`, nudge: 'The cheapest colour for each flag gives the wrong number of stripes.', aha: `${fit[0].x.join(' ')} costs ${fit[0].c}. Cheapest flag by flag is ${free.c}, but that makes ${free.n} stripes.` };
          },
          { kind: 'choose', from: 'Marisol, on-call rota', goal: 'What must you know about the days before?', say: '100 days, six people, each with a price per day. Some days are taken. The contract says exactly 20 stretches, each covered by one person.',
            right: 'Who is on call now, and how many stretches there were', wrong: [['Only how many stretches there were, and the price so far', 'Does tomorrow begin a new one? That depends on who is on today.'], ['Only who is on call now', 'Then you find the cheapest rota, with any number of stretches.'], ['The whole rota so far, to be on the safe side', 'Six people, 100 days: that many rotas do not fit anywhere.']],
            nudge: 'Tomorrow it is Sam. Is that a new stretch?', aha: 'Two facts and the price so far. Nobody asks what happened on day 3.' },
          (r) => {
            const d = r.pick([30, 50, 100]), p = r.int(3, 6), s = r.pick([5, 10, 20]), a = d * s * p * p; if (s === p) return null;
            return { kind: 'pad', from: 'Viktor, capacity', goal: 'How many questions is that at most?', say: `${d} days, ${p} people, up to ${s} stretches: one box for each mix. And each box asks about every person who could have been on the day before.`, answer: a,
              traps: [[d * s * p, 'Those are the boxes. Each of them asks about every person.'], [d * p * p, 'The stretches are missing.'], [d * s, 'The people are missing, today\'s and yesterday\'s.']],
              nudge: 'First count the boxes, then the questions each box asks.', aha: `${d} × ${s} × ${p} × ${p} = ${comma(a)}. People count twice: today's and yesterday's.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Last Word: repeats, swaps, turns, menus and ribbons. Hard questions about rows, with a small thing to remember in each.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const uniq = (list) => [...new Set(list)];
  const clock = 'TICKTOCKTICK';
  // First piece of length n that turns up twice, with both places.
  const twice = (s, n) => { for (let i = 0; i + n <= s.length; i++) { const j = s.indexOf(s.slice(i, i + n), i + 1); if (j > 0) return [i, j]; } return null; };
  const share = (a, b) => { for (let n = Math.min(a.length, b.length) - 1; n > 0; n--) if (a.endsWith(b.slice(0, n))) return n; return 0; };
  const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  ODD.set({
    id: 'lastword',
    ideas: [
      {
        term: 'Longest Duplicate Substring', idea: 'If a piece of ten letters turns up twice, so does every shorter piece inside it. So lengths answer yes, yes, yes, then no for ever. Guess a length, check it with a set, and throw away half of the lengths each time.',
        formula: 'about log₂ n guesses, one walk for each', use: 'Repeated passages in documents, doubled stretches in recordings. Whenever "works for this size" means "works for every smaller size", halve instead of counting up.',
        breaks: 'It misses a longer repeat. Check that yes and no never mix: with one yes above a no, halving throws away the wrong half.',
        steps: [
          { kind: 'dial', from: 'Bartholomew, clocks', goal: 'Slide to the longest piece that comes twice.', say: 'My old clock repeats itself. The painted letters are a piece it says twice.',
            frames: seq(8).map((i) => { const n = i + 1, hit = twice(clock, n), on = (x) => (hit && x >= hit[0] && x < hit[0] + n ? 'sky' : hit && x >= hit[1] && x < hit[1] + n ? 'butter' : null); return { type: 'group', way: 'down', share: [2, 1], pics: [{ type: 'row', items: [...clock].map((t, x) => (on(x) ? { t, fill: on(x) } : { t })), max: 30 }, { type: 'text', t: hit ? `${n} long: ${clock.slice(hit[0], hit[0] + n)} comes twice` : `${n} long: nothing comes twice` }] }; }),
            want: 3, start: 0, low: 'Longer pieces still come twice. Go on.', high: 'Nothing of that length comes twice.', ends: ['short', 'long'],
            nudge: 'Go one longer until nothing is painted any more.', aha: 'Twice, twice, twice, twice, then never again. Once a length fails, all longer ones fail.' },
          (r) => {
            const best = r.int(5, 14), path = [], asks = ['The text has 16 letters. The longest piece that comes twice has between 1 and 15.'], looks = [{ fills: {} }]; let lo = 0, hi = 16; const fills = {};
            while (hi - lo > 1) { const m = (lo + hi) / 2, yes = m <= best; path.push(m - 1); fills[m - 1] = yes ? 'sage' : 'rose'; if (yes) lo = m; else hi = m; asks.push(yes ? `A piece of ${m} comes twice. What next?` : `No piece of ${m} comes twice. What next?`); looks.push({ fills: { ...fills }, dims: seq(15).filter((i) => (i + 1 <= lo || i + 1 >= hi) && !(i in fills)) }); }
            return { kind: 'trace', goal: 'Always test the length in the middle of what is still open.', say: asks[0], pic: { type: 'grid', cells: seq(3).map((y) => seq(5).map((x) => String(y * 5 + x + 1))), max: 54 }, path, asks: asks.slice(0, path.length), looks, tempting: 0,
              no: 'Count the open ones. Each side should keep the same number.', nudge: 'Some lengths are settled already. Split the rest into equal halves.', aha: `The answer is ${best}, after 4 tests. Counting up from 1 would have taken ${best + 1}.` };
          },
          { kind: 'choose', from: 'Xiomara, log tools', goal: 'Which plan gets there first?', say: 'A log of 100,000 events. I want the longest run of events that happened twice in exactly the same way.',
            right: 'Guess a length, look for repeats in a set, halve the range', wrong: [['Compare the run from every start with that from every other', 'Five billion pairs of starts, and each pair may agree for a while.'], ['Cut the log into blocks of 100 and compare the blocks', 'A repeat rarely begins where a block begins.'], ['Try lengths 1, 2, 3 and so on until nothing repeats', 'If the run has 40,000 events, that is 40,000 walks through the log.']],
            nudge: 'If 500 events repeat, what about 499?', aha: 'About 17 guesses. Yes for one length means yes for all shorter ones.' },
          { kind: 'mark', from: 'Torvald, review', goal: 'Tap the pieces that have the same number but are not BAD.', say: 'Instead of letters we compare one number for each piece: A is 1, B is 2, C is 3, D is 4, added up. We look for BAD.',
            pic: { type: 'grid', cells: [['DAB', 'ABC', 'CCA'], ['BAD', 'BBC', 'DDA']], wide: 92, max: 62 }, want: [0, 2, 4], fills: ['rose'],
            miss: { 0: '4 + 1 + 2 = 7, in another order.', 1: '1 + 2 + 3 = 6.', 2: '3 + 3 + 1 = 7.', 3: 'That is BAD itself, a true repeat.', 4: '2 + 2 + 3 = 7.', 5: '4 + 4 + 1 = 9.' },
            nudge: 'BAD is 2 + 1 + 4.', aha: 'A matching number means maybe. Compare the letters before you say yes.' },
        ],
      },
      {
        term: 'K-Similar Strings', idea: 'Look at the first place that is wrong and bring in the letter that belongs there. Every swap then repairs something. Where several copies would do, try each of them, level by level, until a row comes out right.',
        formula: 'each swap repairs one place, at best two', use: 'Fewest moves to put things in order when a move swaps two: pallets, seats, blocks on slow storage. Fix the places from the left, one after the other.',
        breaks: 'The search explodes. It is trying swaps that repair nothing, or the same row again and again. Keep a set of rows already seen.',
        steps: [
          { kind: 'trace', from: 'Eleni, bookshop', goal: 'Tap the book you swap it with.', say: 'The shelf must look like the photo. I swap two books at a time. The second one is wrong: a B belongs there.',
            pic: { type: 'grid', cells: [[...'ABBC'].map((t) => ({ t, fill: 'sky' })), ['A', { t: 'C', fill: 'butter' }, 'B', 'B']], side: ['photo', 'shelf'], max: 60 }, touch: [4, 6, 7], path: [7], tempting: 6, miss: { 4: 'An A. The place needs a B.', 6: 'That B stands where it belongs. You would open a new hole.' },
            nudge: 'Two Bs. Look at the photo above each of them.', aha: 'One swap, two places right. Never take a book from where it belongs.' },
          (r) => {
            const n = r.int(5, 6), goal = [...'ABCDEF'].slice(0, n), have = r.shuffle(goal), wrong = have.filter((x, i) => x !== goal[i]).length, now = [...have], path = [], whys = [], looks = [];
            const look = () => { const at = now.findIndex((x, i) => x !== goal[i]); looks.push({ labels: Object.fromEntries(now.map((x, i) => [n + i, x])), fills: Object.fromEntries(now.flatMap((x, i) => (x === goal[i] ? [[n + i, 'sage']] : i === at ? [[n + i, 'butter']] : []))) }); return at; };
            for (let at = look(); at >= 0; at = look()) { const j = now.indexOf(goal[at]); path.push(n + j); whys.push(`Place ${at + 1} needs ${goal[at]}.`); [now[at], now[j]] = [now[j], now[at]]; }
            if (path.length !== 3 || uniq(path).length < 3) return null;
            return { kind: 'trace', goal: 'Tap the letter that belongs in the first wrong place.', say: 'The top row is how it should be. After each tap the two letters swap. Then comes the next wrong place.', pic: { type: 'grid', cells: [goal.map((t) => ({ t, fill: 'sky' })), have], side: ['goal', 'now'], max: 54 }, touch: seq(n).map((i) => n + i), path, whys, looks,
              nudge: 'Compare the two rows from the left. Where is the first difference?', aha: `${wrong} wrong places, 3 swaps. A swap repairs one place, and sometimes two.` };
          },
          (r) => {
            const a = r.int(4, 7), b = r.int(3, 5), s = a + b - 2; if (a === b) return null;
            return { kind: 'pad', from: 'Suda, warehouse', goal: 'What is the smallest number of swaps?', say: `The robot swaps two pallets at a time. ${a} of them form a ring: each stands where the next one belongs. Another ${b} form a second ring.`, answer: s,
              traps: [[a + b, 'The last swap of a ring puts two pallets right at once.'], [a + b - 1, 'Nearly. Both rings end with a swap that repairs two.'], [Math.ceil((a + b) / 2), 'Only if every swap repaired two. In a ring, most repair one.']],
              nudge: 'Try a ring of three on paper. How many swaps?', aha: `${a - 1} + ${b - 1} = ${s}. A ring of n needs n − 1 swaps, because the last one repairs two.` };
          },
          { kind: 'choose', from: 'Rosalind, review', goal: 'Place i is the first wrong one. Which test allows only useful swaps?', say: 'Letters may occur more than once.', pic: { type: 'code', lines: ['for (let j = i + 1; j < n; j++)', '  if (/* which test? */)', '    next.push(swap(row, i, j))'] }, mono: true,
            right: 'row[j] === goal[i]\n&& row[j] !== goal[j]', wrong: [['row[j] === goal[i]', 'It repairs place i, but it may rob a place that was right.'], ['row[j] !== goal[j]', 'Place j is wrong, yes. Does its letter belong in place i?'], ['row[i] === goal[j]\n&& row[i] !== goal[i]', 'If place j already holds that letter, two equal ones swap. Nothing changes.']],
            nudge: 'Think of both places. What happens at i, and what at j?', aha: 'Right letter for place i, taken from where it was wrong. No swap breaks anything.' },
        ],
      },
      {
        term: 'Stone Game IV', idea: 'A pile is a winning one if some move leaves the other player on a losing one. If every move leaves a winning pile, you are lost. Start from the empty pile, where the one to move has lost, and work upwards.',
        formula: 'win(n) = some move m where win(n − m) is false', use: 'Turn games, but also protocols and negotiations: decide the small cases first, then ask of each larger one which small ones it can reach.',
        breaks: 'Winner and loser are swapped everywhere. Check pile 0 first: nothing left to take means that the one to move has lost.',
        steps: [
          { kind: 'trace', from: 'Casimir, night shift', goal: 'How many biscuits do you want to leave the other player?', say: 'Two of us, one tin. Each turn takes 1 or 4 biscuits. Whoever gets the last one wins.', pic: { type: 'row', items: ['1', '2', '3', '4'].map((t) => ({ art: 'jar', t })), max: 72 }, path: [1], tempting: 0,
            miss: { 0: 'One biscuit, one move, and it is over.', 2: 'They take 1 and leave you 2. Now you have the problem.', 3: 'They take all four.' }, nudge: 'Play it through: what can they do, and what is left for you?', aha: 'Leave 2: they must take 1, and the last one is yours. Some piles lose for whoever moves.' },
          (r) => {
            const [moves, list] = r.pick([[[1, 4], '1 or 4'], [[1, 3, 4], '1, 3 or 4'], [[2, 3], '2 or 3'], [[2, 5], '2 or 5'], [[3, 4], '3 or 4']]), win = [false]; for (let n = 1; n < 8; n++) win[n] = moves.some((m) => m <= n && !win[n - m]);
            const id = (n) => (n < 4 ? 4 + n : 8 + n), lost = seq(8).filter((n) => n && !win[n]), piles = seq(7).map((i) => i + 1);
            const why = (n) => { const m = moves.find((x) => x <= n && !win[n - x]); return m ? `Take ${m} and leave ${n - m}. That is an L for the other one.` : moves[0] > n ? 'Nothing can be taken here.' : 'Whatever you take, the other one gets a W.'; };
            return { kind: 'fill', goal: 'Is the one to move winning or losing? W or L for each pile.', say: `Each turn takes ${list}. Whoever cannot move has lost, so pile 0 is an L.`,
              pic: { type: 'grid', cells: [seq(4), null, seq(4).map((i) => i + 4), null].map((row, y) => (row ? row.map((n) => ({ t: String(n), fill: 'sky' })) : seq(4).map((i) => (y === 1 && i === 0 ? 'L' : '')))), max: 50 }, slots: piles.map(id), want: Object.fromEntries(piles.map((n) => [id(n), win[n] ? 'W' : 'L'])), tray: ['W', 'L'], reuse: true,
              miss: Object.fromEntries(piles.map((n) => [id(n), why(n)])), no: 'Try each move and see what it leaves.', nudge: 'Can you leave the other one on an L?', aha: `Losing piles up to 7: ${lost.join(', ')}. One way into an L is enough to win.` };
          },
          { kind: 'choose', from: 'Farida, board games', goal: 'What should the bot know about each field?', say: 'Two players push one piece over 100,000 fields, by turns. A jump is 1, 4, 9, 16 or any larger square. Reaching the goal wins.',
            right: 'Whether the one to move from there can force a win', wrong: [['The longest jump that still fits from there', 'With 8 to go that is 4. Then the other one jumps 4 and has won.'], ['How many turns are left from there to the goal', 'There is no fixed number. It depends on how both of them jump.'], ['How often it won from there in a million random games', 'Random players make mistakes. A good one does not.']],
            nudge: 'You want to leave the other player on a bad field.', aha: 'One yes or no for each field, worked out from the goal backwards. The rest is looking up.' },
          (r) => {
            const n = r.int(20, 120), a = Math.floor(Math.sqrt(n)); if (a * a === n) return null;
            return { kind: 'pad', from: 'Ekaterina, review', goal: `${n} fields to go. How many jumps does it ask about at most?`, say: 'To settle this one field, the code asks about every jump that fits: 1, 4, 9, 16 and so on, square numbers only.', answer: a,
              traps: [[n, 'Only square numbers are allowed.'], [a + 1, `${(a + 1) ** 2} is more than ${n}.`], [a * a, 'That is the longest jump. How many are there up to it?']],
              nudge: `Count the squares until you are past ${n}.`, aha: `${a} jumps, because ${a} × ${a} = ${a * a} still fits. For field 100,000 it is 316, not 100,000.` };
          },
        ],
      },
      {
        term: 'Number of Music Playlists', idea: 'Count plans day by day, and remember only how many different dishes have been served. Something new: as many choices as were never served. Something again: all that were served, minus those still on their break.',
        formula: 'new: n − used, again: used − break', use: 'Rotas, shuffles, adverts with a pause between repeats: you rarely need to know which ones were used, only how many.',
        breaks: 'The total is far too large. It counts plans that leave something out: read only the entry where all n have been used.',
        steps: [
          { kind: 'mark', from: 'Gwendolyn, canteen', goal: 'Tap everything that may be on the menu on Friday.', say: 'A dish may come back once two other days have passed. What can I cook on Friday?',
            pic: { type: 'group', way: 'down', share: [1, 2], pics: [{ type: 'row', items: ['soup', 'rice', 'pie', 'fish', '?'], under: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], max: 60 }, { type: 'grid', cells: [['soup', 'rice', 'pie'], ['fish', 'salad', 'curry']], wide: 92, max: 50, touch: true }] }, want: [0, 1, 4, 5], fills: ['sage'],
            miss: { 0: 'Monday is far enough back.', 1: 'Tuesday, then two other days. It may return.', 2: 'That was Wednesday. Only one day has passed since.', 3: 'That was yesterday.', 4: 'Not served yet, so it is always fine.', 5: 'Nobody has had it this week.' },
            nudge: 'Which dishes are still on their break?', aha: 'Six dishes, two on a break, four to choose from. It is always two, whichever they are.' },
          (r) => {
            const n = r.int(6, 9), u = r.int(4, n - 1), k = r.int(2, 3), a = n - u, b = u - k; if (a === b) return null; const tray = uniq([a, b, u, n - k, k]).sort((x, y) => x - y).map(String); if (tray.length < 4) return null;
            return { kind: 'fill', goal: 'How many choices are there today for each?', say: `${n} dishes in all, ${u} of them served so far. Before a dish comes back, ${k} other dishes must be served.`, pic: { type: 'table', cols: ['Today', 'Choices'], rows: [['something new', ''], ['something again', '']] }, slots: [1, 3], want: { 1: String(a), 3: String(b) }, tray, reuse: true,
              miss: { 1: `${n} dishes, ${u} of them served. The rest are new.`, 3: `${u} served, and the last ${k} of them are on a break.` }, no: 'Count all, then take off those that are not allowed.', nudge: 'Which are new to the menu, and which are on a break?', aha: `${a} new, ${b} again. Which dishes they are makes no difference to the count.` };
          },
          { kind: 'choose', from: 'Nkechi, helpdesk', goal: 'What do you carry from day to day?', say: '30 days, 8 people, one each day. Everybody works at least once, and after a day at the desk three others go first. How many rotas are there?',
            right: 'How many different people have worked so far', wrong: [['The names of those who worked on the last three days', 'It is always three people. Their names do not change the count.'], ['How often each of the eight has worked', 'Once or five times: both are "at least once".'], ['Nothing but the number of the day', 'Then you cannot tell a first time from a second.']],
            nudge: 'What decides how many people are allowed tomorrow?', aha: '30 days by 8 people: 240 small boxes. The names never enter the sum.' },
          { kind: 'trace', from: 'Piotr, review', goal: 'Three dishes, a break of two. It counts −3 menus. Tap the cause.', say: 'It is day two. n dishes, u of them used, k others before a repeat. old holds the counts of day one.',
            pic: { type: 'tokens', lines: ['const a = old[⟦less:u - 1⟧]', 'const b = old[⟦same:u⟧]', 'now[u] = a * ⟦new:(n - u + 1)⟧', '  ⟦plus:+⟧ b * ⟦again:(u - k)⟧'] }, path: ['again'], tempting: 'new',
            miss: { less: 'A new dish: yesterday there was one fewer. Right.', same: 'A repeat leaves the number as it was. Right.', new: 'With one dish used that is 3 − 1 + 1 = 3. Not negative.', plus: 'Two kinds of day, added up. Right.' },
            nudge: 'Put in n = 3, k = 2 and u = 1.', aha: 'With u = 1 and k = 2 the bracket is negative. While no dish may return, use 0.' },
        ],
      },
      {
        term: 'Find the Shortest Superstring', idea: 'Glue the words into one ribbon and let ends and beginnings share letters. How much two neighbours share depends only on the two. So remember which words are used and which came last, and keep the shortest ribbon for each case.',
        formula: '2ⁿ × n cases instead of n! orders', use: 'Joining recordings, maps or log files that overlap, and route planning: visiting every stop once is the same puzzle with distances.',
        breaks: 'The ribbon is longer than needed, or a word is printed twice. Check for words that lie entirely inside another: drop those first.',
        steps: [
          { kind: 'mark', from: 'Abioye, sign maker', goal: 'Tap the letters of SUNSET that SETUP can use again.', say: 'I print SUNSET and then SETUP on one ribbon. Every letter costs money.',
            pic: { type: 'group', way: 'down', pics: [{ type: 'row', items: [...'SUNSET'], max: 50, touch: true }, { type: 'row', items: [...'SETUP'].map((t) => ({ t, fill: 'sky' })), max: 50 }] }, want: [3, 4, 5], fills: ['butter'],
            miss: { 0: 'An S, but UN comes after it, not ET.', 1: 'SETUP does not begin there.', 2: 'SETUP does not begin there.', 3: 'S, E, T: that is how SETUP begins.', 4: 'S, E, T: that is how SETUP begins.', 5: 'S, E, T: that is how SETUP begins.' },
            nudge: 'How does the first word end, and how does the second begin?', aha: 'SUNSETUP has 8 letters instead of 11. The end of one was the beginning of the other.' },
          (r) => {
            const words = r.shuffle(r.pick([['CARGO', 'GOAT', 'ATLAS'], ['PLANET', 'NETWORK', 'WORKSHOP'], ['FOREST', 'RESTART', 'ARTIST'], ['LEMON', 'MONTH', 'THUMB'], ['BUTTER', 'TERRACE', 'RACETRACK'], ['MUSTARD', 'ARDENT', 'ENTER']]));
            const saved = (o) => share(words[o[0]], words[o[1]]) + share(words[o[1]], words[o[2]]), sorted = orders.slice().sort((a, b) => saved(b) - saved(a)), [x, y, z] = sorted[0]; if (saved(sorted[0]) === saved(sorted[1]) || share(words[x], words[y]) <= share(words[x], words[z])) return null;
            const all = words.join('').length, ribbon = words[x] + words[y].slice(share(words[x], words[y])) + words[z].slice(share(words[y], words[z]));
            return { kind: 'trace', goal: 'Tap the words in the order that makes the shortest ribbon.', say: 'Where one word ends as the next begins, those letters are printed once.', pic: { type: 'grid', cells: words.map((w) => [w]), wide: 170, max: 54 }, path: [x, y, z], count: true, tempting: z,
              whys: ['The beginning of this one can be shared, so something should come before it.', `${words[x]} can share more with the other word.`, 'One word is left.'], nudge: 'Look for an ending that is also a beginning.', aha: `${ribbon}: ${ribbon.length} letters instead of ${all}.` };
          },
          { kind: 'choose', from: 'Bronwen, video', goal: 'What do you note about a film that is half glued?', say: '12 clips. The end of one is often the beginning of another, and then we show it once. In which order is the film shortest?',
            right: 'Which clips are in it, and which one is last', wrong: [['The order of all the clips in it', 'Nearly half a billion orders in the end. The inner ones never matter again.'], ['Which one is last, and how long the film is', 'Then a clip can be missing, and nobody notices.'], ['How many clips are in it, and which is last', 'Seven of them, fine. Which five are still to come?']],
            nudge: 'What can the next clip share with? And which are left?', aha: 'Which ones, and which last: about 49,000 cases instead of 479 million orders.' },
          { kind: 'trace', from: 'Ulugbek, lock tests', goal: 'Tap the codes in the order that needs the fewest keys.', say: 'The lock notices a code anywhere in the keys pressed. My script always joins the largest overlap first. Can you beat it?', pic: { type: 'grid', cells: [['12123'], ['31212'], ['2121']], wide: 150, max: 58 }, path: [1, 2, 0], count: true, tempting: 0,
            whys: ['Its beginning can be shared, so something should come before it.', 'Those two share four digits. Then 2121 shares nothing: ten keys in all.', 'One code is left.'], nudge: 'Add up both overlaps, not only the largest.', aha: '31212123 has 8 keys, sharing 3 and 3. The largest overlap first, 4, ends at 10.' },
        ],
      },
    ],
  });
})();
})();
