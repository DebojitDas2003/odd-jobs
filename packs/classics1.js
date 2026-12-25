// Two Hands
(() => {
// The Pincers: one hand at each end of a sorted row, closing in. Each move rules something out for good.
(() => {
  const seq = (n) => [...Array(n).keys()], up = (a, b) => a - b;
  const big = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  const neg = (n) => (n < 0 ? `−${-n}` : String(n)), sum3 = (a, b, c) => [neg(a), ...[b, c].map((x) => (x < 0 ? `− ${-x}` : `+ ${x}`))].join(' ');
  const same = (ids, why) => Object.fromEntries(ids.map((i) => [i, why]));
  const clean = (answer, traps) => traps.filter(([n], i) => n !== answer && n >= 0 && traps.findIndex(([m]) => m === n) === i);
  const pairs = (a, total, from = 0) => { const out = []; for (let i = from; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] + a[j] === total) out.push([i, j]); return out; };
  // Two hands closing in on a total: every state, and the place the moving hand goes to.
  const close = (a, total, from = 0) => { let l = from, r = a.length - 1; const states = [[l, r]], path = []; while (l < r && a[l] + a[r] !== total) { if (a[l] + a[r] > total) path.push(--r); else path.push(++l); states.push([l, r]); } return { states, path, found: l < r }; };
  const mirror = (s) => s.every((x, i) => x === s[s.length - 1 - i]), without = (s, i) => s.filter((_, j) => j !== i), clash = (s) => seq(Math.floor(s.length / 2)).find((i) => s[i] !== s[s.length - 1 - i]);
  ODD.set({
    id: 'pincers',
    ideas: [
      {
        term: 'Two Sum II', idea: 'In a sorted list, find two numbers that make a total. One hand at each end. Too much: the right hand comes in. Too little: the left one. Each move rules out one number for good.',
        formula: 'about n steps instead of n² ÷ 2', use: 'Two things that fill a slot, a budget or a length exactly, when the list is sorted and memory is short.',
        breaks: 'One thing gets paired with itself. The hands must stop when they meet: go on only while left is smaller than right.',
        steps: [
          (r) => {
            const a = r.sample(seq(17).map((i) => i + 2), 7).sort(up), total = r.int(14, 24), out = seq(7).filter((i) => i && a[0] + a[i] > total); if (out.length < 2 || out.length > 3 || a.some((x) => x + a[0] === total) || !pairs(a, total).length) return null;
            return { kind: 'mark', goal: 'Which planks are too long even with the shortest one?', say: `Two planks must make exactly ${total} together. They stand in order, and the shortest is ${a[0]}.`, pic: { type: 'row', items: a.map((n, i) => ({ n, t: String(n), fill: i ? 'sky' : 'butter' })), bars: true }, touch: seq(7).slice(1), want: out, fills: ['rose'], miss: Object.fromEntries(a.map((x, i) => [i, `${a[0]} + ${x} = ${a[0] + x}. ${out.includes(i) ? 'Too long, and any other partner makes it longer still' : 'That is not too long'}.`])), nudge: 'Add the shortest to the longest first, then go inwards.', aha: 'One sum with the shortest, and a long plank is out for good. Any other partner only makes it longer.' };
          },
          (r) => {
            const a = r.sample(seq(18).map((i) => i + 1), 7).sort(up), total = r.int(12, 24), w = close(a, total); if (!w.found || w.path.length < 3 || w.path.length > 5 || pairs(a, total).length !== 1) return null;
            const [l, h] = w.states[w.path.length], sum = ([x, y]) => a[x] + a[y]; if (l < 1 || h > 5) return null; const asks = w.states.map((s) => `${a[s[0]]} + ${a[s[1]]} = ${sum(s)}. We need ${total}.`);
            return { kind: 'trace', goal: `Two that make ${total}. Tap where a hand moves to.`, say: asks[0], asks, pic: { type: 'row', items: a.map((n) => ({ n, t: String(n) })), bars: true }, path: w.path, tempting: w.path[0] === 1 ? 5 : 1, looks: w.states.map(([x, y], i) => ({ fills: { [x]: i === w.path.length ? 'sage' : 'butter', [y]: i === w.path.length ? 'sage' : 'butter' }, dims: seq(7).filter((j) => j < x || j > y) })), whys: w.states.slice(0, -1).map((s) => (sum(s) > total ? `${sum(s)} is too much. The left hand can only make it more, so the right one moves by one.` : `${sum(s)} is too little. The right hand can only make it less, so the left one moves by one.`)), nudge: 'Which hand can make the sum smaller, and which one larger?', aha: `${a[l]} + ${a[h]} = ${total}, found with ${w.states.length} sums. There are 21 pairs in that row.` };
          },
          (r) => { const n = r.int(4, 40) * 50; return { kind: 'pad', from: 'Juma, radio', goal: 'At most how many sums before you know?', say: `${big(n)} jingles, sorted by length. I need two that fill exactly 90 seconds. One hand starts at each end.`, answer: n - 1, traps: [[n * (n - 1) / 2, 'That is every jingle with every other. Each sum rules out a whole jingle.'], [n, 'The last jingle left has no partner to be added to.'], [n / 2, 'Only one hand moves at a time, so a sum rules out one jingle, not two.']], nudge: 'After each sum one jingle is out. When is only one left?', aha: `Each sum strikes one jingle off, so ${big(n - 1)} at most. All pairs would be ${big(n * (n - 1) / 2)}.` }; },
          { kind: 'choose', from: 'Sanna, review', goal: 'For which list does it miss the pair that makes 10?', say: 'One hand at each end. Too much: the right one comes in. Too little: the left one.', right: '[1, 9, 4, 2]', wrong: [['[8, 3, 2, 5]', 'Not in order either, but lucky: 8 + 5 is too much, and 8 + 2 fits.'], ['[5, 5]', 'Two places, two fives. The first sum fits.'], ['[2, 3, 7, 8]', 'In order, and the first sum fits.']],
            nudge: 'Play each list through with two fingers.', aha: '1 + 2 is too little, so it gave up the 1. In a muddled list that proves nothing.' },
        ],
      },
      {
        term: '3Sum', idea: 'Find three numbers that make a total. Sort them, hold one fast, and let two hands close in on the other two from both ends. Then the next number gets its turn.',
        formula: 'n turns × n steps = n²', use: 'Any search for three that fit together: fix one, and it becomes a search for two, which you can do quickly.',
        breaks: 'The same trio comes out several times. After sorting, equal numbers stand side by side, and only one of them should have a turn as the first.',
        steps: [
          (r) => {
            const a = r.sample([-9, -8, -7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7, 8, 9], 6), hits = []; for (let i = 0; i < 6; i++) for (const [x, y] of pairs(a, -a[i], i + 1)) hits.push([i, x, y]); if (hits.length !== 1) return null; const w = hits[0];
            return { kind: 'mark', goal: 'Choose three that leave the rope where it is.', say: 'Minus pulls to the left, plus to the right. The number says how hard.', pic: { type: 'row', items: a.map((x) => ({ t: x < 0 ? neg(x) : `+${x}`, fill: x < 0 ? 'sky' : 'peach' })), max: 54 }, want: w, fills: ['butter'], miss: { ...same(seq(6), 'No two others here undo this one.'), ...same(w, 'This one is needed. Who undoes it?') }, nudge: 'Take one of them. What must the other two make?', aha: `${sum3(a[w[0]], a[w[1]], a[w[2]])} = 0. Hold one fast, and you look for two that undo it.` };
          },
          (r) => {
            const a = r.sample([-9, -8, -7, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 7, 8, 9], 7).sort(up), w = close(a, -a[0], 1); if (a[0] > -4 || !w.found || w.path.length < 2 || w.path.length > 4 || pairs(a, -a[0], 1).length !== 1) return null;
            const total = ([x, y]) => a[0] + a[x] + a[y], asks = w.states.map((s) => `${sum3(a[0], a[s[0]], a[s[1]])} = ${neg(total(s))}. It should be 0.`), end = w.states[w.path.length];
            return { kind: 'trace', goal: 'The first one stays. Tap where a hand moves to.', say: asks[0], asks, pic: { type: 'row', items: a.map((x) => ({ t: neg(x) })), max: 48 }, touch: seq(7).slice(1), path: w.path, tempting: w.path[0] === 2 ? 5 : 2, looks: w.states.map(([x, y], i) => ({ fills: { 0: 'lilac', [x]: i === w.path.length ? 'sage' : 'butter', [y]: i === w.path.length ? 'sage' : 'butter' }, dims: seq(7).filter((j) => j && (j < x || j > y)) })), whys: w.states.slice(0, -1).map((s) => (total(s) > 0 ? 'Above 0. Only the right hand can make it less, one place at a time.' : 'Below 0. Only the left hand can make it more, one place at a time.')), nudge: 'Above 0 or below 0? Which hand can mend that?', aha: `${sum3(a[0], a[end[0]], a[end[1]])} = 0. Hold one fast, let two hands find the rest.` };
          },
          { kind: 'choose', from: 'Ngozi, diet app', goal: 'How do you find them before lunch?', say: 'Three dishes that make exactly 1,800 calories. We have 3,000 dishes, sorted by calories.', right: 'Fix one dish, close in on the other two from both ends', wrong: [['Three loops, one inside the other', '4.5 billion trios. Lunch is cold by then, and so is dinner.'], ['Take the pair closest to 1,200 first, then add a third dish', 'The right three may not contain that pair at all.'], ['Fix two dishes and walk through all the rest', 'That is three loops in a nicer coat.']],
            nudge: 'You know a quick way to find two.', aha: 'At most 3,000 walks of 3,000 steps: 9 million instead of 4.5 billion.' },
          { kind: 'trace', from: 'Pilar, review', goal: 'It never finds −2, −2, 4. Tap the guilty part.', say: 'The list holds −2 twice. Each number gets its turn as the first of the three.', pic: { type: 'tokens', lines: ['⟦sort:a.sort((x, y) => x - y)⟧', 'for (let i = 0; ⟦lim:i < n - 2⟧; i++) {', '  if (a[i] === ⟦nx:a[i + 1]⟧) continue', '  let l = ⟦l:i + 1⟧, r = ⟦r:n - 1⟧', '  closeIn(a, i, l, r)', '}'] }, path: ['nx'], tempting: 'l',
            miss: { sort: 'Sorted by size, as the two hands need it.', lim: 'Two places are left for the two hands. Right.', l: 'The left hand starts behind the fixed one. Right.', r: 'The right hand starts at the end. Right.' }, nudge: 'The first −2 has its turn. Or does it?', aha: 'It skipped the first −2 and lost the pair. Look at the number before, not at the next one.' },
        ],
      },
      {
        term: '4Sum', idea: 'Four numbers that make a total. Fix two with two loops, and let two hands close in on the last two in the sorted list. Each number you hold fast makes the search smaller, until only a pair is left.',
        formula: 'n² pairs × n steps = n³', use: 'Bundles, menus or loads that must hit an exact total, as long as the list is short. A few hundred things are fine, many thousands are not.',
        breaks: 'In languages with 32-bit numbers the sum of four large ones can spill over and turn negative. Use a wider type for the sum.',
        steps: [
          (r) => { const total = r.int(40, 60), a = r.int(5, 16), b = r.int(5, 16), x = total - a - b; if (a === b || x < 10 || x === a + b) return null; return { kind: 'pad', from: 'Removals', goal: 'What must the other two boxes weigh together?', say: `The lift starts at exactly ${total} kg and holds four boxes. Two are in.`, pic: { type: 'row', items: [String(a), String(b), '?', '?'].map((t) => ({ art: 'box', t })), max: 76 }, answer: x, unit: 'kg', traps: clean(x, [[total - a, `The box of ${b} is in as well.`], [total - b, `The box of ${a} is in as well.`], [a + b, 'That is what stands in the lift now.'], [total, 'Two boxes are in already.']]), nudge: 'What is in already, and what is missing?', aha: `Two are settled. The search for four became a search for two that make ${x}.` }; },
          (r) => {
            const a = r.sample(seq(20).map((i) => i + 2), 7).sort(up), x = r.int(14, 32), hit = pairs(a, x); if (hit.length !== 1 || hit[0][0] === 0 && hit[0][1] === 6) return null; const p = r.int(5, 14), q = p + r.int(1, 6), [i, j] = hit[0];
            return { kind: 'mark', goal: 'Which two boxes complete the load?', say: `Four boxes, exactly ${p + q + x} kg. The ${p} and the ${q} are in the lift already.`, pic: { type: 'row', items: a.map((n) => ({ n, t: String(n) })), bars: true }, want: [i, j], fills: ['butter'], miss: Object.fromEntries(a.map((v, k) => [k, k === i || k === j ? 'This is one of the two. What must its partner weigh?' : v >= x ? `Only ${x} kg are missing.` : x - v === v ? `Its partner would have to weigh ${v} too. There is only one.` : `Its partner would have to weigh ${x - v}. There is none.`])), nudge: 'Work out what is missing, then close in from both ends.', aha: `${p} + ${q} + ${a[i]} + ${a[j]} = ${p + q + x}. Two held fast, two found from both ends.` };
          },
          (r) => { const k = r.int(5, 12); return { kind: 'pad', from: 'Priya, gift shop', goal: 'How many loops go round the two hands?', say: `A hamper holds ${k} things and must cost exactly 100. Each loop holds one thing fast, and two hands find the rest.`, answer: k - 2, traps: clean(k - 2, [[k, 'Then nothing is left for the hands to find.'], [k - 1, 'The hands find two things, not one.'], [2, 'That was enough for four things.']]), nudge: 'What do the two hands find on their own?', aha: `${k - 2} loops and two hands. Each loop multiplies the work, so big hampers get slow quickly.` }; },
          { kind: 'choose', from: 'Ines, lab software', goal: 'Which way is quickest?', say: 'Four lists of 500 numbers. Take one from each so that they make 0. In how many ways can it be done? Memory is no problem.', right: 'Put the sums of two lists in a map, look up the rest', wrong: [['Fix two numbers, then let two hands close in on the other two', '250,000 pairs, each with a walk of up to 1,000 steps. A quarter of a billion.'], ['Four loops, one inside the other', 'Over 62 billion rounds. Bring a sandwich.'], ['Put all four lists into one and sort it', 'Then nobody knows which list a number came from.']],
            nudge: 'Memory is free here. What could you write down once?', aha: 'Two pairs instead of four numbers: 250,000 sums in the map, then 250,000 look-ups.' },
        ],
      },
      {
        term: 'Container With Most Water', idea: 'Two walls and the gap between them: the shorter wall sets the height. Start with the widest pair and move the hand at the shorter wall inwards, because that wall can never do better than now.',
        formula: 'size = shorter wall × gap', use: 'Choosing two ends where the weaker one sets the limit and distance counts: two towers, two posts, the largest box in a chart.',
        breaks: 'The answer is too large. Check that the height is the smaller of the two walls, and that the gap is r − l, not r − l + 1.',
        steps: [
          (r) => { const h = seq(6).map(() => r.int(2, 9)), low = h[0] < h[5] ? 0 : 5, top = 5 - low; if (Math.abs(h[0] - h[5]) < 2 || h[low] < 3 || h.slice(1, 5).every((x) => x > h[low])) return null; return { kind: 'trace', goal: 'Which mast decides how tall the banner can be?', say: 'It hangs straight between the first mast and the last one.', pic: { type: 'row', items: h.map((n, i) => ({ n, t: String(n), fill: i === 0 || i === 5 ? 'butter' : 'paper' })), bars: true }, path: [low], tempting: top, miss: { ...same([1, 2, 3, 4], 'The banner hangs between the first and the last mast.'), [top]: 'That one has height to spare. What about the other end?' }, nudge: 'Pull the banner up. Where does it stop first?', aha: `The ${h[low]} decides. The ${h[top]} has height to spare, and nobody can use it.` }; },
          (r) => {
            const s = r.int(2, 4), h = seq(5).map(() => r.int(1, 9)); if (h[4] <= s || h.filter((x) => x < s).length !== 1 || h.slice(0, 4).filter((x) => x > s).length < 2) return null;
            const want = h.map((x, i) => Math.min(s, x) * (i + 1)), tray = [...new Set([...want, h[4] * 5, ...h.map((x, i) => x * (i + 1))])].slice(0, 8).sort(up);
            return { kind: 'fill', goal: 'How big is the banner from the first mast to each other one?', say: `The first mast is ${s} tall. A banner is the shorter mast times the gap.`, pic: { type: 'grid', cells: [h.map((x) => ({ t: String(x), fill: 'sky' })), h.map((_, i) => ({ t: String(i + 1), fill: 'paper' })), h.map(() => '')], side: ['mast', 'gap', 'banner'], max: 54 }, slots: h.map((_, i) => 10 + i), want: Object.fromEntries(want.map((x, i) => [10 + i, x])), tray, reuse: true, miss: Object.fromEntries(h.map((x, i) => [10 + i, `The shorter of ${s} and ${x} is ${Math.min(s, x)}. Times the gap of ${i + 1}.`])), no: 'Take the shorter of the two masts, then multiply by the gap.', nudge: 'Never use more height than the shorter mast has.', aha: `The widest wins with ${s * 5}. The first mast cannot do better with anyone, so it is finished.` };
          },
          { kind: 'choose', from: 'Lars, chart tool', goal: 'How do you find the largest box in one pass?', say: 'A box stands between two bars and may not rise above either of them. The chart has 80,000 bars.', right: 'Start with the outer two, always give up the shorter', wrong: [['Start with the outer two, always give up the taller', 'The short one still holds the box down, and the gap only shrinks.'], ['Take the two tallest bars', 'They may stand side by side. Tall and thin.'], ['Try every pair of bars and keep the best box found', 'Right, after 3.2 billion boxes. That is not one pass.']],
            nudge: 'Which of the two bars stops the box from growing?', aha: 'The shorter bar has seen its best box. Give it up, and nothing better is lost.' },
          { kind: 'choose', from: 'Ottilie, review', goal: 'Both hands stand at a 6. Which one may move?', say: 'The banner is 6 tall and 6 wide now, and both masts are the same height.', pic: { type: 'row', items: [6, 12, 3, 5, 2, 11, 6].map((n, i) => ({ n, t: String(n), fill: i % 6 ? 'paper' : 'butter' })), bars: true }, right: 'Either one, nothing is lost', wrong: [['Only the left one', 'The right one is as short as the left. Why should it have to stay?'], ['Only the right one', 'The left one is as short as the right. Why should it have to stay?'], ['Neither, this is the best banner', '12 and 11 in the middle give 44. That beats 36.']],
            nudge: 'Could a narrower banner with one of the 6s be larger?', aha: 'A better banner must be taller than 6, so neither of the 6s can be part of it.' },
        ],
      },
      {
        term: 'Valid Palindrome II', idea: 'Can the text read the same from both ends if one letter may go? Close in from both ends. All is well up to the first pair that differs, so the blame lies with one of those two.',
        formula: 'one walk, then at most two more', use: 'Forgiving checks: a typed code with one key hit twice, a mirrored pattern with one fault.',
        breaks: 'It compares a letter with itself or runs past the middle. Stop as soon as the hands meet, and test texts of one and two letters.',
        steps: [
          (r) => {
            const arts = ['star', 'bell', 'key', 'drop', 'coin'], h = seq(6).map(() => r.pick(arts)); if (h.some((x, i) => i && x === h[i - 1])) return null; const row = [...h, ...h.slice(0, 5).reverse()]; row.splice(r.int(2, 9), 0, r.pick(arts)); const d = clash(row); if (d === undefined || d < 2 || d > 4) return null;
            return { kind: 'dial', goal: 'Move both hands inwards to the first two that differ.', say: 'A good necklace looks the same from both ends. One bead too many has slipped into this one.', frames: seq(6).map((i) => ({ type: 'row', items: row.map((art, j) => (j === i || j === 11 - i ? { art, fill: 'butter' } : { art })), max: 30 })), start: 0, want: d, low: 'These two agree. Go on inwards.', high: 'An earlier pair differs already. Go back out.', ends: ['outside', 'middle'], nudge: 'Compare the two lit beads at each stop.', aha: `${d} pairs agreed, then two beads did not. Taking out one of those two is enough.` };
          },
          (r) => {
            const h = seq(4).map(() => r.pick([...'ABCDE'])), row = [...h, ...h.slice(0, r.int(3, 4)).reverse()]; row.splice(r.int(1, row.length - 1), 0, r.pick([...'ABCDE'])); const l = clash(row), n = row.length; if (l === undefined || l < 1) return null; const g = n - 1 - l; if (g - l < 3) return null;
            const okL = mirror(without(row, l)), okR = mirror(without(row, g)); if (okL === okR || seq(n).filter((i) => mirror(without(row, i))).length > 1) return null; const go = okL ? l : g, stay = okL ? g : l;
            return { kind: 'trace', goal: 'One letter too many. Tap the one to take out.', say: 'It should read the same from both ends. The first two that differ are lit.', pic: { type: 'row', items: row.map((t, i) => ({ t, fill: i === l || i === g ? 'butter' : 'paper' })), max: 46 }, path: [go], tempting: stay, miss: { ...same(seq(n), 'All is well out there or not checked yet. It must be one of the lit two.'), [stay]: `Without it the rest reads ${without(row, stay).join('')}, and that is not the same from both ends.` }, nudge: 'Cover one of the two and read on. Then cover the other.', aha: `Without it: ${without(row, go).join('')}, from both ends. Two tries at most, never more.` };
          },
          { kind: 'choose', from: 'Imani, scanner', goal: 'Two stripes differ for the first time. What do you do?', say: 'Our stripes read the same from both ends, 100,000 on each label. Now and then the scanner adds one stripe too many.', right: 'Try once without the left one, once without the right one', wrong: [['Take out the left one and read on', 'Half the time it was the right one.'], ['Leave out each stripe in turn and check the whole label again', '100,000 checks of 100,000 stripes. The parcel has arrived by then.'], ['Let this pair differ and read on', 'A stripe too many shifts all the others. The next pairs will differ as well.']],
            nudge: 'Which stripes can still be the one too many?', aha: 'Up to there all was well, so one of these two is to blame. Two short checks settle it.' },
          (r) => { const k = r.int(3, 9); return { kind: 'pad', from: 'Bao, review', goal: 'How many different tries can there be at most?', say: `Now up to ${k} extra stripes are allowed. At each pair that differs I try both: without the left one, without the right one.`, answer: 2 ** k, traps: [[2 * k, 'Each try can split again, so they multiply.'], [k, 'That would do if you always knew which side to blame.'], [k * k, 'It is 2 times 2 times 2, once for each stripe.']].filter(([n]) => n !== 2 ** k), nudge: 'The first pair gives 2 tries. And the next pair in each of them?', aha: `2 × 2 × 2 and so on, ${k} times: ${2 ** k}. Fine for a few stripes, hopeless for forty.` }; },
        ],
      },
    ],
  });
})();
})();
(() => {
// Zipper: two places in one row, and the work done on the spot, without a second row.
(() => {
  const seq = (n) => [...Array(n).keys()], up = (a, b) => a - b;
  const same = (ids, why) => Object.fromEntries(ids.map((i) => [i, why]));
  const clean = (answer, traps) => traps.filter(([n], i) => n !== answer && n >= 0 && traps.findIndex(([m]) => m === n) === i);
  const lefts = (h) => h.map((_, i) => Math.max(...h.slice(0, i + 1))), rights = (h) => h.map((_, i) => Math.max(...h.slice(i))), depth = (h) => { const l = lefts(h), g = rights(h); return h.map((x, i) => Math.min(l[i], g[i]) - x); };
  // The bench has free seats on its right, the new ones stand below.
  const bench = (seats, fresh, lit) => ({ type: 'grid', cells: [seats.map((x, i) => ({ t: x === null ? '' : String(x), fill: i === lit ? 'butter' : x === null ? 'paper' : 'sky' })), seats.map((_, i) => (i < fresh.length ? { t: fresh[i] === null ? '' : String(fresh[i]), fill: fresh[i] === null ? 'paper' : 'peach' } : null))], side: ['bench', 'new'], max: 48 });
  ODD.set({
    id: 'zipper',
    ideas: [
      {
        term: 'Merge Sorted Array', idea: 'Two sorted rows become one, inside the longer one, which has free places at its end. Fill from the back: the larger of the two last ones goes to the last free place. Nothing is written over before it has moved.',
        formula: 'start at place m + n − 1 and go down', use: 'Putting late messages into a sorted history, joining two sorted logs, the joining half of merge sort.',
        breaks: 'Numbers disappear from the longer row. It was filled from the front, and something was written over before it had moved.',
        steps: [
          (r) => {
            const all = r.sample(seq(28).map((i) => i + 2), 7), old = all.slice(0, 4).sort(up), fresh = all.slice(4).sort(up), stay = seq(4).filter((i) => old[i] < fresh[0]); if (stay.length < 1 || stay.length > 3) return null;
            return { kind: 'mark', goal: 'Three more sit down, by height. Who can stay where they are?', say: 'The numbers are heights. The bench must stay in order, and its free seats are on the right.', pic: bench([...old, null, null, null], fresh, -1), touch: seq(4), want: stay, fills: ['sage'], miss: Object.fromEntries(old.map((x, i) => [i, stay.includes(i) ? `Nobody new belongs in front of the ${x}.` : `The ${fresh[0]} belongs in front, so the ${x} has to move along.`])), nudge: 'Where will the smallest of the new ones sit?', aha: `All below ${fresh[0]} stay. The moving happens at the tall end, next to the free seats.` };
          },
          (r) => {
            const all = r.sample(seq(28).map((i) => i + 2), 7), old = all.slice(0, 4).sort(up), fresh = all.slice(4).sort(up); let i = 3, j = 2, k = 6; const seats = [...old, null, null, null], left = fresh.slice(), path = [], looks = [{ pic: bench(seats, left, k) }];
            while (j >= 0) { if (i >= 0 && old[i] > fresh[j]) { path.push(i); seats[k] = old[i]; seats[i] = null; i--; } else { path.push(7 + j); seats[k] = fresh[j]; left[j] = null; j--; } k--; looks.push({ pic: bench(seats, left, j >= 0 ? k : -1) }); }
            if (i !== 1 || path[0] > 6 && path[1] > 6) return null;
            return { kind: 'trace', goal: 'Fill the lit seat each time. Who goes there?', say: 'Nobody may move twice, so we start at the right end of the bench.', pic: looks[0].pic, looks, path, tempting: 0, no: 'The tallest of all who still wait for their final seat goes there.', nudge: 'Compare the last one on the bench with the last new one.', aha: `The new ones are all in after ${path.length} moves. The first two never got up.` };
          },
          (r) => { const m = r.int(5, 40) * 20, n = r.int(11, 60); return { kind: 'pad', from: 'Huda, chat app', goal: 'How many writes does it take at most?', say: `${m} messages in order of time, and ${n} free places behind them. Now ${n} late ones arrive, in order too. I fill from the back.`, answer: m + n, traps: [[m * n, 'That is the price from the front, where each late one shifts all the others.'], [n, 'Old ones may have to move back as well.'], [m, 'And the late ones?']], nudge: 'How often is one message written?', aha: `Each message is written once at most: ${m} + ${n} = ${m + n}. From the front it could be ${m * n}.` }; },
          { kind: 'choose', from: 'Dmitri, review', goal: 'Which line is missing after the loop?', say: 'a is 5, 6 with two free places, b is 1, 2. It gives 5, 6, 5, 6.', pic: { type: 'code', lines: ['let i = m - 1, j = n - 1', 'let k = m + n - 1', 'while (i >= 0 && j >= 0)', '  a[k--] = a[i] > b[j]', '    ? a[i--] : b[j--]'] }, mono: true, right: 'while (j >= 0) a[k--] = b[j--]', wrong: [['while (i >= 0) a[k--] = a[i--]', 'What is left of a sits in the right place already. Who is still standing?'], ['while (k >= 0) a[k--] = a[i--]', 'i is below zero by now. That writes undefined.'], ['a.push(...b)', 'Then there are six places, with 1 and 2 at the far end.']],
            nudge: 'When the loop stops, which row is not used up?', aha: 'When a is used up first, the rest of b still has to go in at the front.' },
        ],
      },
      {
        term: 'Remove Duplicates from Sorted Array', idea: 'In a sorted row equal things stand side by side. One hand reads along, the other marks the next free place. Only when something new turns up is it written there.',
        formula: 'n looks, no second list', use: 'Cleaning sorted logs, price histories or sensor data on the spot, and every filter that should not copy the list.',
        breaks: 'The start is right and a strange tail follows. The row keeps its old length: cut it off, or pass on how many places count.',
        steps: [
          (r) => {
            const vals = r.sample(seq(40).map((i) => i + 10), 5).sort(up), row = [...vals, ...seq(3).map(() => r.pick(vals))].sort(up), go = seq(8).filter((i) => i && row[i] === row[i - 1]);
            return { kind: 'mark', goal: 'Keep the first of each. Mark those that can go.', say: 'A box of old singles, sorted by number. Somebody bought a few of them twice, or more.', pic: { type: 'row', items: row.map((t) => ({ t: String(t), fill: 'sky' })), max: 44 }, want: go, fills: ['rose'], miss: Object.fromEntries(row.map((x, i) => [i, go.includes(i) ? `Another ${x} stands in front of it.` : `The first ${x} stays.`])), nudge: 'Compare each one with its neighbour on the left.', aha: 'Sorted, so twins stand side by side. One look to the left is enough.' };
          },
          (r) => {
            const k = r.int(3, 4), vals = r.sample(seq(18).map((i) => i + 2), k).sort(up), row = [...vals, ...seq(6 - k).map(() => r.pick(vals))].sort(up), after = row.map((x, i) => (i < k ? vals[i] : x)); if (row.slice(0, k).every((x, i) => x === vals[i])) return null;
            return { kind: 'fill', goal: 'Each number once. What stands in the row at the end?', say: 'Each new number is written to the next place from the left. Nothing is deleted, so the end of the row stays as it was.', pic: { type: 'grid', cells: [row.map((t) => ({ t: String(t), fill: 'sky' })), row.map(() => '')], side: ['before', 'after'], max: 52 }, slots: seq(6).map((i) => 6 + i), want: Object.fromEntries(after.map((x, i) => [6 + i, x])), tray: vals, reuse: true, no: 'New ones from the left, each once. Behind them the old row still shows.', nudge: `There are ${k} different numbers. Which places does nobody write to?`, aha: `The first ${k} places count. The rest is leftover, so hand back the number ${k} as well.` };
          },
          { kind: 'choose', from: 'Salma, weather app', goal: 'Which check needs almost no memory and one pass?', say: 'Three million readings, sorted by value. We want each value once, and the phone is nearly full.', right: 'Compare each one with the last one you kept', wrong: [['Put every value you meet into a set', 'It works, and the set can grow to three million. The phone is nearly full.'], ['Delete each double as soon as you meet it', 'Each delete shifts everything behind it, and that again and again.'], ['Compare each one with the first one you kept', 'Then the second value comes out as often as it was measured.']],
            nudge: 'Sorted by value. How far away can a twin be?', aha: 'In a sorted row the last one kept knows enough. One variable instead of a set.' },
          { kind: 'trace', from: 'Colm, review', goal: 'From 1, 2, 3 it keeps only 1 and 3. Tap why.', say: 'w is the next free place, and r reads along the row.', pic: { type: 'tokens', lines: ['let w = ⟦st:1⟧', 'for (let ⟦rd:r = 1⟧; r < n; r++) {', '  if (a[r] !== ⟦cmp:a[w]⟧) {', '    ⟦wr:a[w] = a[r]⟧', '    ⟦up:w++⟧', '  }', '}', 'return ⟦end:w⟧'] }, path: ['cmp'], tempting: 'wr',
            miss: { st: 'The first one always stays, so place 1 is the first free one. Right.', rd: 'The first one needs no check. Right.', wr: 'A new one goes to the next free place. Right.', up: 'After writing, the free place moves on. Right.', end: 'w is how many were kept. Right.' }, nudge: 'r is 1 and w is 1. What gets compared with what?', aha: 'a[w] is the free place. The last one kept sits before it, at a[w − 1].' },
        ],
      },
      {
        term: 'Rotate Array', idea: 'Move a row k places to the right, and what falls off the end comes in at the front. Turn the whole row round, then the first k, then the rest. Each part ends up in order again.',
        formula: 'three flips, no second row', use: 'Shifting a rota, a carousel or a picture on the spot, when there is no room for a second copy.',
        breaks: 'It moves the wrong way. A step of k to the left is a step of n − k to the right.',
        steps: [
          (r) => {
            const n = r.int(6, 8), k = r.int(2, n - 2), s = r.int(1, n - 1), to = (s + k) % n; if (s + k < n) return null; const miss = { [to + 1]: 'One too far. The step after the last place is the first place.' }; if (to > 0) miss[to - 1] = 'One short. Count again.'; miss[n - 1] = 'The row does not stop there. After the last place comes the first.'; delete miss[to]; if (to + 1 >= n - 1) return null;
            return { kind: 'trace', goal: 'Tap the place where the star ends up.', say: `Everything on the belt moves ${k} places to the right. What falls off the end comes in at the front.`, pic: { type: 'row', items: seq(n).map((i) => ({ art: i === s ? 'star' : 'plate' })), under: seq(n).map((i) => String(i + 1)), max: 46 }, path: [to], tempting: s === n - 1 ? to + 1 : n - 1, miss, no: `Count ${k} steps. After the last place comes the first.`, nudge: 'Walk off the right end and come in on the left.', aha: `Place ${s + 1} plus ${k} is ${s + 1 + k}. On a belt of ${n} that is place ${to + 1}.` };
          },
          (r) => {
            const a = [...r.pick(['PLANET', 'GARDEN', 'SILVER', 'MARKET', 'CANDLE', 'FRIEND'])], k = r.int(2, 4), flip = a.slice().reverse(), end = [...flip.slice(0, k).reverse(), ...flip.slice(k).reverse()];
            return { kind: 'fill', goal: 'Write down the row after both turns.', say: `The whole row has been turned round. Now turn the first ${k} round, then the other ${6 - k}.`, pic: { type: 'grid', cells: [a.map((t) => ({ t, fill: 'paper' })), flip.map((t, i) => ({ t, fill: i < k ? 'sky' : 'peach' })), a.map(() => '')], side: ['start', 'turned', 'end'], max: 48 }, slots: seq(6).map((i) => 12 + i), want: Object.fromEntries(end.map((t, i) => [12 + i, t])), tray: a.slice().sort(), reuse: true, no: 'Each colour is turned round on its own and stays on its side.', nudge: 'Read each colour from right to left.', aha: `${end.join('')}: the start has moved ${k} places to the right, by turning alone.` };
          },
          (r) => { const n = r.int(6, 14), k = r.int(100, 900), left = k % n, full = Math.floor(k / n); if (left < 2 || left === n - left || left === full || full === n - left) return null; return { kind: 'pad', from: 'Bianca, web shop', goal: 'How many places does the row really have to move?', say: `${n} banners in a ring move on by one every minute. The tab slept for ${k} minutes and now has to catch up.`, answer: left, traps: [[full, 'Those are the full rounds. They change nothing.'], [k, 'It would get there, after many rounds for nothing.'], [n - left, 'That is what is missing to the next full round.']], nudge: 'A full round changes nothing. What is left over?', aha: `${full} full rounds change nothing. ${k} mod ${n} leaves ${left} places.` }; },
          { kind: 'choose', from: 'Yusuf, audio', goal: 'What is the cheapest way to turn the ring?', say: 'A sound loop of two million samples moves on a little, sixty times a second. We only ever read it in order.', right: 'Leave it where it is and remember where it starts', wrong: [['Flip the whole loop, then flip each of its two parts again', 'No second list, and still millions of writes, sixty times a second.'], ['Copy it to a new list, already turned', 'Two million copies for each small step.'], ['Move it by one place, as often as needed', 'Two million moves for each single place.']],
            nudge: 'Do the samples have to move at all?', aha: 'The start moves, the samples do not. Sample i is read at (start + i) mod n.' },
        ],
      },
      {
        term: 'Boats to Save People', idea: 'At most two share a boat, and there is a weight limit. Sort them, then ask whether the lightest fits beside the heaviest. If so, both go. If not, the heaviest goes alone, because nobody would fit.',
        formula: 'sort, then one pass from both ends', use: 'Packing in pairs under a limit: uploads in one request, parcels in a locker, two jobs on one machine.',
        breaks: 'The last one is counted twice or forgotten. When both hands meet at the same person, that is one more boat, not two.',
        steps: [
          (r) => {
            const a = r.sample(seq(13).map((i) => i + 2), 6).sort(up), top = a[5], lim = r.int(top + 2, top + 8), fit = seq(5).filter((i) => a[i] + top <= lim); if (fit.length < 1 || fit.length > 3) return null;
            return { kind: 'mark', goal: 'Mark every crate that may ride with the heaviest.', say: `The lift takes two crates at most, and ${lim} kg at most. The crate of ${top} kg goes first.`, pic: { type: 'row', items: a.map((n, i) => ({ art: 'crate', t: String(n), ...(i === 5 ? { fill: 'butter' } : {}) })), max: 56 }, touch: seq(5), want: fit, fills: ['sage'], miss: Object.fromEntries(a.map((x, i) => [i, `${top} + ${x} = ${top + x}. ${top + x <= lim ? 'That fits' : 'Too much'}.`])), nudge: 'How much room does the heaviest leave?', aha: 'If anyone fits beside the heaviest, the lightest does. So you only ever ask the lightest.' };
          },
          (r) => {
            const a = r.sample(seq(18).map((i) => i + 2), 7).sort(up), lim = r.int(a[6], a[6] + 6); let l = 0, h = 6, two = 0, one = 0; while (l <= h) { if (l < h && a[l] + a[h] <= lim) { two++; l++; } else one++; h--; } const n = two + one, load = Math.ceil(a.reduce((x, y) => x + y) / lim); if (two < 1 || one < 2 || n === 4 || n === load) return null;
            return { kind: 'pad', goal: 'What is the smallest number of rides?', say: `Two crates at most in each ride, and ${lim} kg at most.`, pic: { type: 'row', items: a.map((t) => ({ art: 'crate', t: String(t) })), max: 48 }, answer: n, traps: clean(n, [[4, 'That would need a partner for nearly everyone. Some are too heavy for company.'], [load, 'By weight alone, yes. But crates cannot be cut, and only two ride together.'], [7, 'Some of them can share.']]), nudge: 'Does the lightest fit beside the heaviest? If not, the heaviest rides alone.', aha: `Shared rides: ${two}. Alone: ${one}. Together ${n}, and no plan does it with fewer.` };
          },
          { kind: 'choose', from: 'Thandi, photo app', goal: 'How do you get by with the fewest requests?', say: 'Two photos at most in one request, and 10 MB at most. Thirty thousand photos are waiting.', right: 'Pair the largest with the smallest, if they fit', wrong: [['Pair the two smallest, then the next two', 'Then the large ones find nobody small left to share with.'], ['Take them as they come and pair neighbours that fit', 'Small ones pair up with each other, and the large ones go alone.'], ['Try every way to pair them and keep the best', 'There are more ways than grains of sand. Sort them instead.']],
            nudge: 'Which photo has the hardest time finding a partner?', aha: 'The largest is the hardest to place, so it goes first, and the smallest is its best chance.' },
          { kind: 'choose', from: 'Viktor, lift firm', goal: 'Which new rule needs a new plan?', say: 'So far: sort the crates, ask the lightest to join the heaviest, two crates at most in each ride.', right: 'Three crates may ride together', wrong: [['The lift takes 12 kg instead of 10', 'Another number in the same line of code.'], ['There are a million crates now', 'Sorting takes a moment. The rest is one pass.'], ['Many crates weigh the same', 'Twins are no trouble. Each finds a partner or rides alone.']],
            nudge: 'When is one question to the lightest no longer enough?', aha: 'With three places there are many ways to fill up, and no quick pass is sure of the best.' },
        ],
      },
      {
        term: 'Trapping Rain Water', idea: 'Above each column the water reaches the lower of two heights: the highest block to its left and the highest to its right, itself included. Take away the column, and you have its depth.',
        formula: 'depth = min(highest left, highest right) − height', use: 'Dips between two peaks: filling gaps in a chart, finding room in a skyline, measuring how far something fell below both of its peaks.',
        breaks: 'A depth comes out negative. The highest on each side must include the column itself, or the result must be cut off at zero.',
        steps: [
          (r) => {
            const h = seq(8).map(() => r.int(1, 7)), wet = seq(8).filter((i) => depth(h)[i] > 0); if (wet.length < 2 || wet.length > 4 || h.some((x, i) => i && x === h[i - 1])) return null;
            return { kind: 'mark', goal: 'On which columns does water stand? Mark them.', say: 'A wall of wooden blocks, seen from the side. Somebody left the hose on all night.', pic: { type: 'row', items: h.map((n) => ({ n, t: String(n) })), bars: true }, want: wet, fills: ['sky'], miss: Object.fromEntries(h.map((_, i) => [i, wet.includes(i) ? 'Something higher stands on both sides.' : 'On one side there is nothing higher, so it runs off.'])), nudge: 'Pour a glass over each column. Where can it not run off?', aha: 'Water stands where something higher stands on the left and on the right.' };
          },
          (r) => {
            const h = seq(6).map(() => r.int(1, 7)), d = depth(h), l = lefts(h), g = rights(h), total = d.reduce((x, y) => x + y); if (d.filter((x) => x > 0).length < 2 || Math.max(...d) > 5 || total < 4 || h[0] === h[5]) return null; const top = Math.max(...d) + 1;
            return { kind: 'fill', goal: 'How deep is the water on each column?', say: 'Left and right show the highest block on that side, this one included.', pic: { type: 'grid', cells: [h, l, g].map((row, y) => row.map((t) => ({ t: String(t), fill: ['paper', 'sky', 'peach'][y] }))).concat([h.map(() => '')]), side: ['block', 'left', 'right', 'water'], max: 44 }, slots: seq(6).map((i) => 18 + i), want: Object.fromEntries(d.map((x, i) => [18 + i, x])), tray: seq(top + 1), reuse: true, miss: Object.fromEntries(h.map((x, i) => [18 + i, `The water line is the lower side, ${Math.min(l[i], g[i])}. The block itself is ${x} high.`])), no: 'The depth is the lower side minus the block itself.', nudge: 'On which side does the water run out first?', aha: `The lower side sets the line. In all, ${total} blocks of water stand on the wall.` };
          },
          (r) => { const h = r.int(100, 180), a = h + r.int(20, 95), b = h + r.int(20, 95), low = Math.min(a, b), x = low - h; if (Math.abs(a - b) < 8 || Math.abs(a - b) === x) return null; return { kind: 'pad', from: 'Kofi, hiking app', goal: 'How many metres does the tool add at this point?', say: `It fills each dip in the profile until it would run over. The highest point before is ${a}, the highest after is ${b}, and this one is at ${h}.`, answer: x, unit: 'm', traps: [[Math.max(a, b) - h, 'At that height it runs out on the lower side.'], [low, 'That is the level. The ground there has some height already.'], [Math.abs(a - b), 'That is how much the two peaks differ. What about this point?']], nudge: 'Up to where can you fill before it runs over?', aha: `The lower side is ${low}, the ground ${h}: ${x} m. The hose again, with mountains.` }; },
          (r) => {
            const L = r.int(4, 9), R = r.int(4, 9), hl = r.int(1, L - 1), hr = r.int(1, R - 1); if (Math.abs(L - R) < 2) return null; const at = L < R ? 1 : 5, off = 6 - at, low = Math.min(L, R), h = L < R ? hl : hr;
            return { kind: 'trace', goal: 'At which hand is the depth of the water certain?', say: `Two hands close in. Seen so far: ${L} at most on the left, ${R} at most on the right. The question marks are unknown.`, pic: { type: 'row', items: [L, hl, 0, 0, 0, hr, R].map((n, i) => (n ? { n, t: String(n), fill: i === 1 || i === 5 ? 'butter' : 'sky' } : { n: 1, t: '?', fill: 'paper' })), bars: true }, path: [at], tempting: off, miss: { ...same([2, 3, 4], 'Nobody has looked there yet.'), ...same([0, 6], 'At the very end the water runs off.'), [off]: `On the other side only ${low} is known. Something taller in the middle would raise its line.` }, nudge: 'Suppose a tower of 20 hides in the middle. Whose water line changes?', aha: `Depth ${low - h}. Its own side is the lower one, and nothing in the middle can change that.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Train Window: a stretch that moves along a row. Things come in on the right and go out on the left.
(() => {
  const seq = (n) => [...Array(n).keys()], up = (a, b) => a - b, add = (a) => a.reduce((x, y) => x + y, 0), span = (a, b) => seq(b - a + 1).map((i) => a + i);
  const same = (ids, why) => Object.fromEntries(ids.map((i) => [i, why]));
  const clean = (answer, traps) => traps.filter(([n], i) => n !== answer && n >= 0 && traps.findIndex(([m]) => m === n) === i);
  const most = (a) => Math.max(...[...new Set(a)].map((x) => a.filter((y) => y === x).length));
  const runs = (n, ok) => { const out = []; for (let i = 0; i < n; i++) for (let j = i; j < n; j++) if (ok(i, j)) out.push([i, j]); return out; };
  const paint = { B: 'sky', G: 'sage', R: 'rose' };
  ODD.set({
    id: 'trainwindow',
    ideas: [
      {
        term: 'Best Time to Buy and Sell', idea: 'Buy once, sell once later, gain the most. Walk through the days and carry two numbers: the lowest price so far and the best gain so far. Each day asks: what if I sold today?',
        formula: 'gain today = price − lowest so far', use: 'The biggest climb or drop in any series: memory, load, response times, weight, money.',
        breaks: 'It reports the highest minus the lowest although the highest came first. The lowest must come from the days before, never from the whole list.',
        steps: [
          (r) => {
            const p = r.sample(seq(18).map((i) => i + 2), 7), all = runs(7, (i, j) => i < j).map(([i, j]) => [p[j] - p[i], i, j]).sort((x, y) => y[0] - x[0]), [g, b, s] = all[0], min = p.indexOf(Math.min(...p)), max = p.indexOf(Math.max(...p)); if (all[1][0] === g || g < 5 || max > min) return null;
            return { kind: 'trace', goal: 'Buy one crate, sell it on a later day. Tap both days.', say: 'The price of a crate of lemons, Monday to Sunday. You know it all in advance, so get the most out of it.', pic: { type: 'row', items: p.map((n) => ({ n, t: String(n) })), under: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], bars: true }, path: [b, s], count: true, trail: 'butter', tempting: min === b ? max : min, whys: ['Bought on that day, no later day brings the most.', 'Only later days count, and another one brings more.'], nudge: 'A cheap day is no use if nothing good comes after it.', aha: `${p[s]} − ${p[b]} = ${g}. The dearest day came before the cheapest, so those two were no pair.` };
          },
          (r) => {
            const p = r.sample(seq(18).map((i) => i + 2), 6), low = p.map((_, i) => Math.min(...p.slice(0, i + 1))), gain = p.map((x, i) => x - low[i]), g = Math.max(...gain), at = gain.indexOf(g); if (new Set(low).size < 3 || g < 4 || gain.filter((x) => x === g).length > 1) return null;
            return { kind: 'fill', goal: 'Write down the lowest price seen up to each day.', say: 'The days come in from the left, one at a time. You only carry one number in your head.', pic: { type: 'grid', cells: [p.map((t) => ({ t: String(t), fill: 'sky' })), p.map(() => '')], side: ['price', 'lowest'], max: 52 }, slots: seq(6).map((i) => 6 + i), want: Object.fromEntries(low.map((x, i) => [6 + i, x])), tray: p.slice().sort(up), reuse: true, no: 'Keep the old one, unless that day is lower.', nudge: 'It stays as it is or goes down. It never goes up.', aha: `Now take price minus lowest on each day. The best is ${p[at]} − ${low[at]} = ${g}, in one pass.` };
          },
          { kind: 'choose', from: 'Leilani, on call', goal: 'What do you carry along to find it in one pass?', say: 'Four million memory readings since the start. I want the biggest climb from one reading to a later one.', right: 'The lowest reading so far and the best climb so far', wrong: [['The lowest and the highest reading of all', 'The highest may have come first. That is a drop, not a climb.'], ['The biggest step from one reading to the next', 'A slow climb over an hour has no big step in it.'], ['All the readings so far, to compare with each new one', '8 trillion pairs. The next four million are waiting.']],
            nudge: 'If the climb ended here, where did it begin?', aha: 'Two numbers in your pocket, four million looks. It was lemons all along.' },
          { kind: 'trace', from: 'Piotr, review', goal: 'For 5, 8, 6 it says 8. Tap the guilty part.', say: 'Buy at 5, sell at 8: the answer should be 3.', pic: { type: 'tokens', lines: ['let low = ⟦lo:0⟧', 'let best = ⟦be:0⟧', 'for (const p of prices) {', '  low = Math.⟦mn:min⟧(low, p)', '  best = Math.⟦mx:max⟧(best, ⟦df:p - low⟧)', '}', 'return best'] }, path: ['lo'], tempting: 'mx',
            miss: { be: 'Whoever buys nothing gains nothing. 0 is right.', mn: 'The lowest so far: min is right.', mx: 'The best so far: max is right.', df: 'Today minus the lowest is the gain. But which lowest?' }, nudge: 'What is low after the first round?', aha: 'No price is lower than 0, so low never moves. Start with the first price.' },
        ],
      },
      {
        term: 'Longest Substring Without Repeating Characters', idea: 'Find the longest stretch in which nothing comes twice. The right edge takes in one thing after the other. When a repeat comes in, the left edge moves up until the old copy is outside.',
        formula: 'each thing enters once and leaves once', use: 'The longest run of different visitors, songs or screens, and any question about a stretch in which all must be different.',
        breaks: 'It forgets the last stretch, which may reach to the very end. Compare the length after every step, not only when a repeat turns up.',
        steps: [
          (r) => {
            const arts = r.sample(['cat', 'sheep', 'dog', 'hen', 'rabbit', 'bird'], 5), a = seq(8).map(() => r.pick(arts)), ok = runs(8, (i, j) => new Set(a.slice(i, j + 1)).size === j - i + 1), len = Math.max(...ok.map(([i, j]) => j - i + 1)), best = ok.filter(([i, j]) => j - i + 1 === len); if (best.length !== 1 || len < 3 || len > 4) return null; const want = span(...best[0]);
            return { kind: 'mark', goal: 'Mark the longest stretch without any animal twice.', say: 'What went past the train window, from left to right.', pic: { type: 'row', items: a.map((art) => ({ art })), max: 42 }, want, fills: ['butter'], miss: { ...same(seq(8), 'With this one an animal comes twice, or the stretch has a hole.'), ...same(want, 'This one belongs to the longest stretch.') }, nudge: 'Start somewhere and go right until an animal comes again.', aha: `${len} in a row. When an animal comes again, only the part up to its first copy must go.` };
          },
          (r) => {
            const a = seq(8).map(() => r.pick([...'ABCD'])), ev = []; let l = 0, best = 0; for (let j = 0; j < 8; j++) { const old = a.lastIndexOf(a[j], j - 1); if (j && old >= l) { if (old + 1 === j) return null; ev.push({ j, from: l, to: old + 1 }); l = old + 1; } best = Math.max(best, j - l + 1); } if (ev.length < 2 || ev.length > 3) return null;
            const asks = ev.map((e) => `Next comes ${a[e.j]}, and there is one inside. Where does the stretch begin now?`), look = (from, to, lit, fill) => ({ fills: { ...same(span(from, to), fill), ...(lit === null ? {} : { [lit]: 'butter' }) }, dims: seq(8).filter((i) => i < from || i > (lit ?? to)) }), last = ev[ev.length - 1];
            return { kind: 'trace', goal: 'No letter twice inside. Tap the new start each time.', say: asks[0], asks, pic: { type: 'row', items: a.map((t) => ({ t })), max: 46 }, path: ev.map((e) => e.to), tempting: ev[0].to - 1, looks: [...ev.map((e) => look(e.from, e.j - 1, e.j, 'sky')), look(last.to, last.j, null, 'sage')], whys: ev.map((e) => `The old ${a[e.j]} must be outside, and nothing more than needed. Begin right behind it.`), nudge: 'Find the old twin inside. What stands right behind it?', aha: `The longest stretch was ${best}. The start only ever moves to the right.` };
          },
          { kind: 'choose', from: 'Farid, radio', goal: 'A singer comes back. What happens to the stretch?', say: 'I want the longest run of songs without a singer twice. The archive has 100,000 songs, and I read it once.', right: 'Drop songs from its front until the old one is out', wrong: [['Empty it and begin again with the new song', 'That throws out songs that were no trouble at all.'], ['Take only the old song out of the middle', 'Then it is no longer a run. Runs have no holes.'], ['Begin again one song after its old start and read on', 'That reads the same songs over and over, not once.']],
            nudge: 'Which songs are no longer possible, and which still are?', aha: 'Songs go in on the right and out on the left, each of them at most once.' },
          (r) => { const L = r.int(40, 80), p = L - r.int(5, 30), j = L + r.int(10, 30); return { kind: 'pad', from: 'Mei, radio', goal: 'At which song does the stretch begin now?', say: `The stretch without a singer twice runs from song ${L} to song ${j - 1}. Song ${j} is by a singer last heard at song ${p}.`, answer: L, traps: [[p + 1, `Song ${p} was outside already. This lets old songs back in.`], [j, 'That singer is not in the stretch, so nothing has to go.'], [L + 1, 'Nobody has to leave. Look where the old song was.']], nudge: 'Is the old song inside the stretch?', aha: `Song ${p} lies before ${L}, so it does not count. The start never moves back.` }; },
        ],
      },
      {
        term: 'Longest Repeating Character Replacement', idea: 'A stretch can be made all one letter when the letters other than its most common one are no more than k. Grow on the right. When there are too many others, let go on the left.',
        formula: 'one pass, one counter for each letter', use: 'Long runs in noisy data: a speaker, a status or a gesture that holds, with a few wrong readings in between.',
        breaks: 'The repairs are counted against the first letter of the stretch. The one that stays is the most common, and that can change while the window moves.',
        steps: [
          (r) => {
            const n = r.int(7, 8), a = seq(n).map(() => r.pick(['B', 'B', 'G', 'R'])), c = ['B', 'G', 'R'].map((x) => a.filter((y) => y === x).length).sort((x, y) => y - x), ans = n - c[0]; if (c[0] === c[1] || c[1] === 0 || ans < 2 || ans > 4) return null;
            const as = r.shuffle(['B', 'G', 'R']), row = a.map((x) => as['BGR'.indexOf(x)]);
            return { kind: 'pad', goal: 'How many boards must be painted over at least?', say: 'The whole fence is to be one colour. Blue, green or red, you choose which.', pic: { type: 'row', items: row.map((t) => ({ t, fill: paint[t] })), max: 44 }, answer: ans, traps: clean(ans, [[c[0], 'Those can stay as they are.'], [n - c[1], 'Choose the colour that most boards have already.'], [n, 'Some of them have the right colour already.']]), nudge: 'Which colour do most boards have already?', aha: `${n} boards, and ${c[0]} share a colour already: ${n} − ${c[0]} = ${ans}.` };
          },
          (r) => {
            const a = seq(10).map(() => r.pick(['B', 'G', 'R'])), fine = (len) => len - most(a.slice(0, len)) <= 2, len = Math.max(...span(1, 10).filter(fine)); if (len < 4 || len > 8) return null; const m = most(a.slice(0, len));
            return { kind: 'dial', goal: 'Two pots of paint. How far can the stretch reach?', say: 'It begins on the left and must end up in one colour. A pot is enough for one board.', frames: span(2, 10).map((L) => ({ type: 'row', items: a.map((t, i) => (i < L ? { t, fill: paint[t] } : { t })), max: 36 })), start: 0, want: len - 2, low: 'It can take one more board and still get by with two pots.', high: 'Count the boards of the other colours. Two pots are not enough.', ends: ['short', 'long'], nudge: 'Count the boards that are not of the most common colour.', aha: `${len} boards: ${m} share a colour, ${len - m} get painted. One more would need a third pot.` };
          },
          { kind: 'mark', from: 'Ama, speech app', goal: 'Which stretches may pass as a single speaker?', say: 'Each box counts pieces of sound by speaker: A, B and C. Up to 3 wrong pieces are forgiven.', pic: { type: 'grid', cells: [['A 9, B 3', 'A 5, B 4'], ['B 7, A 2, C 1', 'C 4, B 2, A 2'], ['A 1, B 2', 'B 6, A 2, C 2']], wide: 150, max: 62 }, want: [0, 2, 4], fills: ['sage'], miss: { 0: 'Only 3 pieces are not from A.', 1: '4 pieces are not from A. One too many.', 2: '2 and 1 make 3. Still forgiven.', 3: '2 and 2 make 4. One too many.', 4: 'Say it is B. Then one piece is wrong.', 5: '2 and 2 make 4. One too many.' }, nudge: 'Who speaks most? Everything else is wrong.', aha: 'Two numbers decide: how long the stretch is, and how often its most common voice comes.' },
          { kind: 'choose', from: 'Rohan, review', goal: 'Which test belongs where the dots are?', say: 'top is how often the most common letter comes between l and r, both included. k letters may be changed.', pic: { type: 'code', lines: ['while (...) {', '  count[s[l]]--', '  l++', '}'] }, mono: true, right: 'r - l + 1 - top > k', wrong: [['r - l - top > k', 'The length from l to r is r − l + 1. One letter was forgotten.'], ['r - l + 1 > k', 'Then nothing longer than k survives, whatever is in it.'], ['top > k', 'A common letter is good news. It is the others that cost.']],
            nudge: 'When are there too many of the others?', aha: 'Length minus the most common: so many must change. More than k is too many.' },
        ],
      },
      {
        term: 'Contains Duplicate II', idea: 'Does the same thing come twice within k places? Keep a set of the last k things only. Each new one asks the set, goes in, and the oldest goes out.',
        formula: 'n looks, k things in memory', use: 'Double payments, repeated clicks, alarms that go off again at once: repeats that only matter when they are close.',
        breaks: 'It reports twins that are far apart. The set never forgets: something goes in and nothing comes out.',
        steps: [
          (r) => {
            const a = seq(9).map(() => r.pick([...'ABCDEFG'])), rep = seq(9).map((j) => [j, a.lastIndexOf(a[j], j - 1)]).filter(([j, i]) => j && i >= 0), soon = rep.filter(([j, i]) => j - i <= 3), far = rep.filter(([j, i]) => j - i > 3); if (soon.length !== 1 || !far.length || soon[0][0] - soon[0][1] < 2) return null; const [j, i] = soon[0];
            return { kind: 'trace', goal: 'Tap the song that comes back too soon.', say: 'A party rule: at least three others must play before a song may come back.', pic: { type: 'row', items: a.map((t) => ({ t, fill: 'sky' })), max: 40 }, path: [j], tempting: far[0][0], miss: { ...same(far.map((x) => x[0]), 'It comes back, but at least three others played in between.'), [i]: 'At this point nobody could complain yet.' }, no: 'This one is not among the three before it.', nudge: 'For each song, look at the three before it.', aha: `${a[j]} came back after ${j - i} places. Only the last three ever matter.` };
          },
          (r) => {
            const a = seq(7).map(() => r.pick([...'ABCD'])), back = a.map((x, j) => { const i = j ? a.lastIndexOf(x, j - 1) : -1; return i < 0 ? 'new' : j - i; }), nums = back.filter((x) => x !== 'new'), min = Math.min(...nums); if (nums.length !== 3 && nums.length !== 4 || min < 2 || Math.max(...nums) < 4 || most(a) < 3) return null;
            return { kind: 'fill', goal: 'How many places back did the same letter last come?', say: 'Write "new" if it has not come before.', pic: { type: 'grid', cells: [a.map((t) => ({ t, fill: 'sky' })), a.map(() => '')], side: ['letter', 'back'], max: 46 }, slots: seq(7).map((i) => 7 + i), want: Object.fromEntries(back.map((x, i) => [7 + i, x])), tray: ['new', 1, 2, 3, 4, 5, 6], reuse: true, no: 'Count the steps back to the nearest twin on the left.', nudge: 'The nearest twin counts, not the first one.', aha: `The closest twins are ${min} apart. One note for each letter was enough: where it last came.` };
          },
          { kind: 'choose', from: 'Ewa, payments', goal: 'What do you remember, so that one question is enough?', say: 'The same card and the same amount within the last 100 payments: then we ask the customer. Two million payments a day.', right: 'The last 100 in a set: one in, one out', wrong: [['All payments of today in a set', 'Coffee at nine, the same coffee at five, and we ask for no reason.'], ['The last 100 in a list, searched from the front', '100 looks for each payment. 200 million a day.'], ['Only the payment right before', 'There may be forty others in between.']],
            nudge: 'What may be forgotten when payment 101 arrives?', aha: 'A set that forgets: the new one goes in, the one from 100 ago goes out.' },
          { kind: 'trace', from: 'Hugo, review', goal: 'It misses a pair. Tap the guilty part.', say: 'k is 2. In 1, 2, 3, 4, 3 the 3 comes back after two places, and it still says false.', pic: { type: 'tokens', lines: ['const near = new Set()', 'for (let i = 0; i < n; i++) {', '  if (⟦has:near.has(a[i])⟧) return true', '  ⟦add:near.add(a[i])⟧', '  if (⟦big:near.size > k⟧)', '    near.delete(⟦del:a[i]⟧)', '}', 'return ⟦end:false⟧'] }, path: ['del'], tempting: 'big',
            miss: { has: 'Asking before adding is right.', add: 'Each one has to go in. Does it stay in?', big: 'k of them may stay. The test is right.', end: 'Nothing found means false. Right.' }, nudge: 'Who is in the set after the third round?', aha: 'It threw out the newest one. The oldest has to go, and that is a[i − k].' },
        ],
      },
      {
        term: 'Minimum Size Subarray Sum', idea: 'Find the shortest stretch in a row that reaches a total. Grow on the right until it is enough. Then drop on the left as long as it stays enough, and note the length each time.',
        formula: 'at most 2 × n steps', use: 'The shortest time for an amount of data, the fewest days for a distance, the smallest batch that fills a truck.',
        breaks: 'When the total is never reached, the starting value leaks out as an answer, often a huge number. Check for that case before you return.',
        steps: [
          (r) => {
            const a = seq(7).map(() => r.int(2, 14)), T = r.int(18, 28), ok = runs(7, (i, j) => add(a.slice(i, j + 1)) >= T); if (!ok.length) return null; const len = Math.min(...ok.map(([i, j]) => j - i + 1)), best = ok.filter(([i, j]) => j - i + 1 === len); if (best.length !== 1 || len < 2 || len > 3) return null; const want = span(...best[0]), vals = want.map((i) => a[i]);
            return { kind: 'mark', goal: `Mark the fewest days in a row that make ${T} km or more.`, say: 'Kilometres walked on each day of a holiday.', pic: { type: 'row', items: a.map((n) => ({ n, t: String(n) })), bars: true }, want, fills: ['butter'], miss: { ...same(seq(7), 'The shortest stretch does without this day.'), ...same(want, 'The shortest stretch needs this day.') }, nudge: 'Look at the neighbours of the long days.', aha: `${vals.join(' + ')} = ${add(vals)}. Fewer days in a row never reach ${T}.` };
          },
          (r) => {
            const n = r.int(5, 6), a = seq(n).map(() => r.int(1, 9)), T = r.int(12, 24), sum = add(a); if (add(a.slice(0, n - 1)) >= T || sum < T) return null; let d = 0; while (add(a.slice(d + 1)) >= T) d++; if (d < 1 || d > 3) return null;
            return { kind: 'pad', goal: `Drop from the left, but keep at least ${T}. How many can go?`, say: `The last one came in on the right, and now the stretch makes ${sum}.`, pic: { type: 'row', items: a.map((t, i) => ({ t: String(t), fill: i === n - 1 ? 'butter' : 'sky' })), max: 52 }, answer: d, traps: clean(d, [[d + 1, `Then only ${add(a.slice(d + 1))} is left.`], [n - d, 'So many stay. How many go?'], [d - 1, `One more can go, and ${add(a.slice(d))} is still left.`]]), nudge: 'Take them off one by one and keep the sum.', aha: `${sum} went down to ${add(a.slice(d))}, still at least ${T}. Now the right edge moves on again.` };
          },
          { kind: 'choose', from: 'Anouk, network', goal: 'How do you find the shortest such time?', say: 'When did a full gigabyte go through in the fewest minutes in a row? I have the traffic of 600,000 minutes.', right: 'Grow on the right until enough, then shrink on the left', wrong: [['Take the busiest minutes until it is enough', 'They may lie days apart. We want minutes in a row.'], ['Check every start with every end', '180 billion stretches. That takes longer than the gigabyte did.'], ['Cut the time into blocks of ten minutes and compare them', 'The best stretch may lie across two blocks.']],
            nudge: 'Once it is enough, what can you give away?', aha: 'Each minute comes in once and goes out once: 1.2 million steps, not 180 billion.' },
          { kind: 'choose', from: 'Matteo, review', goal: 'For which list is its answer too long?', say: 'Grow on the right until the sum is 10 or more. Then note the length and drop from the left, as long as it still is.', right: '[8, −6, 9, 2]', wrong: [['[1, 1, 12, 1]', 'It ends with the 12 alone. Length 1, and that is right.'], ['[3, 3, 3]', 'Never 10, so it finds no stretch. That is right.'], ['[9, 1, 9, 1]', 'Two are enough, and it finds two.']],
            nudge: 'The trick trusts that dropping something makes the sum smaller.', aha: 'It says 3, yet 9 + 2 is enough. A minus hides a short stretch behind a low sum.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Tight Window: frames of fixed or smallest size, and what you may forget while they move.
(() => {
  const seq = (n) => [...Array(n).keys()], up = (a, b) => a - b, span = (a, b) => seq(b - a + 1).map((i) => a + i);
  const same = (ids, why) => Object.fromEntries(ids.map((i) => [i, why]));
  const clean = (answer, traps) => traps.filter(([n], i) => n !== answer && n >= 0 && traps.findIndex(([m]) => m === n) === i);
  const count = (a, x) => a.filter((y) => y === x).length;
  const holds = (a, l, r, need) => need.every((x) => a.slice(l, r + 1).includes(x));
  const lit = (a, k) => { let best = 0; for (let i = 0; i < a.length; i++) for (let j = i; j < a.length; j++) if (count(a.slice(i, j + 1), 0) <= k) best = Math.max(best, j - i + 1); return best; };
  ODD.set({
    id: 'tightwindow',
    ideas: [
      {
        term: 'Permutation in String', idea: 'Does a text contain the letters of a word side by side, in any order? Slide a window as long as the word along the text. One letter comes in, one goes out, and you compare the counts.',
        formula: 'same counts = match', use: 'Spotting a mix of events in a row, whatever their order: a fraud pattern, a set of key presses, an order on a belt.',
        breaks: 'It misses a match at the very end. Compare once more after the last letter has come in.',
        steps: [
          (r) => {
            const names = { crate: 'crates', jug: 'jugs', egg: 'eggs', candle: 'candles', cup: 'cups', bell: 'bells', key: 'keys', book: 'books' }, [x, y, z] = r.sample(Object.keys(names), 3), a = seq(9).map(() => r.pick([x, x, y, z])), fits = seq(6).filter((i) => { const w = a.slice(i, i + 4); return count(w, x) === 2 && count(w, y) === 1 && count(w, z) === 1; }); if (fits.length !== 1) return null; const at = fits[0];
            return { kind: 'trace', goal: 'Tap the first of the four that fill the box.', say: `One box: two ${names[x]}, one ${y} and one ${z}. They must stand side by side, in any order.`, pic: { type: 'row', items: a.map((art) => ({ art })), max: 40 }, path: [at], looks: [{}, { fills: same(span(at, at + 3), 'sage') }], tempting: at === 0 ? 1 : at - 1, miss: same([6, 7, 8].filter((i) => i !== at), 'Fewer than four stand from there on.'), no: 'The four from there on are not the right mix.', nudge: 'Count what lies in each group of four.', aha: 'The order inside does not matter. Only the counts have to fit.' };
          },
          (r) => {
            const a = seq(6).map(() => r.pick([...'ABC'])), abc = [...'ABC'], c = [0, 1, 2].map((s) => abc.map((x) => count(a.slice(s, s + 4), x))); if (a[0] === a[4] || a[1] === a[5] || new Set(a.slice(0, 4)).size < 3) return null;
            return { kind: 'fill', goal: 'Count what is in the window after each step.', say: `The row is ${a.join(' ')}. The window covers four letters and moves one to the right, twice.`, pic: { type: 'grid', cells: [c[0].map((t) => ({ t: String(t), fill: 'sky' })), ['', '', ''], ['', '', '']], head: abc, side: ['start', 'step 1', 'step 2'], max: 60 }, slots: seq(6).map((i) => 3 + i), want: Object.fromEntries([...c[1], ...c[2]].map((x, i) => [3 + i, x])), tray: [0, 1, 2, 3, 4], reuse: true, miss: Object.fromEntries(seq(6).map((i) => [3 + i, i < 3 ? `${a[0]} goes out, ${a[4]} comes in. The rest stays.` : `${a[1]} goes out, ${a[5]} comes in. The rest stays.`])), no: 'At each step only two letters change their count.', nudge: 'One goes out on the left, one comes in on the right.', aha: 'Two counts change at each step. There is no need to count the whole window again.' };
          },
          { kind: 'choose', from: 'Nadia, fraud team', goal: 'How do you find it in five million clicks?', say: 'Four clicks in a row: one login, two resets, one payment, in any order. That is how the thieves do it.', right: 'Slide a window of 4 along and compare the counts', wrong: [['Write down every order and search for each of them', '12 orders today. For a pattern of ten clicks it can be millions.'], ['Sort the clicks by kind and look there', 'Sorted, nobody stands next to their old neighbour any more.'], ['Check that all three kinds occur somewhere', 'Somewhere is not in a row. They always occur somewhere.']],
            nudge: 'The order inside does not matter. What does?', aha: 'One click in, one out, compare the counts: five million small steps.' },
          (r) => { const n = r.int(10, 90) * 10, m = r.int(4, 12), x = n - m + 1; return { kind: 'pad', from: 'Femi, review', goal: 'At how many places can the window stand?', say: `The log has ${n} clicks, and the window covers ${m} of them. It moves on by one each time.`, answer: x, traps: clean(x, [[n - m, 'So often it moves. But it also stands somewhere before the first move.'], [n, 'At the end it would hang over the edge.'], [Math.floor(n / m), 'So many fit side by side. But it moves on by one.']]), nudge: 'Try it with 5 clicks and a window of 4.', aha: `${n} − ${m} + 1 = ${x}. There is always one more place than there are moves.` }; },
        ],
      },
      {
        term: 'Minimum Window Substring', idea: 'Find the shortest stretch that holds everything on a list, with whatever lies between. Grow on the right until all is in. Tighten on the left until something would be lost. Note it, let one go, grow again.',
        formula: 'each letter enters once and leaves once', use: 'The shortest passage of a text with all the search words in it, the shortest stretch of a day with every kind of event.',
        breaks: 'The list asks for two of a kind, and the code is happy with one. Count how many of each are needed, not only which ones.',
        steps: [
          (r) => {
            const need = ['bread', 'key', 'flower'], a = seq(9).map(() => r.pick([...need, 'house', 'tree'])), ok = []; for (let i = 0; i < 9; i++) for (let j = i; j < 9; j++) if (holds(a, i, j, need)) ok.push([i, j]); if (!ok.length) return null; const len = Math.min(...ok.map(([i, j]) => j - i + 1)), best = ok.filter(([i, j]) => j - i + 1 === len); if (best.length !== 1 || len < 4 || len > 5 || ok.length < 5) return null; const want = span(...best[0]);
            return { kind: 'mark', goal: 'Mark the shortest walk past bread, a key and a flower.', say: 'A street seen from above. Mark the whole walk, from the first door you pass to the last.', pic: { type: 'row', items: a.map((art) => ({ art })), max: 40 }, want, fills: ['butter'], miss: { ...same(seq(9), 'The shortest walk does without this door.'), ...same(want, 'The shortest walk goes past this door.') }, nudge: 'Find a place where all three are close together.', aha: `${len} doors in all. What lies in between does no harm, as long as all three are there.` };
          },
          (r) => {
            const need = [...'ABC'], a = seq(9).map(() => r.pick([...need, ...need, 'X'])), next = (l, from) => { for (let j = from; j < 9; j++) if (holds(a, l, j, need)) return j; return -1; }, tight = (l, j) => { while (holds(a, l + 1, j, need)) l++; return l; };
            const r0 = next(0, 0); if (r0 < 0) return null; const l0 = tight(0, r0), r1 = next(l0 + 1, r0); if (r1 < 0 || r1 === r0) return null; const l1 = tight(l0 + 1, r1), path = [r0, l0, r1, l1]; if (new Set(path).size < 4 || l0 < 1 || l1 === l0 + 1) return null;
            const asks = ['Go right from the start until A, B and C are all in. Tap that place.', 'Now tighten from the left. Which is the first letter that has to stay?', `Let that ${a[l0]} go. How far to the right until all three are in again?`, 'Tighten once more. Which letter has to stay now?'], look = (f, t, fill) => ({ fills: same(span(f, t), fill), dims: seq(9).filter((i) => i < f || i > t) });
            return { kind: 'trace', goal: 'The smallest stretch with A, B and C. Tap as asked.', say: asks[0], asks, pic: { type: 'row', items: a.map((t) => ({ t })), max: 42 }, path, tempting: r0 - 1, looks: [{}, look(0, r0, 'sky'), look(l0, r0, 'butter'), look(l0 + 1, r1, 'sky'), look(l1, r1, 'sage')], whys: ['Go to the first place where none of the three is missing.', 'A letter can go if another one like it follows inside, or if it is an X.', `Without that ${a[l0]} one is missing. Go to the next ${a[l0]}.`, 'A letter can go if another one like it follows inside, or if it is an X.'], nudge: 'Right edge: until it is enough. Left edge: until it hurts.', aha: `First ${r0 - l0 + 1} long, then ${r1 - l1 + 1}. You note the length each time before you let one go.` };
          },
          { kind: 'choose', from: 'Hana, operations', goal: 'How do you find the shortest time span?', say: 'When did all 12 servers report within the shortest time? The log has 900,000 lines, in order of time.', right: 'Grow until all 12 are in, then tighten from the left', wrong: [['Grow until all 12 are in, and that is the answer', 'That is the first span, not the shortest.'], ['Slide a window of 12 lines along the log', 'Only good if no server speaks twice in between.'], ['Take the last report of each server and measure from there', 'One span, at the end of the log. The shortest may be at noon.']],
            nudge: 'A chatty server may report ten times in between.', aha: 'Enough, tighten, note it, let one go, grow again. Each line comes in once and goes out once.' },
          { kind: 'trace', from: 'Tariq, review', goal: 'It is happy with AA. Tap the guilty part.', say: 'The window needs one A and one B, so kinds is 2.', pic: { type: 'tokens', lines: ['while (r < n) {', '  const c = s[r++]', '  ⟦add:count[c]++⟧', '  if (count[c] ⟦eq:>=⟧ need[c]) ⟦hv:have++⟧', '  while (have ⟦all:===⟧ kinds) {', '    note(l, r)', '    ⟦drop:letGo(s[l++])⟧', '  }', '}'] }, path: ['eq'], tempting: 'all',
            miss: { add: 'Each letter that comes in is counted. Right.', hv: 'One more kind is complete. But how often may that be said of A?', all: 'When all kinds are complete, the window is good. Right.', drop: 'The letter on the left goes out. Right.' }, nudge: 'What is have after the first A, and after the second?', aha: '>= says yes to the second A as well. A kind becomes complete once, when the count is equal.' },
        ],
      },
      {
        term: 'Sliding Window Maximum', idea: 'The largest of the last k, at every step. Keep a list of those who can still win: a new one strikes off all smaller ones at the back. The front is the largest. Who is too old leaves at the front.',
        formula: 'about n steps, whatever the width k', use: 'The highest load, price or temperature of the last minutes, live, on a stream that never ends.',
        breaks: 'The largest stays on the screen for too long, because nobody can tell how old it is. Keep places in the list, not values.',
        steps: [
          (r) => {
            const a = r.sample(seq(16).map((i) => i + 2), 6), x = a[5], out = seq(5).filter((i) => a[i] < x), gone = seq(5).filter((i) => a.slice(i + 1).some((y) => y > a[i])); if (out.length < 2 || out.length > 4 || String(out) !== String(gone)) return null;
            return { kind: 'mark', goal: 'Who can never be the tallest in view again?', say: `Whoever came first leaves the view first. The ${x} on the right is new and stays longest.`, pic: { type: 'row', items: a.map((n, i) => ({ n, t: String(n), fill: i === 5 ? 'butter' : 'sky' })), bars: true }, touch: seq(5), want: out, fills: ['rose'], miss: Object.fromEntries(a.map((y, i) => [i, y < x ? `The ${x} is taller and stays longer.` : `Taller than ${x}, and than all who came after. This one still counts.`])), nudge: 'Who is smaller and also leaves sooner?', aha: 'Smaller and gone sooner: forget them at once. Only the others can still be the tallest.' };
          },
          (r) => {
            const a = r.sample(seq(18).map((i) => i + 2), 6), list = [], path = [], by = [], states = []; let twice = false; a.forEach((x, j) => { let n = 0; while (list.length && a[list[list.length - 1]] < x) { states.push({ list: list.slice(), j }); path.push(list.pop()); by.push(j); n++; } if (n > 1) twice = true; list.push(j); }); if (!twice || path.length < 3 || path.length > 4) return null;
            const asks = by.map((j) => `The ${a[j]} arrives. Who is now last on the list, and smaller?`), look = (on, j) => ({ fills: { ...same(on, 'sky'), ...(j === null ? {} : { [j]: 'butter' }) }, dims: seq(6).filter((i) => !on.includes(i) && i !== j) }), first = path[0];
            return { kind: 'trace', goal: 'Strike off, from the back, whoever can never be tallest again.', say: asks[0], asks, pic: { type: 'row', items: a.map((n) => ({ n, t: String(n) })), bars: true }, path, tempting: by[0], looks: [...states.map((s) => look(s.list, s.j)), look(list, null)], whys: by.map((j, k) => `The list is blue. Its last one, the ${a[path[k]]}, is smaller than ${a[j]} and goes first.`), miss: {}, nudge: 'Start next to the new one and go left.', aha: `${path.length} strikes for 6 arrivals. Nobody is struck off twice, so it stays cheap.`, touch: seq(6), ...(first === by[0] ? { tempting: undefined } : {}) };
          },
          { kind: 'choose', from: 'Selma, dashboards', goal: 'What do you keep for each server?', say: 'I show the highest load of the last 300 seconds, new every second, for 2,000 servers.', right: 'A list of readings that can still become the highest', wrong: [['The highest reading only', 'And when it is 300 seconds old and drops out? Who is next?'], ['All 300 readings, and look through every one each second', '600,000 looks a second. The dashboard becomes the load.'], ['All 300 readings, sorted again each second', 'Sorting costs even more than looking.']],
            nudge: 'Which old readings can never win again?', aha: 'A new high wipes the smaller ones off the list. The front is always the answer.' },
          { kind: 'choose', from: 'Olu, review', goal: 'When does the front of the list have to go?', say: 'The list holds places, not values. The window covers k places, and the last of them is i.', pic: { type: 'code', lines: ['if (...) list.shift()', 'show(a[list[0]])'] }, mono: true, right: 'list[0] <= i - k', wrong: [['list[0] < i - k', 'One step too late. The window begins at place i − k + 1.'], ['list.length > k', 'A short list can have somebody too old at the front as well.'], ['a[list[0]] < a[i]', 'That is about size, and it is settled at the back.']],
            nudge: 'Take k = 3 and i = 5. Which places are in view?', aha: 'With k = 3 and i = 5, place 2 has to go. That is i − k.' },
        ],
      },
      {
        term: 'Find K Closest Elements', idea: 'In a sorted row the k numbers nearest to x always stand side by side. So only the two ends of the group are ever in question: whichever is farther from x has to go.',
        formula: 'compare x − left end with right end − x', use: 'Photos around a moment, prices around a budget, stops around a position: whenever the data is sorted and you want the neighbourhood.',
        breaks: 'It takes the same number from both sides. Near the start or the end of the row, or in a crowded spot, the nearest ones may all lie on one side.',
        steps: [
          (r) => {
            const a = r.sample(seq(60).map((i) => i + 2), 9).sort(up), x = r.int(10, 55), by = a.map((v) => [Math.abs(v - x), v]).sort((p, q) => p[0] - q[0]); if (a.includes(x) || by[2][0] === by[3][0]) return null; const near = by.slice(0, 3).map((p) => p[1]).sort(up), at = a.indexOf(near[0]); if (at < 1) return null;
            return { kind: 'dial', goal: 'Slide the frame over the three nearest stops.', say: `You stand at kilometre ${x}. The numbers are the bus stops along the road.`, frames: seq(7).map((s) => ({ type: 'row', items: a.map((t, i) => (i >= s && i < s + 3 ? { t: String(t), fill: 'butter' } : { t: String(t) })), max: 40 })), start: 0, want: at, low: 'The next stop on the right is nearer than the first one in the frame.', high: 'The stop on the left of the frame is nearer than the last one in it.', ends: ['west', 'east'], nudge: 'Compare the stop you would lose with the one you would win.', aha: `${near[0]}, ${near[1]} and ${near[2]}. The nearest ones always stand side by side.` };
          },
          (r) => {
            const a = r.sample(seq(50).map((i) => i + 2), 7).sort(up), x = r.int(12, 42); if (a.includes(x)) return null; let l = 0, h = 6; const path = [], whys = [], other = []; while (h - l > 2) { const p = Math.abs(a[l] - x), q = Math.abs(a[h] - x); if (p === q) return null; whys.push(`From ${x} it is ${p} to ${a[l]} and ${q} to ${a[h]}. The farther one goes.`); if (p > q) { path.push(l); other.push(h); l++; } else { path.push(h); other.push(l); h--; } } if (l < 1 || h > 5) return null;
            return { kind: 'trace', goal: `Nearest to ${x}: strike off the farther end until three are left.`, say: 'The row is sorted. One hand at each end.', pic: { type: 'row', items: a.map((t) => ({ t: String(t), fill: 'sky' })), max: 48 }, path, tempting: other[0], whys, looks: seq(5).map((k) => ({ dims: path.slice(0, k), ...(k === 4 ? { fills: same(span(l, h), 'sage') } : {}) })), nudge: 'Only one of the two ends can be the farthest.', aha: `${a[l]}, ${a[l + 1]} and ${a[h]} are left. There were never more than two to compare.` };
          },
          { kind: 'choose', from: 'Ksenia, photo app', goal: 'What is the quickest way?', say: 'Three million photos, sorted by time. Somebody taps a moment: show the 20 photos closest to it.', right: 'Jump to the moment, then take the nearer side 20 times', wrong: [['Strike off the farther end until 20 are left', 'Right, after 2,999,980 strikes.'], ['Show 10 from before and 10 from after', 'At the start of a holiday there may be nothing before.'], ['Sort all the photos by how far they are from that moment', 'Three million sorted, for 20 on the screen.']],
            nudge: 'They stand side by side. Where do you have to look?', aha: 'Some 22 halvings to find the moment, then 20 small steps to the side.' },
          (r) => {
            const x = r.int(20, 60), [p, q, d] = r.sample(seq(9).map((i) => i + 1), 3).sort(up), L = x - d, R = x + d, ins = [x + (r.chance(0.5) ? p : -p), x + (r.chance(0.5) ? q : -q)], a = [...ins, L, R, L - r.int(1, 6), R + r.int(1, 6)].sort(up), want = seq(6).filter((i) => ins.includes(a[i]) || a[i] === L); if (d < 4) return null;
            return { kind: 'mark', from: 'Arjun, test team', goal: `Which three are nearest to ${x}?`, say: 'The rule says: on a tie, the smaller number wins.', pic: { type: 'row', items: a.map((t) => ({ t: String(t), fill: 'sky' })), max: 54 }, want, fills: ['butter'], tempting: seq(6).filter((i) => ins.includes(a[i]) || a[i] === R), miss: Object.fromEntries(a.map((v, i) => [i, v === R ? `As far away as ${L}, and on a tie the smaller one wins.` : v === L ? `As far away as ${R}. Who wins a tie?` : ins.includes(v) ? `Only ${Math.abs(v - x)} away. That is near.` : `${Math.abs(v - x)} away. Three others are nearer.`])), nudge: 'Two of them are equally far away.', aha: `${L} and ${R} are both ${d} away. Write such a rule down, or two phones will disagree.` };
          },
        ],
      },
      {
        term: 'Max Consecutive Ones III', idea: 'The longest run of ones when k zeros may be repaired. Slide a window and count the zeros inside. The right edge takes in, and when there are too many zeros, the left edge lets go until it fits again.',
        formula: 'one pass, one counter', use: 'Uptime with a few forgiven failures, a signal with short drops, a run of good frames with some bad ones in it.',
        breaks: 'It goes wrong at the edges: k = 0, a row without zeros, or fewer zeros than repairs. Test those three first.',
        steps: [
          (r) => {
            const a = seq(9).map(() => (r.chance(0.6) ? 1 : 0)), off = seq(9).filter((i) => !a[i]); if (off.length < 3 || off.length > 4) return null; const side = (i, s) => { let n = 0; for (let j = i + s; a[j] === 1; j += s) n++; return n; }, got = off.map((i) => side(i, -1) + side(i, 1) + 1), top = Math.max(...got), at = off[got.indexOf(top)]; if (got.filter((x) => x === top).length > 1 || !side(at, -1) || !side(at, 1) || top < 4) return null;
            return { kind: 'trace', goal: 'One spare bulb. Where does it give the longest lit stretch?', say: 'Lights over the yard. Some of them have given up.', pic: { type: 'row', items: a.map((x) => ({ art: x ? 'bulb' : 'bulboff' })), max: 42 }, path: [at], tempting: off.find((i) => i !== at), looks: [{}, { arts: { [at]: 'bulb' }, fills: same(span(at - side(at, -1), at + side(at, 1)), 'butter') }], miss: { ...same(seq(9).filter((i) => a[i]), 'That one still works.'), ...Object.fromEntries(off.filter((i) => i !== at).map((i) => [i, `Lit in a row then: ${side(i, -1) + side(i, 1) + 1}. Another place gives more.`])) }, nudge: 'How many are lit on its left, and how many on its right?', aha: `${top} in a row, because the new bulb joins two lit stretches.` };
          },
          (r) => {
            const a = seq(10).map(() => (r.chance(0.55) ? 1 : 0)), ans = lit(a, 2); if (count(a, 0) < 4 || ans < 5 || ans > 8 || lit(a, 0) + 2 === ans) return null;
            return { kind: 'pad', goal: 'Two spare bulbs. How long can the lit stretch get?', say: 'You may put them wherever they help most.', pic: { type: 'row', items: a.map((x) => ({ art: x ? 'bulb' : 'bulboff' })), max: 38 }, answer: ans, traps: clean(ans, [[lit(a, 0) + 2, 'A new bulb also joins what is lit on its other side.'], [lit(a, 1), 'That is as far as one bulb gets you.'], [count(a, 1) + 2, 'Some dark ones stay dark, and they cut the row.']]), nudge: 'Move a window along and never let a third dark one in.', aha: `${ans} in a row. Count the dark ones inside the window: two are fine, a third is not.` };
          },
          { kind: 'choose', from: 'Malik, habit app', goal: 'What is the longest streak, put so that one pass finds it?', say: 'Up to 3 missed days are forgiven, wherever they help most. Some people have ten years of days in the app.', right: 'The longest stretch with at most 3 missed days in it', wrong: [['The longest streak without a gap, plus 3', 'A forgiven day joins two streaks. That can bring weeks.'], ['The streak you get by forgiving the first 3 gaps', 'Spent in January, needed in May.'], ['The best result of all the ways to choose 3 missed days', 'True, but with 1,000 missed days that is 166 million ways.']],
            nudge: 'Never mind which days. What must be true of the stretch?', aha: 'Nothing gets repaired. You only ask how many gaps a stretch holds.' },
          { kind: 'trace', from: 'Brigid, review', goal: 'It says 4, but 3 is right. Tap why.', say: 'a is 1, 0, 1, 0, 1 and k is 1. In the end there are two zeros in the window.', pic: { type: 'tokens', lines: ['let l = 0, zeros = 0, best = 0', 'for (let r = 0; r < n; r++) {', '  if (⟦in:a[r]⟧ === 0) zeros++', '  while (⟦chk:zeros > k⟧) {', '    if (⟦who:a[r]⟧ === 0) zeros--', '    ⟦step:l++⟧', '  }', '  best = Math.max(best, ⟦len:r - l + 1⟧)', '}'] }, path: ['who'], tempting: 'len',
            miss: { in: 'The right edge brings in a[r]. Right.', chk: 'More than k is too many. Right.', step: 'The left edge moves on by one. Right.', len: 'That is the length from l to r. Right.' }, nudge: 'Which one goes out when the left edge moves?', aha: 'The one that goes out stands at l, not at r. The code must look at a[l].' },
        ],
      },
    ],
  });
})();
})();
