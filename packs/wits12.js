// Venn Green
(() => {
// Venn Green, Overlaps: who is counted twice, who is outside, three circles, "at least", and how large an overlap must be.
(() => {
  const seq = (n) => [...Array(n).keys()], sorted = (a) => [...new Set(a)].sort((x, y) => x - y), R3 = ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC'];
  const PAIRS = [['tea', 'coffee'], ['cats', 'dogs'], ['jazz', 'opera'], ['chess', 'cards'], ['salt', 'sugar']], TRIPLES = [['tea', 'cake', 'jam'], ['jazz', 'opera', 'rock'], ['cats', 'dogs', 'fish'], ['chess', 'cards', 'darts']];
  // Seven fields of three circles, drawn: { A, B, C, AB, AC, BC, ABC }, and what the lists would say.
  const fields = (r, one, two, three) => { const f = {}; for (const k of R3) f[k] = k.length === 1 ? r.int(...one) : k.length === 2 ? r.int(...two) : r.int(...three); const sum = (test) => R3.filter(test).reduce((t, k) => t + f[k], 0), has = (s) => sum((k) => [...s].every((c) => k.includes(c))); return { f, has, all: sum(() => true), exact: (n) => sum((k) => k.length === n) }; };
  ODD.set({
    id: 'overlaps',
    ideas: [
      {
        term: 'Union of two sets', idea: 'Add the two circles and the middle is counted twice, so take it off once. Or fill the picture from the middle outwards: first those in both, then what is left of each circle.',
        formula: 'A or B = A + B − both', use: 'Mailing lists, users of two features, the rows that an OR returns.', breaks: 'There are more people in the result than exist. Somebody was counted in both groups.',
        steps: [
          (r) => { const [a, b] = r.pick(PAIRS), [p, want] = r.pick([[`like ${a}`, ['A', 'AB']], [`like ${b}`, ['B', 'AB']], [`like ${a} but not ${b}`, ['A']], [`like ${a} or ${b} or both`, ['A', 'AB', 'B']], ['like only one of the two', ['A', 'B']]]); return { kind: 'mark', goal: `Mark all who ${p}.`, say: 'Each number is a group of people. The big frame is everybody.', pic: { type: 'venn', sets: [a, b], labels: { A: r.int(5, 12), AB: r.int(2, 6), B: r.int(5, 12), out: r.int(2, 8) } }, want, miss: { A: `These like ${a} and not ${b}. Does the sentence want them?`, B: `These like ${b} and not ${a}. Does the sentence want them?`, AB: `These like ${a}, and they like ${b}. Does the sentence want them?`, out: 'These like neither of the two.' }, nudge: 'What about the people in the middle?', aha: 'The middle belongs to both circles. To like one thing does not mean to like only that.' }; },
          (r) => { const [a, b] = r.pick(PAIRS), c = r.int(3, 8), x = r.int(5, 14), y = r.int(5, 14), A = x + c, B = y + c; if (new Set([c, x, y, A, B]).size < 5) return null; return { kind: 'fill', goal: 'Put the people into the picture.', say: `${A} people like ${a}, ${B} like ${b}. ${c} of them like both.`, pic: { type: 'venn', sets: [a, b], labels: { A: '', AB: '', B: '' } }, slots: ['A', 'AB', 'B'], want: { A: x, AB: c, B: y }, tray: sorted([c, x, y, A, B]), no: `The ${c} in the middle are part of the ${A}, and part of the ${B} as well.`, nudge: 'Which field can you fill without any sum?', aha: `Begin in the middle. ${A} − ${c} and ${B} − ${c} are what is left outside of it.` }; },
          (r) => { const a = r.pick([300, 400, 500]), b = r.pick([200, 250, 350]), c = r.pick([50, 80, 120]), v = a + b - c; return { kind: 'pad', from: 'Anouk, newsletter', goal: 'How many mails go out?', say: `${a} people use the website and ${b} use the app. ${c} of them use both. Everybody gets one mail.`, answer: v, unit: 'mails', traps: [[a + b, `The ${c} who use both would get two.`], [a + b - 2 * c, `Now the ${c} who use both get none.`], [a + b + c, 'That counts them three times.']], nudge: 'Who is on both lists?', aha: `${a} + ${b} − ${c}. The middle came in twice, so it goes out once.` }; },
          (r) => { const n = r.pick([40, 50, 60, 80]), a = r.int(n / 2 + 1, n - 6), b = r.int(n / 2 - 4, n - 5), v = a + b - n, wrong = [[Math.abs(a - b), 'That is how many more had the one than the other.'], [n - a, 'Those had salad and no soup.'], [n - b, 'Those had soup and no salad.']]; if (v < 4 || new Set([v, ...wrong.map((x) => x[0]), 0]).size < 5) return null; return { kind: 'choose', from: 'Kitchen window', goal: 'How many had soup and salad?', say: `${n} guests, and each of them ate something. ${a} had soup, ${b} had salad.`, right: v, wrong, nudge: `${a} and ${b} make more than ${n}. Where do the extra ones come from?`, aha: `${a} + ${b} is ${a + b}, and there are only ${n} guests. The surplus was counted twice.` }; },
        ],
      },
      {
        term: 'Neither: the complement', idea: 'Count everybody inside at least one circle, each person once. What is missing to the whole is outside. The field outside is part of the picture, and it is the one that people forget to draw.',
        formula: 'neither = all − (A + B − both)', use: 'Users who have done nothing yet, rows that no filter matches, the default case.', breaks: 'Your groups do not add up to the total. Look for the ones who are in no group.',
        steps: [
          (r) => { const T = { A: ['Ivo had soup and skipped the salad.', 'Mei wanted nothing but the soup.', 'Teo had soup. The salad was gone.'], B: ['Otto came for the salad only.', 'Lupe had salad and no soup.', 'Runa left the soup and took salad.'], AB: ['Rosa had one of each.', 'Sunil had soup first, then salad.', 'Vito took everything there was.'], out: ['Hal only drank a glass of water.', 'Nina had neither of the two.', 'Wanda was not hungry at all.'] }, at = r.shuffle(['A', 'B', 'AB', 'out']), why = { A: 'Soup yes, salad no: inside one circle, outside the other.', B: 'Salad yes, soup no: inside one circle, outside the other.', AB: 'Both of them: that field is inside both circles.', out: 'No soup and no salad: outside both circles, and still in the room.' }, asks = at.map((k) => r.pick(T[k])); return { kind: 'trace', goal: 'Where does each guest belong? Tap the field.', say: asks[0], asks: [...asks, 'Everybody has a place.'], pic: { type: 'venn', sets: ['soup', 'salad'], labels: {} }, path: at, whys: at.map((k) => why[k]), no: 'Inside or outside the soup? And the salad?', nudge: 'Two questions for each guest: soup or not? Salad or not?', aha: 'The field outside belongs to the picture as well. Those people are guests, too.' }; },
          (r) => { const n = r.pick([40, 50, 60]), c = r.int(4, 9), x = r.int(8, 18), y = r.int(8, 18), a = x + c, b = y + c, v = n - x - y - c; if (v < 3 || v === c) return null; return { kind: 'pad', goal: 'How many speak neither of the two?', say: `${n} people are in the room. ${a} speak French, ${b} speak Hindi, and ${c} of those speak both.`, pic: { type: 'venn', sets: ['French', 'Hindi'], labels: { AB: c, out: '?' } }, answer: v, traps: [...(n - a - b > 0 ? [[n - a - b, `The ${c} who speak both were taken off twice.`]] : []), [x + y + c, 'Those speak at least one. Who is left?'], [v + c, `That still has the ${c} in it who speak both.`], [n - a, 'Some of those speak Hindi.']].filter(([q]) => q !== v), nudge: 'Count everybody who is inside a circle, each of them once.', aha: `${a} + ${b} − ${c} = ${x + y + c} are inside. The other ${v} of ${n} are outside.` }; },
          (r) => { const [p, q, who] = r.pick([['paid', 'tried', 'who have neither paid nor tried it'], ['admin', 'owner', 'who are neither admin nor owner'], ['muted', 'blocked', 'who are neither muted nor blocked'], ['read', 'saved', 'who have neither read nor saved it']]), flip = r.chance(0.5); return { kind: 'choose', from: 'Thandi, front end', goal: 'Which condition does what Thandi wants?', say: `Show the hint to users ${who}.`, mono: true, right: flip ? `!${p} && !${q}` : `!(${p} || ${q})`, wrong: [[flip ? `!${p} || !${q}` : `!(${p} && ${q})`, 'That lets in somebody who is only one of the two.'], [`!${p} && ${q}`, `That asks for "${q}" to be true.`], [`${p} || ${q}`, 'That is everybody inside the circles. Thandi wants the ones outside.']], nudge: 'Test it with somebody who is only one of the two.', aha: 'Neither means: not the first and not the second. That is outside both circles at once.' }; },
          (r) => { const a = r.pick([50, 55, 60, 65]), b = r.pick([30, 35, 40, 45]), x = r.pick([5, 10, 15, 20, 25]), c = a + b - (100 - x), n = r.pick([200, 300, 400, 600]), k = n * x / 100; if (c < 5 || c > b - 5) return null; const mid = k * 100 / c; return { kind: 'pad', from: 'Test, question 8', goal: 'How many people were asked?', say: `${a}% use the app by day, ${b}% at night, and ${c}% do both. ${k} people use it at neither time.`, answer: n, unit: 'people', traps: [...(Number.isInteger(mid) && mid !== n ? [[mid, `${c}% is the middle, not the field outside.`]] : []), [n - k, 'Those are the ones who do use it.'], [k + 100 - x, 'That adds people and per cent.']], nudge: 'First: how many per cent use it at neither time?', aha: `${100 - x}% are inside, so ${x}% are outside. ${k} people are ${x}%, and ${n} are all of them.` }; },
        ],
      },
      {
        term: 'Three sets', idea: 'Start in the very middle and work outwards, because every pair contains the middle. "Both A and B" says nothing about C, so it covers two fields, not one. Write a number into each field, then add what you need.',
        formula: '7 fields inside, 1 outside', use: 'Audiences, permissions and test plans with three conditions.', breaks: 'A field comes out below zero. A pair was read as "only these two" when it included all three.',
        steps: [
          (r) => { const s = r.pick(TRIPLES), [a, b, c] = s, [p, want] = r.pick([[`like both ${a} and ${b}`, ['AB', 'ABC']], [`like both ${b} and ${c}`, ['BC', 'ABC']], [`like ${a} and ${b}, but not ${c}`, ['AB']], ['like exactly two of the three', ['AB', 'AC', 'BC']], [`like ${c} and nothing else`, ['C']], [`like ${a}`, ['A', 'AB', 'AC', 'ABC']]]), names = (k) => [...k].map((x) => s['ABC'.indexOf(x)]).join(' and '); return { kind: 'mark', goal: `Which fields hold the people who ${p}?`, pic: { type: 'venn', sets: s, labels: {} }, want, miss: { ...Object.fromEntries(R3.map((k) => [k, k === 'ABC' ? 'These like all three. Does the sentence shut them out?' : `These like ${names(k)}, and nothing else. Look at the sentence again.`])), out: 'These like none of the three.' }, nudge: 'What does the sentence say about the third circle? Anything?', aha: '"Both" says nothing about the third. The very middle belongs to every pair.' }; },
          (r) => { const c = r.int(2, 6), [x, y, z] = r.sample(seq(8).map((i) => i + 1), 3); if ([x, y, z].includes(c)) return null; return { kind: 'fill', goal: 'Fill the four fields where circles meet.', say: `${c} people buy all three. Bread and milk: ${x + c}, bread and eggs: ${y + c}, milk and eggs: ${z + c}. Each time the ${c} are included.`, pic: { type: 'venn', sets: ['bread', 'milk', 'eggs'], labels: { AB: '', AC: '', BC: '', ABC: '' } }, slots: ['ABC', 'AB', 'AC', 'BC'], want: { ABC: c, AB: x, AC: y, BC: z }, tray: sorted([c, x, y, z, x + c, y + c, z + c]), no: `The ${c} in the very middle are already part of each pair.`, nudge: 'Which field is certain from the start?', aha: `From the inside out: first the ${c}, then each pair without those ${c}.` }; },
          (r) => { const { f, has, all } = fields(r, [10, 30], [2, 9], [3, 6]), [A, B, C] = ['A', 'B', 'C'].map(has), [p, q, s] = ['AB', 'AC', 'BC'].map(has), t = f.ABC, sum = A + B + C, two = p + q + s; return { kind: 'pad', from: 'Wiktor, events', goal: 'How many different people are invited?', say: `Three lists: ${A}, ${B} and ${C} names. Two at a time they share ${p}, ${q} and ${s} names. ${t} names are on all three.`, answer: all, unit: 'people', traps: [[sum, 'Whoever is on two lists was counted twice.'], [sum - two, `The ${t} on all three went out completely. Bring them back.`], [sum - two - t, `The ${t} on all three have to come back in, not go out again.`]], nudge: 'How often have you counted somebody who is on all three lists?', aha: `${sum} − ${two} + ${t}. On all three: three times in, three times out, once in again.` }; },
          (r) => { const [t, want] = r.pick([['Every admin is a member.', ['A', 'AC']], ['No admin is a paying user.', ['AC', 'ABC']], ['Whoever pays is a member.', ['C', 'AC']], ['Every member is an admin or pays, or both.', ['B']], ['Every admin pays.', ['A', 'AB']], ['No member pays.', ['BC', 'ABC']]]); return { kind: 'mark', from: 'Report, page 4', goal: 'Which fields must be empty if this sentence is true?', say: `"${t}"`, pic: { type: 'venn', sets: ['admin', 'member', 'pays'], labels: {} }, want, miss: { A: 'Admins who are no members and do not pay. May there be any?', B: 'Members who are no admins and do not pay. May there be any?', C: 'People who pay and are no admins and no members. May there be any?', AB: 'Admins who are members and do not pay. May there be any?', AC: 'Admins who pay and are no members. May there be any?', BC: 'Members who pay and are no admins. May there be any?', ABC: 'Admins who are members and pay. May there be any?', out: 'They are none of the three. The sentence does not forbid that.' }, nudge: 'Who would prove the sentence wrong? Where would they stand?', aha: 'Such a sentence only empties fields. It never promises that the others are full.' }; },
        ],
      },
      {
        term: 'At least, at most, exactly', idea: 'At least two means two or more. At most two means two or fewer. Exactly two is one group alone. "At least two" and "at most one" complete each other: together they are everybody.',
        formula: 'at least 2 = all − at most 1', use: 'Alarm rules, retry limits, and any sentence with "or more" in a contract.', breaks: 'The result is off by one group. Ask whether the number itself belongs to it.',
        steps: [
          (r) => { const n = r.shuffle([0, 1, 1, 2, 2, 3]), [t, f] = r.pick([['at least two languages', (x) => x >= 2], ['exactly one language', (x) => x === 1], ['at most one language', (x) => x <= 1], ['fewer than two languages', (x) => x < 2], ['more than one language', (x) => x > 1], ['at most two languages', (x) => x <= 2]]), who = r.sample(seq(96), 6), ids = seq(6).filter((i) => f(n[i])); return { kind: 'trace', goal: `Tap everyone who speaks ${t}.`, say: 'The number says how many languages each of them speaks.', pic: { type: 'row', items: who.map((person) => ({ person })), under: n.map(String), max: 56 }, path: [ids], miss: Object.fromEntries(seq(6).filter((i) => !ids.includes(i)).map((i) => [i, `That one speaks ${n[i]}. The line says: ${t}.`])), no: `The line says: ${t}.`, nudge: 'Does the number in the sentence belong to it?', aha: '"At least" begins with the number itself, "at most" ends with it.' }; },
          (r) => { const [a, b, c, d] = r.sample(seq(8).map((i) => i + 2), 4), v = [b + c + d, c + d, a + b]; if (new Set(v).size < 3) return null; const rows = r.shuffle([['at least one pet', v[0]], ['at least two pets', v[1]], ['at most one pet', v[2]]]); return { kind: 'fill', goal: 'How many homes fit each line?', say: `We rang at every door. No pet: ${a} homes. One pet: ${b}. Two pets: ${c}. Three pets: ${d}.`, pic: { type: 'table', cols: ['Homes with', 'Number'], rows: rows.map(([t]) => [t, '']), wide: [0.6, 0.4] }, slots: [1, 3, 5], want: Object.fromEntries(rows.map((x, i) => [2 * i + 1, x[1]])), tray: sorted([...v, b, c, a + b + c]), reuse: true, no: '"At least" takes in every group above, "at most" every group below.', nudge: 'Which of the four groups does each line take in?', aha: `"At least two" and "at most one" make all ${a + b + c + d} homes. One is the rest of the other.` }; },
          (r) => { const { f, has, all, exact } = fields(r, [5, 14], [2, 7], [2, 6]), [A, B, C] = ['A', 'B', 'C'].map(has), two = exact(2), t = f.ABC, sum = A + B + C; return { kind: 'pad', from: 'Aroha, repairs', goal: 'How many phones have to be mended?', say: `Three teams list broken phones: ${A}, ${B} and ${C}. ${two} phones are on exactly two of the lists, ${t} on all three.`, answer: all, unit: 'phones', traps: [[sum, 'Some phones are on more than one list.'], [sum - two - t, 'A phone on three lists is two entries too many, not one.'], [sum - two - 3 * t, 'Now the ones on all three lists are gone completely.'], [exact(1), 'Those are the ones on a single list.']], nudge: 'How many entries too many does a phone on all three lists make?', aha: `Take off ${two} once and ${t} twice: ${all}. Exactly two lists is not at least two lists.` }; },
          { kind: 'pair', from: 'Dmitri, alarms', goal: 'The alarm rings when the rule is broken. When is that?', pairs: [
            ['All servers are up', 'At least one is down', 'That breaks a rule about all of them.'],
            ['At least one is up', 'Every single one is down', 'That breaks a rule that asks for very little.'],
            ['At most one is down', 'Two or more are down', 'That breaks a rule that forgives one.'],
            ['Exactly one leads', 'None leads, or several do', 'That breaks a rule that wants one, no more and no less.'],
          ], nudge: 'What is the smallest thing that breaks the rule?', aha: 'The opposite of "all" is not "none". A single one that is missing is enough.' },
        ],
      },
      {
        term: 'Largest and smallest overlap', idea: 'The largest overlap is the smaller group, hidden completely in the larger one. For the smallest, push the groups apart until the room is full. What does not fit side by side has to overlap.',
        formula: 'A + B − all ≤ both ≤ the smaller one', use: 'Judging claims made from two separate rates, when nobody has counted the people who are in both.', breaks: 'Your overlap is larger than one of the groups, or below zero. Check both limits first.',
        steps: [
          (r) => { const n = 12, a = r.pick([8, 9]), b = r.pick([5, 6, 7]), min = a + b - n, flip = r.chance(0.5), last = n - b, bar = (parts) => parts.filter((x) => x.n > 0), hats = { n: a, t: `${a} hats`, fill: 'sky' }, bare = { n: n - a, t: '', fill: 'paper' }, frames = seq(last + 1).map((i) => { const from = flip ? n - a : 0, both = Math.min(i + b, from + a) - Math.max(i, from); return { type: 'group', way: 'down', share: [3, 1], pics: [{ type: 'split', total: n, rows: [flip ? [bare, hats] : [hats, bare], bar([{ n: i, t: '', fill: 'paper' }, { n: b, t: `${b} scarves`, fill: 'rose' }, { n: last - i, t: '', fill: 'paper' }])] }, { type: 'text', t: `${both} wear both`, size: 20 }] }; }); if (min < 2) return null; return { kind: 'dial', goal: 'Slide the scarves until as few people as possible wear both.', say: `${n} people in a row. ${a} have a hat, ${b} have a scarf.`, frames, start: Math.floor(last / 2), want: flip ? 0 : last, low: 'There is still somebody without a hat and without a scarf. Slide on.', high: 'There is still somebody without a hat and without a scarf. Slide on.', ends: ['left', 'right'], nudge: 'Where can a scarf go without meeting a hat?', aha: `${n - a} people have no hat, so ${n - a} scarves can hide there. The other ${min} cannot.` }; },
          (r) => { const n = r.pick([30, 40, 50]), a = r.int(n / 2 + 3, n - 5), b = r.int(n / 2, n - 6), v = a + b - n; if (v < 3 || a === b) return null; const traps = [[Math.min(a, b), 'That is the most it can be.'], [0, `Only ${n - a} phones have no scratch. ${b} weak batteries do not fit in there.`], [Math.abs(a - b), 'That is how many more have the one fault than the other.'], [n - a, 'Those are the phones without a scratch.']].filter(([x]) => x !== v); return { kind: 'pad', from: 'Repair shop', goal: 'At least how many must have both faults?', say: `${n} phones came in. ${a} have a scratch, and ${b} have a weak battery.`, answer: v, traps, nudge: 'How many phones have no scratch? Give those the weak batteries first.', aha: `${a} + ${b} − ${n} = ${v}. What does not fit side by side has to overlap.` }; },
          (r) => { const a = r.pick([60, 70, 80, 90]), b = r.pick([50, 60, 70, 80]); if (a === b || a + b <= 100) return null; const lo = a + b - 100, hi = Math.min(a, b), mid = a * b / 100; return { kind: 'choose', from: 'Yara, analytics', goal: 'How many do both? Say only what is certain.', say: `${a}% open the app every day, and ${b}% pay for it. Nobody has counted those who do both.`, right: `Between ${lo}% and ${hi}%`, wrong: [[`Exactly ${mid}%, which is ${a}% of ${b}%`, 'Only if the one had nothing at all to do with the other.'], [`Exactly ${hi}%, the smaller one`, 'That is the most it can be, not what it must be.'], [`Between 0% and ${hi}%`, `${a} and ${b} do not fit side by side into 100.`]], nudge: 'Push the two as far apart as possible. Then as close.', aha: `Anything from ${lo}% to ${hi}% is possible. Two separate rates cannot tell you more.` }; },
          (r) => { const n = r.pick([100, 200]), [x, y, z] = r.sample([10, 15, 20, 25, 30, 35], 3), v = n - x - y - z, a = n - x, b = n - y, c = n - z; if (v < 10 || v === a + b - n) return null; return { kind: 'pad', from: 'Ebele, IT', goal: 'How many laptops have all three, at the very least?', say: `Of ${n} laptops, ${a} have the update, ${b} the virus check and ${c} the backup.`, answer: v, unit: 'laptops', traps: [[Math.min(a, b, c), 'That is the most it can be.'], [a + b - n, 'That is right for the first two. The backup is still to come.'], [a + b + c - n, `Three groups share one room of ${n}. Take it off twice.`]], nudge: 'How many lack the update? And the others?', aha: `Count what is missing: ${x}, ${y} and ${z}. At worst they all differ, and ${v} of ${n} are left.` }; },
        ],
      },
    ],
  });
})();
})();
(() => {
// Tables: finding the cell, adding up the edge, and the numbers that hide between rows and columns.
(() => {
  const seq = (n) => [...Array(n).keys()], sum = (a) => a.reduce((x, y) => x + y, 0), num = (n) => ODD.num(n), asc = (a) => [...new Set(a)].sort((x, y) => x - y), whole = (x) => Math.abs(x - Math.round(x)) < 1e-9;
  const table = (cols, rows, wide) => ({ type: 'table', cols, rows, ...(wide ? { wide } : {}) });
  // Three rows and two columns with their totals, as a 4 by 3 block of numbers.
  const book = (r, lo, hi) => { const m = seq(3).map(() => { const a = r.int(lo, hi), b = r.int(lo, hi); return [a, b, a + b]; }); return [...m, seq(3).map((c) => m[0][c] + m[1][c] + m[2][c])]; };
  const at = ([row, col]) => row * 4 + col + 1;
  const paint = (names, m, gaps, blank) => names.map((t, i) => [t, ...m[i].map((v, c) => (gaps.some((g) => g[0] === i && g[1] === c) ? blank : v))]);
  ODD.set({
    id: 'tables',
    ideas: [
      {
        term: 'Reading a table', idea: 'A cell answers two questions at once: which row, and which column. Read the title, the units and the headers first, then the question, and only then the numbers. Most of a big table is there to keep you busy.',
        formula: 'row, column, unit, then the number', use: 'Dashboards, price lists, benchmark results, and the first ten minutes of every number test.',
        breaks: 'Your number is right and the answer is still wrong. Check the neighbour row, the header above your cell and the unit in the title.',
        steps: [
          (r) => {
            const names = ['Morning', 'Noon', 'Evening', 'Night'], leave = ['07:20', '12:05', '17:40', '22:15'], sail = r.sample([35, 40, 50, 55, 70, 90], 4), cost = r.sample([6, 8, 9, 11, 14, 17], 4), [a, b] = r.sample(seq(4), 2), low = cost.indexOf(Math.min(...cost));
            const asks = [`How many minutes does the ${names[a].toLowerCase()} ferry sail?`, `And what does the ${names[b].toLowerCase()} ferry cost?`, 'Which one is the cheapest? Tap its name.'];
            return { kind: 'trace', from: 'Harbour desk', goal: 'Three questions. Tap the cell that answers each.', say: asks[0], asks, pic: table(['Ferry', 'leaves', 'minutes', 'price'], names.map((t, i) => [t, leave[i], sail[i], cost[i]])), path: [a * 4 + 2, b * 4 + 3, low * 4], whys: [`Down to ${names[a]}, then along to the minutes.`, `Down to ${names[b]}, then along to the price.`, 'Go down the price column, then back to the name.'], nudge: 'One word of the question is the row, another one the column.', aha: 'Row and column meet in one cell. The other fifteen are none of your business.' };
          },
          (r) => {
            const top = r.pick([80, 90, 100]), rows = [[top - r.pick([5, 12, 20]), 3], [top - r.pick([8, 15, 25]), 4], [top, r.pick([3, 4])], [top - r.pick([30, 35, 40]), 2], [top + r.pick([10, 15, 25]), 5]].map(([p, b], k) => ({ p, b, k })), names = r.sample(['Attic', 'Garden', 'Harbour', 'Corner', 'Tower', 'Courtyard'], 5), list = r.shuffle(rows);
            const miss = Object.fromEntries(list.map((x, i) => [i * 3, x.k < 2 ? `${x.p} a night and ${x.b} beds. That fits.` : x.k === 2 ? `${top} is not under ${top}.` : x.k === 3 ? `Cheap enough, but only ${x.b} beds.` : `Plenty of beds, for ${x.p} a night.`]));
            return { kind: 'mark', from: 'Guest on the phone', goal: 'Mark every room that fits.', say: `Under ${top} a night and at least 3 beds, please. We are a family with opinions.`, pic: table(['Room', 'price', 'beds'], list.map((x, i) => [names[i], x.p, x.b])), touch: seq(5).map((i) => i * 3), want: list.flatMap((x, i) => (x.k < 2 ? [i * 3] : [])), tempting: list.flatMap((x, i) => (x.k < 3 ? [i * 3] : [])), miss, nudge: 'One wish at a time. Cross out by price, then look at the beds.', aha: `Two rooms pass both tests. And "under ${top}" does not let ${top} in.` };
          },
          (r) => {
            const names = ['castle', 'museum', 'lighthouse'], may = names.map(() => r.int(21, 59)), up = names.map(() => r.int(3, 16)), i = r.int(0, 2), june = may.map((v, k) => v + up[k]); if ([...may, ...june].some((v) => v % 10 === 0) || up[i] === 10) return null;
            const d = up[i] / 10, v = up[i] * 100;
            return { kind: 'pad', goal: `How many more people saw the ${names[i]} in June than in May?`, pic: table(['in thousands', 'May', 'June'], names.map((t, k) => [t, may[k] / 10, june[k] / 10])), answer: v, unit: 'people', traps: [[d, `${d} people? Read the header above the names.`], [june[i] * 100, 'That is June alone.'], [d * 100, 'The header says thousands, not hundreds.']].map(([n, w]) => [Math.round(n * 100) / 100, w]), nudge: 'There is a word in the table that changes every number.', aha: `The difference is ${d}, and the table counts in thousands: ${num(v)}. Units hide in the headers.` };
          },
          (r) => {
            const free = r.pick([800, 900, 1000, 1200]), pro = r.pick([200, 300, 400]), team = r.pick([50, 100, 150]), a = free / 10, b = pro / 5, c = team * 2 / 5;
            return { kind: 'choose', from: 'Isidora, support', goal: 'Which question can nobody answer from this table?', say: 'I have one table and four questions from the board.', pic: table(['Plan', 'users', 'tickets'], [['Free', free, a], ['Pro', pro, b], ['Team', team, c]]), right: 'Which plan earns the most money', wrong: [['Which plan writes the most tickets per user', 'You can: divide the two columns, row by row.'], ['How many users there are in all three plans', 'You can: add up the column.'], ['Which plan has the most users', 'You can: the largest number in that column.']], nudge: 'For each question: which cells would you need?', aha: 'Money is nowhere in the table. "Cannot say" is a real answer in tests, and a brave one at work.' };
          },
        ],
      },
      {
        term: 'Totals and shares', idea: 'The edge of a table holds sums: one for each row, one for each column, and the corner for everything. A share is a cell divided by the right sum. If no sum is printed, making it is your first job.',
        formula: 'share = part ÷ total', use: 'Budgets, traffic by country, test coverage by folder: whenever somebody says "most of it".',
        breaks: 'The shares do not add up to 100, or one is far from what the eye expects. Look at what you divided by.',
        steps: [
          (r) => {
            const [a, b, c, d] = [r.int(4, 19), r.int(4, 19), r.int(4, 19), r.int(4, 19)], t = a + b + c + d; if (a + b === c + d) return null;
            return { kind: 'fill', goal: 'Fill in what is missing at the edge.', say: 'Jars sold at the stall. The rain got the last column.', pic: table(['', 'jam', 'honey', 'all'], [['Saturday', a, b, ''], ['Sunday', c, d, ''], ['all', a + c, b + d, '']]), slots: [3, 7, 11], want: { 3: a + b, 7: c + d, 11: t }, tray: asc([a + b, c + d, t, 2 * t, a + b + c]), reuse: true, miss: { 11: 'Add the last column, or the last row. Not both.' }, no: 'Go along the row and add.', nudge: 'Along the rows first. The corner has two ways in.', aha: `The corner is ${t}, whether you add downwards or sideways. That is a free check.` };
          },
          (r) => {
            const names = ['North', 'Harbour', 'Airport', 'Old Town'], s = r.shuffle(r.pick([[40, 25, 20, 15], [35, 30, 20, 15], [45, 25, 20, 10], [30, 28, 24, 18]])), t = r.pick([200, 300, 400, 500]), i = r.int(0, 3), part = t * s[i] / 100;
            return { kind: 'pad', goal: `What share of all parcels went through ${names[i]}?`, pic: table(['Depot', 'parcels'], names.map((n, k) => [n, t * s[k] / 100])), answer: s[i], unit: '%', traps: [[Math.round(part / (t - part) * 100), 'You compared it with the other three. It belongs to the whole as well.'], [part, 'That is parcels. What part of all of them is it?'], [100 - s[i], 'That is what went through the others.']].filter((x) => x[0] !== s[i]), nudge: 'First you need a number that is not in the table.', aha: `${part} of ${t}. Nobody printed the total, so add it up before you divide.` };
          },
          (r) => {
            const s = r.pick([[50, 30, 20], [40, 36, 24], [60, 30, 10], [46, 34, 20], [44, 30, 26]]), t = r.pick([200, 400, 600]);
            return { kind: 'choose', from: 'Goran, finance', goal: 'Every share is half of what it should be. Why?', say: 'My sheet adds up the column and divides each row by that sum.', pic: table(['Team', 'hours', 'share'], [...['Web', 'iOS', 'Android'].map((n, k) => [n, t * s[k] / 100, `${s[k] / 2}%`]), ['all', t, '50%']]), right: 'The sum took in the row "all"', wrong: [['One team is missing from the sum', 'A smaller sum would make the shares larger.'], ['It divided by the largest team', 'Then the largest team would stand at 100%.'], ['The shares were rounded down', 'Rounding moves a number by less than one, not by half.']], nudge: 'Add up the column the way a sheet does: every row in it.', aha: `The sheet divided by ${2 * t}, not ${t}. A total inside a sum counts everybody twice.` };
          },
          (r) => {
            const names = ['train', 'bus', 'car', 'bike'], s = r.shuffle(r.pick([[40, 25, 20, 15], [35, 30, 20, 15], [45, 30, 15, 10], [38, 28, 23, 11]])), t = r.pick([1200, 1800, 2400, 3600]), [i, j] = r.sample(seq(4), 2), d = s[i] - s[j], v = t * d / 100; if (d < 5 || !whole(v) || d === s[j] || !whole(t * s[i] / 100)) return null;
            return { kind: 'pad', from: 'Town planner', goal: `How many more people come by ${names[i]} than by ${names[j]}?`, say: `${num(t)} people told us how they get to work.`, pic: table(['Way', 'share'], names.map((n, k) => [n, `${s[k]}%`])), answer: Math.round(v), unit: 'people', traps: [[d, `That is ${d} in a hundred. How many people is it?`], [Math.round(t * s[i] / 100), `That is everybody who comes by ${names[i]}.`], [Math.round(t * s[j] / 100), `That is everybody who comes by ${names[j]}.`]], nudge: 'Two multiplications, or one?', aha: `${s[i]}% minus ${s[j]}% is ${d}%, and that of ${num(t)} is ${num(Math.round(v))}. Subtract first, multiply once.` };
          },
        ],
      },
      {
        term: 'The missing cell', idea: 'Every row and every column with a total is a small equation. If only one number in it is hidden, you can work that one out. Each number you find may leave another line with a single gap, so you can walk through the table.',
        formula: 'gap = total − the others', use: 'Invoices, reports with holes, and checking whether a printed total can be true at all.',
        breaks: 'You are stuck, or two ways give two numbers. Either no line with a single gap is left, or one of the printed numbers is wrong.',
        steps: [
          (r) => {
            const m = book(r, 6, 24), rows = r.shuffle(seq(4)), cols = r.shuffle(seq(3)), g = [[rows[0], cols[0]], [rows[0], cols[1]], [rows[1], cols[1]], [rows[1], cols[2]]], ends = [at(g[0]), at(g[3])];
            return { kind: 'mark', from: 'Bakery', goal: 'Mark the numbers you can work out straight away.', say: 'Coffee on the cash book. Four numbers are gone.', pic: table(['', 'bread', 'cake', 'all'], paint(['Monday', 'Tuesday', 'Wednesday', 'all'], m, g, '?')), touch: g.map(at), want: ends, tempting: g.slice(0, 2).map(at), miss: { [at(g[0])]: 'Its column has no other gap. That will do.', [at(g[3])]: 'Its column has no other gap. That will do.', [at(g[1])]: 'Two gaps in its row, and two in its column.', [at(g[2])]: 'Two gaps in its row, and two in its column.' }, nudge: 'How many numbers are gone in its row? And in its column?', aha: 'One gap in a line gives itself up. Fill it, and the next one opens, like a zip.' };
          },
          (r) => {
            const m = book(r, 5, 28), rows = r.shuffle(seq(4)), cols = r.shuffle(seq(3)), g = [[rows[0], cols[0]], [rows[0], cols[1]], [rows[1], cols[1]]], v = g.map(([a, b]) => m[a][b]); if (new Set(v).size < 3) return null;
            const tray = asc([...v, v[0] + 10, Math.abs(v[1] - 3) + 1, v[2] + v[0]]);
            return { kind: 'fill', from: 'Boat hire', goal: 'Bring the three numbers back, one after the other.', say: 'The seagull has eaten some of the list. The rest is right.', pic: table(['', 'adults', 'kids', 'all'], paint(['Rowing', 'Sailing', 'Pedal boat', 'all'], m, g, '')), slots: g.map(at), want: Object.fromEntries(g.map((x, i) => [at(x), v[i]])), tray, reuse: true, no: 'Find the row or column in which this is the only gap left.', nudge: 'The total is known? Take the others away. Is it the total? Add.', aha: 'Each number you find opens the next one. At the end, check one line you did not use.' };
          },
          (r) => {
            const m = r.int(16, 30), k = [r.int(10, 36), r.int(10, 36), r.int(10, 36)], x = 4 * m - sum(k); if (x < 8 || x > 45 || x === m || x === sum(k) || whole(sum(k) / 3) && sum(k) / 3 === x) return null; const rest = sum(k) / 3;
            return { kind: 'pad', from: 'Priya, team lead', goal: 'How many points did sprint 3 have?', say: 'Somebody deleted sprint 3. The average of all four survived.', pic: table(['Sprint', 'points'], [['1', k[0]], ['2', k[1]], ['3', '?'], ['4', k[2]], ['average', m]]), answer: x, unit: 'points', traps: [[m, 'That is the average of all four, not sprint 3 itself.'], ...(whole(rest) && rest !== m ? [[rest, 'That is the average of the other three.']] : []), [sum(k), 'That is the other three together.']], nudge: 'No total here. But the average can make you one.', aha: `4 × ${m} is ${4 * m}. Take away the three you know: ${x}. An average is a total in disguise.` };
          },
          (r) => {
            const n = r.int(2, 4), rows = seq(n).map(() => [r.int(3, 18), r.int(3, 18)]), names = ['Ground floor', 'First floor', 'Second floor', 'Attic'].slice(0, n);
            return { kind: 'choose', from: 'Sanna, forms', goal: 'How few boxes must be filled in, so that the rest follow?', say: `${2 * n} empty boxes, and people hate boxes. But all the totals are known.`, pic: table(['', 'tea', 'coffee', 'all'], [...names.map((t, i) => [t, '?', '?', sum(rows[i])]), ['all', sum(rows.map((x) => x[0])), sum(rows.map((x) => x[1])), sum(rows.flat())]], [0.34, 0.22, 0.22, 0.22]), right: n - 1, wrong: [[n, 'One in each row does it. But the last row follows from the columns.'], [2 * n, 'The totals do a good part of the work.'], [2 * n - 1, 'Fill in one and look at its row: the neighbour is known already.'], ...(n > 2 ? [[n - 2, 'Then two rows stay open, and they can still trade with each other.']] : [])], nudge: 'Pretend you know one box. What else do you know then?', aha: `${n === 2 ? 'One box' : `${n - 1} boxes, one per row but the last`}. The totals fill in the rest, so do not ask for it.` };
          },
        ],
      },
      {
        term: 'Growth from row to row', idea: 'A table of years shows sizes. Growth is not in any row, it sits between two of them: new minus old, measured against the old one. So the biggest number and the biggest growth are often in different places.',
        formula: '(this row − last row) ÷ last row', use: 'Monthly users, bundle size per release, costs per quarter. The bigger the start, the smaller the per cent for the same step.',
        breaks: 'You named the largest row when somebody asked for the fastest. Write the differences next to the table and read those.',
        steps: [
          (r) => {
            const up = r.shuffle([r.int(24, 30), r.int(12, 18), r.int(6, 10), r.int(2, 5)]); if (up[3] === Math.max(...up)) return null; const h = [r.int(8, 20)]; up.forEach((d) => h.push(h[h.length - 1] + d)); const best = up.indexOf(Math.max(...up)) + 1;
            const miss = { 0: 'Nothing stands above it to compare it with.' }; seq(4).forEach((k) => { if (k + 1 !== best) miss[(k + 1) * 2] = k === 3 ? `The tallest, but only ${up[3]} cm more than the week before.` : `Up ${up[k]} cm. Another week did better.`; });
            return { kind: 'trace', from: 'Balcony gardener', goal: 'In which week did the sunflower grow the most?', say: 'I measure it every Sunday evening, in cm.', pic: table(['Week', 'height'], h.map((v, i) => [`week ${i + 1}`, v])), touch: seq(5).map((i) => i * 2), path: [best * 2], tempting: 8, miss, nudge: 'The height is one thing. What happened since last Sunday?', aha: `Up ${up[best - 1]} cm in week ${best + 1}. Growth sits between two rows, not in one.` };
          },
          (r) => {
            const g = r.sample([10, 20, 25, 50, 100], 3), v = [r.pick([40, 80, 100, 200])]; g.forEach((p) => v.push(v[v.length - 1] * (1 + p / 100))); if (!v.every(whole)) return null; const w = v.map(Math.round), slip = w.slice(1).map((x, i) => Math.round((x - w[i]) / x * 100));
            return { kind: 'fill', from: 'Chess club', goal: 'By how many per cent did the club grow each year?', say: 'Our members. The last column is for the town hall.', pic: table(['Year', 'members', 'growth'], w.map((x, i) => [String(2021 + i), x, i ? '' : 'start'])), slots: [5, 8, 11], want: { 5: `${g[0]}%`, 8: `${g[1]}%`, 11: `${g[2]}%` }, tray: asc([...g, ...slip, 40]).slice(0, 9).map((x) => `${x}%`), reuse: true, no: 'How many came on top, and what part is that of the year above?', nudge: 'The year above is the hundred per cent.', aha: 'Each year is measured against the one above it. So the measure changes with every row.' };
          },
          (r) => {
            const old = r.pick([40, 60, 80, 120, 200]), p = r.pick([20, 25, 50, 60, 100]), now = old * (1 + p / 100), back = Math.round((now - old) / now * 100); if (!whole(now) || now - old === p || now - old === back) return null; const a = Math.round(old * 0.8), b = Math.round(old * 0.6);
            return { kind: 'choose', from: 'Yearly report', goal: 'What happened from 2023 to 2024?', say: 'Bicycles repaired, year by year.', pic: table(['Year', 'bicycles'], [['2024', now], ['2023', old], ['2022', a], ['2021', b]]), right: `Up ${p}%`, wrong: [[`Down ${back}%`, 'That reads downwards. Which year stands on top?'], [`Up ${back}%`, 'You divided by the new number. The old one is the measure.'], [`Up ${now - old}%`, 'That is bicycles, not per cent.']], nudge: 'Which way does time run in this table?', aha: `From ${old} to ${now} is up ${p}%. Many tables put the newest row on top. Check before you subtract.` };
          },
          (r) => {
            const f = r.sample([1.1, 1.2, 1.5, 2, 3, 4], 4), s = r.sample([20, 40, 60, 100, 200, 300, 400], 4), e = s.map((x, i) => Math.round(x * f[i])), gain = e.map((x, i) => x - s[i]), names = ['Books', 'Shoes', 'Plants', 'Toys'], order = seq(4).sort((a, b) => f[a] - f[b]), fast = order[3], small = gain.indexOf(Math.min(...gain)); if (new Set(gain).size < 4 || gain[fast] === Math.max(...gain) || small === order[0]) return null;
            return { kind: 'trace', from: 'Shop owner', goal: 'Tap the shelves from slowest to fastest growth in per cent.', say: 'From 2020 to 2024, please. I have half a minute.', pic: table(['Shelf', '2020', '2022', '2024'], names.map((n, i) => [n, s[i], Math.round((s[i] + e[i]) / 2 * r.pick([0.8, 1, 1.2])), e[i]])), touch: seq(4).map((i) => i * 4), path: order.map((i) => i * 4), tempting: small * 4, count: true, no: 'Not by how many it grew. How many times the old number is the new one?', nudge: 'How often does the first number fit into the last?', aha: `${names[fast]} went to ${f[fast]} times its start. First and last column are enough, the middle is noise.` };
          },
        ],
      },
      {
        term: 'Ratio of two columns', idea: 'Two columns together often say more than either alone: burnt per baked, cost per user, errors per request. Divide row by row, and big and small rows can stand next to each other. The word after "per" goes under the line.',
        formula: 'A per B = A ÷ B', use: 'Error rates, cost per customer, bugs per thousand lines, tickets per release.',
        breaks: 'The biggest row wins, or loses, every single time. Then you are comparing sizes. Ask: per what?',
        steps: [
          (r) => {
            const big = r.pick([300, 400, 500]), small = r.pick([40, 50, 60]), rows = [[big, Math.round(big / 10 * r.pick([0.7, 0.8]))], [small, Math.round(small / 10 * r.pick([1.5, 2]))], [r.pick([100, 120]), r.int(4, 8)], [r.pick([150, 180]), r.int(21, 26)]], list = r.shuffle(rows), good = list.flatMap(([l, b], i) => (b < l / 10 ? [i * 3] : [])); if (Math.max(...rows.map((x) => x[1])) !== rows[0][1]) return null;
            return { kind: 'mark', from: 'Bread factory', goal: 'Mark the ovens that burn less than one loaf in ten.', say: 'One day, four ovens, and a smell.', pic: table(['Oven', 'baked', 'burnt'], list.map((x, i) => [`Oven ${i + 1}`, ...x])), touch: seq(4).map((i) => i * 3), want: good, tempting: seq(4).filter((i) => list[i][1] < 15).map((i) => i * 3), miss: Object.fromEntries(list.map(([l, b], i) => [i * 3, `One in ten of ${l} is ${l / 10}. Here it is ${b}.`])), nudge: 'What would one in ten be, for each oven?', aha: `The big oven burns ${rows[0][1]} loaves and is still one of the good ones, because it bakes ${big}.` };
          },
          (r) => {
            const k = r.sample([6, 8, 9, 10, 12, 15], 3), l = r.sample([20, 25, 30, 40, 50], 3), rest = [6, 8, 9, 10, 12, 15].filter((x) => !k.includes(x)).slice(0, 2);
            return { kind: 'fill', goal: 'How far does each van get on one litre?', pic: table(['Van', 'km', 'litres', 'km per litre'], ['Red', 'Blue', 'Green'].map((n, i) => [n, k[i] * l[i], l[i], '']), [0.2, 0.24, 0.24, 0.32]), slots: [3, 7, 11], want: { 3: k[0], 7: k[1], 11: k[2] }, tray: asc([...k, ...rest, 20]), reuse: true, no: 'Share the km out among the litres.', nudge: 'If all litres together go that far, how far does one go?', aha: 'km per litre: km on top, litre below. "Per" is the line of the fraction.' };
          },
          (r) => {
            const k = r.int(2, 6), a = r.int(2, 5), b = r.pick([6, 8, 9, 10, 12]), v = k * b;
            return { kind: 'pad', from: 'Femi, quality', goal: 'How many bugs would you expect in Search?', say: 'We know the bugs in Cart. Say Search was written with the same care.', pic: table(['Module', 'lines', 'bugs'], [['Cart', a * 1000, k * a], ['Search', b * 1000, '?']]), answer: v, unit: 'bugs', traps: [[k * a + b - a, 'That is one bug for each extra thousand lines. Cart has more than that.'], [k * a, 'As many as in Cart. But Search has more lines.'], [k, 'That is for one thousand lines.']].filter((x) => x[0] !== v), nudge: 'How many bugs does Cart have in a thousand lines?', aha: `${k} in every thousand, and ${b} thousand lines: ${v}. Two columns grow together by times, not by plus.` };
          },
          (r) => {
            const u = r.pick([1000, 2000]), w = u * r.pick([2, 3, 4]), [a, b] = r.sample([5, 8, 10, 12, 15, 20], 2), t = u * a / 100, s = w * b / 100; if (s <= t) return null;
            return { kind: 'choose', from: 'Lindiwe, helpdesk', goal: 'What do the two columns say together?', say: `Tickets went from ${num(t)} to ${num(s)}. The board has asked me what is going wrong.`, pic: table(['Year', 'users', 'tickets'], [['last year', u, t], ['this year', w, s]]), right: `Per 100 users it went from ${a} to ${b}`, wrong: [[`It is worse now, by ${num(s - t)} tickets a year`, 'The users grew as well. Put both columns into one number.'], ['Nothing changed, both columns grew', 'They did, but not by the same factor.'], [`Per 100 users it went from ${b} to ${a}`, 'The other way round. Last year is the upper row.']], nudge: 'How many tickets do 100 users write, in each year?', aha: `${a} in 100 before, ${b} in 100 now: ${b < a ? 'better, though the pile is bigger' : 'worse, and not only because you grew'}.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Charts: what a bar, a line, a slice and a stack really say, and how to read two of them at once.
(() => {
  const seq = (n) => [...Array(n).keys()], sum = (a) => a.reduce((x, y) => x + y, 0), num = (n) => ODD.num(n), asc = (a) => [...new Set(a)].sort((x, y) => x - y), whole = (x) => Math.abs(x - Math.round(x)) < 1e-9, two = (x) => Math.round(x * 100) / 100;
  ODD.set({
    id: 'charts',
    ideas: [
      {
        term: 'Bar charts', idea: 'A bar turns a number into a length, so you can compare without reading. The average is the height at which the tops would fill the gaps. When you need only the big ones, start with the tallest and stop early.',
        formula: 'average = all bars together ÷ number of bars', use: 'Requests per hour, votes per option, spending per month: separate things next to each other.',
        breaks: 'A bar is tall for a dull reason. See what each bar stands for before you compare their heights.',
        steps: [
          (r) => {
            const m = r.pick([25, 30, 35, 40, 45]), v = seq(4).map(() => 5 * r.int(2, 14)); v.push(5 * m - sum(v)); if (v[4] < 10 || v[4] > 70 || new Set(v).size < 4) return null; const lo = Math.min(...v), hi = Math.max(...v), marks = seq((hi - lo) / 5 + 1).map((k) => lo + 5 * k), want = marks.indexOf(m); if (want < 2 || hi - m < 10) return null;
            return { kind: 'dial', from: 'Caretaker', goal: 'Slide the line until the tops would fill the gaps.', say: 'Snow on five roofs, in cm. We shovel it level. How deep will it be everywhere?', frames: marks.map((h) => ({ type: 'bars', items: v, under: ['A', 'B', 'C', 'D', 'E'], line: h })), want, start: 0, low: 'What stands above the line is more than the gaps below can take.', high: 'The gaps below the line are bigger than what stands above it.', nudge: 'Cut off what is above the line. Does it fit in the holes?', aha: `At ${m} cm. Cut off the tops, drop them into the gaps, and all five roofs are level.` };
          },
          (r) => {
            const v = r.shuffle([r.int(26, 32), r.int(20, 27), r.int(10, 14), r.int(8, 12), r.int(7, 10), r.int(7, 9)]), t = sum(v), s = [...v].sort((a, b) => b - a); if (t % 2 || new Set(v).size < 6 || s[0] >= t / 2 || s[0] + s[1] < t / 2 + 2) return null;
            return { kind: 'mark', from: 'Mayor', goal: 'Mark as few bars as you can that hold half the letters.', say: `${t} letters this month, on six topics. I have time for half of them. Half or more, that is.`, pic: { type: 'bars', items: v, under: ['dogs', 'bins', 'noise', 'bus', 'trees', 'lamps'] }, rule: { name: 'sum', values: v, least: t / 2, count: true }, nudge: 'Which bars bring the most for one tap?', aha: `Two bars hold ${s[0] + s[1]} of ${t}. Take the tallest first and stop at half.` };
          },
          (r) => {
            const v = r.sample([24, 28, 32, 36, 40, 44, 48, 52], 4), best = v.indexOf(Math.max(...v)), late = 4 * r.int(16, 26); if (late / 4 > Math.min(...v) || late <= v[best] + 8) return null;
            return { kind: 'trace', from: 'Baker', goal: 'In which bar is the busiest hour?', say: 'Customers today. After 12 they came evenly.', pic: { type: 'bars', items: [...v, late], under: ['8 to 9', '9 to 10', '10 to 11', '11 to 12', '12 to 16'] }, path: [best], tempting: 4, miss: { 4: `Four hours in one bar: ${late / 4} an hour.` }, no: 'Another single hour had more.', nudge: 'Read what is written under the bars, all of them.', aha: `${v[best]} in one hour beats ${late} in four. Bars are only fair if each covers the same time.` };
          },
          (r) => {
            const n = r.int(4, 6), k = r.int(3, 9), days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].slice(0, n), v = seq(n).map(() => r.int(30, 80)), i = r.int(0, n - 1), d = n * k, avg = (sum(v) + d) / n; if (Math.max(...v) - Math.min(...v) < 15) return null;
            return { kind: 'pad', from: 'Swimming pool', goal: 'By how much does the average per day go up?', say: `We forgot a whole group on ${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][i]}: ${d} more swimmers than the chart shows.`, pic: { type: 'bars', items: v, under: days }, answer: k, traps: [[d, 'That is one day. The average shares it out among all of them.'], ...(whole(avg) ? [[avg, 'That is the new average. How far has it moved?']] : []), ...(whole(d / (n - 1)) ? [[d / (n - 1), 'You left out the day itself. It gets its part as well.']] : [])], nudge: 'Do you need the bars at all?', aha: `${d} shared out among ${n} days is ${k}. No need to add up the chart.` };
          },
        ],
      },
      {
        term: 'Line charts', idea: 'A line is for something that goes on: water, users, money over time. Its height says how much there is. Its steepness says how fast that changes. Most mistakes come from answering one with the other.',
        formula: 'speed = up ÷ along', use: 'Memory over time, active users, a burn-down chart. A leak is a line that never comes back down.',
        breaks: 'You point at the highest spot when somebody asks for the fastest. Lay a pencil along the line and compare the slopes.',
        steps: [
          (r) => {
            const falls = r.shuffle([{ dx: 4, dy: 4, k: 'long' }, { dx: 1, dy: 2, k: 'fast' }, { dx: 2, dy: 1, k: 'leak' }]), pts = [[0, 1 + r.int(0, 1)], [2, 9]], dots = [{ x: 1, y: (pts[0][1] + 9) / 2, t: 'A', touch: true }], kind = ['up'];
            falls.forEach((f, i) => { const [x, y] = pts[pts.length - 1]; pts.push([x + f.dx, y - f.dy]); dots.push({ x: x + f.dx / 2, y: y - f.dy / 2, t: 'BCD'[i], touch: true }); kind.push(f.k); });
            const why = { up: 'There the bath fills up.', long: 'It loses the most water there, but it takes four times as long.', leak: 'There it only drips.' };
            return { kind: 'trace', from: 'Bathroom', goal: 'Tap the letter where the bath empties the fastest.', say: 'The line is the water in the bath, from left to right through the evening.', pic: { type: 'plot', x: [0, 9], y: [0, 10], free: true, curves: [{ pts, fill: 'sky' }], dots }, path: [kind.indexOf('fast')], tempting: kind.indexOf('long'), miss: Object.fromEntries(kind.flatMap((k, i) => (why[k] ? [[i, why[k]]] : []))), nudge: 'Not where it is low. Where does it drop like a stone?', aha: 'Steep means fast. How low the line gets is another question.' };
          },
          (r) => {
            const ns = seq(5).map(() => 20 * r.int(1, 5)), i = r.int(0, 2), k = r.int(2, 4), j = i + k; if (j > 4) return null; const d = ns[j] - ns[i], v = d / k; if (d <= 0 || !whole(v)) return null;
            return { kind: 'pad', from: 'Museum door', goal: `From ${8 + i} to ${8 + j} o'clock: how many more guests each hour, on average?`, say: 'Guests in the house, counted on the hour.', pic: { type: 'lines', xs: seq(5).map((h) => String(8 + h)), ticks: [0, 20, 40, 60, 80, 100], max: 108, series: [{ ns }] }, answer: v, unit: 'guests', traps: [[d, 'That is the whole climb. How many hours did it take?'], ...(whole(ns[j] / k) && ns[j] / k !== v ? [[ns[j] / k, 'That starts from an empty house. Some were there already.']] : []), ...(ns[j] !== d ? [[ns[j], 'That is how many were there in the end.']] : [])], nudge: 'Two points of the line are enough. Which two?', aha: `${d} up in ${k} hours is ${v} an hour. Up, divided by along.` };
          },
          (r) => {
            const day = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], add = r.shuffle([r.int(85, 95), r.int(38, 48), r.int(26, 34), r.int(14, 20), r.int(6, 10)]), best = add.indexOf(Math.max(...add)); if (best === 4) return null; let t = 0; const ns = [0, ...add.map((x) => (t += x))], others = r.sample([0, 1, 2, 3].filter((i) => i !== best), 2);
            return { kind: 'choose', from: 'Kwame, marketing', goal: 'On which day did the most people download it?', say: 'All downloads since the launch. The line goes up and up, so Friday was our best day.', pic: { type: 'lines', xs: ['start', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'], series: [{ ns }] }, right: day[best], wrong: [['Friday', 'The total is highest there. A total never goes down.'], ...others.map((i) => [day[i], 'The line is flatter there than on another day.'])], nudge: 'What would the line do on a day without any downloads?', aha: `${day[best]} brought ${add[best]}, Friday ${add[4]}. In a line of totals, the day itself is the slope.` };
          },
          (r) => {
            const x = r.pick([2, 3, 4, 5]), y = r.pick([4, 5, 6, 8, 10]), t = r.int(3, 6), gap = (x + y) * t, b = 2 * y + r.int(2, 10), a = b + gap; if (a > 110 || x === y) return null;
            return { kind: 'pad', from: 'Beatriz, mobile', goal: 'In how many months from July do the lines meet?', say: `The old app loses ${x} thousand users a month, the new one wins ${y} thousand. In July it is ${a} to ${b}.`, pic: { type: 'lines', xs: ['May', 'June', 'July'], series: [{ ns: [a + 2 * x, a + x, a], t: 'old', fill: 'rose' }, { ns: [b - 2 * y, b - y, b], t: 'new', fill: 'sky' }] }, answer: t, unit: 'months', traps: [[two(gap / y), 'Only the new one moves in that sum. The old one comes to meet it.'], [two(gap / x), 'Only the old one moves in that sum.'], ...(y - x > 0 ? [[two(gap / (y - x)), 'They walk towards each other, so the two speeds add up.']] : [])], nudge: 'How wide is the gap, and how much of it goes each month?', aha: `A gap of ${gap}, and it shrinks by ${x + y} a month: ${t} months. Watch the gap, not the lines.` };
          },
        ],
      },
      {
        term: 'Pie charts', idea: 'The full circle is one whole, and each slice is a part of it. All slices together make 100 per cent, or 360 degrees. One per cent is 3.6 degrees. Beyond four or five slices the eye gives up.',
        formula: 'angle = share × 360°', use: 'One whole cut into a few parts: a budget, a day, the disk of your phone.',
        breaks: 'Nobody can say which of two slices is larger without reading the numbers. The eye is bad at angles. Bars in order of size do it better.',
        steps: [
          (r) => {
            const n = r.pick([10, 20, 40]), k = r.int(1, n - 1), p = 100 * k / n; if (p % 5 || p === 50 || p < 10 || p > 90) return null;
            return { kind: 'dial', from: 'Egg farm', goal: 'Turn the slice to its true size.', say: `${k} of our ${n} eggs are brown.`, frames: seq(19).map((i) => ({ type: 'pie', items: [{ n: 5 * i + 5, t: 'brown' }, { n: 95 - 5 * i, t: 'white' }], unit: '%' })), start: 9, want: p / 5 - 1, low: `Bigger. The whole circle is only ${n} eggs.`, high: `Smaller. The whole circle is all ${n} eggs.`, nudge: `The whole circle is ${n} eggs. How many eggs are half of it?`, aha: `${k} of ${n} is ${p}%. The circle stands for all of them, however many there are.` };
          },
          (r) => {
            const p = r.shuffle(r.pick([[50, 25, 15, 10], [40, 30, 20, 10], [45, 25, 20, 10], [35, 30, 25, 10], [60, 20, 15, 5]])), deg = p.map((x) => Math.round(x * 3.6)), slips = p.filter((x) => !deg.includes(x)).slice(0, 3);
            return { kind: 'fill', goal: 'Drawn by hand: how many degrees for each slice?', say: 'A full turn has 360 degrees.', pic: { type: 'table', cols: ['Slice', 'per cent', 'degrees'], rows: ['walk', 'bus', 'bike', 'car'].map((t, i) => [t, `${p[i]}%`, '']) }, slots: [2, 5, 8, 11], want: { 2: deg[0], 5: deg[1], 8: deg[2], 11: deg[3] }, tray: asc([...deg, ...slips]), reuse: true, no: 'All of it is 360 degrees. How many are a tenth of that?', nudge: 'Find a tenth of the circle and build the rest from it.', aha: '10% is 36 degrees. The others are built from that: half of it, twice, three times.' };
          },
          (r) => {
            const v = r.shuffle([r.pick([55, 60, 65, 70]), r.pick([40, 45, 50]), r.pick([25, 30, 35])]), s = sum(v);
            return { kind: 'choose', from: 'Ola, design', goal: 'Why does a pie not work here?', say: '"What do you use on the train? Tick all that apply." I would like a nice pie of it.', pic: { type: 'bars', items: v, under: ['maps', 'music', 'games'], unit: '%' }, right: 'Together they are more than a whole', wrong: [['A slice for all the other apps is missing', `They make ${s}% already. One more slice makes it worse.`], ['Three slices are too few for a pie', 'Two are enough, if they make a whole.'], ['The largest slice has to come first', 'Tidy, and it would still not fit into one circle.']], nudge: 'Add them up.', aha: `${s}%: people ticked several things. A pie needs everybody in one slice only. Take bars.` };
          },
          (r) => {
            const a = r.pick([36, 40, 45, 60, 72, 90, 120]), k = r.pick([5, 6, 8, 10, 12, 15, 20]), f = 360 / a, v = k * f;
            return { kind: 'pad', from: 'Old report', goal: 'How many people were asked in all?', say: `The slice for tea has ${a} degrees. Next to it somebody wrote: ${k} people.`, pic: { type: 'pie', items: [{ n: a, t: 'tea' }, { n: 360 - a, t: 'the rest' }], unit: '°' }, answer: v, unit: 'people', traps: [[Math.round(k * 100 / a), `That takes ${a} degrees for ${a} per cent.`], [v - k, 'Those are the others. The tea people were asked, too.'], [360, 'Those are the degrees of the circle.']].filter((x) => x[0] !== v), nudge: 'How often does the slice fit into the circle?', aha: `The slice fits ${f} times into the circle, so ${f} × ${k} is ${v}. No per cent needed.` };
          },
        ],
      },
      {
        term: 'Two charts together', idea: 'One chart shows how much there is, the other how it is shared out. Neither gives the amount of one part. You need both: total times share. Test setters love this pair, because each chart alone suggests a wrong answer.',
        formula: 'part = total × share', use: 'Traffic and conversion, revenue and margin, users and platform split.',
        breaks: 'You answered from one chart and never looked at the other. A question about "how many" needs the total, one about "what part" the share.',
        steps: [
          (r) => {
            const small = r.pick([20, 24, 30]), big = r.pick([50, 60, 70]), p = r.pick([50, 60, 70]), q = r.pick([30, 40, 45]), a = small * p / 100, b = big * q / 100; if (b < a * 1.25) return null; const swap = r.chance(0.5), one = [{ n: a, t: `${p}%`, fill: 'rose' }, { n: small - a, t: '', fill: 'sage' }], other = [{ n: b, t: `${q}%`, fill: 'rose' }, { n: big - b, t: '', fill: 'sage' }];
            return { kind: 'trace', from: 'Flower market', goal: 'Tap the larger field of tulips.', say: 'Two farms, seen from above. The part with a number on it is tulips, the rest is grass.', pic: { type: 'split', rows: swap ? [other, one] : [one, other] }, touch: [0, 2], path: [swap ? 0 : 2], miss: `${p}% is the larger share, but of a small farm.`, nudge: 'Do not read. Look.', aha: 'A small share of something big can beat a big share of something small.' };
          },
          (r) => {
            const t = r.sample([200, 300, 400, 500, 600, 800], 3), p = r.sample([10, 20, 25, 30, 40, 50, 60], 3), v = t.map((x, i) => Math.round(x * p[i] / 100)); if (new Set(v).size < 3) return null;
            return { kind: 'fill', from: 'Tea seller', goal: 'How many cups of tea were sold in each town?', say: 'The bars: all hot drinks. Below them: the part that was tea.', pic: { type: 'group', way: 'down', share: [3, 2], pics: [{ type: 'bars', items: t, under: ['Elmby', 'Norden', 'Saltow'] }, { type: 'grid', cells: [p.map((x) => ({ t: `${x}%`, fill: 'sky' })), ['', '', '']], max: 46, touch: true }] }, slots: [3, 4, 5], want: { 3: v[0], 4: v[1], 5: v[2] }, tray: asc([...v, t[0] - v[0], Math.round(t[1] * p[2] / 100), t[2] - v[2]]), reuse: true, no: 'Take the bar above it, and of that the per cent.', nudge: 'What is ten per cent of the bar above?', aha: 'The bar says how much, the per cent says which part. Only together do they make cups.' };
          },
          (r) => {
            const a = r.pick([200, 400, 500]), b = Math.round(a * r.pick([1.2, 1.5, 2, 3])), [p, q] = r.pick([[50, 40], [40, 30], [30, 20], [60, 45], [25, 20], [50, 30]]), x = a * p / 100, y = b * q / 100; if (!whole(x) || !whole(y) || x === y) return null; const up = y > x, more = 'We sell more posters than before', less = 'We sell fewer posters than before';
            return { kind: 'choose', from: 'Mirela, print shop', goal: 'What happened to the posters?', say: `The bars are all our sales. Posters fell from ${p}% of that to ${q}%. Shall we stop printing them?`, pic: { type: 'bars', items: [a, b], under: ['last year', 'this year'] }, right: up ? more : less, wrong: [up ? [less, 'The share fell. But look what it is a share of.'] : [more, 'The shop grew, but not enough to make up for it.'], ['We sell as many posters as before', `${p}% of ${a} is ${x}. And ${q}% of ${b}?`], ['Nobody can tell from these numbers', 'Total times share gives the number, for both years.']], nudge: 'Work out the posters themselves, for both years.', aha: `${x} then, ${y} now. ${up ? 'A smaller slice of a bigger cake can be more cake.' : 'The cake grew, and the slice still got smaller.'}` };
          },
          (r) => {
            const k = r.int(2, 4), m = r.int(2, 5), t = r.pick([100, 200, 300]), p = r.pick([5, 8, 10, 12]); if (k + m === k * m || k === m || p * m > 60) return null;
            return { kind: 'pad', from: 'Phone desk', goal: 'How many times as many phone orders as before?', say: 'Left: all orders, before and now. Right: the part of them that came by phone.', pic: { type: 'group', way: 'across', share: [1, 1], pics: [{ type: 'bars', items: [t, t * k], under: ['before', 'now'] }, { type: 'bars', items: [p, p * m], under: ['before', 'now'], unit: '%' }] }, answer: k * m, unit: 'times', traps: [[k + m, 'You added the two. The larger share is taken from the larger total.'], [m, 'That is the share alone. The total grew as well.'], [k, 'That is the total alone. The share grew as well.']], nudge: 'How many times did each chart grow?', aha: `${k} times the orders, ${m} times the share: ${k} × ${m} = ${k * m}. The phone orders themselves never come up.` };
          },
        ],
      },
      {
        term: 'Stacked bars', idea: 'The whole bar is the total, the pieces are its parts. A piece is worth its own length, not the place where it ends. To read one, find both of its ends and subtract.',
        formula: 'piece = where it ends − where it starts', use: 'Bundle size by module, time per build step, cloud costs by service.',
        breaks: 'Somebody reads the end of a piece as its size, and the parts add up to more than the total. Subtract the start.',
        steps: [
          (r) => {
            const a = r.int(30, 40), b = r.int(12, 17), c = r.int(8, 15), d = r.int(22, 27); if (a + b < c + d + 5) return null; const swap = r.chance(0.5), one = [{ n: a, t: 'novels', fill: 'sky' }, { n: b, t: 'maps', fill: 'butter' }], other = [{ n: c, t: 'novels', fill: 'sky' }, { n: d, t: 'maps', fill: 'butter' }], bad = swap ? 3 : 1;
            return { kind: 'trace', from: 'Second-hand books', goal: 'Which shelf holds more maps? Tap them.', say: 'Two shelves, and all books are equally thick.', pic: { type: 'split', rows: swap ? [other, one] : [one, other] }, touch: [1, 3], path: [swap ? 1 : 3], miss: { [bad]: 'It reaches further because the novels push it. How long is it itself?' }, nudge: 'Where does the piece start?', aha: 'How far a piece reaches says nothing. Its own length is what counts.' };
          },
          (r) => {
            const n = [r.int(12, 30), r.int(10, 30), r.int(12, 30)], e = [n[0], n[0] + n[1], sum(n)], names = ['tea', 'juice', 'water'], i = r.int(1, 2); if (new Set([...n, ...e]).size < 5) return null;
            return { kind: 'pad', from: 'Canteen', goal: `How many glasses of ${names[i]} is that?`, say: `One bar, three pieces. On the scale the tea ends at ${e[0]}, the juice at ${e[1]} and the water at ${e[2]}.`, pic: { type: 'split', parts: n.map((x, k) => ({ n: x, t: names[k], fill: ['sage', 'peach', 'sky'][k] })) }, answer: n[i], unit: 'glasses', traps: [[e[i], 'That is where it ends. Where does it start?'], [e[i - 1], `That is where the ${names[i]} starts.`], ...(i === 1 ? [[e[2], 'That is all three together.']] : [])], nudge: 'A piece has two ends.', aha: `From ${e[i - 1]} to ${e[i]}: ${n[i]}. In a stack you always need both ends of a piece.` };
          },
          (r) => {
            const a = seq(4).map(() => r.int(9, 17)), grown = r.sample(seq(4), r.int(1, 2)).sort((x, y) => x - y), b = a.map((v, i) => v + (grown.includes(i) ? r.int(5, 9) : 0)); if (grown[0] === 3 || (grown.length === 2 && grown[0] === 2)) return null; const L = 'ABCD', hue = ['sky', 'peach', 'sage', 'lilac'], row = (v) => v.map((n, i) => ({ n, t: `${L[i]} ${n}`, fill: hue[i] })), names = grown.map((i) => L[i]).join(' and ');
            return { kind: 'mark', from: 'Tomasz, mobile', goal: 'Mark every piece that grew.', say: 'Our app in MB. Upper bar: last month. Lower bar: now. A is code, B pictures, C fonts, D sound.', pic: { type: 'split', rows: [row(a), row(b)] }, touch: [4, 5, 6, 7], want: grown.map((i) => i + 4), tempting: seq(4).filter((i) => i >= grown[0]).map((i) => i + 4), miss: Object.fromEntries(seq(4).map((i) => [i + 4, grown.includes(i) ? `${a[i]} before, ${b[i]} now.` : i < grown[0] ? `Still ${a[i]}, and still in its place.` : `Still ${a[i]}. Only pushed along by what lies before it.`])), nudge: 'Moved is not the same as grown.', aha: `Only ${names} grew. The pieces behind moved without changing. Blame the length, not the place.` };
          },
          (r) => {
            const x = r.pick(['night orders', 'paper letters', 'cash payments', 'old phones', 'landline calls']);
            return { kind: 'choose', from: 'Haruki, reports', goal: `Where do the ${x} go in the stack?`, say: `Everything together went up, but the ${x} went down. I want people to see that in the stacked bars.`, right: 'At the bottom of every bar', wrong: [['On top, where people look first', 'There they ride on the others, and go up when the others do.'], ['Anywhere, the numbers stay the same', 'The numbers do. But a floating piece is hard to compare.'], ['In the middle, between the others', 'Then they float, with a crooked floor and a crooked ceiling.']], nudge: 'Which piece has the same floor in every bar?', aha: 'Only the bottom piece starts at zero in every bar. Put there what people should compare.' };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Headlines: true numbers that tell a false story, and the one question that takes the air out of each.
(() => {
  const seq = (n) => [...Array(n).keys()], sum = (a) => a.reduce((x, y) => x + y, 0), num = (n) => ODD.num(n), asc = (a) => [...new Set(a)].sort((x, y) => x - y), whole = (x) => Math.abs(x - Math.round(x)) < 1e-9;
  ODD.set({
    id: 'headlines',
    ideas: [
      {
        term: 'The cut axis', idea: 'A bar shows its number by its length. If the chart starts at 80 and not at 0, most of each bar is gone, and what is left exaggerates the difference. Every printed number can be right and the picture still lies.',
        formula: 'true ratio = b ÷ a, not (b − floor) ÷ (a − floor)', use: 'Slides, product pages, and monitoring tools that choose the scale by themselves.',
        breaks: 'The picture shouts and the numbers whisper. Find the lowest number on the axis, then compare the two values yourself.',
        steps: [
          (r) => {
            const a = 5 * r.int(9, 16), b = a + 10, floors = seq(a / 5).map((k) => 5 * k);
            return { kind: 'dial', from: 'The editor', goal: 'Raise the floor until our bar looks twice as tall.', say: `We have ${b} points, they have ${a}. That looks boring. Cut something off at the bottom.`, frames: floors.map((f) => ({ type: 'group', way: 'down', share: [1, 5], pics: [{ type: 'text', t: `The chart starts at ${f}`, size: 16 }, { type: 'bars', hide: true, max: (b - f) * 1.12, items: [{ n: a - f, t: `they ${a}`, fill: 'sky' }, { n: b - f, t: `we ${b}`, fill: 'butter' }] }] })), start: 0, want: (a - 10) / 5, low: 'Not twice as tall yet. Cut off more.', high: 'Now it is three times as tall. Even the editor blushes.', nudge: 'How much of each bar is left above the floor?', aha: `With the floor at ${a - 10}, 20 stands next to 10. No number was changed, only the length.` };
          },
          (r) => {
            const a = r.pick([20, 40, 60, 80]), p = r.pick([5, 10, 15, 20, 25]), d = a * p / 100, b = a + d, f = a - d / 2; if (!whole(d / 2) || d === p) return null; const slip = Math.round(d / b * 100);
            return { kind: 'pad', from: 'Phone advert', goal: 'How many per cent more is it really?', say: `"Look how much longer it lasts." In hours. The small print says that the chart starts at ${f}.`, pic: { type: 'bars', hide: true, max: (b - f) * 1.12, items: [{ n: a - f, t: `old ${a}`, fill: 'sky' }, { n: b - f, t: `new ${b}`, fill: 'butter' }] }, answer: p, unit: '%', traps: [[200, 'So it looks: three times as tall. Read the numbers under the bars.'], [d, 'That is hours. What part of the old one is it?'], ...(slip !== p && slip !== d ? [[slip, 'Measured against the new one. Start from the old one.']] : [])], nudge: 'Forget the bars. Two numbers are printed.', aha: `${a} to ${b} is ${p}% more. The bar looks three times as tall because its lower part is missing.` };
          },
          (r) => {
            const v = r.pick([200, 300, 400, 600]), p = r.pick([2, 3, 4, 6]), d = v * p / 100, g = d / 4; if (!whole(g)) return null; const t = seq(5).map((k) => v + k * g);
            return { kind: 'choose', from: 'Night shift', goal: 'What do you answer?', say: 'Response time, day by day, in ms. It is five times what it was on day one. Do we roll back?', pic: { type: 'bars', hide: true, items: t.map((x, k) => ({ n: (k + 1) * g, t: String(x), fill: 'peach' })) }, right: `It is ${p}% slower than on day one`, wrong: [['Yes, it is five times as slow as before', `Read the numbers: ${v} and ${v + d}.`], [`It is ${d}% slower than on day one`, `${d} is milliseconds, not per cent.`], ['It has not changed at all', `It has: ${d} ms more.`]], nudge: 'What is the number under the first bar? And under the last?', aha: `${v} to ${v + d} ms. Tools that pick their own scale turn a pebble into a mountain.` };
          },
          (r) => {
            const bars = r.sample(['bars: sales per shop', 'bars: votes per party', 'bars: rain per month', 'bars: price of two phones'], 3), lines = r.sample(['line: a fever over days', 'line: air pressure', 'line: a body weight', 'line: price of gold'], 3), list = r.shuffle([...bars, ...lines]), isBar = (t) => t.startsWith('bars');
            return { kind: 'mark', from: 'Annika, data team', goal: 'Mark the charts that have to start at zero.', say: 'I would like a rule for the whole team, not a fight for every chart.', pic: { type: 'grid', cells: [0, 2, 4].map((i) => [list[i], list[i + 1]]), wide: 156, max: 56 }, want: list.flatMap((t, i) => (isBar(t) ? [i] : [])), tempting: seq(6), miss: Object.fromEntries(list.map((t, i) => [i, isBar(t) ? 'A bar is read by its length. Cut it, and the length lies.' : 'Read by its ups and downs. From zero it would look flat.'])), nudge: 'Do you read the length of it, or the ups and downs?', aha: 'Lengths start at zero. A line may start higher, as long as the axis says so.' };
          },
        ],
      },
      {
        term: 'Per cent of what', idea: 'A per cent is a part of a whole, and the whole is named after the word "of". Change the whole and the same people make another number. "Half of the cats sleep" and "half of the sleepers are cats" are two different claims.',
        formula: 'per cent = part ÷ the whole after "of"', use: 'Error shares, conversion of conversion, market shares: always finish the sentence "per cent of ...".',
        breaks: 'Two people quote different per cents for the same thing and both can prove it. Ask each for the whole.',
        steps: [
          (r) => {
            const a = r.int(2, 4), b = r.int(1, 3), c = r.int(1, 3), d = 8 - a - b - c; if (d < 1 || b === c) return null; const byCat = r.chance(0.5), n = byCat ? a + b : a + c, p = 100 * a / n; if (!whole(p)) return null;
            const list = r.shuffle([...Array(a).fill(['cat', 'asleep']), ...Array(b).fill(['cat', 'awake']), ...Array(c).fill(['dog', 'asleep']), ...Array(d).fill(['dog', 'awake'])]), inside = (x) => (byCat ? x[0] === 'cat' : x[1] === 'asleep'), ids = seq(8).filter((i) => inside(list[i])), out = seq(8).filter((i) => !inside(list[i]));
            return { kind: 'trace', from: 'Animal shelter', goal: 'Tap all the animals that this per cent is counted from.', say: byCat ? `"${p}% of the cats are asleep."` : `"${p}% of the sleeping animals are cats."`, pic: { type: 'grid', cells: [0, 4].map((k) => list.slice(k, k + 4).map(([art, t]) => ({ art, t }))) }, path: [ids], tempting: out[0], miss: Object.fromEntries(out.map((i) => [i, byCat ? 'A dog. The sentence looks at cats only.' : 'Wide awake. The sentence looks at the sleepers only.'])), no: 'Look at who the sentence is about.', nudge: 'Read the words after "of the" once more.', aha: `${n} animals are the whole, and ${a} of them make the ${p}%. The word after "of" names the whole.` };
          },
          (r) => {
            const n = r.pick([200, 300, 400, 500]), p = r.pick([20, 30, 40, 60]), q = r.pick([10, 20, 25, 50]), c = n * p / 100, v = c * q / 100; if (!whole(v) || p === q || n * q / 100 === c) return null;
            return { kind: 'pad', from: 'Factory gate', goal: 'How many people have an electric bike?', say: `${n} people work here. ${p}% of them cycle to work. ${q}% of the cyclists have an electric bike.`, answer: v, unit: 'people', traps: [[n * q / 100, `That is ${q}% of everybody. It said: of the cyclists.`], [c, 'Those are all the cyclists.'], [n * (p + q) / 100, 'Per cents of two different things do not add up.']], nudge: 'Who is the whole in the last sentence?', aha: `${c} cyclists, and ${q}% of those: ${v}. Each per cent has its own whole.` };
          },
          (r) => {
            const [claim, right, tempt] = r.pick([
              ['"9 of 10 crashes happen on Android. So the Android app is the bad one."', 'What part of our users is on Android?', 'Which Android version crashes most often?'],
              ['"8 of 10 late parcels went by van. So the vans are slow."', 'What part of all parcels goes by van?', 'Which of the vans is late most often?'],
              ['"7 of 10 complaints come from the city. City people like to complain."', 'What part of our customers lives there?', 'Which city sends us the most complaints?'],
              ['"6 of 10 broken cups were blue. So blue cups break more easily."', 'What part of all cups is blue?', 'Who broke most of the blue cups?'],
              ['"9 of 10 wrong orders came in by phone. So people on the phone are careless."', 'What part of all orders comes by phone?', 'Who was on the phone most of the time?'],
            ]);
            return { kind: 'choose', from: 'Weekly report', goal: 'What do you have to know before you believe it?', say: claim, right, wrong: [[tempt, 'Good later on. First: is that part larger than its fair part?'], ['How many cases were there altogether?', 'Ten or a thousand: you still could not say whether the part is large.'], ['Was it the same thing last month?', 'Then the claim would be as shaky last month.']], nudge: 'Suppose nearly everything was like that anyway.', aha: 'A part of the trouble means little until you know the part of everything.' };
          },
          (r) => {
            const x = r.pick([6, 8, 9, 10, 12, 15, 18]), p = r.pick([20, 25, 30, 40, 50, 60, 75]), q = r.pick([20, 25, 30, 40, 50, 60, 75]), a = x * 100 / p, b = x * 100 / q; if (p === q || !whole(a) || !whole(b) || a > 80 || b > 80) return null; const all = Math.round(x / (a + b - x) * 100);
            return { kind: 'fill', from: 'Radek, triage', goal: 'The same tickets in two sentences. Fill in both per cents.', say: 'Left ring: all bugs. Right ring: everything about the cart.', pic: { type: 'group', way: 'down', share: [5, 4], pics: [{ type: 'venn', sets: ['bugs', 'cart'], labels: { A: a - x, AB: x, B: b - x } }, { type: 'table', cols: ['', 'per cent'], rows: [['of the bugs are in the cart', ''], ['of the cart tickets are bugs', '']], wide: [0.72, 0.28], touch: true }] }, slots: [1, 3], want: { 1: p, 3: q }, tray: asc([p, q, all, 100 - p, 100 - q]), reuse: true, no: 'The middle is the part. The whole is one full ring, middle included.', nudge: 'Which ring is named after "of the"?', aha: `The same ${x} tickets: ${p}% of the bugs, ${q}% of the cart. Pick the whole, and you pick the headline.` };
          },
        ],
      },
      {
        term: 'What the average hides', idea: 'The average spreads everything out evenly, as if there were no differences. One very large number pulls it up. Line everybody up and take the one in the middle, the median: it does not care how large the largest is.',
        formula: 'median: as many below as above', use: 'Salaries, loading times, house prices. For waiting times ask for the slowest one in twenty as well.',
        breaks: 'Hardly anybody looks like the average. Ask for the smallest, the middle and the largest value, or for a chart of all of them.',
        steps: [
          (r) => {
            const v = seq(5).map(() => r.int(23, 30)), boss = r.int(90, 115), t = sum(v) + boss, m = t / 6; if (!whole(m) || m < Math.max(...v) + 4) return null;
            return { kind: 'mark', from: 'Job advert', goal: 'Mark everybody who gets less than that average.', say: `"On average our people earn ${m} thousand a year."`, pic: { type: 'bars', items: [...v, boss], under: ['cook', 'cook', 'waiter', 'waiter', 'porter', 'owner'], line: m, lineText: 'average' }, want: seq(5), tempting: seq(5).filter((i) => v[i] < 27).slice(0, 3), miss: { 5: 'This is the one who lifts the line.', ...Object.fromEntries(seq(5).map((i) => [i, `${v[i]} is below ${m} as well.`])) }, nudge: 'Compare each bar with the dashed line.', aha: 'Five of six are below it. One big number has pulled the average up and away from everybody.' };
          },
          (r) => {
            const v = r.sample(seq(12).map((k) => 60 + 3 * k), 6), top = r.int(23, 29) * 10, all = r.shuffle([...v, top]), m = sum(all) / 7, order = seq(7).sort((a, b) => all[a] - all[b]).slice(0, 4), mid = all[order[3]]; if (!whole(m) || m <= [...v].sort((a, b) => a - b)[5]) return null;
            return { kind: 'trace', from: 'Street of seven', goal: 'Tap from the lowest rent upwards. Stop at the middle one.', say: 'Seven flats, and one of them has a pool on the roof.', pic: { type: 'bars', items: all, under: ['A', 'B', 'C', 'D', 'E', 'F', 'G'] }, path: order, count: true, no: 'A lower one is still left.', nudge: 'Three below, three above. How many taps is that?', aha: `${mid} is in the middle: three pay less, three pay more. The average says ${m}, thanks to one pool.` };
          },
          (r) => {
            const a = r.int(28, 42), b = r.int(6, 10), c = r.int(2, 4), n = 2 * a + 2 * b + c;
            return { kind: 'choose', from: 'Web shop', goal: 'What should you expect for your own parcel?', say: '"Three days on average." The chart shows how many parcels took 1, 2, 3, 4 or 5 days.', pic: { type: 'bars', items: [a, b, c, b, a], under: ['1 day', '2', '3', '4', '5 days'] }, right: '1 day or 5 days, most likely', wrong: [['About 3 days, give or take a little', `Look at the bar above 3: only ${c} parcels.`], ['3 days at the very most', `${a + b} parcels took longer than that.`], ['Nobody can say anything about it', 'The chart shows very well where the parcels pile up.']], nudge: 'How many parcels really took 3 days?', aha: `Only ${c} of ${n} took 3 days. The average sits in the hole between two hills.` };
          },
          (r) => {
            const n = r.int(4, 6), m = r.int(20, 40), k = r.int(3, 9), boss = m + k * (n - 1), v = m - k, slip = (n * m - boss) / n; if (v < 5) return null;
            return { kind: 'pad', from: 'Card table', goal: 'What is the average of those who stay?', say: `${n} people, ${m} coins each on average. The one with ${boss} coins goes home.`, pic: { type: 'row', items: seq(n).map((i) => ({ person: 7 * i + n, t: i === n - 1 ? String(boss) : '?' })) }, answer: v, unit: 'coins', traps: [[m, 'Somebody with a lot of coins left. That moves it.'], ...(whole(slip * 100) ? [[Math.round(slip * 100) / 100, `Only ${n - 1} are left to share the rest.`]] : []), [n * m - boss, 'Those are all the coins still on the table.']], nudge: 'How far above the average was the one who left?', aha: `${boss} was ${boss - m} above. Shared out among ${n - 1} people, that is ${k} less for each: ${v}.` };
          },
        ],
      },
      {
        term: 'Margin of error', idea: 'Ask a few people and luck decides a good part of the answer. The wobble shrinks with the root of the number asked: about 100 divided by the root of n, in points, either way. Four times as many people halve it.',
        formula: 'wobble ≈ 100 ÷ √n points', use: 'Polls, star ratings, A/B tests, and "three users have told me".',
        breaks: 'The result changes when somebody asks again. Look for the number of people first, the per cent second.',
        steps: [
          (r) => {
            const list = r.shuffle(seq(16).map((k) => seq(4).map((b) => (k >> b & 1 ? 'Y' : 'N')).join(''))), yes = (t) => [...t].filter((x) => x === 'Y').length;
            return { kind: 'mark', from: 'Local paper', goal: 'Mark every result with at least 3 times Y.', say: 'Four people toss a coin for their answer: Y or N. These are all 16 ways it can go.', pic: { type: 'grid', cells: [0, 4, 8, 12].map((k) => list.slice(k, k + 4)), wide: 76, max: 48 }, want: seq(16).filter((i) => yes(list[i]) >= 3), tempting: seq(16).filter((i) => yes(list[i]) === 3), miss: Object.fromEntries(list.map((t, i) => [i, `Count the Y: ${yes(t)}.`])), nudge: 'At least 3. So what about 4?', aha: '5 of 16. Out of pure luck, about one time in three, the paper can print "3 in 4 say yes".' };
          },
          (r) => {
            const list = [[16, 25], [25, 20], [100, 10], [400, 5], [625, 4], [2500, 2], [10000, 1]], i = r.int(1, 5), [n, w] = list[i];
            return { kind: 'dial', from: 'Call centre', goal: 'Ask as few people as you can.', say: `The result wobbles by about 100 ÷ √people, up and down. I can live with ${w} points, not with more.`, frames: list.map(([k, m]) => ({ type: 'group', way: 'down', share: [1, 2], pics: [{ type: 'text', t: `${num(k)} people asked`, size: 18 }, { type: 'numline', min: 20, max: 80, step: 5, every: 10, dots: [{ n: 50, t: 'result' }], span: [50 - m, 50 + m] }] })), start: 0, want: i, low: 'It still wobbles too much.', high: 'Steady enough, but fewer people would do.', nudge: 'Which root do you have to divide by?', aha: `${num(n)} people: 100 ÷ ${Math.sqrt(n)} is ${w}. Half the wobble costs four times the calls.` };
          },
          (r) => {
            const names = r.shuffle(['Blue Door', 'Nine Cups', 'Old Mill', 'Corner']), many = r.int(600, 1900), n = [r.int(2, 4), r.int(5, 9), many, r.int(12, 30)], s = ['5.0', '4.9', r.pick(['4.6', '4.7', '4.5']), r.pick(['4.2', '4.1', '4.3'])], swap = r.chance(0.5), rows = seq(4).map((i) => [names[i], s[i], swap && i > 1 ? n[5 - i] : n[i]]), k = swap ? 3 : 2;
            return { kind: 'trace', from: 'Café guide', goal: 'Whose stars will hardly move next month?', say: 'Sorted by stars. Each of the four will get ten more reviews.', pic: { type: 'table', cols: ['Café', 'stars', 'reviews'], rows }, touch: [0, 3, 6, 9], path: [k * 3], tempting: 0, miss: Object.fromEntries(seq(4).filter((i) => i !== k).map((i) => [i * 3, `${rows[i][2]} reviews so far. Ten more can still move that a lot.`])), nudge: 'Ten new reviews next to how many old ones?', aha: `${num(many)} reviews hold the ${rows[k][1]} in place. The top of a sorted list is often a handful of friends.` };
          },
          (r) => {
            const k = r.pick([20, 25, 30, 40]), m = r.pick([40, 50, 60]), w = r.pick([10, 12, 15]), c = r.pick(['Green', 'Orange', 'Purple']);
            return { kind: 'choose', from: 'Aylin, growth', goal: 'What do you do with the winner?', say: `We tried ${k} button colours on ${m} people each. ${c} beat the old one by ${w}%. The others did not.`, right: `Test ${c.toLowerCase()} again, on many more`, wrong: [[`Ship ${c.toLowerCase()} today, it clearly won the race`, `With ${k} tries, luck alone crowns somebody.`], [`Try ${k} more colours, to be on the safe side`, 'More tickets in the lottery, more lucky winners.'], [`Forget ${c.toLowerCase()} for good, it was luck`, 'Perhaps. The test was too small to say that, too.']], nudge: `Toss ${k} coins a few times each. Will one of them look special?`, aha: `${k} small tests are ${k} chances to be fooled. One large test on the winner settles it.` };
          },
        ],
      },
      {
        term: 'Growth from a small base', idea: 'A per cent of almost nothing is almost nothing. From 1 to 3 is up 200 per cent and still only two more. Small things grow fast in per cent because the start is so small, and slow down when they get big.',
        formula: 'gain = start × growth', use: 'New markets, new features, a rare side effect that "doubled". Ask for the start and the gain.',
        breaks: 'A huge per cent, and nobody mentions the numbers behind it. That silence is the answer more often than not.',
        steps: [
          (r) => {
            const s = [r.int(1, 3), r.int(4, 9), r.pick([20, 40, 60]), r.pick([200, 400, 500]), r.pick([2000, 4000])], p = [200, 100, 50, 10, 5], use = r.sample(seq(5), 4).sort((a, b) => a - b), end = s.map((x, i) => Math.round(x * (1 + p[i] / 100)));
            return { kind: 'pair', from: 'Newsagent', goal: 'Which numbers are behind each headline?', say: 'Four towns count their cafés. Four papers print a per cent.', pairs: use.map((i) => [`up ${p[i]}%`, `from ${num(s[i])} to ${num(end[i])} cafés`, `${num(end[i] - s[i])} more, on top of ${num(s[i])}.`]), nudge: 'How many came on top, compared with how many there were?', aha: 'The loudest headline has the smallest numbers behind it.' };
          },
          (r) => {
            const s = r.int(3, 9), p = r.pick([200, 300, 400, 500]), v = s * (1 + p / 100);
            return { kind: 'pad', from: 'Village paper', goal: 'How many storks are there now?', say: `"Storks up ${p}%." Last year there were ${s}.`, pic: { type: 'row', items: [{ art: 'bird', t: `last year ${s}` }, { art: 'bird', t: 'now ?' }], max: 110 }, answer: v, unit: 'storks', traps: [[s * p / 100, 'That is what came on top. The old ones are still there.'], [s + p / 100, `${p}% is not ${p / 100} storks.`], [s + p, 'That adds storks and per cent.']], nudge: 'How many would it be after "up 100%"?', aha: `${s} and ${p}% on top: ${v}. Up 100% is double, up 200% is three times.` };
          },
          (r) => {
            const names = r.shuffle(['Elmby', 'Norden', 'Saltow', 'Quill']), rows = r.shuffle([[r.pick([10, 20, 30]), 100], [r.pick([40, 50, 60]), r.pick([50, 60])], [r.pick([800, 900, 1200]), r.pick([10, 15])], [r.pick([200, 300]), 20]]), g = rows.map(([b, p]) => b * p / 100), best = g.indexOf(Math.max(...g)), loud = rows.findIndex((x) => x[1] === 100); if (!g.every(whole)) return null;
            return { kind: 'trace', from: 'Cycling club', goal: 'Where did the most new cyclists turn up?', say: 'Four towns and their cyclists. We want to send a cake to the best one.', pic: { type: 'table', cols: ['Town', 'last year', 'growth'], rows: rows.map(([b, p], i) => [names[i], b, `+${p}%`]) }, touch: [0, 3, 6, 9], path: [best * 3], tempting: loud * 3, miss: Object.fromEntries(seq(4).filter((i) => i !== best).map((i) => [i * 3, `${rows[i][1]}% of ${rows[i][0]} is ${g[i]}. Another town did better.`])), nudge: 'New cyclists, not per cent. What is the per cent taken from?', aha: `${names[best]} has ${g[best]} new cyclists, ${names[loud]} with its 100% has ${g[loud]}.` };
          },
          (r) => {
            const s = r.int(3, 8), now = 4 * s, w = r.pick([10, 20]), k = Math.round(now * 1.024), m = Math.round(now * 1.048576), small = `about ${k} thousand`, big = `about ${m} million`;
            return { kind: 'choose', from: 'Wren, founder', goal: `How many users does the plan promise after ${w} more weeks?`, say: `${s} users, then ${2 * s}, then ${now}. We double every week. The plan: keep that up for ${w} weeks.`, right: w === 10 ? small : big, wrong: [[`about ${num(now * 2 * w)}`, `That is ${now} × 2 × ${w}. Doubling builds on what is already doubled.`], [`about ${num(now + now * w)}`, `That adds ${now} every week.`], w === 10 ? [big, 'That takes twenty weeks.'] : [small, 'That is after ten weeks. There are ten more.']], nudge: 'Ten doublings: 2, 4, 8, 16 ... where does that end?', aha: `Ten doublings are about a thousand times${w === 20 ? ', twenty a million' : ''}. Nothing small keeps that up for long.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Surveys: who was counted twice, who was not asked, and where the last per cent went.
(() => {
  const seq = (n) => [...Array(n).keys()], sum = (a) => a.reduce((x, y) => x + y, 0), num = (n) => ODD.num(n), asc = (a) => [...new Set(a)].sort((x, y) => x - y), whole = (x) => Math.abs(x - Math.round(x)) < 1e-9, round = (x) => Math.floor(x + 0.5);
  const table = (cols, rows, wide) => ({ type: 'table', cols, rows, ...(wide ? { wide } : {}) });
  // The smallest crowd in which yes is printed as p per cent and no as the rest of the hundred.
  const crowd = (p) => { for (let n = 2; n < 101; n++) for (let k = 1; k < n; k++) if (round(100 * k / n) === p && round(100 * (n - k) / n) === 100 - p) return [k, n]; return [p, 100]; };
  ODD.set({
    id: 'surveys',
    ideas: [
      {
        term: 'Counting those in both', idea: 'Add up two groups, and everybody who is in both has been counted twice. So take them off once. Read the other way round: if the two groups together are more than all people, the surplus must be in both.',
        formula: 'A or B = A + B − both', use: 'Users on phone and web, tests that cover the same lines, customers on two mailing lists.',
        breaks: 'Your groups add up to more people than were in the room. Ask who raised a hand twice, and who did not raise one at all.',
        steps: [
          (r) => {
            const both = r.int(2, 3), t = r.int(1, 3), c = 7 - both - t; if (c < 1) return null; const list = r.shuffle([...Array(both).fill('T C'), ...Array(t).fill('T'), ...Array(c).fill('C')]), faces = r.sample(seq(90), 7), h = 7 + both;
            return { kind: 'mark', from: 'Host', goal: 'Mark everybody who was counted twice.', say: `Hands up for tea: ${both + t}. For cake: ${both + c}. That makes ${h}, but I see only 7 people.`, pic: { type: 'row', items: list.map((x, i) => ({ person: faces[i], t: x })) }, want: seq(7).filter((i) => list[i] === 'T C'), tempting: seq(7).filter((i) => list[i] !== 'C'), miss: Object.fromEntries(list.map((x, i) => [i, x === 'T C' ? 'One hand for tea, one for cake.' : x === 'T' ? 'Only tea. One hand.' : 'Only cake. One hand.'])), nudge: 'T is a hand for tea, C one for cake.', aha: `${h} hands, 7 people. The ${both} too many belong to those who want both.` };
          },
          (r) => {
            const n = r.pick([20, 25, 30, 40, 50]), a = r.int(Math.round(n * 0.5), n - 3), b = r.int(Math.round(n * 0.4), n - 3), v = a + b - n; if (v < 3 || a === b || [n - a, n - b, Math.abs(a - b)].includes(v)) return null;
            return { kind: 'pad', from: 'Vet', goal: 'How many have both?', say: `${n} neighbours, and each has a cat, a dog or both. ${a} have a cat, ${b} have a dog.`, pic: { type: 'venn', sets: ['cat', 'dog'], labels: { AB: '?' } }, answer: v, unit: 'people', traps: [[a + b, 'More than there are neighbours. Somebody is in there twice.'], [n - a, 'Those have only a dog.'], [n - b, 'Those have only a cat.'], [Math.abs(a - b), 'That is the difference of the two groups.']], nudge: 'Add the two groups. Why is it too much?', aha: `${a} + ${b} is ${a + b}, which is ${v} too many for ${n}. Those ${v} were counted twice.` };
          },
          (r) => {
            const x = r.int(4, 12), oa = r.int(6, 20), ob = r.int(5, 18), out = r.int(3, 9), a = oa + x, b = ob + x, n = oa + ob + x + out; if (new Set([x, oa, ob, out, a, b]).size < 6) return null;
            return { kind: 'fill', from: 'Marisol, product', goal: 'Put everybody in the right place.', say: `${n} people asked. ${a} use the app, ${b} use the website, ${x} use both.`, pic: { type: 'venn', sets: ['app', 'website'], labels: { A: '', B: '', AB: '', out: '' } }, slots: ['A', 'AB', 'B', 'out'], want: { A: oa, AB: x, B: ob, out }, tray: asc([x, oa, ob, out, a, b]), reuse: true, miss: { A: `The app alone. ${a} includes those who use both.`, AB: 'The place where the rings overlap: both.', B: `The website alone. ${b} includes those who use both.`, out: 'Everybody who is in neither ring.' }, no: 'App alone, both, website alone, neither: which place is it?', nudge: 'Which of the numbers belongs to one place only?', aha: `${out} use neither, and no sentence told you. Take the middle first, the rest falls into place.` };
          },
          (r) => {
            const p = 5 * r.int(11, 18), q = 5 * r.int(10, 17), v = p + q - 100, prod = round(p * q / 100); if (v < 10 || p === q || v === prod || v === Math.abs(p - q)) return null;
            return { kind: 'pad', from: 'Phone survey', goal: 'What is the smallest per cent that must use both?', say: `${p}% use maps, ${q}% use music. That is all we know.`, pic: { type: 'split', total: 100, rows: [[{ n: p, t: 'maps', fill: 'sky' }, { n: 100 - p, t: '', fill: 'paper' }], [{ n: 100 - q, t: '', fill: 'paper' }, { n: q, t: 'music', fill: 'butter' }]] }, answer: v, unit: '%', traps: [[prod, 'Only if the two had nothing to do with each other. Nobody said so.'], [Math.min(p, q), 'That is the most it can be.'], [Math.abs(p - q), 'That is how far the two are apart.']], nudge: 'The bars are pushed as far apart as they go. What is left?', aha: `${p} + ${q} − 100 = ${v}. What goes over a hundred has to sit in both.` };
          },
        ],
      },
      {
        term: 'Two-way tables', idea: 'One question makes the rows, another the columns, and every person lands in one box. The edges count each question alone. For a per cent you choose the whole: the row, the column or everybody. The box stays the same.',
        formula: 'share of a row = box ÷ end of that row', use: 'Platform by plan, bug by team, spam or not against flagged or not.',
        breaks: 'A per cent looks odd. Say it aloud with "of all those who ..." and check that you divided by exactly those.',
        steps: [
          (r) => {
            const box = [1, 2, 4, 5], age = ['under 30', '30 or over'], act = ['dances', 'sits'], n = Object.fromEntries(box.map((i) => [i, r.int(2, 9)])), path = r.sample(box, 3), tell = (i) => `${i < 3 ? 'Under 30' : '30 or over'}, and ${i % 3 === 1 ? 'dances' : 'sits'}.`, looks = seq(4).map((k) => ({ labels: Object.fromEntries(box.map((i) => [i, n[i] + (path.slice(0, k).includes(i) ? 1 : 0)])) }));
            return { kind: 'trace', from: 'Wedding planner', goal: 'Which box does each new guest go into?', say: `First guest: ${tell(path[0])}`, asks: [`First guest: ${tell(path[0])}`, `Next: ${tell(path[1])}`, `Last one: ${tell(path[2])}`], pic: table(['', ...act], [[age[0], n[1], n[2]], [age[1], n[4], n[5]]], [0.4, 0.3, 0.3]), touch: box, path, looks, whys: path.map((i) => `The row "${age[i < 3 ? 0 : 1]}", the column "${act[i % 3 - 1]}".`), nudge: 'The age picks the row, the feet pick the column.', aha: 'Every guest answers two questions and lands in one box. Nobody is counted twice.' };
          },
          (r) => {
            const n = 10 * r.int(6, 12), k = r.int(15, 35), f = r.int(16, 34), x = r.int(4, 12), v = [k, f, x, f - x]; if (new Set([...v, k - x]).size < 5 || n - k - f + x < 6 || x > k - 4 || x > f - 4) return null;
            return { kind: 'fill', from: 'Caterer', goal: 'Put the numbers from the note into the table.', say: `${n} guests, ${k} of them kids. ${f} took the fish, and ${x} of those were kids.`, pic: table(['', 'fish', 'no fish', 'all'], [['adults', '', n - k - f + x, n - k], ['kids', '', k - x, ''], ['all', '', n - f, n]]), slots: [7, 9, 5, 1], want: { 7: k, 9: f, 5: x, 1: f - x }, tray: asc([...v, k + f, f + x]), reuse: true, miss: { 7: 'All the kids: end of the kids row.', 9: 'All who took fish: end of the fish column.', 5: `"${x} of those": kids with fish.`, 1: 'The adults with fish are left over from the column.' }, no: 'Which row and which column does the note talk about?', nudge: '"Of those": who are those?', aha: `"${x} of those" stays inside the fish column. The other ${f - x} fish went to adults.` };
          },
          (r) => {
            const m = [[r.int(12, 40), r.int(12, 40)], [r.int(12, 40), r.int(12, 40)]], row = r.int(0, 1), col = r.int(0, 1), byRow = r.chance(0.5), shift = ['night', 'day'][row], way = ['bus', 'car'][col], cell = row * 4 + 1 + col, whole1 = row * 4 + 3, whole2 = 8 + 1 + col, all = sum(m.flat());
            return { kind: 'trace', from: 'Hospital car park', goal: 'Tap the two numbers you divide: first the part, then the whole.', say: byRow ? `What share of the ${shift} shift comes by ${way}?` : `What share of those who come by ${way} is on the ${shift} shift?`, pic: table(['', 'bus', 'car', 'all'], [['night', ...m[0], sum(m[0])], ['day', ...m[1], sum(m[1])], ['all', m[0][0] + m[1][0], m[0][1] + m[1][1], all]]), touch: [1, 2, 3, 5, 6, 7, 9, 10, 11], path: [cell, byRow ? whole1 : whole2], whys: [`The part: ${shift} shift and ${way} at the same time.`, byRow ? `The whole is everybody on the ${shift} shift.` : `The whole is everybody who comes by ${way}.`], nudge: 'What stands after "share of"? That is the whole.', aha: `${m[row][col]} out of ${byRow ? sum(m[row]) : m[0][col] + m[1][col]}. Turn the question round and the part stays, but the whole changes.` };
          },
          (r) => {
            const f = r.pick([10, 20, 40]), c = r.pick([0.8, 0.9]), e = r.pick([0.05, 0.1]), hit = f * c, fa = (1000 - f) * e; if (!whole(hit) || !whole(fa)) return null; const h = Math.round(hit), a = Math.round(fa), v = Math.round(100 * h / (h + a)), wrong = [[c * 100, 'That is how many frauds ring. You want how many rings are fraud.'], [100 - e * 100, 'That is how many honest payments stay quiet.'], [f / 10, 'That is the share of fraud in all payments, rung or not.'], [e * 100, 'That is how many honest payments ring by mistake.']].map(([n, w]) => [Math.round(n), w]).filter((x, i, l) => x[0] !== v && l.findIndex((y) => y[0] === x[0]) === i);
            return { kind: 'choose', from: 'Zsofia, payments', goal: 'How many per cent of the alarms are real fraud?', say: `Our alarm catches ${c * 10} of 10 frauds. So when it rings, we block the card.`, pic: table(['', 'rings', 'quiet', 'all'], [['fraud', h, f - h, f], ['honest', a, 1000 - f - a, 1000 - f]]), unit: '%', right: v, wrong, nudge: 'Look only at the payments that rang.', aha: `${h} real ones among ${h + a} alarms. When something is rare, even a good alarm is mostly wrong.` };
          },
        ],
      },
      {
        term: 'Groups of unequal weight', idea: 'When groups differ in size, their results do not count the same. Turn each per cent back into people, add the people up, divide by all. The result lies between the two, nearer to the larger group.',
        formula: '(n₁ × p₁ + n₂ × p₂) ÷ (n₁ + n₂)', use: 'Ratings from several shops, speed over a mix of phones, grades with credit points.',
        breaks: 'You took the middle between two averages. That is only right when both groups have the same size.',
        steps: [
          (r) => {
            const n = r.int(3, 5), h = r.int(1, n - 1), lo = r.pick([10, 20]), hi = lo + 10 * n, v = lo + 10 * h; if (2 * h === n) return null; const items = [...Array(n - h).fill(lo), ...Array(h).fill(hi)].map((t) => ({ art: 'jug', t: `${t}°`, fill: t === lo ? 'sky' : 'rose' }));
            return { kind: 'dial', from: 'Bathhouse', goal: 'Pour all the jugs together. How warm is the water?', say: 'All jugs hold the same amount. Turn to the temperature of the tub.', pic: { type: 'row', items }, ticks: seq(2 * n + 1).map((k) => `${lo + 5 * k}°`), start: n, want: 2 * h, low: 'Warmer than that. Count the hot jugs.', high: 'Colder than that. Count the cold jugs.', nudge: 'Which kind of jug is there more of?', aha: `${h} of ${n} jugs ${h === 1 ? 'is' : 'are'} hot, so it goes ${h} of ${n} steps from ${lo}° up to ${hi}°: ${v}°.` };
          },
          (r) => {
            const a = r.pick([10, 20, 30]), b = a * r.pick([2, 3, 4]), [p, q] = r.sample([20, 30, 40, 50, 60, 70, 80, 90], 2), x = a * p / 100, y = b * q / 100, v = 100 * (x + y) / (a + b); if (!whole(x) || !whole(y) || !whole(v) || Math.abs(p - q) < 20 || x + y === Math.round(v)) return null;
            return { kind: 'pad', from: 'Head office', goal: 'How many per cent of all answers say "happy"?', say: 'Two offices, one question: are you happy here?', pic: table(['Office', 'answers', 'happy'], [['Cork', a, `${p}%`], ['Lima', b, `${q}%`]]), answer: Math.round(v), unit: '%', traps: [[(p + q) / 2, 'That is the middle. But one office sent far more answers.'], [x + y, 'That is happy people, not per cent.']], nudge: 'How many happy people sit in each office?', aha: `${x} and ${y} happy people out of ${a + b}. Count the people first, then divide.` };
          },
          (r) => {
            const v = r.pick([70, 80, 90]), w = r.pick([30, 40, 50, 60]), a = r.pick([60, 70, 80, 90]), b = r.pick([10, 20, 30, 40]), raw = (v * a + (100 - v) * b) / 100, t = (w * a + (100 - w) * b) / 100, mid = (a + b) / 2;
            const wrong = [[raw, 'That is the poll as it came in, with too many young people in it.'], ...(mid === t ? [] : [[mid, 'That makes young and old two equal halves. They are not.']]), [a, 'That would be a town without old people.'], [b, 'That would be a town without young people.']]; if (!whole(raw) || !whole(t) || new Set([t, ...wrong.map((x) => x[0])]).size !== wrong.length + 1) return null;
            return { kind: 'choose', from: 'Noa, city hall', goal: 'How many per cent of the whole town would say yes?', say: `In our poll ${v} of 100 people were young. In the town it is ${w} of 100. Young people: ${a}% yes. Old people: ${b}% yes.`, unit: '%', right: t, wrong, nudge: 'Picture 100 people from the town, not from the poll.', aha: `${w} young at ${a}% and ${100 - w} old at ${b}%: ${t}. Each group gets the size it has outside.` };
          },
          (r) => {
            const b = r.pick([40, 50, 60]), a = b + r.pick([20, 25, 30, 40]), n = r.pick([40, 50, 60, 80, 120]), x = r.int(1, n - 1), m = b + (a - b) * x / n; if (a > 95 || !whole(m) || !whole(a * x / 100) || !whole(b * (n - x) / 100) || 2 * x === n || m - b < 4 || a - m < 4) return null;
            return { kind: 'pad', from: 'Report, page 2', goal: 'How many answers came from app users?', say: `App users: ${a}% happy. Web users: ${b}% happy. Everybody together: ${m}%. We got ${n} answers.`, pic: { type: 'numline', min: b - 10, max: a + 10, step: 5, every: 10, dots: [{ n: b, t: 'web' }, { n: m, t: 'all' }, { n: a, t: 'app' }] }, answer: x, unit: 'answers', traps: [[n / 2, `Half and half would give ${(a + b) / 2}%.`], [n - x, 'Those came from the web.']], nudge: 'How far is "all" on its way from web to app?', aha: `${m} is ${m - b} of ${a - b} steps from web to app, so ${m - b} of every ${a - b} answers are app users: ${x}.` };
          },
        ],
      },
      {
        term: 'Rounding to 100 per cent', idea: 'Round every share by itself and the sum may be 99 or 101. If it has to be 100, cut all shares down and hand out the missing points to those who lost the most. That is the largest remainder method.',
        formula: 'cut down, then the largest rests get one more', use: 'Seats in a parliament, bars that must fill the screen, splitting a bill to the cent.',
        breaks: 'The parts and the total differ by one, and somebody opens a bug. Find out where in the code it is rounded, and round last.',
        steps: [
          (r) => {
            const c = r.shuffle(r.pick([[1, 1, 1], [1, 1, 4], [2, 2, 3], [1, 1, 5], [4, 4, 1], [2, 3, 4], [3, 4, 4]])), t = sum(c), e = c.map((x) => (100 * x / t).toFixed(1)), p = c.map((x) => round(100 * x / t)), s = sum(p); if (s === 100 || e.some((x) => x.endsWith('.5'))) return null;
            return { kind: 'fill', from: 'Print desk', goal: 'Round each one by itself, then add up what you printed.', say: 'The paper has no room for decimals.', pic: { type: 'grid', head: ['tea', 'milk', 'juice', 'sum'], cells: [[...e, '100'], ['', '', '', '']] }, slots: [4, 5, 6, 7], want: { 4: p[0], 5: p[1], 6: p[2], 7: s }, tray: asc([...p, p[0] + 1, p[2] - 1, 99, 100, 101]).slice(0, 9), reuse: true, miss: { 7: 'Add the three numbers you have printed.' }, no: 'Below a half it goes down, above a half it goes up.', nudge: 'Above each gap stands the exact number.', aha: `${s}, not 100, and nobody made a mistake. The crumbs of three roundings add up.` };
          },
          (r) => {
            const f = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 4); if (sum(f) !== 20) return null; const n = [r.int(33, 44), r.int(20, 30), r.int(10, 18)]; n.push(98 - sum(n)); if (n[3] < 4 || n[3] > 30) return null; const order = seq(4).sort((a, b) => f[b] - f[a]); if (order.indexOf(0) < 2) return null;
            const list = r.shuffle(seq(4)), name = ['Oak', 'Pine', 'Birch', 'Lime'], path = [list.indexOf(order[0]) * 3, list.indexOf(order[1]) * 3];
            return { kind: 'trace', from: 'Tree of the year', goal: 'Give the 2 points to those who lost the most, largest loss first.', say: 'Without the decimals only 98 per cent are left. The poster has to say 100.', pic: table(['Tree', 'exact', 'cut'], list.map((i) => [name[i], `${n[i]}.${f[i]}`, n[i]])), touch: [0, 3, 6, 9], path, tempting: list.indexOf(0) * 3, count: true, miss: Object.fromEntries(list.map((i, k) => [k * 3, `${name[i]} lost 0.${f[i]}. Somebody lost more.`])), nudge: 'Size does not matter here. What was cut off?', aha: `0.${f[order[0]]} and 0.${f[order[1]]} were the largest losses. Now it is 100, and nobody is off by a full point.` };
          },
          (r) => {
            const k = r.int(0, 2), v = k === 0 ? r.pick([[34, 33, 17, 17], [29, 29, 22, 21], [43, 29, 14, 13], [37, 27, 19, 16], [46, 31, 13, 11]]) : k === 1 ? [r.int(45, 65), r.int(35, 48), r.int(25, 34), r.int(18, 24)] : [r.int(30, 36), r.int(20, 24), r.int(14, 17), r.int(8, 11)], s = sum(v);
            const o = ['Each number was rounded by itself', 'People could tick more than one', 'Some people gave no answer'], no = [['', 'One tick each, it says.', 'Nobody skipped it, it says.'], ['Rounding four numbers moves the sum by two at most.', '', 'Then it would be less than 100.'], ['Rounding four numbers moves the sum by two at most.', 'Then it would be more than 100.', '']][k], first = k === 0 ? 1 : 0, rest = [0, 1, 2].find((i) => i !== k && i !== first);
            return { kind: 'choose', from: 'Arash, web', goal: `Why does it add up to ${s}%?`, say: ['"Which drink do you like best?" One tick each, and nobody skipped it. The boss has found the sum.', '"What do you drink in the morning?" Everybody answered. The boss has found the sum.', '"Which drink do you like best?" One tick each. The boss has found the sum.'][k], pic: { type: 'bars', items: r.shuffle(v), under: ['tea', 'coffee', 'juice', 'water'], unit: '%' }, right: o[k], wrong: [[o[first], no[first]], [o[rest], no[rest]]], nudge: 'How far is it from 100, and on which side?', aha: [`${s}% is what four roundings do. Write "rounded" under the chart and sleep well.`, `Far above 100: several ticks each. The bars are fine, a pie would not be.`, `${100 - s}% are missing, too many for rounding. Print them as "no answer".`][k] };
          },
          (r) => {
            const m = r.pick([6, 7, 9, 11, 13]), j = r.int(1, m - 1), p = round(100 * j / m), [k, n] = crowd(p); if (n < 6 || n > 13 || 100 * j / m % 1 === 0.5) return null;
            return { kind: 'dial', from: 'Suspicious reader', goal: 'What is the smallest crowd that could give this?', say: 'Two exact-looking numbers, and not a word about how many people were asked.', pic: { type: 'bars', items: [p, 100 - p], under: ['yes', 'no'], unit: '%' }, ticks: seq(15).map((i) => i + 2), start: 14, want: n - 2, low: `With so few people, no number of yes comes out as ${p}%.`, high: 'There is a smaller crowd that gives this.', nudge: `Which simple fraction is close to ${p} in 100?`, aha: `${k} of ${n} people said yes: ${p}%. A crooked number can come from a very small crowd.` };
          },
        ],
      },
      {
        term: 'Comparing groups of different size', idea: 'Ten yes in a small street can mean more than thirty in a long one. Bring every group to the same size first, usually to 100. Then the numbers stand side by side, and the size of the group no longer speaks.',
        formula: 'rate = yes ÷ asked × 100', use: 'Test results with unequal halves, crash counts per version, teams of 3 against teams of 30.',
        breaks: 'The largest group wins every ranking, or the smallest one is always first and last. Look at how many were asked before you trust the rate.',
        steps: [
          (r) => {
            const long = r.int(34, 40), mid = r.int(22, 27), short = r.int(14, 18), y = [round(long * r.pick([0.5, 0.55])), round(mid * r.pick([0.3, 0.4])), round(short * r.pick([0.75, 0.8]))], n = [long, mid, short], order = r.shuffle([0, 1, 2]), rows = order.map((i) => [{ n: y[i], t: String(y[i]), fill: 'sage' }, { n: n[i] - y[i], t: String(n[i] - y[i]), fill: 'rose' }]); if (n[2] - y[2] < 3 || y[0] <= y[2] + 2) return null;
            return { kind: 'trace', from: 'Town council', goal: 'Which street is the keenest? Tap its yes.', say: 'Three streets voted on a playground. Left piece: yes. Right piece: no.', pic: { type: 'split', rows }, touch: [0, 2, 4], path: [order.indexOf(2) * 2], tempting: order.indexOf(0) * 2, miss: Object.fromEntries(order.map((i, k) => [k * 2, `${y[i]} yes, but ${n[i] - y[i]} no in the same street.`]).filter((_, k) => order[k] !== 2)), nudge: 'What part of its own bar is yes?', aha: `${y[2]} of ${n[2]} said yes. The longest yes only comes from the longest street.` };
          },
          (r) => {
            const n = r.sample([10, 20, 25, 50, 200], 3), p = r.sample([20, 30, 36, 40, 48, 60, 70, 72, 80], 3), y = n.map((x, i) => x * p[i] / 100); if (!y.every(whole) || y.some((v, i) => v === p[i])) return null;
            return { kind: 'fill', from: 'Library', goal: 'How many would it be out of 100?', say: 'Three villages were asked about a book bus.', pic: table(['Village', 'yes', 'asked', 'in 100'], ['Quill', 'Saltow', 'Elmby'].map((t, i) => [t, Math.round(y[i]), n[i], ''])), slots: [3, 7, 11], want: { 3: p[0], 7: p[1], 11: p[2] }, tray: asc([...p, ...y.map(Math.round), 100 - p[0]]).slice(0, 9), reuse: true, no: 'Stretch it or shrink it until exactly 100 were asked.', nudge: 'How do you get from the number asked to 100?', aha: 'Now all three stand on the same step, and you can compare them at a glance.' };
          },
          (r) => {
            const a = r.pick([80, 85, 90]), b = r.pick([30, 35, 40, 45]), c = a + 5, d = b + r.pick([5, 10]), big = [a, b * 0.2], small = [c * 0.2, d], tot = [a + b * 0.2, c * 0.2 + d]; if (![...big, ...small].every(whole)) return null; const [x, y] = r.chance(0.5) ? ['Ada', 'Bo'] : ['Bo', 'Ada'], first = x === 'Ada', put = (p, q) => (first ? [p, q] : [q, p]);
            return { kind: 'choose', from: 'Parcel service', goal: 'Who does better, going by this table?', say: 'Parcels on time. Hills are hard, the city is easy. One of the two gets a bonus.', pic: table(['', 'Ada', 'Bo'], [['city', ...put(`${a} of 100`, `${Math.round(small[0])} of 20`)], ['hills', ...put(`${Math.round(big[1])} of 20`, `${d} of 100`)], ['all', ...put(`${Math.round(tot[0])} of 120`, `${Math.round(tot[1])} of 120`)]]), right: `${y}, in the city and in the hills`, wrong: [[`${x}, because the total is much better`, `${x} drives mostly in the city, where it is easy.`], [`${x} in the city, ${y} in the hills`, `In the city it is ${a}% against ${c}%. ${y} wins there, too.`], ['Both do equally well', 'Turn each box into a per cent and compare row by row.']], nudge: 'Compare the two in the city. Then in the hills.', aha: `${y} wins both rows and loses the total. The total mixes easy and hard parcels in unequal parts.` };
          },
          (r) => {
            const f = r.pick([5, 10]), small = r.pick([1000, 2000]), big = small * (f - 1), c = r.int(4, 9) * 10, o = Math.round(big * r.pick([0.02, 0.025, 0.03])), v = c * f; if (o + c === v || c / small <= o / big || o === v) return null;
            return { kind: 'pad', from: 'Ngozi, product', goal: 'How many clicks, if all of them had seen the new one?', say: `${num(big)} people saw the old button: ${o} clicks. ${num(small)} people saw the new one: ${c} clicks.`, answer: v, unit: 'clicks', traps: [[o + c, 'That is what really came in, with most people on the old one.'], [c * (f - 1), 'That leaves out the people who did see the new one.'], [c, 'That is the small group alone.']], nudge: 'What part of all people saw the new button?', aha: `A ${f === 5 ? 'fifth' : 'tenth'} of the people gave ${c} clicks, so all of them give ${v}. The old one would not get there.` };
          },
        ],
      },
    ],
  });
})();
})();
