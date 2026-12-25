// Quick Pick
(() => {
// Lemonade: walk along once, carry one or two numbers, and know when that is enough.
(() => {
  const seq = (n) => [...Array(n).keys()], sum = (a) => a.reduce((x, y) => x + y, 0), sg = (x) => (x > 0 ? `+${x}` : x < 0 ? `−${-x}` : '0'), mi = (x) => (x < 0 ? `−${-x}` : String(x));
  const some = (r, n, lo, hi) => seq(n).map(() => { let x = 0; while (!x) x = r.int(lo, hi); return x; });
  const trayOf = (want, more, m = 8) => { const w = [...new Set(want)]; return [...w, ...[...new Set(more)].filter((x) => !w.includes(x))].slice(0, Math.max(m, w.length)).sort((a, b) => a - b); };
  const clean = (ans, traps) => traps.filter(([n], i) => n !== ans && traps.findIndex((t) => t[0] === n) === i);
  const eager = (c, n) => [...c].sort((a, b) => b - a).reduce((s, x) => { s.k += Math.floor(s.n / x); s.n %= x; return s; }, { n, k: 0 }).k, fewest = (c, n) => { const d = [0]; for (let i = 1; i <= n; i++) d.push(1 + Math.min(...c.map((x) => (x <= i ? d[i - x] : Infinity)))); return d[n]; };
  const hops = (h) => { const d = [0]; for (let i = 1; i < h.length; i++) d.push(1 + Math.min(...seq(i).map((j) => (j + h[j] >= i ? d[j] : Infinity)))); return d; };
  ODD.set({
    id: 'lemonade',
    ideas: [
      {
        term: 'Lemonade Change', idea: 'Give change so that you can still give change later. A small note fits into every gap, a large one only into some. So pay back with the largest notes that fit, and keep the small ones. No looking ahead is needed.',
        formula: 'n guests, one count for each note', use: 'Handing out anything that comes in sizes: rooms, parcels, blocks of memory. Use up what is hard to place, and keep what fits everywhere.',
        breaks: 'There is enough money in the till, and still no change. Count the notes of each size, not what they add up to.',
        steps: [
          (r) => {
            const a = r.shuffle([...Array(r.int(1, 2)).fill(10), ...Array(r.int(3, 4)).fill(5), ...(r.chance(0.4) ? [20] : [])]);
            return { kind: 'mark', goal: 'Give back 15, with as few notes as you can.', say: 'A ride in the cable car costs 5, and this guest pays with a 20. Here is your till.', pic: { type: 'row', items: a.map((t) => ({ t: String(t), fill: t === 5 ? 'sage' : t === 10 ? 'sky' : 'lilac' })), max: 60 }, rule: { name: 'sum', values: a, want: 15, count: true }, fills: ['butter'], nudge: 'Which note will be of less use to you later on?', aha: 'The 10 goes first: it only helps against a 20. A 5 helps against everything.' };
          },
          (r) => {
            const q = [5, 5, ...seq(6).map(() => r.pick([5, 10, 10, 20]))]; let five = 0, ten = 0, stuck = -1; q.forEach((x, i) => { if (stuck >= 0) return; if (x === 5) five++; else if (x === 10) { if (five) { five--; ten++; } else stuck = i; } else if (ten && five) { ten--; five--; } else if (five > 2) five -= 3; else stuck = i; }); const lure = q.findIndex((x, i) => x > 5 && i !== stuck); if (stuck < 4 || lure < 0) return null;
            return { kind: 'trace', goal: 'Tap the first guest who cannot get the right change.', say: 'A ride costs 5. The till is empty in the morning. They come from the left, and each pays with the note shown.', pic: { type: 'row', items: q.map((t) => ({ t: String(t), fill: t === 5 ? 'sage' : t === 10 ? 'sky' : 'lilac' })), max: 44 }, path: [stuck], tempting: lure, miss: Object.fromEntries(seq(8).map((i) => [i, i < stuck ? 'For that one you still had the right change.' : 'Somebody further left is already waiting for change.'])), nudge: 'Keep two numbers in your head: how many fives, how many tens.', aha: `Guest ${stuck + 1}. Two small counts were enough, and the 10 always goes first.` };
          },
          { kind: 'choose', from: 'Moussa, car park', goal: 'Which coins should it hand out first?', say: 'The machine takes and gives coins of 1, 2 and 5. By noon the small ones are gone, and 900 drivers a day want exact change.', right: 'The largest ones that still fit', wrong: [['The smallest ones, they block up the machine', 'That is why they are gone by noon.'], ['The kind it has most of at that moment', 'In the morning that is the small ones. So by noon they are gone.'], ['The ones that came in last', 'Then luck decides. Some days noon comes at ten.']], nudge: 'Which coin can stand in for the others, and which cannot?', aha: 'Two ones can replace a 2, but a 2 can never replace a 1. Spend the 2 first.' },
          (r) => {
            const pool = r.shuffle([[[1, 3, 4], 6], [[1, 4, 5], 8], [[1, 5, 8], 10], [[1, 7, 10], 14], [[1, 6, 9], 12], [[1, 2, 5], 9], [[1, 5, 10], 15], [[1, 2, 4], 7], [[1, 3, 9], 12], [[1, 4, 8], 13], [[1, 5, 6], 10], [[1, 2, 6], 9]]), test = ([c, n]) => eager(c, n) > fewest(c, n), k = r.int(2, 4), all = r.shuffle([...pool.filter(test).slice(0, k), ...pool.filter((x) => !test(x)).slice(0, 6 - k)]); if (all.length < 6) return null;
            return { kind: 'mark', from: 'Hedda, toll road', goal: 'Where does "largest first" need too many coins?', say: 'Each field: a sum, and the coins there are. You have plenty of every kind.', pic: { type: 'grid', cells: seq(3).map((i) => [0, 1].map((j) => `${all[2 * i + j][1]} with ${all[2 * i + j][0].join(', ')}`)), wide: 150, max: 60 }, want: seq(6).filter((i) => test(all[i])), fills: ['rose'], miss: Object.fromEntries(all.map(([c, n], i) => [i, test([c, n]) ? `Largest first takes ${eager(c, n)} coins, and ${fewest(c, n)} would do.` : `${fewest(c, n)} coins, and there is no shorter way.`])), nudge: 'Is there a shorter way without the largest coin?', aha: 'A large coin can leave an awkward rest. Test the set of coins before you trust the habit.' };
          },
        ],
      },
      {
        term: 'Jump Game', idea: 'Each place says how far you may jump at most. Can you reach the end? Do not plan a route. Walk along and keep one number, the farthest place you know you can reach. Every place on the way may push it farther.',
        formula: 'far = max(far, i + jump[i])', use: 'Yes or no questions about ranges that overlap: is there signal all the way, is there always somebody on call.',
        breaks: 'It gives up too early. The reach of the first place was taken for the whole answer: it grows on the way, so look again at every place.',
        steps: [
          (r) => {
            const h = seq(7).map(() => r.pick([0, 1, 1, 2, 2, 3])); let far = 0, stuck = -1; for (let i = 0; i < 6 && stuck < 0; i++) { far = Math.max(far, i + h[i]); if (far === i) stuck = i; } const zero = h.findIndex((x, i) => x === 0 && i < stuck); if (stuck < 3 || zero < 0) return null;
            return { kind: 'trace', goal: 'Hop to the right. Tap the stone that nobody gets past.', say: 'You start on the first stone. The number says how many stones farther on you can hop at most.', pic: { type: 'row', items: h.map(String), max: 50 }, path: [stuck], tempting: zero, no: 'You can get past that one, or you never get that far.', nudge: 'A 0 is no trouble if you can hop over it.', aha: `Stone ${stuck + 1}. No hop from the left goes farther, and it says 0 itself.` };
          },
          (r) => {
            const h = seq(6).map(() => r.int(0, 4)), far = []; h.forEach((x, i) => far.push(Math.max(i ? far[i - 1] : 0, i + x))); if (seq(5).some((i) => far[i] < i + 1) || far[5] > 8 || seq(5).filter((i) => i && i + h[i] < far[i - 1]).length < 1 || new Set(far).size < 3) return null;
            return { kind: 'fill', goal: 'Which is the farthest stone you know you can reach by then?', say: 'The stones are numbered on top, from 0. In the first row: how far you can hop from there at most. The reach may go past the last stone.', pic: { type: 'grid', head: seq(6).map(String), side: ['hop', 'reach'], cells: [h.map((t) => ({ t: String(t), fill: 'sky' })), h.map((_, i) => (i ? '' : { t: String(far[0]), fill: 'paper' }))], max: 54 }, slots: seq(5).map((i) => 7 + i), want: Object.fromEntries(seq(5).map((i) => [7 + i, far[i + 1]])), tray: trayOf(far.slice(1), [...h.map((x, i) => i + x), 1, 2, 3, 4, 5, 6], 7), reuse: true, no: 'Its own number plus its own hop, or the reach from before if that is more.', nudge: 'Does this stone take you any farther than the ones before it?', aha: `Reach ${far[5]}, and the last stone is number 5. You get there, and never planned one hop.` };
          },
          { kind: 'choose', from: 'Petra, drones', goal: 'Which check is both quick and right?', say: '40,000 charging masts in a row. Each one gives enough to fly so many masts farther, at most. Can a parcel get from the first mast to the last?', right: 'Walk along once and keep the farthest reach', wrong: [['Always fly as far as the charge allows', 'It may land on a mast that gives 0, and skip a good one on the way.'], ['Look whether any mast gives 0', 'A 0 does no harm if you can fly over it.'], ['Try every chain of flights until one of them arrives', 'Right, but not quick. Each mast multiplies the chains.']], nudge: 'Do you need the route, or a yes or no?', aha: '40,000 steps and one number. To know that it works, you need not know how.' },
          { kind: 'trace', from: 'Anders, review', goal: 'It says no for [2, 0, 1]. Tap the wrong question.', say: 'From place 0 one hop leads to the end.', pic: { type: 'tokens', lines: ['let far = ⟦init:0⟧', 'for (let i = 0; i < n; i++) {', '  if (⟦zero:hop[i] === 0⟧) return false', '  far = ⟦max:Math.max(far, i + hop[i])⟧', '}', 'return ⟦end:true⟧'] }, path: ['zero'], tempting: 'max', miss: { init: 'You start on place 0. Right.', max: 'The farthest reach so far. Right, but who ever asks for it?', end: 'If the loop gets through, the end was in reach. Right.' }, nudge: 'What happens in the round with i = 1?', aha: 'You can hop over a 0. The question is whether i lies beyond far: then nobody gets here.' },
        ],
      },
      {
        term: 'Jump Game II', idea: 'How few jumps does it take? Think in waves: everything one jump can reach, then everything two can reach. While you walk through one wave, note how far the next will go. A jump counts when a wave ends.',
        formula: 'n steps, no table', use: 'Fewest steps when every step covers a range: relays, refills, hand-overs. It is a search level by level, without a queue.',
        breaks: 'It counts a jump at every place it passes. The count goes up only when the current wave is used up.',
        steps: [
          (r) => {
            const h = seq(9).map(() => r.int(1, 4)), a = h[0], b = Math.max(...seq(a + 1).map((i) => i + h[i])); if (a < 2 || a > 3 || b > 7 || b - a < 2) return null;
            return { kind: 'mark', goal: 'Which roofs take the cat two jumps, because one is not enough?', say: 'It sits on the first roof. From a roof marked 3 it gets up to three roofs along the street, to the right.', pic: { type: 'row', items: h.map((t, i) => (i ? String(t) : { t: String(t), fill: 'butter' })), max: 40 }, touch: seq(8).map((i) => i + 1), want: seq(b - a).map((i) => a + 1 + i), fills: ['sage'], miss: Object.fromEntries(seq(9).map((i) => [i, i <= a ? 'It gets there with one jump.' : i <= b ? 'One jump first, and from there a second one lands here.' : 'Two jumps do not take it that far.'])), nudge: `Which of the next ${a} roofs takes it farthest?`, aha: `One jump: the next ${a} roofs. Two jumps: ${b - a} more. They come in waves.` };
          },
          (r) => {
            const h = [...seq(7).map(() => r.int(1, 3)), r.int(1, 3)], d = hops(h); if (d[7] < 3 || d[7] > 4 || h[0] === 3 || h.filter((x) => x === 1).length > 3) return null;
            return { kind: 'fill', goal: 'Under each stone: the fewest hops it takes to get there.', say: 'First row: how many stones farther on you can hop at most.', pic: { type: 'grid', cells: [h.map((t) => ({ t: String(t), fill: 'sky' })), h.map((_, i) => (i ? '' : { t: '0', fill: 'paper' }))], max: 44 }, slots: seq(7).map((i) => 9 + i), want: Object.fromEntries(seq(7).map((i) => [9 + i, d[i + 1]])), tray: seq(d[7] + 1).map((i) => i + 1), reuse: true, no: 'Which stone before it can hop this far, and how many hops did that one take?', nudge: 'A wave ends where the farthest hop out of the last wave lands.', aha: `${d[7]} hops to the last stone. You never chose a stone, you watched where each wave ends.` };
          },
          (r) => {
            const iv = seq(6).map((i) => { const s = i < 2 ? 0 : r.int(1, 14) * 5; return [s, Math.min(90, s + r.int(3, 8) * 5)]; }); if (new Set(iv.map(String)).size < 6 || iv.filter((x) => x[1] === 90).length < 1) return null;
            const full = (p) => { let t = 0; for (const [s, e] of p) { if (s > t || e <= t) return false; t = e; } return t === 90; }, list = r.shuffle(iv), sets = []; for (let m = 1; m < 64; m++) { const ids = seq(6).filter((i) => m >> i & 1).sort((a, b) => list[a][0] - list[b][0] || list[a][1] - list[b][1]); if (full(ids.map((i) => list[i]))) sets.push(ids); } sets.sort((a, b) => a.length - b.length); if (!sets.length || sets[0].length < 3 || (sets[1] && sets[1].length === sets[0].length)) return null; const p = sets[0], lure = seq(6).find((i) => list[i][0] === 0 && i !== p[0]); if (lure === undefined) return null;
            return { kind: 'trace', from: 'Leila, concert film', goal: `${p.length} videos cover minutes 0 to 90. Tap them in order.`, say: 'We have 200 phone videos of the evening, each of one part. I want as few cuts as possible. Try it with these six.', pic: { type: 'grid', cells: seq(3).map((i) => [0, 1].map((j) => `${list[2 * i + j][0]} to ${list[2 * i + j][1]}`)), wide: 150, max: 60 }, path: p, count: true, trail: 'sky', tempting: lure, no: 'With that one there is a gap, or you need more videos in the end.', nudge: 'Of those that have already begun, which one runs on longest?', aha: 'Of those already running, take the one that ends last. The waves again, now in minutes.' };
          },
          (r) => {
            const n = r.int(3, 5), h = seq(n).map(() => r.int(1, 3)), t = hops(h)[n - 1]; let c = 0, end = 0, far = 0; for (let i = 0; i < n; i++) { far = Math.max(far, i + h[i]); if (i === end) { c++; end = far; } } if (c !== t + 1) return null;
            return { kind: 'pad', from: 'Chidi, review', goal: 'What is in hops at the end?', say: `hop is [${h.join(', ')}] and n is ${n}. We want the fewest hops to the last place.`, pic: { type: 'code', lines: ['let hops = 0, end = 0, far = 0', 'for (let i = 0; i < n; i++) {', '  far = Math.max(far, i + hop[i])', '  if (i === end) {', '    hops++; end = far', '  }', '}'] }, answer: c, traps: clean(c, [[t, 'That many are needed. But play the very last round as well.'], [n, 'It does not count in every round, only when i meets end.']]), nudge: 'Write down i and end for each round, the last one too.', aha: `${t} would do. On the last place nobody has to hop any more: let i stop before it.` };
          },
        ],
      },
      {
        term: 'Jump Game VII', idea: 'A jump has a shortest and a longest length, and some places are blocked. Look back: a free place is good if any good place lies in the window behind it. Moving on by one place, the window changes only at its two ends.',
        formula: 'n steps, one count that slides', use: 'Not too soon and not too late: doses, watering, maintenance. Whenever a question is about everything between a and b steps back.',
        breaks: 'Places that are far too close count as well. A place enters the window only when the shortest jump reaches it.',
        steps: [
          (r) => {
            const lo = r.int(2, 3), hi = lo + r.int(2, 4), n = 9, bush = r.sample(seq(8).map((i) => i + 1), 3), want = seq(n).filter((i) => i >= lo && i <= hi && !bush.includes(i)); if (hi > 7 || want.length < 2 || !bush.some((b) => b >= lo && b <= hi)) return null;
            return { kind: 'mark', goal: 'Where can the rabbit land with its next jump?', say: `It jumps to the right, at least ${lo} places and at most ${hi}, and never into a thorn bush.`, pic: { type: 'row', items: seq(n).map((i) => (i === 0 ? { art: 'rabbit', t: '' } : bush.includes(i) ? { art: 'bush', t: '' } : '')), under: seq(n).map(String), max: 40 }, touch: seq(8).map((i) => i + 1), want, fills: ['sage'], miss: Object.fromEntries(seq(n).map((i) => [i, want.includes(i) ? 'Not too near, not too far, and no thorns.' : bush.includes(i) ? 'Thorns.' : i < lo ? `Too near. It cannot jump less than ${lo}.` : `Too far. It cannot jump more than ${hi}.`])), nudge: 'Where does the shortest jump land, where the longest?', aha: `From ${lo} to ${hi}: a window that moves along with the rabbit.` };
          },
          (r) => {
            const lo = r.int(2, 3), hi = lo + r.int(1, 2), n = 8, bush = r.sample(seq(6).map((i) => i + 1), 2), good = []; seq(n).forEach((i) => good.push(i === 0 || (!bush.includes(i) && seq(i).some((j) => good[j] && i - j >= lo && i - j <= hi)))); const slots = seq(n).filter((i) => i && !bush.includes(i)), yes = slots.filter((i) => good[i]).length; if (yes < 2 || slots.length - yes < 2 || !slots.some((i) => i > lo && !good[i])) return null;
            return { kind: 'fill', goal: 'Can the rabbit ever stand there? Write yes or no.', say: `Only to the right, ${lo} to ${hi} places at a time, as often as it likes.`, pic: { type: 'grid', head: seq(n).map(String), cells: [seq(n).map((i) => (i === 0 ? { art: 'rabbit', t: '' } : bush.includes(i) ? { art: 'bush', t: '' } : { t: ' ', fill: 'paper' })), seq(n).map((i) => (slots.includes(i) ? '' : { t: i ? 'no' : 'yes', fill: 'paper' }))], max: 44 }, slots: slots.map((i) => n + i), want: Object.fromEntries(slots.map((i) => [n + i, good[i] ? 'yes' : 'no'])), tray: ['yes', 'no'], reuse: true, no: `Look ${lo} to ${hi} places back. Is there a yes among them?`, nudge: 'Do not look ahead. Look back at what you already know.', aha: 'One yes in the window behind it is enough. Next place, and the window moves on by one.' };
          },
          { kind: 'choose', from: 'Ngozi, backups', goal: 'Which plan is right, with the least work?', say: 'The next backup starts 20 to 90 minutes after the last. Some minutes are blocked. Is there a chain to the last of 500,000 minutes?', right: 'Count the good minutes in a window that slides', wrong: [['For each minute, look at all 71 minutes behind it', 'Right, but 71 looks a minute. Most of them you did a minute ago.'], ['Always start again at the first free minute', 'That can lead to a blocked hour that a later start would have crossed.'], ['Always wait as long as you are allowed to', 'Then the next window may be blocked, and an earlier start had a way.']], nudge: 'One minute later: what is different about the window?', aha: 'One minute comes in, one drops out. 35 million looks become one million.' },
          (r) => {
            const lo = r.int(3, 20), hi = lo + r.int(4, 30), ans = hi - lo + 1;
            return { kind: 'pad', from: 'Ines, embedded', goal: 'How many places lie in the window behind one place?', say: `Jumps are ${lo} to ${hi} places long. For each place we look at every place such a jump could have come from.`, answer: ans, traps: clean(ans, [[hi - lo, 'Both ends count. Try it with jumps of 2 to 3.'], [hi, `The ones closer than ${lo} are not in the window.`], [lo, 'That is only the shortest jump.']]), nudge: 'Try it small: jumps of 2 to 3. How many places is that?', aha: `${hi} − ${lo} + 1 = ${ans}. Without the 1, a jump at one end of the window is never found.` };
          },
        ],
      },
      {
        term: 'Gas Station', idea: 'A ring of stops, each gives something and the way on costs something. Where can you start with an empty tank? Walk along. When the tank falls below zero, no stop since your start will do either. So start again right after the low point.',
        formula: 'n steps, one number in the tank', use: 'Rings with ups and downs: shifts round the clock, a battery over a day. One bad stretch rules out many starts together.',
        breaks: 'It works for a row and fails for a ring. The way from the last stop back to the first costs something as well: with n stops there are n ways on.',
        steps: [
          (r) => {
            const a = some(r, 7, -5, 5); let t = 0, dry = -1; a.forEach((x, i) => { t += x; if (t < 0 && dry < 0) dry = i; }); const lure = a.findIndex((x) => x < 0); if (dry < 3 || lure === dry || a[0] < 0 || seq(dry).some((i) => sum(a.slice(0, i + 1)) === 0)) return null;
            return { kind: 'trace', goal: 'You start at the left. Tap the stop after which the water runs out.', say: 'A walk round a lake, with an empty bottle. Each number: what the well gives, minus what the way on takes.', pic: { type: 'row', items: a.map(sg), max: 50 }, path: [dry], tempting: lure, miss: Object.fromEntries(seq(7).map((i) => [i, i < dry ? 'There the bottle still holds out.' : 'It ran out before that.'])), nudge: 'Keep one number: what is in the bottle now.', aha: `After stop ${dry + 1}. Starting at one of the stops before it would leave you no better off.` };
          },
          (r) => {
            const a = some(r, 6, -5, 6), T = sum(a), v = []; let t = 0, start = 0; a.forEach((x, i) => { t += x; if (t < 0) { v.push('dry'); t = 0; start = i + 1; } else v.push(String(t)); }); if (T < 0 || start < 2 || start > 4 || new Set(v).size > 6 || new Set(v).size < 4) return null; const nums = [...new Set(v.filter((x) => x !== 'dry').map(Number))], tray = trayOf(nums, [1, 2, 3, 4, 5, 6, 7], 6).map(String);
            return { kind: 'fill', goal: 'What is in the bottle after each stop?', say: 'Below zero? Write "dry", and begin again at the next stop with an empty bottle.', pic: { type: 'grid', head: seq(6).map((i) => String(i + 1)), cells: [a.map((x) => ({ t: sg(x), fill: 'sky' })), a.map(() => '')], max: 54 }, slots: seq(6).map((i) => 6 + i), want: Object.fromEntries(v.map((x, i) => [6 + i, x])), tray: [...tray, 'dry'], reuse: true, no: 'What was in the bottle before, plus this stop. After "dry" you begin with 0.', nudge: 'After "dry" the next stop begins with nothing.', aha: `Start at stop ${start + 1}. On the round path you get back there with ${mi(T)} in the bottle.` };
          },
          { kind: 'choose', from: 'Viktor, branches', goal: 'How do you find the opening week for each shop?', say: 'Our year goes round: some weeks bring money, some cost, and in all we end above zero. A shop opens with an empty till that must never go below zero. 20,000 shops.', right: 'Start over behind each week that takes the till below zero', wrong: [['Open in the week that brings the most money of all', 'The four worst weeks may come right behind it.'], ['Open right after the single worst week, whichever that is', 'Three bad weeks later on can weigh more than the worst one.'], ['Open at the start of the longest row of good weeks', 'Long is not rich. It may not pay for the deep hole behind it.']], nudge: 'It goes wrong in May. What do you know about a start in April?', aha: 'A week below zero rules out every start before it. Go through the year once, and you have it.' },
          (r) => {
            const k = r.int(2, 4), made = seq(60).map(() => some(r, 4, -6, 6)).filter((a) => a.some((x) => x > 0) && a.some((x) => x < 0)).map((a) => ({ t: a.map(sg).join('  '), s: sum(a), up: a[0] > 0 })), ok = made.filter((m) => m.s >= 0 && m.s < 3), bad = made.filter((m) => m.s < 0 && m.s > -4), all = r.shuffle([...ok.slice(0, k), ...bad.slice(0, 6 - k)]); if (all.length < 6 || ok.length < k || new Set(all.map((m) => m.t)).size < 6 || !ok.slice(0, k).some((m) => !m.up) || !bad.slice(0, 6 - k).some((m) => m.up)) return null;
            return { kind: 'mark', from: 'Solveig, trails', goal: 'Which round walks can be done at all?', say: 'Each field is one walk round, stop by stop. You choose the stop where you start with an empty bottle.', pic: { type: 'grid', cells: seq(3).map((i) => [all[2 * i].t, all[2 * i + 1].t]), wide: 150, max: 60 }, want: seq(6).filter((i) => all[i].s >= 0), fills: ['sage'], miss: Object.fromEntries(all.map((m, i) => [i, m.s >= 0 ? `Once round leaves ${m.s}. That is enough from the right start.` : `Once round leaves ${mi(m.s)}, wherever you start.`])), nudge: 'Do not look for the start yet. What is left after one round?', aha: 'If the round does not end below zero, some start works. Which one, the walk tells you.' };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Fair Share: take what is forced or best right now, and never go back. Five problems where that is enough.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const TINT = ['sky', 'rose', 'sage', 'butter', 'lilac', 'peach'];
  // Two camps speak in turn; each turn sends home the next one of the other camp.
  const play = (row) => {
    const n = row.length, here = row.map(() => true), moves = [];
    for (let at = 0; ; at = (at + 1) % n) {
      const left = [...new Set(row.filter((_, i) => here[i]))];
      if (left.length < 2) return { moves, winner: left[0] };
      if (!here[at]) continue;
      let j = (at + 1) % n; while (!here[j] || row[j] === row[at]) j = (j + 1) % n;
      here[j] = false; moves.push([at, j]);
    }
  };
  // The places after which a row can be cut so that no letter is on both sides.
  const cuts = (row) => { const out = []; let end = 0; row.forEach((c, i) => { end = Math.max(end, row.lastIndexOf(c)); if (i === end) out.push(i); }); return out; };
  // Smallest whole heights, each brighter lantern above its dimmer neighbour.
  const poles = (a) => { const h = a.map(() => 1); for (let i = 1; i < a.length; i++) if (a[i] > a[i - 1]) h[i] = h[i - 1] + 1; for (let i = a.length - 2; i >= 0; i--) if (a[i] > a[i + 1]) h[i] = Math.max(h[i], h[i + 1] + 1); return h; };

  ODD.set({
    id: 'fairshare',
    ideas: [
      {
        term: 'Hand of Straights', idea: 'Split cards into runs of k in a row. The lowest card that is left has nobody below it, so it must start a run. Take its run out, look for the new lowest, and go on. If a follower is missing, it can not be done.',
        formula: 'lowest one left = start of the next run', use: 'Shifts, numbered parts, blocks of days: begin where there is no choice, and let that decision make the next one.',
        breaks: 'It says yes to a group that can not be split. Check that each follower is really taken off the counts, as many times as there are starts.',
        steps: [
          (r) => {
            const b = r.int(3, 40), row = r.shuffle([b, b + 1, b + 1, b + 2, b + 2, b + 3]);
            const miss = Object.fromEntries(row.map((x, i) => [i, x === b ? `Who could stand before ${b}? Nobody has a lower bib.` : x === b + 3 ? `Who could come after ${b + 3}? Nobody has a higher bib.` : `${x} fits into two teams: from ${b} or from ${b + 1}.`]));
            return { kind: 'mark', from: 'Halina, relay race', goal: 'Which two runners have only one team they can join?', say: 'Teams of three, bibs in a row, such as 71, 72, 73. Everybody has to run.', pic: { type: 'row', items: row.map((t) => ({ art: 'runner', t: String(t) })), max: 60 }, want: [row.indexOf(b), row.indexOf(b + 3)].sort((x, y) => x - y), fills: ['butter'], miss, nudge: 'Who has nobody below, and who has nobody above?', aha: `${b} must start a team and ${b + 3} must end one. Begin at one end and nothing is left to guess.` };
          },
          (r) => {
            const b = r.int(1, 12), starts = [b, b + r.int(1, 2), 0]; starts[2] = starts[1] + r.int(1, 2); const pool = r.shuffle(starts.flatMap((s) => [s, s + 1, s + 2]));
            return { kind: 'fill', goal: 'Write the first bib of each team, lowest team first.', say: 'Nine runners, three teams, bibs in a row. Everybody runs.', pic: { type: 'group', way: 'down', pics: [{ type: 'row', items: pool.map((t) => ({ t: String(t), fill: 'sky' })), max: 40 }, { type: 'row', items: ['', '', ''], under: ['team 1', 'team 2', 'team 3'], max: 62, touch: true }] }, slots: [0, 1, 2], want: { 0: starts[0], 1: starts[1], 2: starts[2] }, tray: [...new Set(pool)].sort((x, y) => x - y), reuse: true, no: 'Take out the teams you have, then look for the lowest bib left.', nudge: 'Cross out a whole team before you look for the next one.', aha: `The lowest bib left always starts a team: ${starts.join(', then ')}. No trying, no going back.` };
          },
          (r) => {
            const s = [r.int(1, 4), r.int(1, 4), r.int(1, 4), r.int(0, 3), r.int(0, 2)], need = seq(5).map((i) => sum(s.slice(Math.max(0, i - 2), i + 1)));
            return { kind: 'pad', from: 'Tunde, on call', goal: 'How many people must start on Wednesday?', say: 'Each person is on call three days in a row. The rota begins on Monday. This is how many we need. Eighty more teams wait for theirs.', pic: { type: 'grid', cells: [need.map((t) => ({ t: String(t), fill: 'sky' }))], head: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], side: ['need'], max: 54 }, answer: s[2], traps: [[need[2], 'Some of them are still there from Monday and Tuesday.'], [need[2] - need[0], 'The people who began on Tuesday are still there too.']], nudge: 'Who is on call on Wednesday anyway?', aha: `From Monday and Tuesday ${need[1]} are still there. ${need[2]} − ${need[1]} = ${s[2]} must start. Always decide from the left.` };
          },
          { kind: 'mark', goal: 'Which groups can not be split into threes in a row?', say: 'Bibs again, teams of three. Nobody may be left standing.', pic: { type: 'grid', cells: [['1 2 2 3 3 4', '1 1 2 3 3 4'], ['2 3 4 5 6', '1 2 3 3 4 5'], ['1 2 3 4 5 5', '4 5 5 6 6 7']], wide: 150, max: 62 }, want: [1, 2, 4], fills: ['rose'], miss: { 0: 'It works: 1 2 3 and 2 3 4.', 3: 'It works: 1 2 3 and 3 4 5.', 5: 'It works: 4 5 6 and 5 6 7.', 1: 'Both ones need a 2. There is only one.', 2: 'Five runners. Teams of three do not come out.', 4: 'After 1 2 3, who comes third behind the 4 and a 5?' }, nudge: 'Count first. Then look at the lowest number.', aha: 'It fails in two ways: the count does not divide by three, or the lowest one lacks a follower.' },
        ],
      },
      {
        term: 'Dota2 Senate', idea: 'Two sides act in turn, round after round, and each turn removes one of the other side. The best target is the next opponent to act. Keep a queue for each side: whoever acts goes to the back of its queue.',
        formula: 'one knock-out for each turn', use: 'Turn games, rival jobs on one worker, round robin with knock-outs: two queues save you from searching the circle again and again.',
        breaks: 'It gets slow with many members. Look for a loop that walks past all those already gone to find the next opponent.',
        steps: [
          { kind: 'choose', from: 'Ayumi, hiking club', goal: 'You speak first, for the lake. Whom do you send home?', say: 'Lake or hills? We speak in turn, round and round. Each turn sends one of the other side home. The last side standing decides.', pic: { type: 'row', items: [{ art: 'fish', t: 'lake', fill: 'butter' }, { art: 'mountain', t: 'hills' }, { art: 'fish', t: 'lake' }, { art: 'mountain', t: 'hills' }, { art: 'mountain', t: 'hills' }], max: 62 }, right: 'The next one who speaks for the hills', wrong: [['The last one who speaks for the hills', 'Then the one before gets a turn and sends one of yours home.'], ['Whoever talks loudest for the hills', 'Loud or quiet, each of them can send one of you home.'], ['Nobody, and hope for good manners in return', 'A kind thought. The hills will not return it.']], nudge: 'Who could hurt you soonest?', aha: 'Everybody has the same power. So stop the one whose turn comes soonest.' },
          (r) => {
            const row = r.shuffle(['lake', 'lake', 'lake', 'hills', 'hills', 'hills']), { moves, winner } = play(row); if (moves.length < 3 || moves.length > 4) return null;
            const gone = (k) => moves.slice(0, k).map((m) => m[1]);
            const looks = seq(moves.length + 1).map((k) => ({ fills: k < moves.length ? { [moves[k][0]]: 'butter' } : {}, dims: gone(k) }));
            return { kind: 'trace', goal: 'Tap who is sent home at each turn.', say: 'The yellow one has the turn and sends home the next of the other side. After the last in the row, it goes on from the left.', pic: { type: 'row', items: row.map((t) => ({ art: t === 'lake' ? 'fish' : 'mountain', t })), max: 56 }, path: moves.map((m) => m[1]), looks, whys: moves.map((m) => `The turn is with the ${row[m[0]]}. Who speaks next for the other side?`), no: 'Look for the next one of the other side.', nudge: 'From the yellow one to the right, and round again.', aha: `The ${winner} ${winner === 'lake' ? 'wins' : 'win'} after ${moves.length} turns. Whoever has spoken waits at the back until the next round.` };
          },
          (r) => { const p = r.int(3, 90); return { kind: 'pad', from: 'Rashid, adverts', goal: `Advert ${p} wins its turn. With which number does it queue again?`, say: 'Two kinds of advert on a wheel of 200,000 places. Each one shown knocks out the next rival. Each kind has a queue. The lower number goes first.', answer: 200000 + p, traps: [[p, 'Then it would be first again, before those who have not had a turn.'], [200000, 'Every winner would get the same number, and the order is gone.'], [p + 1, `Place ${p + 1} belongs to somebody else.`]], nudge: 'It must come after everybody of this round.', aha: `${p} + 200,000: one round later, and still in the right order. Nobody walks round the wheel.` }; },
          (r) => {
            const all = []; for (let m = 0; m < 32; m++) { const s = seq(5).map((i) => (m >> i & 1 ? 'L' : 'H')), n = s.filter((x) => x === 'L').length; if (n === 2 || n === 3) all.push(s); }
            const rows = r.sample(all, 6), win = rows.map((s) => play(s).winner), want = seq(6).filter((i) => win[i] === 'L'), few = seq(6).find((i) => rows[i].filter((x) => x === win[i]).length === 2);
            if (want.length < 2 || want.length > 4 || few === undefined) return null;
            const t = rows.map((s) => s.join(' '));
            return { kind: 'mark', goal: 'In which rows does the lake (L) win?', say: 'They speak from the left, then again from the left. Each sends home the next one of the other side.', pic: { type: 'grid', cells: [t.slice(0, 2), t.slice(2, 4), t.slice(4, 6)], wide: 150, max: 58 }, want, fills: ['sky'], miss: Object.fromEntries(win.map((w, i) => [i, w === 'L' ? 'Play it out. The lake is still there at the end.' : 'Played out, only hills are left.'])), nudge: 'Do not count heads. Who gets a turn before being sent home?', aha: `${rows[few].join('')} is won by the two, not by the three. An early turn can beat a larger camp.` };
          },
        ],
      },
      {
        term: 'Merge Triplets to Form Target', idea: 'Merging takes the larger value in each place, so values only go up. A triplet with one value above the target is useless for good. Among the others, each place needs one triplet that hits its target exactly.',
        formula: 'nothing above, each place hit once', use: 'Whatever merges by taking the larger value: settings where the strictest wins, libraries where the newest version wins. Throw out what goes too far, then check place by place.',
        breaks: 'It says yes although the result is too high somewhere. A triplet was counted for the place it hits, without a look at its other values.',
        steps: [
          (r) => {
            const t = [r.int(3, 7), r.int(3, 7), r.int(3, 7)], sc = seq(6).map(() => [r.int(1, 8), r.int(1, 8), r.int(1, 8)]), bad = sc.map((s) => s.findIndex((v, i) => v > t[i])), want = seq(6).filter((i) => bad[i] >= 0);
            if (want.length < 2 || want.length > 4 || new Set(sc.map(String)).size < 6) return null;
            const c = sc.map((s) => s.join('  '));
            return { kind: 'mark', from: 'Zofia, stage lights', goal: 'Which scenes can you never use?', say: `Each scene sets three lamps. Two scenes together: each lamp takes the brighter value. I need exactly ${t.join(', ')}.`, pic: { type: 'grid', cells: [c.slice(0, 3), c.slice(3, 6)], wide: 100, max: 58 }, want, fills: ['rose'], miss: Object.fromEntries(sc.map((s, i) => [i, bad[i] < 0 ? 'No lamp is too bright. It does no harm.' : `Lamp ${bad[i] + 1} is at ${s[bad[i]]}, not ${t[bad[i]]}. Nothing turns it down again.`])), nudge: 'Can a lamp get darker when you add a scene?', aha: 'Adding scenes only makes lamps brighter. One value too high spoils a scene for good.' };
          },
          (r) => {
            const t = [r.int(4, 8), r.int(4, 8), r.int(4, 8)], sc = seq(5).map(() => seq(3).map((i) => (r.chance(0.35) ? t[i] : r.int(1, 9)))), ok = sc.map((s) => s.every((v, i) => v <= t[i]));
            const hit = seq(3).map((i) => seq(5).filter((k) => ok[k] && sc[k][i] === t[i])), lure = seq(3).map((i) => seq(5).find((k) => !ok[k] && sc[k][i] === t[i]));
            if (hit.some((h) => h.length !== 1) || lure.every((x) => x === undefined)) return null; const used = [...new Set(hit.map((h) => h[0]))].sort(); if (used.length < 2) return null;
            const L = 'ABCDE';
            return { kind: 'fill', goal: 'For each lamp, which scene brings exactly what it needs?', say: 'Leave out every scene that is too bright somewhere.', pic: { type: 'grid', head: t.map((v) => `need ${v}`), side: [...L, 'take'], cells: [...sc.map((s) => s.map((v) => ({ t: String(v), fill: 'sky' }))), ['', '', '']], wide: 66, max: 40 }, slots: [15, 16, 17], want: { 15: L[hit[0][0]], 16: L[hit[1][0]], 17: L[hit[2][0]] }, tray: [...L], reuse: true, miss: Object.fromEntries(seq(3).map((i) => [15 + i, lure[i] === undefined ? `Which usable scene has ${t[i]} there?` : `Scene ${L[lure[i]]} has ${t[i]} there too, but it is too bright elsewhere.`])), no: 'It must hit this lamp and be too bright on no other.', nudge: 'Cross out the spoiled scenes first.', aha: `${used.map((k) => L[k]).join(' and ')} together give exactly ${t.join(', ')}. No pairs to try.` };
          },
          { kind: 'choose', from: 'Leilani, access rights', goal: 'How do you find a set of roles that fits exactly?', say: 'A new colleague needs files 2, money 1 and staff 3, no more and no less. With several roles the higher level counts. We have 4,000 roles.', right: 'Drop roles that go too high, then look for each level', wrong: [['Try every pair of roles', 'Eight million pairs, and it may take three roles, not two.'], ['Give the one role that comes closest', 'Close means too much of something or too little. Both were ruled out.'], ['Give a role with everything and take away what is too much', 'Roles only add up here. Nothing takes a level away.']], nudge: 'Can a second role repair a level that is too high?', aha: 'Levels that only go up are the stage lamps again: out with what is too high, then check each level.' },
          (r) => { const n = r.int(4, 9); return { kind: 'pad', from: 'Obi, new theatre', goal: 'What is the smallest number of scenes that is always enough?', say: `The desk has ${n} lamps. None of our 300 scenes is too bright for the look, and we know that it can be reached.`, answer: n, traps: [[300, 'Most of them add nothing once each lamp is right.'], [1, 'Only with luck. One scene seldom hits every lamp.'], [n - 1, 'If each scene hits a single lamp, one lamp is still wrong.']], nudge: 'What does the worst useful scene do for you?', aha: `One scene for each lamp, so never more than ${n}. The other ${300 - n} can stay in the drawer.` }; },
        ],
      },
      {
        term: 'Partition Labels', idea: 'Cut a row into as many parts as you can, so that nothing appears in two parts. Note where each thing is seen for the last time. Walk along and stretch the end to the latest of those places. When you reach the end, cut.',
        formula: 'two walks: note last places, then cut', use: 'Splitting event streams, migrations or long scripts into pieces that do not depend on each other and can run one by one.',
        breaks: 'A part is cut too early and something turns up again later. Print the last place of each thing in that part and compare it with the cut.',
        steps: [
          (r) => {
            const n = 9, row = seq(n).map(() => r.pick([...'ABCDE'])), end = cuts(row); if (end.length < 2 || end[0] < 3 || end[0] > 6 || row.lastIndexOf(row[0]) !== end[0]) return null;
            return { kind: 'dial', from: 'Marisol, film set', goal: 'Let the first day end as early as it can.', say: 'Each letter is the actor of that scene. Whoever plays on day one must not be needed on a later day.', frames: seq(n).map((k) => ({ type: 'row', items: row.map((t, i) => (i <= k ? { t, fill: 'butter' } : { t })), under: seq(n).map((i) => String(i + 1)), max: 38 })), want: end[0], start: 0, low: 'Somebody from day one is needed again after it.', high: 'The day could have ended sooner.', ends: ['short day', 'long day'], nudge: 'Where does the first actor appear for the last time?', aha: `${row[0]} plays in scene 1 and again in scene ${end[0] + 1}. So the day has to reach that far.` };
          },
          (r) => {
            const n = 10, row = seq(n).map(() => r.pick([...'ABCDEF'])), end = cuts(row); if (end.length !== 3) return null;
            const from = [0, end[0] + 1, end[1] + 1], size = end.map((e, i) => e - from[i] + 1); if (size.filter((x) => x === 1).length > 1 || !from.some((f, i) => row.lastIndexOf(row[f]) < end[i] && size[i] > 2)) return null;
            const names = [...new Set(row)];
            return { kind: 'trace', goal: 'Tap the last scene of each day. As many days as possible.', say: 'Nobody may be needed on two days. The scenes stay in this order.', pic: { type: 'row', items: row.map((t) => ({ t, fill: TINT[names.indexOf(t)] })), under: seq(n).map((i) => String(i + 1)), max: 36 }, path: end, miss: Object.fromEntries(seq(n).map((i) => [i, end.includes(i) ? 'A day may end there, but one can end sooner.' : 'Somebody from before that cut is needed again after it.'])), no: 'Somebody is needed on both sides of that cut.', nudge: 'Each new actor may push the end further out.', aha: `Scenes on each day: ${size.join(', ')}. The end moves with each actor. When you reach it, cut.` };
          },
          { kind: 'choose', from: 'Dmitri, support', goal: 'What do you need to know first?', say: 'A log of 2 million lines, sessions all mixed. Cut it into as many files as you can. No session in two files, and the lines stay in order.', right: 'The last line of each session', wrong: [['The first line of each session', 'That tells you who has come in, not who is finished.'], ['How many lines each session has', 'Long or short, it does not say where the session ends.'], ['How large a file may be at most', 'Nobody asked for a size. A fixed cut goes right through sessions.']], nudge: 'When is it safe to cut behind a line?', aha: 'With the last lines known, one walk finds every cut. No line is compared with all the others.' },
          { kind: 'trace', from: 'Ngozi, review', goal: 'It cuts after the first letter and never again. Tap why.', say: 'last holds the final place of each letter.', pic: { type: 'tokens', lines: ['let start = 0, end = 0', 's.forEach((c, i) => {', '  end = Math.⟦min:min⟧(end, ⟦last:last[c]⟧)', '  if (⟦same:i === end⟧) {', '    parts.push(⟦len:i - start + 1⟧)', '    start = ⟦next:i + 1⟧', '  }', '})'] }, path: ['min'], tempting: 'same', miss: { last: 'Where this letter is seen for the last time. That is needed.', same: 'Right: at the end, nothing from before is needed later. But does end ever move?', len: 'From start to i, both counted. Right.', next: 'The next part begins one further. Right.' }, nudge: 'What is end after the first line of the loop?', aha: 'The smaller of 0 and anything stays 0. The end has to stretch, so take the larger one.' },
        ],
      },
      {
        term: 'Candy', idea: 'Everybody gets at least one, and whoever beats a neighbour gets more than that neighbour. Look at each side alone: how long is the climb up to here from the left, and from the right? The larger of the two is enough for both.',
        formula: 'larger of (from the left, from the right)', use: 'Ranks, heights and prices that depend only on the neighbours: pay steps in a line of posts, steps of a stage, rooms along a corridor.',
        breaks: 'A place ends up level with a weaker neighbour. Check it against each side, and see that the second walk does not overwrite the first.',
        steps: [
          (r) => {
            const b = r.int(5, 9), [a, c] = r.sample([2, 3, 4], 2), bars = (items) => ({ pic: { type: 'bars', items, unit: 'm' } });
            return { kind: 'choose', from: 'Wim, harbour lights', goal: 'Which poles follow the rule and cost least?', say: `Lanterns on poles of whole metres. A brighter one must stand higher than a dimmer neighbour. Brightness from the left: ${a}, ${b}, ${c}.`, right: bars([1, 2, 1]), wrong: [[bars([a, b, c]), `It follows the rule. It also costs ${a + b + c} metres where 4 would do.`], [bars([1, 1, 1]), 'Cheap, but the bright one in the middle must stand higher.'], [bars([1, 2, 3]), 'The last one is dimmer than its neighbour and stands higher.']], nudge: 'Does it matter how much brighter?', aha: 'Only brighter or dimmer counts, not by how much. 1, 2, 1 does it with 4 metres.' };
          },
          (r) => {
            const n = 6, a = seq(n).map(() => r.int(1, 9)), h = poles(a); if (a.some((x, i) => i && x === a[i - 1]) || Math.max(...h) !== 3) return null;
            const left = a.map(() => 1); for (let i = 1; i < n; i++) if (a[i] > a[i - 1]) left[i] = left[i - 1] + 1; if (h.filter((x, i) => x > left[i]).length < 2 || h.filter((x) => x === 1).length > 3) return null;
            return { kind: 'fill', goal: 'Give each lantern its pole, as short as the rule allows.', say: 'Brighter than a neighbour means higher than that neighbour. Every pole has at least 1 metre.', pic: { type: 'grid', cells: [a.map((t) => ({ t: String(t), fill: 'butter' })), a.map(() => '')], side: ['light', 'pole'], max: 48 }, slots: seq(n).map((i) => n + i), want: Object.fromEntries(h.map((x, i) => [n + i, x])), tray: [1, 2, 3, 4], reuse: true, no: 'Compare it with both neighbours, left and right.', nudge: 'Start with those that are dimmer than both neighbours.', aha: `${sum(h)} metres in all. Each pole looks left and right, and the larger demand counts.` };
          },
          { kind: 'choose', from: 'Priya, design', goal: 'How do you find the levels?', say: '5,000 cards overlap in one long row. A more important card lies above a less important neighbour. Each level costs memory, so use few.', right: 'One walk from each side, keep the larger', wrong: [['One walk from the left', 'In a falling row such as 9 8 7 nobody beats the left neighbour. All get level 1.'], ['Use the importance itself as the level', 'The order is right, with up to 5,000 levels to pay for.'], ['Repair neighbours until nothing is wrong any more', 'It does end. A long falling row takes thousands of rounds first.']], nudge: 'What does a card have to know about its neighbours?', aha: 'Each walk settles one side. The larger of the two numbers settles both.' },
          (r) => {
            const [a, b] = r.pick([[2, 4], [2, 5], [4, 2], [5, 2]]), top = Math.max(a, b), low = Math.min(a, b), up = r.sample(seq(8).map((i) => i + 1), a).sort((x, y) => x - y), down = r.sample(seq(8).map((i) => i + 1), b).sort((x, y) => y - x);
            return { kind: 'pad', from: 'Sione, pier', goal: 'How many metres is the pole of the brightest lantern?', say: 'These are the brightnesses. Brighter than the neighbour means higher than the neighbour. At least 1 metre each, and no metre too many.', pic: { type: 'bars', items: [...up, { n: 9, t: '9', fill: 'butter' }, ...down] }, unit: 'm', answer: top + 1, traps: [[low + 1, `Enough for one side. The neighbour on the longer side is at ${top} already.`], [a + b + 1, 'It has to beat each neighbour, not both sides added up.'], [top, 'That is as high as one of its neighbours.']], nudge: 'Count the steps down on each side.', aha: `The sides are ${a} and ${b} lanterns long. The longer one decides: ${top} + 1 = ${top + 1}.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Calendars: things that begin and end. Sort them, walk along, and overlaps give themselves away.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const lab = ([a, b]) => `${a} to ${b}`;
  const hits = (x, y) => x[0] < y[1] && y[0] < x[1];
  // One row for each booking, one column for each hour.
  const gantt = (rows, side, lo, hi, max) => ({ type: 'grid', head: seq(hi - lo).map((i) => String(lo + i)), side, cells: rows.map(([a, b]) => seq(hi - lo).map((i) => (lo + i >= a && lo + i < b ? { t: '•', fill: 'sky' } : ''))), max });
  // Most bookings that can stay: always keep the one that is over first.
  const keep = (list) => { let end = -1; const out = []; seq(list.length).sort((x, y) => list[x][1] - list[y][1]).forEach((i) => { if (list[i][0] >= end) { out.push(i); end = list[i][1]; } }); return out; };
  // Five separate notices in order, and a new one that runs into two or three of them.
  const notices = (r) => {
    let t = r.int(5, 7); const list = seq(5).map(() => { const a = t, b = a + r.int(1, 2); t = b + r.int(1, 2); return [a, b]; }), from = r.int(list[0][1] + 1, list[2][1]), fresh = [from, from + r.int(3, 6)];
    if (list.some(([a, b]) => b === fresh[0] || a === fresh[1])) return null; const on = seq(5).filter((i) => hits(list[i], fresh)); if (on.length < 2 || on.length > 3 || on.includes(4)) return null;
    return { list, fresh, on };
  };

  ODD.set({
    id: 'calendars',
    ideas: [
      {
        term: 'Insert Interval', idea: 'A list of bookings, sorted and without overlaps, gets a new one. Those that are over before it stay. Those that begin after it stay. All the others melt into it: earliest start, latest end.',
        formula: 'smallest start, largest end', use: 'Opening hours, blocked times, highlighted text: whenever a sorted list of stretches gets one more.',
        breaks: 'Two stretches in the list overlap afterwards. Look at what happened to the last old one that runs into the new one.',
        steps: [
          (r) => {
            const d = notices(r); if (!d) return null; const { list, fresh, on } = d;
            return { kind: 'mark', from: 'Caretaker', goal: 'Which notices does the new one run into?', say: `The door says when the water is off. Now the plumber adds one more time: ${lab(fresh)}.`, pic: { type: 'grid', cells: [list.map(lab)], wide: 66, max: 50 }, want: on, fills: ['rose'], miss: Object.fromEntries(list.map((x, i) => [i, on.includes(i) ? `At ${Math.max(x[0], fresh[0])} both are on.` : x[1] < fresh[0] ? `It is over at ${x[1]}, before the new one begins.` : `It begins at ${x[0]}. The new one is over by then.`])), nudge: 'Some are over before it, some begin after it.', aha: `Before, in the way, after. Only the ${on.length} in the way have to change.` };
          },
          (r) => {
            const d = notices(r); if (!d) return null; const { list, fresh, on } = d, old = on.map((i) => list[i]), lo = Math.min(fresh[0], old[0][0]), hi = Math.max(fresh[1], old[old.length - 1][1]); if (lo === fresh[0] && hi === fresh[1]) return null;
            const rows = [...list.slice(0, on[0]), ['', ''], ...list.slice(on[on.length - 1] + 1)], at = on[0] * 2, tray = [...new Set([...old.flat(), ...fresh])].sort((x, y) => x - y);
            return { kind: 'fill', goal: 'What does the one new notice say?', say: `In the way: ${old.map(lab).join(', ')}. New: ${lab(fresh)}. Make a single notice of them.`, pic: { type: 'grid', head: ['from', 'to'], cells: rows.map((x) => x.map((t) => (t === '' ? '' : { t: String(t), fill: 'sky' }))), wide: 80, max: 48 }, slots: [at, at + 1], want: { [at]: lo, [at + 1]: hi }, tray, reuse: true, no: 'The water is off from the very first start to the very last end.', nudge: 'Who begins first, and who ends last?', aha: `${lo} to ${hi}: the earliest start and the latest end. The other notices stay as they are.` };
          },
          (r) => {
            const t = (lo, hi) => 10 * r.int(lo, hi), a = t(3, 5), b = a + t(1, 3), c = b + t(3, 5), d = c + t(1, 3), e = d + t(2, 6), f = a - t(1, 2), g = b + t(1, 2), all = c + e - d;
            const traps = [[a + (c - b) + (e - d) + (g - f), 'Some seconds were there already. You counted them twice.'], [a + (c - b) + (e - d), 'That is what was there before. The new part fills a hole.'], [e, `There is still a hole from ${c} to ${d}.`], [c, 'And the part at the end?']]; if (new Set(traps.map((x) => x[0])).size < 4) return null;
            return { kind: 'pad', from: 'Anahi, video player', goal: 'How many seconds are on the phone now?', say: 'The film has 5,400 seconds. These parts were on the phone, and one more has arrived.', pic: { type: 'grid', head: ['from', 'to'], side: ['have', 'have', 'have', 'new'], cells: [[0, a], [b, c], [d, e], [f, g]].map((x, i) => x.map((v) => ({ t: String(v), fill: i === 3 ? 'butter' : 'sky' }))), wide: 76, max: 40 }, unit: 's', answer: all, traps, nudge: 'Which old parts does the new one join?', aha: `0 to ${c} is one part now, then ${d} to ${e}. That makes ${all} seconds.` };
          },
          { kind: 'choose', from: 'Goran, review', goal: 'Which test finds the old ones that stay untouched on the left?', say: 'The list is sorted by start. fresh is the new booking.', mono: true, right: 'old.to < fresh.from', wrong: [['old.from < fresh.from', 'It may begin earlier and still be running.'], ['old.to < fresh.to', 'An old one inside the new one ends sooner too.'], ['old.from < fresh.to', 'That is true for every one that overlaps.']], nudge: 'Picture an old one that begins earlier and still runs into it.', aha: 'Compare the end of the one with the start of the other. Two starts say nothing about overlap.' },
        ],
      },
      {
        term: 'Merge Intervals', idea: 'Turn overlapping stretches into as few as possible. Sort them by start. Then each one either begins inside the stretch you have so far and joins it, or begins after it and opens a new one.',
        formula: 'sort once, then one walk', use: 'Busy times from several calendars, selected lines in an editor, parts of a file that have been read.',
        breaks: 'Some overlaps survive. Check that the list really is sorted by start, and that starts are compared as numbers and not as text.',
        steps: [
          (r) => {
            const rows = seq(4).map(() => { const a = r.int(1, 8); return [a, Math.min(11, a + r.int(2, 4))]; }), paint = seq(10).map((i) => rows.some(([a, b]) => i + 1 >= a && i + 1 < b)), k = paint.filter((x, i) => x && !paint[i - 1]).length; if (k < 2 || k > 3) return null;
            return { kind: 'pad', from: 'Rosa, garden fence', goal: 'How many separate painted stretches will there be?', say: 'Four helpers paint the same fence of ten boards, each their own part.', pic: gantt(rows, ['1st', '2nd', '3rd', '4th'], 1, 11, 28), answer: k, traps: [[4, 'Count the paint, not the painters.'], [1, 'Somewhere there is a board that nobody paints. Look for an empty column.']], nudge: 'Look down each column. Is there any paint?', aha: `${k} stretches. Paint does not care who put it there, or in which order.` };
          },
          (r) => {
            const a0 = r.int(1, 3), b0 = a0 + r.int(7, 9), a1 = a0 + r.int(1, 2), b1 = a1 + r.int(1, 2), a2 = b1 + r.int(1, 2), b2 = a2 + r.int(2, 6), top = Math.max(b0, b2), a3 = top + r.int(1, 3), b3 = a3 + r.int(2, 5), a4 = a3 + r.int(1, 7), b4 = a4 + r.int(1, 4); if (a2 >= b0 || a4 === b3) return null;
            const list = [[a0, b0], [a1, b1], [a2, b2], [a3, b3], [a4, b4]], reach = [0, b0, b0, top, b3], word = list.map((x, i) => (i && x[0] < reach[i] ? 'joins' : 'new stretch')), k = word.filter((w) => w === 'new stretch').length;
            return { kind: 'fill', goal: 'Does it join the paint so far, or begin a new stretch?', say: 'The helpers are sorted by where they begin, in metres.', pic: { type: 'grid', cells: list.map((x, i) => [{ t: lab(x), fill: 'sky' }, i ? '' : 'new stretch']), wide: 124, max: 42 }, slots: [3, 5, 7, 9], want: Object.fromEntries([1, 2, 3, 4].map((i) => [i * 2 + 1, word[i]])), tray: ['joins', 'new stretch'], reuse: true, miss: Object.fromEntries([1, 2, 3, 4].map((i) => [i * 2 + 1, `By then the paint reaches ${reach[i]}. This one begins at ${list[i][0]}.`])), no: 'Compare its start with how far the paint reaches.', nudge: 'Keep one number in your head: how far the paint reaches.', aha: `${k} stretches. Sorted by start, one look at the end so far is enough each time.` };
          },
          { kind: 'choose', from: 'Kofi, operations', goal: 'Which plan gives the true time, and quickly?', say: '40,000 alerts from last month, in any order. Many of them overlap. How long was the site down altogether?', right: 'Sort by start, then walk along and join', wrong: [['Add up the lengths of all the alerts', 'Two alerts for the same minute count that minute twice.'], ['Take the last end minus the first start', 'That counts the good hours in between as well.'], ['Compare each alert with every other one', 'Right in the end, after some 800 million pairs.']], nudge: 'A minute counts once, however many alerts it had.', aha: 'Join first, add up afterwards. Sorted by start, one walk over 40,000 alerts does it.' },
          { kind: 'trace', from: 'Selma, review', goal: 'The joined stretch comes out too short. Tap why.', say: '1 to 9 and 2 to 4 should give 1 to 9. It says 1 to 4.', pic: { type: 'tokens', lines: ['⟦sort:sortByStart(list)⟧', 'for (const [from, to] of list) {', '  const top = ⟦top:out.at(-1)⟧', '  if (top && ⟦test:from <= top[1]⟧)', '    ⟦set:top[1] = to⟧', '  else ⟦push:out.push([from, to])⟧', '}'] }, path: ['set'], tempting: 'test', miss: { sort: 'Sorted by start is what the walk needs.', top: 'The last stretch so far. Only that one can still overlap.', test: '2 comes before 9, so they do overlap. The question is right.', push: 'A new stretch only when nothing overlaps. Right.' }, nudge: 'Follow 2 to 4 through the lines.', aha: 'A short one inside a long one must not pull the end back. Keep the larger end.' },
        ],
      },
      {
        term: 'Non-overlapping Intervals', idea: 'Keep as many bookings as possible without overlap, so that the fewest are dropped. Among those that still fit, always keep the one that ends first. No other choice leaves more of the day free.',
        formula: 'sort by end, then one walk', use: 'One room, one machine, one camera, and too many requests that all count the same.',
        breaks: 'A long booking pushes out several short ones. Then the list was probably sorted by start, not by end.',
        steps: [
          { kind: 'choose', from: 'Village hall', goal: 'Which should be the first booking of the day?', say: 'One hall, five wishes. I want to say yes as often as possible.', pic: gantt([[9, 17], [10, 13], [12, 14], [13, 16], [16, 18]], ['fair', 'choir', 'chess', 'dance', 'film'], 9, 18, 30), right: 'The choir', wrong: [['The fair', 'It begins first and blocks all the other four.'], ['The chess club', 'The shortest of these three, yet it blocks both choir and dance. Two yeses at most.']], nudge: 'Who hands the key back soonest?', aha: 'The choir is over first, so dance and film still fit. Three yeses.' },
          (r) => {
            const list = seq(6).map(() => { const a = r.int(8, 19); return [a, a + r.int(1, 4)]; }), ends = list.map((x) => x[1]), way = keep(list); if (new Set(ends).size < 6 || list.some((x) => ends.includes(x[0])) || way.length < 3 || way.length > 4) return null;
            const t = list.map(lab), miss = Object.fromEntries(list.map((x, i) => { if (way.includes(i)) return [i, `It fits, but another one that fits is over before ${x[1]}.`]; const j = way.find((k) => hits(list[k], x) && list[k][1] < x[1]); return [i, `It runs into ${t[j]}, which is over sooner.`]; }));
            return { kind: 'trace', goal: 'Tap the bookings you say yes to, in order.', say: 'One hall, one booking at a time. Each time, take the one that is over first and still fits.', pic: { type: 'grid', cells: [t.slice(0, 3), t.slice(3, 6)], wide: 96, max: 58 }, path: way, miss, no: 'Another one that fits is over sooner.', nudge: 'Read the ends, not the starts.', aha: `${way.length} bookings, over at ${way.map((i) => list[i][1]).join(', ')}. Ending early leaves the most room for the rest.` };
          },
          (r) => {
            const n = r.int(5, 6), list = seq(n).map(() => { const a = r.int(8, 15); return [a, Math.min(17, a + r.int(1, 4))]; }), stay = keep(list).length, go = n - stay, pairs = seq(n).flatMap((i) => seq(i).filter((j) => hits(list[i], list[j]))).length; if (go < 2 || stay < 2 || stay === go || pairs === go || pairs === stay) return null;
            return { kind: 'pad', from: 'Nikos, release team', goal: 'How many bookings have to go, at least?', say: 'One test server, and two teams at once break it. Next month there will be 400 bookings, so I need a rule.', pic: gantt(list, [...'ABCDEF'].slice(0, n), 8, 17, 30), answer: go, traps: [[stay, 'That many can stay. How many have to go?'], [pairs, 'You counted the clashes. One cancelled booking can end several of them.']], nudge: 'First find out how many can stay.', aha: `${stay} of ${n} can stay, so ${go} must go. Counting those that stay is the easy side.` };
          },
          { kind: 'choose', from: 'Rubina, hall office', goal: 'Which bookings bring the most money?', say: 'Now they pay: lunch 40, party 100, tea 50. Still one hall.', pic: gantt([[9, 12], [11, 14], [13, 16]], ['lunch', 'party', 'tea'], 9, 17, 34), right: 'The party alone', wrong: [['Lunch and tea', 'Two bookings, 90 in the till. Ten less than one party.'], ['Party and tea', 'They overlap from 13 to 14.'], ['Lunch, because it is over first', 'That rule counts bookings. The till counts money.']], nudge: 'Is it still about how many?', aha: 'Ending first gives the most bookings, not the most money. With prices, weigh each one.' },
        ],
      },
      {
        term: 'Meeting Rooms', idea: 'Can one person go to all of them? Sort by start. If any two clash, then some two neighbours in the sorted list clash as well. So it is enough to compare each with the one before.',
        formula: 'n − 1 comparisons after sorting', use: 'Checking for double bookings: rooms, people, machines. Also as a test before a timetable is saved.',
        breaks: 'It finds no clash although there is one. Look whether the list is sorted before the loop, and by start.',
        steps: [
          (r) => {
            let t = r.int(7, 8); const k = r.int(0, 3), list = []; for (let i = 0; i < 5; i++) { const a = i === k + 1 ? list[k][1] - 1 : t, b = a + (i === k || i === k + 1 ? 2 : r.int(1, 2)); list.push([a, b]); t = b + 1; }
            const row = r.shuffle(seq(5)), t2 = row.map((i) => lab(list[i])), want = [row.indexOf(k), row.indexOf(k + 1)];
            return { kind: 'mark', from: 'Juno, photographer', goal: 'Mark the two jobs that clash.', say: 'Five jobs on Saturday and only one of me.', pic: { type: 'grid', cells: [t2.slice(0, 3), [t2[3], t2[4], null]], wide: 96, max: 58 }, want: want.slice().sort((x, y) => x - y), fills: ['rose'], miss: Object.fromEntries(row.map((i, at) => [at, i === k ? 'Another job begins before this one is over.' : i === k + 1 ? 'Another job is still running when this one begins.' : 'Nothing else is on while this one runs.'])), nudge: 'Look for a start that comes before another end.', aha: `${lab(list[k])} and ${lab(list[k + 1])} share an hour. In a jumbled list you have to hunt for that.` };
          },
          (r) => {
            let t = r.int(7, 8); const k = r.int(1, 3), list = []; for (let i = 0; i < 6; i++) { const a = i === k + 1 ? list[k][1] - 1 : t, b = a + (i === k || i === k + 1 ? 2 : r.int(1, 2)); list.push([a, b]); t = b + r.int(0, 1); }
            const row = r.shuffle(seq(6)), t2 = row.map((i) => lab(list[i]));
            return { kind: 'trace', goal: 'Tap the jobs by start. Stop at the first that clashes.', say: 'Compare each job only with the one before it. One may begin when the other ends.', pic: { type: 'grid', cells: [t2.slice(0, 3), t2.slice(3, 6)], wide: 96, max: 58 }, path: seq(k + 2).map((i) => row.indexOf(i)), count: true, no: 'Another one that is left starts sooner.', nudge: 'Smallest start first. Is the one before it over by then?', aha: `${k + 1} comparisons, and the clash is found. Sorted by start, it shows up between neighbours.` };
          },
          { kind: 'choose', from: 'Mirela, car hire', goal: 'Which check would you write?', say: 'One van, 80,000 old bookings, stored in the order in which people rang. Was it ever promised twice?', right: 'Sort by start, compare each with the next', wrong: [['Compare every booking with every other', 'About 3.2 billion pairs. Order more coffee.'], ['Compare each with the next one in the table', 'That is the order of the phone calls, not of the trips.'], ['Look for two with the same start', 'Two can clash and still start on different days.']], nudge: 'In which order would a clash be easy to see?', aha: 'Sorting puts possible clashes side by side. After that, 79,999 looks are enough.' },
          { kind: 'trace', from: 'Arjun, review', goal: 'It refuses 9 to 10 followed by 10 to 11. Tap why.', say: 'One person can do both. The code says no.', pic: { type: 'tokens', lines: ['const list = ⟦sort:sortByStart(slots)⟧', 'for (let i = ⟦one:1⟧; i < n; i++) {', '  const prev = ⟦prev:list[i - 1]⟧', '  if (list[i].from ⟦le:<=⟧ prev.⟦to:to⟧)', '    return ⟦no:false⟧', '}', 'return ⟦yes:true⟧'] }, path: ['le'], tempting: 'prev', miss: { sort: 'Sorting by start is what makes neighbours enough.', one: 'The first one has nobody before it, so begin with the second. Right.', prev: 'The neighbour before. Right.', to: 'Its end is the thing to compare with. Right.', no: 'False means that one person can not do both. Right, if there is a clash.', yes: 'No clash up to the end, so yes. Right.' }, nudge: 'Is 10 sharp a clash?', aha: 'At 10 the one ends and the other begins. That is no clash, so < and not <=.' },
        ],
      },
      {
        term: 'Meeting Rooms II', idea: 'How many rooms are needed at the same time? Take all starts and all ends in order of time. Count up at a start and down at an end. The highest count is the number of rooms.',
        formula: 'rooms = most at one moment', use: 'Sizing what is shared: desks, licences, database connections, delivery vans.',
        breaks: 'The count does not come back to zero at the end of the day. Then a start or an end is missing from the list.',
        steps: [
          (r) => {
            const lo = 11, n = 8, rows = seq(5).map(() => { const a = r.int(lo, lo + n - 2); return [a, Math.min(lo + n, a + r.int(2, 4))]; }), load = seq(n).map((i) => rows.filter(([a, b]) => lo + i >= a && lo + i < b).length), top = Math.max(...load), at = load.indexOf(top); if (top < 3 || top > 4 || load.filter((x) => x === top).length > 1 || at < 1) return null;
            const base = gantt(rows, ['A', 'B', 'C', 'D', 'E', ''], lo, lo + n, 32);
            return { kind: 'dial', from: 'Park keeper', goal: 'Move to the hour when most grills are lit.', say: 'Five groups want to grill, and each brings its own times. How many grills do I need?', frames: seq(n).map((k) => ({ ...base, cells: [...base.cells.map((row) => row.map((c, i) => (i === k && c !== '' ? { t: '•', fill: 'butter' } : c))), seq(n).map((i) => (i === k ? { t: '▲', fill: 'butter' } : null))] })), want: at, start: 0, low: 'It gets busier later on.', high: 'It was busier earlier.', ends: ['early', 'late'], nudge: 'Count the dots above the arrow.', aha: `${top} at once at ${lo + at} o'clock. So ${top} grills are enough for all five groups.` };
          },
          (r) => {
            const n = 6, come = [], go = [], here = []; let now = 0; for (let i = 0; i < n; i++) { const c = i === n - 1 ? 0 : i ? r.int(0, 3) : r.int(1, 3), g = i === n - 1 ? now : i ? r.int(0, now) : 0; come.push(c); go.push(g); now += c - g; here.push(now); }
            const top = Math.max(...here); if (top < 3 || top > 5 || seq(n).some((i) => !come[i] && !go[i]) || seq(n).filter((i) => come[i] && go[i]).length < 1 || here.slice(0, 5).includes(0)) return null;
            return { kind: 'fill', goal: 'How many groups are there after each change?', say: 'At each time some come and some go. Nobody was there before.', pic: { type: 'grid', head: seq(n).map((i) => String(11 + i)), side: ['come', 'go', 'here'], cells: [come.map((t) => ({ t: String(t), fill: 'sage' })), go.map((t) => ({ t: String(t), fill: 'peach' })), come.map(() => '')], max: 44 }, slots: seq(n).map((i) => 2 * n + i), want: Object.fromEntries(here.map((x, i) => [2 * n + i, x])), tray: seq(top + 2), reuse: true, no: 'Take the number before it, add who comes, take off who goes.', nudge: 'Always start from the number on the left.', aha: `Never more than ${top} at once. You need only the changes, not who is who.` };
          },
          { kind: 'choose', from: 'Yusuf, phone support', goal: 'What do you have to find?', say: '90,000 calls last month, each with start and end. We pay for each phone line. How many lines would have been enough?', right: 'The moment with most calls going on', wrong: [['The day with the most calls', 'One line can take many calls in a day, one after another.'], ['All call minutes divided by the minutes of the month', 'That is the average. Monday at ten is not average.'], ['The longest chain of calls that overlap', 'A chain of a hundred calls can do with two lines.']], nudge: 'When does one more line help?', aha: 'Plus one at each start, minus one at each end, in order of time. The highest value is the answer.' },
          (r) => { const [m, j] = r.sample([2, 3, 4, 5, 6, 7], 2), top = Math.max(m, j), low = Math.min(m, j); return { kind: 'pad', from: 'Bente, review', goal: 'How many rooms does the code ask for?', say: `At 10 sharp ${m} meetings end and ${j} others begin. Nothing else is on that day. At the same minute, the code counts the new ones first.`, answer: m + j, traps: [[top, 'That is the truth. But the code lets them in before anybody has left.'], [low, 'Even with a perfect change-over you need more.']], nudge: 'How many does it count in the middle of 10 sharp?', aha: `It says ${m + j}, and ${top} would do. At the same minute, count the leaving ones first.` }; },
        ],
      },
    ],
  });
})();
})();
(() => {
// Hall Keys: the harder ones about stretches. Who gets which key, who fits where, and who goes last.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const lab = ([a, b]) => `${a} to ${b}`;
  const signed = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0');
  // All numbers of people that could be inside after each entry of the book.
  const inside = (book) => { let now = new Set([0]); return book.map((e) => { const next = new Set(); now.forEach((x) => { if (e !== 'out') next.add(x + 1); if (e === '?') next.add(x); if (e !== 'in' && x) next.add(x - 1); }); if (e === 'in') next.delete(-1); now = next; return [...now].sort((a, b) => a - b); }); };
  const savable = (text) => { const last = inside([...text].map((c) => (c === '(' ? 'in' : c === ')' ? 'out' : '?'))).pop(); return last.includes(0); };
  const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));

  ODD.set({
    id: 'hallkeys',
    ideas: [
      {
        term: 'Meeting Rooms III', idea: 'Meetings come in order of start. Each takes the free room with the lowest number. If none is free, it waits for the room that is free first. Jump from meeting to meeting, never minute by minute.',
        formula: 'free: lowest number; none free: earliest end', use: 'Berths for ships, tables for guests, chargers for cars: a few places, a line of takers, and a rule for who goes where.',
        breaks: 'Two rooms are free again and the wrong one is taken. Give back every room that has ended before you choose the lowest number.',
        steps: [
          (r) => {
            const now = r.int(9, 12), back = r.sample(seq(8).map((i) => now + 1 + i), 4), at = back.indexOf(Math.min(...back)), len = r.int(2, 4);
            return { kind: 'trace', from: 'Caretaker', goal: 'Which hall will the next group get?', say: `It is ${now} o'clock and all keys are out. The next group is at the door and wants ${len} hours. They take the first hall they can get.`, pic: { type: 'row', items: back.map((_, i) => ({ art: 'key', t: `hall ${i + 1}` })), under: back.map((b) => `back at ${b}`), max: 74 }, path: [at], ...(at ? { tempting: 0 } : {}), miss: Object.fromEntries(back.map((b, i) => [i, `That key is back at ${b}. Another one is back sooner.`])), no: 'Another key is back sooner.', nudge: 'They wait for the first key that comes back.', aha: `Hall ${at + 1}, from ${back[at]} to ${back[at] + len}. They begin late and still get their full ${len} hours.` };
          },
          (r) => {
            const n = 6; let t = 9; const groups = seq(n).map((i) => { const g = [t, r.int(2, 5)]; t += r.int(1, 2); return g; }), busy = [0, 0, 0], hall = [], miss = {}; let late = null;
            for (let i = 0; i < n; i++) {
              const [s, len] = groups[i]; miss[i * 3 + 2] = `At ${s}: ${busy.map((b, k) => `hall ${k + 1} ${b <= s ? 'free' : `back at ${b}`}`).join(', ')}.`;
              let k = busy.findIndex((b) => b <= s), from = s; if (k < 0) { from = Math.min(...busy); if (busy.filter((b) => b === from).length > 1) return null; k = busy.indexOf(from); if (late) return null; late = [i, from, k]; }
              busy[k] = from + len; hall.push(k + 1);
            }
            if (!late || new Set(hall).size < 3 || hall.join('') === '123123') return null;
            return { kind: 'fill', goal: 'Which hall does each group get?', say: 'Three halls, free at first. Take the lowest free number. None free? Wait for the first one back, and stay as long as planned.', pic: { type: 'grid', head: ['comes', 'stays', 'hall'], cells: groups.map(([s, len]) => [{ t: String(s), fill: 'sky' }, { t: `${len} h`, fill: 'sky' }, '']), wide: 76, max: 38 }, slots: seq(n).map((i) => i * 3 + 2), want: Object.fromEntries(hall.map((h, i) => [i * 3 + 2, h])), tray: [1, 2, 3], reuse: true, miss, no: 'Which keys are on the hooks at that time?', nudge: 'For each hall, remember only when it is free again.', aha: `The group of ${groups[late[0]][0]} o'clock waited until ${late[1]} for hall ${late[2] + 1}. One time for each hall was all you needed.` };
          },
          { kind: 'pair', from: 'Femi, build servers', goal: 'What do you keep, and what does it tell you?', say: '20,000 build machines. A job takes the free one with the lowest number, or waits for the first to finish. Which machine gets the most jobs?', pairs: [['free ones by number', 'who takes a job that need not wait', 'That is a question about free machines, lowest first.'], ['busy ones by end', 'who is ready next when all are at work', 'Only the times at which they finish can tell you that.'], ['a count for each', 'who had the most jobs in the end', 'No order helps here. Somebody has to count.']], extra: [['how long the next job will take', 'Nobody knows that before the job is there.']], nudge: 'There are two questions for each job, and one at the end.', aha: 'Two sorted heaps answer both. Nobody asks 20,000 machines for each job.' },
          (r) => { const s = r.int(9, 12), len = r.int(2, 4), f = s + r.int(1, 5), e = s + len; if (f === e) return null; return { kind: 'pad', from: 'Lucia, bookings', goal: 'At what time is their key back?', say: `A group booked ${s} to ${e}. All halls were taken, so they got in at ${f}. Nobody loses time by waiting.`, answer: f + len, traps: [[e, 'That was the plan before the wait.'], [f, 'That is when they get in.']], nudge: 'How long did they book?', aha: `${len} hours from ${f}: back at ${f + len}. The next group has to be checked against that, not against ${e}.` }; },
        ],
      },
      {
        term: 'Minimum Interval to Include Each Query', idea: 'For each point, find the smallest stretch around it. Take the points from small to large. Stretches that have begun go onto a heap, smallest on top. Those that have ended are thrown off the top.',
        formula: 'heap by size, throw off what has ended', use: 'Price bands, delivery zones, opening rules: the most special rule that still applies to a case.',
        breaks: 'A stretch that ended long ago is given as the answer. Throw off what has ended before you read the top of the heap, not after.',
        steps: [
          (r) => {
            const list = seq(5).map(() => { const a = 140 + 5 * r.int(0, 8); return [a, a + 5 * r.int(2, 9)]; }), h = r.int(152, 184); if (h % 5 === 0 || new Set(list.map(String)).size < 5) return null;
            const wide = list.map(([a, b]) => b - a), fit = seq(5).filter((i) => list[i][0] < h && h < list[i][1]), best = fit.slice().sort((x, y) => wide[x] - wide[y])[0], lure = seq(5).find((i) => !fit.includes(i) && wide[i] < wide[best]); if (fit.length < 2 || fit.length > 3 || lure === undefined || fit.filter((i) => wide[i] === wide[best]).length > 1) return null;
            const t = list.map(lab);
            return { kind: 'trace', from: 'Bruna, costumes', goal: 'Tap the narrowest cut that still fits.', say: `Our new actor is ${h} cm tall. Each costume says for which heights it is made.`, pic: { type: 'grid', cells: [t.slice(0, 3), [t[3], t[4], null]], wide: 104, max: 58 }, path: [best], tempting: lure, miss: Object.fromEntries(list.map(([a, b], i) => [i, a > h ? `Made for ${a} and up. Too long.` : b < h ? `Made for ${b} at most. Too short.` : 'It fits, but another one that fits is cut closer.'])), no: 'Another one that fits is cut closer.', nudge: 'First see which ones fit at all.', aha: `${fit.length} of them fit. The closest one is ${t[best]}, made for a range of ${wide[best]} cm.` };
          },
          (r) => {
            const list = seq(5).map(() => { const a = 140 + 5 * r.int(0, 9); return [a, a + 5 * r.int(2, 10)]; }), wide = list.map(([a, b]) => b - a); if (new Set(wide).size < 5) return null;
            const best = (h) => seq(5).filter((i) => list[i][0] < h && h < list[i][1]).sort((x, y) => wide[x] - wide[y])[0], all = seq(50).map((i) => 141 + i).filter((h) => h % 5), who = seq(5).map((i) => all.filter((h) => best(h) === i)), use = r.sample(seq(5).filter((i) => who[i].length), 4); if (use.length < 4) return null;
            const hs = use.map((i) => r.pick(who[i])), rest = seq(5).find((i) => !use.includes(i)); if (hs.filter((h) => list.filter(([a, b]) => a < h && h < b).length > 1).length < 2) return null;
            return { kind: 'pair', goal: 'Give each actor the closest costume that fits.', say: 'The narrower the range, the better it sits. One costume stays on its hanger.', pairs: use.map((i, k) => [`${hs[k]} cm`, lab(list[i]), `${lab(list[i])} is the closest fit for somebody else.`]), extra: [[lab(list[rest]), 'This one stays on the hanger. Everybody has a closer one that fits.']], nudge: 'Begin with the narrowest costume. Whom does it fit?', aha: 'From short to tall, costumes come into play and drop out again. The closest one in play wins.' };
          },
          { kind: 'choose', from: 'Haruto, network', goal: 'What is the quick way?', say: '2 million log lines, each with an address. 40,000 address ranges, some inside others. Each line needs the smallest range around it.', right: 'Sort both, walk along, keep the open ranges by size', wrong: [['Check all the ranges for each line', '80 billion checks. The log will be history by then.'], ['Take the last range that starts before the address', 'That one may have ended long before the address.'], ['Sort the ranges by size and try them from the smallest up', 'Right answers, after up to 40,000 tries for one line.']], nudge: 'Which ranges can be forgotten once you are past them?', aha: 'Costumes again: ranges come into play, drop out, and the smallest open one is the answer.' },
          { kind: 'trace', from: 'Chiara, review', goal: 'Good costumes, wrong actors. Tap why.', say: 'people is not sorted by height. The answers should stand in the order of people.', pic: { type: 'tokens', lines: ['const line = ⟦sort:sortByHeight(people)⟧', 'line.forEach((p, i) => {', '  ⟦add:addStarted(open, p.height)⟧', '  while (⟦old:open.top?.to < p.height⟧)', '    open.pop()', '  out[⟦place:i⟧] = ⟦top:open.top?.name⟧', '})'] }, path: ['place'], tempting: 'sort', miss: { sort: 'The walk has to go from short to tall. That is needed.', add: 'Costumes that begin by now come into play. Right.', old: 'Too short for this one, so too short for all who follow. Right.', top: 'The closest cut in play. Right.' }, nudge: 'Who is number 0 after sorting?', aha: 'i counts the sorted line. Carry the old place of each person along, and write the answer there.' },
        ],
      },
      {
        term: 'Valid Parenthesis String', idea: 'Brackets with jokers that may open, close or vanish. Do not try the jokers out. Walk along and keep the fewest and the most brackets that could be open now. The fewest never goes below zero.',
        formula: 'joker: fewest − 1, most + 1', use: 'Stock lists with unclear entries, forms with unknown answers: carry the range of what is possible, not each possibility.',
        breaks: 'Each joker more makes it three times slower. Then something still tries all meanings, often a function that calls itself.',
        steps: [
          (r) => {
            const book = r.shuffle(['in', 'in', 'in', '?', r.pick(['out', '?']), r.pick(['in', '?'])]).slice(0, 5), all = inside(book); if (all.some((x) => !x.length)) return null; const want = all[4], lo = want[0], hi = want[want.length - 1]; if (want.length < 3 || want.length > 5 || hi > 5) return null;
            return { kind: 'mark', from: 'Night porter', goal: 'How many could be inside now? Mark every number that is possible.', say: 'The house was empty at first. A ? is a smudge in my book: somebody in, somebody out, or only ink.', pic: { type: 'group', way: 'down', pics: [{ type: 'row', items: book.map((t) => ({ t, fill: t === '?' ? 'lilac' : t === 'in' ? 'sage' : 'peach' })), max: 54 }, { type: 'row', items: seq(7).map(String), max: 46, touch: true }] }, want, fills: ['butter'], miss: Object.fromEntries(seq(7).map((x) => [x, x < lo ? `It can not be fewer than ${lo}, however you read the smudges.` : x > hi ? `It can not be more than ${hi}, however you read the smudges.` : `${x} is possible. Read the smudges once more.`])), nudge: 'Read every smudge as "in" once, then the other way.', aha: `Anything from ${lo} to ${hi}. You need only the two ends, not each way to read the book.` };
          },
          (r) => {
            const book = ['in', ...seq(4).map(() => r.pick(['in', 'out', '?', '?']))], all = inside(book); if (all.some((x) => !x.length)) return null; const lo = all.map((x) => x[0]), hi = all.map((x) => x[x.length - 1]);
            if (lo[4] !== 0 || hi[4] < 1 || Math.max(...hi) < 2 || Math.max(...hi) > 4 || !seq(4).some((i) => lo[i] === 0 && book[i + 1] !== 'in') || !book.includes('out') || !book.slice(1).includes('in')) return null;
            const slots = seq(4).flatMap((i) => [6 + i, 11 + i]);
            return { kind: 'fill', goal: 'Fill in the fewest and the most who can be inside.', say: 'Fill in each column as if the book ended there. A ? is in, out or only ink.', pic: { type: 'grid', side: ['book', 'fewest', 'most'], cells: [book.map((t) => ({ t, fill: t === '?' ? 'lilac' : t === 'in' ? 'sage' : 'peach' })), ['1', '', '', '', ''], ['1', '', '', '', '']], max: 50 }, slots, want: Object.fromEntries(slots.map((id) => [id, id < 10 ? lo[id - 5] : hi[id - 10]])), tray: seq(Math.max(...hi) + 1), reuse: true, no: 'in: both up. out: both down. ?: fewest down, most up. Never below 0.', nudge: 'Nobody can leave an empty house.', aha: `At the end 0 to ${hi[4]}. The house can be empty, so the book can be true.` };
          },
          { kind: 'choose', from: 'Signe, door sensors', goal: 'How do you find out?', say: 'A building logs "opened" or "closed", but not which door. 3 million lines, some unreadable. All were shut at first. Can they all be shut now?', right: 'Track the fewest and the most open doors', wrong: [['Try each meaning of each unreadable line', 'Twenty unreadable lines already make 3.5 billion logs.'], ['Compare the total of openings and closings', 'A closing that comes before its opening goes unnoticed.'], ['Leave the unreadable lines out', 'Then a log that needs one of them as a closing is called wrong.']], nudge: 'What did you write under the porter\'s book?', aha: 'Two numbers replace billions of readings. One walk, and no guess has to be taken back.' },
          (r) => {
            const good = [['(*)', 'Read the star as nothing and it is fine.'], ['(*))', 'Read the star as an opening one.'], ['**)', 'One star opens, the other is nothing.'], ['(**', 'One star closes, the other is nothing.'], ['*(*', 'The last star closes it, the first is nothing.'], ['()*', 'Read the star as nothing and it is fine.']];
            const bad = [['*)(', 'Who closes the last one?'], ['((*', 'Two are open. One star can close only one of them.'], ['())*', 'The second closing one has no partner. The star comes too late.'], ['*((', 'Two are open, and nothing comes after them.'], [')*(', 'It begins with a closing one. Nothing is open yet.'], ['(*)))', 'Three close, and at most two can be open.']];
            const list = r.shuffle([...r.sample(good, 3), ...r.sample(bad, 3)]), t = list.map((x) => x[0]);
            return { kind: 'mark', goal: 'Which of these can not be saved, whatever the stars mean?', say: 'Brackets must open and close in pairs. A star is "(", ")" or nothing.', pic: { type: 'grid', cells: [t.slice(0, 2), t.slice(2, 4), t.slice(4, 6)], wide: 130, max: 60 }, want: seq(6).filter((i) => !savable(t[i])), fills: ['rose'], miss: Object.fromEntries(list.map((x, i) => [i, x[1]])), nudge: 'Too many closed on the way, or too many open at the end.', aha: 'Two ways to fail: the most drops below 0 on the way, or the fewest is above 0 at the end.' };
          },
        ],
      },
      {
        term: 'Car Pooling', idea: 'Is there ever more on board than fits? Write a plus where a group gets on and a minus where it gets off. Add up from left to right: the running sum is the load.',
        formula: 'load = sum of all changes so far', use: 'Bandwidth, hotel beds, jobs that run side by side: many stretches, and one question about every point.',
        breaks: 'The load does not come back to zero at the end. Somebody gets on and never gets off, or the last stop lies outside the array.',
        steps: [
          (r) => {
            const n = 6, rows = seq(4).map(() => { const a = r.int(0, 4); return [a, Math.min(n, a + r.int(1, 4)), r.int(1, 5)]; }), load = seq(n).map((i) => sum(rows.filter(([a, b]) => i >= a && i < b).map((x) => x[2]))), top = Math.max(...load), at = load.indexOf(top); if (load.filter((x) => x === top).length > 1 || load.some((x) => !x) || rows.filter(([a, b]) => at >= a && at < b).length < 2) return null;
            const big = rows.reduce((m, x) => (x[2] > m[2] ? x : m)), lure = seq(n).find((i) => i !== at && i >= big[0] && i < big[1]);
            return { kind: 'trace', from: 'Bus driver', goal: 'Where is the bus fullest? Tap below that stretch.', say: 'Each row is a group with its size. Each column is the stretch after that stop.', pic: { type: 'grid', head: seq(n).map((i) => String(i + 1)), side: ['A', 'B', 'C', 'D', ''], cells: [...rows.map(([a, b, p]) => seq(n).map((i) => (i >= a && i < b ? { t: String(p), fill: 'sky' } : ''))), seq(n).map(() => ({ t: '?', fill: 'butter' }))], max: 40 }, touch: seq(n).map((i) => 4 * n + i), path: [4 * n + at], ...(lure === undefined ? {} : { tempting: 4 * n + lure }), miss: Object.fromEntries(load.map((x, i) => [4 * n + i, `On board there: ${x}. Somewhere else it is more.`])), no: 'Somewhere else it is more.', nudge: 'Add up the columns.', aha: `${top} people after stop ${at + 1}. What counts is who is on board together, not how many ride in all.` };
          },
          (r) => {
            const n = 5, trips = seq(3).map(() => { const a = r.int(1, 4); return [r.int(2, 5), a, r.int(a + 1, 5)]; }), ch = seq(n).map((i) => sum(trips.map(([p, a, b]) => (a === i + 1 ? p : b === i + 1 ? -p : 0)))); if (ch.filter((x) => !x).length > 1 || !ch[0] || !ch[4] || new Set(trips.map((x) => `${x[1]}${x[2]}`)).size < 3) return null;
            const run = ch.map((_, i) => sum(ch.slice(0, i + 1))), tray = [...new Set([...ch, ...ch.map((x) => -x)])].sort((x, y) => x - y).map(signed); if (tray.length > 9) return null;
            return { kind: 'fill', goal: 'Write what changes at each stop: on plus, off minus.', say: `Three groups: ${trips.map(([p, a, b]) => `${p} people from stop ${a} to ${b}`).join(', ')}.`, pic: { type: 'grid', head: seq(n).map((i) => String(i + 1)), side: ['stop'], cells: [seq(n).map(() => '')], max: 56 }, slots: seq(n), want: Object.fromEntries(ch.map((x, i) => [i, signed(x)])), tray, reuse: true, no: 'Who gets on there, and who gets off? People who stay seated do not count.', nudge: 'Take one group at a time: where on, where off?', aha: `Added up from the left: ${run.join(', ')}. That is the load after every stop.` };
          },
          (r) => { const x = r.pick([5, 10, 15, 20]), a = r.int(4, 14), b = a + r.int(4, 12); return { kind: 'pad', from: 'Esra, web shop', goal: `I note −${x} on day ${a}. On which day do I note +${x}?`, say: `A coupon takes ${x} off from day ${a} to day ${b}, both days included. There are 500,000 coupons, so I note only the changes and add up once.`, answer: b + 1, traps: [[b, `On day ${b} the coupon still counts.`], [b - a, 'That is how far apart the two days are.'], [b - a + 1, 'That is how many days it lasts.']], nudge: 'Which is the first day without the coupon?', aha: `Day ${b + 1} is the first one without it. Two notes for each coupon, however long it runs.` }; },
          { kind: 'trace', from: 'Malik, review', goal: 'It says the bus is too full. Tap why.', say: 'Four seats. Four people get off at stop 5, and four others get on there.', pic: { type: 'tokens', lines: ['for (const t of trips) {', '  change[t.from] ⟦plus:+=⟧ t.n', '  change[⟦to:t.to + 1⟧] -= t.n', '}', 'for (const c of change) {', '  load ⟦add:+=⟧ c', '  if (load ⟦over:>⟧ seats) ⟦no:return false⟧', '}'] }, path: ['to'], tempting: 'over', miss: { plus: 'They get on there. Right.', add: 'Adding up from stop to stop. Right.', over: 'Exactly full is still allowed. Right.', no: 'Too full means no. But was it really too full?' }, nudge: 'Where do the first four stop counting?', aha: 'At stop 5 they are off, so the minus belongs at t.to. Only days that still count need the + 1.' },
        ],
      },
      {
        term: 'Burst Balloons', idea: 'What each balloon brings depends on who is gone already, so asking for the first one helps little. Ask which one goes last: it stands alone, and everything to its left and right is settled separately.',
        formula: 'best(stretch): try each one as the last', use: 'Joining, cutting or multiplying in a row, when the order changes the price.',
        breaks: 'The total is too low, though each step took the most points on offer. The best step now can spoil the next ones: try each last one instead.',
        steps: [
          (r) => {
            const row = r.sample([2, 3, 4, 5, 6, 7], 3), k = r.int(0, 2), v = row[k], full = v * (row[k - 1] ?? 1) * (row[k + 1] ?? 1);
            return { kind: 'pad', from: 'Fairground', goal: `The ${v} stays until last. How many points does it bring?`, say: 'Take a lantern away: its number times both neighbours. The row closes up, and a wall counts 1.', pic: { type: 'row', items: [{ art: 'wall', t: '1' }, ...row.map((t, i) => ({ art: 'bulb', t: String(t), fill: i === k ? 'butter' : 'paper' })), { art: 'wall', t: '1' }], max: 60 }, answer: v, traps: [[full, 'Those neighbours are gone by then.'], [1, 'That is a wall. The lantern itself counts too.'], [v + 2, 'Times the walls, not plus.']], nudge: 'Who stands next to it when it is the last one?', aha: `1 × ${v} × 1 = ${v}. Whoever goes last stands alone between the walls.` };
          },
          (r) => {
            const [a, b, c] = r.sample([2, 3, 4, 5, 6, 7, 8], 3), tray = [...new Set([a * b, b, b * c, a * b * c, a, c])].sort((x, y) => x - y); if (new Set([a * b, b, b * c]).size < 3) return null;
            return { kind: 'fill', goal: 'How many points does each one bring?', say: `Its number times both neighbours at that moment. Walls count 1. The ${b} in the middle goes last.`, pic: { type: 'grid', side: ['light', 'points'], cells: [[a, b, c].map((t, i) => ({ t: String(t), fill: i === 1 ? 'butter' : 'sky' })), ['', '', '']], wide: 76, max: 56 }, slots: [3, 5, 4], want: { 3: a * b, 4: b, 5: b * c }, tray, reuse: true, miss: { 3: `Between the wall and the ${b}: 1 × ${a} × ${b}.`, 5: `Between the ${b} and the wall: ${b} × ${c} × 1.`, 4: 'When it goes, both neighbours are gone.' }, no: 'Who stands left and right of it at that moment?', nudge: 'Does it matter which of the outer two goes first?', aha: `${a * b} and ${b * c}, whichever of the two goes first. The last one splits the row into two halves.` };
          },
          { kind: 'choose', from: 'Tamar, video export', goal: 'Which question splits this into two smaller problems?', say: 'I join 40 clips into one film. Each join takes two neighbours and costs as many minutes as both together. The order changes the bill.', right: 'Which join comes last?', wrong: [['Which join comes first?', 'Then one row of 39 is left. Smaller, but not split.'], ['Which join is cheapest at the moment?', 'For clips of 6, 4, 4, 6 that costs 42 minutes. 40 is possible.'], ['Which clip is the longest?', 'Good to know. It does not say where to split.']], nudge: 'After which answer do left and right no longer touch?', aha: 'Everything left of the last join is its own small film, and so is everything right of it.' },
          (r) => { const n = r.int(4, 9), all = n * (n + 1) / 2, orders = fact(n).toLocaleString('en-GB'); return { kind: 'pad', from: 'Olek, review', goal: 'How many totals do I have to keep?', say: `One best total for each stretch of neighbours, from a single lantern up to the whole row. The row has ${n} lanterns.`, answer: all, traps: [[n * n, 'The longer stretches are counted twice, once from each end.'], [n * (n - 1) / 2, 'The single lanterns count too.'], [fact(n), 'That is the number of orders. Nobody wants to try them all.']], nudge: 'How many stretches begin at the first one? At the second?', aha: `${all} totals instead of ${orders} orders. Each one asks: who goes last in here?` }; },
        ],
      },
    ],
  });
})();
})();
