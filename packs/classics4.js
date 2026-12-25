// Chain Yard
(() => {
// Paper Chain: links that only know the next one. Turn them, zip them, walk them with two walkers.
(() => {
  const seq = (n) => [...Array(n).keys()], up = (a, b) => a - b, ABC = [...'ABCDEFGHKLMNPRST'], ORD = ['', 'last', 'second', 'third', 'fourth'];
  // A path with a ring at its end: t places before the ring, c places in it.
  const where = (t, c, s) => (s < t ? s : t + ((s - t) % c));
  const ringSpots = (t, c) => { const R = 1.15; return seq(t + c).map((i) => { if (i < t) return { x: i, y: 0 }; const a = Math.PI + (2 * Math.PI * (i - t)) / c; return { x: t + R + R * Math.cos(a), y: R * Math.sin(a) }; }); };
  const ringLinks = (t, c) => seq(t + c).map((i) => ({ a: i, b: i + 1 < t + c ? i + 1 : t }));
  ODD.set({
    id: 'chains',
    ideas: [
      {
        term: 'Reverse Linked List', idea: 'Walk along once. At each link, note the next one, turn the arrow back to the link before, and step on. When you fall off the end, the last link you stood on is the new front. Nothing is copied and nothing moves in memory.',
        formula: 'n steps, three names: prev, cur, next', use: 'Paths that were stored backwards, undo chains, and as a part of larger jobs: turning half a chain, or a stretch of it.',
        breaks: 'The result has one item, or a part of it is missing. Check that nothing is overwritten before somebody holds on to it.',
        steps: [
          (r) => {
            const P = r.sample(['Door', 'Tree', 'Well', 'Gate', 'Barn', 'Bridge', 'Pond'], 4);
            return { kind: 'fill', goal: 'The hunt should run backwards. What will each note say?', say: `A treasure hunt: each note names the next place. It begins at ${P[0]}. From now on it should begin at ${P[3]}.`, pic: { type: 'table', cols: ['place', 'note now', 'new note'], rows: P.map((p, i) => [p, P[i + 1] || 'the end', '']) }, slots: [2, 5, 8, 11], want: { 2: 'the end', 5: P[0], 8: P[1], 11: P[2] }, tray: r.shuffle([...P, 'the end']), no: 'Each new note names the place that used to come before.',
              miss: { 2: 'Going backwards, the hunt stops here.', 5: `Going backwards, what comes after ${P[1]}?`, 8: `Going backwards, what comes after ${P[2]}?`, 11: `Going backwards, what comes after ${P[3]}?` }, nudge: 'Walk it from the last place. Where do you go next?', aha: 'No place moved. Each note now names the place before it, and the first one says the end.' };
          },
          (r) => {
            const L = r.sample(ABC, 5), spots = L.map((t, i) => ({ x: i, y: i % 2, t })), pic = (done) => ({ type: 'net', directed: true, spots, links: [1, 2, 3].map((i) => ({ a: i, b: i <= done ? i - 1 : i + 1 })) }), at = (done, note) => ({ pic: pic(done), fills: { [done + 1]: 'butter', ...(note ? { [done + 2]: 'sky' } : {}) } });
            return { kind: 'trace', goal: 'Turn the arrows round, one by one. You stand on yellow.', pic: { ...pic(0), spots: spots.map((s, i) => (i === 1 ? { ...s, fill: 'butter' } : s)) }, touch: 'nodes', path: [2, 0, 3, 1], tempting: 0, looks: [at(0), at(0, 1), at(1), at(1, 1), at(2)],
              asks: [`The arrow of ${L[1]} is next. Which place would you lose by turning it? Tap that one first.`, `${L[2]} is noted. Where should the arrow of ${L[1]} point now?`, `On to ${L[2]}. Which place would you lose here?`, `${L[3]} is noted. And where should the arrow of ${L[2]} point?`],
              whys: [`Only the arrow of ${L[1]} knows the way to ${L[2]}. Once it is turned, that way is gone.`, `Backwards means: ${L[1]} points to the one before it.`, `Only the arrow of ${L[2]} knows the way to ${L[3]}.`, `Backwards means: ${L[2]} points to the one before it.`], nudge: 'Once an arrow is turned, who still knows the way on?', aha: 'Note the next one, turn the arrow, step on. Three moves for each link, nothing else.' };
          },
          { kind: 'choose', from: 'Anselm, route planner', goal: 'How do you get it the right way round?', say: 'Each stop remembers the stop we came from and nothing else. Reading from the goal, the route comes out backwards. 90,000 stops.', right: 'Walk back once, turning each arrow on the way',
            wrong: [['For each stop in turn, walk from the goal to find it', 'The first stop takes 90,000 steps, the next one 89,999. Four billion in all.'], ['Let each stop remember the next one as well', 'While we search, nobody knows yet which next stop leads to the goal.'], ['Sort the stops by their distance to the goal', 'Nobody stored a distance. Each stop knows one thing only.']], nudge: 'It is the treasure hunt, with more places.', aha: 'One walk back, 90,000 small turns. The route is the same chain, read from its other end.' },
          { kind: 'trace', from: 'Priya, review', goal: 'Five links go in, one comes out. Which line comes too late?', say: 'It should turn the whole chain round.', pic: { type: 'tokens', lines: ['let prev = null, cur = head', 'while (cur) {', '  ⟦turn:cur.next = prev⟧', '  ⟦save:const next = cur.next⟧', '  ⟦keep:prev = cur⟧', '  ⟦step:cur = next⟧', '}', '⟦end:return prev⟧'] }, path: ['save'], tempting: 'turn',
            miss: { turn: 'This has to happen. But look at what it wipes out.', keep: 'prev is the last link that was turned. In the right place.', step: 'It steps to what was noted. But what was noted?', end: 'prev is the new front. Right.' }, nudge: 'What is in next after the first round?', aha: 'By then cur.next is already null, so the walk ends at once. Note the way on first.' },
        ],
      },
      {
        term: 'Merge Two Sorted Lists', idea: 'Both chains are sorted, so the smallest link of all is at one of the two fronts. Take the smaller front, hang it on the result and compare again. Every comparison places one link for good.',
        formula: 'at most n + m − 1 comparisons', use: 'Sorted logs, search results from two shards, the second half of merge sort. It needs two open items in memory, whatever the size.',
        breaks: 'The end is missing, or a stray zero stands in front. Look at what happens after the loop, and at which link you return.',
        steps: [
          { kind: 'mark', goal: 'Which cards must you turn over to find the lowest of all?', say: 'Two rows of cards, face down. Each row is sorted, low on the left.', pic: { type: 'grid', cells: [Array(6).fill({ t: '?', fill: 'sky' }), Array(6).fill({ t: '?', fill: 'peach' })], max: 50 }, want: [0, 6], fills: ['butter'], tempting: [0],
            miss: { 0: 'The lowest card of the first row lies here.', 6: 'The second row may hold the lowest of all, so its front counts too.', ...Object.fromEntries([1, 2, 3, 4, 5, 7, 8, 9, 10, 11].map((i) => [i, 'A card at least as low lies to its left.'])) }, nudge: 'Where is the lowest card of one row?', aha: 'Each row is in order, so only its front can be the lowest. Two looks, however long the rows.' },
          (r) => {
            const all = r.sample(seq(48).map((i) => i + 2), 7), a = all.slice(0, 4).sort(up), b = all.slice(4).sort(up), path = [], whys = []; let i = 0, j = 0, compared = 0;
            while (i < 4 || j < 3) { const both = i < 4 && j < 3, one = j >= 3 || (i < 4 && a[i] < b[j]); whys.push(both ? `The two fronts are ${a[i]} and ${b[j]}. The lower one goes next.` : 'One row is used up. The other follows as it is.'); if (both) compared++; path.push(one ? i++ : 4 + j++); }
            const rest = 7 - compared; return { kind: 'trace', goal: 'Tap the cards in rising order, across both rows.', say: 'Now they are open. You still only need to look at two of them at a time.', pic: { type: 'grid', cells: [a.map((t) => ({ t, fill: 'sky' })), [...b.map((t) => ({ t, fill: 'peach' })), null]], max: 58 }, path, count: true, whys, nudge: 'What is the first card left in each row?', aha: `${compared} comparisons for 7 cards. ${rest === 1 ? 'The last one' : `The last ${rest}`} came along without any.` };
          },
          { kind: 'choose', from: 'Sanne, servers', goal: 'How do the two logs become one?', say: 'Two servers, two logs of 40 GB, each in order of time. My laptop has 16 GB of memory. I need a single log, in order.', right: 'Read both line by line, write the earlier one',
            wrong: [['Put one behind the other and sort the lot', '80 GB sorted from scratch, although both parts were in order already.'], ['Write one line from each, always in turn', 'One server may write a hundred lines while the other writes one.'], ['Load one log, then insert the lines of the other', '40 GB do not fit into 16. And every insert has to search for its place.']], nudge: 'Which two lines can be the earliest of all?', aha: 'Two open lines in memory, 80 GB on the disk. Only the fronts matter.' },
          { kind: 'choose', from: 'Goran, review', goal: 'The loop ends when one chain is used up. What comes next?', pic: { type: 'code', lines: ['while (a && b) {', '  // hang the lower one on tail,', '  // move that chain and tail on', '}', '// ?'] }, mono: true, right: 'tail.next = a ?? b',
            wrong: [['tail.next = null', 'That cuts off whatever was left over.'], ['tail.next = a', 'If a ran out first, the rest of b is lost.'], ['while (b) b = b.next', 'That walks along the rest and hangs it nowhere.']], nudge: 'One of the two still has links. Do you know which?', aha: 'The rest is in order already. One arrow takes all of it along.' },
        ],
      },
      {
        term: 'Linked List Cycle', idea: 'Send two walkers along the chain, one at double speed. If the chain ends, the fast one falls off. If it runs in a ring, the fast one gains a step each round and must land on the slow one. No list of visited links is needed.',
        formula: 'one step, two steps: if they meet, it is a ring', use: 'Redirects that lead back to themselves, "manager of" chains that never reach the top, playlists that contain each other.',
        breaks: 'It sees a ring in every list, or it crashes on some. Compare the walkers only after they have moved, and test very short lists.',
        steps: [
          (r) => {
            const t = r.int(1, 3), c = r.int(3, 5), k = Math.ceil(t / c) * c, spots = ringSpots(t, c), links = ringLinks(t, c);
            return { kind: 'dial', goal: 'Turn the clock on until the two stand together again.', say: 'A path in the wood. Slow takes one step a minute, fast takes two. Nobody knows whether the path ends.', frames: seq(k + c).map((m) => { const s = where(t, c, m), f = where(t, c, 2 * m); return { type: 'net', directed: true, spots: spots.map((p, i) => (i === s && i === f ? { ...p, t: 'both', fill: 'butter' } : i === s ? { ...p, t: 'slow', fill: 'sky' } : i === f ? { ...p, t: 'fast', fill: 'rose' } : { ...p, t: '' })), links }; }), ticks: seq(k + c).map((m) => `minute ${m}`), want: k, start: 0,
              low: 'Not together yet. Let them walk on.', high: 'They stood together earlier. Turn back a little.', nudge: 'Once both are in the ring, fast gains one step a minute.', aha: `Together in minute ${k}. On a path that ends, fast is gone and they never meet.` };
          },
          (r) => {
            const t = r.int(1, 2), c = r.int(3, 4), L = r.sample(ABC, t + c), spots = ringSpots(t, c).map((p, i) => ({ ...p, t: L[i] })), at = (s) => L[where(t, c, s)];
            return { kind: 'fill', goal: 'Fast takes two steps a minute. Where does it stand?', say: `Both start at ${L[0]}. The places of slow are filled in already.`, pic: { type: 'group', way: 'down', share: [3, 2], pics: [{ type: 'net', directed: true, spots, links: ringLinks(t, c) }, { type: 'grid', touch: true, head: seq(c).map((i) => `${i + 1} min`), side: ['slow', 'fast'], cells: [seq(c).map((i) => ({ t: at(i + 1), fill: 'sky' })), seq(c).map(() => '')], max: 48 }] },
              slots: seq(c).map((i) => c + i), want: Object.fromEntries(seq(c).map((i) => [c + i, at(2 * (i + 1))])), tray: [...L].sort(), reuse: true, no: 'Two arrows on from where it stood a minute before.', nudge: 'Put a finger on the path and move it two arrows each time.', aha: `Minute ${c}: both stand at ${at(c)}. Only a ring lets fast come back to slow.` };
          },
          { kind: 'choose', from: 'Ivo, build tools', goal: 'How do you find out whether it goes in circles?', say: 'A settings file can extend another, which extends another. Today the loader never finishes. Chains can be millions long, and memory is tiny.', right: 'Two readers, one of them twice as fast',
            wrong: [['Keep a list of all the files seen so far', 'It works until a list of millions meets the tiny memory.'], ['Give up after a thousand files', 'An honest chain of two thousand would be called a circle.'], ['Compare each file with the very first one', 'The circle may lead back to the third file and never to the first.']], nudge: 'What would happen on the path in the wood?', aha: 'Two names in memory, however long the chain. If they meet, it goes in circles.' },
          (r) => {
            const list = r.sample(seq(14), 6), want = seq(6).filter((i) => list[i] % 2 === 0); if (want.length < 2 || want.length > 4) return null;
            return { kind: 'mark', from: 'Ping, review', goal: 'None of these lists has a ring. Which lengths crash the loop?', say: 'Both start on the first link. while (fast.next) { slow = slow.next; fast = fast.next.next }', pic: { type: 'grid', cells: [list.slice(0, 3), list.slice(3)].map((x) => x.map((n) => ({ t: String(n), fill: 'sky' }))), wide: 90, max: 60 }, want, fills: ['rose'],
              miss: Object.fromEntries(list.map((n, i) => [i, n === 0 ? 'There is no first link to ask for its next.' : n % 2 ? `Here fast stops on link ${n}, the last one. No crash.` : `From link ${n - 1}, fast jumps past link ${n} onto nothing. Then it asks nothing for its next.`])), nudge: 'Fast stands on 1, 3, 5 and so on. When does it fall off?', aha: 'Even lengths throw fast off the end, and an empty list never lets it start. Ask for fast, then fast.next.' };
          },
        ],
      },
      {
        term: 'Remove Nth Node From End', idea: 'Let one walker go ahead and let the second follow at a fixed distance. When the first is at the end, the second stands right before the link that has to go. One pass, and nobody needs to know how long the chain is.',
        formula: 'lead starts n links ahead of back', use: 'The last ten lines of a stream, the third last backup: whenever the end is only known once you are there.',
        breaks: 'It takes out the neighbour of the right one. Write down for a chain of five where both walkers stop, and count from there.',
        steps: [
          (r) => {
            const g = r.int(2, 3), n = 9, L = r.sample(ABC, n);
            return { kind: 'dial', goal: `Walk on until Ben stands ${ORD[g + 1]} from the end.`, say: `Ana and Ben walk along a train with a tight rope between them, ${g} coaches long. Ana goes first.`, frames: seq(n - g).map((i) => ({ type: 'row', items: L.map((t, j) => ({ t, fill: j === i ? 'butter' : j === i + g ? 'sage' : 'sky' })), arrows: [{ at: i, t: 'Ben' }, { at: i + g, t: 'Ana' }], max: 34 })), ticks: seq(n - g).map((i) => `Ana at ${L[i + g]}`), want: n - g - 1, start: 0,
              low: 'Count the coaches from the right end up to Ben.', high: 'Too far. Count from the right end.', nudge: 'Where must Ana be, with that rope?', aha: `When Ana is at the end, Ben is ${ORD[g + 1]} from the end. One walk, and nobody counted the train.` };
          },
          (r) => {
            const n = 7, k = r.int(2, 4), L = r.sample(ABC, n), T = n - k;
            return { kind: 'trace', goal: `Take the ${ORD[k]} link from the end out of the chain.`, pic: { type: 'row', chain: true, items: L.map((t) => ({ t, fill: 'sky' })), max: 36 }, path: [T, T - 1, T + 1], tempting: T - 1, asks: ['First tap the link that has to go.', `${L[T]} leaves. Whose arrow has to change?`, `And where does the arrow of ${L[T - 1]} point now?`],
              looks: [{}, { fills: { [T]: 'rose' } }, { fills: { [T]: 'rose', [T - 1]: 'butter' } }, { fills: { [T - 1]: 'butter', [T + 1]: 'sage' }, dims: [T] }], whys: ['Count from the right, and the last link is number one.', `Which link points at ${L[T]}?`, `The chain has to go on after ${L[T]}.`], nudge: 'An arrow belongs to the link it starts from.', aha: `The arrow of ${L[T - 1]} changed, one link earlier. So that is where the second walker has to stop.` };
          },
          { kind: 'choose', from: 'Wiebke, data feeds', goal: 'How do you catch that reading?', say: '90 GB of readings come through a pipe, once. When it stops, I need the one that was 1,000th from the end. Memory holds a few thousand.', right: 'Always keep the latest 1,000',
            wrong: [['Count them all, then read them again', 'They come through the pipe once. There is no again.'], ['Keep everything until it stops', '90 GB do not fit where a few thousand readings do.'], ['Keep every thousandth one', 'The pipe stops where it likes, mostly between two of those.']], nudge: 'Think of the rope between the two walkers.', aha: 'A rope of 1,000 readings travels along. When the pipe stops, its far end is your answer.' },
          (r) => {
            const L = r.int(5, 9);
            return { kind: 'pad', from: 'Hyun, review', goal: `The list has ${L} links, n goes from 1 to ${L}. Which n crashes?`, say: 'It takes out link n, counted from the end. For most n it works.', pic: { type: 'code', lines: ['let lead = head, back = head', 'for (let i = 0; i < n; i++)', '  lead = lead.next', 'while (lead.next) {', '  lead = lead.next', '  back = back.next', '}', 'back.next = back.next.next'] }, answer: L,
              traps: [[1, 'lead reaches the last link, back the one before it. That works.'], [L - 1, 'lead stands on the last link, back on the first. That works.'], [2, 'back ends two links before the end. That works.']], nudge: 'Where is lead after the first loop?', aha: `With n = ${L}, lead has left the list. Nobody stands before the first link, so put a dummy there.` };
          },
        ],
      },
      {
        term: 'Reorder List', idea: 'First, last, second, second last: a chain cannot be read from its end. So cut it in the middle, turn the back half round, and take one link from each half in turn. Three short passes instead of a search for the end each time.',
        formula: 'cut, turn, zip: no extra memory', use: 'Less a daily task than a habit worth keeping: split an awkward order into passes that you already trust.',
        breaks: 'The result loses its middle link, or never ends. Try it with four links and with five, and look at the place where the halves were joined.',
        steps: [
          (r) => {
            const n = r.int(5, 7), path = seq(n).map((i) => (i % 2 ? n - 1 - (i - 1) / 2 : i / 2));
            return { kind: 'trace', goal: 'Tap them in turn: first, last, second, second last, and so on.', say: 'A choir stands in line from small to tall. For the new line you take one from each end by turns.', pic: { type: 'row', bars: true, items: seq(n).map((i) => ({ n: i + 3, t: ABC[i], fill: 'sky' })), max: 46 }, path, count: true, whys: seq(n).map((i) => (i % 2 ? 'Now the last one that is left.' : 'Now the first one that is left.')), nudge: 'Front, back, front, back, until nobody is left.', aha: 'Easy with two hands. But a chain can only be walked from its front.' };
          },
          (r) => {
            const v = r.sample(seq(9).map((i) => i + 1), 6), back = [v[5], v[4], v[3]], zip = [v[0], v[5], v[1], v[4], v[2], v[3]];
            return { kind: 'fill', goal: 'Turn the back half round, then take one from each half.', say: 'Second row: the back half, turned round. Third row: one from the front half, one from the turned half, and so on.', pic: { type: 'grid', cells: [v.map((t, i) => ({ t, fill: i < 3 ? 'sky' : 'peach' })), [null, null, null, '', '', ''], ['', '', '', '', '', '']], side: ['chain', 'turned', 'mixed'], max: 44 }, slots: seq(9).map((i) => i + 9), want: Object.fromEntries([...back, ...zip].map((x, i) => [i + 9, x])), tray: [...v].sort(up), reuse: true, no: 'Go back to the chain on top and see which one is next.',
              miss: { ...Object.fromEntries([9, 10, 11].map((i) => [i, 'The back half runs the other way now. Its last one comes first.'])), ...Object.fromEntries(seq(6).map((i) => [i + 12, i % 2 ? 'Now one from the turned half.' : 'Now one from the front half, in its old order.'])) }, nudge: 'The front half is blue. It keeps its order.', aha: 'Cut in the middle, turn the back half, zip. Nobody ever had to walk to the end for one link.' };
          },
          { kind: 'pair', from: 'Sade, flash cards', goal: 'Three small jobs make this order. What does each one need?', say: '100,000 cards in one long chain, hardest first. I want the hardest, the easiest, the second hardest, the second easiest.', pairs: [['Find the middle', 'two walkers, one at double speed', 'When the fast one is at the end, the slow one is halfway. That finds a middle.'], ['Walk from the end', 'the arrows of one half turned round', 'Turned arrows let you walk the other way.'], ['Mix the halves', 'one link from each chain in turn', 'Taking turns makes one chain out of two.']], extra: [['two walkers with a fixed gap', 'That finds a place counted from the end. Nobody asks for one here.']],
            nudge: 'You have used each of these tools on this street.', aha: 'Three old tools in a row: two speeds, turned arrows, a zip. No new trick was needed.' },
          { kind: 'choose', from: 'Teun, review', goal: 'The mixed chain never ends. Which line is missing?', say: 'Printing the result does not stop. The same links come round and round.', pic: { type: 'code', lines: ['const mid = middle(head)', 'const back = reverse(mid.next)', '// ?', 'return zip(head, back)'] }, mono: true, right: 'mid.next = null',
            wrong: [['back.next = null', 'That keeps one link of the back half and drops the others.'], ['head.next = null', 'That drops everything after the first link.'], ['head = mid.next', 'Then the front half is gone.']], nudge: 'What does the front half still hang on?', aha: 'Cut the front half off, or its last arrow leads into the turned half and round again.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Link by Link: arrows that must lead to the right place. Copies, carries, rings and seams.
(() => {
  const seq = (n) => [...Array(n).keys()], up = (a, b) => a - b, ABC = [...'ABCDEFGHKLMNPRST'], fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
  // A row of boxes 0 to n - 1 whose notes lead from 0 along `way` and then back to its place t. All other notes name the boxes that are left.
  const notes = (r, n, len, t) => { const way = [0, ...r.sample(seq(n - 1).map((i) => i + 1), len - 1)], rest = seq(n).filter((i) => !way.includes(i)), mix = r.shuffle(rest), row = Array(n); way.forEach((b, i) => { row[b] = i + 1 < len ? way[i + 1] : way[t]; }); rest.forEach((b, i) => { row[b] = mix[i]; }); return { way, row }; };
  ODD.set({
    id: 'links',
    ideas: [
      {
        term: 'Copy List with Random Pointer', idea: 'Each link also points to some other link, anywhere in the list. Copy in two rounds: first make a twin of every link and note which belongs to which, then set the arrows by looking up the twin of each target.',
        formula: 'two rounds, one map from old to new', use: 'Duplicating anything whose parts refer to each other: forms with conditions, scenes in a game, rows with foreign keys.',
        breaks: 'Change the copy and the original changes too. Follow one arrow of the copy and check whether it ends on an old or on a new object.',
        steps: [
          (r) => {
            const k = r.int(0, 3), L = ABC.slice(0, 4), from = seq(4).filter((i) => i !== k), to = (i) => (i < k ? i + 1 : i - 1), bad = r.sample([0, 1, 2], r.int(1, 2)).sort(up), links = [...from.map((i) => ({ a: i, b: to(i) })), ...from.map((i, j) => ({ a: i + 4, b: bad.includes(j) ? to(i) : to(i) + 4 }))], ids = bad.map((j) => `l${j + 3}`);
            return { kind: 'trace', goal: 'The lower row is the copy. Tap every arrow that went wrong.', say: 'Each desk has a note saying who keeps the spare key. The whole office was copied, desk by desk and note by note.', pic: { type: 'net', directed: true, square: true, spots: [...L.map((t, x) => ({ x, y: 0, t, fill: 'peach' })), ...L.map((t, x) => ({ x, y: 1.4, t, fill: 'sky' }))], links }, touch: 'links', path: [ids.length > 1 ? ids : ids[0]], tempting: 'l0',
              miss: { l0: 'That is the old office. Nothing is wrong up there.', l1: 'That is the old office. Nothing is wrong up there.', l2: 'That is the old office. Nothing is wrong up there.' }, no: 'That one stays inside the new office, as it should.', nudge: 'Where would people from the new office go for the key?', aha: 'A copied note still names the old desk. It should name the copy of that desk.' };
          },
          (r) => {
            const old = r.sample(seq(20).map((i) => i + 11), 4), neu = r.sample(seq(30).map((i) => i + 61), 4), ref = seq(4).map((i) => r.pick(seq(4).filter((j) => j !== i))); if (new Set(ref).size < 3) return null;
            return { kind: 'fill', goal: 'Where should the note of each new desk point?', say: 'Each line shows an old desk and the new desk that is its copy.', pic: { type: 'table', cols: ['old desk', 'points to', 'new desk', 'points to'], rows: seq(4).map((i) => [String(old[i]), String(old[ref[i]]), String(neu[i]), '']) }, slots: seq(4).map((i) => i * 4 + 3), want: Object.fromEntries(seq(4).map((i) => [i * 4 + 3, String(neu[ref[i]])])), tray: [...neu, ...old.slice(0, 2)].sort(up).map(String), reuse: true, no: 'A new note names a new desk: the copy of the old target.',
              miss: Object.fromEntries(seq(4).map((i) => [i * 4 + 3, `The old desk points to ${old[ref[i]]}. Which new desk is the copy of ${old[ref[i]]}?`])), nudge: 'Find the old target in the first column. Who stands beside it?', aha: 'With a table from old to new, every arrow is one look-up.' };
          },
          { kind: 'choose', from: 'Ngozi, project boards', goal: 'Which order of work puts that right?', say: 'When somebody duplicates a board of 3,000 cards, the "blocked by" links of the copy lead into the old board.', right: 'Create all cards, note both ids, then set the links',
            wrong: [['Create each card together with its links', 'The card it should point to may not exist yet.'], ['Copy the links as they stand, they are only ids', 'That is how they came to lead into the old board.'], ['Create all cards, then find each link target by its title', 'Four cards are called "Fix login". Which one is it?']], nudge: 'When do you know the new id of every card?', aha: 'Two rounds: first all copies and a table of ids, then the links through the table.' },
          { kind: 'trace', from: 'Emil, review', goal: 'The copy still leans on the old list. Tap the reason.', say: 'The plan was good: one round to make twins, one round to set the arrows.', pic: { type: 'tokens', lines: ['const twin = new Map()', 'for (const n of list)', '  ⟦make:twin.set(n, { v: n.v })⟧', 'for (const n of list) {', '  const c = ⟦get:twin.get(n)⟧', '  c.next = ⟦next:twin.get(n.next)⟧', '  c.friend = ⟦friend:n.friend⟧', '}'] }, path: ['friend'], tempting: 'next',
            miss: { make: 'One twin for each old link, noted in the map. Good.', get: 'That is the twin to be filled in. Good.', next: 'The twin of the next link. That is how it should look.' }, nudge: 'Compare the two lines that set an arrow.', aha: 'n.friend is an old link. Every arrow has to go through the map: twin.get(n.friend).' },
        ],
      },
      {
        term: 'Add Two Numbers', idea: 'Each number is a chain of digits, ones first. Walk both chains together, add the two digits and what was passed on, write the ones and pass the rest to the next place. A shorter chain counts as zeros.',
        formula: 'digit = sum % 10, carry = ⌊sum / 10⌋', use: 'Numbers too long for a number type, and every unit that spills into the next one: grams into kilos, pence into pounds.',
        breaks: 'Long sums are one digit short, or chains of different length crash it. Try 99 + 1: it tests both at once.',
        steps: [
          (r) => {
            const A = seq(4).map((i) => r.int(i ? 0 : 1, 9)), B = seq(4).map((i) => r.int(i ? 0 : 1, 9)), into = Array(5).fill(0), total = Array(4); for (let i = 3; i >= 0; i--) { total[i] = A[i] + B[i] + into[i + 1]; into[i] = total[i] > 9 ? 1 : 0; }
            const want = seq(4).filter((i) => total[i] > 9), num = (d) => +d.join(''); if (want.length < 2 || want.length > 3 || !want.some((i) => A[i] + B[i] === 9)) return null;
            return { kind: 'mark', goal: 'Adding on paper, from right to left: which columns pass a 1 on?', say: `${fmt(num(A))} + ${fmt(num(B))}, one box for each column.`, pic: { type: 'row', items: seq(4).map((i) => ({ t: `${A[i]} + ${B[i]}`, fill: 'sky' })), max: 76 }, want, fills: ['butter'], tempting: want.filter((i) => A[i] + B[i] !== 9),
              miss: Object.fromEntries(seq(4).map((i) => [i, `${A[i]} + ${B[i]}${into[i + 1] ? ' and the 1 from the right' : ''} is ${total[i]}. ${total[i] > 9 ? 'That needs two digits.' : 'That fits in one digit.'}`])), nudge: 'Do not forget what arrives from the right.', aha: `${fmt(num(A))} + ${fmt(num(B))} = ${fmt(num(A) + num(B))}. No column is finished before the one to its right.` };
          },
          (r) => {
            const A = r.int(120, 989), B = r.int(120, 989), S = A + B, d = (x) => seq(3).map((i) => Math.floor(x / 10 ** i) % 10), a = d(A), b = d(B), plain = seq(3).map((i) => (a[i] + b[i]) % 10), s = [...d(S), Math.floor(S / 1000)]; if (S < 1000 || plain.filter((x, i) => x !== s[i]).length < 1) return null;
            const into = seq(3).map((i) => (i && (A % 10 ** i) + (B % 10 ** i) >= 10 ** i ? 1 : 0)), tray = [...new Set([...s, ...plain])].sort(up);
            return { kind: 'fill', goal: 'Add the two chains. Each one starts with its ones.', say: `The first chain is ${A}, the second is ${B}.`, pic: { type: 'grid', head: ['1s', '10s', '100s', '1000s'], side: ['first', 'second', 'sum'], cells: [[...a.map((t) => ({ t, fill: 'sky' })), null], [...b.map((t) => ({ t, fill: 'peach' })), null], ['', '', '', '']], max: 50 }, slots: [8, 9, 10, 11], want: Object.fromEntries(s.map((x, i) => [i + 8, x])), tray, reuse: true, no: 'Add both digits and what was passed on. Only the ones stay here.',
              miss: { ...Object.fromEntries(seq(3).map((i) => [i + 8, `${a[i]} + ${b[i]}${into[i] ? ' and the 1 passed on' : ''} is ${a[i] + b[i] + into[i]}. Which digit stays here?`])), 11: 'What the last column passes on needs a place of its own.' }, nudge: 'Begin on the left. What does each column pass to the next?', aha: `${A} + ${B} = ${S}. The 1 travels the same way as the chain, so one walk is enough.` };
          },
          (r) => {
            const h1 = r.int(1, 2), h2 = r.int(1, 2), m1 = r.int(20, 58), m2 = r.int(20, 58), s1 = r.int(20, 58), s2 = r.int(20, 58), m = m1 + m2, s = s1 + s2; if (s < 62 || m < 62) return null;
            return { kind: 'pad', from: 'Omar, running app', goal: 'How many minutes should the total show?', say: `One run took ${h1} h ${m1} min ${s1} s, the other ${h2} h ${m2} min ${s2} s. My app says ${h1 + h2} h ${m} min ${s} s, and people laugh.`, answer: m + 1 - 60, unit: 'min', traps: [[m - 60, 'The seconds hand over a minute as well.'], [m, 'That is more than an hour of minutes.'], [m + 1, 'Nearly. That many minutes still hide an hour.']],
              nudge: 'Seconds first. What do they hand over?', aha: `${h1 + h2 + 1} h ${m - 59} min ${s - 60} s. The same sum with other columns: they are full at 60, not at 10.` };
          },
          { kind: 'trace', from: 'Linnea, review', goal: 'It says that 5 + 5 is 0. Tap what ends too soon.', say: 'Most sums are right. v gives the digit, or 0 when a chain is used up.', pic: { type: 'tokens', lines: ['let carry = 0', 'while (⟦loop:a || b⟧) {', '  const s = v(a) + v(b) ⟦plus:+ carry⟧', '  out.push(⟦digit:s % 10⟧)', '  ⟦carry:carry = s > 9 ? 1 : 0⟧', '  a = a?.next', '  b = b?.next', '}'] }, path: ['loop'], tempting: 'digit',
            miss: { plus: 'What was passed on is added. Fine.', digit: 'The ones of 10 are 0. Right, as long as the ten comes after it.', carry: '10 passes a 1 on. That is right. But who takes it?' }, nudge: 'After 5 + 5 both chains are empty. What is left?', aha: 'A 1 is still in hand when both chains end. Go on while a, b or carry is left.' },
        ],
      },
      {
        term: 'Find the Duplicate Number', idea: 'There are n + 1 numbers from 1 to n, so one must repeat. Read the number in each place as an arrow to the next place. Two equal numbers are two arrows into one place, and that is where a ring begins.',
        formula: 'two speeds, then equal speed from 0 and from the meeting', use: 'Read-only data on small devices. More often it is the idea that helps: a list of numbers can be read as a map of arrows.',
        breaks: 'It runs off the row or never leaves place 0. Check the range: every value must be a place in the row, and none may be 0.',
        steps: [
          (r) => {
            const len = r.int(4, 6), t = r.int(1, len - 2), { way, row } = notes(r, 7, len, t);
            return { kind: 'trace', goal: 'Start at box 0. Each note names the next box. Follow them.', say: 'Go on until a note sends you to a box you have seen. The small numbers below are the boxes.', pic: { type: 'row', items: row.map((t2) => ({ t: String(t2), fill: 'sky' })), under: seq(7).map(String), max: 46 }, path: way, count: true, tempting: row.indexOf(1), whys: way.map((b, i) => (i ? `The note you have reached names box ${b}. Find ${b} among the small numbers.` : 'Begin with box 0, on the far left.')),
              nudge: 'Read the note, then look for that number below the row.', aha: `The notes in boxes ${way[t - 1]} and ${way[len - 1]} both say ${way[t]}. There your walk ran into a ring.` };
          },
          (r) => {
            const [t, c] = r.pick([[2, 3], [2, 4], [3, 2], [3, 4]]), { way, row } = notes(r, 7, t + c, t), at = (s) => way[s < t ? s : t + ((s - t) % c)], k = Math.ceil(t / c) * c, meet = at(k), one = seq(t).map((i) => at(i + 1)), two = seq(t).map((i) => at(k + i + 1)), prev = [0, ...one.slice(0, -1), meet, ...two.slice(0, -1)];
            return { kind: 'fill', goal: 'Two walkers, one box at a time. Where do they stand?', say: `A slow and a fast walker have met in box ${meet}. Now one starts at box 0 and one at box ${meet}, at the same speed.`, pic: { type: 'group', way: 'down', share: [2, 3], pics: [{ type: 'row', items: row.map((x) => ({ t: String(x), fill: 'sky' })), under: seq(7).map(String), max: 44 }, { type: 'grid', touch: true, head: seq(t).map((i) => `step ${i + 1}`), side: ['from 0', `from ${meet}`], cells: [seq(t).map(() => ''), seq(t).map(() => '')], wide: 60, max: 48 }] },
              slots: seq(2 * t), want: Object.fromEntries([...one, ...two].map((b, i) => [i, b])), tray: [1, 2, 3, 4, 5, 6], reuse: true, no: 'Read the note in the box where this walker stands.', miss: Object.fromEntries(prev.map((b, i) => [i, `This walker stands at box ${b}. What does the note there say?`])), nudge: 'The note in a box is the number of the next box.', aha: `They meet in box ${way[t]}, where two notes lead. So ${way[t]} is the number that comes twice.` };
          },
          { kind: 'choose', from: 'Radek, sensor chips', goal: 'How do you find the id that comes again and again?', say: '10,001 badge readings, all from 1 to 10,000. One id comes several times, others never. The memory is read-only, with room for ten numbers.', right: 'Read each number as the place to look next',
            wrong: [['Add all readings up and take away the sum of 1 to 10,000', 'That works when one id comes twice and nobody is missing. Here some are.'], ['Sort them and compare neighbours', 'Read-only. Nothing can change its place.'], ['Tick off each id in a table', 'Ten thousand ticks do not fit where ten numbers do.']], nudge: 'Every value is also a place in the row.', aha: 'Numbers as arrows: the walk must run into a ring, and the ring begins at the repeated one.' },
          { kind: 'choose', from: 'Paloma, web shop', goal: 'What is the plain way here?', say: '9,000 order numbers such as 88-1042, and some come twice. A colleague wants to send two walkers through them. Memory is no problem.', right: 'One pass with a set of the numbers seen',
            wrong: [['Two walkers, one at double speed', '88-1042 is no place in the row. There is no box to go to.'], ['Compare every number with every other', 'Forty million comparisons for what one pass can do.'], ['Add them all up and subtract the right sum', 'Which sum is right? Nobody knows which numbers should be there.']], nudge: 'Is an order number also a place in the row?', aha: 'The walkers pay off only when values are places and memory is scarce. Otherwise take the set.' },
        ],
      },
      {
        term: 'Reverse Linked List II', idea: 'Walk to the link before the stretch and keep a finger there. Turn the arrows inside the stretch. Then close two seams: the link before points to the new front, and the old front points to what follows.',
        formula: 'turn the inside, then close two seams', use: 'Route planning: when a tour crosses itself, turning the stretch between the crossings makes it shorter. Also turning one block of a history.',
        breaks: 'The chain ends early or runs in a ring. Draw five links, turn the middle three, and check the two arrows at the seams.',
        steps: [
          (r) => {
            const n = 7, l = r.int(1, 3), e = r.int(l + 1, Math.min(l + 3, 5)), L = ABC.slice(0, n);
            return { kind: 'mark', goal: `Turn coaches ${L[l]} to ${L[e]} round as one block. Which couplings do you open?`, say: 'A train on a winding track. The crane can lift several coaches at once.', pic: { type: 'net', square: true, spots: L.map((t, i) => ({ x: i, y: i % 2, t, fill: i >= l && i <= e ? 'butter' : 'sky' })), links: seq(n - 1).map((i) => ({ a: i, b: i + 1 })) }, touch: 'links', want: [`l${l - 1}`, `l${e}`], fills: ['rose'], tempting: [`l${l - 1}`],
              miss: Object.fromEntries(seq(n - 1).map((i) => [`l${i}`, i === l - 1 || i === e ? 'The block still hangs on here.' : i >= l && i < e ? 'Inside the block everything can stay coupled.' : 'That part of the train stays where it is.'])), nudge: 'Where does the block touch the rest of the train?', aha: 'Two seams, one at each end of the block. The rest of the train never notices.' };
          },
          (r) => {
            const n = 7, l = r.int(1, 2), e = r.int(l + 2, 5), v = r.sample(seq(40).map((i) => i + 11), n), then = v.map((x, i) => (i >= l && i <= e ? v[l + e - i] : x));
            return { kind: 'fill', goal: `Turn places ${l + 1} to ${e + 1} round. What stands where?`, say: 'Everything outside that stretch stays as it is.', pic: { type: 'grid', head: seq(n).map((i) => String(i + 1)), side: ['now', 'then'], cells: [v.map((t, i) => ({ t, fill: i >= l && i <= e ? 'butter' : 'sky' })), v.map(() => '')], max: 42 }, slots: seq(n).map((i) => i + n), want: Object.fromEntries(then.map((x, i) => [i + n, x])), tray: [...v].sort(up), no: 'Only the stretch is turned. The rest keeps its place.',
              miss: Object.fromEntries(seq(n).map((i) => [i + n, i >= l && i <= e ? 'Inside the stretch the order is turned: its last one comes first.' : 'This place lies outside the stretch. It keeps its number.'])), nudge: 'First copy what does not change.', aha: `${v[l - 1]} now points to ${v[e]}, and ${v[l]} points to ${v[e + 1]}. Between them the arrows run backwards.` };
          },
          (r) => {
            const a = r.int(3, 8) * 10, b = a + r.pick([20, 30, 40, 50]), k = b - a + 1;
            return { kind: 'pad', from: 'Anouk, delivery vans', goal: 'How many stops need a new "next"?', say: `Stops ${a} to ${b} of 2,000 should run the other way round. Each stop stores only which stop comes next.`, answer: k + 1, unit: 'stops', traps: [[k, 'Those are the stops in the stretch. Somebody outside points into it as well.'], [k - 1, `From ${a} to ${b} is one more than the difference, and one stop outside changes too.`], [2, 'Two seams, yes. But the arrows inside turn as well.'], [2000, 'The far ones keep their next.']],
              nudge: 'Who points into the stretch from outside?', aha: `${k} stops in the stretch and the one before it. The other ${fmt(1999 - k)} keep their next.` };
          },
          { kind: 'choose', from: 'Bram, review', goal: 'The stretch is turned. Which two lines sew it back in?', say: 'It now runs from prev to first. before and cur are the links on either side of it.', pic: { type: 'row', items: [{ t: 'before', fill: 'sky' }, { t: 'prev', fill: 'butter' }, { t: '…', fill: 'butter' }, { t: 'first', fill: 'butter' }, { t: 'cur', fill: 'sky' }], max: 62 }, mono: true, right: 'before.next = prev\nfirst.next = cur',
            wrong: [['before.next = first\nprev.next = cur', 'before points at first already. That is how it was before the turn.'], ['before.next = cur\nfirst.next = prev', 'That leaps over the stretch and ties it into a ring.'], ['prev.next = before\ncur.next = first', 'The chain runs from left to right. These two point back.']], nudge: 'Read the picture from left to right. Who points to whom?', aha: 'The one before points to the new front. The old front is the end now and points onwards.' },
        ],
      },
      {
        term: 'Design Circular Queue', idea: 'A row of fixed length that goes round: after the last place comes the first. Keep a mark for the place to read and one for the place to write. Adding and removing touch one place each, and nothing ever moves up.',
        formula: 'next place = (place + 1) % size', use: 'Audio buffers, keyboard input, messages between a fast and a slow part of a program: a fixed amount of memory, whatever comes.',
        breaks: 'Old things come out twice, or new ones vanish. Write down both marks for an empty ring, for a full one, and for the step past the last place.',
        steps: [
          (r) => {
            const k = r.int(7, 8), c = r.int(2, k - 4), p = k - r.int(1, 2), h = p - c, path = seq(3).map((i) => (p + i) % k); if (h < 2) return null;
            const spots = seq(k).map((i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / k, used = i >= h && i < p; return { x: Math.cos(a) * 1.25, y: Math.sin(a), under: String(i), ...(used ? { art: 'coat', fill: 'sky' } : { t: '' }) }; });
            return { kind: 'trace', goal: 'Three more coats arrive. Tap their hooks in order.', say: `A round coat stand, filled hook by hook in the order of the numbers. The latest coat hangs on ${p - 1}.`, pic: { type: 'net', spots, links: seq(k).map((i) => ({ a: i, b: (i + 1) % k })) }, touch: 'nodes', path, count: true, tempting: h - 1, whys: path.map((x, i) => `The latest coat hangs on ${i ? path[i - 1] : p - 1}. The next hook round the stand is meant.`), miss: Object.fromEntries(seq(c).map((i) => [h + i, 'That hook is taken.'])),
              nudge: 'Go round the stand the way the numbers go.', aha: `After hook ${k - 1} comes hook 0 again. No coat had to move up.` };
          },
          (r) => {
            const n = 5, p1 = r.int(3, 5), out = r.int(1, p1 - 1), p2 = r.int(2, 4); if (p1 + p2 <= n || p1 - out + p2 > n || p1 + p2 > 8) return null;
            const L = ABC.slice(0, p1 + p2), end = Array(n).fill('free'); L.forEach((x, i) => { end[i % n] = x; }); seq(out).forEach((i) => { if (end[i] === L[i]) end[i] = 'free'; });
            const say = (l) => `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`, round = L.slice(n);
            return { kind: 'fill', goal: 'Who sits where in the end?', say: `Five free seats in a ring. ${say(L.slice(0, p1))} sit down from seat 0 on. The first ${out === 1 ? 'one leaves' : `${['', '', 'two', 'three', 'four'][out]} leave`}. Then ${say(L.slice(p1))} take the seats after ${L[p1 - 1]}.`, pic: { type: 'row', items: Array(n).fill(''), under: seq(n).map(String), max: 56 }, want: Object.fromEntries(end.map((x, i) => [i, x])), tray: [...L, 'free'], reuse: true, no: 'First in, first out. And after seat 4 comes seat 0.',
              miss: Object.fromEntries(end.map((x, i) => [i, x === 'free' ? 'Whoever sat here has left, and nobody new came this far.' : round.includes(x) ? 'Whoever sat here has left. After the last seat the new ones start here again.' : 'Whoever took this seat is still there.'])), nudge: 'After seat 4 comes seat 0. Who has left by then?', aha: `${round.length > 1 ? say(round) : round[0]} went round to the front, where others had left. Nobody had to move up.` };
          },
          { kind: 'choose', from: 'Jarek, crash reports', goal: 'What would you keep them in?', say: 'I keep the last 60,000 readings before a crash, with a thousand new ones a second. Adding at the end and removing at the front has become slow.', right: 'One fixed array, the newest replaces the oldest',
            wrong: [['The same list, but tidied only once an hour', 'By then it holds 3.6 million readings nobody wants.'], ['A new empty list at the start of every minute', 'A crash one second into the minute leaves a thousand readings.'], ['A list with the newest one always in front', 'Then every new reading pushes the other 60,000 along.']], nudge: 'Think of the coat stand.', aha: 'Each reading is written once and never moved. Only the mark for the newest goes round.' },
          (r) => {
            const k = r.pick([8, 16, 32]), p = r.int(2, 7);
            return { kind: 'choose', from: 'Oona, review', goal: 'How many things are in the ring?', say: `Two marks: the place to read next and the place to write next. The ring has ${k} places. Both marks say ${p}.`, right: `0 or ${k}, the marks cannot tell`, wrong: [['0, the reader has caught up', 'It looks like that after the last one leaves. And when every place is taken?'], [`${k}, the writer has come all the way round`, 'True after a rush. But what do the marks say before anybody comes?'], [`${p}, as both marks say`, `${p} is a place, not a number of things.`]], nudge: 'Where are the marks when it is empty? And when it is full?', aha: 'Empty and full look the same. Keep a count, or leave one place free on purpose.' };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Fresh Shelf: what stays, what goes, and how to keep a long chain in order without searching it.
(() => {
  const seq = (n) => [...Array(n).keys()], up = (a, b) => a - b, ABC = [...'ABCDEFGHKLMNPRST'], fmt = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ','), gcd = (a, b) => (b ? gcd(b, a % b) : a);
  ODD.set({
    id: 'keepers',
    ideas: [
      {
        term: 'LRU Cache', idea: 'Keep what was used lately and throw out what nobody used for longest. Every use moves an item to the front, and the last one leaves when the shelf is full. It works because what was needed a moment ago is often needed again.',
        formula: 'find, move to the front, drop the last: constant time', use: 'Images in memory, database pages, compiled queries: a small fast store in front of something large and slow.',
        breaks: 'Memory keeps growing, or thrown out items come back as empty ones. Check that map and order always change together, and that every insert checks the limit.',
        steps: [
          (r) => {
            const B = r.sample(['Maps', 'Cats', 'Tax law', 'Jazz', 'Rome', 'Knots', 'Bees', 'Ghosts'], 5), [x, y] = r.sample([1, 2, 3, 4], 2), rest = seq(5).filter((i) => i !== x && i !== y);
            return { kind: 'trace', goal: 'How does the pile look afterwards? Tap it from top to bottom.', say: `You pull out ${B[x]} and read it, then ${B[y]}. Each book goes back on top of the pile.`, pic: { type: 'grid', cells: B.map((t) => [{ t, fill: 'peach' }]), wide: 170, max: 36 }, path: [y, x, ...rest], count: true, tempting: 0, whys: [`${B[y]} was laid down last.`, `${B[x]} was laid down right before ${B[y]}.`, 'The others keep their old order.', 'The others keep their old order.', 'One is left.'],
              nudge: 'Which book was laid down last?', aha: `${B[rest[2]]} lies at the bottom: nobody has touched it for longest. No dates, no counting.` };
          },
          (r) => {
            const L = r.sample(ABC, 5), S = L.slice(0, 4), N = L[4], p = r.int(2, 3), H = S[p], one = [H, ...S.filter((x) => x !== H)], gone = one[3], two = [N, ...one.slice(0, 3)];
            return { kind: 'fill', goal: 'Room for four. Fill in the shelf after each request.', say: `First ${H} is asked for, then ${N}. What was used last stands on the left. If there is no room, the one on the right goes.`, pic: { type: 'grid', side: ['start', `then ${H}`, `then ${N}`], cells: [S.map((t) => ({ t, fill: 'sky' })), ['', '', '', ''], ['', '', '', '']], max: 48 }, slots: seq(8).map((i) => i + 4), want: Object.fromEntries([...one, ...two].map((x, i) => [i + 4, x])), tray: [...L].sort(), reuse: true, no: 'Used last stands on the left. The others keep their order.',
              miss: Object.fromEntries(seq(8).map((i) => [i + 4, i === 0 ? `${H} was used last, so it stands on the left.` : i < 4 ? `The others keep their order and close the gap that ${H} left.` : i === 4 ? `${N} is new, and it was used last.` : `The others move one to the right. ${gone} falls off the end.`])), nudge: 'Who was used last? That one stands on the left.',
              aha: p === 3 ? `${H} stood last and would have gone. One request saved it, and ${gone} left instead.` : `${gone} had to go, as nobody had asked for it for longest. ${H} moved well out of danger.` };
          },
          { kind: 'pair', from: 'Minh, photo app', goal: 'Three things must be instant. What makes each one so?', say: 'Memory holds 5,000 thumbnails. Every scroll asks for twenty and throws out twenty.', pairs: [['Find a thumbnail', 'a map from its name to its link', 'A map finds a thing by its name, without walking.'], ['Move it to the front', 'arrows to both of its neighbours', 'To lift a link out, you need the one before and the one after.'], ['Throw out the stalest', 'a hand on the last link', 'The stalest stands at the end. A hand there saves the walk.']], extra: [['a time stamp on every thumbnail', 'To find the oldest stamp you would have to read all 5,000.']],
            nudge: 'Without help, what would you have to walk along the chain for?', aha: 'A map to find, a chain to keep the order. Each does what the other cannot.' },
          { kind: 'choose', from: 'Livia, review', goal: 'What is missing when somebody asks for a thing?', say: 'A Map keeps its keys in the order they came in. When it is full, we drop the first. Popular things vanish.', pic: { type: 'code', lines: ['const v = map.get(key)', '// ? and then: return v'] }, mono: true, right: 'map.delete(key)\nmap.set(key, v)',
            wrong: [['map.set(key, v)', 'The key is there already, so it keeps its old place in the order.'], ['v.usedAt = clock()', 'A note that nobody reads. The map still drops its first key.'], ['map.delete(key)', 'Asked for once, gone for good.']], nudge: 'How does a key get to the end of the order?', aha: 'Take it out and put it back in: now it is the newest. Asking has to count as using.' },
        ],
      },
      {
        term: 'LFU Cache', idea: 'Throw out what was used least often. Each item has a count, and items with the same count share a drawer, ordered by last use. A use moves the item one drawer up. The one to go is the stalest in the lowest drawer that holds anything.',
        formula: 'one drawer for each count, constant time', use: 'Caches in front of a large catalogue, where a few things are wanted all the time and most things once.',
        breaks: 'It slows down as it grows, or throws out the wrong one in a tie. Check that it never searches all counts for the lowest.',
        steps: [
          (r) => {
            const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], when = r.shuffle(seq(5)), low = r.int(2, 4), [a, b] = r.sample(seq(5), 2), n = seq(5).map((i) => (i === a || i === b ? low : low + r.int(2, 7))), go = when[a] < when[b] ? a : b, other = go === a ? b : a, stale = when.indexOf(0); if (stale === go) return null;
            return { kind: 'trace', goal: 'The least played record goes. In a tie, the one played longer ago.', say: 'The jukebox is full and a new record wants in. The bars count the plays this week, below is the day of the last one.', pic: { type: 'row', bars: true, items: n.map((x) => ({ n: x, t: String(x), fill: 'sky' })), under: when.map((d) => days[d]), max: 54 }, path: [go], tempting: stale,
              miss: { [other]: `${low} plays as well, but its last one was on ${days[when[other]]}. The other one is staler.`, [stale]: `Not played since Mon, but ${n[stale]} plays in all. Here the count decides.` }, no: 'Another record has fewer plays.', nudge: 'Find the lowest bars first. Then look at their days.', aha: `Only ${low} plays. The day did not matter until two records were level.` };
          },
          (r) => {
            const L = ABC.slice(0, 4), n = L.map(() => r.int(1, 4)), total = n.reduce((p, q) => p + q, 0); if (total < 7 || total > 9) return null;
            const plays = r.shuffle(L.flatMap((x, i) => Array(n[i]).fill(x))), low = Math.min(...n), tied = L.filter((x, i) => n[i] === low).sort((p, q) => plays.lastIndexOf(p) - plays.lastIndexOf(q)), go = tied[0], last = plays[plays.length - 1]; if (tied.length > 2) return null;
            return { kind: 'fill', goal: 'Count the plays. Then the least played one makes room.', say: `Played today, in this order: ${plays.join(' ')}. In a tie, the one played longer ago goes.`, pic: { type: 'grid', side: ['record', 'plays', 'goes'], cells: [L.map((t) => ({ t, fill: 'sky' })), ['', '', '', ''], ['', null, null, null]], max: 50 }, slots: [4, 5, 6, 7, 8], want: { ...Object.fromEntries(n.map((x, i) => [i + 4, x])), 8: go }, tray: [1, 2, 3, 4, ...L], reuse: true, no: 'Count again, one letter at a time from the left.',
              miss: { ...Object.fromEntries(L.map((x, i) => [i + 4, `Go through the list once more and count ${x}.`])), 8: 'Look for the lowest count. If two are level, whose last play is further back?' }, nudge: 'One letter at a time, from the left.',
              aha: tied.length > 1 ? `${tied[0]} and ${tied[1]} have ${low} each, and ${go} was played longer ago. So ${go} goes.` : go === last ? `${go} goes, although it was played last of all. Only the count of ${low} mattered.` : `${go} goes with a count of ${low}. When it was played did not matter.` };
          },
          { kind: 'choose', from: 'Haruka, news app', goal: 'Which one should go first, so that the favourites stay?', say: 'The cache holds 1,000 articles. Every night a robot reads 40,000 old ones, each once. In the morning the favourites are gone.', right: 'The one that was asked for least often',
            wrong: [['The one that nobody asked for the longest', 'That is how the robot swept the shelf clean: its articles were always fresher.'], ['The one that has been in the cache longest', 'Favourites have been there for longest. They would go at once.'], ['Any one, picked at random', '40,000 draws from 1,000 places. Hardly a favourite survives that.']], nudge: 'How often does the robot ask for the same article?', aha: 'One visit does not outweigh a hundred. Counting shrugs at a robot that reads everything once.' },
          { kind: 'choose', from: 'Celeste, sports site', goal: 'What gets the shelf moving again?', say: 'The least read article goes first. The cup final of last month has 90,000 reads and nobody opens it now. New ones are gone in minutes.', right: 'Halve all the counts once a day',
            wrong: [['Make the shelf twice as large', 'More room for old hits. They never leave, so it fills up again.'], ['Start each new article at 90,000 reads', 'Then hits and flops look the same, and the flops stay too.'], ['Count only people who read to the end', 'A better count. The old final still has tens of thousands.']], nudge: 'What never happens to a count in this story?', aha: 'Counts that never fade turn into history. Halved daily, 90,000 is below one after 17 days.' },
        ],
      },
      {
        term: 'Merge K Sorted Lists', idea: 'Only the fronts of the k lists can be the smallest. Keep them in a heap, take the smallest, and let the next one of its list move up. Or merge the lists in pairs, then the results in pairs. Either way the work is about n × log k.',
        formula: 'n items in k lists: about n × log₂ k', use: 'Search results from many shards, sorted files that are too large for memory, one timeline out of many.',
        breaks: 'It is slow with many lists, although each is short. Look whether the result is merged with one list after another and copied each time.',
        steps: [
          (r) => {
            const gone = seq(4).map(() => r.int(0, 2)); if (new Set(gone).size < 2) return null;
            const want = gone.map((g, y) => y * 4 + g);
            return { kind: 'mark', goal: 'Mark every book that could be the next one on the shelf.', say: 'Four trolleys, each sorted by title from left to right. Some books are on the shelf already. You cannot read the titles from here.', pic: { type: 'grid', cells: gone.map((g) => seq(4).map((x) => (x < g ? null : { art: 'book', fill: 'sky' }))), max: 46 }, want, fills: ['butter'], tempting: [want[0]],
              miss: Object.fromEntries(gone.flatMap((g, y) => seq(4).filter((x) => x >= g).map((x) => [y * 4 + x, x === g ? 'It is the first one left on its trolley, so it could be next.' : 'The book before it on its trolley has to go first.']))), nudge: 'Look at one trolley at a time. What comes first there?', aha: 'Four trolleys, four candidates. How many books wait behind them does not matter.' };
          },
          (r) => {
            const all = r.sample(seq(70).map((i) => i + 11), 12), rows = seq(4).map((y) => all.slice(y * 3, y * 3 + 3).sort(up)), at = [0, 0, 0, 0], path = [], whys = [], looks = [], look = () => { const labels = {}, fills = {}; rows.forEach((row, y) => row.forEach((v, x) => { if (x <= at[y]) { labels[y * 3 + x] = String(v); fills[y * 3 + x] = x === at[y] ? 'butter' : 'paper'; } })); return { labels, fills, dims: [...path] }; };
            looks.push(look()); for (let i = 0; i < 6; i++) { const open = seq(4).filter((y) => at[y] < 3), y = open.reduce((p, q) => (rows[q][at[q]] < rows[p][at[p]] ? q : p)); whys.push(`Open are ${open.map((q) => rows[q][at[q]]).join(', ')}. Take the smallest of those.`); path.push(y * 3 + at[y]); at[y]++; looks.push(look()); }
            return { kind: 'trace', goal: 'Always take the smallest open one. Then the next in its row opens.', say: 'Four sorted rows, only the front of each is open. Take six.', pic: { type: 'grid', cells: rows.map((row) => row.map((v, x) => (x ? '?' : { t: String(v), fill: 'butter' }))), wide: 64, max: 46 }, path, looks, whys, nudge: 'Compare only the yellow ones.', aha: 'Six taken, and never more than four numbers to compare. The same holds for rows of a million.' };
          },
          { kind: 'choose', from: 'Tariq, social feed', goal: 'What is the least work that is still right?', say: '32 servers each send their newest 1,000 posts, newest first. I need the newest 50 of all, for every visitor, all day.', right: 'Compare the front posts, take one, fifty times',
            wrong: [['Take the newest two posts of each server', '64 posts, and one server may hold the newest thirty.'], ['Join all 32,000 posts and sort them', 'All that for 50 posts. And they were in order before you mixed them.'], ['Merge the first two lists, add the third, and so on', 'Thousands of posts copied again and again, for fifty.']], nudge: 'Which posts could be the newest of all?', aha: 'Start with 32 fronts, and each post taken opens one more. Fewer than 100 are ever looked at.' },
          (r) => {
            const k = r.pick([4, 8, 16]), m = r.pick([100, 500, 1000]), t = Math.log2(k), chain = m * ((k * (k + 1)) / 2 - 1);
            return { kind: 'pad', goal: 'How many lines are written in all?', say: `${k} sorted files of ${fmt(m)} lines. Two at a time are merged into a new file, then the results two at a time, until one is left.`, answer: k * m * t, unit: 'lines', traps: [[k * m, 'That is one round. How many rounds are there?'], [chain, 'That is adding one file after another. Pairs need less.'], [k * m * (t + 1), 'One round fewer. Two files need a single round.']],
              nudge: `How many rounds until ${k} files are one?`, aha: `${['', '', 'Two', 'Three', 'Four'][t]} rounds, and each line is written once a round. One file after another would write ${fmt(chain)}.` };
          },
        ],
      },
      {
        term: 'Reverse Nodes in K-Group', idea: 'Look ahead first: are there still k links? If so, turn those k, hang them on the part before, and go on behind them. If not, leave the rest as it is. Each link is visited twice at most, once to count and once to turn.',
        formula: 'count k, turn k, close the seam, repeat', use: 'Formats that pack their values in blocks of fixed size, and batch jobs that may only run on a full batch.',
        breaks: 'The last few items are turned although their group is not full, or they are lost. Test lengths of k − 1, k and k + 1.',
        steps: [
          (r) => {
            const k = r.int(3, 4), n = r.int(7, 10), rem = n % k; if (!rem) return null; const who = r.sample(seq(96), n);
            return { kind: 'mark', goal: `They turn round in groups of ${k}. Who is left out?`, say: 'A dance in one long line. Groups are counted off from the left, and only a full group may turn.', pic: { type: 'row', items: who.map((person) => ({ person })), max: 44 }, want: seq(rem).map((i) => n - rem + i), fills: ['peach'], tempting: [0], miss: Object.fromEntries(seq(n).map((i) => [i, i < n - rem ? 'This one is in a full group.' : `Too few are left here for a group of ${k}.`])),
              nudge: `Count off ${k} from the left, and again ${k}.`, aha: `${n} dancers in groups of ${k}: ${rem} left over. An unfinished group stays as it is.` };
          },
          (r) => {
            const [n, k] = r.pick([[7, 3], [8, 3], [7, 2]]), full = n - (n % k), v = r.sample(seq(40).map((i) => i + 11), n), then = v.map((x, i) => (i < full ? v[Math.floor(i / k) * k + k - 1 - (i % k)] : x));
            return { kind: 'fill', goal: `Turn every full group of ${k} round. What stands where?`, say: 'The groups keep their order. What is left over at the end stays as it is.', pic: { type: 'grid', side: ['now', 'then'], cells: [v.map((t, i) => ({ t, fill: i >= full ? 'paper' : Math.floor(i / k) % 2 ? 'peach' : 'sky' })), v.map(() => '')], max: 40 }, slots: seq(n).map((i) => i + n), want: Object.fromEntries(then.map((x, i) => [i + n, x])), tray: [...v].sort(up), no: 'Each group is turned by itself, and only if it is full.',
              miss: Object.fromEntries(seq(n).map((i) => [i + n, i < full ? 'Inside its group, the last one comes first.' : 'Its group is not full, so nothing changes here.'])), nudge: 'Take one group at a time, by its colour.', aha: `${full} of ${n} stand in full groups. First see whether a group is complete, then turn it.` };
          },
          (r) => {
            const hex = r.sample(seq(200).map((i) => (i + 17).toString(16).toUpperCase().padStart(2, '0')), 8);
            return { kind: 'trace', from: 'Dilnoza, scales', goal: 'Tap the eight bytes in the order they should be read.', say: 'The scale sends each weight as four bytes, but with the last byte first. Two weights have come in.', pic: { type: 'row', items: hex.map((t) => ({ t, fill: 'sky' })), max: 40 }, path: [3, 2, 1, 0, 7, 6, 5, 4], count: true, tempting: 7, miss: { 7: 'That belongs to the second weight. The first weight comes first.' }, whys: seq(8).map((i) => (i < 4 ? 'The first weight is the first four bytes. Read them from the back.' : 'Now the second four, again from the back.')),
              nudge: 'Where does the first weight end?', aha: 'Turned inside each four, while the fours keep their order. Turning all eight would swap the weights.' };
          },
          { kind: 'choose', from: 'Radmila, review', goal: 'How long may the loop run, so that only full groups turn?', say: 'a has n items. turn reverses everything from one place to another, both included.', pic: { type: 'code', lines: ['for (let i = 0; /* ? */; i += k)', '  turn(a, i, i + k - 1)'] }, mono: true, right: 'i + k <= n',
            wrong: [['i < n', 'The last round may begin in an unfinished group and reach past the end.'], ['i + k < n', 'When it divides evenly, the last full group is left out.'], ['i < n / k', 'That is the number of groups. But i counts places.']], nudge: 'Try n = 6 with k = 3. Then n = 7.', aha: 'i + k is the place right behind the group. It may be n, but not more.' },
        ],
      },
      {
        term: 'Insert GCDs in Linked List', idea: 'Between two neighbours goes the largest number that divides both. To find it, divide the larger by the smaller and go on with the smaller and the remainder, until nothing is left over. Adding a link sets two arrows.',
        formula: 'gcd(a, b) = gcd(b, a mod b)', use: 'Shortening a fraction or an aspect ratio, finding when two repeating jobs meet. Adding while walking: date lines between chat messages.',
        breaks: 'It is off for numbers that share nothing: there it must be 1. Or it adds the wrong number of links: check where you stand after adding one.',
        steps: [
          (r) => {
            const [a, b] = r.pick([[8, 12], [12, 18], [10, 15], [9, 15], [9, 12], [12, 20], [14, 21], [12, 16], [15, 20], [15, 18]]), g = gcd(a, b), most = Math.max(a, b), cut = (n, d) => [...Array(Math.floor(n / d)).fill({ n: d, fill: 'sky' }), ...(n % d ? [{ n: n % d, t: String(n % d), fill: 'rose' }] : [])];
            return { kind: 'dial', goal: 'Find the longest stick that measures both planks with no rest.', say: `One plank is ${a} cm long, the other ${b} cm. The stick is laid end to end.`, frames: seq(a).map((i) => ({ type: 'split', rows: [cut(a, i + 1), cut(b, i + 1)], total: most })), ticks: seq(a).map((i) => `${i + 1} cm`), want: g - 1, start: 0, low: 'There is a longer one that measures both.', high: 'Too long. At least one plank has a rest.', nudge: 'Watch the right end of both planks.', aha: `${g} cm: ${a / g} times into ${a} and ${b / g} times into ${b}. Nothing longer fits both.` };
          },
          (r) => {
            const v = r.sample([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 24, 27, 28, 30], 4), g = seq(3).map((i) => gcd(v[i], v[i + 1])); if (new Set(g).size < 2 || g.filter((x) => x === 1).length > 1 || Math.max(...g) < 4) return null;
            const more = r.shuffle([1, 2, 3, 4, 5, 6, 7, 8].filter((x) => !g.includes(x))), tray = [...new Set(g)].concat(more).slice(0, 6).sort(up);
            return { kind: 'fill', goal: 'Between two neighbours, put the largest number that divides both.', say: 'The same as the stick between two planks.', pic: { type: 'row', chain: true, items: seq(7).map((i) => (i % 2 ? '' : { t: v[i / 2], fill: 'sky' })), max: 40 }, slots: [1, 3, 5], want: { 1: g[0], 3: g[1], 5: g[2] }, tray, reuse: true, no: 'It must divide both neighbours, and nothing larger may.', miss: Object.fromEntries(g.map((x, i) => [i * 2 + 1, `It must go into ${v[i]} and into ${v[i + 1]}, and be the largest that does.`])),
              nudge: 'Take the smaller of the two and ask what goes into it.', aha: `What divides ${v[0]} and ${v[1]} also divides their difference, ${Math.abs(v[0] - v[1])}. That is the short way.` };
          },
          (r) => {
            const [a, b] = r.pick([[1920, 1080], [1280, 720], [2560, 1440], [1440, 900], [1920, 1200], [2400, 1080]]), g = gcd(a, b), way = [a, b]; while (way[way.length - 2] % way[way.length - 1]) way.push(way[way.length - 2] % way[way.length - 1]);
            return { kind: 'pad', from: 'Edda, photo walls', goal: 'How long can the side of a tile be, at most?', say: `A wall of ${a} by ${b} pixels is loaded in square tiles. They are all the same size, and none may be cut.`, answer: g, unit: 'pixels', traps: [[b, `${b} does not go into ${a}.`], [a - b, `The difference is a good start, but ${a - b} does not go into ${b}.`], [g / 2, 'It fits. So does a tile twice as long.']],
              nudge: 'Take the short side off the long one. The rest must fit too.', aha: `${g}: that makes ${a / g} by ${b / g} tiles. Remainders lead there: ${way.join(', ')}.` };
          },
          { kind: 'trace', from: 'Noam, review', goal: 'It never ends and fills the memory. Tap the reason.', say: 'Between 18 and 12 it should put a single 6. It puts in sixes until the phone gives up.', pic: { type: 'tokens', lines: ['let cur = head', 'while (⟦loop:cur.next⟧) {', '  const rest = cur.next', '  const g = ⟦gcd:gcd(cur.v, rest.v)⟧', '  ⟦add:cur.next = { v: g, next: rest }⟧', '  cur = ⟦step:cur.next⟧', '}'] }, path: ['step'], tempting: 'add',
            miss: { loop: 'It ends at the last link. It would, if it ever got there.', gcd: 'The largest number that divides both. Right.', add: 'The new link goes in between. Right.' }, nudge: 'On which link does it stand after the first round?', aha: 'It steps onto the link it has put in, then adds another. Step over it: cur = rest.' },
        ],
      },
    ],
  });
})();
})();
