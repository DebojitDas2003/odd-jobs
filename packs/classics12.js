// Puzzle Box
(() => {
// Turntable: grids that turn, tip over, go dark and roll over. Where does each square end up?
(() => {
  const seq = (n) => [...Array(n).keys()];
  // The squares of a lawn from the top left, round and inward.
  const spiral = (h, w) => { const out = []; let t = 0, b = h - 1, l = 0, r = w - 1; while (t <= b && l <= r) { for (let c = l; c <= r; c++) out.push(t * w + c); t++; for (let y = t; y <= b; y++) out.push(y * w + r); r--; if (t <= b) for (let c = r; c >= l; c--) out.push(b * w + c); b--; if (l <= r) for (let y = b; y >= t; y--) out.push(y * w + l); l++; } return out; };
  // The same walk without asking whether a lane is left: what does it visit twice?
  const twice = (h, w) => { const seen = Array(h * w).fill(0); let t = 0, b = h - 1, l = 0, r = w - 1; while (t <= b && l <= r) { for (let c = l; c <= r; c++) seen[t * w + c]++; t++; for (let y = t; y <= b; y++) seen[y * w + r]++; r--; for (let c = r; c >= l; c--) seen[b * w + c]++; b--; for (let y = b; y >= t; y--) seen[y * w + l]++; l++; } return seq(h * w).filter((i) => seen[i] > 1); };

  ODD.set({
    id: 'turntable',
    ideas: [
      {
        term: 'Rotate Image', idea: 'Turn a square grid by a quarter. What was in row r, place c goes to row c, place n − 1 − r. Each place hands its value to the next one in a ring of four, so a turn is made of small rings.',
        formula: 'new[c][n − 1 − r] = old[r][c]', use: 'Photos taken sideways, pieces in block games, a seat plan seen from the other side of the hall.',
        breaks: 'The picture is turned the wrong way, or mirrored. Follow one corner through the code, not the whole picture.',
        steps: [
          (r) => {
            const n = r.pick([3, 4]), y = r.int(0, n - 1), x = r.int(0, n - 1), id = (a, b) => a * n + b; if (n === 3 && x === 1 && y === 1) return null; const m = n - 1;
            return { kind: 'trace', from: 'Ilse, quilt maker', goal: 'Which square of the bed gets the patch with the star?', say: 'My quilt lies wrongly on the bed. It needs a quarter turn clockwise.', pic: { type: 'grid', cells: seq(n).map((a) => seq(n).map((b) => (a === y && b === x ? { art: 'star', fill: 'butter' } : ''))), max: n === 3 ? 74 : 60 }, path: [id(x, m - y)], tempting: id(m - x, y), miss: { [id(m - x, y)]: 'That is a quarter to the left.', [id(m - y, m - x)]: 'That is half a turn.', [id(y, x)]: 'It stays there only if nobody moves the quilt.' }, no: 'Its row becomes a column. Which column?', nudge: 'What was along the top is along the right side afterwards.', aha: `Patch ${x + 1} of its row is patch ${x + 1} from the top now. Rows have become columns.` };
          },
          (r) => {
            const old = r.shuffle([...'ABCDEFGHI']), now = seq(9).map((i) => old[(2 - i % 3) * 3 + Math.floor(i / 3)]), slots = [0, 1, 2, 6, 7, 8], col = [old[0], old[3], old[6]];
            return { kind: 'fill', goal: 'Fill in the tray after a quarter turn to the right.', say: 'Left the tray as it was, right the tray as it will be.', pic: { type: 'group', way: 'across', pics: [{ type: 'grid', cells: seq(3).map((a) => old.slice(a * 3, a * 3 + 3).map((t) => ({ t, fill: 'sky' }))), max: 46 }, { type: 'grid', cells: seq(3).map((a) => seq(3).map((b) => (a === 1 ? { t: now[3 + b], fill: 'sky' } : ''))), max: 46, touch: true }] }, slots, want: Object.fromEntries(slots.map((i) => [i, now[i]])), tray: [...'ABCDEFGHI'], reuse: true, no: 'Read a column of the old tray from the bottom up. That is a new row.', nudge: 'What is at the bottom left now will be at the top left.', aha: `The first column was ${col.join(', ')}. Read from the bottom up, it is the new first row.` };
          },
          { kind: 'choose', from: 'Owen, photo app', goal: 'How do you turn them upright?', say: 'Square photos arrive lying on their side. 100 megapixels each, and there is no memory for a second copy.', right: 'Swap across the diagonal, then mirror each row', wrong: [['Move each pixel straight to its new place', 'It lands on one that has not moved yet, and that one is lost.'], ['Mirror each row', 'A mirrored photo, still lying on its side.'], ['Build the turned photo next to the old one, then switch', 'That is the second copy there is no memory for.']], nudge: 'Which way only ever swaps two pixels?', aha: 'Two easy walks, made of swaps. No second photo, and nothing is overwritten.' },
          { kind: 'pair', goal: 'What does each pair of moves do to a square picture?', say: 'Diagonal swaps rows with columns. Mirror swaps left with right. Flip swaps top with bottom.', pairs: [['diagonal, mirror', 'a quarter to the right', 'For that, the top left corner must end at the top right.'], ['mirror, diagonal', 'a quarter to the left', 'For that, the top left corner must end at the bottom left.'], ['mirror, flip', 'half a turn', 'For that, the top left corner must end at the bottom right.'], ['diagonal, diagonal', 'as it was before', 'Only the same swap twice brings everything back.']], nudge: 'Follow the top left corner through both moves.', aha: 'The same two moves in the other order turn it the other way. One corner is enough to tell.' },
        ],
      },
      {
        term: 'Spiral Matrix', idea: 'Read a grid from the outside in. Keep the four edges of what is still unread: top, right, bottom, left. Walk along one edge, move it one step in, turn, and go on until the edges meet.',
        formula: 'every square once: rows × columns steps', use: 'Printing or scanning from the border inward, snail layouts, walking a warehouse without crossing your own path.',
        breaks: 'The corners come twice, or one is missing. Decide which side owns each corner, and move the edge as soon as the side is done.',
        steps: [
          (r) => {
            const h = r.int(3, 5), w = r.int(4, 6), round = 2 * (h + w) - 4; if (new Set([round, h * w, 2 * (h + w), h + w]).size < 4) return null;
            return { kind: 'pad', from: 'Vera, gardener', goal: 'How many squares does one round along the edge take?', say: `A lawn of ${h} by ${w} squares. The mower goes once round the outside first.`, pic: { type: 'grid', cells: seq(h).map(() => seq(w).map(() => ({ t: '', fill: 'sage' }))), max: 44 }, answer: round, traps: [[2 * (h + w), 'Then every corner is mown twice.'], [h * w, 'That is the whole lawn.'], [h + w, 'That is about half of the way round.']], nudge: 'Who mows the corners?', aha: `Each side leaves its last corner to the next one: ${w} + ${h - 1} + ${w - 1} + ${h - 2} = ${round}.` };
          },
          (r) => {
            const [word, h, w] = r.pick([['SNAILMAILBOX', 3, 4], ['MERRYGOROUND', 3, 4], ['TURNINGPOINT', 3, 4], ['WHIRLPOOL', 3, 3]]), way = spiral(h, w), at = Array(h * w); way.forEach((id, i) => { at[id] = word[i]; });
            return { kind: 'trace', goal: 'Read the note in a spiral, letter by letter.', say: 'Begin at the top left. Go round along the edge, then further and further in.', pic: { type: 'grid', cells: seq(h).map((a) => at.slice(a * w, a * w + w)), max: 64 }, path: way, count: true, no: 'Stay on the edge until it is used up, then turn.', nudge: 'Right along the top, then down. Where can you not go any more?', aha: 'Right, down, left, up. After each side, that edge moves one step in.' };
          },
          { kind: 'choose', from: 'Anouk, robots', goal: 'What does it have to remember to turn at the right place?', say: 'A cleaning robot goes along the walls first, then one lane further in, and so on. The hall has 2,000 by 3,000 tiles.', right: 'Four numbers: how far each side still reaches', wrong: [['Every tile that is already clean', 'It works, with 6 million notes where a handful would do.'], ['The length of a side, 2,999 steps', 'The lanes further in are shorter than that.'], ['The direction it came from, and the one before that', 'It knows where it was, not where it has to stop.']], nudge: 'What changes after each side?', aha: 'Top, right, bottom, left. After each side one of them moves in, and the robot turns there.' },
          (r) => {
            const [h, w] = r.pick([[3, 4], [3, 5], [5, 3]]), fx = r.chance(0.5), fy = r.chance(0.5), at = (i) => { const y = Math.floor(i / w), x = i % w; return (fy ? h - 1 - y : y) * w + (fx ? w - 1 - x : x); }, want = twice(h, w).map(at).sort((a, b) => a - b), start = at(0), way = [fx ? 'left' : 'right', fy ? 'up' : 'down', fx ? 'right' : 'left', fy ? 'down' : 'up'].join(', ');
            return { kind: 'mark', goal: 'Mark what gets visited twice.', say: `It goes ${way}, each time as far as the edges allow. Nobody asks whether a lane is left.`, pic: { type: 'grid', cells: seq(h).map((a) => seq(w).map((b) => (a * w + b === start ? { t: 'start', fill: 'sage' } : ''))), max: 58 }, want, fills: ['rose'], miss: Object.fromEntries(seq(h * w).map((i) => [i, want.includes(i) ? 'It comes past here, turns round and goes back over it.' : 'It passes here once.'])), nudge: 'What is left after the first round?', aha: 'A single lane is left. It goes along it and comes back. Check the edges before each side.' };
          },
        ],
      },
      {
        term: 'Set Matrix Zeroes', idea: 'A 0 wipes out its whole row and column. Work in two rounds: first only look, and note which rows and columns have a 0. Then wipe. The notes can live in the first row and column of the grid itself.',
        formula: 'rows + columns notes, no copy', use: 'Hiding, deleting or marking in place: decide from the old state, and change it afterwards.',
        breaks: 'The first row or column is wiped although it had no 0. It was used for notes, and its own state was not saved first.',
        steps: [
          (r) => {
            const n = 4, ys = r.sample(seq(n), 2), xs = r.sample(seq(n), 2), bad = [ys[0] * n + xs[0], ys[1] * n + xs[1]], row = (i) => ys.includes(Math.floor(i / n)), col = (i) => xs.includes(i % n), want = seq(16).filter((i) => !row(i) && !col(i));
            return { kind: 'mark', from: 'Paulo, festival lights', goal: 'Which bulbs still give light?', say: 'One broken bulb, and its whole row and its whole column go dark. Two are broken.', pic: { type: 'grid', cells: seq(n).map((a) => seq(n).map((b) => (bad.includes(a * n + b) ? { art: 'bulboff', fill: 'rose' } : { art: 'bulb' }))), max: 60 }, want, fills: ['butter'], miss: Object.fromEntries(seq(16).map((i) => [i, bad.includes(i) ? 'That one is broken.' : row(i) ? 'There is a broken bulb in its row.' : col(i) ? 'There is a broken bulb in its column.' : 'No broken bulb in its row, and none in its column.'])), nudge: 'Cross out two rows and two columns.', aha: 'Two rows and two columns go dark. Only the four places where the others cross stay lit.' };
          },
          (r) => {
            const h = 3, w = 4, g = seq(h * w).map(() => r.int(1, 9)), z = r.sample(seq(h * w), 2); z.forEach((i) => { g[i] = 0; }); const row = seq(h).map((a) => (z.some((i) => Math.floor(i / w) === a) ? 'dark' : 'fine')), col = seq(w).map((b) => (z.some((i) => i % w === b) ? 'dark' : 'fine'));
            const slots = [4, 9, 14, 15, 16, 17, 18], want = Object.fromEntries([...row, ...col].map((t, i) => [slots[i], t]));
            return { kind: 'fill', goal: 'Note for each row and each column: dark or fine?', say: '0 is a broken bulb. Switch nothing off yet, only take notes in the margin.', pic: { type: 'grid', cells: [...seq(h).map((a) => [...g.slice(a * w, a * w + w).map((t) => ({ t: String(t), fill: t ? 'butter' : 'rose' })), '']), ['', '', '', '', null]], max: 54 }, slots, want, tray: ['dark', 'fine'], reuse: true, no: 'Is there a 0 anywhere in it?', nudge: 'One look along each row, one look down each column.', aha: 'Seven notes are enough for all 12 places. Only now may anything be switched off.' };
          },
          { kind: 'choose', from: 'Hamid, reports', goal: 'What went wrong?', say: 'A table of 8,000 rows and 200 columns has three gaps. Each gap should blank its row and its column. The report came out completely blank.', right: 'It took its own blanks for gaps', wrong: [['Three gaps are too many for one table', 'Three rows and three columns go. The rest should still be there.'], ['Rows and columns were mixed up', 'Then the wrong ones would be blank, not all of them.'], ['The table is too large', 'Then it would be slow or cut off, not blank.']], nudge: 'What does it find when it comes to the next row?', aha: 'Read everything first, write afterwards. Otherwise your own marks look like new gaps.' },
          { kind: 'trace', from: 'Greta, review', goal: 'The row and the column stay lit. Tap why.', say: 'The grid has one 0, in the middle. Afterwards only that one place is 0.', pic: { type: 'tokens', lines: ['⟦note:noteZeros(grid, rows, cols)⟧', 'for (const [r, c] of places)', '  if (⟦row:rows[r]⟧ ⟦and:&&⟧ ⟦col:cols[c]⟧)', '    ⟦off:grid[r][c] = 0⟧'] }, path: ['and'], tempting: 'note', miss: { note: 'It notes one row and one column. That is right.', row: 'Is this row noted as dark? A good question.', col: 'Is this column noted as dark? A good question.', off: 'Switching off is right. But for which places?' }, nudge: 'For which places is the whole question true?', aha: 'A dark row is enough, and so is a dark column. That is an "or", not an "and".' },
        ],
      },
      {
        term: 'Transpose Matrix', idea: 'Rows become columns: what was at row r, column c is now at row c, column r. A table of 2 by 3 becomes one of 3 by 2. With plain swaps in place, only a square one can be turned over.',
        formula: 'new[c][r] = old[r][c]', use: 'Tables on small screens, seat plans, spreadsheets: the same numbers, read the other way.',
        breaks: 'Undefined values at the edge. The new table was built with the old number of rows and columns, but they change places too.',
        steps: [
          (r) => {
            const y = r.int(0, 2), x = r.int(0, 1); if (y === x) return null; const day = ['Mon', 'Tue', 'Wed'], job = ['till', 'door'], hit = x * 3 + y, lure = y * 2 + x;
            return { kind: 'trace', from: 'Shop rota', goal: 'The table is turned over. Tap the same shift in the new one.', say: 'The days were on the side. Now they are on top.', pic: { type: 'group', way: 'across', pics: [{ type: 'grid', head: job, side: day, cells: day.map((_, a) => job.map((_j, b) => (a === y && b === x ? { art: 'star', fill: 'butter' } : ''))), max: 46 }, { type: 'grid', head: day, side: job, cells: job.map(() => ['', '', '']), max: 46, touch: true }] }, path: [hit], ...(lure === hit ? {} : { tempting: lure }), no: `Look for ${day[y]} and ${job[x]}.`, nudge: 'Read the labels: which day, which job?', aha: `Row ${y + 1}, column ${x + 1} is now row ${x + 1}, column ${y + 1}. Only the labels changed sides.` };
          },
          (r) => {
            const g = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 6), now = [g[0], g[3], g[1], g[4], g[2], g[5]];
            return { kind: 'fill', goal: 'Turn the table over: rows become columns.', pic: { type: 'group', way: 'across', pics: [{ type: 'grid', cells: [g.slice(0, 3), g.slice(3, 6)].map((x) => x.map((t) => ({ t: String(t), fill: 'sky' }))), max: 50 }, { type: 'grid', cells: [['', ''], ['', ''], ['', '']], max: 50, touch: true }] }, slots: seq(6), want: Object.fromEntries(now.map((t, i) => [i, t])), tray: g.slice().sort((a, b) => a - b), reuse: true, no: 'The first row, from the left, becomes the first column, from the top.', nudge: 'Take one whole row and write it downwards.', aha: `2 rows of 3 become 3 rows of 2. The ${g[0]} and the ${g[5]} keep their corners.` };
          },
          (r) => { const d = r.pick([30, 60, 90, 180, 365]); return { kind: 'pad', from: 'Beatriz, charts', goal: 'How many numbers are in each list that the chart gets?', say: `The server sends one list for each day: visits, sign-ups, sales. It covers ${d} days. My chart wants one list for each line it draws.`, answer: d, traps: [[3, 'That is how many lists there will be.'], [3 * d, 'That would be all lines in one.']], nudge: 'What does one line of the chart show?', aha: `${d} lists of 3 become 3 lists of ${d}. The same numbers, read down instead of across.` }; },
          { kind: 'choose', from: 'Jarek, review', goal: 'What belongs in the gap?', say: 'swap(r, c) swaps two mirrored places of a square table. Each pair should be swapped once.', pic: { type: 'code', lines: ['for (let r = 0; r < n; r++)', '  for (let c = ___; c < n; c++)', '    swap(r, c)'] }, mono: true, right: 'r + 1', wrong: [['0', 'Each pair is swapped, and later swapped back. Nothing changes.'], ['1', 'Below the first row, pairs are swapped back again.'], ['r - 1', 'For r = 0 that is outside the table.']], nudge: 'When r is 2 and c is 1, has that pair had its turn?', aha: 'Start right of the diagonal. Each pair gets one swap, and the diagonal stays where it is.' },
        ],
      },
      {
        term: 'Plus One', idea: 'Add one to a number that is kept as a row of digits. Go from the right. A 9 turns into 0 and passes the one on. Any other digit goes up by one, and you are done.',
        formula: 'stop at the first digit that is not 9', use: 'Counters, seat codes, clock times: every place has a limit, and going over it pushes the place to its left.',
        breaks: '999 turns into 000. After the loop, somebody has to ask whether a one is still being carried, and put it in front.',
        steps: [
          (r) => {
            const n = 5, k = r.int(1, 3), row = [...seq(n - k).map(() => r.int(1, 8)), ...Array(k).fill(9)], first = n - 1 - k;
            return { kind: 'mark', from: 'Swimming pool', goal: 'One more visitor. Which wheels move?', say: 'The counter at the door clicks one further.', pic: { type: 'row', items: row.map(String), max: 60 }, want: seq(k + 1).map((i) => first + i), fills: ['butter'], miss: Object.fromEntries(seq(n).map((i) => [i, i === n - 1 ? 'The last wheel moves every time.' : i >= first ? 'The wheel to its right rolls over from 9 to 0 and pushes it.' : 'Nothing pushes it. The wheel to its right does not roll over.'])), nudge: 'Start at the right. Who pushes whom?', aha: `${k + 1} wheels move. A 9 rolls over and pushes on, anything else ends it.` };
          },
          (r) => {
            const n = 4, k = r.int(1, 2), row = [...seq(n - k).map(() => r.int(1, 8)), ...Array(k).fill(9)], now = [...String(Number(row.join('')) + 1)].map(Number), slots = [7, 6, 5, 4];
            return { kind: 'fill', goal: 'Add one, wheel by wheel, from the right.', pic: { type: 'grid', side: ['before', 'after'], cells: [row.map((t) => ({ t: String(t), fill: 'sky' })), ['', '', '', '']], max: 60 }, slots, want: Object.fromEntries(now.map((t, i) => [4 + i, t])), tray: [...new Set([...row, ...now])].sort((a, b) => a - b), reuse: true, no: 'A 9 becomes 0 and pushes on. The next other digit goes up by one, the rest stays.', nudge: 'Where does the pushing end?', aha: `${row.join('')} becomes ${now.join('')}. After ${k + 1} wheels you were done, the rest is only copied.` };
          },
          { kind: 'choose', from: 'Omar, orders', goal: 'What do you tell Omar?', say: 'Our order numbers have 24 digits. I turn the last one into a number and add 1, and it does not change. Nothing has been saved yet.', right: 'It is too long for a number. Add digit by digit.', wrong: [['The database rounds it. Change the type of the column.', 'It goes wrong before the database has seen it.'], ['Add 10 and it will move', 'At that length even 10 is too small to be noticed.'], ['Show more places after the point', 'There are none. An order number is a whole number.']], nudge: 'How many digits does a normal number hold exactly?', aha: 'About 16 digits are held exactly. Longer ones are a row of wheels, and you push them yourself.' },
          (r) => { const d = r.int(2, 6), all = 10 ** d; return { kind: 'pad', from: 'Livia, review', goal: `How many of ${'0'.repeat(d)} to ${'9'.repeat(d)} are done after one digit?`, say: 'The loop adds one, starts at the last digit and stops as soon as nothing is passed on. I ran it for every counter.', answer: all * 0.9, traps: [[all / 10, 'Those are the ones that end in 9. They need more.'], [all - 1, 'Everything that ends in 9 is passed on, not only the last one.'], [all, 'Those that end in 9 need a second look.']], nudge: 'What must the last digit be?', aha: `Nine in ten stop at once. Only ${'9'.repeat(d)} goes through all digits and needs a new one in front.` }; },
        ],
      },
    ],
  });
})();
})();
(() => {
// Old Numbers: letters that count, stamps that repeat, trails that go round and powers that double.
(() => {
  const seq = (n) => [...Array(n).keys()];
  const sum = (list) => list.reduce((a, b) => a + b, 0);
  const VALUE = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  const roman = (n) => [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((s, [v, t]) => { while (n >= v) { s += t; n -= v; } return s; }, '');
  // Plus or minus for each letter: smaller than the next one means minus.
  const signs = (s) => [...s].map((c, i) => (VALUE[c] < (VALUE[s[i + 1]] ?? 0) ? -VALUE[c] : VALUE[c]));
  const ABC = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
  const step = (n) => sum([...String(n)].map((d) => d * d));
  const gcd = (a, b) => (b ? gcd(b, a % b) : a);

  ODD.set({
    id: 'oldnumbers',
    ideas: [
      {
        term: 'Roman to Integer', idea: 'Old letters have fixed values and are added up, with one exception: a letter that stands before a larger one is taken away. So each letter needs one look at its neighbour before it is counted.',
        formula: 'before a larger one: minus, otherwise plus', use: 'Chapter numbers, clock faces, any code in which a sign changes its meaning because of its neighbour.',
        breaks: 'Most numbers are right, but 4, 9, 40 and 90 are not. Those are the ones with a small letter in front.',
        steps: [
          { kind: 'pair', from: 'Museum guide', goal: 'Give each sign its number.', say: 'I is 1, V is 5, X is 10. These labels fell off the old sundial.', pairs: [['VI', '6', 'Six is five and one more: the I stands behind the V.'], ['IV', '4', 'Four is one less than five: the I stands in front of the V.'], ['XI', '11', 'Eleven is ten and one more: the I stands behind the X.'], ['IX', '9', 'Nine is one less than ten: the I stands in front of the X.']], extra: [['15', 'Fifteen would be an X and a V. That sign is missing.']], nudge: 'Does the I stand in front or behind?', aha: 'A small letter behind a big one is added. In front of a big one, it is taken away.' },
          (r) => {
            const n = r.int(14, 149), s = roman(n), v = signs(s); if (s.length < 4 || s.length > 6 || !v.some((x) => x < 0)) return null; const t = (x) => (x > 0 ? `+${x}` : `−${-x}`), tray = [...new Set(v.flatMap((x) => [x, -x]))].sort((a, b) => a - b).map(t); if (tray.length > 8) return null;
            return { kind: 'fill', goal: 'Give each letter its plus or minus.', say: 'I 1, V 5, X 10, L 50, C 100. A letter in front of a larger one is taken away.', pic: { type: 'grid', cells: [[...s].map((c) => ({ t: c, fill: 'sky' })), v.map(() => '')], max: 56 }, slots: v.map((_, i) => s.length + i), want: Object.fromEntries(v.map((x, i) => [s.length + i, t(x)])), tray, reuse: true, no: 'Look at the letter to its right. Is that one larger?', nudge: 'For each letter, look one place to the right.', aha: `${s} adds up to ${n}. One look at the neighbour decides each sign.` };
          },
          (r) => {
            const y = r.int(1940, 1999), s = roman(y), v = signs(s), off = -sum(v.filter((x) => x < 0)); if (s.length > 8) return null;
            return { kind: 'pad', from: 'Ximena, film archive', goal: 'Which year is this film from?', say: 'M 1000, C 100, L 50, X 10, V 5, I 1. The import adds them all up. Now I have 60,000 films from the future.', pic: { type: 'row', items: [...s].map((t) => ({ t, fill: 'butter' })), max: 44 }, answer: y, traps: [[y + 2 * off, 'That is what the import says. Some letters stand in front of a larger one.'], [y + off, 'Leaving the small ones out is not enough. They are taken away.']], nudge: 'Find the small letters in front of larger ones first.', aha: `All added up it is ${y + 2 * off}. With a minus for each small letter in front, it is ${y}.` };
          },
          { kind: 'trace', from: 'Otieno, review', goal: 'Two signs, both read wrongly. Tap the guilty part.', say: 'VI comes out as 4, and IV as 6.', pic: { type: 'tokens', lines: ['let total = 0', 'for (let i = 0; i < n; i++) {', '  const now = value[⟦cur:s[i]⟧]', '  const by = value[⟦nxt:s[i - 1]⟧] ?? 0', '  total += now ⟦lt:<⟧ by ? ⟦neg:-now⟧ : ⟦pos:now⟧', '}'] }, path: ['nxt'], tempting: 'lt', miss: { cur: 'The letter itself. Right.', lt: 'Smaller than its neighbour: the right question. But which neighbour?', neg: 'Taken away when it is the smaller one. Right.', pos: 'Otherwise it is added. Right.' }, nudge: 'In VI, which letter does the I look at?', aha: 'It looked to the left. What decides is the letter that comes next, s[i + 1].' },
        ],
      },
      {
        term: 'Excel Sheet Column Title', idea: 'Counting with letters: after Z comes AA. It works like our own numbers, only with 26 signs. Divide by 26 again and again, and each rest gives one letter.',
        formula: 'AB = 1 × 26 + 2 = 28', use: 'Column names in tables, rows of seats, short codes in links: a number written with other signs.',
        breaks: 'Everything is fine up to the first Z. Test 26, 27, 52, 702 and 703 before anything else.',
        steps: [
          (r) => { const k = r.int(2, 20); return { kind: 'pad', from: 'Usher', goal: `Row Z is number 26. Which number is row A${ABC[k - 1]}?`, say: 'The rows of this theatre go from A to Z, then AA, AB, AC and so on.', pic: { type: 'row', items: ['Y', 'Z', 'AA', 'AB', 'AC', '…'], under: ['25', '26', '', '', '', ''], max: 52 }, answer: 26 + k, traps: [[k, `That is row ${ABC[k - 1]}, near the front.`], [25 + k, 'One short. AA is number 27 already.'], [Number(`1${k}`), `A and ${ABC[k - 1]} are not glued together like digits. The A stands for 26 here.`]], nudge: 'How many rows come before AA?', aha: `One full alphabet and ${k} more: 26 + ${k} = ${26 + k}.` }; },
          (r) => {
            const q = r.int(2, 8), rest = r.int(q + 3, 24), n = q * 26 + rest, nums = [q, q + 1, rest, rest + 1], abc = [q, q + 1, rest, rest + 1].map((x) => ABC[x - 1]);
            return { kind: 'fill', goal: `Which two letters does row ${n} get?`, say: 'A is 1, B is 2, up to Z, which is 26. Take out full alphabets, then look at the rest.', pic: { type: 'grid', cells: [['full alphabets', ''], ['left over', ''], ['first letter', ''], ['second letter', '']], wide: 132, max: 46 }, slots: [1, 3, 5, 7], want: { 1: q, 3: rest, 5: abc[0], 7: abc[2] }, tray: [...nums, ...abc], reuse: true, miss: { 1: `How often does 26 fit into ${n}?`, 3: `${n} minus the full alphabets.`, 5: 'The full alphabets give the first letter. A is 1.', 7: 'The rest gives the second letter. A is 1.' }, no: 'A is 1, B is 2. Count once more.', nudge: `How often does 26 fit into ${n}?`, aha: `${q} × 26 + ${rest} = ${n}, so it is row ${abc[0]}${abc[2]}.` };
          },
          { kind: 'choose', from: 'Marit, table export', goal: 'What is going on at 26?', say: 'Our export names its own columns, up to 900 of them. 25 is Y and 27 is AA, but 26 comes out as A@.', right: 'The rest is 0, and no letter stands for 0', wrong: [['The font has no Z', 'The code wrote an A and an @. The font only draws them.'], ['It should divide by 25', 'Then the trouble starts one column earlier.'], ['The code stops too early and leaves a letter out', 'There is one sign too many, not one too few.']], nudge: '26 divided by 26: what is left over?', aha: 'Here the rest has to run from 1 to 26, not from 0 to 25. Take one off before you divide.' },
          { kind: 'trace', from: 'Dilnoza, review', goal: 'The right letters in the wrong order. Tap why.', say: '28 should be AB. It says BA. letter(0) is A.', pic: { type: 'tokens', lines: ["let out = ''", 'while (n > 0) {', '  ⟦less:n = n - 1⟧', '  const abc = ⟦abc:letter(n % 26)⟧', '  out = ⟦side:out + abc⟧', '  n = Math.⟦down:floor⟧(n / ⟦base:26⟧)', '}'] }, path: ['side'], tempting: 'less', miss: { less: 'That takes care of the missing 0. Right.', abc: 'The rest picks the letter. Right.', down: 'Only full alphabets go on. Right.', base: '26 letters, so 26. Right.' }, nudge: 'Which letter is found first, the front one or the back one?', aha: 'The rest gives the last letter first. So each new letter goes in front: abc + out.' },
        ],
      },
      {
        term: 'Greatest Common Divisor of Strings', idea: 'Two texts may be the same piece, repeated. The length of the longest such piece is the largest number that divides both lengths. You find it by cutting the shorter off the longer until both are equal.',
        formula: 'gcd(a, b) = gcd(b, a mod b)', use: 'Repeating patterns, gear wheels, beats, paving: what is the largest unit that fits into both?',
        breaks: 'The length is right and the text is not. The number says how long a common piece would be, not that there is one.',
        steps: [
          (r) => {
            const [x, y] = r.sample(['cup', 'key', 'star', 'bell', 'drop', 'flower', 'fish'], 2), row = (arts, max) => ({ type: 'row', items: arts.map((art) => ({ art })), max }), pic = (arts) => ({ pic: row(arts, 44) });
            return { kind: 'choose', from: 'Ribbon shop', goal: 'Which is the longest stamp that prints both ribbons?', say: 'One stamp, pressed again and again, never cut off.', pic: { type: 'group', way: 'down', pics: [row([x, y, x, y], 42), row([x, y, x, y, x, y], 42)] }, right: pic([x, y]), wrong: [[pic([x, y, x, y]), 'Good for the short ribbon. The long one would need one and a half.'], [pic([x]), 'Then every picture would be the same.'], [pic([y, x]), 'The right pictures, but it begins with the wrong one.']], nudge: 'It has to fit into both, a whole number of times.', aha: 'The stamp of two fits 2 times into the one and 3 times into the other. Nothing longer does.' };
          },
          (r) => {
            const g = r.int(2, 9), [x, y] = r.pick([[3, 2], [4, 3], [5, 2], [5, 3], [2, 3], [3, 4], [2, 5], [3, 5]]); let now = [g * x, g * y]; const rows = [now.slice()], hole = [];
            while (now[0] !== now[1]) { const k = now[0] > now[1] ? 0 : 1; now = now.slice(); now[k] -= now[1 - k]; rows.push(now); hole.push((rows.length - 1) * 2 + k); }
            const flat = rows.flat(), want = Object.fromEntries(hole.map((i) => [i, flat[i]])), tray = [...new Set([...Object.values(want), g * x, g * y, g + 1, g * x + g * y])].sort((a, b) => a - b);
            return { kind: 'fill', goal: 'Cut the shorter off the longer, until both are equal.', say: 'Two ribbons, their lengths in pictures. Each line changes one of them.', pic: { type: 'grid', head: ['first', 'second'], cells: rows.map((p, a) => p.map((t, b) => (hole.includes(a * 2 + b) ? '' : { t: String(t), fill: 'sky' }))), wide: 86, max: 44 }, slots: hole, want, tray, reuse: true, no: 'Take the longer one of the line above, minus the shorter one.', nudge: 'Which of the two is longer now?', aha: `Both end at ${g}. That is the longest stamp that can fit into ${g * x} and ${g * y}.` };
          },
          (r) => {
            const [w, h] = r.pick([[1920, 1080], [1280, 720], [2560, 1440], [1600, 900], [1024, 768], [1440, 900]]), g = gcd(w, h), traps = [[h, `${w} is not a multiple of ${h}. The last square would be cut.`], [g / 2, 'That fits. A larger one fits too.']]; if (w - h !== g) traps.push([w - h, 'That is one cut. Go on until both sides are equal.']);
            return { kind: 'pad', from: 'Siobhan, video wall', goal: 'How many pixels wide is each square?', say: `The wall has ${w} by ${h} pixels. I want to fill it with square pictures, all alike, as large as possible, nothing cut off.`, unit: 'px', answer: g, traps, nudge: 'Cut the short side off the long one, again and again.', aha: `${g} fits into both: ${w / g} by ${h / g} squares. That is also the shape of the screen.` };
          },
          (r) => {
            const good = [['ABAB', 'AB', 'AB prints both.'], ['AAA', 'AA', 'A prints both.'], ['ABAABA', 'ABA', 'ABA prints both.'], ['ABBABB', 'ABB', 'ABB prints both.'], ['BABABA', 'BABA', 'BA prints both.']];
            const bad = [['ABAB', 'BABA', 'The same letters, but the second begins with B.'], ['AB', 'ABB', 'AB prints the first. Can it print ABB?'], ['ABCABC', 'ABCA', 'ABC prints the first. The second has a letter too many.'], ['AABAAB', 'ABA', 'AAB prints the first. The second begins with AB.'], ['ABAB', 'ABBA', 'AB prints the first. The second turns round half way.']];
            const list = r.shuffle([...r.sample(good, 3), ...r.sample(bad, 3)]), t = list.map((p) => `${p[0]}, ${p[1]}`);
            return { kind: 'mark', goal: 'Which pairs can not come from one stamp?', say: 'Two ribbons each. One stamp, never cut off, should print both.', pic: { type: 'grid', cells: [t.slice(0, 2), t.slice(2, 4), t.slice(4, 6)], wide: 156, max: 60 }, want: seq(6).filter((i) => list[i][0] + list[i][1] !== list[i][1] + list[i][0]), fills: ['rose'], miss: Object.fromEntries(list.map((p, i) => [i, p[2]])), nudge: 'Glue the two together, both ways round. Is it the same text?', aha: 'First plus second equals second plus first: then there is a common stamp. If not, there is none.' };
          },
        ],
      },
      {
        term: 'Happy Number', idea: 'Square the digits, add them, repeat. Either you reach 1, or you meet a number you have seen before, and then it goes round for ever. So remember what went by, or send a second runner at double speed.',
        formula: 'seen before = it never ends', use: 'Linked lists, settings that inherit from each other, jobs that start other jobs: is there an end, or a ring?',
        breaks: 'It never stops for some numbers. Ask whether a number was seen before you work out the next one.',
        steps: [
          (r) => {
            const n = 8, next = seq(n).map((i) => r.pick(seq(n).filter((x) => x !== i))), way = [0]; while (!way.includes(next[way[way.length - 1]])) way.push(next[way[way.length - 1]]); const last = way[way.length - 1], entry = next[last]; if (way.length < 5 || way.length > 6 || entry === 0) return null;
            return { kind: 'trace', from: 'Radu, treasure hunt', goal: 'Tap each door on your way, until one comes up again.', say: 'The note on each door sends you to another door. Start at door 1.', pic: { type: 'grid', head: seq(n).map((i) => String(i + 1)), side: ['go to'], cells: [next.map((x) => ({ t: String(x + 1), fill: 'butter' }))], max: 40 }, path: way, count: true, no: 'Read the note on the door where you are. The door numbers are on top.', nudge: 'The number on top is the door, the number below is its note.', aha: `Door ${last + 1} sends you back to door ${entry + 1}. From there it goes round for ever.` };
          },
          (r) => {
            const s = r.pick([19, 44, 49, 91, 94, 70]), way = [s]; while (way[way.length - 1] !== 1) way.push(step(way[way.length - 1])); const mid = way.slice(1, -1), [a, b] = [...String(s)].map(Number), lure = [a + b, 2 * (a + b), (a + b) ** 2].filter((x) => !way.includes(x));
            return { kind: 'fill', goal: `Follow the trail from ${s}.`, say: 'Square each digit and add them: 52 gives 25 + 4 = 29. Then do the same with the result.', pic: { type: 'row', chain: true, items: way.map((x, i) => (i && i < way.length - 1 ? '' : { t: String(x), fill: 'sky' })), max: 56 }, slots: mid.map((_, i) => i + 1), want: Object.fromEntries(mid.map((x, i) => [i + 1, x])), tray: [...new Set([...mid, ...lure])].sort((x, y) => x - y), reuse: true, miss: Object.fromEntries(mid.map((_, i) => [i + 1, `The digits of ${way[i]}: square each one, then add.`])), no: 'Square each digit first, then add.', nudge: 'Square first, add afterwards.', aha: `${s} ends at 1, and there it stays. Other numbers go round in a ring instead.` };
          },
          { kind: 'choose', from: 'Thandi, link checker', goal: 'How do you tell a ring from a long trail?', say: 'Page A sends me on to B, B to C, and C back to B. My checker hangs. There are 40,000 links to go.', right: 'Note the pages of this trail, stop at a repeat', wrong: [['Stop after 20 pages', 'It does end, but a long honest trail is reported as a ring.'], ['Compare each page with the one before it', 'B, C, B, C: two in a row are never the same.'], ['Give each page more time before you give up', 'They answer at once. There is no end to wait for.']], nudge: 'When can you be sure that you will never get out?', aha: 'The second visit to a page proves the ring. From there on everything repeats.' },
          (r) => { const d = r.int(3, 6); return { kind: 'pad', from: 'Emre, review', goal: `What is the most that a number of ${d} digits can lead to?`, say: 'I fear the numbers grow and grow and never repeat. The rule is still: square each digit, then add.', answer: 81 * d, traps: [[9 * d, 'You added the nines. Square them first.'], [(9 * d) ** 2, 'You added first and squared afterwards.'], [10 ** d - 1, 'That is where you start, not where it leads.']], nudge: 'Which digit gives the largest square?', aha: `${d} times 81 is ${81 * d}. The trail stays among small numbers, so in the end one comes up again.` }; },
        ],
      },
      {
        term: 'Pow(x, n)', idea: 'Multiply x by itself n times, without n steps. Squaring again and again gives the powers 1, 2, 4, 8 and so on. Every n is a sum of some of these, so multiply those together.',
        formula: 'about log₂ n squarings, not n steps', use: 'Encryption with huge exponents, repeated moves in graphics, any step that is applied thousands of times.',
        breaks: 'It returns 1 for every n below zero, because the loop never ran. Use 1 / x and the positive n instead.',
        steps: [
          (r) => { const k = r.int(4, 7), t = 2 ** k; return { kind: 'pad', from: 'Inga, village fair', goal: 'How many goes until the garland is long enough?', say: `I have one metre and need ${t}. In each go, the machine copies everything I have so far and sews it on.`, answer: k, traps: [[t - 1, 'That is metre by metre. The machine copies all you have.'], [t / 2, 'It does not add two metres each time. It doubles.'], [k + 1, 'The first metre was there already. It needs no go.']], nudge: 'How long is it after one go, after two, after three?', aha: `Doubling gets to ${t} metres in ${k} goes. Metre by metre it would take ${t - 1}.` }; },
          (r) => {
            const n = r.int(11, 30), bits = seq(5).filter((i) => n >> i & 1); if (bits.length < 2 || bits.length > 4) return null;
            return { kind: 'mark', from: 'Savings club', goal: `Which cards together make ${n} years?`, say: 'Each card holds the growth of that many years. Multiply two cards, and their years add up. One card of each kind.', pic: { type: 'row', items: seq(5).map((i) => ({ art: 'card', t: String(2 ** i) })), max: 62 }, want: bits, fills: ['butter'], miss: Object.fromEntries(seq(5).map((i) => [i, bits.includes(i) ? `Without it, the others can not make ${n}.` : `With it you miss ${n}, whatever else you take.`])), nudge: 'Start with the largest one that fits.', aha: `${bits.slice().reverse().map((i) => 2 ** i).join(' + ')} = ${n}. ${bits.length} cards instead of ${n} single years.` };
          },
          { kind: 'choose', from: 'Bogdan, savings app', goal: 'How do you get there with about 15 multiplications?', say: 'Interest is added every day. For ten years I multiply 3,650 times, for each of 200,000 customers. Our exact number type can only multiply.', right: 'Square again and again, combine the right ones', wrong: [['Multiply the daily interest by 3,650', 'That leaves out the interest on the interest.'], ['Work out 15 days and scale the result up to ten years', 'Growth does not scale like that. Each day builds on the last.'], ['Let the phones of the customers do it', 'The same 3,650 steps, on a smaller battery.']], nudge: 'Growth of two days times growth of two days is?', aha: 'Squaring gives 1, 2, 4, 8 and so on up to 2,048 days. Five of these make 3,650.' },
          { kind: 'trace', from: 'Nasrin, review', goal: 'Even the smallest power is wrong. Tap why.', say: 'power(2, 1) should be 2. It says 1.', pic: { type: 'tokens', lines: ['let out = ⟦one:1⟧', 'while (n > 0) {', '  if (n % 2 === ⟦odd:0⟧) ⟦take:out *= x⟧', '  ⟦sq:x *= x⟧', '  n = Math.⟦down:floor⟧(n / 2)', '}', 'return ⟦ret:out⟧'] }, path: ['odd'], tempting: 'one', miss: { one: 'Begin with 1, the number that changes nothing. Right.', take: 'Taking the x along is right. But when does it happen?', sq: 'The next card: twice as many years. Right.', down: 'Half of n, without the rest. Right.', ret: 'That is what was collected. Right.' }, nudge: 'n is 1. Is the x taken along?', aha: 'An odd n has a single one to take along. So the question is whether the rest is 1.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Longhand: sums done digit by digit, as on paper, and what goes wrong on the way.
(() => {
  const seq = (n) => [...Array(n).keys()], bits = (n, k) => n.toString(2).padStart(k, '0').split('').map(Number), ones = (n) => bits(n, 1).reduce((a, b) => a + b, 0), two = (n) => String(n).padStart(2, '0');
  const slips = (answer, list) => list.filter(([n], i) => n !== answer && list.findIndex(([m]) => m === n) === i);
  ODD.set({
    id: 'longhand',
    ideas: [
      {
        term: 'Multiply Strings', idea: 'Multiply two numbers that are too long for the computer and are kept as text. Take each digit times each digit, as on paper. Collect everything that lands in the same place, and carry once, at the end.',
        formula: 'm × n small products for m and n digits', use: 'Token amounts with 18 decimals, keys, invoice totals kept as text. In daily work a big-number library does exactly this for you.',
        breaks: 'The last digits turn into zeros or into others. The text became an ordinary number on the way, and that is exact for about 15 digits only.',
        steps: [
          (r) => {
            const a = r.int(2, 4), b = r.int(2, 7), c = r.int(1, 3), d = r.int(2, 7); if (b === d) return null;
            return { kind: 'mark', from: 'Nils, tiler', goal: 'Which patches are laid in strips of ten?', say: `A yard of ${a * 10 + b} by ${c * 10 + d}. Tiles come single, as strips of ten and as slabs of ten by ten. I use as few pieces as I can.`, pic: { type: 'grid', head: [String(a * 10), String(b)], side: [String(c * 10), String(d)], cells: [[`${a * 10} × ${c * 10}`, `${b} × ${c * 10}`], [`${a * 10} × ${d}`, `${b} × ${d}`]], wide: 130, max: 70 }, want: [1, 2], fills: ['sage'],
              miss: { 0: 'Slabs cover that patch with fewer pieces.', 3: `Only ${b} by ${d}. A strip of ten does not fit in.`, 1: `It is ${c * 10} long. A strip fits, a slab is too wide.`, 2: `It is ${a * 10} long. A strip fits, a slab is too wide.` }, nudge: 'Where does a strip fit, but a slab does not?', aha: 'Ones times tens and tens times ones are both laid in strips. They belong in the same column.' };
          },
          (r) => {
            const [a, b, c, d] = seq(4).map(() => r.int(1, 5)), h = a * c, t = a * d + b * c, o = b * d; if (h < 2 || o < 2 || a === b || c === d) return null;
            return { kind: 'fill', goal: `${a * 10 + b} × ${c * 10 + d}: how many hundreds, tens and ones?`, say: 'Do not carry anything yet. A place may hold more than 9 for now.', pic: { type: 'grid', head: ['100', '10', '1'], side: ['', '×', '='], cells: [[null, { t: a, fill: 'sky' }, { t: b, fill: 'sky' }], [null, { t: c, fill: 'sky' }, { t: d, fill: 'sky' }], ['', '', '']] }, slots: [8, 7, 6], want: { 6: h, 7: t, 8: o }, tray: [...new Set([h, t, o, a * d, b * c, a + c])].sort((x, y) => x - y), reuse: true,
              miss: { 6: 'The hundreds are tens times tens.', 7: 'Two products land on the tens. Cross the digits over and add.', 8: 'The ones are ones times ones.' }, no: 'Go back to the four patches of the yard.', nudge: 'Remember the yard: two patches went into strips.', aha: `${h} hundreds, ${t} tens and ${o} ones make ${(a * 10 + b) * (c * 10 + d)}. Carry once, at the very end.` };
          },
          (r) => {
            const m = r.int(9, 15), n = r.int(4, 8);
            return { kind: 'pad', from: 'Tariq, ledger', goal: 'How many digits must the column hold?', say: `Unit prices have up to ${m} digits, quantities up to ${n}. I need a column for price times quantity in which nothing is ever cut off.`, answer: m + n, traps: slips(m + n, [[m * n, 'The numbers multiply. Their digit counts do not.'], [m + n - 1, 'Enough for small digits. But 99 × 99 is 9,801: four digits, not three.'], [m, 'Enough as long as everybody buys one.'], [m + 1, 'That is the rule for adding two numbers.']]),
              nudge: 'Try it small: 9 × 9, then 99 × 9, then 99 × 99.', aha: `At most ${m} + ${n} = ${m + n} digits. On paper you set aside the same number of places.` };
          },
          { kind: 'trace', from: 'Odile, review', goal: 'It says 12 × 12 is 18. Tap the wrong part.', say: 'The digits lie with the ones first, so 12 is [2, 1]. Places count from 0.', pic: { type: 'tokens', lines: ['for (let i = 0; i < n; i++)', '  for (let j = 0; j < m; j++)', '    out[⟦at:i * j⟧] ⟦add:+=⟧ ⟦mul:a[i] * b[j]⟧', '⟦carry:carryAll(out)⟧'] }, path: ['at'], tempting: 'mul',
            miss: { mul: 'Each digit times each digit. That is how it should be.', add: 'Several products land in one place, so adding them up is right.', carry: 'Carrying once at the end is fine.' }, nudge: 'Tens times tens: both are place 1. Where should that land?', aha: 'Places add up: 1 and 1 make place 2, the hundreds. With i + j it says 144.' },
        ],
      },
      {
        term: 'Detect Squares', idea: 'Count the straight squares that have a given point as a corner. Go through the points that lie on a slant from it: each could be the opposite corner. That fixes the two missing corners, so look them up in a map.',
        formula: 'opposite corner: as far across as up', use: 'Finding frames, labels and markers in scans. The wider habit: of all parts of a shape, choose first the one that fixes the rest.',
        breaks: 'It gets slow with many points: look whether groups of three are tried. Or it finds squares with side 0: a point was paired with itself.',
        steps: [
          (r) => {
            const s = r.int(2, 3), x = r.int(0, 4 - s), y = r.int(0, 4 - s), id = (c, l) => l * 5 + c, one = [id(x, y), id(x + s, y + s)], other = [id(x + s, y), id(x, y + s)], [has, want] = r.chance(0.5) ? [one, other] : [other, one];
            return { kind: 'trace', from: 'Camp helper', goal: 'Where do the other two pegs go?', say: 'The tent has a square floor and stands straight along the lines. Two pegs are in, at opposite corners.', pic: { type: 'grid', cells: seq(5).map((l) => seq(5).map((c) => (has.includes(id(c, l)) ? { art: 'flag', fill: 'butter' } : ''))), max: 50 }, touch: seq(25).filter((i) => !has.includes(i)), path: [want], trail: 'sage',
              no: 'With a peg there, the floor is no straight square.', nudge: 'Go sideways from one peg until you are level with the other.', aha: 'Two opposite corners fix the other two. There is nothing left to search.' };
          },
          (r) => {
            const all = r.sample(seq(36), 12), p = all[0], at = (i) => [i % 6, Math.floor(i / 6)], has = new Set(all), [px, py] = at(p), slant = (q) => Math.abs(at(q)[0] - px) === Math.abs(at(q)[1] - py), pegs = all.slice(1), full = (q) => slant(q) && has.has(at(q)[1] * 6 + px) && has.has(py * 6 + at(q)[0]);
            const want = pegs.filter(full), near = pegs.filter((q) => slant(q) && !full(q)); if (want.length < 1 || want.length > 3 || near.length < 1 || near.length > 4) return null;
            return { kind: 'mark', goal: 'Tap every peg that stands across from P in a full square.', say: 'The squares stand straight along the lines, and all four corners need a peg.', pic: { type: 'grid', cells: seq(6).map((l) => seq(6).map((c) => { const i = l * 6 + c; return i === p ? { t: 'P', fill: 'butter' } : has.has(i) ? { art: 'marble', fill: 'sky' } : ''; })), max: 46 }, touch: pegs, want, fills: ['sage'], rule: { over: 'From P, it must be as many steps across as up or down.', under: 'There is another full square. Follow the slants from P.' },
              miss: Object.fromEntries(near.map((q) => [q, 'A good slant, but another corner of that square has no peg.'])), nudge: 'Look along the four slants from P. Then check two corners each time.', aha: `${want.length + near.length} of the ${pegs.length} pegs are on a slant from P. Two looks for each of them, and you are done.` };
          },
          { kind: 'choose', from: 'Olu, label scanner', goal: 'How do I find the right label?', say: 'The scan shows 40,000 corner dots of square labels, all printed straight. Somebody taps one dot and wants to see its label.', right: 'For each dot on a slant, look up two corners', wrong: [['Take the three dots nearest to the tap', 'On a crowded sheet those belong to the neighbours.'], ['Try all groups of three other dots', 'With 40,000 dots that is over ten trillion groups.'], ['Take the dots at the same height', 'And then? Two of the corners lie at another height.']],
            nudge: 'What do two opposite corners tell you?', aha: 'Choose the opposite corner first. The other two are two questions to a map.' },
          (r) => {
            const s = r.int(1, 2), [a, b, c, d, e, f] = seq(6).map(() => r.int(1, 3)), ans = a * b * c + d * e * f, cells = seq(4).map(() => seq(4).map(() => '')); if (ans < 6 || a * b * c === d * e * f) return null;
            cells[3][0] = { t: 'P', fill: 'butter' }; cells[3][s] = { t: a, fill: 'sky' }; cells[3 - s][0] = { t: b, fill: 'sky' }; cells[3 - s][s] = { t: c, fill: 'sky' }; cells[3][3] = { t: d, fill: 'sky' }; cells[0][0] = { t: e, fill: 'sky' }; cells[0][3] = { t: f, fill: 'sky' };
            return { kind: 'pad', from: 'Hana, maps', goal: 'How many squares have P as a corner?', say: 'Some points were stored more than once, and each copy counts on its own. The numbers say how many lie there.', pic: { type: 'grid', cells, max: 54 }, answer: ans, traps: slips(ans, [[2, 'Two sizes, yes. But in how many ways can you pick the copies?'], [a + b + c + d + e + f, 'That counts points. Each copy of one corner goes with each copy of the next.'], [a * b * c, 'That is the small size. There is a large one, too.'], [d * e * f, 'That is the large size. There is a small one, too.']]),
              nudge: 'One size at a time: look at its three other corners.', aha: `${a} × ${b} × ${c} + ${d} × ${e} × ${f} = ${ans}. Copies multiply, sizes are added.` };
          },
        ],
      },
      {
        term: 'Add Binary', idea: 'Add two rows of zeros and ones from the right, as on paper. In each column count the ones, with the one that was carried over. Write down whether the count is odd, and carry when it is two or three.',
        formula: 'digit = count mod 2, carry = count ÷ 2, rounded down', use: 'Every processor adds this way. The same carrying is in clock times, mileage counters and very long numbers kept as text.',
        breaks: 'Numbers of different length come out wrong. They must be lined up at the right end, not at the left. Read missing digits as 0.',
        steps: [
          (r) => {
            const k = r.int(2, 4), n = r.int(3, 31), b = bits(n, 5); if ((n + 1) % 2 ** k !== 0 || (n + 1) % 2 ** (k + 1) === 0) return null; const has = ones(n), end = has + 1 - k;
            return { kind: 'pad', goal: 'You find one more 1. How many coins do you end up with?', say: 'Island rule: two equal coins are swapped at once for one coin of double the value.', pic: { type: 'row', items: [16, 8, 4, 2, 1].filter((_, i) => b[i]).map((x) => ({ art: 'coin', t: String(x) })), max: 64 }, answer: end, traps: slips(end, [[has + 1, 'Nothing has been swapped yet. Do you see two equal coins?'], [has, 'One swap done. Look again: two are equal once more.']]),
              nudge: 'Two 1s become a 2. But there is a 2 already.', aha: `One small coin set off ${k} swaps in a row. All you hold is worth ${n + 1}.` };
          },
          (r) => {
            const a = r.int(5, 15), b = r.int(5, 15), sum = a + b, carries = ones(a) + ones(b) - ones(sum); if (sum < 17 || a === b || carries < 2) return null; const row = (n) => [null, ...bits(n, 4).map((t) => ({ t, fill: 'sky' }))];
            return { kind: 'fill', goal: 'Add the two rows, starting at the right.', say: 'Here are only the digits 0 and 1. Two ones make 10: write 0, carry 1 to the left.', pic: { type: 'grid', side: ['', '+', '='], cells: [row(a), row(b), ['', '', '', '', '']] }, slots: [14, 13, 12, 11, 10], want: Object.fromEntries(bits(sum, 5).map((x, i) => [10 + i, x])), tray: [0, 1], reuse: true, no: 'Count the ones in that column, and the one that was carried over.', nudge: 'Three ones make 11: write 1 and carry 1.', aha: `That was ${a} + ${b} = ${sum}. The rules are those of paper, the carry only comes sooner.` };
          },
          (r) => {
            const m = r.int(21, 38), s = r.int(31, 55), x = r.int(2, 9), z = 60 + x - s;
            return { kind: 'choose', from: 'Ffion, audio app', goal: 'What should the app show as the total?', say: `Two episodes, one after the other: 0:${m}:${s} and 0:${59 - m}:${two(z)}. Our total looks odd.`, right: `1:00:0${x}`, wrong: [[`0:60:0${x}`, 'One carry done. Now look at the minutes.'], [`0:59:${60 + x}`, `${60 + x} seconds are more than a minute. The full minute has to move on.`], [`0:59:0${x}`, 'The full minute among the seconds got lost.']],
              nudge: 'Begin with the seconds, and take what is too much along.', aha: 'A column that is one short of full tips over as soon as something is carried into it.' };
          },
          { kind: 'mark', from: 'Priya, review', goal: 'Which sums lose their first digit?', say: 'Binary numbers. The result gets as many places as the longer of the two, and not one more.', pic: { type: 'grid', cells: [['11 + 1', '10 + 1'], ['101 + 10', '111 + 1'], ['100 + 100', '110 + 1']], wide: 150, max: 62 }, want: [0, 3, 4], fills: ['rose'],
            miss: { 1: 'That makes 11. Two places are enough.', 2: 'That makes 111. Nothing was carried.', 5: 'That makes 111. The last 0 had room for it.', 0: 'Carry it through 11 + 1. Where does the last 1 go?', 3: 'In 111 + 1 every column tips over. Where does the last 1 go?', 4: 'In 100 + 100 the first column is too full. Where does its 1 go?' }, nudge: 'Where is something still carried when you reach the left edge?', aha: 'After the first column one carry may be left over. It needs a place of its own.' },
        ],
      },
      {
        term: 'Reverse Integer', idea: 'Take the last digit off a number with the remainder by ten, and push it onto the end of a new number: times ten, plus the digit. Repeat until nothing is left. Keep the sign apart.',
        formula: 'new = new × 10 + last digit', use: 'Check digits of card and parcel numbers, codes in other bases: whenever you need the digits of a number one by one, from the right.',
        breaks: 'Negative numbers come out odd, because languages disagree about the remainder of −7 by 10. Work with the positive number and put the sign back at the end.',
        steps: [
          (r) => {
            const arts = r.sample(['book', 'radio', 'cake', 'gift', 'basket', 'bag', 'jar', 'crate'], 4);
            return { kind: 'trace', from: 'Removal firm', goal: 'Tap them as they will lie in the van, top one first.', say: 'The pile goes over piece by piece, always the top one first.', pic: { type: 'grid', cells: arts.map((art) => [{ art }]), max: 62, wide: 110 }, path: [3, 2, 1, 0], count: true, tempting: 0, miss: { 0: 'That one goes over first, so it ends up at the very bottom.' }, no: 'Something else is put on top of that one later.', nudge: 'Which one arrives last?', aha: 'Take from the top, put on the top: the whole pile turns over.' };
          },
          (r) => {
            const [x, y, z] = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 3), n = x * 100 + y * 10 + z, a = z * 10 + y, b = a * 10 + x;
            return { kind: 'fill', goal: 'Turn it round with sums. Fill in the new number.', say: `Each round takes the last digit off ${n} and sets it at the end of the new number.`, pic: { type: 'table', cols: ['still left', 'taken off', 'new'], rows: [[n, 'nothing', 0], [x * 10 + y, z, ''], [x, y, ''], [0, x, '']] }, slots: [5, 8, 11], want: { 5: z, 8: a, 11: b }, tray: [...new Set([z, a, b, y * 10 + z, z + y, n])].sort((p, q) => p - q), no: 'The digit goes to the end. What was there moves up one place.', nudge: 'To move up one place is times ten.', aha: `Times ten, plus the digit: ${z}, ${a}, ${b}.` };
          },
          { kind: 'choose', from: 'Kofi, firmware', goal: 'Which line puts the number together?', say: 'A sensor sends numbers as bytes, the small end first: 210, 4 means 4 × 256 + 210. I begin at the last byte. What do I do with each byte b?', mono: true, right: 'n = n * 256 + b', wrong: [['n = n + b * 256', 'Try it: 4 × 256, and then 210 × 256 on top.'], ['n = (n + b) * 256', 'One step too far. The 210 would be multiplied, too.'], ['n = n + b', '4 and 210 would make 214.']],
            nudge: 'With digits it was times ten. What is it with bytes?', aha: 'Move everything up one place, then add the new one. Only the size of a place has changed.' },
          { kind: 'mark', from: 'Marta, review', goal: 'Which ones no longer fit once they are turned round?', say: 'The box holds numbers up to 2,147,483,647. As they stand, all of these fit.', pic: { type: 'grid', cells: [['1,000,000,009', '2,000,000,000'], ['2,000,000,512', '987,654,321'], ['2,111,111,112', '1,200,000,003']], wide: 156, max: 62 }, want: [0, 2, 5], fills: ['rose'],
            miss: { 1: 'The zeros fall off at the front. Only a 2 is left.', 3: 'Numbers of nine digits always fit.', 4: 'That one reads the same from both ends.', 0: 'What is the first digit of the first one afterwards?', 2: 'One that ends in 512 begins with 215 afterwards.', 5: 'What does 1,200,000,003 begin with afterwards?' }, nudge: 'The last digits become the first. Compare them with 2,147.', aha: 'Ask before the last step whether the number will fit. Afterwards it is already wrong.' },
        ],
      },
      {
        term: 'Sum of Two Integers', idea: 'Adding splits into two parts. What is there once stays: that is XOR. What is there twice moves one place to the left: that is AND, shifted. Add the two parts in the same way, until nothing moves any more.',
        formula: 'a + b = (a XOR b) + 2 × (a AND b)', use: 'Nobody adds like this in an app. But switches, permissions and masks live on the same two operators, and adder chips are built from them.',
        breaks: 'It never ends for negative numbers in languages whose integers have no fixed size, such as Python. Cut the numbers to 32 bits in each round.',
        steps: [
          (r) => {
            const a = r.int(5, 31), b = r.int(5, 31), w = [16, 8, 4, 2, 1], both = a & b, one = a ^ b; if (ones(both) < 1 || ones(both) > 2 || ones(one) < 2 || a === b) return null; const say = (n) => w.filter((x) => n & x).join(', '), top = w.find((x) => both & x);
            return { kind: 'mark', goal: 'One tap: we have it once. Two taps: we have it twice.', say: `Two flatmates share a kitchen now. Mira brought the weights ${say(a)}. Yours are ${say(b)}.`, pic: { type: 'row', items: w.map(String), max: 60 }, want: Object.fromEntries(w.map((x, i) => [i, both & x ? 2 : one & x ? 1 : 0]).filter(([, v]) => v)), fills: ['sage', 'butter'], rule: { over: 'Look for that one in both lists again.', under: 'Look for that one in both lists again.' }, nudge: 'Go through the five weights one by one.', aha: `Two ${top}s weigh ${top * 2}. A pair is worth the next weight up, a single stays what it is.` };
          },
          (r) => {
            const a = r.int(2, 7), b = r.int(1, 7), one = a ^ b, up = (a & b) << 1; if (!one || !up || a === b) return null; const sky = (n) => bits(n, 4).map((t) => ({ t, fill: 'sky' }));
            return { kind: 'fill', goal: 'Fill in what is there once, then the pairs, moved up.', say: 'Once: only one of the two rows has it. Pairs: both have it, and it is written one place further left.', pic: { type: 'grid', head: ['8', '4', '2', '1'], side: ['', '', 'once', 'pairs'], cells: [sky(a), sky(b), ['', '', '', ''], ['', '', '', '']], max: 50 }, slots: [11, 10, 9, 8, 15, 14, 13, 12], want: Object.fromEntries([...bits(one, 4), ...bits(up, 4)].map((v, i) => [8 + i, v])), tray: [0, 1], reuse: true,
              miss: Object.fromEntries(seq(8).map((i) => [8 + i, i < 4 ? 'Look at the two digits above it. Does exactly one of them have a 1?' : 'Look one column to the right. Do both have a 1 there?'])), no: 'Compare the two upper rows once more, column by column.', nudge: 'Nothing can move into the last place of the pairs.', aha: `${one} + ${up} is still ${a + b}, as ${a} + ${b} was. Go on until the pairs row is empty.` };
          },
          { kind: 'pair', from: 'Emeka, settings', goal: 'Which line answers which question?', say: 'Two phones changed their switches while offline. Each keeps its 32 switches in one number: a and b.', mono: 'left', pairs: [['a ^ b', 'Which switches differ?', 'Differ means: on in exactly one of the two.'], ['a & b', 'Which are on in both?', 'Both means: a has it and b has it.'], ['a | b', 'Which are on in at least one?', 'At least one: a, or b, or the two of them.'], ['a & ~b', 'Which are on only in a?', 'Only in a: a has it, and b has it not.']], nudge: 'Try a single switch that is on in a, off in b.', aha: 'One operator looks at all 32 switches at once. ^ finds the differences, & what they share.' },
          { kind: 'trace', from: 'Selim, review', goal: 'It says 3 + 1 is 2. Tap what happens too early.', pic: { type: 'tokens', lines: ['while (⟦end:b !== 0⟧) {', '  ⟦once:a = a ^ b⟧', '  const up = ⟦up:(a & b) << 1⟧', '  ⟦next:b = up⟧', '}', 'return ⟦ret:a⟧'] }, path: ['once'], tempting: 'up', miss: { end: 'Right: it stops when no pairs are left.', up: 'The formula is right. But which a does it get to see?', next: 'Right: the pairs are what is still to be added.', ret: 'Right, once there are no pairs left.' },
            nudge: 'Follow a and b through the first round.', aha: 'The pairs must be worked out from the old a. Only then may a change.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Light panel: numbers as rows of lamps, and what can be read off them without counting.
(() => {
  const seq = (n) => [...Array(n).keys()], bits = (n, k) => n.toString(2).padStart(k, '0').split('').map(Number), ones = (n) => bits(n, 1).reduce((a, b) => a + b, 0), big = (n) => n.toLocaleString('en-US');
  const slips = (answer, list) => list.filter(([n], i) => n !== answer && n > 0 && list.findIndex(([m]) => m === n) === i);
  ODD.set({
    id: 'lightbits',
    ideas: [
      {
        term: 'Single Number', idea: 'Every value comes twice, only one comes once. Flip all of them into one running number with XOR. Equal values cancel out, in any order, and what remains is the single one.',
        formula: 'x XOR x = 0, x XOR 0 = x', use: 'RAID disks: the XOR of all the others rebuilds the one that failed. Also switching flags on and off, and very cheap checksums.',
        breaks: 'It says 0 although something should remain. In JavaScript a text such as "B17" counts as 0 here, so turn the ids into numbers first.',
        steps: [
          (r) => {
            const [a, b, c] = r.sample([1, 2, 3, 4, 5], 3), order = r.shuffle([a, a, b, b, c]);
            return { kind: 'trace', from: 'Night porter', goal: 'All lamps were off. Which room is lit now?', say: `Each room has a button: press for on, press again for off. Tonight they were pressed like this: ${order.join(', ')}.`, pic: { type: 'row', items: seq(5).map((i) => ({ art: 'bulboff', t: String(i + 1) })), max: 62 }, path: [c - 1], no: 'Pressed twice, or never. That one is dark.', nudge: 'Cross out the rooms that come twice.', aha: 'Twice is as good as never. What was pressed once shows up by itself.' };
          },
          (r) => {
            const [a, b, c] = r.sample(seq(15).map((i) => i + 1), 3), cards = r.shuffle([a, a, b, b, c]); if (ones(c) < 1 || ones(c) > 3) return null;
            return { kind: 'fill', goal: 'Which lamps are lit after all five cards? 1 means lit.', say: 'Each row is a card. It flips the lamps where it has a 1. All lamps start dark.', pic: { type: 'grid', side: ['', '', '', '', '', 'lit?'], cells: [...cards.map((n) => bits(n, 4).map((t) => (t ? { t, fill: 'butter' } : { t }))), ['', '', '', '']], max: 42 }, slots: [20, 21, 22, 23], want: Object.fromEntries(bits(c, 4).map((v, i) => [20 + i, v])), tray: [0, 1], reuse: true, no: 'Count the ones in that column. An odd number means lit.', nudge: 'One column at a time: how often is that lamp flipped?', aha: `${bits(c, 4).join('')} is the card without a twin. The order of the cards made no difference.` };
          },
          { kind: 'choose', from: 'Ama, door locks', goal: 'How does the lock find that badge?', say: 'The lock logs each badge twice, in and out: 2 million lines a year. One badge never came out. The lock itself has room for five numbers.', right: 'Flip all badge numbers into one number', wrong: [['Keep a list of who is inside', 'Fine on a server. By noon that list is hundreds long, and the lock has room for five.'], ['Sort the log and compare neighbours', 'Where would it put two million lines while sorting?'], ['Count how often each badge occurs', 'One counter for each badge. The same trouble with room.']],
            nudge: 'What goes away by itself when it comes twice?', aha: 'Whatever comes twice cancels out. One number to remember, one walk through the log.' },
          (r) => {
            const a = r.int(3, 15), b = r.int(3, 15), x = a ^ b; if (a === b || !(a & b) || a < b) return null;
            return { kind: 'pad', from: 'Ravi, doors', goal: 'Which number does the trick show now?', say: `This time two people stayed inside: badges ${a} and ${b}. All the others came out again.`, pic: { type: 'grid', head: ['8', '4', '2', '1'], side: [String(a), String(b)], cells: [bits(a, 4), bits(b, 4)], max: 52 }, answer: x, traps: slips(x, [[a + b, 'That is adding, with carrying. Lamps only flip.'], [a, `And badge ${b}? It is flipped in as well.`], [b, `And badge ${a}? It is flipped in as well.`], [a & b, 'Those are the lamps both of them have. They go dark again.']]),
              nudge: 'Place by place: where does only one of them have a 1?', aha: `${x} is a blend of ${a} and ${b}, and neither of them. The trick needs exactly one left over.` };
          },
        ],
      },
      {
        term: 'Number of 1 Bits', idea: 'Count the lit lamps in a number without looking at each place. n AND (n − 1) puts out the last lit lamp and leaves the rest alone. Count the rounds until 0 is left.',
        formula: 'n AND (n − 1) puts out one lamp', use: 'Permissions, switches or seats packed into one number: how many are on? Processors have an instruction for it, and some databases call it bit_count.',
        breaks: 'Wrong for numbers above 4 billion in JavaScript. Its bit operators cut everything down to 32 places. Use BigInt, or count two halves.',
        steps: [
          (r) => {
            const z = r.int(1, 3), head = [r.int(1, 9), ...seq(3 - z).map(() => r.int(0, 9)), r.int(1, 9)], digits = [...head, ...seq(z).map(() => 0)], n = Number(digits.join('')), last = head.length - 1;
            return { kind: 'mark', from: 'Moped dealer', goal: 'Which wheels of the counter turn?', say: `It reads ${n}. I roll it back by exactly one. One has to start somewhere.`, pic: { type: 'row', items: digits.map(String), max: 62 }, want: seq(5).filter((i) => i >= last), rule: { over: 'That wheel has no reason to move.', under: 'A 0 cannot go down on its own. Who has to help?' }, nudge: 'A 0 turns into a 9, and its left neighbour must go down.', aha: `${n} becomes ${n - 1}. The last digit that is not 0 goes down, everything right of it turns over.` };
          },
          (r) => {
            const n = r.int(9, 62), b = bits(n, 6), lit = seq(6).filter((i) => b[i]).reverse(); if (lit.length < 2 || lit.length > 4) return null; const after = (k) => b.map((v, i) => (lit.slice(0, k).includes(i) ? 0 : v)).join('');
            return { kind: 'trace', goal: 'Each round puts out one lamp. Tap them in that order.', say: 'A round: count back by one, and keep only the lamps that are lit before and after.', pic: { type: 'row', items: b.map((t) => (t ? { t, fill: 'butter' } : { t })), max: 56 }, path: lit, tempting: lit[lit.length - 1], miss: Object.fromEntries(seq(6).filter((i) => !b[i]).map((i) => [i, 'That lamp is dark already.'])), no: 'Counting back does not reach that far. It stays lit in this round.',
              looks: seq(lit.length + 1).map((k) => ({ labels: Object.fromEntries(lit.slice(0, k).map((i) => [i, '0'])), fills: Object.fromEntries(lit.slice(0, k).map((i) => [i, 'paper'])) })), asks: ['A round: count back by one, and keep only the lamps that are lit before and after.', ...lit.map((_, k) => (k < lit.length - 1 ? `Now it reads ${after(k + 1)}. The next round starts from there.` : 'Everything is dark.'))],
              nudge: 'Counting back clears the last 1, and the zeros after it become ones.', aha: `${lit.length} rounds for ${lit.length} lamps. The ${6 - lit.length} dark ones cost nothing.` };
          },
          { kind: 'choose', from: 'Linh, photo app', goal: 'Which line says how different two photos are?', say: 'Each photo has a fingerprint: 32 yes-or-no marks in one number. Photos are alike when few marks differ. ones() counts the lit places.', mono: true, right: 'ones(a ^ b)', wrong: [['Math.abs(a - b)', '16 and 15 are neighbours as numbers. As marks, they differ in five places.'], ['ones(a & b)', 'That counts the marks both of them have.'], ['ones(a) - ones(b)', 'Both may have ten marks, in entirely different places.']],
            nudge: 'A place differs when one is lit and the other is dark.', aha: 'Light up the differences first, then count the lights. The result is called the Hamming distance.' },
          { kind: 'trace', from: 'Vusi, review', goal: 'With −8 it never comes back. Tap why.', say: 'With 8 it works, by the way.', pic: { type: 'tokens', lines: ['let sum = 0', 'while (⟦cond:n !== 0⟧) {', '  sum += ⟦last:n & 1⟧', '  n = n ⟦shift:>>⟧ 1', '}', 'return ⟦ret:sum⟧'] }, path: ['shift'], tempting: 'cond', miss: { cond: 'Right: stop when no lamp is lit. But why does that never happen?', last: 'That reads the last place. It is fine.', ret: 'It never gets that far.' },
            nudge: 'Everything moves to the right. What comes in on the left?', aha: '>> fills up with copies of the sign, so it ends at −1 for ever. >>> fills up with zeros.' },
        ],
      },
      {
        term: 'Counting Bits', idea: 'How many lamps are lit, for every number from 0 to n? Each number is its half with one more place at the end, and the half has been counted already. So each answer is one look back and one small addition.',
        formula: 'ones(n) = ones(n ÷ 2, rounded down) + n mod 2', use: 'Answers built from smaller answers: the size of a folder, the best price up to day n. This is the front door of dynamic programming.',
        breaks: 'Some answers are 0 and should not be. An entry was read before it was filled in: check the order in which the table is built.',
        steps: [
          (r) => {
            const k = r.int(2, 6), want = r.pick([k, k + 1]), has = [k, k, k + 1, k, k + 1, k + 1, k + 2];
            return { kind: 'mark', goal: `Who ${want === k ? 'else ' : ''}has exactly ${want} freckles?`, say: `An odd family. A left child has as many freckles as its parent, a right child has one more. The one on top has ${k}.`, pic: { type: 'tree', nodes: [String(k), '', '', '', '', '', ''], kids: [[1, 2], [3, 4], [5, 6], [], [], [], []] }, touch: [1, 2, 3, 4, 5, 6], want: seq(7).filter((i) => i && has[i] === want), fills: ['peach'], miss: Object.fromEntries(seq(7).slice(1).map((i) => [i, `Come down from the top: that one has ${has[i]}.`])), nudge: 'Each step to the right adds one freckle.', aha: 'Everybody gets their number from the parent alone. Nobody has to be counted.' };
          },
          (r) => {
            const list = r.sample(seq(16).map((i) => i + 8), 4).sort((a, b) => a - b), odd = list.filter((n) => n % 2), x = odd[odd.length - 1]; if (odd.length < 1 || odd.length > 3 || new Set(list.map(ones)).size < 2) return null;
            return { kind: 'fill', goal: 'How many lamps are lit in each number?', say: 'As lamps, a number is its half (rounded down) with one place added: lit if the number is odd, dark if it is even.', pic: { type: 'table', cols: ['number', 'half', 'lit in half', 'lit in all'], rows: list.map((n) => [n, n >> 1, ones(n >> 1), '']) }, slots: [3, 7, 11, 15], want: Object.fromEntries(list.map((n, i) => [i * 4 + 3, ones(n)])), tray: [1, 2, 3, 4, 5], reuse: true, no: 'Take the lamps of the half. Then ask whether the number is odd.', nudge: 'Odd or even? That is the only new lamp.', aha: `${x} is ${x >> 1} with a lit lamp added: ${ones(x >> 1)} + 1 = ${ones(x)}. Nothing was counted from scratch.` };
          },
          (r) => {
            const n = r.int(6, 10), ans = (n * (n - 1)) / 2;
            return { kind: 'pad', from: 'Zanele, comments', goal: 'How many steps do I climb in total?', say: `To indent a comment, I climb from it to the very top and count the steps. Here each of the ${n} comments answers the one before.`, pic: { type: 'row', items: seq(n).map((i) => String(i + 1)), max: 34 }, answer: ans, traps: slips(ans, [[n - 1, 'That is one look at the parent for each reply. A better plan, but not this one.'], [n * (n - 1), 'Only the last one climbs all the way.'], [ans + n, 'The first comment is the top. It climbs nothing.']]), nudge: 'The second climbs 1 step, the third climbs 2.', aha: `${ans} steps. With "the depth of my parent, plus 1" it is ${n - 1} looks, one for each reply.` };
          },
          { kind: 'choose', from: 'Otis, analytics', goal: 'What is your advice?', say: 'I need the number of lit lamps for three numbers, each about two billion. The table trick is so pretty. Shall I build one?', right: 'No, work out the three on their own', wrong: [['Yes, up to the largest of the three', 'Two billion entries, and three of them are read.'], ['Yes, but only for the odd numbers', 'Still a billion entries, for three answers.'], ['Yes, once, and keep it on disk', 'Two gigabytes on disk, to save three short counts.']],
            nudge: 'How many of the entries would ever be read?', aha: 'A table pays when you need nearly all of it. For three numbers, count three times.' },
        ],
      },
      {
        term: 'Reverse Bits', idea: 'Turn a row of bits round. One way: take the last bit again and again and push it onto a new row. The other way: swap the halves, then the quarters, and so on down to neighbours, which takes far fewer rounds.',
        formula: '32 bits: 5 rounds of swapping', use: 'Mirroring small pictures, checksums such as CRC, chips that send the lowest bit first. The fast Fourier transform puts its input in this order.',
        breaks: 'The result is negative in JavaScript, because the last bit has become the sign. Finish with >>> 0 to read it as a positive number.',
        steps: [
          (r) => {
            const on = seq(7).map(() => r.int(0, 1)), rev = on.slice().reverse(), inv = on.map((v) => 1 - v), turn = [...rev.slice(1), rev[0]], n = on.reduce((a, b) => a + b, 0); if (n < 3 || n > 4 || new Set([on, rev, inv, turn].map((x) => x.join(''))).size < 4) return null; const pic = (x) => ({ pic: { type: 'bits', on: x } });
            return { kind: 'choose', goal: 'What do the guests see from inside?', say: 'Seven lamps hang in the café window. From the street they look like this.', pic: { type: 'bits', on }, right: pic(rev), wrong: [[pic(on), 'That is the view from the street.'], [pic(inv), 'Lit lamps stay lit, whichever side you are on.'], [pic(turn), 'Nearly. All of them have slipped along by one place.']], nudge: 'Where does the first lamp on the left end up?', aha: 'First becomes last, second becomes last but one. The lamps themselves do not change.' };
          },
          (r) => {
            const [a, b, c, d] = r.sample(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K'], 4), rows = [c, d, a, b, d, c, b, a];
            return { kind: 'fill', goal: 'Turn the row round in two moves.', say: 'First move: the two halves change places. Second move: in each half, the two cards change places.', pic: { type: 'grid', side: ['', '1st', '2nd'], cells: [[a, b, c, d].map((t) => ({ t, fill: 'sky' })), ['', '', '', ''], ['', '', '', '']], max: 60 }, slots: seq(8).map((i) => i + 4), want: Object.fromEntries(rows.map((t, i) => [i + 4, t])), tray: [a, b, c, d].sort(), reuse: true, miss: Object.fromEntries(seq(8).map((i) => [i + 4, i < 4 ? 'The halves change places. Within a half, nothing moves yet.' : 'Now the two cards within each half change places.'])), no: 'Look at the row above it once more.', nudge: 'First move: carry the cards over in blocks of two.', aha: 'Two rounds for 4 cards, three for 8, five for 32. Each round moves the whole row at once.' };
          },
          (r) => {
            const list = r.sample(['1000', '1100', '1110', '0100', '1011', '1010'], 4).map((a) => (r.chance(0.5) ? a : [...a].reverse().join(''))), back = (a) => [...a].reverse().join('');
            return { kind: 'pair', from: 'Kirsi, watch icons', goal: 'Which row turns into which?', say: 'A bird on a tiny screen: each row is four dots, 1 is lit. Now it has to look the other way.', mono: 'both', pairs: list.map((a) => [a, back(a), `Read it from the right: ${a}.`]), nudge: 'Read the left one backwards, zeros and all.', aha: `${list[0]} becomes ${back(list[0])}. A dark dot is a dot, too: four places stay four places.` };
          },
          { kind: 'trace', from: 'Wen, review', goal: 'In 8 places, 6 should become 96. It says 3. Tap why.', say: '6 is 00000110, so turned round it is 01100000.', pic: { type: 'tokens', lines: ['let out = 0', 'while (⟦cond:n !== 0⟧) {', '  out = ⟦up:out << 1⟧ | ⟦bit:n & 1⟧', '  n = ⟦down:n >>> 1⟧', '}', 'return ⟦ret:out⟧'] }, path: ['cond'], tempting: 'up', miss: { up: 'That makes room for the next place. Right.', bit: 'That takes the last place. Right.', down: 'That brings the next place to the end. Right.', ret: 'It hands over what it has. Who stopped it so early?' },
            nudge: 'How many rounds does it go? How many places are there?', aha: 'It stops when only zeros are left, but those have to move as well. Always go 8 rounds.' },
        ],
      },
      {
        term: 'Missing Number', idea: 'The numbers from 0 to n, in any order, and one is missing. You know the total of the full set, so take away the total you have. The gap is the missing number.',
        formula: '0 to n add up to n × (n + 1) ÷ 2', use: 'Gaps in invoice numbers, lost packets, a row that was not copied: compare two totals before you compare every row.',
        breaks: 'With 32-bit numbers the total overflows from about 65,000 items on. Add the place and take away the number in the same step, and it stays small.',
        steps: [
          (r) => {
            const n = r.int(5, 8), all = (n * (n + 1)) / 2, m = r.int(2, n);
            return { kind: 'trace', from: 'Gym caretaker', goal: 'Which disc was not put back?', say: `A full set has one disc each of 1 to ${n} kilos, ${all} in all. The bag is shut and weighs ${all - m}.`, pic: { type: 'row', items: seq(n).map((i) => String(i + 1)), max: 50 }, path: [m - 1], no: 'If that one were missing, the bag would have another weight.', nudge: 'How far is the bag from the full weight?', aha: `${all} − ${all - m} = ${m}. Nobody had to open the bag.` };
          },
          (r) => {
            const cards = r.shuffle(seq(6)).slice(0, 5), m = seq(6).find((x) => !cards.includes(x)); let t = 5; const run = cards.map((c, i) => (t += i - c)); if (Math.min(...run) < 0 || Math.max(...run) > 9 || new Set(run).size < 3) return null;
            return { kind: 'fill', goal: 'Keep a running total: add the place, take away the card.', say: 'The cards 0 to 5, one is missing. Begin with 5, the number of cards.', pic: { type: 'grid', side: ['place', 'card', 'total'], cells: [seq(5), cards.map((c) => ({ t: c, fill: 'sky' })), ['', '', '', '', '']], max: 54 }, slots: [10, 11, 12, 13, 14], want: Object.fromEntries(run.map((v, i) => [10 + i, v])), tray: [...new Set([...run, 1, 4, 5])].sort((a, b) => a - b), reuse: true, no: 'Take the total before it, add the place, take away the card.', nudge: `The first one is 5 + 0 − ${cards[0]}.`, aha: `${m} is left, and ${m} is the missing card. The total never went above ${Math.max(5, ...run)}.` };
          },
          (r) => {
            const n = r.pick([100, 200, 300, 400]), all = (n * (n + 1)) / 2, m = r.int(11, n - 5);
            return { kind: 'pad', from: 'Ines, video upload', goal: 'Which part do I ask for again?', say: `A film arrives in parts numbered 0 to ${n}, in any order. One got lost. The numbers that arrived add up to ${big(all - m)}.`, answer: m, traps: slips(m, [[m + n + 1, `That adds up to ${n + 1}. The last part is number ${n}.`], [m - n / 2, `${n} × ${n} ÷ 2 is a little short. It is ${n} × ${n + 1} ÷ 2.`]]), nudge: `Pair them up: 1 + ${n}, 2 + ${n - 1} and so on.`, aha: `All parts add up to ${n} × ${n + 1} ÷ 2 = ${big(all)}. The gap is part ${m}.` };
          },
          { kind: 'mark', from: 'Tomasz, review', goal: 'Which batches pass, although something is missing?', say: 'A batch should hold the numbers 1 to 5. The check only compares its total with 15.', pic: { type: 'grid', cells: [['5 1 4 2 3', '1 1 4 4 5'], ['2 3 4 5 5', '2 2 3 3 5'], ['5 5 3 1 1', '1 2 3 4 4']], wide: 150, max: 62 }, want: [1, 3, 4], fills: ['rose'], miss: { 0: 'All five are there, only in another order.', 2: 'That makes 19. The check notices.', 5: 'That makes 14. The check notices.', 1: 'Add up 1 1 4 4 5. Then look for the 2.', 3: 'Add up 2 2 3 3 5. Then look for the 1.', 4: 'Add up 5 5 3 1 1. Then look for the 4.' },
            nudge: 'Add up each batch. Then look whether every number is there.', aha: 'The total finds one gap when all the rest is right. Doubles can hide what is missing.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Masked ball: what stays the same under every mask, what may change, and who is still in the room.
(() => {
  const G = ODD.g, seq = (n) => [...Array(n).keys()], bits = (n, k) => n.toString(2).padStart(k, '0').split('').map(Number);
  const slips = (answer, list) => list.filter(([n], i) => n !== answer && n > 0 && list.findIndex(([m]) => m === n) === i);
  // The price of the cheapest net, without one line or with one line forced in.
  const span = (net, skip = -1, must = -1) => {
    const up = seq(net.n), root = (i) => (up[i] === i ? i : root(up[i])); let sum = 0, parts = net.n;
    const take = (l) => { const a = root(l.a), b = root(l.b); if (a !== b) { up[a] = b; sum += l.w; parts -= 1; } };
    if (must >= 0) take(net.links[must]); net.links.filter((_, i) => i !== skip).sort((p, q) => p.w - q.w).forEach(take); return parts === 1 ? sum : Infinity;
  };
  // 1: in every cheapest net, 2: in some, 0: in none.
  const sorts = (net) => { const best = span(net); return net.links.map((_, i) => (span(net, i) > best ? 1 : span(net, -1, i) === best ? 2 : 0)); };
  const draw = (net, dash = -1) => ({ type: 'net', spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: 'ABCDEFG'[i] })), links: net.links.map((l, i) => ({ a: l.a, b: l.b, w: l.w, ...(i === dash ? { dash: true } : {}) })) });
  ODD.set({
    id: 'maskedball',
    ideas: [
      {
        term: 'Bitwise AND of Numbers Range', idea: 'AND over all numbers from a to b keeps only the lamps that are lit in every one of them. Everything after the first place where a and b differ changes on the way, so only the front they share can survive.',
        formula: 'shift both right until equal, then shift back', use: 'Blocks of addresses in firewalls and routing tables, areas of phone numbers: a fixed front and a free rest.',
        breaks: 'It takes minutes for a wide range, because somebody loops over every number in it. The first and the last number are enough.',
        steps: [
          (r) => {
            const k = r.int(1, 2), front = [r.int(1, 9), r.int(0, 9)].slice(0, k), d = r.int(1, 5), e = d + r.int(1, 3), tail = seq(3 - k).map(() => r.int(1, 8)), lo = Number([...front, d, ...tail].join('')), hi = Number([...front, e, ...tail].join(''));
            return { kind: 'mark', from: 'Sign painter', goal: 'Which digits of the first door can go on the stencil?', say: `The doors run from ${lo} to ${hi}, none left out. One stencil for the digits that are the same on every door.`, pic: { type: 'row', items: String(lo).split(''), max: 66 }, want: seq(k), fills: ['sage'], miss: Object.fromEntries(seq(4).filter((i) => i >= k).map((i) => [i, i === k ? 'The first and the last door already differ there.' : `Both ends agree there. But ${i === 3 ? lo + 1 : lo + 10} is a door as well.`])), rule: { under: 'One that never changes is still missing.' }, nudge: 'Think of the doors in between, not only of the two ends.', aha: `Only the front they share: ${front.join('')}. After the first digit that differs, every digit changes on the way.` };
          },
          (r) => {
            const a = r.int(17, 58), b = a + r.int(1, 9); let k = 0; while (a >> k !== b >> k) k += 1; if (b > 63 || k < 2 || k > 4 || !(a >> k)) return null;
            return { kind: 'dial', goal: 'Cover places from the right until both rows are the same.', say: `The upper row is ${a}, the lower row is ${b}. Cover no more than you have to.`, frames: seq(7).map((i) => ({ type: 'grid', side: [String(a), String(b)], cells: [a, b].map((n) => bits(n, 6).map((t, c) => (c >= 6 - i ? { t: '', fill: 'lilac' } : { t, fill: t ? 'butter' : 'paper' }))), max: 48 })), want: k, start: 0, low: 'There is still a place where the two rows differ.', high: 'They were the same with fewer covered.', ends: ['none', 'all'], nudge: 'Find the first place from the left where they differ.', aha: `Left over, with zeros behind it: ${(a >> k) << k}. Those lamps are lit in every number from ${a} to ${b}.` };
          },
          (r) => {
            const k = r.int(2, 5), lo = r.int(1, 2 ** (8 - k) - 1) * 2 ** k, hi = lo + 2 ** k - 1, ans = 32 - k;
            return { kind: 'pad', from: 'Imani, network', goal: 'How many places do they all share, from the left?', say: `One firewall rule for the addresses 10.0.0.${lo} to 10.0.0.${hi}, and no others. The first 24 places are the same anyway.`, pic: { type: 'grid', side: [String(lo), String(hi)], cells: [bits(lo, 8), bits(hi, 8)], max: 40 }, answer: ans, traps: slips(ans, [[8 - k, 'In the last part, yes. Now add the 24 before it.'], [24, 'That lets in the whole street: 256 addresses.'], [32, 'With all 32 fixed, a single address is left.'], [k, 'Those are the places that change.']]), nudge: 'The picture shows the last 8 places. How many agree?', aha: `The rule is 10.0.0.${lo}/${ans}: ${ans} places fixed, ${k} free, so ${2 ** k} addresses.` };
          },
          { kind: 'mark', from: 'Dilip, review', goal: 'Which ranges leave no lamp at all?', say: 'We keep only the lamps that are lit in every single number of the range, both ends included.', pic: { type: 'grid', cells: [['5 to 7', '7 to 8'], ['12 to 15', '3 to 4'], ['15 to 17', '9 to 14']], wide: 150, max: 62 }, want: [1, 3, 4], fills: ['rose'], miss: { 0: '101, 110, 111: the first lamp stays lit.', 2: '1100 up to 1111: the first two stay lit.', 5: '1001 up to 1110: the first lamp stays lit.', 1: '0111, then 1000. What do they share?', 3: '011, then 100. What do they share?', 4: 'What do 01111 and 10000 share?' },
            nudge: 'Write both ends as lamps. Do they have equally many places?', aha: 'Going up to 4, 8 or 16 lights a new first lamp and puts out all the others.' },
        ],
      },
      {
        term: 'Minimum Array End', idea: 'n rising numbers whose AND is x: how small can the last one be? Every number must contain the lamps of x. The other places are then a counter of their own, and it starts at zero.',
        formula: 'write n − 1 into the zero places of x', use: 'Ids with a fixed part, such as a region or a shard in the middle. The free places are one counter that runs around it.',
        breaks: 'Negative results, or results that are too small, for a large n. The counter has run past 32 places: use BigInt or a 64-bit number.',
        steps: [
          (r) => {
            const free = r.int(3, 4), fixed = r.int(1, 2), ans = 2 ** free, places = r.shuffle([...seq(free).map(() => ''), ...seq(fixed).map(() => ({ art: 'star', fill: 'butter' }))]);
            return { kind: 'pad', from: 'Host of the ball', goal: 'How many guests can come at most?', say: 'Every mask has the stars. In each empty place there is a feather, or none. No two masks may be alike.', pic: { type: 'row', items: places, max: 58 }, answer: ans, traps: slips(ans, [[free * 2, 'Each empty place doubles the number. It does not add two.'], [ans - 1, 'A mask without any feather is a mask, too.'], [free, 'One feather each. And two at once, or none?'], [2 ** (free + fixed), 'The stars are not a choice. Everybody has them.']]), nudge: 'Begin with a single empty place. Then add the next one.', aha: `${seq(free).map(() => 2).join(' × ')} = ${ans} masks. The stars change nothing about that.` };
          },
          (r) => {
            const set = r.sample([0, 1, 2, 3, 4], 2), g = r.int(4, 8), free = seq(5).filter((i) => !set.includes(i)), v = bits(g - 1, 3), all = seq(5).map((i) => (set.includes(i) ? 1 : v[free.indexOf(i)]));
            return { kind: 'fill', goal: `What does guest ${g} have in the free places?`, say: 'The free places count up like a number. Guest 1 has 000 there, guest 2 has 001, guest 3 has 010.', pic: { type: 'grid', head: ['16', '8', '4', '2', '1'], cells: [seq(5).map((i) => (set.includes(i) ? { t: 1, fill: 'butter' } : ''))], max: 58 }, slots: free.slice().reverse(), want: Object.fromEntries(free.map((i, j) => [i, v[j]])), tray: [0, 1], reuse: true, no: 'The first guest carries 0. So which number does this one carry?', nudge: `Guest ${g} comes ${g - 1} steps after guest 1.`, aha: `Guest ${g} carries ${g - 1}, spread over the free places. The whole mask reads ${Number.parseInt(all.join(''), 2)}.` };
          },
          (r) => {
            const d = r.int(3, 9), n = r.int(13, 98), m = n - 1, ans = Math.floor(m / 10) * 100 + d * 10 + (m % 10), wrong = Math.floor(n / 10) * 100 + d * 10 + (n % 10);
            return { kind: 'pad', from: 'Soledad, box office', goal: `Which code does order number ${n} get?`, say: `Our codes have three digits, and the middle one is always ${d}. They count up without a gap: 0${d}0, 0${d}1, 0${d}2 and so on.`, answer: ans, traps: slips(ans, [[wrong, 'The first order has zeros on both sides. So the count begins at 0.'], [m * 10 + d, `The ${d} belongs in the middle.`], [n * 10 + d, `The ${d} belongs in the middle, and the count begins at 0.`]]), nudge: `Cover the ${d}. What do the other two digits do?`, aha: `Order ${n} is number ${m}, counted from 0. The ${d} goes between its two digits: ${ans}.` };
          },
          { kind: 'choose', from: 'Kwame, review', goal: 'Which line finds the next mask?', say: 'v is the last mask as a number, x has the lamps that every mask needs. I want the next larger number that has them all.', mono: true, right: 'v = (v + 1) | x', wrong: [['v = (v | x) + 1', 'With v = 5 and x = 5 you get 6. The last lamp of x is gone.'], ['v = v + x', 'With v = 5 and x = 5 you get 10, and that has neither lamp of x.'], ['v = (v + 1) & x', 'With v = 5 and x = 5 you get 4. That goes down.']],
            nudge: 'Try it with v = 5 and x = 5. After 101 comes 111.', aha: 'Add one, then put the fixed lamps back on. The counting goes on in the free places only.' },
        ],
      },
      {
        term: 'Critical and Pseudo-Critical Edges', idea: 'Critical lines are in every cheapest net that joins all places, pseudo-critical ones only in some. A line has a stand-in when it lies on a ring with an equally dear one, and nothing on that ring is dearer.',
        formula: 'ties decide: one dearest line on a ring, or two', use: 'Contracts with line providers, roads in a repair plan, cables between data centres: which one gives the other side all the power?',
        breaks: 'The result changes when you shuffle the list of lines. One cheapest net was taken for the only one. Test each line on its own.',
        steps: [
          (r) => {
            const w = r.int(3, 5), far = w + r.int(3, 5), flip = r.chance(0.5), at = r.pick([1, 2]), links = r.shuffle([[0, 1, w], [1, 2, w], [2, 3, w], [3, 0, w], [at, 4, far]]).map(([a, b, c]) => ({ a, b, w: c })), tail = links.findIndex((l) => l.b === 4), spots = [[0, 0], [110, 0], [110, 110], [0, 110], [230, 55]].map(([x, y]) => ({ x: flip ? 230 - x : x, y, art: 'house' }));
            return { kind: 'trace', from: 'Power company', goal: 'Tap the cable you cannot do without.', say: 'Every house needs power, whichever way round. The numbers are prices, and I would like to save.', pic: { type: 'net', spots, links }, touch: 'links', path: [`l${tail}`], tempting: `l${tail ? 0 : 1}`, no: 'Without that one, power comes round the other side of the ring.', nudge: 'Take one away in your mind. Does a house go dark?', aha: `It costs ${far}, more than any other, and still it has no stand-in.` };
          },
          (r) => {
            const net = G.make(r, { n: 5, links: 7, cols: 3, weights: [2, 6] }), is = sorts(net), count = (k) => is.filter((x) => x === k).length; if (net.links.length < 6 || count(1) < 1 || count(2) < 2 || count(2) > 4 || count(0) < 1) return null;
            return { kind: 'mark', goal: 'Which cables are in every cheapest plan, which only in some?', say: 'All places must be joined, for the lowest total. One tap: in every cheapest plan. Two taps: only in some of them.', pic: draw(net), touch: 'links', want: Object.fromEntries(is.map((k, i) => [`l${i}`, k]).filter(([, k]) => k)), fills: ['sage', 'butter'], miss: Object.fromEntries(is.map((k, i) => { const l = net.links[i], name = `${'ABCDE'[l.a]} to ${'ABCDE'[l.b]}`; return [`l${i}`, k === 1 ? `Leave ${name} out, and nothing equally cheap replaces it.` : k === 2 ? `${name}: another line at the same price can take its place.` : `${name} lies on a ring where all the others are cheaper.`]; })), nudge: 'Look at each ring. Is its dearest line alone, or are there two?', aha: `${count(1)} fixed, ${count(2)} with a stand-in, ${count(0)} never used. The lowest total is ${span(net)}.` };
          },
          (r) => {
            const net = G.make(r, { n: 5, links: 7, cols: 3, weights: [2, 9] }), best = span(net), is = sorts(net), can = is.map((k, i) => i).filter((i) => is[i] === 1 && span(net, i) < Infinity && span(net, i) - best !== net.links[i].w && span(net, i) - best > 1); if (!can.length) return null;
            const i = r.pick(can), w = net.links[i].w, without = span(net, i), ans = without - best;
            return { kind: 'pad', from: 'Anouk, data lines', goal: 'Without the dashed line, how much dearer is the cheapest net?', say: 'We rent the cheapest lines that join all five offices. Now the owner of the dashed one asks for more money.', pic: draw(net, i), answer: ans, traps: slips(ans, [[w, 'That is its own price. Something else has to take its place.'], [w + ans, 'That is what the stand-in costs. But you save the old line.'], [without, 'That is the whole net without it. How much more is that than before?'], [best, 'That is the whole net with it. What does it cost without?']]), nudge: 'Cut it. Which is the cheapest line that joins the two halves again?', aha: `${w} goes out, ${w + ans} comes in: ${ans} more. That is how far the owner can push the price.` };
          },
          { kind: 'pair', from: 'Wiktor, network', goal: 'What does each result say about the line?', say: 'I build the cheapest net again, once without a certain line and once with that line forced in. Then I compare the totals.', pairs: [['Without it: dearer', 'It is in every cheapest net', 'If one could do without it, the total would stay the same.'], ['Forced in: dearer', 'It is in no cheapest net', 'If a cheapest net had it, forcing it in would cost nothing.'], ['Both times: no change', 'An equal line can take its place', 'It may stay and it may go: there is a stand-in.']], extra: [['It is the dearest line of all', 'Neither total says that. The dearest line can be the only way across.']],
            nudge: 'Think of the ring with two equally dear lines.', aha: 'Two tests for each line: leave it out, force it in. Together they sort every line.' },
        ],
      },
      {
        term: 'Partition Array Into Two Equal Sums', idea: 'Can the numbers be split into two groups with the same total? Then one group makes exactly half of everything. Collect all totals that can be reached, number by number, and see whether half is among them.',
        formula: 'n × half small steps instead of 2ⁿ splits', use: 'Sharing work between two machines, two vans or two people. In real life close is often good enough, and much cheaper to find.',
        breaks: 'Slow, although there are only a few numbers: the totals are huge. Count in larger units, such as minutes instead of milliseconds.',
        steps: [
          (r) => {
            const v = seq(5).map(() => r.int(2, 9)), all = v.reduce((a, b) => a + b, 0), half = all / 2, ways = seq(32).filter((m) => v.reduce((s, x, i) => s + ((m >> i) & 1 ? x : 0), 0) === half).length; if (all % 2 || !ways || ways > 4 || new Set(v).size < 4) return null;
            return { kind: 'mark', from: 'Two porters', goal: 'Load the first porter with exactly half.', say: 'One load, two backs. Nobody wants to carry more than the other. The numbers are kilos.', pic: { type: 'row', items: v.map((t) => ({ art: 'crate', t: String(t) })), max: 64 }, rule: { name: 'sum', values: v, want: half }, nudge: 'Add everything up first. How much is half of it?', aha: `Half of ${all} is ${half}. Once one pile weighs that, the other is right by itself.` };
          },
          (r) => {
            const c = r.sample([1, 2, 3, 4, 5, 6, 7], 3), sum = c.reduce((a, b) => a + b, 0); if (sum < 9 || sum > 13) return null; const had = new Set([0]), path = c.map((x) => { const fresh = [...had].map((s) => s + x).filter((s) => !had.has(s)).sort((a, b) => a - b); fresh.forEach((s) => had.add(s)); return fresh; }); if (path.some((p) => !p.length) || path.flat().length < 6) return null;
            const asks = [`The first crate weighs ${c[0]}. Which total can you load now, besides 0?`, `Now a crate of ${c[1]} comes along. Which totals are new?`, `And one of ${c[2]}. Which totals are new?`, 'That is all you can load.'];
            return { kind: 'trace', goal: 'Tap the totals that each new crate makes possible.', say: asks[0], asks, pic: { type: 'grid', cells: [seq(7), seq(7).map((i) => i + 7)].map((l) => l.map((t) => (t ? { t } : { t, fill: 'sage' }))), max: 46 }, touch: seq(14).slice(1), path, trail: 'sage', no: 'The crates that are here so far do not make that.', nudge: 'Take each total you had, and add the new crate.', aha: 'The new crate is added to every total you had before, 0 included. No list of combinations.' };
          },
          { kind: 'choose', from: 'Astrid, test servers', goal: 'What do you tell Astrid?', say: 'Eight test files take 5, 7, 4, 6, 9, 3, 8 and 5 minutes. I want two machines that finish at the very same minute.', right: 'With these files it cannot be done', wrong: [['Longest file first, always to the emptier machine', 'That gets close. The very same minute was the wish. Add them all up.'], ['Four files for each machine', 'The same number of files is not the same number of minutes.'], ['Try all 128 ways to split them', 'You can save yourself the trouble. Add up the minutes first.']],
            nudge: 'Add up the minutes before you move any file.', aha: 'The total is 47, and 47 has no half. One addition instead of 128 attempts.' },
          { kind: 'trace', from: 'Mateo, review', goal: 'For 2 and 6 it says: yes, they split evenly. Tap why.', say: 'Each number may be used once. half is 4 here.', pic: { type: 'tokens', lines: ['ok[0] = true', 'for (const x of items) {', '  for (⟦loop:let s = x; s <= half; s++⟧)', '    if (⟦ask:ok[s - x]⟧) ⟦set:ok[s] = true⟧', '}', 'return ⟦end:ok[half]⟧'] }, path: ['loop'], tempting: 'ask', miss: { ask: 'The question is right: could the rest be reached before x came?', set: 'Right, as long as x has not been used yet.', end: 'Right: half is what we are after.' }, nudge: 'Follow x = 2: first s is 2, then 3, then 4.',
            aha: 'Going up, the 4 is built on the 2 that was set a moment ago. Go down from half instead.' },
        ],
      },
      {
        term: 'Design a Hit Counter', idea: 'Only the last few minutes count, and they move along with the clock. New hits come in at one end, old ones drop out at the other. In a ring of slots, the newest writes over the oldest, so nothing ever grows.',
        formula: 'slot = time mod number of slots', use: 'Login attempts, request limits, live visitor numbers, alarms: everything that says "in the last few minutes".',
        breaks: 'After a quiet spell, old hits come back. The slot still holds a count from the round before. Store the time with each slot and compare it.',
        steps: [
          (r) => {
            const now = r.int(24, 48), old = r.int(2, 4), gone = r.sample(seq(11).map((i) => now - 11 - i), old), live = r.sample(seq(9).map((i) => now - 9 + i), 6 - old), all = [...gone, ...live].sort((a, b) => a - b);
            return { kind: 'mark', from: 'Barkeeper', goal: 'Which stamps no longer count?', say: `It is 8:${now}. A stamp is good for ten minutes at the bar, then you need a new one.`, pic: { type: 'row', items: all.map((t) => `8:${String(t).padStart(2, '0')}`), max: 58 }, want: seq(old), fills: ['rose'], rule: { over: 'That one is less than ten minutes old.', under: 'One of the others is too old as well.' }, nudge: 'What was the time ten minutes ago?', aha: `The first ${old} are out. They always drop out at the old end, so nobody has to look at the rest.` };
          },
          (r) => {
            const t = r.sample(seq(26).map((i) => i + 6), 4).sort((a, b) => a - b); if (new Set(t.map((x) => x % 5)).size < 4 || t[3] - t[0] < 8) return null; const asks = [...t.map((x) => `Minute ${x}. A coin comes in. Which jar?`), 'Four coins, and still only five jars.'];
            return { kind: 'trace', goal: 'Jar 0 takes minutes 0, 5, 10 and so on. Which jar now?', say: asks[0], asks, pic: { type: 'row', items: seq(5).map((i) => ({ art: 'jar', t: String(i) })), max: 64 }, path: t.map((x) => x % 5), trail: 'butter', no: 'Go round: five minutes later it is the same jar again.', nudge: 'Take away fives as long as you can. What is left?', aha: `Minute ${t[3]} goes into jar ${t[3] % 5}. Empty it first: what is in there is at least five minutes old.` };
          },
          (r) => {
            const n = r.pick([60, 90, 120, 150, 300]);
            return { kind: 'pad', from: 'Soraya, API', goal: 'How many can one user squeeze into two seconds?', say: `Each user may send ${n} requests a minute. I keep one counter for each user and set it back to 0 when a new minute begins.`, answer: 2 * n, traps: slips(2 * n, [[n, 'Within one minute, yes. What if the two seconds lie across the change?'], [n / 30, 'That is an even flow. Somebody who wants to annoy you is not even.'], [2, 'One a second? Nothing in this rule asks for that.']]), nudge: 'Think of the last second of one minute and the first of the next.', aha: `${n} at 11:59:59 and ${n} more at 12:00:00. A window that moves along would have said no.` };
          },
          { kind: 'choose', from: 'Mila, live stats', goal: 'What do you keep in memory?', say: '50,000 hits a second at peak. A board shows the hits of the last five minutes and is brought up to date once a second.', right: '300 counters, one for each second', wrong: [['The time of every hit', '15 million times at peak, to show a single number.'], ['One total, set to 0 every five minutes', 'Right after the reset, the board says that nobody is here.'], ['One total, minus the hits that are too old', 'And how many got too old in this second? The total cannot tell.']],
            nudge: 'How finely does the board look at time?', aha: 'Nobody asks for less than a second, so a second is one number. 300 of them, whatever happens.' },
        ],
      },
    ],
  });
})();
})();
