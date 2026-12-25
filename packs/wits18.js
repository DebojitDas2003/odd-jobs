// Fast Lane
(() => {
// Quick Sums: short ways in the head, why they are true, and where they slip.
(() => {
  const seq = (n) => [...Array(n).keys()], up = (a, b) => a - b, num = ODD.num, two = (n) => String(n).padStart(2, '0');
  const fresh = (v, list) => list.filter(([n], i) => n !== v && n > 0 && list.findIndex(([m]) => m === n) === i);
  const digits = (n) => String(n).split('').map(Number), sum = (n) => digits(n).reduce((a, b) => a + b, 0), root = (n) => (n < 10 ? n : root(sum(n)));
  const tray = (need, more, size = 7) => [...new Set([...need, ...more])].slice(0, Math.max(size, new Set(need).size));
  ODD.set({
    id: 'quicksums',
    ideas: [
      {
        term: 'Adding from the left', idea: 'On paper you start at the right, because of the carries. In the head, start with the largest pieces and keep one running total. You have a good estimate at once, and every further step only improves it.',
        formula: '478 + 356: 700, 820, 834', use: 'Checking a bill, comparing offers, seeing whether a number can be right before you open the calculator.', breaks: 'The running total slips away. Say it aloud after each step, and add only one thing at a time.',
        steps: [
          (r) => { const a = r.int(24, 78), b = r.int(24, 78), ta = a - a % 10, tb = b - b % 10, o = a % 10 + b % 10, t = ta + tb; if (o < 11 || a === b) return null; return { kind: 'fill', from: 'Flea market', goal: `A lamp for ${a}, a chair for ${b}. What is it together?`, say: 'Big pieces first, crumbs after.', pic: { type: 'grid', cells: [[{ t: `${ta} + ${tb}`, fill: 'sky' }, ''], [{ t: `${a % 10} + ${b % 10}`, fill: 'sky' }, ''], [{ t: 'together', fill: 'butter' }, '']], wide: 120, max: 58 }, slots: [1, 3, 5], want: { 1: t, 3: o, 5: t + o }, tray: tray([t, o, t + o], [t + o - 10, t + 10, o - 10, t + o + 10]).sort(up), no: 'Tens with tens, ones with ones, then the two results.', nudge: 'The tens are the big pieces. Start there.', aha: `After one step you knew it: ${t} and a bit. The ones only made it exact.` }; },
          (r) => { const a = r.int(125, 689), b = r.int(125, 689), at = (n, k) => Math.floor(n / k) % 10 * k, h = at(a, 100) + at(b, 100), t = at(a, 10) + at(b, 10), o = a % 10 + b % 10; if (t < 110 || o < 11) return null; const p = [h, h + t, h + t + o], more = [...new Set([h + t - 100, a + b - 10, a + b - 100, t, h + 100])].filter((v) => !p.includes(v)); if (more.length < 3) return null; const cells = r.shuffle([...p, ...r.sample(more, 3)]); return { kind: 'trace', goal: `${a} + ${b}. Tap the running total, step by step.`, say: 'Hundreds first. Then the tens on top of that. Then the ones.', pic: { type: 'grid', cells: [cells.slice(0, 3), cells.slice(3)], wide: 92, max: 64 }, path: p.map((v) => cells.indexOf(v)), whys: ['Only the hundreds for now.', `Now the tens on top of ${h}: ${at(a, 10)} + ${at(b, 10)}.`, `Only the ones are missing: ${a % 10} + ${b % 10}.`], nudge: 'Three totals, each a little larger than the one before.', aha: `${p.join(', ')}. You are saying the answer while you work it out.` }; },
          (r) => { const W = seq(3).map(() => r.int(2, 19)), d = seq(3).map(() => r.pick([1, 2, 3, 5])), S = W.reduce((p, q) => p + q, 0), D = d.reduce((p, q) => p + q, 0), c = 100 * S - D; if (new Set(W).size < 3) return null; return { kind: 'pad', from: 'Corner shop', goal: 'What do the three cost together?', say: 'You have a note in your hand and three people behind you.', pic: { type: 'row', items: ['cup', 'book', 'candle'].map((art, i) => ({ art, t: ((100 * W[i] - d[i]) / 100).toFixed(2) })), max: 92 }, answer: c / 100, traps: fresh(c / 100, [[S, 'Nearly. Each price is a few cents below the round one.'], [(100 * S + D) / 100, 'The cents come off, they do not go on.'], [(c - 100) / 100, 'One whole coin got lost. Round up first, then take the cents off.']]), nudge: 'What would it be with round prices?', aha: `${S} minus ${D} cents. Round up first, then take the crumbs off again.` }; },
          (r) => { const n = seq(4).map(() => r.int(1, 6) * 1000 + r.pick([2, 3, 4, 6, 7, 8]) * 100 + r.int(1, 8) * 10), S = n.reduce((p, q) => p + q, 0), low = n.reduce((p, q) => p + Math.floor(q / 1000) * 1000, 0), v = Math.round(S / 1000) * 1000; if (Math.abs(S - v) > 300 || v === low || v >= low + 4000 || !n.some((x) => x % 1000 < 500)) return null; return { kind: 'choose', from: 'Tuva, budget', goal: 'Roughly what do the four cost together?', say: 'I need one number before the next slide.', pic: { type: 'row', items: n.map((x) => num(x)), max: 78 }, right: `About ${num(v)}`, wrong: [[`About ${num(low)}`, `Those are only the thousands. The rest adds ${num(S - low)}.`], [`About ${num(low + 4000)}`, 'You rounded every one of them up. Not all were close to it.'], [`About ${num(v * 10)}`, 'One zero too many. They cost a few thousand each.']], nudge: 'Add the thousands. Then look at the hundreds once.', aha: `The thousands make ${num(low)}, the rest about ${num(v - low)}. Two steps, good enough for a slide.` }; },
        ],
      },
      {
        term: 'Multiplying by a neighbour', idea: 'Times 10 and times 100 are free. So go to the nearest of them and repair: 11 is 10 and one more, 99 is 100 without one, 25 is a quarter of 100. The repair is always one easy step.',
        formula: 'n × 25 = n × 100 ÷ 4', use: 'Prices, quarters of a budget, hours at a fixed rate, all the sums that come up in a call.', breaks: 'Not sure which way to repair? Try it with a small number: 2 × 99 is 198, so something comes off.',
        steps: [
          (r) => { const a = r.int(1, 8), b = r.int(1, 8), n = 10 * a + b; if (a === b || a + b > 9) return null; return { kind: 'fill', goal: `11 boxes of ${n} eggs. Add the two rows.`, say: '11 boxes are 10 boxes and one more.', pic: { type: 'grid', side: ['10 boxes', '1 box', '11 boxes'], cells: [[a, b, 0], [null, a, b], ['', '', '']], wide: 62, max: 58 }, slots: [6, 7, 8], want: { 6: a, 7: a + b, 8: b }, tray: tray([a, a + b, b], [0, Math.abs(a - b), a + b - 1, 9, 1]).sort(up), reuse: true, no: 'Go down that column and add what stands there.', nudge: 'Every column is a very small sum.', aha: `${11 * n}: the ${a} and the ${b} move apart, and their sum sits in between.` }; },
          (r) => { const n = r.int(6, 24) * 4; return { kind: 'pair', from: 'Market stall', goal: 'Which short way belongs to which sum?', say: 'Same result, much less work.', pairs: [[`${n} × 25`, `${num(100 * n)} ÷ 4`, '100 times and then a quarter of it: that is 25 times.'], [`${n} × 99`, `${num(100 * n)} − ${n}`, '100 times, and once taken off: that is 99 times.'], [`${n} × 11`, `${num(10 * n)} + ${n}`, '10 times and once more: that is 11 times.'], [`${n} × 5`, `${num(10 * n)} ÷ 2`, 'Half of 10 times: that is 5 times.']], nudge: 'First 10 or 100. Then ask: too much, or not enough?', aha: 'All four live next door to 10 or 100. Go there first, then repair.' }; },
          (r) => { const a = r.int(2, 8), b = r.int(3, 9), n = 10 * a + b, s = a + b; if (s < 11) return null; return { kind: 'choose', goal: `What is 11 × ${n}?`, say: 'You know the trick: move the digits apart, put their sum in between.', right: 11 * n, wrong: [[Number(`${a}${s}${b}`), `Only one digit fits in between. The 1 of ${s} moves on to the ${a}.`], [100 * a + 10 * (s - 10) + b, `The 1 of ${s} got lost on the way.`], [10 * n, 'That is 10 times. Once more is missing.']], nudge: `${a} + ${b} has two digits. Where does the first one go?`, aha: `${a} + ${b} = ${s}: write the ${s - 10}, carry the 1 to the ${a}. That makes ${11 * n}.` }; },
          (r) => { const n = r.int(12, 60), P = r.pick([100, 200, 300, 400]), v = n * P - n; return { kind: 'pad', from: 'Nurlan, licences', goal: 'What does it cost for the whole team?', say: `${n} seats at ${P - 1} each. The call ends in a minute.`, answer: v, traps: fresh(v, [[n * P, `That is at ${P}. Each seat costs 1 less.`], [n * P - 1, `Not 1 off in all, but 1 off for each of the ${n}.`], [n * P + n, 'The 1 comes off, it does not go on.']]), nudge: `What would it be at ${P} each?`, aha: `${num(n * P)} minus ${n}. The repair is as large as the team.` }; },
        ],
      },
      {
        term: 'Squares near a round number', idea: 'Take the nearest round number and see how far you are off. Twice the round number times that distance comes off, or goes on. The small square of the distance is always added.',
        formula: '(r − d)² = r² − 2 × r × d + d²', use: 'Areas, quick checks of size, and tests that take your calculator away.', breaks: 'The last two digits are wrong. The small square is added even below the round number, and it needs two places: 09, not 9.',
        steps: [
          (r) => { const d = r.int(2, 9), x = 100 - d; return { kind: 'trace', from: 'Carpet cutter', goal: 'Which piece did I take off twice?', say: `It was 100 by 100. I took off the whole right strip, ${d} wide. And then the whole bottom strip, ${d} high.`, pic: { type: 'grid', head: [x, d].map(String), side: [x, d].map(String), cells: [[{ t: `${x} × ${x}`, fill: 'sage' }, { t: `${x} × ${d}`, fill: 'sky' }], [{ t: `${d} × ${x}`, fill: 'sky' }, { t: `${d} × ${d}`, fill: 'sky' }]], wide: 120, max: 84 }, path: [3], miss: { 0: 'That is the carpet that stays.', 1: 'That lies only in the right strip.', 2: 'That lies only in the bottom strip.' }, nudge: 'Each strip runs all the way into the corner.', aha: `So ${x} × ${x} is ${num(10000)} − ${100 * d} − ${100 * d}, with the ${d * d} put back.` }; },
          (r) => { const d = r.int(3, 9), n = 100 - d, h = String(n - d), q = two(d * d), t = tray([String(d), h, q, h + q], [`${n}${q}`, String(n), String(2 * d), `${n - d}${two(2 * d)}`], 8); return { kind: 'fill', goal: `Square ${n} without paper.`, say: 'Two small sums, and you write the results side by side.', pic: { type: 'grid', cells: [[{ t: `from ${n} to 100`, fill: 'sky' }, ''], [{ t: `${n} minus that`, fill: 'sky' }, ''], [{ t: 'the gap squared', fill: 'sky' }, ''], [{ t: `${n} × ${n}`, fill: 'butter' }, '']], wide: 136, max: 52 }, slots: [1, 3, 5, 7], want: { 1: String(d), 3: h, 5: q, 7: h + q }, tray: t.sort((x, y) => x - y), reuse: true, no: 'The gap to 100, then the gap taken off once more, then the gap squared.', nudge: 'How far is it to 100?', aha: `${h} hundreds, and ${d * d} on top. Close to 100, a square is two small sums.` }; },
          (r) => { const e = r.pick([-9, -8, -7, -6, -4, -3, -2, 2, 3, 4, 6, 7, 8, 9]), n = 50 + e, v = n * n, k = Math.abs(e); return { kind: 'pad', goal: `And what is ${n} × ${n}?`, say: '50 × 50 is 2,500. This time you are close to 50, not to 100.', answer: v, traps: fresh(v, [[(25 + 2 * e) * 100 + e * e, `Two hundreds for each step is the way for 100. Here it is one.`], [(25 + e) * 100, `Nearly. The ${k} squared is missing.`], [2500 + e * e, 'The small square is there. The hundreds have to move, too.'], [2500 - e * e, 'The small square always goes on. And the hundreds have to move.']]), nudge: `How far from 50? 2 × 50 × that, and then the small square.`, aha: `${25 + e} hundreds and ${e * e}. Around 50 each step moves it by one hundred.` }; },
          (r) => { const m = r.pick([20, 30, 40, 50, 60, 70, 80]), d = r.int(2, 6), a = m - d, b = m + d, v = m * m - d * d; return { kind: 'choose', from: 'Tiler', goal: `How many tiles are ${a} rows of ${b}?`, say: 'I have the bags open already. Quick, please.', pic: { type: 'row', items: [String(a), '×', String(b)], max: 84 }, right: v, wrong: [[m * m, `That is ${m} × ${m}. The full square is always a little larger.`], [m * m + d * d, 'The small square comes off here.'], [m * m - d, `Not ${d} comes off, but ${d} × ${d}.`]], nudge: `Which number lies halfway between ${a} and ${b}?`, aha: `Halfway lies ${m}: ${num(m * m)} − ${d * d} = ${num(v)}. Works for any two with a round middle.` }; },
        ],
      },
      {
        term: 'Splitting a product', idea: 'A product is a rectangle, and you may cut it where it gets easy: 14 × 6 is 10 × 6 and 4 × 6. Or change its shape: 35 × 16 is 70 × 8. The area stays the same.',
        formula: 'a × (b + c) = a × b + a × c', use: 'Prices for many seats, pixels on a screen, storage for many rows, all without a calculator.', breaks: 'The result is too small. A piece of the rectangle was never counted: sketch it and tick the pieces off.',
        steps: [
          (r) => { const u = r.int(2, 9), b = r.int(3, 9), v = b * (10 + u); if (u === b) return null; return { kind: 'fill', from: 'Hall manager', goal: `${b} rows of ${10 + u} chairs. How many are there?`, say: 'I walked down the middle and counted left and right on their own.', pic: { type: 'grid', head: ['10 chairs', `${u} chairs`], side: [`${b} rows`, 'in all'], cells: [['', ''], ['', null]], wide: 104, max: 70 }, slots: [0, 1, 2], want: { 0: 10 * b, 1: b * u, 2: v }, tray: tray([10 * b, b * u, v], [10 * b + u, 10 + b, v + 10, b + u, v - 10]).sort(up), reuse: true, no: 'Rows times chairs on each side, then both sides together.', nudge: `Forget the ${u} for a moment. What are ${b} rows of 10?`, aha: `${10 * b} + ${b * u} = ${v}. Cut where one of the pieces is free.` }; },
          (r) => { const a = r.pick([15, 25, 35, 45, 55]), b = r.pick([12, 14, 16, 18]), good = [`${2 * a} × ${b / 2}`, `${a} × 10 + ${a} × ${b - 10}`, `${a} × 20 − ${a} × ${20 - b}`], bad = [[`${2 * a} × ${2 * b}`, 'Both sides doubled: that is four times as much.'], [`${a + 1} × ${b - 1}`, 'Moving 1 across works for sums, not for products.'], [`${a} × 10 + ${b - 10}`, `The other ${b - 10} need their ${a}, too.`]]; if ((a + 1) * (b - 1) === a * b) return null; const all = r.shuffle([...good.map((t) => [t]), ...bad]); return { kind: 'mark', goal: `Mark everything that is the same as ${a} × ${b}.`, say: 'Three are right. Nobody has to work out the result.', pic: { type: 'grid', cells: [0, 2, 4].map((i) => [all[i][0], all[i + 1][0]]), wide: 150, max: 60 }, want: seq(6).filter((i) => !all[i][1]), miss: Object.fromEntries(seq(6).filter((i) => all[i][1]).map((i) => [i, all[i][1]])), nudge: 'Think of rows and seats. Are all the seats still there?', aha: `${2 * a} × ${b / 2} is the nicest one: double here, halve there, and ${a * b} stays.` }; },
          (r) => { const t = r.int(2, 5) * 10, u = r.int(2, 9), s = r.int(1, 4) * 10, w = r.int(2, 9), v = (t + u) * (s + w); if (t === s) return null; return { kind: 'trace', from: 'Anselm, at the till', goal: 'Which two pieces are missing? Tap them.', say: `${t + u} × ${s + w}: I took tens times tens and ones times ones, and got ${num(t * s + u * w)}. That is too little.`, pic: { type: 'grid', head: [s, w].map(String), side: [t, u].map(String), cells: [[`${t} × ${s}`, `${t} × ${w}`], [`${u} × ${s}`, `${u} × ${w}`]], wide: 120, max: 80 }, path: [[1, 2]], no: 'That one is in the sum already.', nudge: 'Every part of one number meets every part of the other.', aha: `${t * s} + ${t * w} + ${u * s} + ${u * w} = ${num(v)}. Two cuts make four pieces, not two.` }; },
          (r) => { const T = r.pick([100, 100, 200, 50]), p = r.int(11, T - 11), q = T - p, c = r.int(12, 89); if (p === q || c % 10 === 0 || p % 10 === 0) return null; const v = T * c; return { kind: 'pad', from: 'Delivery yard', goal: 'How many bottles came in all?', say: `${p} crates of ${c} bottles on Monday, ${q} crates of ${c} on Tuesday.`, answer: v, traps: fresh(v, [[2 * v, `There are ${c} in every crate, not ${2 * c}.`], [p * c, 'That is Monday alone.'], [q * c, 'That is Tuesday alone.'], [T + c, 'Every crate holds that many. Multiply.']]), nudge: 'How many crates are that together?', aha: `${p} + ${q} = ${T} crates of ${c}. Put together what belongs together before you multiply.` }; },
        ],
      },
      {
        term: 'Casting out nines', idea: '10, 100 and 1,000 all leave 1 when you divide them by nine. So a number leaves the same rest as the sum of its digits. Do the sum with these small rests and compare.',
        formula: '4,825 → 19 → 10 → 1', use: 'A fast test of a long product, and the family of check digits on tickets and invoices.', breaks: 'You lost a rest on the way. Remember that nine counts as nothing here: 9 and 0 are the same.',
        steps: [
          (r) => { const [h, t, u] = seq(3).map(() => r.int(1, 8)); if (new Set([h, t, u]).size < 3) return null; const n = 100 * h + 10 * t + u; return { kind: 'fill', from: 'Coin counter', goal: 'Pack each heap into bags of nine. What is left over?', say: `${n} coins, in three heaps.`, pic: { type: 'grid', head: ['heap', 'left over'], cells: [100 * h, 10 * t, u].map((v) => [{ t: String(v), fill: 'sky' }, '']), wide: 110, max: 58 }, slots: [1, 3, 5], want: { 1: h, 3: t, 5: u }, tray: seq(9), reuse: true, no: 'One coin is left over from every ten. And from every hundred.', nudge: 'Start small: what is left over from ten coins?', aha: `${h}, ${t} and ${u}. Those are the digits of ${n}, and that is no accident.` }; },
          (r) => { const n = r.int(1234, 98765), s = sum(n), v = root(n), k = digits(s); if (s < 12 || v === 9 || digits(n).includes(0)) return null; return { kind: 'pad', goal: `Add up the digits of ${n}, again and again, until one is left.`, say: 'One digit, please. That is all we want to know about it.', pic: { type: 'row', items: digits(n).map(String), max: 62 }, answer: v, traps: fresh(v, [[s, 'Two digits still. Add those up as well.'], [sum(s), 'Still two digits. Once more.'], [k[1], `Do not drop the ${k[0]} of ${s}. It counts, too.`]]), nudge: 'Digits that make 9 together can be crossed out at once.', aha: `${s}, then ${v}. Pack ${n} coins by nines, and ${v} would be left over.` }; },
          (r) => { const a = r.int(23, 89), b = r.int(23, 89), p = a * b, ra = root(a), rb = root(b); if (a === b || root(p) === 9) return null; const wrong = r.sample([10, -10, 100, -100, 20, -20, 200, -200], 3).map((d) => p + d); return { kind: 'choose', from: 'Old till', goal: `One of these is ${a} × ${b}. Find it without multiplying.`, say: `Add digits until one is left: ${a} comes down to ${ra}, ${b} to ${rb}.`, right: p, wrong: wrong.map((x) => [x, `That one comes down to ${root(x)}. It should be ${root(p)}.`]), nudge: `What is ${ra} × ${rb}? Bring that down to one digit.`, aha: `${ra} × ${rb} = ${ra * rb}, down to ${root(p)}. Only one of the four does the same.` }; },
          (r) => { const d = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4), n = Number(d.join('')), swap = (i, j) => { const x = d.slice(); [x[i], x[j]] = [x[j], x[i]]; return Number(x.join('')); }, pass = r.sample([swap(0, 1), swap(1, 2), swap(2, 3), swap(1, 3)], r.int(2, 3)), stop = r.sample([n + 10, n - 10, n + 100, n - 100, n + 1, n - 1, n + 20], 6 - pass.length), all = r.shuffle([...pass, ...stop]); if (new Set(all).size < 6 || stop.some((x) => (x - n) % 9 === 0 || x < 1000 || x > 9999)) return null; return { kind: 'mark', from: 'Aroha, accounts', goal: 'Mark the wrong totals that the nines test lets through.', say: `The right total is ${n}. These six were typed in by tired people.`, pic: { type: 'grid', cells: [all.slice(0, 3), all.slice(3)], wide: 92, max: 68 }, want: seq(6).filter((i) => pass.includes(all[i])), miss: Object.fromEntries(seq(6).filter((i) => !pass.includes(all[i])).map((i) => [i, `It comes down to ${root(all[i])}, the right one to ${root(n)}. The test catches it.`])), nudge: 'The test sees which digits there are, not where they stand.', aha: 'Swapped digits have the same sum. The test can prove a result wrong, never right.' }; },
        ],
      },
    ],
  });
})();
})();
(() => {
// Shortcuts: five ways to a right answer without working the whole thing out.
(() => {
  const seq = (n) => [...Array(n).keys()], n0 = (x) => ODD.num(x), whole = (x) => Number.isInteger(Math.round(x * 1e6) / 1e6), asc = (a, b) => a - b, uniq = (a) => [...new Set(a)];
  const down = (x) => Math.floor(x / 10) * 10, up = (x) => Math.ceil(x / 10) * 10;
  const odd2 = (r, lo, hi) => { let x = r.int(lo, hi); while (x % 10 === 0) x = r.int(lo, hi); return x; };
  ODD.set({
    id: 'shortcuts',
    ideas: [
      {
        term: 'Working back from the answers', idea: 'When the possible answers are on the page, put one into the story and see whether it holds. Checking is often quicker than solving. A try that fails may still tell you which way to go.',
        formula: 'try, compare, throw out', use: 'Multiple-choice tests, choosing a config value, finding the last build that still worked.',
        breaks: 'An answer passed the handy condition and fails another one. Test it against every line of the story before you believe it.',
        steps: [
          (r) => {
            const n = r.int(8, 15), P = n * (n + 1);
            return { kind: 'dial', from: 'Two neighbours', goal: 'Turn until the two house numbers fit.', say: `Our house numbers follow each other, like 4 and 5. Multiply them and you get ${P}.`,
              frames: seq(15).map((i) => ({ type: 'row', items: [{ art: 'house', t: String(i + 4) }, { art: 'house', t: String(i + 5) }, { t: String((i + 4) * (i + 5)), fill: 'butter' }], max: 84 })), start: 0, want: n - 4,
              low: 'Too small still. The product has to grow.', high: 'Too large. The product went past it.', nudge: 'Do not solve anything. Try a pair and look at the last card.', aha: `${n} × ${n + 1} = ${P}. Trying took a few turns. An equation would have taken a page.` };
          },
          (r) => {
            const [m1, m2] = r.pick([[3, 5], [4, 5], [3, 4], [3, 7]]), r1 = r.int(1, m1 - 1), r2 = r.int(1, m2 - 1), all = seq(40).map((i) => i + 10), a = (x) => x % m1 === r1, b = (x) => x % m2 === r2;
            const good = all.filter((x) => a(x) && b(x)), one = all.filter((x) => a(x) && !b(x)), two = all.filter((x) => !a(x) && b(x)), none = all.filter((x) => !a(x) && !b(x));
            if (good.length < 2 || one.length < 3 || two.length < 2) return null;
            const g = r.sample(good, 2).sort(asc), list = [...g, ...r.sample(one, 3), ...r.sample(two, 2), ...r.sample(none, 1)].sort(asc);
            const miss = {}; list.forEach((x, i) => { if (a(x) && b(x)) return; const m = a(x) ? m2 : m1, want = a(x) ? r2 : r1; miss[i] = `${x} packed in ${m}s leaves ${x % m} over, not ${want}.`; });
            return { kind: 'mark', from: 'Egg farm', goal: 'Tap every number of eggs that fits both notes.', say: `Packed in ${m1}s, ${r1} left over. Packed in ${m2}s, ${r2} left over. The note with the number is gone.`,
              pic: { type: 'grid', cells: [0, 1].map((y) => list.slice(4 * y, 4 * y + 4).map((x) => ({ t: String(x) }))), wide: 70, max: 62 }, want: g.map((x) => list.indexOf(x)), miss,
              nudge: 'Throw out all that fail the first note. Then look at the second.', aha: `${g[0]} and ${g[1]} pass both. Checking an answer is quicker than finding one.` };
          },
          (r) => {
            const a = r.int(1, 7), d = r.int(1, 9 - a), b = a + d, s = a + b, others = seq(9).map((i) => i + 1).filter((x) => x !== a && s - x > x && s - x <= 9);
            if (others.length < 2 || s < 6) return null;
            return { kind: 'choose', from: 'Ilse, on the phone', goal: 'Which platform does Ilse mean?', say: `My platform has two digits. Together they make ${s}. Swap them, and the number is ${9 * d} larger.`,
              right: 10 * a + b, wrong: [[10 * b + a, 'Swap those digits and the number gets smaller.'], ...r.sample(others, 2).map((x) => [10 * x + s - x, `Swapped it is ${10 * (s - x) + x}. That is ${9 * (s - 2 * x)} more, not ${9 * d}.`])],
              nudge: 'All of them pass the first clue. So begin with the second.', aha: `${b}${a} − ${a}${b} = ${9 * d}. Start with the clue that throws out the most.` };
          },
          (r) => {
            const s = r.int(6, 12), right = r.chance(0.5), last = r.chance(0.5), second = right ? 5 : 1, third = second + (last ? 1 : -1), size = (i) => s + i, gone1 = right ? [0, 1, 2, 3] : [3, 4, 5, 6], gone2 = seq(7).filter((i) => i !== third);
            return { kind: 'trace', from: 'Goran, on a ladder', goal: 'Which spanner next? Never more than three tries.', asks: ['Each try tells me: too small, too large, or it fits. Three tries, no more. Which one first?', `Size ${size(3)} is too ${right ? 'small' : 'large'}. And now?`, `Size ${size(second)} is too ${last ? 'small' : 'large'}. One more climb.`, `Size ${size(third)} fits. My knees say thank you.`],
              pic: { type: 'row', items: seq(7).map((i) => ({ art: 'wrench', t: String(size(i)) })), max: 50 }, path: [3, second, third], looks: [{}, { dims: gone1 }, { dims: gone2 }, { dims: gone2 }], tempting: 0,
              whys: ['With bad luck four or more are left after that. Two tries cannot settle four.', 'That one is ruled out, or it may leave two for a single try.', 'Only one size is left that can still fit.'],
              nudge: 'Which try throws out the most, whatever the answer is?', aha: 'Middle first, then the middle of what is left. Sorted answers in a test can be tried the same way.' };
          },
        ],
      },
      {
        term: 'Picking easy numbers', idea: 'When a question gives no amount and asks for a share, the amount does not matter. So choose one that is easy to cut: 100 for per cents, 12 or 60 for halves, thirds and quarters. Then count.',
        formula: 'no amount given: yours to choose', use: 'Checking a formula in a review, comparing two plans, per cents of a total nobody knows.',
        breaks: 'Two different numbers of your own lead to two different shares. Then the amount does matter, and the question has left something out.',
        steps: [
          (r) => {
            const [A, a, B, b, gone, part] = r.pick([['A third', 3, 'Half', 2, 8, 'two thirds'], ['A quarter', 4, 'A third', 3, 6, 'half'], ['Half', 2, 'A third', 3, 8, 'two thirds'], ['A third', 3, 'A quarter', 4, 6, 'half'], ['A sixth', 6, 'A fifth', 5, 4, 'a third'], ['Half', 2, 'Half', 2, 9, 'three quarters']]);
            const first = 12 / a, second = (12 - first) / b; if (first + second !== gone) return null; const base = r.int(0, 20);
            return { kind: 'mark', from: 'Host, at midnight', goal: 'Say 12 guests came. Tap as many as are gone by now.', say: `${A} of the guests went home at ten. ${B} of those still here left at eleven.`,
              pic: { type: 'grid', cells: [0, 1].map((y) => seq(6).map((x) => ({ person: base + (6 * y + x) * 6 }))), wide: 48, max: 56 }, rule: { name: 'sum', values: seq(12).map(() => 1), want: gone }, unit: 'guests',
              nudge: 'How many are still there to be counted at eleven?', aha: `${gone} of 12, so ${part} of the guests. Nobody told us the number, and nobody had to.` };
          },
          (r) => {
            const p = r.pick([10, 20, 30, 40, 50]), q = r.pick([10, 20, 30, 40, 50]), w = 10 + p / 10, h = 10 - q / 10, area = w * h, d = area - 100; if (!d) return null;
            const tray = uniq([w, h, 100, area, 100 + p - q, 10 + p, 20]).filter((x) => x > 0).sort(asc);
            return { kind: 'fill', from: 'Photo shop', goal: 'No size given. Say it was 10 by 10, and fill in the rest.', say: `The photo gets ${p}% wider and ${q}% lower. Does it need more paper than before?`,
              pic: { type: 'grid', head: ['before', 'after'], side: ['wide', 'high', 'paper'], cells: [[{ t: '10', fill: 'sky' }, ''], [{ t: '10', fill: 'sky' }, ''], ['', '']], wide: 90, max: 54 }, slots: [1, 3, 4, 5], want: { 1: w, 3: h, 4: 100, 5: area }, tray, reuse: true,
              no: 'Per cents of 10 are easy: 10% is 1. And paper is wide times high.', nudge: 'What is 10% of 10? And how much paper is 10 by 10?', aha: `${area} against 100: ${Math.abs(d)}% ${d > 0 ? 'more' : 'less'} paper. Starting from 100, the per cent appears by itself.` };
          },
          (r) => {
            const sq = r.chance(0.5), k = r.int(2, 5), c = sq ? 0 : r.pick([1, 2, 3, 4].map((x) => x * (k - 1))), A = sq ? 'n × n' : `n + ${c}`, B = `${k} × n`, fa = (n) => (sq ? n * n : n + c), fb = (n) => k * n, row = [0, 1, 2, 3, 4, 5, 7, 10], want = row.map((n, i) => (fa(n) === fb(n) ? i : -1)).filter((i) => i >= 0);
            if (!want.length || (!sq && c === 0)) return null; const v = want.map((i) => row[i]);
            return { kind: 'mark', from: 'Bruno, spreadsheets', goal: 'Tap every number that cannot tell the two rules apart.', say: `Is it ${A} or ${B}? I tried one number, both gave the same, so I kept the shorter one.`,
              pic: { type: 'grid', cells: [0, 1].map((y) => row.slice(4 * y, 4 * y + 4).map((n) => ({ t: `n = ${n}` }))), wide: 72, max: 56 }, want, miss: Object.fromEntries(row.map((n, i) => [i, `${A} gives ${fa(n)} there, ${B} gives ${fb(n)}. That one tells them apart.`]).filter(([i]) => !want.includes(i))),
              nudge: 'Put each number into both rules. Where do they agree?', aha: `At ${v.join(' and ')} they agree by accident. Test with two numbers, and make one of them large and dull.` };
          },
          (r) => {
            const [what, say, unit, hand] = r.pick([
              ['Copy job', 'We copy a files of b MB each, at c MB a second.', 'seconds', '2 files of 10 MB are 20 MB, at 5 a second: 4 seconds.'], ['Night reader', 'I have a chapters of b pages each, and I read c pages an hour.', 'hours', '2 chapters of 10 pages are 20 pages, at 5 an hour: 4 hours.'],
              ['Site manager', 'It takes a people b days. Now I have c people.', 'days', '2 people for 10 days are 20 days of work. Shared by 5, that is 4.'], ['Load test', 'We have a users with b requests a minute each. A server takes c a minute.', 'servers', '2 users with 10 requests make 20. At 5 each, that is 4 servers.'], ['Tile layer', 'I need a rows of b tiles. There are c tiles in a box.', 'boxes', '2 rows of 10 tiles are 20 tiles. With 5 in a box that is 4 boxes.']]);
            const no = (v) => `Say a = 2, b = 10, c = 5. This gives ${v}, by hand it is 4.`;
            return { kind: 'choose', mono: true, from: what, goal: `Which line gives the number of ${unit}?`, say, right: 'a * b / c', wrong: [['a * c / b', no(1)], ['b * c / a', no(25)], ['c / (a * b)', no(0.25)]], nudge: 'Put in 2, 10 and 5, and work it out by hand first.', aha: hand };
          },
        ],
      },
      {
        term: 'Estimate first', idea: 'Before any exact work, find a floor and a ceiling: round everything down, then round everything up. The true value is in between. Often only one choice on the list is, too.',
        formula: '40 × 50 < 47 × 53 < 50 × 60', use: 'Checking a bill, a load estimate or a chart in a meeting, before anybody has opened a laptop.',
        breaks: 'Two answers sit close together between floor and ceiling. Size cannot part them. Look at the last digit, or work it out.',
        steps: [
          (r) => {
            const n = r.pick([3, 4]), w = seq(n).map(() => r.int(2, 9)), off = seq(n).map(() => r.pick([-10, -5, -2, 2, 5, 10])), T = w.reduce((a, b) => a + b, 0), slip = off.reduce((a, b) => a + b, 0); if (T < 10 || T > 26 || Math.abs(slip) > 15) return null;
            const arts = r.sample(['bread', 'milk', 'candle', 'jar', 'orange', 'egg'], n);
            return { kind: 'dial', from: 'Till, long line', goal: 'Turn to the total, to the nearest coin.', say: 'No phone, no pencil. What will the till say, roughly?', pic: { type: 'row', items: w.map((x, i) => ({ art: arts[i], t: (x + off[i] / 100).toFixed(2) })), max: 74 },
              ticks: seq(20).map((i) => String(i + 8)), start: 0, want: T - 8, low: 'Round every price to a whole coin. Together they make more than that.', high: 'Round every price to a whole coin. Together they make less than that.', nudge: 'Round each price first. Some gain a little, some lose a little.', aha: `${w.join(' + ')} is ${T}. The cents nearly cancel each other out.` };
          },
          (r) => {
            const a = odd2(r, 31, 78), b = odd2(r, 31, 78), R = a * b, la = down(a), lb = down(b), lo = la * lb, hi = up(a) * up(b), near = R + r.pick([-1, 1]) * r.int(3, 12) * 10; if (a === b || near <= lo || near >= hi) return null;
            const list = r.shuffle([R, near, R * 10, Math.round(R / 10), hi + r.int(2, 9) * 10 + (R % 10), lo - r.int(2, 9) * 10 - (R % 10)]);
            if (new Set(list).size < 6) return null; const out = (v) => v <= lo || v >= hi;
            return { kind: 'mark', goal: 'Tap every answer that lies outside the two limits.', say: `${a} × ${b}. It must be more than ${la} × ${lb} and less than ${up(a)} × ${up(b)}.`, pic: { type: 'grid', cells: [0, 1].map((y) => list.slice(3 * y, 3 * y + 3).map((v) => ({ t: n0(v) }))), wide: 96, max: 60 },
              want: list.map((v, i) => (out(v) ? i : -1)).filter((i) => i >= 0), miss: Object.fromEntries(list.map((v, i) => [i, `${n0(v)} lies between ${n0(lo)} and ${n0(hi)}. It may stay for now.`]).filter(([i]) => !out(list[i]))), nudge: 'Work out the two limits. They are only small sums with zeros behind them.',
              aha: `Two of six are left, and nobody has worked out ${a} × ${b} yet.` };
          },
          (r) => {
            const a = r.pick([2, 3, 4, 6, 8, 9]), b = r.pick([1, 2, 3, 4, 6, 8]), t1 = r.pick([10, 20, 30]), t2 = r.pick([50, 60, 70, 80]), s = a + b, right = (a * t1 + b * t2) / s, swap = (a * t2 + b * t1) / s; if (a === b || b === 1 || !whole(right) || !whole(swap)) return null;
            const big = a > b ? t1 : t2, small = a > b ? t2 : t1;
            return { kind: 'choose', from: 'Jun, bath time', goal: 'Which answer survives? There is no need to calculate.', say: `${a} litres of water at ${t1}°, ${b} litres at ${t2}°, all into one tub. How warm does it get?`, unit: '°', right, wrong: [[(t1 + t2) / 2, 'The middle would need equal amounts of both.'], [swap, `Too close to ${small}. Most of the water had ${big}.`], [t1 + t2, 'Warmer than the warmest jug? Then sell the recipe.']],
              nudge: 'Between which two numbers? And nearer to which of them?', aha: `Between ${t1} and ${t2}, and nearer to ${big}, because there is more of that. Only ${right} is.` };
          },
          { kind: 'pair', from: 'Zanele, sales deck', goal: 'How busy is that really? Give each load its pace.', say: '"A million requests a day," says my slide. The room gasps. Should it?', pairs: [['1 million a day', 'about 12 a second', '12 times 86,400 seconds is about a million. That is one day.'], ['1 million an hour', 'about 280 a second', '280 times 3,600 is about a million. An hour has 3,600 seconds.'], ['100 million a day', 'about 1,200 a second', '1,200 times 86,400 seconds is about 100 million.'], ['10,000 a day', 'one every 9 seconds', 'A day has 86,400 seconds. One in nine of them makes nearly 10,000.']],
            extra: [['about 12,000 a second', 'That would be a billion a day. Nobody on the slide has that.']], nudge: 'A day has about 86,000 seconds, an hour 3,600.', aha: 'A million a day sounds huge. Spread evenly it is 12 a second. Keep that one in your pocket.' },
        ],
      },
      {
        term: 'Ruling out by last digit', idea: 'The last digit of a sum, difference or product depends only on the last digits that go in. Tens and hundreds never reach that place. So one small sum can throw out several answers. It does not work for dividing.',
        formula: '...3 × ...7 ends in 1', use: 'Checking totals on an invoice by eye, and tests that offer four long numbers.',
        breaks: 'You trusted a match. A wrong last digit proves that an answer is wrong. A fitting one proves nothing yet.',
        steps: [
          (r) => {
            const a = odd2(r, 21, 89), b = odd2(r, 21, 89), x = a % 10, y = b % 10; if (x === 1 || y === 1 || a === b) return null; const c = (n) => [Math.floor(n / 10), n % 10], tens = (d) => `That ${d} counts tens: ${d}0. Whatever it makes ends in 0.`;
            return { kind: 'mark', from: 'Lottery clerk', goal: 'Tap the two digits that settle how the result ends.', say: `Somebody wants only the last digit of ${a} × ${b}. People have hobbies.`, pic: { type: 'row', items: [...c(a), '×', ...c(b)].map((t) => ({ t: String(t), ...(t === '×' ? {} : { fill: 'sky' }) })), max: 60 }, touch: [0, 1, 3, 4], want: [1, 4], miss: { 0: tens(c(a)[0]), 3: tens(c(b)[0]) },
              nudge: 'Which digits count ones, and which count tens?', aha: `${x} × ${y} = ${x * y}, so ${a} × ${b} ends in ${(x * y) % 10}. The tens only ever make more tens.` };
          },
          (r) => {
            const a = odd2(r, 112, 989), b = odd2(r, 23, 98), c = r.int(124, 987), d = r.int(124, 987), e = r.int(124, 987), f = r.int(612, 988), g = r.int(123, 587), h = odd2(r, 23, 98), v = [(a * b) % 10, (c + d + e) % 10, (f - g) % 10, (h * h) % 10]; if (new Set(v).size < 3) return null;
            const tray = [...uniq(v), ...r.shuffle(seq(10).filter((x) => !v.includes(x))).slice(0, 8 - new Set(v).size)].sort(asc), L = (t) => ({ t, fill: 'sky' });
            return { kind: 'fill', goal: 'Fill in the last digit of each result.', say: 'You need one digit of each number, and no paper at all.', pic: { type: 'table', cols: ['sum', 'ends in'], rows: [[`${a} × ${b}`, ''], [`${c} + ${d} + ${e}`, ''], [`${f} − ${g}`, ''], [`${h} × ${h}`, '']], wide: [0.68, 0.32] }, slots: [1, 3, 5, 7], want: { 1: v[0], 3: v[1], 5: v[2], 7: v[3] }, tray, reuse: true, no: 'Take the last digits only, and borrow a ten if you need one. How does that end?', nudge: 'Cover all but the last digits with your thumb.', aha: 'Four long sums, and only one digit of each number did any work.' };
          },
          (r) => {
            const a = odd2(r, 31, 88), b = odd2(r, 31, 88), R = a * b, x = a % 10, y = b % 10, e = R % 10, lo = down(a) * down(b), hi = up(a) * up(b); if (e === 0 || a === b) return null;
            const bad = r.sample([-14, -12, -3, -2, 2, 3, 12, 14], 2).map((d) => R + d), over = hi + r.int(2, 9) * 10 + e, under = lo - r.int(2, 9) * 10 - (10 - e), side = r.pick(['over', 'under', 'both']); if (bad.some((v) => v <= lo || v >= hi)) return null;
            const wrong = [...(side !== 'under' ? [[over, `The last digit fits, the size does not: ${up(a)} × ${up(b)} is only ${n0(hi)}.`]] : []), ...(side !== 'over' ? [[under, `The last digit fits, the size does not: ${down(a)} × ${down(b)} is ${n0(lo)} already.`]] : []), ...bad.map((v) => [v, `It ends in ${v % 10}. ${x} × ${y} is ${x * y}, so it has to end in ${e}.`])];
            return { kind: 'choose', from: 'Nikhil, stockroom', goal: 'Which total can be right?', say: `${a} crates with ${b} screws each. The printer offers me a choice of totals. Generous of it.`, right: R, wrong, nudge: 'Last digit first. Then the size of those that pass.', aha: `It ends in ${e} and lies between ${n0(lo)} and ${n0(hi)}. Two looks, and no long multiplication.` };
          },
          (r) => {
            const [b, name] = r.pick([[2, 'twos'], [3, 'threes'], [7, 'sevens'], [8, 'eights']]), n = r.int(11, 39), end = (k) => { let v = 1; for (let i = 0; i < k; i++) v = (v * b) % 10; return v; }, ans = end(n), round = [1, 2, 3, 4].map(end); if ((n * b) % 10 === ans) return null;
            return { kind: 'pad', from: 'Old exam paper', goal: `Multiply ${n} ${name} together. What is the last digit?`, say: 'The number is longer than the page. These are the first five results.', pic: { type: 'row', items: [1, 2, 3, 4, 5].map((k) => ({ t: String(b ** k) })), under: ['1', '2', '3', '4', '5'], max: 62, chain: true }, answer: ans,
              traps: [[(n * b) % 10, `That is the end of ${n} × ${b}. Here ${n} of them are multiplied.`], [end(n + 1), 'One step too far in the round. Count again.'], [end(n - 1), 'One step short. Count again.'], [end(n + 2), 'The endings go round in fours, not in twos.']], nudge: 'The endings go round. After how many steps do they start again?', aha: `${round.join(', ')}, and again. ${n} is ${Math.floor(n / 4)} rounds and ${n % 4} more, so it ends in ${ans}.` };
          },
        ],
      },
      {
        term: 'Draw it', idea: 'A sketch holds the parts still while you look at them. Bars for amounts, boxes for shares, arrows for who needs whom. Ugly is fine. The drawing shows what the sentence leaves out.',
        formula: 'pencil first, numbers second', use: 'Word problems, system design, and any mail with more than three names in it.',
        breaks: 'You are reading the sentence for the third time. Or the sketch shows something nobody said: check it line by line.',
        steps: [
          (r) => {
            const half = r.int(18, 40), k = r.int(2, 5), L = 2 * half, d = 2 * k;
            return { kind: 'dial', from: 'Climber', goal: 'Move the cut until the drawing is right.', say: `I cut a rope of ${L} metres in two. One piece is ${d} metres longer than the other.`, frames: seq(12).map((i) => ({ type: 'split', total: half + 12, rows: [[{ n: half + i, t: `${half + i} m`, fill: 'sky' }], [{ n: half - i, t: `${half - i} m`, fill: 'peach' }]] })), start: 0, want: k, tempting: d,
              low: `The longer one is not ${d} metres longer yet.`, high: `More than ${d} metres apart now. What one gains, the other loses.`, nudge: 'Move the cut by one metre. How much does the gap grow?', aha: `${half + k} and ${half - k}. Half the rope, then half of the ${d} up and half of it down.` };
          },
          (r) => {
            const m = r.int(2, 5), u = r.int(4, 15), T = (m + 1) * u;
            return { kind: 'pad', from: 'Lea, age seven', goal: 'How many stickers does Lea have?', say: `I have ${m} times as many as Jon. Together we have ${T}. One box stands for all of Jon's.`, pic: { type: 'grid', side: ['Lea', 'Jon'], cells: [seq(m).map(() => ({ t: ' ', fill: 'sky' })), seq(m).map((i) => (i ? null : { t: ' ', fill: 'peach' }))], wide: 48, max: 48 }, answer: m * u, unit: 'stickers',
              traps: [[u, 'That is one box. Lea has more than one.'], ...(whole(T / m) ? [[T / m, `That shares ${T} by ${m}. Count Jon's box as well.`]] : []), ...((T + m) % 2 === 0 && (T + m) / 2 !== m * u ? [[(T + m) / 2, `That is ${m} more than Jon. Lea said ${m} times as many.`]] : []), [T, 'That is both of them together.']], nudge: 'All boxes are equally large. How many are there in all?', aha: `${m + 1} boxes share ${T}, so ${u} in each. Lea has ${m} of them: ${m * u}.` };
          },
          (r) => {
            const a = r.int(8, 25), b = r.int(5, 14), w = r.int(1, 3); if (a <= b) return null; const R = 2 * (a + b + 4 * w);
            return { kind: 'choose', from: 'Pool builder', goal: 'How long is the fence?', say: `The pool is ${a} by ${b} metres. A path runs all the way round it, ${w} m wide. The fence stands along the outer edge of the path.`, unit: 'm', right: R, wrong: [[2 * (a + b + 2 * w), 'You made each side longer at one end only. The path is at both.'], [2 * (a + b), 'That fence would stand in the water.'], ...(r.chance(0.5) ? [[2 * (a + b + 8 * w), 'Now the path is twice as wide as it should be.']] : [])],
              nudge: 'Draw it on your palm: the pool, then the path on all four sides.', aha: `The path adds ${w} at both ends: ${a + 2 * w} by ${b + 2 * w}. A drawing shows it, the head forgets it.` };
          },
          (r) => {
            const S = r.pick([
              { say: 'An arrow means "asks". The app asks the API. The API asks the cache and the database. The mailer asks the database.', verb: 'asks', names: ['App', 'API', 'Cache', 'Data', 'Mailer'], links: [[0, 1], [1, 2], [1, 3], [4, 3]], at: [[0, 0], [1, 0.8], [0.2, 1.8], [1.9, 1.8], [2.6, 0.6]] },
              { say: 'An arrow means "delivers to". The farm delivers to the mill, the mill to the baker, the baker to the shop and to the café.', verb: 'delivers to', names: ['Farm', 'Mill', 'Baker', 'Shop', 'Café'], links: [[0, 1], [1, 2], [2, 3], [2, 4]], at: [[0, 0], [1.2, 0.2], [1.2, 1.2], [0.2, 2], [2.3, 2]] },
              { say: 'An arrow means "reports to". Ops and QA report to Dev. Dev reports to the lead, and the lead to the boss.', verb: 'reports to', names: ['Ops', 'QA', 'Dev', 'Lead', 'Boss'], links: [[0, 2], [1, 2], [2, 3], [3, 4]], at: [[0, 2], [2, 2], [1, 1.2], [2, 0.5], [0.8, 0]] }]);
            const bad = r.sample(seq(4), r.pick([1, 2, 2])).sort(asc), links = S.links.map(([a, b], i) => (bad.includes(i) ? { a: b, b: a } : { a, b }));
            return { kind: 'mark', goal: 'Tap every arrow that is drawn the wrong way round.', say: S.say, pic: { type: 'net', directed: true, spots: S.names.map((t, i) => ({ x: S.at[i][0], y: S.at[i][1], t })), links }, touch: links.map((_, i) => `l${i}`), want: bad.map((i) => `l${i}`), miss: Object.fromEntries(S.links.map(([a, b], i) => [`l${i}`, `${S.names[a]} ${S.verb} ${S.names[b]}. That is what the text says, too.`]).filter((_, i) => !bad.includes(i))),
              nudge: 'Read one sentence, find its arrow, look where the tip is.', aha: 'A page of sentences hides a wrong arrow for months. A drawing shows it in ten seconds.' };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Signs: plus, minus, times and divide, when they are swapped, missing, new, or in the wrong turn.
(() => {
  const seq = (n) => [...Array(n).keys()], asc = (a, b) => a - b, uniq = (a) => [...new Set(a)], S = ['+', '−', '×', '÷'];
  const op = { '+': (a, b) => a + b, '−': (a, b) => a - b, '×': (a, b) => a * b, '÷': (a, b) => a / b }, ok = (v) => Number.isInteger(v) && v >= 0;
  // Works out numbers and signs with the usual right of way.
  const ev = (ns, os) => { const n = [...ns], o = [...os]; for (let i = 0; i < o.length;) { if (o[i] === '×' || o[i] === '÷') { n.splice(i, 2, op[o[i]](n[i], n[i + 1])); o.splice(i, 1); } else i++; } return o.reduce((v, s, i) => op[s](v, n[i + 1]), n[0]); };
  const left = (ns, os) => os.reduce((v, s, i) => op[s](v, ns[i + 1]), ns[0]), line = (ns, os) => ns.map((n, i) => (i ? `${os[i - 1]} ${n}` : n)).join(' ');
  const combos = (k, list) => (k ? combos(k - 1, list).flatMap((c) => list.map((s) => [...c, s])) : [[]]);
  const cards = (ns, os, blank) => ns.flatMap((n, i) => (i ? [blank ? '' : { t: os[i - 1], fill: 'butter' }, { t: String(n) }] : [{ t: String(n) }]));
  ODD.set({
    id: 'signs',
    ideas: [
      {
        term: 'Signs that changed places', idea: 'The test changes what the signs mean. That makes two jobs, one after the other: write the line again with the true signs, then work it out. Doing both at once is where people slip.',
        formula: 'translate, then calculate', use: 'Operators that mean something else in the next language, renamed fields, units that changed on the way.',
        breaks: 'Your result matches the line as it is printed. You fell back into the old meaning halfway. Write the translated line down.',
        steps: [
          (r) => {
            const b = r.int(2, 5), a = b * r.int(2, 6), perm = r.shuffle(S); if (perm.some((s, i) => s === S[i]) || new Set(S.map((s) => op[s](a, b))).size < 4) return null;
            return { kind: 'fill', from: 'Thandi, corner shop', goal: 'What does each key really do?', say: 'My calculator fell apart, and I put the keys back. All four signs are in the wrong place now.', pic: { type: 'table', cols: ['I type', 'it shows', 'it does'], rows: S.map((s, i) => [`${a} ${s} ${b}`, String(op[perm[i]](a, b)), '']), wide: [0.4, 0.3, 0.3] }, slots: [2, 5, 8, 11], want: Object.fromEntries(perm.map((s, i) => [3 * i + 2, s])), tray: S, reuse: true,
              no: 'Do the sum with each of the four signs. Only one gives what it shows.', nudge: 'Which sign makes the largest result with these two numbers?', aha: 'The label is only paint. Look at what comes out, and you know what the key does.' };
          },
          (r) => {
            const [r1, r2] = r.sample(S, 2), [p1, p2] = r.sample(S, 2), ns = [r.int(4, 24), r.int(2, 9), r.int(2, 9)]; if (p1 === r1 || p2 === r2) return null;
            const ans = ev(ns, [r1, r2]), asIs = ev(ns, [p1, p2]); if (!ok(ans) || !ok(asIs) || ans === asIs || ans > 200 || left(ns, [r1, r2]) !== ans) return null; const half = ev(ns, [r1, p2]), half2 = ev(ns, [p1, r2]);
            return { kind: 'pad', from: 'Old radio operator', goal: 'What does the line make in our code?', say: `In this code ${p1} means ${r1}, and ${p2} means ${r2}.`, pic: { type: 'row', items: cards(ns, [p1, p2]), max: 62 }, answer: ans, traps: [[asIs, 'That reads the signs as printed. The code gives them another meaning.'], ...(ok(half) && half !== ans ? [[half, 'The first sign is translated, the second one is not.']] : []), ...(ok(half2) && half2 !== ans ? [[half2, 'The second sign is translated, the first one is not.']] : [])],
              nudge: 'Say the line aloud with the real signs before you calculate.', aha: `It says ${line(ns, [r1, r2])}, so ${ans}. Translate first, calculate afterwards.` };
          },
          (r) => {
            const lo = r.pick(['+', '−']), hi = r.pick(['×', '÷']), [kinds, order] = r.pick([[[lo, hi, lo], [3, 1, 5]], [[lo, lo, hi], [5, 1, 3]], [[lo, hi, hi], [3, 5, 1]]]), ns = [r.int(12, 40), ...seq(3).map(() => r.int(2, 9))], swap = (s) => (s === lo ? hi : lo), shown = kinds.map(swap);
            if (hi === '÷') { if (order[0] === 3) { ns[1] = ns[2] * r.int(2, 4) * (kinds[2] === hi ? ns[3] : 1); } else ns[2] = ns[3] * r.int(2, 4); } if (!ok(ev(ns, kinds)) || Math.max(...ns) > 72) return null;
            return { kind: 'trace', from: 'Klaus, code book', goal: 'Tap the signs in the order you have to work them out.', say: `In this book ${lo} means ${hi}, and ${hi} means ${lo}. The rest is as usual, and signs of the same rank go from the left.`, pic: { type: 'row', items: cards(ns, shown), max: 48 }, touch: [1, 3, 5], path: order, count: true, tempting: shown.indexOf(hi) * 2 + 1,
              no: 'Translate first. Times and divide go before plus and minus, then from the left.', nudge: 'Write the real signs above. Times and divide first, then from left to right.', aha: `Really it says ${line(ns, kinds)}. Who goes first depends on the meaning, not on the ink.` };
          },
          (r) => {
            const os = r.sample(S, 3), ns = seq(4).map(() => r.int(2, 12)), P = [[0, 1], [0, 2], [1, 2]], sw = ([i, j]) => { const c = [...os]; [c[i], c[j]] = [c[j], c[i]]; return c; }, v = P.map((p) => ev(ns, sw(p))), now = ev(ns, os), k = r.int(0, 2);
            if (![...v, now].every(ok) || new Set([...v, now]).size < 4 || Math.max(...v) > 150) return null; const R = v[k], name = ([i, j]) => `${os[i]} and ${os[j]}`;
            return { kind: 'choose', from: 'Sign painter', goal: 'Which two signs must change places?', say: `${line(ns, os)} = ${R}. I am told it is not true yet, and I am paid by the sign.`, right: name(P[k]), wrong: [...P.map((p, i) => [name(p), `Then it reads ${line(ns, sw(p))}, and that is ${v[i]}.`]).filter((_, i) => i !== k), ['None, it is true', `As it stands, the left side makes ${now}.`]],
              nudge: 'Swap one pair, work it out, compare. Then the next pair.', aha: `${line(ns, sw(P[k]))} = ${R}. With three signs there are only three swaps, so trying is quick.` };
          },
        ],
      },
      {
        term: 'Finding missing signs', idea: 'Look at the size of the result first. If it is larger than all the numbers added up, there must be a × in the line. If it is small, look for − or ÷. That leaves few combinations to try.',
        formula: 'larger than the sum: there is a ×', use: 'Reading a formula nobody wrote down: size and units tell you which sign belongs there.',
        breaks: 'Your line is right only when you read it from left to right. Do × and ÷ first, then check the result again.',
        steps: [
          (r) => {
            const rows = r.shuffle(S).map((s) => { const b = r.int(2, 6), a = b * r.int(2, 7); return { s, a, b, v: op[s](a, b) }; }); if (rows.some((x) => S.filter((s) => op[s](x.a, x.b) === x.v).length > 1) || new Set(rows.map((x) => `${x.a} ? ${x.b} = ${x.v}`)).size < 4) return null;
            const T = { '+': ['two heaps put together', (x) => `${x.a} and ${x.b} together make ${x.v}.`], '−': ['some taken away', (x) => `${x.b} taken from ${x.a} leaves ${x.v}.`], '×': ['the same heap many times', (x) => `${x.b} heaps of ${x.a} make ${x.v}.`], '÷': ['shared out fairly', (x) => `${x.a} shared by ${x.b} gives ${x.v} each.`] };
            return { kind: 'pair', from: 'Market, after rain', goal: 'What was done with the apples in each line?', say: 'The rain took the signs off my slate. The numbers are still there.', pairs: rows.map((x) => [`${x.a} ? ${x.b} = ${x.v}`, T[x.s][0], T[x.s][1](x)]), nudge: 'Did the first number grow or shrink? A little, or a lot?', aha: 'The result remembers what was done. A lot more, a bit more, a bit less, a lot less.' };
          },
          (r) => {
            const ns = seq(3).map(() => r.int(2, 9)), os = [r.pick(S), r.pick(S)], R = ev(ns, os); if (!ok(R) || R > 90 || os[0] === os[1]) return null; if (combos(2, S).filter((c) => Math.abs(ev(ns, c) - R) < 1e-9).length !== 1) return null;
            return { kind: 'fill', from: 'Clock maker', goal: 'Two signs have fallen off. Put them back.', say: 'Times and divide go before plus and minus, as always.', pic: { type: 'grid', cells: [[...cards(ns, os, true), { t: '=', fill: 'sky' }, { t: String(R), fill: 'sky' }]], wide: 44, max: 56 }, slots: [1, 3], want: { 1: os[0], 3: os[1] }, tray: S, reuse: true, no: `Put a pair in and work it out. Only one pair makes ${R}.`, nudge: `Is ${R} larger than all three numbers added up?`, aha: `${line(ns, os)} = ${R}. No other pair of signs gets there.` };
          },
          (r) => {
            const ns = seq(4).map(() => r.int(2, 9)), all = []; for (const e of [0, 1, 2]) for (const c of combos(2, S)) { const s = [...c]; s.splice(e, 0, '='); const a = ev(ns.slice(0, e + 1), s.slice(0, e)), b = ev(ns.slice(e + 1), s.slice(e + 1)); all.push({ e, a, b, t: line(ns, s), good: Math.abs(a - b) < 1e-9, fine: ok(a) && ok(b) }); }
            const good = all.filter((x) => x.good), bad = all.filter((x) => !x.good && x.fine); if (good.length !== 1 || good[0].e === 2 || !good[0].fine || new Set(ns).size < 3) return null; const last = bad.filter((x) => x.e === 2), rest = bad.filter((x) => x.e !== 2); if (last.length < 1 || rest.length < 2) return null;
            return { kind: 'choose', from: 'Caretaker, room 12', goal: 'What did the line on the wall say?', say: 'Three signs fell down, and one of them was the =. The numbers are still up.', pic: { type: 'row', items: ns.map((n) => ({ t: String(n), fill: 'sky' })), max: 62 }, right: good[0].t, wrong: [r.pick(last), ...r.sample(rest, 2)].map((x) => [x.t, `That makes ${x.a} on the left and ${x.b} on the right.`]), nudge: 'Work out both sides of each line. They have to be the same.', aha: `${good[0].t}. The = need not come last. It says both sides weigh the same.` };
          },
          { kind: 'fill', from: 'Ravi, legacy code', goal: 'Which sign belongs in each line?', say: 'The old print-out lost its signs. The names are all we have.', pic: { type: 'grid', cells: [['ms', '=', 'sec', '', '1000'], ['each', '=', 'bill', '', 'friends'], ['free', '=', 'disk', '', 'used'], ['gross', '=', 'net', '', 'tax']].map((row) => row.map((t) => (t && t !== '=' ? { t, fill: 'sky' } : t))), wide: 62, max: 50 }, slots: [3, 8, 13, 18], want: { 3: '×', 8: '÷', 13: '−', 18: '+' }, tray: S, reuse: true,
            no: 'Put in small everyday numbers. Does the left side come out as you know it?', nudge: 'Say the line aloud. What would you do by hand?', aha: 'Names and units give the sign away. A smaller unit needs more of them, an "each" shares out.' },
        ],
      },
      {
        term: 'Order of operations', idea: 'Times and divide bind tighter than plus and minus, because they build the groups that are added later: three crates of four are one thing. Brackets go before everything else.',
        formula: 'brackets, then × ÷, then + −', use: 'Every line of code with more than one sign in it, and every cell of a spreadsheet.',
        breaks: 'The result is off, and every number in the line is right. Work it out one sign at a time, on paper.',
        steps: [
          (r) => {
            const a = r.int(2, 3), k = r.int(2, 3), n = r.int(4, 12), ans = a + k * n;
            return { kind: 'pad', from: 'Greengrocer', goal: 'How many apples are on the table?', say: 'The number on a crate says how many are inside. The loose ones are loose.', pic: { type: 'row', items: [...seq(a).map(() => ({ art: 'apple', t: '' })), ...seq(k).map(() => ({ art: 'crate', t: String(n) }))], max: 62 }, answer: ans, unit: 'apples', traps: [[(a + k) * n, `That fills the loose ones up to ${n} each as well.`], [k * n, 'Those are the crates. And the loose ones?'], [a + k, 'Those are the things on the table. The crates are full.'], [a + n, 'There is more than one crate.']],
              nudge: 'Which things on the table stand for more than one apple?', aha: `${a} + ${k} × ${n}: the crates first, then the loose ones. ${ans}, not ${(a + k) * n}.` };
          },
          (r) => {
            const b = r.int(2, 6), c = r.int(2, 6), a = b * c + r.int(3, 20), d = r.int(2, 9), bc = b * c, m = a - bc, res = m + d, naive = (a - b) * c + d; if (new Set([bc, m, res]).size < 3 || b === c) return null; const F = (t) => ({ t: String(t), fill: 'sky' });
            const tray = uniq([bc, m, res, a - b, c + d, a - b * (c + d), a - bc - d]).filter((x) => x > 0).sort(asc).slice(0, 8);
            if (![bc, m, res].every((x) => tray.includes(x)) || tray.length < 5) return null;
            return { kind: 'fill', goal: 'Work it out line by line, one sign at a time.', say: `${a} − ${b} × ${c} + ${d}, the slow way. It is faster than the wrong way.`, pic: { type: 'grid', cells: [[F(a), '−', F(`${b} × ${c}`), '+', F(d)], [F(a), '−', '', '+', F(d)], [null, null, '', '+', F(d)], [null, null, null, null, '']], wide: 60, max: 50 }, slots: [7, 12, 19], want: { 7: bc, 12: m, 19: res }, tray, reuse: true,
              no: 'Times first. After that from left to right, one sign for each line.', nudge: 'Which sign has the right of way in the first line?', aha: `${bc}, then ${m}, then ${res}. Straight through from the left it would have been ${naive}.` };
          },
          (r) => {
            const plus = r.chance(0.5), c = r.int(2, 6), b = plus ? r.int(3, 9) : r.int(2, 5), a = plus ? b + c + r.int(2, 20) : b * c * r.int(1, 4); if (!plus && a / b / c === a) return null; const right = plus ? a - b + c : (a / b) * c, e = plus ? `${a} − ${b} + ${c}` : `${a} ÷ ${b} × ${c}`;
            const wrong = plus ? [[a - (b + c), 'That does the plus before the minus. They have equal rank.'], [a - b, `Halfway there. The plus ${c} is still to come.`], [a + b - c, 'The signs belong to the numbers behind them.']] : [[a / (b * c), 'That does the times before the divide. They have equal rank.'], [a / b, `Halfway there. The times ${c} is still to come.`], ...(Number.isInteger((a * b) / c) ? [[(a * b) / c, 'The signs belong to the numbers behind them.']] : [])];
            if (new Set([right, ...wrong.map((x) => x[0])]).size <= wrong.length) return null;
            return { kind: 'choose', from: 'Rosa, with a rhyme', goal: `What does ${e} make?`, say: plus ? 'My old rhyme has the A before the S. So the adding comes first, no?' : 'My old rhyme has the M before the D. So the multiplying comes first, no?', right, wrong, nudge: 'A rhyme needs some order. Do these two signs?', aha: `${right}. Plus and minus are equals, and so are times and divide. Equals take turns from the left.` };
          },
          (r) => {
            const V = r.pick([
              { say: 'Halfway between 10 and 20 my code says 20. It is off by a little.', lines: ['// lo is 10, hi is 20', 'const mid =', '  ⟦a:lo⟧⟦p: + ⟧⟦b:hi⟧⟦s: / ⟧⟦t:2⟧'], aha: '(lo + hi) / 2 is 15. Without the brackets only hi was halved.' },
              { say: 'The cut comes off first, then 20% tax goes on top. For 100 less 20 I get 76.', lines: ['// price is 100, cut is 20', 'const pay =', '  ⟦a:price⟧⟦p: - ⟧⟦b:cut⟧⟦s: * ⟧⟦t:1.2⟧'], aha: '(price - cut) * 1.2 is 96. Without the brackets only the cut was taxed.' },
              { say: 'From 4,000 to 9,000 ms, and my report says 8,996 seconds. A long coffee.', lines: ['// start is 4000, end is 9000', 'const seconds =', '  ⟦a:end⟧⟦p: - ⟧⟦b:start⟧⟦s: / ⟧⟦t:1000⟧'], aha: '(end - start) / 1000 is 5. Without the brackets only the start became seconds.' },
              { say: 'The frame goes all round a photo of 3 by 5. My code buys 13, and a gap stays open.', lines: ['// w is 3, h is 5', 'const frame =', '  ⟦a: w ⟧⟦p: + ⟧⟦b: h ⟧⟦s: * ⟧⟦t: 2 ⟧'], aha: '(w + h) * 2 is 16. Without the brackets only the height was doubled.' }]);
            return { kind: 'mark', from: 'Anouk, code review', goal: 'One pair of brackets is missing. Mark what goes inside.', say: V.say, pic: { type: 'tokens', lines: V.lines }, want: ['a', 'p', 'b'], miss: { s: 'That sign has to wait until the brackets are done.', t: 'Then that part happens first, as it does now.' }, nudge: 'What has to be finished before the last sign may work?', aha: V.aha };
          },
        ],
      },
      {
        term: 'Made-up operations', idea: 'A new sign is a rule with two inputs. Put the first number where the rule says first, the second where it says second, and work brackets out from the inside. What you know about + or × need not hold.',
        formula: 'x ◆ y is f(x, y)', use: 'Overloaded operators, dates, text, matrices: any sign in a library you meet for the first time.',
        breaks: 'You turned the two sides round because plus allows it. Check whether the result stays the same when the numbers swap places.',
        steps: [
          (r) => {
            const [t, f, how] = r.pick([['doubles the first number and adds the second', (x, y) => 2 * x + y, (x, y) => `2 × ${x} + ${y}`], ['takes the second from three times the first', (x, y) => 3 * x - y, (x, y) => `3 × ${x} − ${y}`], ['multiplies the two and adds the first', (x, y) => x * y + x, (x, y) => `${x} × ${y} + ${x}`], ['adds twice the second to the first', (x, y) => x + 2 * y, (x, y) => `${x} + 2 × ${y}`]]), [p, q] = r.sample([1, 2, 3, 4, 5, 6], 2), I = [[p, q], [q, p], [p, p], [q, q]], v = I.map(([x, y]) => f(x, y)), ex = p + q; if (new Set(v).size < 4 || Math.min(...v) < 1 || v.includes(ex)) return null;
            return { kind: 'pair', from: 'Calculator shop', goal: 'Press the new key. What comes out each time?', say: `This one is new. The ◆ key ${t}.`, pairs: I.map(([x, y], i) => [`${x} ◆ ${y}`, String(v[i]), `${v[i]} is ${how(x, y)}.`]), extra: [[String(ex), `That is ${p} + ${q}. The new key does something else.`]], nudge: 'The first number and the second are not treated alike.', aha: `${p} ◆ ${q} is ${v[0]}, and ${q} ◆ ${p} is ${v[1]}. A sign means what its rule says, in that order.` };
          },
          (r) => {
            const [t, f] = r.pick([['x × y − x', (x, y) => x * y - x], ['x + 2 × y', (x, y) => x + 2 * y], ['x × y + y', (x, y) => x * y + y], ['x × x − y', (x, y) => x * x - y], ['3 × x − y', (x, y) => 3 * x - y]]), [a, b, c] = seq(3).map(() => r.int(2, 6)), i = f(a, b), ans = f(i, c), other = f(a, f(b, c)), turned = f(c, i); if (![i, ans].every((v) => v > 0) || ans > 400 || new Set([i, ans, other]).size < 3) return null;
            return { kind: 'pad', from: 'Pilot, far from home', goal: `Work out (${a} ▲ ${b}) ▲ ${c}.`, say: `On this planet x ▲ y means ${t}. The traffic lights are worse.`, answer: ans, traps: [[i, 'That is the bracket. It goes on into the second ▲.'], ...(ok(other) ? [[other, 'That starts with the right-hand pair. The bracket is on the left.']] : []), ...(ok(turned) && turned !== ans ? [[turned, 'The bracket stands first, so its result is the x.']] : [])], nudge: 'First the bracket. Its result becomes the new x.', aha: `${a} ▲ ${b} = ${i}, then ${i} ▲ ${c} = ${ans}. A new sign is a small function with two inputs.` };
          },
          (r) => {
            const C = [['x × y + 1', (x, y) => x * y + 1], ['x × y − 1', (x, y) => x * y - 1], ['x + y + 1', (x, y) => x + y + 1], ['2 × x + y', (x, y) => 2 * x + y], ['x + 2 × y', (x, y) => x + 2 * y], ['x × y + x', (x, y) => x * y + x], ['x × y + y', (x, y) => x * y + y], ['x × x + y', (x, y) => x * x + y], ['3 × x − y', (x, y) => 3 * x - y], ['x × x − y', (x, y) => x * x - y], ['x + y + 3', (x, y) => x + y + 3]];
            const [R, f] = r.pick(C), E = [[r.int(1, 4), r.int(1, 5)], [r.int(2, 6), r.int(1, 6)], [r.int(2, 7), r.int(2, 6)]], v = E.map(([x, y]) => f(x, y)); if (new Set(E.map(String)).size < 3 || Math.min(...v) < 1) return null;
            const first = C.filter(([t, g]) => t !== R && g(...E[0]) === v[0]), clean = first.filter(([, g]) => E.some((e, i) => g(...e) !== v[i])); if (first.length !== clean.length || clean.length < 2) return null;
            const late = C.filter(([t, g]) => t !== R && g(...E[0]) !== v[0]), W = [...r.sample(clean, Math.min(3, clean.length))]; if (W.length < 3) W.push(r.pick(late));
            const why = (g) => { const i = E.findIndex((e, k) => g(...e) !== v[k]); return `${i ? 'It fits line 1. ' : ''}Line ${i + 1} would be ${String(g(...E[i])).replace('-', '−')}, and the key shows ${v[i]}.`; };
            return { kind: 'choose', from: 'Flea market', goal: 'Which rule fits all three lines?', say: 'The manual for this key is lost. The key still works.', pic: { type: 'table', cols: ['typed', 'shown'], rows: E.map(([x, y], i) => [`${x} ◇ ${y}`, String(v[i])]), wide: [0.55, 0.45] }, right: R, wrong: W.map(([t, g]) => [t, why(g)]), nudge: 'Do not stop at the first line. More than one rule passes it.', aha: `It is ${R}. One example fits many rules. The second and third do the sorting.` };
          },
          (r) => {
            const a = r.int(2, 9), b = r.int(1, 9), c = r.int(1, 9), ab = Number(`${a}${b}`), ans = ab - c; if (a + b - c <= 0 || b === c) return null;
            return { kind: 'pad', from: 'Dmitri, web form', goal: 'JavaScript, no tricks but one. What is n?', say: 'The form hands over text, as forms do.', pic: { type: 'code', lines: [`const qty = '${a}'`, `const n = qty + ${b} - ${c}`] }, answer: ans, traps: [[a + b - c, 'qty is text. Next to text, + glues instead of adding.'], [ab, 'That is the glued text. There is a minus to come.'], [a + b, 'That adds, and the minus is still waiting. Besides, qty is text.']], nudge: 'What does + do when one side is in quotes?', aha: `'${a}' + ${b} is '${ab}', and the minus makes it a number again: ${ans}. One sign, two jobs.` };
          },
        ],
      },
      {
        term: 'Balancing an equation', idea: 'The = sign says that both sides are worth the same. What you do to one side you do to the other. Often you can compare instead of adding up: if one part is 2 more, its partner is 2 less.',
        formula: 'a + b = c + d', use: 'Ledgers, stock counts, tickets opened and closed: what came in must be somewhere.',
        breaks: 'Something was added on one side only, or moved across without changing its sign. Put your number back in and weigh both sides.',
        steps: [
          (r) => {
            const a = r.int(3, 9), b = r.int(3, 9), c = r.int(2, 8), n = a + b - c; if (n < 3 || a + b > 16 || a === b || c === a || c === b) return null; const K = (t, fill) => ({ t: String(t), fill });
            return { kind: 'dial', from: 'Market scales', goal: 'Turn the last weight until the beam is level.', say: `${a} and ${b} on the left. ${c} on the right, and one weight for you to choose.`, frames: seq(16).map((i) => ({ type: 'scale', left: [K(a, 'sky'), K(b, 'sky')], right: [K(c, 'peach'), K(i + 1, 'butter')], tip: Math.sign(c + i + 1 - a - b) })), start: 0, want: n - 1, tempting: a + b - 1, low: 'The left side is still heavier.', high: 'Now the right side is heavier.', nudge: 'Something lies on the right already. It counts, too.', aha: `${a} + ${b} = ${c} + ${n}. Read = as "weighs the same", not as "and the result is".` };
          },
          (r) => {
            const a = r.int(26, 88), b = r.int(14, 69), d = r.pick([-4, -3, -2, -1, 1, 2, 3, 4]), c = b + d, x = a - d, D = Math.abs(d); if (x === b || c === a) return null;
            return { kind: 'pad', goal: 'Which number hides behind the question mark?', pic: { type: 'row', items: [...[a, '+', b, '=', '?', '+', c].map((t) => (typeof t === 'number' ? { t: String(t), fill: 'sky' } : { t, ...(t === '?' ? { fill: 'butter' } : {}) }))], max: 46 }, answer: x, traps: [[a + b, 'That is the whole left side. On the right something is there already.'], [a + d, `Wrong way. ${c} is ${d > 0 ? 'more' : 'less'} than ${b}, so its partner has to be ${d > 0 ? 'less' : 'more'} than ${a}.`], [a + b + c, 'That adds up everything in sight. Both sides should weigh the same.']], nudge: `Compare ${b} and ${c}. What does that do to the other number?`, aha: `${c} is ${D} ${d > 0 ? 'more' : 'less'} than ${b}, so its partner is ${D} ${d > 0 ? 'less' : 'more'} than ${a}. No adding up.` };
          },
          (r) => {
            const v = r.sample(seq(17).map((i) => i + 2), 8), A = v.slice(0, 4), B = v.slice(4), sum = (l) => l.reduce((p, q) => p + q, 0), D = sum(A) - sum(B); if (!D || D % 2 || Math.abs(D) > 12) return null; const hits = A.flatMap((x, i) => B.map((y, j) => [i, j + 4, x - y])).filter((h) => h[2] === D / 2); if (hits.length !== 1) return null; const [i, j] = hits[0], h = Math.abs(D) / 2;
            return { kind: 'mark', from: 'Loading crew', goal: 'Tap the two weights that must change places.', say: 'Both rows should weigh the same. We swap one from the top with one from the bottom, once.', pic: { type: 'grid', side: ['top', 'bottom'], cells: [A, B].map((row, y) => row.map((t) => ({ t: String(t), fill: y ? 'peach' : 'sky' }))), wide: 58, max: 58 }, want: [i, j], miss: Object.fromEntries(v.map((x, k) => [k, `Swap ${x} with anything in the other row, and it never comes out level.`]).filter(([k]) => k !== i && k !== j)), nudge: `The rows weigh ${sum(A)} and ${sum(B)}. A swap changes both of them.`, aha: `They were ${2 * h} apart. A swap counts on both sides, so the two weights differ by ${h}, not by ${2 * h}.` };
          },
          (r) => {
            const o = r.int(20, 45), n = [r.int(10, 30), r.int(10, 30), r.int(10, 30)], c = [r.int(8, 30), r.int(8, 30), r.int(8, 30)], l1 = o + n[0] - c[0], l2 = l1 + n[1] - c[1], l3 = l2 + n[2] - c[2]; if (Math.min(l1, l2, l3) < 8) return null; const wants = [l1, l1, n[1], c[2]]; if (new Set([l1, n[1], c[2]]).size < 3) return null;
            const tray = uniq([...wants, o + n[0], Math.abs(l2 - l1), Math.abs(l3 - l2), l2 + c[1]]).filter((x) => x > 0).sort(asc).slice(0, 8); if (!wants.every((x) => tray.includes(x)) || tray.length < 5) return null; const s = String;
            return { kind: 'fill', from: 'Support desk', goal: 'Tea was spilled on four numbers. Fill them in.', say: 'Tickets open in the morning, new, closed, and open in the evening.', pic: { type: 'grid', head: ['morning', 'new', 'closed', 'evening'], side: ['Mon', 'Tue', 'Wed'], cells: [[s(o), s(n[0]), s(c[0]), ''], ['', '', s(c[1]), s(l2)], [s(l2), s(n[2]), '', s(l3)]], wide: 66, max: 54 }, slots: [3, 4, 5, 10], want: { 3: l1, 4: l1, 5: n[1], 10: c[2] }, tray, reuse: true, no: 'Morning plus new is closed plus evening. That has to hold in every row.', nudge: 'What is open in the evening is still open the next morning.', aha: 'Morning + new = closed + evening. One line like that checks a whole table.' };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// More or Less: which is more, when nobody tells you how much.
(() => {
  const seq = (n) => [...Array(n).keys()], n0 = (x) => ODD.num(x), asc = (a, b) => a - b, uniq = (a) => [...new Set(a)], neg = (x) => String(x).replace('-', '−');
  const holds = { '>': (a, b) => a > b, '<': (a, b) => a < b, '=': (a, b) => a === b, '≥': (a, b) => a >= b, '≤': (a, b) => a <= b };
  // Every way to give k letters the values 1 to k.
  const worlds = (k) => seq(k ** k).map((n) => seq(k).map((i) => 1 + (Math.floor(n / k ** i) % k)));
  const fits = (k, facts) => worlds(k).filter((w) => facts.every(([a, s, b]) => holds[s](w[a], w[b])));
  ODD.set({
    id: 'inequalities',
    ideas: [
      {
        term: 'Chains of more and less', idea: '"More than" is passed along: if A is more than B, and B more than C, then A is more than C. That works as long as all the signs point the same way. Where they turn, the ends cannot be compared.',
        formula: 'A > B > C, so A > C', use: 'Sorting by facts instead of numbers: priorities, versions, which service is the slower one.',
        breaks: 'You compared two things that are only both larger than a third. Draw the chain and see whether the signs turn.',
        steps: [
          (r) => {
            const N = r.shuffle(['Red', 'Green', 'Black', 'Gold']), p = r.shuffle([0, 1, 2, 3]), facts = r.shuffle([0, 1, 2]).map((i) => (r.chance(0.5) ? `${N[p[i + 1]]} is hotter than ${N[p[i]]}.` : `${N[p[i]]} is milder than ${N[p[i + 1]]}.`)); if (p.every((x, i) => x === i)) return null;
            return { kind: 'trace', from: 'Sauce stall', goal: 'Tap the sauces from mild to hot.', say: facts.join(' '), pic: { type: 'row', items: N.map((t) => ({ art: 'jar', t })), max: 76 }, path: p, count: true, tempting: p[1], no: 'One that is milder than this has not been tapped yet.', nudge: 'Which one is not hotter than any other?', aha: `${p.map((i) => N[i]).join(', ')}. Three facts were enough to settle all six pairs.` };
          },
          (r) => {
            const L = r.sample(['K', 'M', 'R', 'T', 'V', 'W'], 4), ex = r.pick([[3, 2], [0, 3], [3, 1]]), F = [[0, '>', 1], [1, '>', 2], [ex[0], '>', ex[1]]], W = fits(4, F), pairs = [[0, 2], ...[0, 1, 2].filter((x) => !ex.includes(x)).map((x) => [x, 3])].map((q) => (r.chance(0.5) ? q : [q[1], q[0]]));
            const say = r.shuffle(F).map(([a, , b]) => `${L[a]} > ${L[b]}`).join(', '), rows = r.shuffle(pairs), sign = ([a, b]) => ['>', '<'].find((s) => W.every((w) => holds[s](w[a], w[b]))) || '?';
            return { kind: 'fill', from: 'Warehouse', goal: 'Put in > or <, or ? where nobody can tell.', say: `Four crates, no scales. All we know: ${say}.`, pic: { type: 'grid', cells: rows.map(([a, b]) => [{ t: L[a], fill: 'sky' }, '', { t: L[b], fill: 'sky' }]), wide: 74, max: 56 }, slots: rows.map((_, i) => 3 * i + 1), want: Object.fromEntries(rows.map((q, i) => [3 * i + 1, sign(q)])), tray: ['>', '<', '?'], reuse: true, no: 'Go from one crate to the other along the signs. Do they all point the same way?', nudge: 'Can you walk from one to the other without the sign turning round?', aha: 'A chain carries "more" only while its signs point the same way. After a turn, nobody can tell.' };
          },
          (r) => {
            const [A, B, C] = r.sample(['Harbour', 'Station', 'Castle', 'Market', 'Garden'], 3), th = r.pick(['points', 'goals', 'votes', 'medals']);
            return { kind: 'choose', from: 'League table', goal: 'What is certain?', say: `${A} has at least as many ${th} as ${B}. ${B} has at least as many ${th} as ${C}.`, right: `${A} has at least as many ${th} as ${C}`, wrong: [[`${A} has more ${th} than ${C}`, 'All three could have the same number.'], [`${B} has more ${th} than ${C}`, '"At least as many" allows a tie.'], [`${A} has more ${th} than ${B} and ${C} put together`, 'Nobody has added anything up here.']], nudge: 'What if all three have exactly ten?', aha: '"At least as many" lets a tie through, link by link. One real "more" in the chain would change that.' };
          },
          (r) => {
            const four = r.chance(0.5), turn = r.int(0, 4), back = r.chance(0.5), N = r.shuffle(['Login', 'Search', 'Share', 'Profile', 'Chat']), at = [[1.2, 0], [2.4, 0.85], [1.95, 2], [0.45, 2], [0, 0.85]], ring = four ? [[0, 1], [1, 2], [2, 3], [3, 0]] : [[0, 1], [1, 2], [2, 0]], side = four ? [[4, 0], [4, 3]] : [[3, 2], [4, 0], [3, 4]], all = r.shuffle([...ring.map((e) => [e, 1]), ...side.map((e) => [e, 0])]);
            const links = all.map(([[a, b]]) => (back ? { a: b, b: a } : { a, b })), want = all.map(([, k], i) => (k ? `l${i}` : null)).filter(Boolean), names = (back ? ring.map((e) => e[0]).reverse() : ring.map((e) => e[0])).map((i) => N[i]);
            return { kind: 'mark', from: 'Selin, planning', goal: 'Some wishes chase each other in a circle. Tap those arrows.', say: 'An arrow means: has to be finished before. Everybody had a wish, and now nothing starts.', pic: { type: 'net', directed: true, spots: seq(5).map((i) => ({ x: at[(i + turn) % 5][0], y: at[(i + turn) % 5][1], t: N[i] })), links }, touch: links.map((_, i) => `l${i}`), want, miss: Object.fromEntries(all.map(([, k], i) => (k ? null : [`l${i}`, 'That wish can be granted. No way leads back to where it starts.'])).filter(Boolean)),
              nudge: 'Follow the arrows with a finger. When are you back at the start?', aha: `${names.join(' before ')} before ${names[0]}. Nobody can go first, so one wish has to go.` };
          },
        ],
      },
      {
        term: 'Coded inequalities', idea: 'The test hides >, < and = behind other signs. Translate the whole line once and write it down in plain signs. Then answer every claim from that. A claim is certain only when no numbers can break it.',
        formula: 'decode, write down, then judge', use: 'Compare functions that answer 1, 0 or −1, filters in another query language, flags with odd names.',
        breaks: 'You agree with a claim because it holds for the numbers in your head. Look for others that fit the facts and break it.',
        steps: [
          (r) => {
            const m = r.shuffle(['>', '<', '=']), Y = ['◆', '●', '■'], word = { '>': 'more than', '<': 'less than', '=': 'the same as' }, L = r.sample(['A', 'B', 'C', 'D', 'E', 'F'], 4), s = seq(3).map(() => r.int(0, 2)); if (new Set(s).size < 2) return null; const line = L.map((x, i) => (i ? `${m[s[i - 1]]} ${x}` : x)).join(' ');
            return { kind: 'fill', from: 'Carpet trader', goal: "Write the trader's secret line in plain signs.", say: `Between us: ${Y.map((y, i) => `${y} is ${word[m[i]]}`).join(', ')}. The customers think it is a pattern.`, pic: { type: 'grid', cells: [L.flatMap((x, i) => (i ? [{ t: Y[s[i - 1]], fill: 'butter' }, { t: x }] : [{ t: x }])), L.flatMap((x, i) => (i ? ['', { t: x }] : [{ t: x }]))], wide: 42, max: 52 }, slots: [8, 10, 12], want: { 8: m[s[0]], 10: m[s[1]], 12: m[s[2]] }, tray: ['>', '<', '='], reuse: true, no: 'Look that shape up again in what the trader says.', nudge: 'One shape at a time. The shape says nothing, the key says all.', aha: `Plain: ${line}. Written like that, it can be read at a glance.` };
          },
          (r) => {
            const m = r.shuffle(['>', '<', '=']), Y = ['◆', '●', '■'], code = Object.fromEntries(m.map((s, i) => [s, Y[i]])), word = { '>': 'more', '<': 'less', '=': 'equal' }, L = r.sample(['K', 'M', 'R', 'T', 'V'], 4), d = r.pick(['>', '<']), s = r.pick([[d, d, '='], [d, '=', d], ['=', d, d], [d, d, d === '>' ? '<' : '>']]), F = s.map((x, i) => [i, x, i + 1]), W = fits(4, F);
            const all = []; for (const a of seq(4)) for (const b of seq(4)) if (a !== b) for (const x of m) if (!F.some((f) => f[0] === a && f[2] === b)) all.push({ a, b, x, sure: W.every((w) => holds[x](w[a], w[b])) }); const yes = all.filter((q) => q.sure), no = all.filter((q) => !q.sure); if (yes.length < 3) return null; const list = r.shuffle([...r.sample(yes, 3), ...r.sample(no, 3)]);
            return { kind: 'mark', from: 'Same trader, at dusk', goal: 'Tap every line that must be true.', say: `${Y.map((y, i) => `${y} ${word[m[i]]}`).join(', ')}. My note says: ${L.map((x, i) => (i ? `${code[s[i - 1]]} ${x}` : x)).join(' ')}.`, pic: { type: 'grid', cells: [0, 1, 2].map((y) => list.slice(2 * y, 2 * y + 2).map((q) => ({ t: `${L[q.a]} ${code[q.x]} ${L[q.b]}` }))), wide: 118, max: 52 }, want: list.map((q, i) => (q.sure ? i : -1)).filter((i) => i >= 0), miss: Object.fromEntries(list.map((q, i) => [i, `In plain signs: ${L[q.a]} ${q.x} ${L[q.b]}. The note does not say so.`]).filter(([i]) => !list[i].sure)), nudge: 'Write the note in plain signs first. Then check one by one.', aha: `Plain it says ${L.map((x, i) => (i ? `${s[i - 1]} ${x}` : x)).join(' ')}. Decode once, and answer everything from there.` };
          },
          { kind: 'pair', from: 'Exam author, smiling', goal: 'The test says what it is not. What is left?', say: 'There are three ways: less, equal, more. I only tell you which ones to strike out.', pairs: [['not smaller', 'more, or equal', 'That is what remains when only "smaller" is struck out.'], ['not larger', 'less, or equal', 'That is what remains when only "larger" is struck out.'], ['not smaller, not equal', 'more', 'For that, both smaller and equal have to be struck out.'], ['not smaller, not larger', 'equal', 'For that, both smaller and larger have to be struck out.']], extra: [['less', 'That would be: not larger and not equal. Nobody says that here.']], nudge: 'Hold up three fingers. Fold down what the words forbid.', aha: '"Not smaller" is not the same as "larger". Equal slips in, and test authors count on it.' },
          (r) => {
            const [a, b] = r.pick([['>', '≥'], ['≥', '>'], ['≥', '='], ['≥', '≥'], ['=', '≥'], ['=', '='], ['>', '≤'], ['≥', '≤'], ['=', '>']]), W = fits(3, [[0, a, 1], [1, b, 2]]), can = (s) => W.find((w) => holds[s](w[0], w[2])), up = can('>'), eq = can('='), lo = can('<'), show = (w) => `P = ${w[0]}, Q = ${w[1]}, R = ${w[2]}`;
            const which = lo ? 3 : up && eq ? 2 : up ? 0 : 1, T = ['Claim I: P is more than R', 'Claim II: P equals R', 'One of the two, but nobody can say which', 'Neither, P could also be less than R'];
            const no = [`${show(eq || lo || up)} fits both facts, and there P is not more.`, `${show(up || lo || eq)} fits both facts, and there P is not equal.`, lo ? `${show(lo)} fits both facts, and then neither claim holds.` : which === 0 ? 'Try to make them equal. The strict sign does not let you.' : 'Try to make P more. Both facts say equal.', 'Try to build that. With these facts P never drops below R.'];
            return { kind: 'choose', keep: true, from: 'Recruitment test', goal: 'Which claim is certain?', say: `P ${a} Q, and Q ${b} R. Claim I: P > R. Claim II: P = R.`, right: T[which], wrong: T.map((t, i) => [t, no[i]]).filter((_, i) => i !== which), nudge: 'Try small numbers. Can both facts hold and the claim still fail?', aha: ['No sign points back, and one of them is strict. That makes the whole chain strict.', 'Equal and equal is equal. Not every question hides a trick.', 'More or equal, seen from outside: one of the two holds, and no fact says which.', 'The signs turn round at Q, so nothing reaches from P to R.'][which] };
          },
        ],
      },
      {
        term: 'Compare without calculating', idea: 'You want to know which is more, not how much each is. Strike out what both sides share, match the rest part by part, and look only at the differences. They are smaller, and easier to trust.',
        formula: '48 + 37 or 47 + 39: 1 less, 2 more', use: 'Comparing two offers, two builds or two queries: look at what differs, skip the rest.',
        breaks: 'You put a difference on the wrong side. Say it aloud: here one more, there two less. So who is ahead?',
        steps: [
          (r) => {
            const C = r.sample(['bread', 'milk', 'candle', 'orange', 'book', 'sock'], 3), [u, U] = r.pick([[['egg', 'an egg'], ['clock', 'a clock']], [['apple', 'an apple'], ['bike', 'a bike']], [['egg', 'an egg'], ['radio', 'a radio']], [['pencil', 'a pencil'], ['camera', 'a camera']], [['apple', 'an apple'], ['umbrella', 'an umbrella']]]), flip = r.chance(0.5), top = r.shuffle([...C, (flip ? U : u)[0]]), low = r.shuffle([...C, (flip ? u : U)[0]]), all = [...top, ...low];
            return { kind: 'mark', from: 'Shopper on holiday', goal: 'Tap everything that lies in both baskets, above and below.', say: 'Which basket costs more? I cannot read a single price in here.', pic: { type: 'grid', side: ['A', 'B'], cells: [top, low].map((row, y) => row.map((art) => ({ art, fill: y ? 'peach' : 'sky' }))), wide: 64, max: 64 }, want: all.map((x, i) => (C.includes(x) ? i : -1)).filter((i) => i >= 0), miss: Object.fromEntries(all.map((x, i) => [i, 'That has no twin in the other basket. So that is what decides.']).filter(([i]) => !C.includes(all[i]))), nudge: 'What lies in both baskets makes no difference.', aha: `Left over: ${u[1]} against ${U[1]}. For that nobody needs to read a price.` };
          },
          (r) => {
            const row = () => { const a = r.int(23, 88), b = r.int(23, 88), p = r.int(1, 4), q = r.int(1, 4), s = r.pick([1, -1]); return { a, b, c: a + s * p, d: b - s * q, sum: s * (p - q) }; }, R = [row(), row(), row()], sign = (x) => (x.sum > 0 ? '<' : x.sum < 0 ? '>' : '='); if (new Set(R.map(sign)).size < 2 || R.some((x) => x.a === x.b)) return null; const x = R[0], up = x.c > x.a;
            return { kind: 'fill', goal: 'Which side is more? Put in >, < or =.', say: 'Adding up is allowed, and slower.', pic: { type: 'grid', cells: R.map((q) => [{ t: `${q.a} + ${q.b}`, fill: 'sky' }, '', { t: `${q.c} + ${q.d}`, fill: 'peach' }]), wide: 92, max: 56 }, slots: [1, 4, 7], want: Object.fromEntries(R.map((q, i) => [3 * i + 1, sign(q)])), tray: ['>', '<', '='], reuse: true, no: 'What does one number gain on the way across, and what does the other lose?', nudge: `From ${x.a} to ${x.c} it goes ${up ? 'up' : 'down'}. What does the partner do?`, aha: 'One number goes up, its partner goes down. The larger step wins, and equal steps cancel out.' };
          },
          (r) => {
            const n = r.int(12, 40), d = r.int(2, 4), D = d * d;
            return { kind: 'choose', from: 'Farmer with a fence', goal: 'Which field is larger?', say: `One field is ${n} by ${n} metres, the other ${n - d} by ${n + d}. The fence is equally long, I have walked it.`, right: `The square one, by ${D} square metres`, wrong: [['Neither, they are equally large', 'The fences are. Try 10 × 10 and 9 × 11 for the fields.'], [`The long one, by ${D} square metres`, `The other way round. Try 10 × 10 and ${10 - d} × ${10 + d}.`], [`The square one, by ${d} square metres`, `Right field, wrong gap. Try 10 × 10 and ${10 - d} × ${10 + d}.`]], nudge: 'Try it small: 10 × 10 against 9 × 11.', aha: `${n} × ${n} beats ${n - d} × ${n + d} by ${d} × ${d}. Steps cancel in a sum, not in a product.` };
          },
          (r) => {
            const k = r.int(6, 17), g = r.int(2, 4), q = r.int(1, 4), p = q + g, a = r.pick([10, 15, 20, 30]), b = a + g * k;
            return { kind: 'dial', from: 'Kofi, team budget', goal: 'From how many users on is plan B the cheaper one?', say: 'B looks dear on the first page. We are growing, though.', pic: { type: 'table', cols: ['plan', 'a month', 'each user'], rows: [['A', String(a), `+ ${p}`], ['B', String(b), `+ ${q}`]] }, ticks: seq(20).map((i) => String(i + 1)), start: 0, want: k, tempting: k - 1, low: 'There B still costs more, or the same.', high: 'B is cheaper before that already.', nudge: `B starts ${b - a} higher. How much does it win back with each user?`, aha: `With ${k} users both cost ${a + p * k}. From ${k + 1} on, B is ahead by ${g} more with every user.` };
          },
        ],
      },
      {
        term: 'Limits: in or out', idea: '"At least" and "at most" include their own number. "More than" and "fewer than" leave it out. In whole numbers, at least 5 is the same as more than 4. The border is where people disagree.',
        formula: 'at least 5: ≥ 5, more than 5: > 5', use: 'Validation rules, age checks, page sizes, a discount "from 10 pieces".',
        breaks: 'It works in every test except with the limit itself. Test that number, one below it and one above.',
        steps: [
          (r) => {
            const lo = r.int(6, 9), hi = lo + r.int(3, 5), ages = r.shuffle([lo, hi, lo - 1, hi + 1, ...r.sample(seq(hi - lo - 1).map((i) => lo + 1 + i), 2), lo - r.int(2, 3), hi + r.int(2, 4)]), base = r.int(0, 9);
            return { kind: 'mark', from: 'Ghost train', goal: 'Tap everybody who may ride.', say: `The sign says: at least ${lo} years old, and at most ${hi}. The ghosts are strict.`, pic: { type: 'grid', cells: [0, 1].map((y) => ages.slice(4 * y, 4 * y + 4).map((t, x) => ({ person: base + (4 * y + x) * 10, t: String(t) }))), wide: 68, max: 72 }, want: ages.map((x, i) => (x >= lo && x <= hi ? i : -1)).filter((i) => i >= 0), miss: Object.fromEntries(ages.map((x, i) => [i, x < lo ? `${x} is less than ${lo}. Not this summer.` : `${x} is more than ${hi}. Too old for ghosts.`]).filter(([i]) => ages[i] < lo || ages[i] > hi)), nudge: `What about somebody who is exactly ${lo}?`, aha: `${lo} and ${hi} may ride. The number on the sign belongs to those who are let in.` };
          },
          (r) => {
            const n = r.int(5, 40), l = (...x) => `${x.join(', ')} and so on`;
            return { kind: 'pair', from: 'Form designer', goal: 'Which whole numbers does each one let in?', say: 'Four rules, and all four sound the same when read aloud quickly.', pairs: [[`at least ${n}`, l(n, n + 1, n + 2), `That list starts with ${n} itself and goes up.`], [`more than ${n}`, l(n + 1, n + 2, n + 3), `That list goes up and leaves ${n} out.`], [`at most ${n}`, l(n, n - 1, n - 2), `That list starts with ${n} itself and goes down.`], [`fewer than ${n}`, l(n - 1, n - 2, n - 3), `That list goes down and leaves ${n} out.`]], nudge: `Two questions: up or down? And is ${n} itself in?`, aha: `Two of the four let ${n} in, two keep it out. A good many off-by-one bugs live there.` };
          },
          (r) => {
            const n = r.int(4, 30), at = (k, w) => `At ${k} or ${w}`, [say, right, wrong] = r.pick([
              [`"An advert needs at least ${n} photos."`, at(n - 1, 'fewer'), [[at(n, 'fewer'), `${n} is enough. That one must pass.`], [at(n + 1, 'more'), 'Those are fine. There is no upper limit.'], [`Only at ${n - 1}`, 'And with even fewer than that?']]],
              [`"A team has at most ${n} members."`, at(n + 1, 'more'), [[at(n, 'more'), `${n} is still allowed.`], [at(n - 1, 'fewer'), 'Small teams are fine.'], [`Only at ${n + 1}`, 'And with even more than that?']]],
              [`"A password has more than ${n} characters."`, at(n, 'fewer'), [[at(n - 1, 'fewer'), `With exactly ${n} it has ${n}, not more. That fails as well.`], [at(n + 1, 'more'), 'Those are the good ones.'], [`Only at ${n}`, 'And with even fewer than that?']]],
              [`"The express till takes fewer than ${n} items."`, at(n, 'more'), [[at(n + 1, 'more'), `${n} is not fewer than ${n}. That fails as well.`], [at(n - 1, 'fewer'), 'Those may pass.'], [`Only at ${n}`, 'And with even more than that?']]]]);
            return { kind: 'choose', from: 'Spec, page two', goal: 'When does the app have to say no?', say, right, wrong, nudge: `Test it with exactly ${n}. Yes or no?`, aha: 'Turn a rule into its opposite and the border changes sides. In one of them it is in, never in both.' };
          },
          (r) => {
            const A = r.pick([16, 18, 21]), P = r.int(6, 20), N = r.int(2, 5), T = r.int(4, 9), bad = r.pick(['a', 'b', 'c', 'd']), s = (id, good, slip) => `⟦${id}:${id === bad ? slip : good}⟧`, x = { a: A, b: P, c: N, d: T }[bad];
            return { kind: 'trace', from: 'Reviewer, 2nd coffee', goal: 'One comparison is off by one. Tap it.', say: `The spec: age at least ${A}. At most ${P} photos. A name of at least ${N} letters. Fewer than ${T} tags.`, pic: { type: 'tokens', lines: [`if (age ${s('a', '<', '<=')} ${A}) refuse()`, `if (photos ${s('b', '>', '>=')} ${P}) refuse()`, `if (name.length ${s('c', '<', '<=')} ${N}) refuse()`, `if (tags ${s('d', '>=', '>')} ${T}) refuse()`] }, path: [bad], miss: { a: `Exactly ${A} gets in, ${A - 1} does not. As written.`, b: `Exactly ${P} pass, ${P + 1} do not. As written.`, c: `Exactly ${N} pass, ${N - 1} is refused. As written.`, d: `Exactly ${T} are refused, ${T - 1} pass. As written.` }, nudge: 'Put the number from the spec itself into each line.', aha: `With exactly ${x}, code and spec disagree. The border is the one value that is always worth a test.` };
          },
        ],
      },
      {
        term: 'Working with ranges', idea: 'A range has two ends, so work out both. In a sum, low goes with low and high with high. In a difference they cross: the most is left when the first is high and the second is low.',
        formula: 'most left = highest − lowest', use: 'Estimates, timeouts, delivery dates: give both ends instead of one hopeful number.',
        breaks: 'Your range came out narrower than the ones you put in. The ends were paired the wrong way. Ask for the best day and the worst day.',
        steps: [
          (r) => {
            const b1 = r.int(3, 6) * 5, b2 = b1 + r.int(1, 4) * 5, w1 = r.int(4, 9), w2 = w1 + r.int(2, 7), F = Math.ceil((b2 + w2) / 10) * 10 + r.pick([0, 10]), s1 = b1 + w1, s2 = b2 + w2, wants = [s1, s2, F - s1, F - s2]; if (F - s2 < 1 || new Set(wants).size < 4) return null; const tray = uniq([...wants, b1 + w2, b2 + w1, F - b1]).sort(asc), t = String;
            return { kind: 'fill', from: 'Cinema fan', goal: 'Minutes on the way, and minutes to spare. Fill them in.', say: `The film starts in ${F} minutes. The bus and the walk have good evenings and bad ones.`, pic: { type: 'grid', head: ['at best', 'at worst'], side: ['bus', 'walk', 'both', 'to spare'], cells: [[{ t: t(b1), fill: 'sky' }, { t: t(b2), fill: 'sky' }], [{ t: t(w1), fill: 'sky' }, { t: t(w2), fill: 'sky' }], ['', ''], ['', '']], wide: 90, max: 46 }, slots: [4, 5, 6, 7], want: { 4: s1, 5: s2, 6: F - s1, 7: F - s2 }, tray, reuse: true, no: `Stay in one column. Add bus and walk, then see what is left of ${F}.`, nudge: 'On a bad evening both of them are slow.', aha: `Between ${F - s2} and ${F - s1} minutes to spare. Two ends, two sums, no average.` };
          },
          (r) => {
            const a = r.int(5, 12) * 10, b = a + r.int(2, 6) * 10, c = r.int(1, 3) * 10, d = c + r.int(1, 2) * 10, ans = b - c; if (a - d <= 0) return null;
            return { kind: 'pad', from: 'Obi, flower stall', goal: 'What is the most that can be left in a week?', say: `I take in ${a} to ${b} coins a week. My costs are ${c} to ${d}. The two have nothing to do with each other.`, answer: ans, unit: 'coins', traps: [[b - d, 'A good week with high costs. Could it go even better?'], [a - c, 'A weak week with low costs. Could it go even better?'], [a - d, 'That is the least that can be left.'], [b, 'The flowers were not free.']], nudge: 'Which costs do you wish for in the best week?', aha: `${b} − ${c} = ${ans}. The most is left when one end is high and the other is low.` };
          },
          (r) => {
            const m = r.pick([3, 4]), h = r.int(1, m - 1), sq = seq(m + 1).map((i) => i * i), dec = [-m * m, -m * h, (m + 1) ** 2, ...r.sample([2, 3, 5, 6, 7, 8].filter((x) => !sq.includes(x)), 1)], list = uniq([...sq, ...dec]).sort(asc); if (list.length < sq.length + 4) return null; const cols = list.length === 8 ? 4 : 3, rows = list.length / cols;
            const why = (v) => (v < 0 ? 'Minus times minus is plus. That never drops below zero.' : v === (m + 1) ** 2 ? `For that x would have to be ${m + 1} or −${m + 1}. It does not go that far.` : `No whole number times itself makes ${v}.`);
            return { kind: 'mark', goal: 'Tap every value that x × x can have.', say: `x is a whole number from −${m} to ${h}. Both ends are allowed.`, pic: { type: 'grid', cells: seq(rows).map((y) => list.slice(cols * y, cols * y + cols).map((v) => ({ t: neg(v) }))), wide: 72, max: 58 }, want: list.map((v, i) => (sq.includes(v) ? i : -1)).filter((i) => i >= 0), miss: Object.fromEntries(list.map((v, i) => [i, why(v)]).filter(([i]) => !sq.includes(list[i]))), nudge: 'What happens at 0? And at the far left?', aha: `From 0 to ${m * m}. The lowest value came from inside the range, not from one of its ends.` };
          },
          (r) => {
            const b1 = r.int(1, 3) * 50, a1 = b1 + r.int(1, 4) * 50, a2 = a1 + r.int(1, 4) * 50, b2 = a2 + r.int(2, 8) * 50, t = (x, y) => `${n0(x)} to ${n0(y)} ms`;
            return { kind: 'choose', from: 'Priyanka, backend', goal: 'How long until both answers are here?', say: `We call two services at the same moment. One takes ${a1} to ${a2} ms, the other ${b1} to ${n0(b2)}.`, right: t(a1, b2), wrong: [[t(a1 + b1, a2 + b2), 'That is one after the other. These two run side by side.'], [t(b1, b2), 'Even on a fast day you wait for the slower of the two.'], [t(b1, a2), 'By then only one of them is sure to be back.']], nudge: 'Take the fastest day first. Who comes back last?', aha: `Best ${a1}, worst ${n0(b2)}. At both ends you wait for whoever is slower.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Mixed Bag: questions with two or three steps, where each step is easy and the order is not.
(() => {
  const seq = (n) => [...Array(n).keys()], n0 = (x) => ODD.num(x), int = (x) => Number.isInteger(Math.round(x * 1e6) / 1e6), asc = (a, b) => a - b, uniq = (a) => [...new Set(a)], sum = (l) => l.reduce((a, b) => a + b, 0);
  ODD.set({
    id: 'marathon',
    ideas: [
      {
        term: 'Per cent, then ratio', idea: 'Two questions in one. Take the per cent off first and write down what is left. The ratio shares out that rest, not the whole. Add up the parts, find one part, then multiply.',
        formula: 'rest ÷ all parts × your parts', use: 'Funnels, budgets, traffic splits: first who drops out, then how the others divide.',
        breaks: 'All the shares together come to more than the whole. Somebody applied the ratio to the full amount.',
        steps: [
          (r) => {
            const [x, y] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]]), p = r.pick([10, 20, 25, 40]), T = r.pick([40, 60, 80, 100, 120, 160, 200]), h = (T * p) / 100, rest = T - h, s = (rest * x) / (x + y), g = (rest * y) / (x + y); if (![h, s, g].every(int) || new Set([h, rest, s, g]).size < 4) return null; const u = (n) => (n === 1 ? '1 part' : `${n} parts`);
            const tray = uniq([h, rest, s, g, ...[(T * x) / (x + y), (T * y) / (x + y)].filter(int), T / 2]).sort(asc).slice(0, 9);
            return { kind: 'fill', from: 'Medal table', goal: 'Where do all the medals go? Fill in the tree.', say: `${T} medals. ${p}% go to the helpers. The rest are silver and gold, ${x} to ${y}.`, pic: { type: 'tree', size: 46, nodes: [{ t: String(T), under: 'all' }, { t: '', under: `${p}%` }, { t: '', under: 'the rest' }, { t: '', under: u(x) }, { t: '', under: u(y) }], kids: [[1, 2], [], [3, 4], [], []] }, slots: [1, 2, 3, 4], want: { 1: h, 2: rest, 3: s, 4: g }, tray, reuse: true, no: 'First the helpers. The parts are parts of the rest, not of all.', nudge: 'Fill it from the top. What is left after the helpers?', aha: `${h} to the helpers, then ${rest} in ${x + y} parts. The ratio never gets to see all ${T}.` };
          },
          (r) => {
            const [x, y] = r.pick([[1, 2], [2, 3], [3, 1], [1, 4], [3, 2], [4, 5]]), p = r.pick([10, 20, 25, 30, 40]), T = r.pick([60, 80, 120, 150, 200, 240, 300]), h = (T * p) / 100, rest = T - h, ans = (rest * y) / (x + y), all = (T * y) / (x + y); if (!int(h) || !int(ans) || h === ans) return null;
            return { kind: 'pad', from: 'Shirt printer', goal: 'How many blue shirts are there?', say: `${T} shirts. ${p}% are for children, all of them yellow. The others are red and blue, ${x} to ${y}.`, answer: ans, unit: 'shirts', traps: [...(int(all) ? [[all, `That shares out all ${T}. The yellow ones are not part of the ratio.`]] : []), [h, 'Those are the yellow ones.'], [(rest * x) / (x + y), 'Those are the red ones.'], [rest, 'Those are red and blue together.']], nudge: 'How many are not yellow? And into how many parts do they fall?', aha: `${rest} are left, in ${x + y} parts of ${rest / (x + y)}. ${y} of them are blue: ${ans}.` };
          },
          (r) => {
            const [x, y] = r.pick([[3, 2], [2, 1], [3, 1], [5, 4], [4, 1]]), c = r.pick([10, 20]), P = r.pick([200, 300, 400, 500, 600, 800, 900, 1000]), rest = (P * (100 - c)) / 100, n = (rest * x) / (x + y), slip = (rest * (100 + c)) / 100; if (!int(n) || !int(slip)) return null;
            return { kind: 'choose', from: 'Ugo, with a cheque', goal: 'How much was the whole prize?', say: `${c}% went to the animal home. Nia and I shared the rest ${x} to ${y}, and Nia got ${n0(n)}.`, right: P, wrong: [[slip, `That adds ${c}% of ${n0(rest)}. The animal home got ${c}% of the whole.`], [rest, 'That is what the two shared. The animal home had its part before.'], ...(r.chance(0.5) ? [[P + n, `Test it forwards. Nia would get more than ${n0(n)}.`]] : [])], nudge: `Nia's ${x} parts are ${n0(n)}. How much is one part?`, aha: `${n0(n / x)} a part, ${n0(rest)} for ${x + y} parts, and that is ${100 - c}% of ${n0(P)}. Backwards, step by step.` };
          },
          (r) => {
            const [x, y] = r.pick([[4, 1], [3, 1], [5, 1], [3, 2], [4, 2]]), p = r.pick([10, 20, 30, 40]), V = r.pick([1000, 1500, 2000, 3000, 4000, 6000]), k = r.int(1, 3), s = (V * p) / 100, bad2 = k === 1 ? V - s : s, u = k === 2 ? bad2 / x : bad2 / (x + y), pay = u * (k === 3 ? x : y); if (![s, bad2, u, pay, s / (x + y)].every(int)) return null; const w = { 1: 3, 2: 5, 3: 7 }[k];
            return { kind: 'trace', from: 'Adaeze, growth', goal: 'Where does the sheet go wrong first?', say: `${p}% of the visitors sign up. Trial to paying is ${x} to ${y}. My last line looks odd.`, pic: { type: 'table', cols: ['step', 'number'], rows: [['visitors', n0(V)], ['sign-ups', n0(bad2)], ['one part', n0(u)], ['paying', n0(pay)]], wide: [0.55, 0.45] }, touch: [1, 3, 5, 7], path: [w], tempting: k === 3 ? 5 : 7, miss: { 1: 'That one was counted at the door. It is right.', 3: `${p}% of ${n0(V)}. That is right.`, 5: 'It follows from the line above in the right way.', 7: 'It follows from the line above in the right way.' }, nudge: 'Check each line only against the one above it.', aha: { 1: `${p}% of ${n0(V)} is ${n0(s)}. The ${n0(V - s)} are those who went away again.`, 2: `${x} to ${y} makes ${x + y} parts. The sheet divided by ${x}.`, 3: `Paying is ${y} of the parts, trial is ${x}. A clean sum about the wrong people.` }[k] };
          },
        ],
      },
      {
        term: 'Speed with a break', idea: 'Moving time is distance divided by speed. A break adds time and no distance. So work out the moving time, add the breaks in the same unit, and divide again only if somebody wants an average.',
        formula: 'total time = distance ÷ speed + breaks', use: 'Rate limits, retries with pauses, builds in a queue: waiting counts, although nothing happens.',
        breaks: 'The trip is as fast with the break as without it. The break went missing, or minutes were added to hours.',
        steps: [
          (r) => {
            const at = r.int(1, 3), len = r.int(1, 2), pts = [[0, 0]]; let x = 0, y = 0; seq(5).forEach((i) => { const dx = i === at ? len : r.int(1, 2), dy = i === at ? 0 : r.pick([1, 2, 3, 4]) * dx; x += dx; y += dy; pts.push([x, y]); }); if (x > 9 || y > 20) return null; const top = Math.ceil(y / 4) * 4;
            return { kind: 'trace', from: 'Cyclist with a cake', goal: 'Tap where the cake break begins, then where it ends.', say: 'The hours run to the right, the kilometres go up. I did stop once. It was worth it.', pic: { type: 'plot', x: [0, x], y: [0, top], step: top > 10 || x > 6 ? 2 : 1, free: true, curves: [{ pts, fill: 'sky' }], dots: pts.map(([a, b]) => ({ x: a, y: b, t: '', touch: true })) }, touch: seq(6), path: [at, at + 1], tempting: 5, no: 'Look for the stretch where the kilometres stand still. Its left end comes first.', nudge: 'What does the line do while nobody pedals?', aha: `Flat means no distance, while the clock runs on. This cake took ${len === 1 ? 'an hour' : `${len} hours`}.` };
          },
          (r) => {
            const v = r.pick([6, 10, 12, 15, 20]), h = r.pick([1, 1.5, 2, 2.5, 3]), D = v * h, m = r.pick([15, 20, 25, 40, 45]), ride = h * 60, ans = ride + m; if (!int(D)) return null;
            return { kind: 'pad', from: 'Rowing club', goal: 'How many minutes does the whole trip take?', say: `${D} km at ${v} km an hour, and a stop of ${m} minutes at the lock.`, answer: ans, unit: 'min', traps: [[ride, 'And the stop? The lock keeper likes to talk.'], [h + m, 'That adds hours to minutes as if they were the same thing.'], [ride - m, 'A stop makes the trip longer.'], [D + m, 'Those are kilometres and minutes. They do not add up to anything.']].filter(([n]) => n > 0 && n !== ans), nudge: 'How many minutes does the rowing alone take?', aha: `${ride} minutes of rowing and ${m} of waiting. First the same unit, then add.` };
          },
          (r) => {
            const h = r.int(2, 4), R = r.int(1, 3), v = r.pick([10, 12, 15, 16, 18, 20, 24]), D = v * h, a = D / (h + R); if (!int(a) || h === R || a === v - R) return null; const extra = int(D / R) ? [[D / R, 'That divides by the time on the bench alone.']] : [[v - R, 'That takes hours away from a speed.']];
            return { kind: 'choose', from: 'Sports watch', goal: 'What average does the whole trip have?', say: `${h} hours at ${v} km an hour, then ${R === 1 ? 'one hour' : `${R} hours`} on a bench. You did not press pause.`, unit: 'km/h', right: a, wrong: [[v, 'Only while the legs were turning. The clock ran on after that.'], [v / 2, 'Half the speed would need a rest as long as the ride.'], ...extra], nudge: 'How far was it, and how long from door to door?', aha: `${D} km in ${h + R} hours is ${a}. The average does not ask why you were standing still.` };
          },
          (r) => {
            const n = r.int(4, 9), b = r.pick([50, 100, 200]), s = r.int(2, 6), p = r.int(3, 10), ans = n * s + (n - 1) * p; if (s === p) return null;
            return { kind: 'pad', from: 'Mail job', goal: 'After how many seconds is the last mail out?', say: `${n0(n * b)} mails, ${b} at a time. One batch takes ${s} seconds. Between two batches the server wants ${p} seconds of peace.`, answer: ans, unit: 's', traps: [[n * (s + p), 'The last pause is not needed. By then every mail is out.'], [n * s, 'That is the sending. And the pauses between?'], [n * s + p, 'There is more than one pause.'], [(n - 1) * p, 'Those are only the pauses.']], nudge: 'Draw three batches in a row. How many gaps do you see?', aha: `${n} batches, but only ${n - 1} pauses: ${ans} seconds. A pause counts only when something comes after it.` };
          },
        ],
      },
      {
        term: 'Pay by share of work', idea: 'Split the money like the work, not like the heads or the days. Somebody who needs 3 days alone does a third of the job in one day. Count such pieces, and pay for the pieces.',
        formula: 'share = days worked ÷ days needed alone', use: 'Splitting an invoice between teams, or saying how much of the load each server carries.',
        breaks: 'The slowest one gets the most. The days were used as the ratio. Turn it round.',
        steps: [
          (r) => {
            const n = r.int(8, 12), a = r.int(2, n - 2), b = n - a, c = r.pick([5, 10, 15]), M = n * c, mid = Math.floor(n / 2) - 1; if (Math.abs(a - b) < 2) return null;
            return { kind: 'dial', from: 'Landlady', goal: 'Move the cut until both are paid for what they painted.', say: `Amir painted the blue boards, Bea the yellow ones. There are ${M} coins for the whole fence.`, frames: seq(n - 1).map((i) => ({ type: 'group', way: 'down', share: [1, 1], pics: [{ type: 'row', items: seq(n).map((k) => ({ t: ' ', fill: k < a ? 'sky' : 'butter' })), max: 30 }, { type: 'split', parts: [{ n: (i + 1) * c, t: String((i + 1) * c), fill: 'sky' }, { n: (n - i - 1) * c, t: String((n - i - 1) * c), fill: 'butter' }] }] })), start: mid, want: a - 1, low: `Amir did ${a} of ${n} boards, and gets less than ${a} of ${n} parts.`, high: `Bea did ${b} of ${n} boards, and gets less than ${b} of ${n} parts.`, nudge: 'What is one board worth?', aha: `${M} coins for ${n} boards is ${c} a board. So ${a * c} and ${b * c}, whatever the clock says.` };
          },
          (r) => {
            const [p, q] = r.pick([[3, 6], [2, 4], [4, 12], [2, 6], [6, 3], [10, 15], [4, 6], [12, 4], [2, 3]]), M = r.pick([120, 180, 200, 240, 300, 360]), a = (M * q) / (p + q), b = M - a; if (!int(a)) return null; const f = (x) => `1/${x}`, tray = uniq([f(p), f(q), a, b, M / 2, f(p + q)]);
            return { kind: 'fill', from: 'Roofer', goal: 'They work side by side. What does each do, and earn?', say: `Alone, Cleo needs ${p} days for the roof and Dag ${q}. They start and stop together and get ${M}.`, pic: { type: 'grid', head: ['alone', 'a day', 'coins'], side: ['Cleo', 'Dag'], cells: [[{ t: `${p} days`, fill: 'sky' }, '', ''], [{ t: `${q} days`, fill: 'sky' }, '', '']], wide: 82, max: 60 }, slots: [1, 4, 2, 5], want: { 1: f(p), 4: f(q), 2: a, 5: b }, tray, reuse: true, no: 'Needing fewer days means doing more of the roof each day, and so earning more.', nudge: `Somebody needs ${p} days for a roof. How much is done in one?`, aha: `${f(p)} against ${f(q)} of a roof a day, so ${a} against ${b} coins. Fewer days, more money.` };
          },
          (r) => {
            const [a, b, k] = r.pick([[6, 8, 3], [6, 12, 3], [10, 15, 5], [8, 12, 4], [4, 6, 2], [5, 10, 3], [12, 20, 5], [9, 18, 4]]), M = r.pick([120, 180, 240, 300, 360, 480, 600]), A = (M * k) / a, B = (M * k) / b, ans = M - A - B; if (![A, B, ans].every(int) || new Set([A, B, ans, M / 3]).size < 4 || ans <= 0) return null;
            return { kind: 'pad', from: 'Boat yard', goal: 'How much has Gil earned?', say: `Alone, Edo needs ${a} days for the hull and Fay ${b}. With Gil helping all the time it took ${k}. The job pays ${M}.`, answer: ans, unit: 'coins', traps: [...(int(M / 3) ? [[M / 3, 'The same days, but not the same amount of work.']] : []), [A + B, 'That is what Edo and Fay earned together.'], [M - A, 'Fay did a part of that as well.'], [A, 'That is what Edo earned.'], [B, 'That is what Fay earned.']], nudge: `How much of the hull did Edo do in ${k} days? And Fay?`, aha: `Edo did ${k}/${a}, that is ${A}. Fay did ${k}/${b}, that is ${B}. What is left is for Gil: ${ans}.` };
          },
          (r) => {
            const a = r.pick([5, 8, 10, 12, 20]), b = r.pick([10, 15, 16, 20, 24, 30]), k = r.int(2, a - 1), M = r.pick([60, 80, 120, 200, 240, 300]), ans = (M * k) / a, speed = (M * b) / (a + b); if (a === b || !int(ans) || !int(speed) || new Set([ans, speed, M / 2, M - ans]).size < 4) return null;
            return { kind: 'choose', from: 'Contract desk', goal: 'What has team Sun earned?', say: `Alone, team Sun needs ${a} weeks and team Moon ${b}. Sun works for ${k} weeks and leaves, Moon does the rest. The job pays ${M} thousand.`, unit: 'thousand', right: ans, wrong: [[speed, 'That would be fair if they had worked side by side all the time.'], [M - ans, 'That is for the part Moon has done.'], [M / 2, 'Half of the teams, not half of the work.']], nudge: 'How much of the job was done on the day Sun left?', aha: `${k} weeks of a ${a} week job: ${k}/${a} of the money. How fast Moon is does not matter here.` };
          },
        ],
      },
      {
        term: 'Averages and ages', idea: 'Turn every average back into a total: average times how many. Totals can be added and taken apart, averages cannot. And with ages, each year adds one for every person in the group.',
        formula: 'total = average × how many', use: 'Average ticket age, average order, average load: ask how many are in it before you compare.',
        breaks: 'The average moved although nothing was done. Somebody joined the group or left it. Compare totals and head counts.',
        steps: [
          (r) => {
            const g = seq(4).map(() => r.int(18, 34)), S = sum(g), x0 = 15 + ((5 - ((S + 15) % 5)) % 5), i = r.int(2, 9), x = x0 + 5 * i, T = (S + x) / 5; if (!int(T) || Math.abs(x - T) < 5) return null; const near = seq(12).reduce((p, k) => (Math.abs(x0 + 5 * k - T) < Math.abs(x0 + 5 * p - T) ? k : p), 0);
            return { kind: 'dial', from: 'Wedding band', goal: `Turn the drummer's age until the average is ${T}.`, say: `Four of us are here, the drummer is missing. The contest wants an average age of exactly ${T}.`, frames: seq(12).map((k) => { const d = x0 + 5 * k, m = (S + d) / 5; return { type: 'bars', items: [...g.slice().sort((a, b) => Math.abs(b - T) - Math.abs(a - T)).map((n) => ({ n, fill: 'sky' })), { n: d, fill: 'butter' }], under: ['', '', '', '', 'drums'], line: m, lineText: `average ${m}` }; }), start: 0, want: i, tempting: near === i ? 0 : near, low: `With that drummer the average stays below ${T}.`, high: `With that drummer the average goes above ${T}.`, nudge: 'Watch the line. How far does it move for five more years?', aha: `The drummer is ${x}. Five more years for one of them is one more year for all five.` };
          },
          (r) => {
            const n = r.int(5, 9), A = r.int(22, 40), B = A - r.int(2, 6), x = n * A - (n - 1) * B; if (x > 88 || x < A + 12) return null; const slip = (n * A - x) / n;
            return { kind: 'pad', from: 'Choir on a bus', goal: 'What is the average age of those still on the bus?', say: `There were ${n} of us, ${A} years old on average. Then our oldest got off, aged ${x}.`, answer: B, unit: 'years', traps: [...(int(slip) ? [[slip, `You shared by ${n}. One of them has got off.`]] : []), [A, `Only if somebody aged ${A} had left.`], [n * A - x, 'That is all their years together.'], [x - A, 'That is how far the oldest was above the average.']].filter(([v]) => v !== B), nudge: `How many years did all ${n} have together?`, aha: `${n * A} years in all, ${x} got off, and ${n - 1} share the ${n * A - x} that are left.` };
          },
          (r) => {
            const t = r.int(4, 8), k = r.int(2, 4), A = 4 * t + k; if (k >= t || A > 36) return null;
            return { kind: 'choose', from: 'Family photo', goal: 'How old is the little one now?', say: `${t} years ago the four of us were ${A} on average. Now there are five of us, and the average is ${A} again.`, unit: 'years', right: k, wrong: [[A - t, 'All four have grown older, not only one of them.'], [t, `Then the average would be above ${A} now.`], [A, 'Only if the other four had not grown older.']], nudge: 'What did the four add up to then? And what today?', aha: `The four gained ${4 * t} years together. The little one makes up for it: ${5 * A} − ${4 * A + 4 * t} = ${k}.` };
          },
          (r) => {
            const k = r.int(4, 20), d = r.int(4, 14), m = r.int(2, 20), a = (k * (d + 1)) / (k + m), slip = (k * d) / (k + m); if (!int(a) || a >= d || a < 2) return null;
            return { kind: 'pad', from: 'Board, Tuesday', goal: 'What is the average age of the open tickets now?', say: `Yesterday: ${k} open tickets, ${d} days old on average. Nobody closed one. Today ${m} new ones came in, 0 days old.`, answer: a, unit: 'days', traps: [[d + 1, 'The new ones are open, too. They pull it down.'], [d, 'A night has gone by, and there are new ones.'], ...(int(slip) ? [[slip, 'The old ones are a day older than yesterday.']] : []), [k * (d + 1), 'Those are all the days together. How many tickets share them?']], nudge: 'Who got older overnight? Add up all the days first.', aha: `${k * (d + 1)} days over ${k + m} tickets is ${a}. Nothing was fixed, and the chart looks better.` };
          },
        ],
      },
      {
        term: 'Take it apart', idea: 'A long question is a few short ones in a row. Say what is asked, go back to what that needs, and strike out every fact that feeds nothing. Then work forwards and name each result.',
        formula: 'question, needs, steps, units', use: 'Capacity and cost estimates, and every ticket that begins with "can you quickly find out".',
        breaks: 'You have a number and cannot say what it counts. Go back to the last one you could name.',
        steps: [
          (r) => {
            const F = { R: '240 runners', B: '2 bottles a runner', X: '24 bottles a box', K: '42 km', E: '35 coins to enter', M: '18 marshals', S: '3 rolls a marshal', C: '2 coins a roll' }, [q, need] = r.pick([['How many boxes of water do we order for the runners?', 'RBX'], ['How much money do the runners bring in?', 'RE'], ['What do the rolls for the marshals cost?', 'MSC'], ['How many km do all the runners cover together?', 'RK'], ['How many rolls does the baker bring for the marshals?', 'MS'], ['How many bottles will the runners need?', 'RB']]), ids = r.shuffle(Object.keys(F));
            return { kind: 'mark', from: 'Race director', goal: 'Tap only the facts you need for that.', say: q, pic: { type: 'grid', cells: [0, 1, 2, 3].map((y) => ids.slice(2 * y, 2 * y + 2).map((k) => ({ t: F[k] }))), wide: 138, max: 46 }, want: ids.map((k, i) => (need.includes(k) ? i : -1)).filter((i) => i >= 0), miss: Object.fromEntries(ids.map((k, i) => [i, `${F[k]}: true, and no use for this question.`]).filter(([i]) => !need.includes(ids[i]))), nudge: 'Do not calculate. What would you have to ask for?', aha: `Eight facts on the page, and ${need.length === 2 ? 'two' : 'three'} of them do the work. The others are there to keep you busy.` };
          },
          { kind: 'order', from: 'Water stand', art: 'glass', goal: 'What do you work out first, and what after that?', say: '240 had signed up, some stayed at home. Two bottles each, 24 in a box. What did the opened boxes cost?', steps: [{ t: 'How many runners really came', after: [], why: '' }, { t: 'How many bottles the runners drank', after: [0], why: 'Who drank? The number of runners is still missing.' }, { t: 'How many boxes were opened', after: [1], why: 'Boxes are filled with bottles. How many bottles were needed?' }, { t: 'What the opened boxes cost', after: [2], why: 'The price is for a box. How many boxes were opened?' }, { t: 'How far all the runners ran together', never: true, why: 'Impressive, and nobody asked.' }], obvious: [1, 0, 2, 3], nudge: 'Begin at the end: what does the last number need?', aha: 'Read the question backwards, then work forwards. Each number feeds the next one.' },
          (r) => {
            const R = r.pick([120, 160, 200, 240, 320, 400]), p = r.pick([10, 20, 25]), b = r.pick([2, 3]), B = r.pick([12, 20, 24]), c = r.int(4, 9), run = (R * (100 - p)) / 100, bot = run * b, box = bot / B, all = (R * b) / B, cost = box * c, home = ((R - run) * b * c) / B; if (![run, box, all].every(int) || new Set([cost, box, bot, all * c]).size < 4) return null;
            return { kind: 'pad', from: 'Race treasurer', goal: 'What did the water cost?', say: `${R} signed up, ${p}% stayed in bed. ${b} bottles for everyone who ran, ${B} bottles in a box, ${c} coins a box.`, answer: cost, unit: 'coins', traps: [[all * c, 'Those in bed did not drink any of it.'], [box, 'Those are the boxes. What did they cost?'], [bot, 'Those are the bottles. They come in boxes.'], ...(int(home) && home !== cost ? [[home, 'That is water for the ones who stayed in bed.']] : [])], nudge: 'Four small steps. Write down what each number counts.', aha: `${run} runners, ${bot} bottles, ${box} boxes, ${cost} coins. Name each number, and no step gets lost.` };
          },
          (r) => {
            const U = r.pick([20000, 40000, 50000, 60000, 80000]), p = r.pick([10, 20, 30]), q = r.int(3, 6), per = r.pick([4000, 5000, 6000]), c = r.int(2, 4), act = (U * p) / 100, req = act * q, srv = req / per, cost = srv * c; if (!int(srv) || srv < 3 || new Set([act, req, srv, cost]).size < 4) return null; const t = (n) => n0(n), tray = uniq([cost, srv, act, req, U - act, U * q].sort(asc).map(t));
            return { kind: 'fill', from: 'Capacity plan', goal: 'From users to money: fill in the column.', say: `We have ${t(U)} users. Every line works on the number right above it.`, pic: { type: 'table', cols: ['what it counts', 'number'], rows: [[`users online, ${p}%`, ''], [`requests an hour, ${q} each`, ''], [`servers, ${t(per)} an hour each`, ''], [`coins an hour, ${c} each`, '']], wide: [0.66, 0.34] }, slots: [1, 3, 5, 7], want: { 1: t(act), 3: t(req), 5: t(srv), 7: t(cost) }, tray, reuse: true, no: 'Take the number right above and do only what this line says.', nudge: 'One line at a time. What does the new number count?', aha: `${t(U)} users come down to ${srv} servers. Four small steps, and anybody can check each of them.` };
          },
        ],
      },
    ],
  });
})();
})();
