// Backtrack Lane
(() => {
// Toppings: with or without? Five problems about every possible mix, and how to meet each one once.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  const list = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  const traps = (answer, all) => { const seen = new Set([answer]); return all.filter(([n]) => n > 0 && !seen.has(n) && seen.add(n)); };
  // All teams of k out of the letters, in alphabetical order.
  const teams = (xs, k) => (k === 0 ? [''] : xs.flatMap((x, i) => teams(xs.slice(i + 1), k - 1).map((t) => x + t)));
  // All ways to pay total, largest coin first, each coin as often as you like.
  const pay = (coins, total) => (total === 0 ? [[]] : coins.flatMap((c, i) => (c > total ? [] : pay(coins.slice(i), total - c).map((w) => [c, ...w]))));
  ODD.set({
    id: 'toppings',
    ideas: [
      {
        term: 'Subsets', idea: 'Every thing is in or out. Decide for one after the other, and each decision doubles the number of results. In code: go on without it, then add it, go on with it, and take it out again.',
        formula: '2ⁿ subsets of n things', use: 'Feature switches, filters, permissions: when somebody says "every combination", count the yes-or-no questions first.',
        breaks: 'It never ends for 40 things. The code may be fine: that is a million million results. Ask whether anybody needs them all.',
        steps: [
          (r) => {
            const tops = ['cherries', 'nuts', 'cream'], yes = r.pick([[1, 0, 1], [1, 1, 0], [0, 1, 1], [0, 0, 1], [0, 1, 0]]), path = []; let at = 0; yes.forEach((y) => { at = 2 * at + (y ? 1 : 2); path.push(at); });
            const some = tops.filter((_, i) => yes[i]), none = tops.filter((_, i) => !yes[i]);
            return { kind: 'trace', from: 'Waffle stand', goal: 'Answer the three questions, from the top.', say: `I ask: cherries? Nuts? Cream? You want ${list(some)}, but no ${none.join(' and no ')}.`, pic: { type: 'tree', nodes: seq(15).map((i) => (i === 0 ? '?' : i % 2 ? 'yes' : 'no')), kids: seq(15).map((i) => (i < 7 ? [2 * i + 1, 2 * i + 2] : [])) }, path, tempting: path[0] === 1 ? 2 : 1, miss: { 0: 'That is where the questions start.' }, whys: ['The first question is about cherries.', 'The second question is about nuts, right below your last answer.', 'The last question is about cream, right below your last answer.'], no: 'One question after the other.', nudge: 'Each row of the tree asks about one topping.', aha: 'Three questions, yes or no each: 8 waffles at the bottom, all different.' };
          },
          (r) => {
            const [a, b, c] = r.sample([['B', 'banana'], ['C', 'cream'], ['H', 'honey'], ['M', 'mint'], ['N', 'nuts'], ['P', 'plum']], 3).sort((x, y) => (x[0] < y[0] ? -1 : 1)), [A, B, C] = [a[0], b[0], c[0]], want = [C, A + C, B + C, A + B + C];
            return { kind: 'fill', goal: 'Fill the second row: the same waffles, with the new topping.', say: `On top is every waffle with ${a[1]} or ${b[1]}. Now ${c[1]} comes in, ${C} for short.`, pic: { type: 'grid', cells: [['plain', A, B, A + B].map((t) => ({ t, fill: 'sky' })), ['', '', '', '']], max: 66 }, slots: [4, 5, 6, 7], want: Object.fromEntries(want.map((t, i) => [4 + i, t])), tray: r.shuffle([...want, A + B]), miss: { 4: 'Above it is the plain waffle. Add the new topping to that.' }, no: 'Take the waffle above it and add the new letter.', nudge: 'Look at the waffle right above the blank.', aha: 'Four waffles became eight. Each new topping doubles the list.' };
          },
          (r) => {
            const n = r.int(5, 11), answer = 2 ** n;
            return { kind: 'pad', from: 'Ravi, QA', goal: 'How many settings are there to look at?', say: `The settings page has ${n} switches, each on or off. We want to see every possible setting of the page once.`, answer, unit: 'settings', traps: traps(answer, [[2 * n, 'That tries each switch alone. They can be on together.'], [answer - 1, 'All of them off is a setting too.'], [answer / 2, 'One switch is missing. It doubles the number once more.']]), nudge: 'What does one more switch do to the number?', aha: `Doubled ${n} times: ${fmt(answer)}. One more switch, and it is ${fmt(answer * 2)}.` };
          },
          { kind: 'trace', from: 'Ilse, review', goal: 'Tap what empties them.', say: 'Three toppings, eight results. That is right. But all eight are empty lists.', pic: { type: 'tokens', lines: ['function go(i) {', '  if (⟦end:i === n⟧) {', '    ⟦out:out.push(now)⟧; return', '  }', '  go(i + 1)', '  ⟦in:now.push(items[i])⟧', '  go(i + 1)', '  ⟦undo:now.pop()⟧', '}'] }, path: ['out'], tempting: 'undo', miss: { end: 'After the last question the waffle is done. Right.', in: 'Yes to this topping. That has to be there.', undo: 'Taking it off again is right: the next waffle starts clean.' }, nudge: 'Eight times the same list. Who goes on changing it?', aha: 'It saved one list eight times, and that list ends up empty. Save a copy: [...now].' },
        ],
      },
      {
        term: 'Subsets II', idea: 'Some of the things are equal. Sort them so that twins stand side by side, then decide for each kind how many to take, not which one. Every different result comes up once, and nothing has to be cleaned up afterwards.',
        formula: 'k equal things: k + 1 answers, not 2ᵏ', use: 'Stock with many equal items, seats at the same price, extras that can be ordered more than once.',
        breaks: 'The same result appears twice. Often the list was not sorted, so equal things never met and nobody noticed that they are twins.',
        steps: [
          { kind: 'mark', from: 'Ice cream bar', goal: 'Cross out each bowl that is there already.', say: 'Two scoops of vanilla (V), one of lemon (L). This is every choice of scoops. Read it row by row.', pic: { type: 'grid', cells: [['empty', 'V', 'V', 'L'], ['VV', 'VL', 'VL', 'VVL']], max: 66 }, want: [2, 6], fills: ['rose'], miss: { 0: 'There is only one empty bowl.', 1: 'That is the first bowl with one V. Its twin comes later.', 2: 'One V looks like the other.', 3: 'There is only one like it.', 4: 'There is only one like it.', 5: 'That is the first VL. Its twin comes later.', 6: 'Which of the two vanillas is in it, nobody can see.', 7: 'There is only one like it.' }, nudge: 'Would a guest see the difference?', aha: 'Eight choices, six bowls. A guest sees how many vanillas, not which one.' },
          (r) => {
            const a = r.int(2, 4), b = r.int(1, 3), c = r.int(0, 1), n = a + b + c, answer = (a + 1) * (b + 1) * (c + 1); if (a === b) return null;
            return { kind: 'pad', goal: 'How many different bowls can you make?', say: 'Take as many of these scoops as you like. The empty bowl counts too.', pic: { type: 'row', items: [...seq(a).map(() => ({ t: 'V', fill: 'butter' })), ...seq(b).map(() => ({ t: 'L', fill: 'sage' })), ...seq(c).map(() => ({ t: 'M', fill: 'sky' }))], max: 46 }, answer, unit: 'bowls',
              traps: traps(answer, [[2 ** n, 'That asks which scoop. Equal scoops look the same.'], [answer - 1, 'The empty bowl counts here.'], [a * b, 'None of a kind is a choice too.'], [n + 1, 'Kinds can be mixed. Multiply the choices, do not add them.']]), nudge: 'Vanilla: none, one, and so on. How many answers is that?', aha: `Vanilla has ${a + 1} answers, lemon ${b + 1}${c ? ', mint 2' : ''}. ${a + 1} × ${b + 1}${c ? ' × 2' : ''} = ${answer}.` };
          },
          { kind: 'choose', from: 'Zainab, vouchers', goal: 'How do you list each mix once?', say: 'A customer can hold 30 vouchers, many of the same value. The page lists the possible mixes, and now it is full of twins.', right: 'For each value, ask how many: none, one, up to all', wrong: [['Skip a voucher if the one before has the same value', 'Then nobody can ever use two of them.'], ['List all choices first, then remove the twins', 'A billion choices for 30 vouchers, and most of them are twins.'], ['Show each value once', 'Two vouchers of 10 are worth 20. That mix would be missing.']],
            nudge: 'What does the customer care about: which voucher, or how many?', aha: 'Ask "how many of this kind?" and the twins never come up.' },
          { kind: 'choose', from: 'Bogdan, review', goal: 'Which test skips the twins and keeps the pairs?', say: 'The list a is sorted. Each round tries a[i] from start on. Repeats must go, but 2 and 2 together in one result must stay.', mono: true, right: 'if (i > start && a[i] === a[i - 1])\n  continue', wrong: [['if (i > 0 && a[i] === a[i - 1])\n  continue', 'After the first 2 is taken, the second is skipped too. No pair.'], ['if (a[i] === a[i + 1])\n  continue', 'That only ever takes the last of the twins. No pair.'], ['if (a[i] === a[start])\n  continue', 'At i = start that is always true. The first one is never taken.']],
            nudge: 'A repeat, or the second of a pair: what tells you?', aha: 'First of its kind in this round: take it. A twin in the same round: skip. One round deeper: welcome.' },
        ],
      },
      {
        term: 'Combinations', idea: 'Choose k out of n when the order does not matter. Always pick the next one from further right, so each team can be written in one way only. Take one, go on from the place behind it, put it back.',
        formula: 'the next pick starts at i + 1', use: 'Picking teams, testing settings two at a time, bundles of three articles, matching everybody with everybody.',
        breaks: 'The same team comes up again in another order. The inner pick starts at the beginning again instead of behind the last one.',
        steps: [
          { kind: 'mark', from: 'Bike club', goal: 'With whom does Ben still have to ride?', say: 'Each two of them ride the tandem once. Aya has ridden with everybody.', pic: { type: 'row', items: [{ t: 'Aya', fill: 'lilac' }, { t: 'Ben', fill: 'butter' }, 'Chi', 'Dov', 'Eli'], max: 66 }, want: [2, 3, 4], fills: ['sage'], miss: { 0: 'Aya has ridden with everybody, so with Ben too.', 1: 'Ben alone on a tandem is another sport.', 2: 'Chi has not ridden with Ben yet.', 3: 'Dov has not ridden with Ben yet.', 4: 'Eli has not ridden with Ben yet.' }, nudge: 'Which round has Ben done already?', aha: 'Look only to the right and no pair comes up twice: 4 + 3 + 2 + 1 = 10.' },
          (r) => {
            const k = r.pick([2, 3]), letters = r.sample([...'ABCDEFGHKLMNPRST'], 5).sort(), all = teams(letters, k), blanks = r.sample(seq(9).map((i) => i + 1), 4).sort((x, y) => x - y), back = (t) => [...t].reverse().join(''), decoys = r.sample(blanks, 2).map((i) => back(all[i]));
            return { kind: 'fill', goal: `Teams of ${k}, each once, in alphabetical order. Which are missing?`, say: `The players are ${letters.join(', ')}.`, pic: { type: 'grid', cells: [0, 1].map((y) => seq(5).map((x) => { const i = y * 5 + x; return blanks.includes(i) ? '' : { t: all[i], fill: 'sky' }; })), max: 62 }, slots: blanks, want: Object.fromEntries(blanks.map((i) => [i, all[i]])), tray: r.shuffle([...blanks.map((i) => all[i]), ...decoys]), no: 'Keep the front letters as long as you can and move the last one on.', nudge: 'Inside a team, the letters only go up.', aha: 'Ten teams. Letters inside a team never go back, so none comes up twice.' };
          },
          (r) => {
            const n = r.pick([40, 60, 80, 100, 200, 300]), answer = n * (n - 1) / 2;
            return { kind: 'pad', from: 'Bram, photo backup', goal: 'How many comparisons are really needed?', say: `${n} photos. To find doubles we compare each with each, both ways round, and even with itself. That is ${fmt(n * n)} comparisons.`, answer, traps: traps(answer, [[n * (n - 1), 'Every pair is still counted twice.'], [n * n / 2, 'Half of all. But some of those are a photo with itself.'], [n * (n + 1) / 2, 'Each photo is still compared with itself.'], [n - 1, 'That is one photo against all the others.']]), nudge: 'A with B is the same as B with A.', aha: `${n} × ${n - 1}, halved: ${fmt(answer)}. Start each round right behind the photo itself.` };
          },
          (r) => {
            const n = r.int(7, 9), k = r.int(3, 5), L = seq(n).map((i) => String.fromCharCode(65 + i)), want = seq(n).filter((i) => n - i < k);
            return { kind: 'mark', goal: `Teams of ${k}, letters going up. Which first letters lead nowhere?`, say: 'The program tries each letter as the first of a team. After it come only later letters.', pic: { type: 'row', items: L, max: 40 }, want, fills: ['rose'], miss: Object.fromEntries(seq(n).map((i) => [i, want.includes(i) ? `Too few letters stand behind ${L[i]} to fill a team of ${k}.` : `Behind ${L[i]} there are ${n - i - 1} letters. That is enough.`])), nudge: 'How many letters have to stand behind the first one?', aha: `The last ${k - 1} can never begin a team of ${k}. Stop the loop before them.` };
          },
        ],
      },
      {
        term: 'Sum of All Subset XOR Totals', idea: 'XOR works like a light switch: pressed twice is as good as never. Take any bit that at least one number has. Among all subsets it ends up on in exactly half, so nobody has to go through the subsets.',
        formula: 'each bit in use: on in half of the subsets', use: 'Parity checks, flags that flip, backups that rebuild one lost disk. A good habit comes with it: follow one bit, not the whole number.',
        breaks: 'It takes minutes for 25 numbers. Somewhere it still walks through all the subsets: 33 million, each worked out on its own.',
        steps: [
          (r) => {
            const one = r.sample([1, 2, 3, 4], 2).sort(), both = r.pick(one), third = r.pick([1, 2, 3, 4].filter((x) => !one.includes(x))), two = [both, third].sort(), times = [1, 2, 3, 4].map((x) => (one.includes(x) ? 1 : 0) + (two.includes(x) ? 1 : 0));
            return { kind: 'fill', goal: 'Which lamps burn now?', say: `All four were off. Ola presses switches ${one[0]} and ${one[1]}. Then Sven presses switches ${two[0]} and ${two[1]}.`, pic: { type: 'row', items: ['', '', '', ''], under: ['lamp 1', 'lamp 2', 'lamp 3', 'lamp 4'], max: 74 }, want: Object.fromEntries(times.map((t, i) => [i, t === 1 ? 'on' : 'off'])), tray: ['on', 'off'], reuse: true, no: 'Follow that one switch through both visits.', miss: Object.fromEntries(times.map((t, i) => [i, ['Nobody touched that switch.', 'Pressed once, and it was off before.', 'Pressed twice: on, and off again.'][t]])), nudge: 'Count how often each switch was pressed.', aha: `Switch ${both} was pressed twice, so its lamp is as dark as before.` };
          },
          (r) => {
            const press = r.pick([['A'], ['B'], ['C'], ['A', 'B'], ['A', 'C'], ['B', 'C'], ['A', 'B', 'C']]), rest = ['A', 'B', 'C'].filter((x) => !press.includes(x)), groups = ['', 'A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'], hits = groups.map((g) => [...g].filter((x) => press.includes(x)).length), want = seq(8).filter((i) => hits[i] % 2);
            return { kind: 'mark', goal: 'After which groups does the lamp burn?', say: `The lamp is off before each group. ${list(press)} ${press.length === 1 ? 'presses' : 'each press'} the switch on the way in.${rest.length ? ` ${list(rest)} ${rest.length === 1 ? 'does' : 'do'} not.` : ''}`, pic: { type: 'grid', cells: [['nobody', 'A', 'B', 'C'], ['AB', 'AC', 'BC', 'ABC']], max: 64 }, want, fills: ['butter'], miss: Object.fromEntries(hits.map((h, i) => [i, ['Nobody in there presses the switch.', 'One press, so it burns.', 'Two presses: on, and off again.', 'Three presses: on, off, on.'][h]])), nudge: 'In each group, count only those who press.', aha: 'Four of the eight groups, exactly half. One person who presses is enough for that.' };
          },
          (r) => {
            const n = r.int(6, 12), f = r.int(2, 4), answer = 2 ** (n - 1);
            return { kind: 'pad', from: 'Lindiwe, plug-ins', goal: 'In how many of all the setups does it end up dark?', say: `Each of ${n} plug-ins is on or off. ${f} of them, when on, flip the page from light to dark or back. It starts light.`, answer, unit: 'setups', traps: traps(answer, [[2 ** n, 'Those are all the setups. In some it stays light or flips back.'], [2 ** n - 2 ** (n - f), 'That is at least one of them on. But two flip it back.'], [2 ** (f - 1), `Right for those ${f} alone. Each of the others doubles it.`], [f, 'That is one of them at a time, and nothing else on.']]), nudge: 'Take one that flips. What changes when you switch it on?', aha: `Pair up the setups, with and without one flipper. One of each two is dark: ${fmt(answer)}.` };
          },
          { kind: 'choose', from: 'Casper, review', goal: 'Which one gives the total for [5, 1, 6]?', say: 'XOR the numbers of each subset, then add up all the results. No loop over the subsets, please. Here or is 7, xor is 2 and n is 3.', mono: true, right: 'or * 2 ** (n - 1)', wrong: [['xor * 2 ** (n - 1)', 'xor has lost the bits that two numbers share. They still count.'], ['or * 2 ** n', 'That has every bit on in every subset. It is half of them.'], ['sum * 2 ** (n - 1)', 'That adds the numbers instead of flipping. Shared bits count twice.']],
            nudge: 'Which bits occur at all, and how often is each one on?', aha: '7 × 4 = 28. Every bit that occurs at all is on in half of the 8 subsets.' },
        ],
      },
      {
        term: 'Combination Sum', idea: 'Reach a total with coins that you may use again. Take one, subtract it, go on with what is still missing. Stop when that is zero or the next coin is too big. Put the coin back and try the next kind.',
        formula: 'left = target − what you have taken', use: 'Change at a till, eggs in boxes of 6 and 10, filling a day with blocks of fixed length.',
        breaks: 'It runs for ever. A coin of 0 never brings the total nearer, and a negative one takes it further away. Keep them out.',
        steps: [
          { kind: 'mark', from: 'Post office', goal: 'Which strips pay exactly 8?', say: 'There are stamps of 2, 3 and 5, as many as you like. The parcel costs 8.', pic: { type: 'grid', cells: [['5 3', '3 3 2'], ['5 2', '2 2 2 2'], ['3 3 3', '5 2 2']], wide: 130, max: 54 }, want: [0, 1, 3], fills: ['sage'], miss: { 0: '5 and 3 make 8.', 1: 'Two times 3 and a 2 make 8.', 2: 'That is 7. One short.', 3: 'Four times 2 makes 8.', 4: 'That is 9. One too many.', 5: 'That is 9. One too many.' }, nudge: 'Add up each strip.', aha: 'Three different strips are worth 8. The same stamp may come again and again.' },
          (r) => {
            const coins = r.pick([[5, 3, 2], [7, 3, 2], [6, 4, 3], [7, 5, 2], [5, 4, 3], [7, 4, 3]]), total = r.int(8, 14), ways = pay(coins, total), order = Array(total + 1).fill(0); order[0] = 1; for (let t = 1; t <= total; t++) order[t] = coins.reduce((x, c) => x + (t >= c ? order[t - c] : 0), 0);
            if (ways.length < 2 || ways.length > 4 || order[total] > 60) return null; const answer = ways.length;
            return { kind: 'pad', goal: `In how many ways can you pay exactly ${total}?`, say: 'As many stamps of each kind as you like. Another order on the parcel is not another way.', pic: { type: 'row', items: coins.map((c) => ({ art: 'ticket', t: String(c) })), max: 84 }, answer, unit: 'ways', traps: traps(answer, [[order[total], 'That counts the same stamps again in another order.'], [answer - 1, 'One is missing. Begin with as many of the largest as fit.'], [answer + 1, 'One too many. Two of them are the same stamps, or one misses the total.']]), nudge: 'Start with as many of the largest as fit. Then one fewer.', aha: `${ways.map((w) => w.join('+')).join(', ')}. Largest first, so none comes twice.` };
          },
          { kind: 'choose', from: 'Kasia, radio', goal: 'How do you get each mix once?', say: 'A break of 60 seconds, spots of 10, 15, 20 and 30, repeats allowed. My list has 10 + 20 + 30 in six orders. Next I need a whole hour.', right: 'Each next spot is as long or longer', wrong: [['Never use a spot twice', 'Then 30 + 30 is gone too, and that was a fine break.'], ['Build every order, then drop the twins', 'Fine for a minute. For an hour you first build every order of every mix.'], ['Stop at the first mix that fits', 'That is one mix. You wanted the list.']],
            nudge: 'Which of the six orders would you keep?', aha: 'One fixed order for each mix, shortest first. The other five are never built.' },
          { kind: 'trace', from: 'Oyelaran, review', goal: 'Tap what forbids the second 2.', say: 'Coins 2 and 3, total 7. It finds nothing, although 2 + 2 + 3 fits.', pic: { type: 'tokens', lines: ['function go(from, left) {', '  if (left === 0) ⟦save:save()⟧', '  for (let i = ⟦start:from⟧; i < n; i++) {', '    if (⟦big:coins[i] > left⟧) continue', '    now.push(coins[i])', '    go(⟦next:i + 1⟧, left - coins[i])', '    ⟦undo:now.pop()⟧', '  }', '}'] }, path: ['next'], tempting: 'start', miss: { save: 'Nothing left to pay means found. Right.', start: 'Never going back to earlier coins keeps the order fixed. Right.', big: 'A coin larger than the rest cannot fit. Right to skip it.', undo: 'Put it back, then try the next coin. Right.' }, nudge: 'Follow the first 2. Which coins may come after it?', aha: 'It moves on after a single use. Pass i, not i + 1, and the coin may come again.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Seating Plan: who sits where, in every possible order. Five problems about orders, twins and choices that multiply.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
  const traps = (answer, all) => { const seen = new Set([answer]); return all.filter(([n]) => n > 0 && !seen.has(n) && seen.add(n)); };
  const orders = (xs) => (xs.length < 2 ? [xs] : xs.flatMap((x, i) => orders([...xs.slice(0, i), ...xs.slice(i + 1)]).map((o) => [x, ...o])));
  // Every choice of the coins that makes the total. Coins are told apart by their place.
  const picks = (vs, total) => seq(2 ** vs.length).map((m) => vs.filter((_, i) => (m >> i) & 1)).filter((p) => p.reduce((x, y) => x + y, 0) === total);
  ODD.set({
    id: 'seating',
    ideas: [
      {
        term: 'Permutations', idea: 'All orders of n things. Put each of them in the first place once and solve the rest, which is the same question with one thing fewer. Then take it back and try the next one in that place.',
        formula: 'n × (n − 1) × … × 1 orders', use: 'Orders of test steps, seating, puzzles with few pieces. Comfortable for up to nine or ten things.',
        breaks: 'Somebody sits on two chairs, or on none. Check that a thing is marked as used when it is placed, and set free again afterwards.',
        steps: [
          { kind: 'mark', from: 'Photo studio', goal: 'Which orders are still possible?', say: 'Three people, three chairs, one photo of each order. Kim has taken the left chair.', pic: { type: 'grid', cells: [['Kim Leo Mai', 'Leo Kim Mai'], ['Mai Leo Kim', 'Kim Mai Leo'], ['Leo Mai Kim', 'Mai Kim Leo']], wide: 160, max: 56 }, want: [0, 3], fills: ['sage'], miss: { 0: 'Kim is on the left here.', 1: 'Here Leo has the left chair.', 2: 'Here Mai has the left chair.', 3: 'Kim is on the left here.', 4: 'Here Leo has the left chair.', 5: 'Here Mai has the left chair.' }, nudge: 'Read only the first name on each card.', aha: 'One chair is settled. What is left is the same question with two people.' },
          (r) => {
            const d = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3).sort((x, y) => x - y), all = orders(d).map((o) => o.join('')), blanks = r.sample([1, 2, 3, 4, 5], 4).sort((x, y) => x - y), decoys = [`${d[0]}${d[0]}${d[2]}`, `${d[1]}${d[2]}${d[1]}`];
            return { kind: 'fill', goal: 'Which tries are missing, the smallest number first?', say: `The lock opens with ${d[0]}, ${d[1]} and ${d[2]}, each once. Nobody remembers the order.`, pic: { type: 'grid', cells: [0, 1].map((y) => [0, 1, 2].map((x) => { const i = y * 3 + x; return blanks.includes(i) ? '' : { t: all[i], fill: 'sky' }; })), wide: 100, max: 66 }, slots: blanks, want: Object.fromEntries(blanks.map((i) => [i, all[i]])), tray: r.shuffle([...blanks.map((i) => all[i]), ...decoys]), no: 'Each digit once, and the numbers go up, row by row.', nudge: 'Keep the first digit until both orders behind it are used up.', aha: '3 first digits, and 2 orders behind each of them: 6 tries.' };
          },
          { kind: 'choose', from: 'Jonas, courier app', goal: 'What is the way out?', say: 'I try every order of the stops, a million a second. 8 stops are done in a blink. The big van has 15, and needs a route every morning.', right: 'Settle for a good route instead of the best', wrong: [['Rent a machine twice as fast', '15 days become 8. And with 16 stops it is four months.'], ['Work out all the routes once and save them', 'More than a million million rows, and tomorrow the stops are others.'], ['Fix the first stop and try only the rest', 'That is one day instead of 15. For every morning.']],
            nudge: 'Multiply 15 by 14, by 13, and so on.', aha: '15 stops have 1.3 million million orders. Each further stop multiplies the wait.' },
          { kind: 'dial', from: 'Priya, photographer', goal: 'What is the largest group that fits in?', say: 'They want a photo of every order they can sit in. One photo a second, and I have one hour.', frames: seq(8).map((i) => ({ type: 'group', way: 'down', share: [1, 1], pics: [{ type: 'row', items: seq(i + 2).map(() => ({ art: 'chair' })), max: 36 }, { type: 'text', t: `${i + 2} people, ${fmt(fact(i + 2))} photos`, size: 22 }] })), start: 0, want: 4, low: 'There is time for one more person.', high: 'That takes longer than the hour has seconds.', ends: ['few', 'many'], nudge: 'How many seconds does an hour have?', aha: 'Six people take 12 minutes, seven take 84. One more person, seven times the work.' },
        ],
      },
      {
        term: 'Permutations II', idea: 'Orders of things when some are alike. In each place, try every kind once, not every single thing. Then twins never start the same order a second time.',
        formula: 'all orders ÷ orders of the twins among themselves', use: 'Codes with repeated digits, colour patterns, test runs in which several steps are the same.',
        breaks: 'Orders are missing. A twin was skipped although the other one was already placed: both may be used, in different places.',
        steps: [
          { kind: 'trace', from: 'Street party', goal: 'Which two can change places unnoticed?', say: 'Four flags on a string. I swap two of them, and nobody in the street can tell.', pic: { type: 'row', items: [{ t: 'red', fill: 'rose' }, { t: 'blue', fill: 'sky' }, { t: 'red', fill: 'rose' }, { t: 'gold', fill: 'butter' }], max: 74 }, path: [[0, 2]], tempting: 1, no: 'If that one moves, everybody sees it.', miss: { 1: 'There is one blue flag. If it moves, everybody sees it.', 3: 'There is one gold flag. If it moves, everybody sees it.' }, nudge: 'Think of a photo before and a photo after.', aha: 'Count by flag and there are 24 orders. Each picture comes up twice, so only 12 differ.' },
          (r) => {
            const kinds = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3).sort((x, y) => x - y), row = kinds.flatMap((k) => Array(r.int(1, 3)).fill(k)); if (row.length < 5 || row.length > 7) return null;
            const want = seq(row.length).filter((i) => i === 0 || row[i] !== row[i - 1]);
            return { kind: 'mark', goal: 'Which ones do you try in the first place?', say: 'You want every number these digits can make, each once. Of equal digits, use the left one and skip the rest.', pic: { type: 'row', items: row.map(String), max: 50 }, want, fills: ['sage'], miss: Object.fromEntries(seq(row.length).map((i) => [i, want.includes(i) ? `This is the first ${row[i]} from the left.` : `The ${row[i]} to its left would give the same numbers.`])), nudge: 'Would it start a number that you do not have yet?', aha: `${row.length} digits, but only 3 tries for the first place. Twins would repeat them.` };
          },
          (r) => {
            const e = r.int(3, 6), n = r.int(2, 3), t = e + n, answer = fact(t) / fact(e) / fact(n);
            return { kind: 'pad', from: 'Anders, warehouse', goal: 'How many routes are there to test?', say: `The robot makes ${e} steps east and ${n} steps north, in any order. We want to test every route once.`, answer, unit: 'routes', traps: traps(answer, [[fact(t), 'That gives every step a name. But two steps east are alike.'], [e * n, 'That is how many tiles the field has, not how many routes.'], [2 ** t, 'That lets it go north any number of times. The number is fixed.'], [(e + 1) * (n + 1), 'Those are the corners where it can stand.']]), nudge: 'Write a route as letters, E and N. Where do the Ns go?', aha: `You only choose which ${n} of the ${t} steps go north: ${answer} ways. Equal steps have no order.` };
          },
          { kind: 'mark', from: 'Chidi, review', goal: 'Which lists still give the same order twice?', say: 'It skips a digit if its left neighbour is equal and not used yet. It takes the list as it comes.', pic: { type: 'grid', cells: [['1 1 2', '1 2 1', '2 2 2'], ['3 1 3', '1 2 3', '2 1 1 2']], wide: 106, max: 62 }, want: [1, 3, 5], fills: ['rose'], miss: { 0: 'The two 1s are neighbours. One gets skipped.', 1: 'The two 1s are not neighbours. Who notices?', 2: 'All equal and all neighbours. One order comes out.', 3: 'The two 3s are not neighbours. Who notices?', 4: 'No equal digits in there.', 5: 'It sees the two 1s. And the two 2s?' }, nudge: 'Where do the equal digits stand?', aha: 'Twins that stand apart are not noticed. Sort first, then compare neighbours.' },
        ],
      },
      {
        term: 'Combination Sum II', idea: 'Reach a total with things that you have only once, some of them equal. After taking one, go on behind it. In the same round, skip a thing that equals the one before it: it would start the same answers again.',
        formula: 'take a[i], then go on at i + 1', use: 'Which items add up to this amount: refunds, gift cards, parcels for a fixed weight.',
        breaks: 'One answer appears several times. Print the list before the search starts: equal things have to stand side by side.',
        steps: [
          (r) => {
            const vs = r.shuffle(r.sample([2, 3, 4, 5, 6, 7, 8, 9], 5)), total = r.int(11, 19), ways = picks(vs, total); if (!ways.length || ways.length > 2) return null;
            let left = total; for (const v of vs.slice().sort((x, y) => y - x)) if (v <= left) left -= v; if (left === 0) return null;
            return { kind: 'mark', from: 'Corner shop', goal: `Pay exactly ${total}.`, say: 'These five coins are all you have. No change today, the till is stuck.', pic: { type: 'row', items: vs.map((v) => ({ t: String(v), fill: 'butter' })), max: 64 }, rule: { name: 'sum', values: vs, want: total }, nudge: 'Take one. What is still missing? Can the others make it?', aha: 'Taking the largest that fits each time fails here. Put a coin back and try another.' };
          },
          (r) => {
            const vs = [...r.sample([1, 2, 3, 4, 5, 6, 7, 8], 4)]; vs.push(r.pick(vs)); vs.sort((x, y) => x - y); const total = r.int(7, 13), raw = picks(vs, total), ways = [...new Set(raw.map((p) => p.slice().reverse().join('+')))], answer = ways.length; if (answer < 2 || answer > 4 || raw.length === answer) return null;
            return { kind: 'pad', goal: `In how many different ways can you pay ${total}?`, say: 'Each coin only once. Two coins of the same value make no difference.', pic: { type: 'row', items: vs.map((v) => ({ t: String(v), fill: 'butter' })), max: 60 }, answer, unit: 'ways', traps: traps(answer, [[raw.length, 'That counts twin coins as two ways. The cashier sees no difference.'], [answer - 1, 'One is missing. Go through it from the largest coin down.'], [answer + 1, 'One too many. Is one of them a twin, or a coin used twice?']]), nudge: 'Begin with the largest coin. What is missing then?', aha: `${ways.join(', ')}. Swapping the twin coins makes no new way.` };
          },
          { kind: 'choose', from: 'Esra, accounts', goal: 'How do you find them?', say: 'A payment of 1,240 came in without a reference. It pays some of our 40 open invoices, each of 200 or more. Which ones?', right: 'Add up invoices, and turn back as soon as it is too much', wrong: [['Take the largest that fits, then the next', '700 and 500 leave 40, and nothing costs 40. It was twice 620.'], ['Add up every possible mix of the 40', 'A million million mixes, and nearly all of them far too large.'], ['Look for one invoice of exactly 1,240', 'A good first look. But it may be two or three together.']],
            nudge: 'After how many invoices is it too much in any case?', aha: 'Six at most, since seven make at least 1,400. Turning back early saves nearly everything.' },
          { kind: 'choose', from: 'Mateus, review', goal: 'Which line saves the most work and loses nothing?', say: 'The list a is sorted, smallest first. The loop goes through it with i. The number still to pay is called left.', mono: true, right: 'if (a[i] > left) break', wrong: [['if (a[i] > left) continue', 'Nothing is lost. But everything after it is at least as big.'], ['if (a[i] >= left) break', 'That throws away the coin that fits exactly.'], ['if (a[i] === left) break', 'That stops at the coin that fits, before it is taken.']],
            nudge: 'What do you know about all the numbers after a[i]?', aha: 'If this one is too big, so is everything after it. A sorted list lets you stop.' },
        ],
      },
      {
        term: 'Letter Combinations of a Phone Number', idea: 'Every key offers three or four letters. Take one from the first key, go on with the next, until every key has given one. Then go back and take the next letter. The numbers of choices multiply.',
        formula: '3 or 4 choices for each digit, multiplied', use: 'Every mix of options: set menus, languages and screen sizes in tests, web addresses built from parts.',
        breaks: 'An empty number gives one empty word instead of none. Decide first what "no digits" should return.',
        steps: [
          { kind: 'trace', from: 'Grandpa', goal: 'Tap the keys for GOLD.', say: 'On my old phone you press a key once for each letter. The phone guesses the word.', pic: { type: 'grid', cells: [['1', '2 ABC', '3 DEF'], ['4 GHI', '5 JKL', '6 MNO'], ['7 PQRS', '8 TUV', '9 WXYZ']], wide: 104, max: 58 }, path: [3, 5, 4, 2], count: true, tempting: 5, whys: ['The first letter is G. Which key has it?', 'Now the O. Which key has it?', 'Now the L. Which key has it?', 'Now the D. Which key has it?'], no: 'Which key has that letter?', nudge: 'Look for the letter, not for the number.', aha: '4653 is GOLD. It is HOLD as well. One number, many words.' },
          (r) => {
            const keys = r.sample([['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['8', 'TUV']], 2), [one, two] = keys.map((k) => [...k[1]]), all = one.flatMap((a) => two.map((b) => a + b)), blanks = r.sample(seq(9), 4).sort((x, y) => x - y), decoys = r.sample(blanks, 2).map((i) => all[i][1] + all[i][0]);
            return { kind: 'fill', goal: `Key ${keys[0][0]}, then key ${keys[1][0]}. Write the missing pairs.`, say: `Key ${keys[0][0]} has ${keys[0][1]}, key ${keys[1][0]} has ${keys[1][1]}. Every pair they can mean belongs in the table.`, pic: { type: 'grid', head: two, side: one, cells: [0, 1, 2].map((y) => [0, 1, 2].map((x) => { const i = y * 3 + x; return blanks.includes(i) ? '' : { t: all[i], fill: 'sky' }; })), wide: 84, max: 56 }, slots: blanks, want: Object.fromEntries(blanks.map((i) => [i, all[i]])), tray: r.shuffle([...blanks.map((i) => all[i]), ...decoys]), no: 'First the letter at the left of the row, then the one on top.', nudge: 'Which key was pressed first?', aha: '3 × 3 = 9 pairs. A third key like these would put three letters behind each: 27.' };
          },
          (r) => {
            const a = r.int(5, 12), b = r.int(4, 7), c = r.int(2, 4), answer = a * b * c;
            return { kind: 'pad', from: 'Fatou, fashion shop', goal: 'How many barcodes do you need?', say: `A shirt comes in ${a} colours, ${b} sizes and ${c} cuts, in every mix. Each mix gets its own barcode.`, answer, unit: 'barcodes', traps: traps(answer, [[a + b + c, 'That adds up the lists. But each colour comes in each size.'], [a * b, `Right for one cut. There are ${c} of them.`], [a * b + c, 'Each cut comes in every colour and size. Multiply again.']]), nudge: 'How many different shirts are there in one colour?', aha: `${a} × ${b} × ${c} = ${answer}. One choice from each list, like one letter from each key.` };
          },
          { kind: 'choose', from: 'Ingrid, taxi ads', goal: 'Which way stays quick for a long number?', say: 'Which words does a phone number spell? Up to 15 digits, three or four letters on each. The dictionary has 80,000 words.', right: 'Turn each word into digits and compare', wrong: [['Write out all the letter rows and look them up', '15 digits make at least 14 million rows.'], ['Try letters at random until a word comes out', 'Sometimes lucky, never finished.'], ['Leave out the keys with four letters', 'Then every word with an S or a W is gone.']],
            nudge: 'Which list is shorter: all letter rows, or all words?', aha: 'A word has one number, a number has millions of rows. Start from the short side.' },
        ],
      },
      {
        term: 'Generate Parentheses', idea: 'Build only rows that can still become right. Open a bracket while there are some left to open. Close one while something is open. Then every finished row is valid, and nothing has to be thrown away.',
        formula: 'two counters: opened and closed', use: 'Making test data that is valid from the start: nested tags, undo and redo, check-in and check-out.',
        breaks: 'It builds every row and throws most of them away. For ten pairs that is 1,048,576 rows to keep 16,796.',
        steps: [
          { kind: 'mark', from: 'Night watch', goal: 'Which logs can be true?', say: 'One word for each person who goes in or comes out. The house is empty before and after.', pic: { type: 'grid', cells: [['in in out out', 'in out out in'], ['in out in out', 'out in in out']], wide: 160, max: 60 }, want: [0, 2], fills: ['sage'], miss: { 0: 'Two inside, then one, then nobody. That works.', 1: 'After two words the house is empty. Who comes out third?', 2: 'One in, one out, twice. That works.', 3: 'Somebody comes out of an empty house.' }, nudge: 'Count the people inside, word by word.', aha: 'As many in as out is not enough. The count may never drop below zero.' },
          (r) => {
            const n = r.pick([3, 4]), rows = []; let guard = 0;
            while (rows.length < 4 && guard++ < 60) { const len = r.int(1, 2 * n - 1); let s = '', o = 0, c = 0; while (s.length < len) { const may = [...(o < n ? ['('] : []), ...(c < o ? [')'] : [])], x = r.pick(may); s += x; if (x === '(') o += 1; else c += 1; } if (!rows.some((q) => q.s === s)) rows.push({ s, o, c, w: o < n && c < o ? 'both' : o < n ? '(' : ')' }); }
            if (rows.length < 4 || new Set(rows.map((q) => q.w)).size < 3) return null;
            return { kind: 'fill', goal: 'What may come next in each row?', say: `Each row gets ${n} pairs in all. A bracket can only close one that is open.`, pic: { type: 'grid', cells: rows.map((q) => [{ t: q.s, fill: 'sky' }, '']), wide: 130, max: 52 }, slots: [1, 3, 5, 7], want: Object.fromEntries(rows.map((q, i) => [2 * i + 1, q.w])), tray: ['(', ')', 'both'], reuse: true, no: 'Count what is open in that row, and what is left to open.', miss: Object.fromEntries(rows.map((q, i) => [2 * i + 1, `${q.o} opened, ${q.c} closed, ${n} pairs in all.`])), nudge: 'Is something open? Are there any left to open?', aha: 'Open while some are left. Close while something is open. Nothing wrong can come out.' };
          },
          { kind: 'pad', from: 'Bilal, app testing', goal: 'How many different tests are there?', say: 'A test opens three windows and closes three, in some order. Only an open window can be closed. They all look alike.', answer: 5, unit: 'tests', traps: [[20, 'Some of those close a window before one is open.'], [6, 'That is the order of three different things. These windows look alike.'], [4, 'One is missing. Did you open two, close one, then open the third?'], [64, 'That is open or close at every step, even six times open.']], nudge: 'The first step is always the same. Which may come second?', aha: 'Three opens and three closes have 20 orders. Only 5 work, so never build the other 15.' },
          { kind: 'trace', from: 'Soren, review', goal: 'Tap the test that lets nonsense through.', say: 'For one pair it gives () and also )(.', pic: { type: 'tokens', lines: ['function go(s, open, closed) {', '  if (⟦end:s.length === 2 * n⟧) save(s)', '  if (⟦in:open < n⟧)', '    go(s + \'(\', open + 1, closed)', '  if (⟦out:closed < n⟧)', '    go(s + \')\', open, closed + 1)', '}'] }, path: ['out'], tempting: 'in', miss: { end: 'Twice n signs, and the row is done. Right.', in: 'You may open while some are left. Right.' }, nudge: 'At the very start, what may be closed?', aha: 'It closed what was never open. Ask closed < open, not closed < n.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Dead Ends: try a way, notice early that it leads nowhere, step back. Five problems that live from turning round in time.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  const list = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
  const traps = (answer, all) => { const seen = new Set([answer]); return all.filter(([n]) => n > 0 && !seen.has(n) && seen.add(n)); };
  const back = (s) => [...s].reverse().join('');
  // Neighbours of a tile on a floor with h rows and w columns.
  const beside = (i, h, w) => [i >= w ? i - w : -1, i < (h - 1) * w ? i + w : -1, i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1].filter((x) => x >= 0);
  // Every walk on the floor that spells the word, each tile once.
  const walks = (cells, h, w, word) => { const out = []; const go = (path) => { if (path.length === word.length) { out.push(path); return; } for (const i of path.length ? beside(path[path.length - 1], h, w) : seq(cells.length)) if (cells[i] === word[path.length] && !path.includes(i)) go([...path, i]); }; go([]); return out; };
  // All ways to seat n cats that do not see each other: the column of the cat in each row.
  const seen = {};
  const sees = (r, c, y, x) => r === y || c === x || Math.abs(r - y) === Math.abs(c - x);
  const cats = (n) => { if (seen[n]) return seen[n]; const out = []; const go = (cols) => { if (cols.length === n) { out.push(cols); return; } for (let c = 0; c < n; c++) if (cols.every((x, y) => !sees(cols.length, c, y, x))) go([...cols, c]); }; go([]); return (seen[n] = out); };
  ODD.set({
    id: 'deadends',
    ideas: [
      {
        term: 'Word Search', idea: 'Walk letter by letter to a neighbour that fits, and never use a tile twice in one word. If no neighbour fits, step back one tile and try the next neighbour there. Only when all are used up, begin somewhere else.',
        formula: 'up to 3 ways on from every tile', use: 'Puzzles, mazes, configurators: try a step, and if it leads nowhere, go back to the last choice.',
        breaks: 'One tile is used twice in the same word. The walk has to know which tiles are on its way right now.',
        steps: [
          { kind: 'trace', from: 'Hedge maze', goal: 'Where do you go back to?', say: 'You came in at the top and walked by A and C. Here is a dead end.', pic: { type: 'tree', nodes: [{ t: 'in', fill: 'butter' }, { t: 'A', fill: 'butter' }, 'B', { t: 'C', fill: 'butter' }, 'D', { t: 'you', fill: 'butter' }], kids: [[1, 2], [3, 4], [], [5], [], []] }, path: [1], tempting: 0, miss: { 0: 'Too far back. Nearer to you there is a way that you have not tried.', 2: 'You get to B from the entrance. There is something nearer.', 3: 'Only one way led on from C, and you took it.', 4: 'You will get there. But where do you turn off?', 5: 'You are standing there. It is still a dead end.' }, nudge: 'Which is the last place where you had a choice?', aha: 'Back to the last fork, not to the entrance. Then take the way not tried yet.' },
          (r) => {
            const h = 3, w = 4, word = r.pick(['MOUSE', 'TIGER', 'ZEBRA', 'HORSE', 'CAMEL', 'LEMUR']), path = [r.int(0, 11)]; while (path.length < word.length) { const open = beside(path[path.length - 1], h, w).filter((i) => !path.includes(i)); if (!open.length) return null; path.push(r.pick(open)); }
            const cells = seq(12).map((i) => (path.includes(i) ? word[path.indexOf(i)] : r.pick([word[0], word[1], word[1], word[2], word[3], ...'NPKD']))); if (walks(cells, h, w, word).length !== 1) return null;
            const bad = seq(12).filter((i) => cells[i] === word[0] && i !== path[0]), trap = bad.find((i) => beside(i, h, w).some((j) => cells[j] === word[1])); if (trap === undefined || bad.length > 3) return null;
            return { kind: 'trace', goal: `Walk the word ${word}.`, say: 'Up, down, left or right, and each tile once. Not every start gets to the end.', pic: { type: 'grid', cells: seq(h).map((y) => cells.slice(y * w, y * w + w)), max: 62 }, path, count: true, tempting: trap, whys: [...word].map((c, k) => (k === 0 ? `You need a ${c} from which the whole word can be walked.` : `You need ${c}, beside your last tile, with a way on from there.`)), no: 'The word does not go that way.', nudge: 'Look ahead before you step: does the next letter touch it?', aha: `A start that runs dry costs a few steps. Go back, take the next ${word[0]}.` };
          },
          { kind: 'choose', from: 'Oskar, museum', goal: 'What does it forget when it turns back?', say: 'The tour must go sea, gold, sea, maps, from room to room, no room twice. My program crosses off each room it enters. It finds no tour. I found one.', right: 'To take the cross off the room it leaves', wrong: [['To start again at the entrance', 'That would cost time. It would not bring back a tour.'], ['To cross off the dead end for the rest of the tour', 'It does that already. But another way may need that room.'], ['To let a room be used twice', 'Then it is no longer the tour you asked for.']],
            nudge: 'The room was wrong for that way. Is it wrong for every way?', aha: 'A cross means "on my way now". Step back, and the room is free again.' },
          (r) => {
            const bs = r.sample(seq(16), 2).sort((x, y) => x - y);
            return { kind: 'mark', from: 'Leila, word game', goal: 'Which tiles would be better starts?', say: 'The word to find is AAAAAB. The search begins on every A in turn and takes for ever.', pic: { type: 'grid', cells: seq(4).map((y) => seq(4).map((x) => (bs.includes(y * 4 + x) ? 'B' : 'A'))), max: 56 }, want: bs, fills: ['sage'], miss: Object.fromEntries(seq(16).map((i) => [i, bs.includes(i) ? 'The word ends here. Could you walk it from the end?' : 'There are 14 of those, and most walks from them lead nowhere.'])), nudge: 'Which letter of the word is rare on this board?', aha: 'Look for BAAAAA instead: 2 starts, not 14, and it is the same walk.' };
          },
        ],
      },
      {
        term: 'Palindrome Partitioning', idea: 'Cut a row into pieces that all read the same backwards. Try every front piece that does, cut it off, and ask the same question about the rest. When nothing is left, you have one answer.',
        formula: 'good front piece, then the same question again', use: 'Splitting text into allowed pieces: chemical formulas, abbreviations, words that run together.',
        breaks: 'It crawls on long rows of the same letter. The same piece is read backwards again and again. Note the answer for each piece.',
        steps: [
          { kind: 'dial', from: 'Sign maker', goal: 'Cut once, so that both pieces read the same backwards.', say: 'The banner hangs in a window. People read it from both sides.', frames: seq(8).map((k) => ({ type: 'row', items: [...'ANNAKAYAK'].map((t, i) => ({ t, fill: i <= k ? 'sky' : 'butter' })), max: 38 })), ticks: seq(8).map((k) => `${'ANNAKAYAK'.slice(0, k + 1)} | ${'ANNAKAYAK'.slice(k + 1)}`), start: 0, want: 3, low: 'Not yet. Read the right piece backwards.', high: 'Too far. Read the left piece backwards.', nudge: 'Read each piece from its end.', aha: 'ANNA and KAYAK. Nine single letters would do as well, but that takes eight cuts.' },
          (r) => {
            const L = r.sample([...'ABELNOT'], 2), s = seq(6).map(() => r.pick(L)).join(''), front = seq(5).map((i) => s.slice(0, i + 1)), want = seq(5).filter((i) => front[i] === back(front[i])); if (back(s) === s || want.length < 2 || want.length > 3 || new Set(s).size < 2) return null;
            return { kind: 'mark', goal: 'After which letters may the first cut come?', say: 'The front piece must read the same backwards. What is behind it does not matter yet.', pic: { type: 'row', items: [...s], max: 54 }, want, fills: ['sage'], miss: Object.fromEntries(seq(6).map((i) => [i, i === 5 ? 'Behind the last letter there is nothing to cut.' : i === 0 ? 'A single letter always reads the same.' : want.includes(i) ? `${front[i]} reads the same both ways.` : `${front[i]} is ${back(front[i])} from behind.`])), nudge: 'Read each front piece from its end.', aha: `${want.length} front pieces to try: ${list(want.map((i) => front[i]))}. Behind each, the same question starts again.` };
          },
          { kind: 'choose', from: 'Lin, data import', goal: 'What makes it much quicker?', say: 'An export lost its commas: 40 digits that were numbers from 1 to 50. I set commas in every possible way, then check the row. Day three.', right: 'Check each number as soon as it is cut off', wrong: [['Check the finished rows on three machines at once', '550 billion rows, shared out. Still 550 billion.'], ['Set the commas from the right instead', 'The same rows, begun at the other end.'], ['Set a comma after every second digit', 'Quick. But then a 7 can never have been in there.']],
            nudge: 'The first number is 88. Do you go on with that row?', aha: 'A bad first piece ends that way at once, together with every row behind it.' },
          (r) => {
            const n = r.int(8, 16), answer = 2 ** (n - 1);
            return { kind: 'pad', from: 'Goran, review', goal: 'How many ways are there to cut it?', say: `The row is ${n} times the letter A. Any piece of it reads the same backwards, so every cut is allowed. No cut at all counts too.`, answer, unit: 'ways', traps: traps(answer, [[2 ** n, `${n} letters have only ${n - 1} gaps between them.`], [n - 1, 'That is one cut at a time. You may cut in several places.'], [answer - 1, 'No cut at all is one of the ways.'], [n, 'That is no cut, or one cut. You may cut in several places.']]), nudge: 'In each gap between two letters: cut, or no cut.', aha: `${n - 1} gaps, cut or not: ${fmt(answer)} ways. If all must be listed, no trick makes it short.` };
          },
        ],
      },
      {
        term: 'N-Queens', idea: 'Place one queen in each row so that none attacks another. Go row by row: take a free tile, close its column and its two slants, go on. If a row has no free tile, the queen before it has to move.',
        formula: 'one queen in each row, n columns to try', use: 'Timetables, seating plans, placing things that must not disturb each other: place one, check at once, step back when stuck.',
        breaks: 'It places all of them first and checks afterwards. For eight rows that is 16 million boards instead of about two thousand placed queens.',
        steps: [
          (r) => {
            const at = r.int(0, 15), y = Math.floor(at / 4), x = at % 4, want = seq(16).filter((i) => !sees(Math.floor(i / 4), i % 4, y, x));
            return { kind: 'mark', from: 'Cat hotel', goal: 'Tap every tile that this cat cannot see.', say: 'It glares along its row, its column and both slants, up to the wall. No other cat may sit there.', pic: { type: 'grid', cells: seq(4).map((r2) => seq(4).map((c) => (r2 * 4 + c === at ? { art: 'cat', fill: 'butter' } : ''))), max: 58 }, want, fills: ['sage'], miss: Object.fromEntries(seq(16).map((i) => { const r2 = Math.floor(i / 4), c = i % 4; return [i, i === at ? 'That is the cat itself.' : r2 === y ? 'Same row. The cat sees that tile.' : c === x ? 'Same column. The cat sees that tile.' : want.includes(i) ? 'Not in its row, not in its column, not on a slant.' : 'That tile is on a slant. The cat sees it.']; })), nudge: 'Go along the row, the column and the two slants first.', aha: `Only ${want.length} of the other 15 tiles are left. One cat rules out most of a small floor.` };
          },
          (r) => {
            const n = r.pick([5, 6]), all = cats(n), sol = r.pick(all), fits = all.filter((s) => s[0] === sol[0] && s[1] === sol[1]); if (fits.length !== 1) return null;
            const ids = seq(n).slice(2).map((y) => y * n + sol[y]), seenBy = (i) => [0, 1].some((y) => sees(Math.floor(i / n), i % n, y, sol[y])), lure = seq(n * n).find((i) => i >= 2 * n && !seenBy(i) && !ids.includes(i)); if (lure === undefined) return null;
            return { kind: 'trace', goal: `Place the other ${n - 2} cats, one in each row.`, say: 'No cat may see another: not along a row, not along a column, not along a slant.', pic: { type: 'grid', cells: seq(n).map((y) => seq(n).map((x) => (y < 2 && sol[y] === x ? { art: 'cat', fill: 'butter' } : ''))), max: n === 5 ? 56 : 48 }, path: [ids], tempting: lure, no: 'A cat sees that tile, or another row ends up without one.', miss: Object.fromEntries(seq(n * n).filter((i) => !ids.includes(i)).map((i) => [i, i < 2 * n ? 'This row has its cat already.' : seenBy(i) ? 'One of the first two cats sees that tile.' : 'Free for now. But then another row ends up without a tile.'])), nudge: 'Which row has the fewest tiles left? Begin there.', aha: 'A tile can be free and still lead nowhere. Then a cat has to move again.' };
          },
          { kind: 'choose', from: 'Kiran, chess app', goal: 'Which number is the same on all four marked tiles?', say: 'To see whether a slant is taken, I walk along all of it. Rows count down, columns across. Is there one number that its tiles share?', pic: { type: 'grid', head: ['0', '1', '2', '3'], side: ['0', '1', '2', '3'], cells: seq(4).map((y) => seq(4).map((x) => (x + y === 3 ? { t: 'x', fill: 'butter' } : ''))), max: 44 }, mono: true, right: 'row + col', wrong: [['row - col', 'That gives −3, −1, 1 and 3. It fits the other slant.'], ['row * col', 'That gives 0, 2, 2 and 0.'], ['Math.max(row, col)', 'That gives 3, 2, 2 and 3.']],
            nudge: 'One step along the slant: what happens to row, and to col?', aha: 'One goes up, the other down, so the sum stays. One look in a set replaces the walk.' },
          { kind: 'trace', from: 'Bilge, review', goal: 'Tap the line that does not undo its partner.', say: 'For five rows there are 10 ways. This finds one.', pic: { type: 'tokens', lines: ['⟦x:cols.add(c)⟧', '⟦y:up.add(r + c)⟧', '⟦z:down.add(r - c)⟧', 'go(r + 1)', '⟦a:cols.delete(c)⟧', '⟦b:up.delete(r + c)⟧', '⟦d:down.delete(r + c)⟧'] }, path: ['d'], tempting: 'b', miss: { x: 'It closes the column. Right.', y: 'It closes one slant. Right.', z: 'It closes the other slant. Right.', a: 'c went in, c comes out. Right.', b: 'r + c went in, r + c comes out. Right.' }, nudge: 'Read each add next to its delete.', aha: 'It took out the wrong number, so a slant stays closed. Undo exactly what you did.' },
        ],
      },
      {
        term: 'N-Queens II', idea: 'How many ways are there, without showing them? The search is the same as before. But a board and its mirror image always come as a pair, so it is enough to begin in one half of the first row.',
        formula: 'twice the left half, plus the middle', use: 'Whenever somebody asks how many plans or routes exist. Look for a mirror or a turn that gives you some of them for free.',
        breaks: 'The total is odd. Boards come in mirror pairs, so from two rows on it must be even. Look at how the middle tile is counted.',
        steps: [
          (() => {
            const sol = cats(4)[0], ids = sol.map((c, y) => y * 4 + 3 - c), same = sol.map((c, y) => y * 4 + c);
            return { kind: 'trace', from: 'Cat hotel, hall 2', goal: 'Tap where the cats sit in the mirror.', say: 'The left floor works: no cat sees another. The right floor is its mirror image.', pic: { type: 'group', way: 'across', pics: [{ type: 'grid', cells: seq(4).map((y) => seq(4).map((x) => (sol[y] === x ? { art: 'cat', fill: 'butter' } : ''))), max: 44 }, { type: 'grid', touch: true, cells: seq(4).map(() => ['', '', '', '']), max: 44 }] }, path: [ids], tempting: same[0], miss: Object.fromEntries(same.map((i) => [i, 'That is the same tile. A mirror swaps left and right.'])), no: 'Same row, but counted from the other side.', nudge: 'First tile from the left becomes first tile from the right.', aha: 'Every way has a mirror twin. Find one, and you have two.' };
          })(),
          (r) => {
            const n = r.int(5, 9), by = seq(n).map((c) => cats(n).filter((s) => s[0] === c).length), half = Math.ceil(n / 2), left = by.slice(0, half), sum = left.reduce((x, y) => x + y, 0), answer = cats(n).length, odd = n % 2 === 1, mid = left[half - 1];
            return { kind: 'pad', goal: `How many ways are there to seat all ${n} cats?`, say: 'The first row of the floor. The numbers say how many ways begin with a cat on that tile. Then the counting stopped.', pic: { type: 'row', items: seq(n).map((i) => (i < half ? { t: String(by[i]), fill: 'sky' } : '?')), max: 40 }, answer, unit: 'ways', traps: traps(answer, odd ? [[2 * sum, 'The middle tile is its own mirror. Count it once.'], [sum, 'That is what was counted. The mirror gives you the rest.'], [2 * (sum - mid), 'The middle tile is missing.']] : [[sum, 'That is what was counted. The mirror gives you the rest.'], [2 * sum - mid, 'No tile is in the middle here. Every number counts twice.']]), nudge: 'Hold the row up to a mirror. What is under the last tile?', aha: odd ? `Twice the left side, and the middle once: ${answer}. Nearly half the search was saved.` : `${sum} on the left, ${sum} on the right: ${answer}. Half the search was saved.` };
          },
          { kind: 'choose', from: 'Arjun, puzzle maker', goal: 'What would you keep?', say: 'The box says how many solutions the puzzle has: 365,596. My program puts them all in a list to count them, and the phone gives up.', right: 'A number that goes up with each solution', wrong: [['The solutions, each written as a short text', 'Smaller, and still 365,596 of them.'], ['Half of them, and mirror the rest', 'Half a flood is still a flood.'], ['The solutions in a file instead', 'The phone lives. And writes 365,596 solutions that nobody reads.']],
            nudge: 'What is printed on the box?', aha: 'If only the number is asked for, keep only the number. The search stays the same.' },
          { kind: 'trace', from: 'Wanjiru, review', goal: 'Tap what carries the old 2 along.', say: 'solve(4) says 2. Right. Then solve(5) says 12, and it should be 10.', pic: { type: 'tokens', lines: ['⟦set:let count = 0⟧', 'function solve(n) {', '  ⟦go:place(0, n)⟧', '  return ⟦ret:count⟧', '}', 'function place(r, n) {', '  if (r === n) ⟦inc:count += 1⟧', '  // else try each tile of row r', '}'] }, path: ['set'], tempting: 'inc', miss: { go: 'It begins in row 0. Right.', ret: 'It returns the count. But what was in there before it began?', inc: 'One solution, one more. Right.' }, nudge: 'When is the count set to zero, and how often?', aha: 'It was set to zero once, when the file was loaded. Set it inside solve, for every call.' },
        ],
      },
      {
        term: 'Word Break II', idea: 'Find every way to read a row of letters as known words. Take each word that fits at the front and put it before every reading of the rest. Many beginnings end at the same place, so the readings from there can be used again.',
        formula: 'one list of readings for each place', use: 'Hashtags, languages written without spaces, product codes that run together.',
        breaks: 'It lists everything although only a number or a yes was wanted. The list can have millions of lines. The number needs one entry for each place.',
        steps: [
          { kind: 'mark', from: 'Sign painter', goal: 'How can NOWHERE be read?', say: 'I forgot the spaces. The words on the order were among these: NO, NOW, HERE, WHERE.', pic: { type: 'grid', cells: [['NO WHERE', 'NOW HERE'], ['NOW WHERE', 'NO HERE']], wide: 150, max: 62 }, want: [0, 1], fills: ['sage'], miss: { 0: 'Every letter finds its place.', 1: 'Every letter finds its place.', 2: 'That takes two Ws. The sign has one.', 3: 'Then the W belongs to nobody.' }, nudge: 'Every letter on the sign has to belong to one word.', aha: 'One row of letters, two opposite signs. It depends on where the first word ends.' },
          (r) => {
            const [s, pool] = r.pick([['NOTABLE', ['NO', 'NOT', 'TABLE', 'ABLE', 'NOTABLE']], ['THEREIN', ['THE', 'THERE', 'REIN', 'IN', 'THEREIN']], ['CARPETS', ['CAR', 'PET', 'PETS', 'CARPETS']], ['WEEKEND', ['WEE', 'WEEK', 'END', 'WEEKEND']], ['ISLAND', ['IS', 'LAND', 'AND', 'ISLAND']], ['FORGETS', ['FOR', 'GET', 'GETS', 'FORGETS']]]), words = r.sample(pool, 4).sort((x, y) => x.length - y.length), n = s.length, ways = Array(n + 1).fill(0), fits = []; ways[n] = 1;
            for (let i = n - 1; i >= 0; i--) { fits[i] = words.filter((w) => s.startsWith(w, i)); ways[i] = fits[i].reduce((x, w) => x + ways[i + w.length], 0); }
            if (ways[0] < 2) return null; const off = n + 1;
            return { kind: 'fill', goal: 'Under each letter: how many ways to read from there to the end?', say: `Words: ${words.join(', ')}. Go from right to left. Behind the last letter stands a 1: done.`, pic: { type: 'grid', cells: [[...[...s].map((t) => ({ t, fill: 'sky' })), 'end'], [...[...s].map(() => ''), { t: '1', fill: 'sage' }]], max: 42 }, slots: seq(n).reverse().map((i) => off + i), want: Object.fromEntries(seq(n).map((i) => [off + i, ways[i]])), tray: [0, 1, 2, 3], reuse: true, no: 'Add up what stands right behind each word that begins here.',
              miss: Object.fromEntries(seq(n).map((i) => [off + i, fits[i].length === 0 ? 'None of the words begins at this letter, so 0.' : fits[i].length === 1 ? `${fits[i][0]} fits here. Take the number that stands right behind it.` : `${list(fits[i])} fit here. Add up the numbers right behind them.`])), nudge: 'Which words begin here? What is written right behind each?', aha: `${ways[0]} ways to read ${s}. Each place was worked out once, and no reading was written down.` };
          },
          { kind: 'choose', from: 'Salma, trip planner', goal: 'What helps?', say: 'There are passes for 1, 3 or 7 days. In how many orders can they cover 60 days? My program has been counting one by one since lunch.', right: 'Note the answer for each number of days left', wrong: [['Count backwards, from the last day to the first', 'The same tries, in the other direction.'], ['Leave out the pass for 1 day', 'Quicker, and the number is wrong.'], ['Rent a faster machine', 'Done by dinner, perhaps. Then somebody asks for 90 days.']],
            nudge: 'How often does it work out "20 days left"?', aha: '60 small answers instead of billions of tries. Each one is worked out once.' },
          { kind: 'choose', from: 'Tomasz, review', goal: 'What should it find out first?', say: 'The text is 30 times A, then one B. The words are A and AA. It builds 1.3 million beginnings, then returns nothing.', right: 'Which places can reach the end at all', wrong: [['Which words are the longest', 'The same beginnings, built in another order.'], ['Which beginnings it has built twice', 'None. All of them are different.'], ['Whether it has 1,000 beginnings, and then stop', 'Right by luck here. In another text number 1,001 is the good one.']],
            nudge: 'Which letter will never belong to a word?', aha: 'No word takes the B, so no beginning is worth building. Ask "can it end?" before "how?".' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Matchsticks: five hard problems with one habit: try, notice early that it cannot work, take it back.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const once = (traps, answer) => traps.filter(([n], i) => n !== answer && n > 0 && traps.findIndex((t) => t[0] === n) === i);
  ODD.set({
    id: 'matchsticks',
    ideas: [
      {
        term: 'Matchsticks to Square', idea: 'Can a heap of sticks become a square, all used, none broken? Each side must be a quarter of the total. Place the longest sticks first, each on a side with room. When one fits nowhere, take the last one back and try its next place.',
        formula: 'side = total ÷ 4', use: 'Rare as a ticket, common as a shape: every item needs a place, and all the places must come out exact. Floor plans, packing plans, shelves.',
        breaks: 'It runs for minutes on 15 sticks. Check that it sorts from long to short, and that it gives up at once when a stick is longer than a side.',
        steps: [
          { kind: 'mark', from: 'Timo, garden', goal: 'Which of these piles can never become the square?', say: 'I want a square border for a flower bed. All the planks of a pile are used, and none is cut.', pic: { type: 'grid', cells: [['4 4 3 3 1 1', '5 5 3 3 2'], ['8 4 2 2', '6 6 5 5 1 1'], ['3 3 2 2 2 1 1', '4 4 2 2 2 2']], wide: 150, max: 62 }, want: [1, 2, 4], fills: ['rose'],
            miss: { 0: 'Four sides of 4: 4, 4, 3 + 1 and 3 + 1.', 3: 'Four sides of 6: 6, 6, 5 + 1 and 5 + 1.', 5: 'Four sides of 4: 4, 4, 2 + 2 and 2 + 2.', 1: 'Add up 5 5 3 3 2. Can four equal sides share that?', 2: 'Look at the 8. How long is a side here?', 4: 'Add up 3 3 2 2 2 1 1. Can four equal sides share that?' },
            nudge: 'How long must each side be?', aha: 'The side is a quarter of the total. No whole number, or a plank longer than that: no square.' },
          (r) => {
            const S = r.int(11, 16), p = r.sample(seq(Math.floor(S / 2) - 1).map((i) => i + 2), 4).sort((a, b) => b - a), at = r.shuffle([0, 1, 2, 3]), cell = (k) => at.indexOf(k) * 2 + 1;
            return { kind: 'trace', goal: 'Longest plank first. Tap the side where the next one fits.', say: `Each side must be ${S}. The next plank is ${p[0]}.`, asks: p.map((x) => `Each side must be ${S}. The next plank is ${x}.`), pic: { type: 'grid', cells: at.map((k) => [{ t: String(S - p[k]), fill: 'sky' }, '?']), side: ['1', '2', '3', '4'], head: ['laid', 'next'], wide: 90, max: 52 }, touch: [1, 3, 5, 7], path: p.map((_, k) => cell(k)), tempting: cell(1),
              looks: seq(5).map((q) => ({ labels: Object.fromEntries(p.slice(0, q).map((x, k) => [cell(k), String(x)])) })), no: 'That side has no room for it. Measure what is missing.', nudge: `What is missing on each side to reach ${S}?`, aha: `No choice, four times. Had the ${p[3]} gone first, it would have fitted on all four sides.` };
          },
          { kind: 'choose', from: 'Fatima, conference', goal: 'Which way in would you take?', say: 'Fifteen talks of fixed length, four rooms. All four must finish at the same minute, with no breaks in between.', right: 'Share the total by four, place long talks first', wrong: [['Fill room one with short talks until it is full', 'Short talks are your small change. You need them at the end, for the gaps.'], ['Try every talk in every room', 'Four rooms, fifteen talks: over a billion plans.'], ['Deal the talks out in turn, like a pack of cards', 'Nearly equal, perhaps. To the minute, hardly ever.']], nudge: 'Which talks have the fewest places to go?', aha: 'Planks again, with a microphone. An exact total, the big ones first, the small ones for the gaps.' },
          { kind: 'trace', from: 'Kwame, review', goal: 'It misses squares that do exist. Tap the guilty part.', say: 'place(i) lays plank i on some side and goes on with the next. s.n is the length laid on side s.', pic: { type: 'tokens', lines: ['if (i === n) return ⟦done:true⟧', 'for (const s of sides) {', '  if (⟦fit:s.n + p[i] > max⟧) continue', '  s.n ⟦add:+=⟧ p[i]', '  if (⟦deep:place(i + 1)⟧) return true', '  s.n ⟦undo:+=⟧ p[i]', '}', 'return ⟦end:false⟧'] }, path: ['undo'], tempting: 'add',
            miss: { done: 'All planks are laid. That is a yes.', fit: 'Too long for this side, so on to the next one. Fine.', add: 'The plank is laid, so its length is added. Right.', deep: 'On to the next plank. Right.', end: 'No side worked for this plank. Saying no is honest.' }, nudge: 'What should a side look like after a failed try?', aha: 'Take the plank off again before the next side: −=. Otherwise every failed try stays in the sum.' },
        ],
      },
      {
        term: 'Partition to K Equal Sum Subsets', idea: 'Split things into k groups of equal weight. Each group must weigh the total divided by k. Fill one group at a time: when it is full to the gram, the rest is the same puzzle with one group fewer. At a dead end, undo the last choice.',
        formula: 'about n × 2ⁿ steps, if used-up sets are remembered', use: 'Crates of equal weight, teams of equal strength, shares of an inheritance: whenever whole things must come out even to the last bit.',
        breaks: 'It goes through the same leftovers again and again. Remember which sets of things already led nowhere, and ask before you try.',
        steps: [
          { kind: 'choose', from: 'Gustav, removals', goal: 'Is it worth trying the piano in van 2?', say: 'Three empty vans, all alike, must carry the same weight. With the piano in van 1, I tried every way to load the rest. None works.', right: 'No, an empty van is an empty van', wrong: [['Yes, start again with the piano in van 2', 'Van 2 is the same empty van with another number. You would repeat the whole day.'], ['Yes, but load the piano last this time', 'First or last, it ends up in one of three equal vans. Those loads were all tried.'], ['No, the piano is the problem, leave it here', 'Everything has to come along. And it may well be the chairs that do not come out even.']], nudge: 'What is different about van 2?', aha: 'Three equal choices are one choice. Skip the copies, and two thirds of the work is gone.' },
          (r) => {
            const v = seq(7).map(() => r.int(2, 9)), total = v.reduce((a, b) => a + b, 0), S = total / 3; if (total % 3 || Math.max(...v) >= S) return null;
            const good = seq(128).filter((m) => v.reduce((t, x, i) => t + (m >> i & 1 ? x : 0), 0) === S); if (good.length < 3 || good.length > 8 || good.some((m) => !good.some((q) => !(m & q)))) return null;
            return { kind: 'mark', goal: 'Three vans, equal loads. Tap boxes that fill one van.', say: `All the boxes together weigh ${total} kilos. Load one van. The rest goes into the other two.`, pic: { type: 'row', items: v.map((x) => ({ art: 'box', t: String(x) })), max: 60 }, rule: { name: 'sum', values: v, want: S }, unit: 'kilos', nudge: 'How much does one van carry?', aha: `${S} kilos, and one van is done. What is left is the same puzzle with one van fewer.` };
          },
          { kind: 'order', from: 'Ama, radio', goal: 'How do you fill the three breaks to the second?', say: 'Sixteen adverts of fixed length, three breaks that must all be equally long. Each advert runs once.', steps: [{ t: 'Add up all adverts and divide by three', after: [], why: '' }, { t: 'Give up if one advert is longer than a break', after: [0], why: 'You do not know yet how long a break is.' }, { t: 'Put the longest advert into a break', after: [1], why: 'First make sure that it can work at all.' }, { t: 'Put the next advert where there is room', after: [2], why: 'Start with the longest. It has the fewest places to go.' }, { t: 'Take an advert out again when you are stuck', after: [3], why: 'Nobody is stuck yet.' }, { t: 'Speed up the last advert to make it fit', after: [], never: true, why: 'The sponsor paid for a human voice, not for a hamster.' }], obvious: [2, 3, 0, 1, 4], nudge: 'What can you know before you place anything?', aha: 'Know the share, rule out the hopeless, then place, go on, and take back when stuck.' },
          { kind: 'choose', from: 'Ling, build team', goal: 'Would you search here as you did for the vans?', say: '200 test files, four machines. They should finish at about the same time. A few seconds more or less do not matter.', right: 'No: longest first, each to the next free machine', wrong: [['Yes: search until all four are equal to the second', 'Nobody asked for that. The search could take longer than the tests.'], ['Yes, but begin with the shortest files', 'Then a long one comes last, and three machines sit and watch it.'], ['No: 50 files for each machine', 'Fifty short ones here, fifty long ones there. Equal in number, not in time.']], nudge: 'How exact does it have to be?', aha: 'Equal to the second needs a search. Roughly equal needs one sorted list.' },
        ],
      },
      {
        term: 'Sudoku Solver', idea: 'Fill the empty cells so that each row, column and box holds every number once. Go to the cell with the fewest numbers left. Put one in and go on. When some cell has none left, take the last one back and try another.',
        formula: 'free = not in the row, the column or the box', use: 'Rotas, seating with rules, map colouring: everything where each choice takes options away from its neighbours.',
        breaks: 'The answer is right but takes for ever. Count the tries: it probably fills cells from left to right instead of looking for the tightest one.',
        steps: [
          (r) => {
            const rs = r.shuffle(seq(4)), cs = r.shuffle(seq(4)), art = r.sample(['cup', 'key', 'bell', 'star', 'flower', 'drop'], 4), full = seq(16).map((i) => (rs[Math.floor(i / 4)] + cs[i % 4]) % 4), gaps = r.sample(seq(16), 8);
            const left = (i) => 4 - new Set(seq(16).filter((j) => !gaps.includes(j) && (Math.floor(j / 4) === Math.floor(i / 4) || j % 4 === i % 4)).map((j) => full[j])).size, one = gaps.filter((i) => left(i) === 1); if (one.length !== 1) return null;
            // No other gap may be the only place left for some picture in its row or column: that one could be filled without guessing as well.
            const lines = [(i) => Math.floor(i / 4), (i) => i % 4], fits = (i, v) => !seq(16).some((j) => !gaps.includes(j) && full[j] === v && lines.some((at) => at(i) === at(j))); if (gaps.some((i) => i !== one[0] && lines.some((at) => seq(4).some((v) => fits(i, v) && !gaps.some((j) => j !== i && at(j) === at(i) && fits(j, v)))))) return null;
            return { kind: 'trace', goal: 'Tap the gap that you can fill without guessing.', say: 'Each row and each column shows each of the four pictures once.', pic: { type: 'grid', cells: seq(4).map((y) => seq(4).map((x) => (gaps.includes(y * 4 + x) ? '' : { art: art[full[y * 4 + x]], fill: 'sky' }))), max: 62 }, touch: gaps, path: one, tempting: gaps.find((i) => i !== one[0]), no: 'More than one picture would still fit there.', nudge: 'Look for a gap whose row and column show the most.', aha: 'Three pictures were ruled out, so it had to be the fourth. Start where the least is open.' };
          },
          (r) => {
            const base = [[0, 1, 2, 3], [2, 3, 0, 1], [1, 0, 3, 2], [3, 2, 1, 0]], d = r.shuffle([1, 2, 3, 4]), bands = r.shuffle([[0, 1], [2, 3]]).flatMap((b) => r.shuffle(b)), full = bands.flatMap((y) => base[y].map((x) => d[x])), box = (i) => Math.floor(i / 8) * 2 + Math.floor((i % 4) / 2);
            const gaps = r.sample(seq(16), 7), left = (i, open) => 4 - new Set(seq(16).filter((j) => !open.includes(j) && (Math.floor(j / 4) === Math.floor(i / 4) || j % 4 === i % 4 || box(i) === box(j))).map((j) => full[j])).size;
            const slots = []; let open = [...gaps]; while (open.length) { const next = open.find((i) => left(i, open) === 1); if (next === undefined) return null; slots.push(next); open = open.filter((i) => i !== next); } if (left(slots[6], gaps) < 2) return null;
            return { kind: 'fill', goal: 'Fill the gaps, the tightest one first.', say: 'Each row, each column and each coloured block of four holds 1, 2, 3 and 4 once.', pic: { type: 'grid', cells: seq(4).map((y) => seq(4).map((x) => (gaps.includes(y * 4 + x) ? '' : { t: String(full[y * 4 + x]), fill: ['sky', 'peach', 'sage', 'lilac'][box(y * 4 + x)] }))), max: 60 }, slots, want: Object.fromEntries(slots.map((i) => [i, String(full[i])])), tray: ['1', '2', '3', '4'], reuse: true, no: 'Look along the row, the column and the block again.', nudge: 'Which numbers does this gap already meet?', aha: 'Seven gaps, no guess: each one settled another. From the wrong end, you would guess.' };
          },
          { kind: 'trace', from: 'Sanne, front desk', goal: 'Give out the rooms without guessing. Whom do you settle first?', say: 'Same hour, one room each. The table shows which free rooms would do. Tap the groups in order.', pic: { type: 'table', cols: ['Group', 'Rooms'], rows: [['Board', 'Red, Green, Attic'], ['Choir', 'Blue'], ['Interview', 'Red, Blue'], ['Yoga', 'Red, Green']], wide: [0.4, 0.6] }, touch: [0, 2, 4, 6], path: [2, 4, 6, 0], count: true, tempting: 0, whys: ['That group has a choice. Who has none?', 'Blue is gone now. Who has one room left?', 'Red is gone too. Who has one room left?'], no: 'That group still has a choice.', nudge: 'Who has only one room to choose from?', aha: 'Each choice takes a room from the others. Follow the one with the least left, and nobody has to move.' },
          { kind: 'choose', from: 'Rafael, review', goal: 'Which line gives the number of the box?', say: 'Nine by nine. Rows r, columns c and boxes count from 0. Box 1 is top middle, box 3 is middle left. f rounds down.', mono: true, right: 'f(r / 3) * 3 + f(c / 3)', wrong: [['f(r / 3) + f(c / 3)', 'Then top middle and middle left are both box 1.'], ['(r % 3) * 3 + c % 3', 'That is the place inside a box, not the box.'], ['f(r * c / 9)', 'Then the whole top row would be in box 0.']], nudge: 'Try row 3, column 0. That is in box 3.', aha: 'Three boxes side by side, so each row of boxes counts three. The same trick cuts any picture into tiles.' },
        ],
      },
      {
        term: 'Expression Add Operators', idea: 'Put +, − or × between digits to reach a target. Going from left to right, × is the trouble: it belongs to the last number only. So carry two things along: the total so far, and the last piece that went into it.',
        formula: 'after × d: total − last + last × d', use: 'Pocket calculators, formula fields, everything that works out a line while it is still being typed.',
        breaks: '2 + 3 × 4 gives 20. The whole total was multiplied instead of the last piece. Take that piece out first, then put the product in.',
        steps: [
          (r) => {
            const ops = ['+', '−', '×'], a = r.int(2, 9), b = r.int(2, 6), c = r.int(2, 6), two = (x, o, y) => (o === '+' ? x + y : o === '−' ? x - y : x * y), val = (p, q) => (q === '×' && p !== '×' ? two(a, p, b * c) : two(two(a, p, b), q, c)), all = ops.flatMap((p) => ops.map((q) => [p, q]));
            const [p, q] = r.pick(all.filter(([x, y]) => (x === '×') !== (y === '×'))), T = val(p, q); if (T < 1 || all.filter(([x, y]) => val(x, y) === T).length !== 1) return null;
            return { kind: 'fill', goal: 'Put the signs back so that the total is right.', say: 'The receipt got wet and two signs are gone. Times goes before plus and minus.', pic: { type: 'row', items: [String(a), '', String(b), '', String(c), '=', String(T)], max: 52 }, slots: [1, 3], want: { 1: p, 3: q }, tray: ops, reuse: true, no: 'With that sign the total cannot come out right.', nudge: `Which signs bring you anywhere near ${T}?`, aha: `${a} ${p} ${b} ${q} ${c} = ${T}. Nine ways to set two signs, and only this one works.` };
          },
          (r) => {
            const a = r.int(3, 9), b = r.int(2, 5), c = r.int(2, 5), T = a + b * c, wide = [(a + b) * c, T, b * c, c, a + b]; if (new Set(wide).size < 5) return null;
            return { kind: 'fill', goal: 'Fill in the last line without starting again.', say: `The line reads ${a} + ${b} × ${c}. A × belongs to the number right before it.`, pic: { type: 'grid', head: ['read', 'total', 'last piece'], cells: [[{ t: String(a), fill: 'sky' }, String(a), String(a)], [{ t: `+ ${b}`, fill: 'sky' }, String(a + b), String(b)], [{ t: `× ${c}`, fill: 'sky' }, '', '']], wide: 96, max: 54 }, slots: [8, 7], want: { 7: String(T), 8: String(b * c) }, tray: wide.sort((x, y) => x - y).map(String), miss: { 7: 'Only the last piece grows. Take it out of the total, then put the new one in.', 8: `The last piece was ${b}. What does it turn into?` }, no: 'Only the last piece changes.', nudge: 'Which part of the total does the × touch?', aha: `${a + b} − ${b} + ${b * c} = ${T}. Keep the last piece aside, and a × is no trouble.` };
          },
          { kind: 'choose', from: 'Amir, market till', goal: 'What must the till remember besides the total?', say: 'It adds each thing at once. Then somebody scans a loaf and types "times 3". Only the loaf may change.', right: 'The price of the last thing', wrong: [['Nothing, it multiplies the total', 'Then the whole basket is bought three times.'], ['Everything scanned since the basket began', 'Enough, and far more than it needs. What can "times 3" touch?'], ['How many things there are', 'A count does not tell you what the loaf cost.']], nudge: 'What has to leave the total before the new amount goes in?', aha: 'Out goes one loaf, in go three. One more number to keep, and nothing is added up again.' },
          { kind: 'mark', from: 'Ilse, tester', goal: 'Digits 1, 0, 5 in this order, target 5. Which answers must go?', say: 'My solver puts +, − or × between digits, or leaves them together. It hands in six answers.', pic: { type: 'grid', cells: [['1 × 0 + 5', '10 − 5'], ['1 × 05', '5 + 1 × 0'], ['1 + 0 × 5', '1 − 0 + 5']], wide: 150, max: 62 }, want: [2, 3, 4, 5], fills: ['rose'], tempting: [4],
            miss: { 0: '1 × 0 is 0, plus 5 is 5. It stays.', 1: 'Neighbours may stay together, and 10 − 5 is 5. It stays.', 2: 'Would you write a number like that?', 3: 'The total is right. Look at the order of the digits.', 4: 'Times goes first here. What comes out?', 5: 'Work it out once more, from the left.' }, nudge: 'Check the total, the order, and how the numbers are written.', aha: 'One had the wrong order, two the wrong total. And no number of several digits begins with 0.' },
        ],
      },
      {
        term: 'Remove Invalid Parentheses', idea: 'Take out as few brackets as possible so that each has its partner. Read once and count: a closing one with nothing open is too many, and so is each one still open at the end. Then try only removals of that many.',
        formula: 'to remove = stray ) + unclosed (', use: 'Code editors, query boxes, imports cut off in the middle: say how much is wrong first, then offer repairs.',
        breaks: 'A line passes although it cannot be read. Go from left to right and never let the number of open ones drop below zero.',
        steps: [
          (r) => {
            const start = r.pick([['in', 'in', 'out', 'out'], ['in', 'out', 'in', 'out'], ['in', 'in', 'out', 'in', 'out', 'out'], ['in', 'out', 'in', 'in', 'out', 'out'], ['in', 'in', 'out', 'out', 'in', 'out']]), k = start.length, row = [...start, 'out', ...seq(7 - k).map(() => r.pick(['in', 'out']))];
            return { kind: 'trace', goal: 'Tap the first entry that cannot be true.', say: 'The museum was empty at six. The guard wrote down everybody who came in or went out.', pic: { type: 'row', items: row.map((t) => ({ t, fill: t === 'in' ? 'sage' : 'peach' })), max: 46 }, path: [k], tempting: row.indexOf('out'), miss: Object.fromEntries(row.map((t, i) => [i, i > k ? 'There is an impossible one further left.' : t === 'in' ? 'Anybody may come in.' : 'Somebody was inside at that moment.']).filter(([i]) => i !== k)), no: 'That one can be true.', nudge: 'Count the people inside, entry by entry.', aha: 'Somebody left an empty museum. You found it by keeping one number in your head.' };
          },
          (r) => {
            const row = seq(8).map(() => r.pick(['in', 'out'])); let open = 0, lone = 0; for (const t of row) { if (t === 'in') open++; else if (open) open--; else lone++; } if (!open || !lone || open + lone > 5) return null;
            const diff = Math.abs(open - lone), answer = open + lone;
            return { kind: 'pad', goal: 'How many entries must be struck out, at least?', say: 'Empty at six, empty again at midnight. The rest are slips of the pen.', pic: { type: 'row', items: row.map((t) => ({ t, fill: t === 'in' ? 'sage' : 'peach' })), max: 46 }, answer, traps: once([[diff, 'That only compares the numbers. An "in" does not repair an earlier lone "out".'], [lone, 'And those who came in and never went out?'], [open, 'And those who went out without being there?']], answer), nudge: 'Who left without being there? Who never left?', aha: `Lone "out": ${lone}. Still inside at the end: ${open}. Together ${answer}, after a single reading.` };
          },
          { kind: 'choose', from: 'Kofi, spreadsheet', goal: 'What do you work out first?', say: 'Somebody types a long formula with some brackets too many. I want to offer all the shortest repairs, before they lose patience.', right: 'How many of each bracket are too many', wrong: [['Whether there are as many ( as )', 'As many does not mean that they fit: )( has one of each.'], ['What is left after every possible removal', 'With thirty brackets, that is over a billion ways to leave some out.'], ['Which bracket was typed last', 'The stray one may sit in the middle, typed an hour ago.']], nudge: 'What tells you when to stop removing?', aha: 'Count the strays first. Then you only try removals of that size, and skip all the others.' },
          { kind: 'mark', from: 'Dana, editor team', goal: 'One bracket is too many. Which ones could go?', say: 'Taking out any one of them, alone, should leave a line where each bracket has its partner.', pic: { type: 'row', items: ['(', ')', '(', ')', ')', '(', ')'], under: ['1', '2', '3', '4', '5', '6', '7'], max: 50 }, want: [1, 3, 4], fills: ['butter'], tempting: [4],
            miss: { 0: 'Then the line would begin with a closing one.', 2: 'Then even more closing ones would be without a partner.', 5: 'Then even more closing ones would be without a partner.', 6: 'Too late. Number 5 is still a stray.', 1: 'Read the line without number 2.', 3: 'Read the line without number 4.', 4: 'Read the line without number 5.' }, nudge: 'Where does it break? What could have gone before that?', aha: 'Any ) up to the break will do. Numbers 4 and 5 give the same line, so try only one.' },
        ],
      },
    ],
  });
})();
})();
