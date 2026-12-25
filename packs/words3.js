// Archive Lane
(() => {
// Card File: tables and keys, putting lists together, and changing them without losing anything.
(() => {
  const TITLES = ['Moss', 'Fog', 'Ink', 'Rust', 'Salt', 'Owls', 'Tin', 'Clay'];
  // Shuffles a list of { t, yes, why } into rows of a table with one column.
  const lay = (r, list) => {
    const s = r.shuffle([...list]), want = [], miss = {};
    s.forEach((x, i) => { if (x.yes) want.push(i); miss[i] = x.why; });
    return { rows: s.map((x) => [x.t]), want, miss };
  };

  ODD.set({
    id: 'cardfile',
    ideas: [
      {
        term: 'Table, row, column, schema', idea: 'A table holds things of one kind. Each row is one thing with all its facts. Each column is one fact, kept for all of them. The schema is the plan: which tables, columns, types and rules. In PostgreSQL the word also means a named group of tables.',
        formula: 'you row across, a column stands upright', use: 'A "long" table has many rows, a "wide" one has many columns. Long is normal. Very wide is worth a question.',
        breaks: 'Columns named phone1, phone2, phone3. Somebody with four phones does not fit in. A fact that repeats wants a table of its own.',
        steps: [
          (r) => {
            const t = r.sample(TITLES, 4), rows = t.map((x) => [x, String(r.int(1, 9)), String(r.int(1951, 2019))]), miss = {}, want = [];
            const across = r.chance(0.5), k = across ? r.int(0, 3) : r.int(1, 2);
            for (let i = 0; i < 12; i++) {
              const hit = across ? Math.floor(i / 3) === k : i % 3 === k;
              if (hit) want.push(i);
              miss[i] = across ? (hit ? 'The whole card, please, with every box on it.' : 'That box belongs to another book.') : (hit ? 'Every book has one of these. Take them all.' : 'Nobody asked for that fact.');
            }
            return { kind: 'mark', goal: 'Mark every box the visitor is asking for.', say: across ? `"May I see the whole card of ${t[k]}?"` : k === 1 ? '"Which shelves do you use at all?"' : '"I need all the years, to find the oldest book."',
              pic: { type: 'table', cols: ['Title', 'Shelf', 'Year'], rows }, want, fills: ['butter'], miss,
              nudge: 'Is this about one book, or about one fact?', aha: across ? 'One book, all its facts: you read across.' : 'One fact, for all books: you read down.' };
          },
          { kind: 'pair', goal: 'Which word belongs to which part of the card file?', pairs: [['table', 'the drawer with all the book cards', 'That holds many cards of one kind.'], ['row', 'one card: all about one book', 'That is a single thing with all its facts.'], ['column', 'the box "year", on every card', 'That is one fact, for all the books.'], ['schema', 'the empty form: boxes, and what fits in', 'Nobody has written anything on that yet.']],
            nudge: 'You row across a lake. A column holds up a roof.', aha: 'You row across, a column stands upright. The schema is the form before anybody writes on it.' },
          { kind: 'trace', from: 'Bea, data team', goal: 'Bea wants three things. Tap each one.', cmd: 'Rename the [table] to works. The [shelf column] becomes text, as we have a shelf 4b now. And out with the [test row].',
            pic: { type: 'tokens', lines: ['CREATE TABLE ⟦t:books⟧ (', '  ⟦c1:title⟧ TEXT,', '  ⟦c2:shelf⟧ INT,', '  ⟦c3:year⟧ INT', ');', '', 'INSERT INTO books', "VALUES ⟦r:('test', 1, 1900)⟧;"] }, path: ['t', 'c2', 'r'],
            miss: { t: 'That is the name of the whole drawer.', c1: 'A column too, but Bea talks about the shelf.', c2: 'That is one box on every card.', c3: 'A column too, but Bea talks about the shelf.', r: 'That is one whole card, written between brackets.' },
            nudge: 'The plan is on top. The contents come after VALUES.', aha: 'Two of the three change the plan. The last one only takes a card out.' },
          (r) => {
            const { rows, want, miss } = lay(r, [
              { t: 'note the language of every book', yes: 1, why: 'There is no box for that yet. Somebody has to add one.' }, { t: 'a title may no longer be empty', yes: 1, why: 'A new rule for a box is part of the plan.' }, { t: 'store the year as text', yes: 1, why: 'Another type: the box itself changes.' },
              { t: 'add 40,000 new books', why: 'Many new cards, all on the same old form.' }, { t: 'correct the year of one book', why: 'New ink in an old box.' }, { t: 'throw out all books on shelf 4', why: 'Fewer cards. The form is as it was.' }]);
            return { kind: 'mark', from: 'Goran', goal: 'Which of these change the schema, however small they are?', say: '"It is a tiny change. Surely that does not count as a schema change?"', pic: { type: 'table', cols: ['Wish'], rows }, want, fills: ['rose'], miss,
              nudge: 'Would you have to print a new form?', aha: 'Forty thousand new rows leave the schema alone. One new box on the form does not.' };
          },
        ],
      },
      {
        term: 'Primary key, foreign key, unique, index', idea: 'A primary key names one row for good. A foreign key is that number written down in another table, pointing back to the row. Unique allows each value only once. An index is an extra sorted list, so that a search need not read every row.',
        formula: 'primary at home, foreign on a visit', use: 'A primary key is always unique and comes with an index. A foreign key does not always get one: PostgreSQL leaves that to you.',
        breaks: 'A search gets slower every month. Perhaps no index fits it. Ask the database with EXPLAIN whether it reads the whole table.',
        steps: [
          (r) => {
            const [a, b] = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], 2), n1 = 10 * a + b, n2 = 10 * b + a, [n3, n4] = r.sample([15, 27, 38, 46, 52, 64, 79, 83, 91], 2);
            if (new Set([n1, n2, n3, n4]).size < 4) return null;
            const readers = r.shuffle([{ n: n1, t: 'Tom Berg' }, { n: n2, t: 'Tom Berg' }, { n: n3, t: 'Ida Ray' }, { n: n4, t: 'Lu Chen' }]);
            const has = r.shuffle([n1, n2, n3]), titles = r.sample(TITLES, 4), nums = [...has, r.pick(has)];
            const at = (n) => 2 * readers.findIndex((x) => x.n === n) + 1, miss = {};
            readers.forEach((x, i) => { miss[2 * i + 1] = x.t === 'Tom Berg' ? `This Tom Berg has number ${x.n}. Look at the loan again.` : `${x.t} has number ${x.n}. Look at the loan again.`; });
            return { kind: 'trace', goal: 'Find the reader who has the book.', asks: titles.slice(0, 3).map((t) => `Who has ${t}?`), pic: { type: 'grid', head: ['Loans', 'Readers'], cells: nums.map((n, i) => [`${titles[i]}: ${n}`, `${readers[i].n} ${readers[i].t}`]), wide: 150, max: 56 },
              path: has.map(at), touch: [1, 3, 5, 7], miss, nudge: 'Do not trust the name. What does the loan really say?', aha: `Two people are called Tom Berg, only one is number ${n1}. So a loan notes the number.` };
          },
          { kind: 'pair', goal: 'Which word fits which part of the reader file?', pairs: [['primary key', "the number on the reader's own card", 'There the number is at home.'], ['foreign key', "a reader's number, noted on a loan", 'There the number is on a visit in another drawer.'], ['unique', 'no two readers with the same email', 'That is a rule: each value once.'], ['index', 'the list by name at the back of the file', 'That is only there to find things faster.']],
            nudge: 'Foreign means: it comes from another drawer.', aha: 'Primary at home, foreign on a visit: the same number, on its own card and on a loan.' },
          { kind: 'trace', from: 'Chidi, review', goal: 'What is Chidi pointing at?', cmd: 'We keep old loans, so this [unique column] lets a book be lent only once. The [foreign key] is right, and the [index] can stay.',
            pic: { type: 'tokens', lines: ['CREATE TABLE loans (', '  ⟦pk:id⟧ INT PRIMARY KEY,', '  ⟦fk:reader⟧ INT REFERENCES readers,', '  ⟦uq:book⟧ INT UNIQUE,', '  ⟦col:due⟧ DATE', ');', 'CREATE INDEX ⟦ix:loans_due⟧', '  ON loans (due);'] }, path: ['uq', 'fk', 'ix'],
            miss: { pk: 'That is the number of the loan itself: the primary key.', fk: 'That one points to the table of readers.', uq: 'That one allows each book a single time.', col: 'A plain column with a date.', ix: 'That is the extra list, sorted by date.' },
            nudge: 'One line points to another table. Look for that word.', aha: 'REFERENCES points to another table. UNIQUE on the book: one loan, and never again.' },
          (r) => {
            const n = r.int(61, 98);
            return { kind: 'choose', from: 'Petra, front desk', goal: 'What does this message want to tell you?', say: '"I cannot lend this book. The screen says something in red."', pic: { type: 'code', lines: ['ERROR: insert or update on table', '"loans" violates foreign key', 'constraint "loans_reader_fkey"', `Key (reader)=(${n}) is not present`, 'in table "readers".'] },
              right: `There is no reader with number ${n}`, wrong: [[`Loan ${n} exists already`, 'Then it would speak of a duplicate key.'], [`Reader ${n} already has a loan`, 'A foreign key may come up as often as you like.'], ['The index on reader is missing', 'Without an index it would be slow, not refused.']],
              nudge: 'Skip the first three lines. Read the last two aloud.', aha: 'A foreign key must point to a card that exists. First make the reader, then the loan.' };
          },
        ],
      },
      {
        term: 'Join, union, group, aggregate', idea: 'A join puts rows of two tables side by side where a condition fits, mostly equal numbers. A union puts one result below the other. GROUP BY makes heaps of rows that share a value. An aggregate such as COUNT, SUM or AVG turns each heap into one number.',
        formula: 'join: wider, union: longer, group: heaps, aggregate: one number', use: 'Most reports are made of these: sales per shop is a join, a group and a sum. UNION drops doubles, UNION ALL keeps them.',
        breaks: 'A total is far too high after one more join. An order now appears once for every line that matched it. Count the rows before you add them up.',
        steps: [
          (r) => {
            const names = r.sample(['Ada', 'Bo', 'Cy', 'Eve', 'Flo'], 3), list = [...names], c = [1, 1, 1];
            for (let i = 0; i < 4; i++) { const k = r.int(0, 2); c[k]++; list.push(names[k]); }
            const want = {}, miss = {};
            c.forEach((n, i) => { want[2 * i + 1] = String(n); miss[2 * i + 1] = `Look for ${names[i]} again, card by card.`; });
            return { kind: 'fill', goal: 'Seven loans lie on the desk. How many for each reader?', pic: { type: 'group', way: 'down', share: [1, 3], pics: [{ type: 'row', items: r.shuffle(list), max: 46 }, { type: 'table', cols: ['Reader', 'Loans'], rows: names.map((n) => [n, '']), touch: true }] },
              slots: [1, 3, 5], want, tray: ['1', '2', '3', '4', '5'], reuse: true, miss, no: 'Count the cards with that name again.',
              nudge: 'Push equal names together in your head.', aha: `Three heaps, one number for each: ${c.join(', ')}. The single cards are no longer to be seen.` };
          },
          { kind: 'pair', goal: 'Four things to do with two lists.', pairs: [['join', 'two lists side by side: it gets wider', 'Each line grows. That is not the same as more lines.'], ['union', 'one list below the other: it gets longer', 'There are more lines, not wider ones.'], ['group', 'all loans of one reader on one heap', 'That only makes heaps. Nobody has counted yet.'], ['aggregate', 'one number for a heap: 3 loans', 'That comes after the heaps are made.']],
            nudge: 'Wider or longer? Heap or number?', aha: 'Join gets wider, union gets longer, group makes heaps, an aggregate is the number on a heap.' },
          { kind: 'trace', from: 'Dana, review', goal: 'Take the query apart with Dana.', cmd: 'The [join] loses all readers without a loan. The [aggregate] should add up days. And what is the [union] with guests for?',
            pic: { type: 'tokens', lines: ['SELECT r.name, ⟦agg:COUNT(*)⟧', 'FROM readers r', '⟦join:JOIN loans l ON l.reader = r.id⟧', '⟦grp:GROUP BY r.id⟧', '⟦uni:UNION ALL⟧', '⟦sec:SELECT name, 0 FROM guests⟧'] }, path: ['join', 'agg', 'uni'],
            miss: { agg: 'That makes one number out of each heap.', join: 'That puts loans next to their readers.', grp: 'That makes the heaps. Dana has nothing against it.', uni: 'That puts one list below the other.', sec: 'That is the second list. Which word puts it below the first?' },
            nudge: 'Wider, one number, longer: in that order.', aha: 'A plain JOIN keeps only pairs. Readers without a loan have no partner, so they vanish.' },
          (r) => {
            const R = r.int(3, 4), L = r.int(5, 7), names = r.sample(['Ida', 'Tom', 'Lu', 'Kai', 'Una'], R), alone = r.int(1, R), some = [];
            for (let i = 1; i <= R; i++) if (i !== alone) some.push(i);
            const by = [...some]; while (by.length < L) by.push(r.pick(some));
            const books = r.sample(TITLES, L);
            return { kind: 'pad', goal: 'How many rows does this join give back?', say: 'SELECT * FROM readers JOIN loans ON loans.reader = readers.id',
              pic: { type: 'group', way: 'across', pics: [{ type: 'table', cols: ['id', 'readers'], rows: names.map((n, i) => [String(i + 1), n]) }, { type: 'table', cols: ['reader', 'loans'], rows: r.shuffle(by).map((n, i) => [String(n), books[i]]) }] }, answer: L, unit: 'rows',
              traps: [[R, 'One row for each reader? Somebody has several loans, and each is a row.'], [R + L, 'That is one list below the other: a union.'], [R * L, 'That is everybody with every book: a join without its ON.'], [L + 1, 'A reader without a loan finds no partner, so there is no row.']],
              nudge: 'Take the loans one by one. Does each find its reader?', aha: `${L} loans find their reader, so ${L} rows. ${names[alone - 1]} has no loan and does not appear.` };
          },
        ],
      },
      {
        term: 'Transaction, commit, rollback, lock', idea: 'A transaction ties several steps together: all of them happen, or none. Commit makes them final. Rollback undoes them as if nothing had happened. A lock keeps others from changing the same rows until the transaction is over.',
        formula: 'all or nothing, then ink', use: 'Money from one account to another, an order with its lines, a user with a first project: whatever must never exist half.',
        breaks: 'Orders without lines, or money that left and never arrived. Two writes that belong together ran without a transaction. Look at what can fail between them.',
        steps: [
          (r) => {
            const a = 10 * r.int(8, 12), b = 10 * r.int(2, 6), m = 10 * r.int(1, 4);
            const vals = [a - m, b + m, a, b];
            if (new Set(vals).size < 4) return null;
            return { kind: 'fill', goal: 'How many coins are in the tins after each step?', say: `Move ${m} coins from left to right. Step 1: take them out. Step 2: put them in.`,
              pic: { type: 'table', cols: ['When', 'Left', 'Right'], rows: [['before', String(a), String(b)], ['after step 1', '', String(b)], ['after step 2', '', '']], wide: [0.44, 0.28, 0.28] }, slots: [4, 7, 8], want: { 4: String(a - m), 7: String(a - m), 8: String(b + m) }, tray: vals.sort((x, y) => x - y).map(String), reuse: true,
              miss: { 4: `Step 1 takes ${m} out on the left.`, 7: 'Step 2 does nothing on the left.', 8: 'Now the coins arrive on the right.' }, no: 'One step touches one tin.',
              nudge: 'Between the steps the coins are in your hand.', aha: `After step 1 the tins hold ${a + b - m} of ${a + b} coins. If the light goes out now, ${m} are lost.` };
          },
          { kind: 'pair', goal: 'Which word for which part of the work?', pairs: [['transaction', 'all steps in one envelope, or none', 'That holds the steps together.'], ['commit', 'signed in ink: from now on it counts', 'After that it is final.'], ['rollback', 'torn up: as if nothing had happened', 'That takes everything back.'], ['lock', '"In use", hung on the drawer', 'That keeps the others out for a while.']],
            nudge: 'Which one makes it final, and which one makes it undone?', aha: 'One envelope, then ink or the bin. And a sign on the drawer while you work in it.' },
          { kind: 'trace', from: 'Sanne, review', goal: 'What is Sanne worried about? Tap along.', cmd: 'The [mail] goes out before the [commit]. After a [rollback] the customer holds a receipt for an order that does not exist.',
            pic: { type: 'tokens', lines: ['await db.query(⟦b:"BEGIN"⟧)', 'await ⟦ins:saveOrder(cart)⟧', 'await ⟦mail:sendReceipt(cart)⟧', 'await db.query(⟦c:"COMMIT"⟧)', '', '// if anything fails:', 'await db.query(⟦r:"ROLLBACK"⟧)'] }, path: ['mail', 'c', 'r'],
            miss: { b: 'That opens the envelope.', ins: 'That row can still be taken back.', mail: 'That leaves the house at once.', c: 'That is the ink.', r: 'That tears it all up. Nearly all.' },
            nudge: 'Which line can never be undone?', aha: 'A database takes back its own rows. It cannot take back a mail. So commit first, then send.' },
          { kind: 'choose', from: 'Milo, support', goal: 'What gets saving going again?', say: '"Since noon nobody can save a book, reading works. This is still open in a console on the third floor."', pic: { type: 'code', lines: ['BEGIN;', 'UPDATE books SET shelf = 4;', '-- 12:02, gone for lunch'] },
            right: 'End that open transaction upstairs', wrong: [['Restart the web server', 'The locks belong to the console upstairs. They stay.'], ['Add an index on the shelf column', 'Nothing here is slow. It is waiting.'], ['Let the app send every save again', 'One more in the same queue, behind the same lock.']],
            nudge: 'Somebody hung up a sign and went to eat.', aha: 'An UPDATE without WHERE locks every row, until a commit or a rollback. Lunch included.' },
        ],
      },
      {
        term: 'Migration, seed, dump, backup', idea: 'A migration is a numbered script that changes the schema, run once in each database. A seed puts the first data into an empty one. A dump writes a whole database into a file. A backup is a copy kept somewhere safe, so that you can go back.',
        formula: 'migration: the form, seed: the first cards', use: 'Never edit a migration that has already run elsewhere: that database will not run it again. Write a new one.',
        breaks: 'The backup job has been green for a year, and nobody has ever tried to restore one. Then you have a hope, not a backup. Try it this month.',
        steps: [
          (r) => {
            const n = 6, k = r.int(2, 3), s = r.shuffle([1, 2, 3, 4, 5, 6]), path = [], miss = {};
            for (let x = k + 1; x <= n; x++) path.push(s.indexOf(x));
            s.forEach((x, i) => { miss[i] = x <= k ? `Sheet ${x} has been done here. Twice would build a second drawer.` : 'Not yet. A sheet with a lower number comes first.'; });
            return { kind: 'trace', goal: 'Tap the sheets this office still has to do, in order.', say: `Six sheets tell how to rebuild the card cabinet. This office has done sheets 1 to ${k}.`, pic: { type: 'row', items: s.map((x) => ({ art: 'page', t: `00${x}` })), max: 56 }, path, miss, count: true, trail: 'sage',
              nudge: 'What is the last one they did?', aha: `Numbers make it safe. Each office knows where it stands, and this one goes on at ${k + 1}.` };
          },
          { kind: 'pair', goal: 'The archive moves house. Which word is which?', pairs: [['migration', 'numbered sheets that rebuild the cabinet', 'Those change the form, step by step.'], ['seed', 'the first cards for an empty cabinet', 'That goes into empty ground.'], ['dump', 'every card copied into one long text', 'That pours everything out into a file.'], ['backup', 'a copy in another house, for bad days', 'You hope never to need that one.']],
            nudge: 'What do you put into empty ground?', aha: 'A migration changes the form, a seed fills an empty box, a dump copies all, a backup waits.' },
          { kind: 'trace', from: 'Farah, ops', goal: 'Do nothing yet. First tap what Farah means.', cmd: 'Keep a [dump] before anything else. Run the [migrations] on the new one, then the [seed]. And nobody runs [the last line] before Friday.',
            pic: { type: 'tokens', lines: ['$ ⟦dump:pg_dump old > old.sql⟧', '$ ⟦make:createdb new⟧', '$ ⟦mig:npm run migrate⟧', '$ ⟦seed:npm run seed⟧', '$ ⟦drop:dropdb old⟧'] }, path: ['dump', 'mig', 'seed', 'drop'],
            miss: { dump: 'That writes the old one into a file.', make: 'That makes an empty database, without any tables.', mig: 'That builds the tables, sheet by sheet.', seed: 'That puts the first data in.', drop: 'Careful. After that the old one is gone.' },
            nudge: 'Read each line aloud. Most of them say what they are.', aha: 'dropdb does not ask twice. The dump is what lets you sleep until Friday.' },
          (r) => {
            const b = r.int(2, 3), d = r.int(10, 21), ans = d - b;
            if (ans === 12) return null;
            return { kind: 'pad', from: 'Kenji, ops', goal: 'How many hours of new data are lost?', say: `"The backup runs at ${b}:00 each night. At ${d}:00 today a migration dropped the wrong column. We go back to the backup."`,
              pic: { type: 'numline', min: 0, max: 24, step: 6, every: 1, dots: [{ n: b, t: 'backup' }, { n: d, t: 'oh no' }], span: [b, d] }, answer: ans, unit: 'hours',
              traps: [[24 - ans, 'That is the time until the next backup. Look back, not ahead.'], [24, 'That would be the worst case, right before the next backup.'], [d, 'That counts from midnight. The backup ran later.']],
              nudge: 'What came in that the backup never saw?', aha: `A backup takes you back to ${b}:00. What came in the ${ans} hours after that is gone.` };
          },
        ],
      },
    ],
  });
})();
})();
(() => {
// Ask Desk: how to put a question to a database, who carries it there, and where the answer is kept.
(() => {
  ODD.set({
    id: 'askdesk',
    ideas: [
      {
        term: 'WHERE, HAVING, ORDER BY, LIMIT', idea: 'WHERE drops single rows, before anything is grouped. HAVING drops whole groups afterwards. ORDER BY sorts what is left, and LIMIT cuts it off after so many rows.',
        formula: 'WHERE: rows, HAVING: heaps', use: 'They are written in this order: WHERE, GROUP BY, HAVING, ORDER BY, LIMIT. You can also think of them as working in this order.',
        breaks: 'Page 2 shows a row from page 1 again. LIMIT without a complete ORDER BY may pick any rows. Sort by something unique at the end.',
        steps: [
          (r) => {
            const names = r.shuffle(['hats', 'gloves', 'scarves', 'bags']), rows = names.map((n) => ({ n, b: r.int(0, 7), o: r.int(0, 7) }));
            const want = [], miss = {};
            rows.forEach((x, i) => { if (x.b >= 3) want.push(3 * i); miss[3 * i] = x.b >= 3 ? `Black ones here: ${x.b}. That is enough.` : `Black ones here: ${x.b}. The others were never asked for.`; });
            if (want.length < 1 || want.length > 3 || !rows.some((x) => x.b < 3 && x.b + x.o >= 5)) return null;
            return { kind: 'mark', goal: 'Which heaps have at least three black things?', say: 'Lost property. The visitor has lost something black, and small heaps are not worth the walk.', pic: { type: 'table', cols: ['Heap', 'Black', 'Other'], rows: rows.map((x) => [x.n, String(x.b), String(x.o)]) }, want, touch: [0, 3, 6, 9], fills: ['sage'], miss,
              nudge: 'Take away everything that is not black. How large are the heaps now?', aha: 'First drop single things that are not black, then drop whole heaps that are too small.' };
          },
          { kind: 'pair', goal: 'Which word does which part of the sorting?', pairs: [['WHERE', 'drop what is not black, thing by thing', 'That looks at single things.'], ['HAVING', 'drop every heap with fewer than three', 'That looks at a whole heap.'], ['ORDER BY', 'the largest heap first', 'That drops nothing. It only sorts.'], ['LIMIT', 'only the first two, please', 'That cuts off the end, whatever is there.']], extra: [['make heaps: hats, gloves, bags', 'That is GROUP BY. It makes the heaps, it drops none.']],
            nudge: 'H for heap.', aha: 'WHERE looks at single rows. HAVING looks at heaps: H for heap.' },
          { kind: 'trace', from: 'Paula, sales', goal: 'Paula speaks no SQL. Which line does each wish become?', cmd: 'Only [paid orders], please, and only [cities above 500]. The [best city first], and [three are enough].',
            pic: { type: 'tokens', lines: ['SELECT city, ⟦sum:SUM(total)⟧', 'FROM orders', '⟦w:WHERE paid = true⟧', '⟦g:GROUP BY city⟧', '⟦h:HAVING SUM(total) > 500⟧', '⟦o:ORDER BY SUM(total) DESC⟧', '⟦l:LIMIT 3⟧'] }, path: ['w', 'h', 'o', 'l'],
            miss: { sum: 'That shows the number. It drops nobody.', w: 'That looks at each single order.', g: 'That makes one heap for each city.', h: 'That looks at the sum of a whole city.', o: 'That sorts, largest first.', l: 'That stops after three.' },
            nudge: 'An order is a row. A city is a heap of orders.', aha: 'Paula never said WHERE or HAVING. A wish from sales is a query with manners.' },
          { kind: 'choose', from: 'Terminal', goal: 'Which lines follow after FROM orders?', say: 'You want the cities with more than 20 orders. The answer: "aggregate functions are not allowed in WHERE".', right: 'GROUP BY city\nHAVING COUNT(*) > 20',
            wrong: [['WHERE COUNT(*) > 20\nGROUP BY city', 'WHERE sees one order at a time. There is nothing to count yet.'], ['GROUP BY city\nLIMIT 20', 'That shows twenty cities, however few orders they have.'], ['WHERE city > 20\nGROUP BY city', 'That compares the name of a city with a number.']], mono: true,
            nudge: 'Who has a count: an order, or a heap of orders?', aha: 'A single order has no count, only a heap has one. So the count goes into HAVING.' },
        ],
      },
      {
        term: 'View, materialized view, procedure, trigger', idea: 'A view is a saved question: each look asks it again. A materialized view saves the answer as well, so it is quick, and gets old until somebody refreshes it. A stored procedure is a routine in the database that you call. A trigger runs by itself when rows change.',
        formula: 'view: a window, materialized view: a photo', use: 'Not every database has all four. SQLite, for example, has views and triggers, but no materialized views and no stored procedures.',
        breaks: 'A column changes, and no code of yours does it. Look for a trigger. It sits in the database, where nobody reading the app code will see it.',
        steps: [
          (r) => {
            const a = r.int(2, 6), b = r.int(1, 5);
            if (a === b) return null;
            return { kind: 'fill', goal: 'How many boats does each of them show now?', say: `At nine there were ${a} boats in the harbour, and you took a photo. Since then ${b} more came in, and none left.`, pic: { type: 'row', items: ['', ''], under: ['WINDOW', 'PHOTO'], max: 120 }, tray: [a, b, a + b].sort((x, y) => x - y).map(String), want: { 0: String(a + b), 1: String(a) },
              miss: { 0: 'The window shows the harbour as it is now.', 1: 'A photo does not change after it was taken.' }, no: 'Is it from now, or from nine?',
              nudge: 'Which of them has heard of the newcomers?', aha: `The photo still says ${a}. Quick to look at, and out by ${b}.` };
          },
          { kind: 'pair', goal: 'Four helpers inside the database.', pairs: [['view', 'a window: looked up afresh each time', 'What you see there is always from now.'], ['materialized view', 'a photo of the answer: quick, but old', 'That was true when it was taken.'], ['stored procedure', 'a routine at the desk, run when called', 'Nothing happens until you ask for it by name.'], ['trigger', 'a tripwire: runs when a row changes', 'Nobody calls that one. It is set off.']],
            nudge: 'Window or photo? Called or tripped over?', aha: 'View: a window. Materialized view: a photo. Procedure: you call it. Trigger: you trip over it.' },
          { kind: 'trace', from: 'Vikram, database', goal: 'Three complaints. Which of the four is meant?', cmd: 'Who writes [a line at every change]? Nobody calls it. The [numbers from last night] need a refresh, and [the slow list] asks anew each time.',
            pic: { type: 'tokens', lines: ['CREATE VIEW ⟦v:open_tickets⟧', '', 'CREATE MATERIALIZED VIEW ⟦m:sales⟧', '', 'CREATE PROCEDURE ⟦p:close_day⟧', '', 'CREATE TRIGGER ⟦t:log_change⟧', '  AFTER UPDATE ON tickets'] }, path: ['t', 'm', 'v'],
            miss: { v: 'A window: it asks again at every look.', m: 'A photo: it knows only what was true when it was taken.', p: 'That runs only when somebody calls it.', t: 'A tripwire: every update sets it off.' },
            nudge: 'Translate first: tripwire, photo, window.', aha: 'Runs by itself: trigger. Old numbers: materialized view. Asks anew: view. The complaint names the thing.' },
          (r) => {
            const rows = r.shuffle([['40 s query, may be an hour old', 'materialized', 'It must be quick and may be old. What keeps an answer?'], ['log who changed a price, every time', 'trigger', 'Nobody should have to think of it. What runs by itself?'], ['short name for a long query, always fresh', 'view', 'Always fresh, so no stored answer.'], ['month end: ten steps, when Kim says go', 'procedure', 'It waits until a person calls it.']]);
            const want = {}, miss = {};
            rows.forEach((x, i) => { want[2 * i + 1] = x[1]; miss[2 * i + 1] = x[2]; });
            return { kind: 'fill', goal: 'Four tickets, four helpers. Who takes which?', pic: { type: 'table', cols: ['Ticket', 'Helper'], rows: rows.map((x) => [x[0], '']), wide: [0.64, 0.36] }, slots: [1, 3, 5, 7], want, tray: ['view', 'materialized', 'procedure', 'trigger'], miss, no: 'Window, photo, call or tripwire?',
              nudge: 'Two run something. Two show something.', aha: 'A plain view does not make a slow query fast. It only gives it a nicer name.' };
          },
        ],
      },
      {
        term: 'Driver, query builder, ORM, pool', idea: 'A driver speaks the language of one database over the network. A query builder puts SQL together from function calls. An ORM goes further: rows become objects, and saving an object becomes SQL. A connection pool keeps some connections open and lends them out.',
        formula: 'driver below, builder above, ORM on top, pool beside', use: 'Opening a connection takes several trips over the network before the first question is asked. That is why a pool keeps them open.',
        breaks: 'Requests wait for a free connection while the database is bored. Some code took one and never gave it back. Look for a missing release.',
        steps: [
          { kind: 'choose', goal: 'Visitors come to the river all day. What do you do?', say: 'It takes an hour to build a boat and a minute to row across.', right: { pic: { type: 'row', items: [{ art: 'boat' }, { art: 'boat' }, { art: 'boat' }], max: 60 }, t: 'three, shared' },
            wrong: [[{ pic: { type: 'row', items: [{ art: 'boat' }, { art: 'fire' }], max: 60 }, t: 'one per trip' }, 'An hour of building for a minute of rowing, every single time.'], [{ pic: { type: 'row', items: [{ art: 'boat' }], max: 60 }, t: 'one for all' }, 'Cheap, and a queue down to the village.']],
            nudge: 'What takes long here, and how often do you want to do it?', aha: 'Building is slow, crossing is quick. So keep a few boats and share them.' },
          { kind: 'pair', goal: 'Who does what between your code and the database?', pairs: [['driver', 'speaks the language of one database', 'That is the lowest one. All the others need it.'], ['query builder', 'snaps a question together from parts', 'You still think in questions there, only without typing SQL.'], ['ORM', 'hands you a Customer, not rows', 'That one turns rows into things.'], ['connection pool', 'a few open lines, kept and shared', 'Those are the boats.']], extra: [['keeps the rows on its disk', 'That is the database itself, on the far bank.']],
            nudge: 'One of the four is a row of boats.', aha: 'Driver, query builder, ORM: the higher you go, the less SQL you see. The pool lends them lines.' },
          { kind: 'trace', from: 'Ngozi, review', goal: 'Four layers in one file. Find each one.', cmd: 'Update the [driver] and make the [pool] smaller. The [ORM call] can stay, and in the [query builder] a page is 20, not 9.',
            pic: { type: 'tokens', lines: ['import { Pool } from ⟦dr:"pg"⟧', 'const db = ⟦pool:new Pool({ max: 40 })⟧', '', 'const a = ⟦raw:db.query("SELECT 1")⟧', 'const b = ⟦qb:qb("users").limit(9)⟧', 'const c = ⟦orm:await User.find(7)⟧', 'c.name = "Ida"'] }, path: ['dr', 'pool', 'orm', 'qb'],
            miss: { dr: 'That is the package that speaks to the database.', pool: 'That holds up to 40 open lines.', raw: 'SQL written by hand. Nobody complained about that.', qb: 'A question put together from calls.', orm: 'That gives you a User, a thing with a name.' },
            nudge: 'Which line gives you a thing you can rename?', aha: 'An object comes from the ORM, a chain of calls from the builder, and both borrow a line.' },
          (r) => {
            const max = r.pick([100, 200]), p = r.pick([15, 18, 30, 35, 45]), k = Math.floor(max / p);
            if (k < 2 || max - k * p < 5) return null;
            return { kind: 'pad', from: 'Tariq, platform', goal: 'How many servers can fill their pool at the same time?', say: '"We added servers for the sale. Now the database says: too many connections."', pic: { type: 'code', lines: [`max_connections = ${max}`, `pool on each server = ${p}`] }, answer: k, unit: 'servers',
              traps: [[k + 1, 'The last one would not get all of its lines.'], [max - p, 'That is what one server leaves over.']],
              nudge: 'How often does one pool fit into the whole?', aha: `${k} servers with ${p} lines each take ${k * p} of ${max}. More servers means smaller pools.` };
          },
        ],
      },
      {
        term: 'Relational, document, key-value, column store', idea: 'A relational database keeps tables that point to each other. A document database keeps all about one case together. A key-value store gives one value for one key and knows nothing else. A column store keeps each column together, so totals over many rows are quick.',
        formula: 'pointers, folder, coat hook, drawer of prices', use: 'Many systems use more than one: a relational database for orders, a key-value store for sessions, a column store for the reports.',
        breaks: 'A price is copied into thousands of documents. It changes, and thousands of writes follow. A fact that many share wants one home.',
        steps: [
          (r) => {
            const [a, b, c] = r.sample([4, 9, 17, 23, 38, 41, 56, 72, 88], 3);
            const s = r.shuffle([{ t: `What hangs on hook ${a}?`, yes: 1 }, { t: `Is hook ${b} free?`, yes: 1 }, { t: `Hang this hat on hook ${c}.`, yes: 1 }, { t: 'Which coats are blue?', why: 'Somebody has to walk past every single hook.' }, { t: 'Which coat is the oldest?', why: 'The same long walk, and coats do not tell their age.' }]);
            const want = [], miss = {};
            s.forEach((x, i) => { if (x.yes) want.push(i); miss[i] = x.yes ? 'You have the number, so it is one walk to one hook.' : x.why; });
            return { kind: 'mark', goal: 'What can this coat counter do at once?', say: 'Ten thousand hooks, each with a number. No list, no order, no names.', pic: { type: 'table', cols: ['Request'], rows: s.map((x) => [x.t]) }, want, fills: ['sage'], miss,
              nudge: 'Which requests come with a number?', aha: 'With the number it is one reach. Without it, it is a very long walk.' };
          },
          { kind: 'pair', goal: 'Four ways to keep things. Which word is which?', pairs: [['relational', 'tables of cards that point to each other', 'There a card names another card.'], ['document', 'one folder per case, everything inside', 'Take one folder and you have it all.'], ['key-value', 'a number in, one coat out', 'That knows numbers and nothing else.'], ['column store', 'a drawer of prices, a drawer of dates', 'There all the prices lie together.']],
            nudge: 'What do you pull out in one go?', aha: 'Cards that point, a whole folder, a number for a coat, a drawer full of prices.' },
          { kind: 'trace', from: 'Aylin, architect', goal: 'Which piece belongs to which kind of store?', cmd: 'Reports come from the [column store]. Orders stay [relational]. The draft is a [document], and logins live in the [key-value store].',
            pic: { type: 'tokens', lines: ['⟦kv:GET login:41⟧', '', '⟦doc:{ id: 41, parts: ["a", "b"] }⟧', '', '⟦rel:JOIN items ON items.order = 41⟧', '', '⟦col:price: 5, 9, 9, 12, 5, 7, 9⟧'] }, path: ['col', 'rel', 'doc', 'kv'],
            miss: { kv: 'One key, one value, no other question.', doc: 'A folder in braces, with everything inside.', rel: 'One table that points to another.', col: 'All the prices in a row, and nothing but prices.' },
            nudge: 'Do not read the data. Look at its shape.', aha: 'The shape tells you: a row of prices, a JOIN, a folder in braces, a single key.' },
          (r) => {
            const [g, c] = r.pick([[120, 20], [200, 40], [90, 30], [240, 30], [150, 50], [360, 40], [280, 40], [300, 60]]), ans = g / c;
            return { kind: 'pad', from: 'Oskar, reports', goal: 'How many GB does a column store have to read for this?', say: `"SELECT SUM(price) FROM sales. The table has ${g} GB in ${c} columns, all equally large. Nothing is compressed."`, answer: ans, unit: 'GB',
              traps: [[g, 'That is what reading row by row costs. Here the prices lie together.'], [g - ans, 'That is what it can leave alone.'], [c, 'That is the number of columns. How much is in one of them?']],
              nudge: 'How many of the drawers does the question need?', aha: `One drawer of ${c}: ${ans} GB instead of ${g}. But one whole sale means opening all ${c}.` };
          },
        ],
      },
      {
        term: 'Primary, replica, partition, shard', idea: 'The primary takes the writes. A replica is a copy that follows it and answers readers. A partition is one part of a table that was cut up inside one database. A shard is such a part on a machine of its own.',
        formula: 'replica: copied, partition: cut, shard: cut and moved out', use: 'Too many readers: add replicas. A table too large to handle: partition it. Too many writes for one machine: then think of shards, not before.',
        breaks: 'One shard is busy and the others sleep. The cut was made along the wrong line, for example by country, and most customers live in one.',
        steps: [
          { kind: 'choose', goal: 'One of your two houses will be flooded. How do you store the cards?', say: 'Nobody knows which house it will be. Every card has to survive.', right: { pic: { type: 'row', items: ['A to Z', 'A to Z'], under: ['house 1', 'house 2'], max: 76 }, t: 'all, twice' },
            wrong: [[{ pic: { type: 'row', items: ['A to M', 'N to Z'], under: ['house 1', 'house 2'], max: 76 }, t: 'half and half' }, 'Then half the alphabet is wet, whichever house it is.'], [{ pic: { type: 'row', items: ['A to Z', 'none'], under: ['house 1', 'house 2'], max: 76 }, t: 'all in one' }, 'Fine, if the river picks the right one.']],
            nudge: 'Flood house 1. What is left? Now flood house 2.', aha: 'Copies survive a flood. Halves make room. On a plan the two look much alike.' },
          { kind: 'pair', goal: 'Copied or cut? Give each word its place.', pairs: [['primary', 'the one file where changes are written', 'There can be many readers, but writing happens here.'], ['replica', 'a copy that follows, for readers', 'The same cards once more.'], ['partition', 'A to M and N to Z: two drawers, one house', 'It is cut up, but nobody moved out.'], ['shard', 'A to M and N to Z: two houses', 'It is cut up, and the parts live apart.']],
            nudge: 'Copied or cut? One house or two?', aha: 'Replica: the same cards again. Partition: cut, in one house. Shard: cut, in several houses.' },
          (r) => {
            const left = r.chance(0.5), book = left ? r.pick(['Fog', 'Ink', 'Moss']) : r.pick(['Owls', 'Rust', 'Tin']);
            const [p, c, op, oc] = left ? [1, 3, 2, 4] : [2, 4, 1, 3];
            return { kind: 'trace', from: 'Bram, platform', goal: 'Where on the map does Bram send you?', cmd: `Change ${book} on [its primary], read it from [the replica] of that one, and leave [the whole other shard] alone.`,
              pic: { type: 'net', directed: true, square: true, spots: [{ x: 1, y: 0, t: 'app' }, { x: 0, y: 1, t: 'A-M', under: 'primary' }, { x: 2, y: 1, t: 'N-Z', under: 'primary' }, { x: 0, y: 2, t: 'A-M', under: 'replica' }, { x: 2, y: 2, t: 'N-Z', under: 'replica' }], links: [{ a: 0, b: 1 }, { a: 0, b: 2 }, { a: 1, b: 3, dash: true }, { a: 2, b: 4, dash: true }] },
              path: [p, c, [op, oc]], touch: [0, 1, 2, 3, 4], miss: { 0: 'That is the app. It asks, it keeps nothing.', [p]: 'That one takes the writes for this half.', [c]: 'A replica only follows. Nobody writes there.', [op]: `The other half of the alphabet. ${book} is not in there.`, [oc]: `A copy of the other half. ${book} is not in there.` },
              nudge: `Where does ${book} stand in the alphabet?`, aha: `${book} begins with ${book[0]}, so it lives on the ${left ? 'left' : 'right'}. The other shard never hears of it.` };
          },
          { kind: 'choose', from: 'Signe, support', goal: 'What happened in that one second?', say: '"I save my new address, the page loads again and shows the old one. A second later it is right."', right: 'The page asked a replica that was still behind',
            wrong: [['The new address went to the wrong shard', 'Then it would still be missing a minute later.'], ['The change was rolled back by the database', 'Then the new address would never have come.'], ['The partition with the addresses was full', 'A full one gives an error, not an old address.']],
            nudge: 'It was right in the end. So it had been saved.', aha: 'A replica follows, and following takes a moment. After your own write, read from the primary.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Kitchen Staff: who does the work, who waits, and what happens when two reach for the same pan.
(() => {
  ODD.set({
    id: 'kitchenstaff',
    ideas: [
      {
        term: 'Process, thread, coroutine, worker', idea: 'A process is a running program with memory of its own. Threads run inside it and share that memory. A coroutine is a function that can pause and go on later, many on one thread. A worker is a role: a thread or process that takes jobs.',
        formula: 'process: kitchen, thread: cook, coroutine: paused recipe', use: '"Spawn a worker" says what it is for, not what it is. Ask whether it shares memory with you: a thread does, a process does not.',
        breaks: 'One thread damages the shared memory, and the whole program goes down. Separate processes fall one by one, which is why browsers use many.',
        steps: [
          (r) => {
            const names = r.sample(['Ana', 'Ben', 'Cleo', 'Dov', 'Eri', 'Fay', 'Gus', 'Hal'], 6), faces = r.sample([4, 12, 21, 30, 38, 47, 55, 63, 72, 81, 89], 6), who = r.int(0, 5), want = [], miss = {};
            for (let i = 0; i < 6; i++) { const same = i % 2 === who % 2; if (same && i !== who) want.push(i); miss[i] = i === who ? 'That one drank it, and knows.' : same ? 'Same kitchen, same empty fridge.' : 'Another kitchen, another fridge. Full of milk.'; }
            const cell = (i) => ({ person: faces[i], t: names[i] });
            return { kind: 'mark', goal: 'Who else finds no milk now?', say: `${names[who]} has finished the milk. Each kitchen has one fridge for everybody in it.`, pic: { type: 'grid', head: ['Kitchen 1', 'Kitchen 2'], cells: [[cell(0), cell(1)], [cell(2), cell(3)], [cell(4), cell(5)]], wide: 140, max: 84 }, want, touch: [0, 1, 2, 3, 4, 5].filter((i) => i !== who), fills: ['rose'], miss,
              nudge: 'Who opens the same fridge?', aha: 'Cooks in one kitchen share one fridge, and its troubles. The next kitchen notices nothing.' };
          },
          { kind: 'pair', goal: 'Which word for whom in the kitchen?', pairs: [['process', 'a kitchen with its own fridge', 'That is a whole room, walls included.'], ['thread', 'a cook who shares the fridge with others', 'That is somebody inside the room.'], ['coroutine', 'a recipe you put aside while dough rises', 'That can pause and go on later.'], ['worker', 'whoever takes the next slip off the rail', 'That says what somebody is there for.']],
            nudge: 'A room, a person, a recipe, a job.', aha: 'Process: the kitchen. Thread: a cook in it. Coroutine: a recipe that pauses. Worker: whoever is at the rail.' },
          { kind: 'trace', from: 'Nkechi, review', goal: 'Some Python. Tap what Nkechi names.', cmd: 'The [thread] can change our variables, the [process] has memory of its own, and the [coroutine] steps aside at this [pause].',
            pic: { type: 'tokens', lines: ['⟦pr:Process(target=resize).start()⟧', '⟦th:Thread(target=listen).start()⟧', '', 'async def ⟦co:fetch⟧(url):', '    page = ⟦aw:await get(url)⟧', '    return ⟦ret:page⟧'] }, path: ['th', 'pr', 'co', 'aw'],
            miss: { pr: 'A new kitchen, with a fridge of its own.', th: 'A new cook at our fridge.', co: 'That recipe can be put aside.', aw: 'There the recipe is put aside until the page is in.', ret: 'That is the result. Nobody waits there.' },
            nudge: 'A recipe is put aside where it says await.', aha: 'Shared fridge, own fridge, and a recipe with a pause in it. Three ways to get more done.' },
          { kind: 'choose', from: 'Luca, mobile', goal: 'What lets the screen move while the photo is made smaller?', say: '"Shrinking the photo takes two seconds of computing, and the screen freezes. I made the function async. It still freezes."', right: 'Give the shrinking to a worker thread',
            wrong: [['Write await in front of the call', 'Nobody is waiting there, somebody is chopping. Await adds no cook.'], ['Start it one second later, with a timer', 'Then the screen freezes one second later.'], ['Split the function into three files', 'Tidier, and the same two seconds.']],
            nudge: 'Is the cook waiting for something, or chopping?', aha: 'Async helps with waiting. Shrinking a photo is work, and work needs another pair of hands.' },
        ],
      },
      {
        term: 'Concurrent, parallel, asynchronous', idea: 'Concurrent means that several jobs are under way, perhaps by switching between them. Parallel means that several are worked on in the same moment, so it takes more than one core. Asynchronous means that you start something and do not stand there until it is done.',
        formula: 'paraLLel: two lines side by side', use: '"Make it concurrent" often needs no second thread. "Make it parallel" always needs more hands: more cores, or more machines.',
        breaks: 'Four threads, and it is no faster than one. Either there is a single core, or they all wait for the same lock. Look at how busy each core is.',
        steps: [
          (r) => {
            const ira = [], jo = [];
            for (let i = 0; i < 6; i++) { ira.push(r.pick(['soup', 'rice'])); jo.push(r.chance(0.5) ? 'fish' : ''); }
            const n = jo.filter(Boolean).length;
            if (n < 2 || n > 4 || new Set(ira).size < 2) return null;
            const want = [], miss = {};
            jo.forEach((x, i) => { if (x) want.push(i); miss[i] = x ? 'Look down: both cooks are busy here.' : 'Look down: only Ira is stirring.'; });
            return { kind: 'mark', goal: 'In which minutes are two pots stirred at the same moment?', say: 'Ira has two pots and changes between them. Jo has one pot and takes breaks.', pic: { type: 'grid', side: ['min', 'Ira', 'Jo'], cells: [['1', '2', '3', '4', '5', '6'], ira, jo], wide: 48, max: 52 }, want, touch: [0, 1, 2, 3, 4, 5], fills: ['butter'], miss,
              nudge: 'Tap the numbers in the top row. Look down from each one.', aha: `Ira alone keeps two pots going by switching. Really at once is only what happens in ${n} of 6 minutes.` };
          },
          { kind: 'pair', goal: 'Three words that everybody mixes up. Look at the kitchen.', pairs: [['concurrent', 'one cook, three pots, a little of each', 'Several are under way, one is stirred.'], ['parallel', 'two cooks stirring in the same second', 'That takes two pairs of hands.'], ['asynchronous', 'oven on, walk away, the bell calls you', 'Nobody stands in front of that oven.']], extra: [['soup, then rice, then fish, one by one', 'That is one after the other: sequential.']],
            nudge: 'Look into the middle of paraLLel: two lines, side by side.', aha: 'Concurrent: several under way. ParaLLel: two at once. Asynchronous: nobody stands there.' },
          (r) => {
            const k = r.pick([4, 6]), s = r.int(2, 5), v = [s, (k * s) / 2, k * s, s + k];
            if (new Set(v).size < 4) return null;
            const t = (n) => `${n} s`;
            return { kind: 'fill', from: 'Deniz, backend', goal: 'After how long are all the jobs done?', say: `"${k} jobs arrive together, ${s} seconds each. There is one thread, unless the line says two."`, pic: { type: 'table', cols: [`All ${k} jobs`, 'Done after'], rows: [['wait for the network', ''], ['compute all the time', ''], ['compute, two threads, two cores', '']], wide: [0.68, 0.32] }, slots: [1, 3, 5], want: { 1: t(s), 3: t(k * s), 5: t((k * s) / 2) }, tray: [...v].sort((a, b) => a - b).map(t),
              miss: { 1: 'Waiting needs no cook. They can all wait at the same time.', 3: 'One thread, and every job wants all of it.', 5: 'Two pairs of hands share the work.' }, no: 'Is that waiting, or work?',
              nudge: 'Ten pots can simmer at once. One cook chops one onion at a time.', aha: `${k} jobs can wait in the same ${s} seconds. Computing on one thread takes ${k * s}.` };
          },
          { kind: 'choose', from: 'Pilar, review', goal: 'What does Pilar want from you?', say: '"The ten downloads run one after another. Make them concurrent. They need not be parallel, the phone only waits anyway."', right: 'Start all ten, then wait until all are in',
            wrong: [['Start a new thread for each download', 'Ten more cooks, to look at ten ovens. Pilar said it need not be parallel.'], ['Put await in front of each one in turn', 'That is what runs now: one after another.'], ['Move the downloads to a faster server', 'They would still stand in line, only a quicker one.']],
            nudge: 'How many cooks does it take to wait for ten ovens?', aha: 'Waiting needs no extra hands. Switch on all the ovens, then wait once.' },
        ],
      },
      {
        term: 'Promise, async, await, future', idea: 'A promise stands for a value that comes later. It is pending, then it is fulfilled or rejected. An async function always gives back a promise. Await pauses this function until the promise is settled, while other work goes on. Many languages call it a future.',
        formula: 'promise: a buzzer, await: sit until it buzzes', use: 'A rejected promise throws at the await. So try and catch go round the await, not round the place where the work was started.',
        breaks: 'The screen shows [object Promise], or a check is always true. An await is missing, and somebody is holding the buzzer. Look where the value is first used.',
        steps: [
          (r) => {
            const list = [{ k: 0, art: 'ticket', t: 'order', why: 'You did that at the very start.' }, { k: 1, art: 'radio', t: 'buzzer', why: 'They hand it out when you order.' }, { k: 2, art: 'chair', t: 'sit down', why: 'First order, then take the buzzer with you to a chair.' }, { k: 3, art: 'bell', t: 'it buzzes', why: 'It buzzes when the food is ready, and not before.' }, { k: 4, art: 'plate', t: 'get food', why: 'Not yet. Nobody has called you to the counter.' }];
            const s = r.shuffle(list), miss = {};
            s.forEach((x, i) => { miss[i] = x.why; });
            return { kind: 'trace', goal: 'Dinner at a busy stand. Tap what happens, in order.', say: 'You get a little buzzer there. When it buzzes, your food is ready.', pic: { type: 'row', items: s.map((x) => ({ art: x.art, t: x.t })), max: 66 }, path: [0, 1, 2, 3, 4].map((k) => s.findIndex((x) => x.k === k)), miss, count: true, trail: 'sage',
              nudge: 'What do they put into your hand right after you order?', aha: 'You carry a buzzer, not a burger. Bite it and you will know the difference.' };
          },
          { kind: 'pair', goal: 'The same stand, as a programmer sees it.', pairs: [['promise', 'the buzzer in your hand', 'That stands for food which is still to come.'], ['async', 'the sign: you get a buzzer here, not food', 'That tells you what kind of stand it is.'], ['await', 'stay in your chair until it buzzes', 'That is something you do.'], ['future', 'the same buzzer, in Dart, Java or Rust', 'Another country, another name for it.']],
            nudge: 'One is a thing, one is a sign, one is something you do.', aha: 'A promise is the buzzer. Async is the sign at the stand. Await is you, sitting still.' },
          { kind: 'trace', from: 'Ewa, review', goal: 'Something odd is on the table. Follow Ewa.', cmd: 'Here you [await] it, which is allowed, as the function is [async]. But there you keep the bare [promise], so [this plate] is a buzzer.',
            pic: { type: 'tokens', lines: ['⟦as:async⟧ function dinner() {', '  const rice = ⟦pr:cook("rice")⟧', '  const fish = ⟦aw:await cook("fish")⟧', '  serve(⟦r:rice⟧, ⟦f:fish⟧)', '}'] }, path: ['aw', 'as', 'pr', 'r'],
            miss: { as: 'That is the sign: this function hands out buzzers.', pr: 'The cooking starts, and you hold a buzzer.', aw: 'That line waits until the fish is ready.', r: 'That plate comes last in the sentence.', f: 'That one was awaited. It is real fish.' },
            nudge: 'One of the two lines lacks a word.', aha: 'Without await the plate holds a promise. The guest gets rice that buzzes.' },
          (r) => {
            const [x, y] = r.sample([5, 7, 9, 12, 14, 16, 18, 20], 2), both = r.chance(0.5), sum = x + y, top = Math.max(x, y), low = Math.min(x, y);
            return { kind: 'pad', goal: 'After how many minutes does serve run?', say: 'cook(dish, minutes) starts cooking at once and gives back a promise.', pic: { type: 'code', lines: both ? [`const a = cook("rice", ${x})`, `const b = cook("fish", ${y})`, 'await a', 'await b', 'serve()'] : [`await cook("rice", ${x})`, `await cook("fish", ${y})`, 'serve()'] }, answer: both ? top : sum, unit: 'min',
              traps: both ? [[sum, 'Both were on the stove before the first await. They cook side by side.'], [low, 'Then one dish is ready. serve waits for both.']] : [[top, 'The fish goes on the stove only when the rice is done.'], [low, 'That is one of the two dishes.']],
              nudge: 'When does the fish go on the stove?', aha: both ? `Both started at once, so the longer one decides: ${top} minutes, not ${sum}.` : `One after the other: ${x} + ${y} = ${sum} minutes. Started together, it would be ${top}.` };
          },
        ],
      },
      {
        term: 'Mutex, semaphore, deadlock, starvation', idea: 'A mutex lets one in at a time: mutual exclusion. A semaphore lets in up to a fixed number. In a deadlock each one holds what another needs, and nobody moves again. In starvation things do move, only one of them is passed over again and again.',
        formula: 'mutex: one, semaphore: up to n', use: 'A semaphore of five is a polite way to download a thousand files: never more than five at once. A connection pool works much the same.',
        breaks: 'Everything stands still and no core is busy: that smells of a deadlock. List all threads and look at who waits for whom.',
        steps: [
          (r) => {
            // Everybody waits for one other cook at most, so following the arrows is enough.
            const [to, spare] = r.pick([[{ 0: 1, 1: 4, 4: 0, 3: 0, 2: 5 }, 5], [{ 0: 1, 1: 4, 4: 3, 3: 0, 2: 5 }, 5], [{ 1: 2, 2: 5, 5: 4, 4: 1, 0: 3 }, 3], [{ 1: 5, 5: 4, 4: 1, 2: 5, 0: 3 }, 3], [{ 0: 4, 4: 3, 3: 0, 1: 4, 5: 2 }, 2]]);
            const names = r.sample(['Mo', 'Pia', 'Lev', 'Uma', 'Kit', 'Zed', 'Oli', 'Sue'], 6), want = [], miss = {};
            for (let i = 0; i < 6; i++) {
              let at = i, n = 0;
              while (to[at] !== undefined && n++ < 12) { at = to[at]; if (at === i) break; }
              const stuck = to[at] !== undefined;
              if (stuck) want.push(i);
              miss[i] = i === spare ? 'No arrow goes out here. This cook is busy cooking.' : !stuck ? 'Follow the arrow: at its end somebody is free.' : at === i ? 'Follow the arrows. You come back to where you began.' : 'This one waits for somebody who waits for ever.';
            }
            return { kind: 'mark', goal: 'Each arrow means "waits for". Who will wait for ever?', say: 'Nobody lets go of a pan before they have got the next one.', pic: { type: 'net', directed: true, square: true, spots: names.map((t, i) => ({ x: i % 3, y: Math.floor(i / 3), t })), links: Object.keys(to).map((a) => ({ a: Number(a), b: to[a] })) }, want, touch: [0, 1, 2, 3, 4, 5], fills: ['rose'], miss,
              nudge: 'Put a finger on a name and follow the arrows.', aha: 'A ring of waiting never opens by itself, and whoever waits for the ring waits too.' };
          },
          { kind: 'pair', goal: 'Two tools and two troubles. Which is which?', pairs: [['mutex', 'one knife: one cook at a time', 'There is a single one, so one at a time.'], ['semaphore', 'three rings on the stove: up to three cooks', 'There is room for several, but not for all.'], ['deadlock', 'I hold the pan, you hold the lid, we wait', 'There nobody ever moves again.'], ['starvation', 'the polite cook whose turn never comes', 'All the others are cooking happily.']],
            nudge: 'Mutex is short for mutual exclusion.', aha: 'Mutex: one at a time. Semaphore: up to so many. Deadlock: a ring. Starvation: always the others first.' },
          { kind: 'trace', from: 'Ilse, review', goal: 'What does Ilse want to change, and what not?', cmd: 'Raise the [semaphore] to four, leave the [mutex] alone, and swap the [two locks of cook B], or one day nothing moves.',
            pic: { type: 'tokens', lines: ['const knife = ⟦m:new Mutex()⟧', 'const stove = ⟦s:new Semaphore(3)⟧', '', '// cook A', '⟦a1:lock(pan)⟧  ⟦a2:lock(lid)⟧', '// cook B', '⟦b1:lock(lid)⟧  ⟦b2:lock(pan)⟧'] }, path: ['s', 'm', ['b1', 'b2']],
            miss: { m: 'That lets in one at a time.', s: 'That lets in up to three.', a1: 'Cook A can stay as it is. One of the two has to change.', a2: 'Cook A can stay as it is. One of the two has to change.', b1: 'Those two come last in the sentence.', b2: 'Those two come last in the sentence.' },
            nudge: 'Compare the order in which A and B reach for things.', aha: 'Everybody takes the pan first, then the lid. With one order for all, no ring can close.' },
          { kind: 'choose', from: 'Tadeo, ops', goal: 'What gets the export done?', say: '"The export has been waiting since Tuesday. All other jobs run fine, but each new one is marked urgent and goes first."', right: 'Let a job move up the longer it waits',
            wrong: [['Stop one of the two jobs that block each other', 'That cures a deadlock. Here the others run happily.'], ['Let all jobs take their locks in one order', 'Good against a ring. Here is no ring, only a queue.'], ['Put a mutex around the export', 'One more door for it to wait at.']],
            nudge: 'Is everything standing still, or only one?', aha: 'Nobody blocks anybody, one is always last. That is starvation, and it needs a fair queue.' },
        ],
      },
      {
        term: 'Race condition, atomic, critical section, thread-safe', idea: 'In a race condition the result depends on who happens to be quicker. The critical section is the stretch of code that only one may run at a time. Atomic means that nobody can see it or cut in half way. Thread-safe code stays right with any number of threads.',
        formula: 'read, gap, write: the race is in the gap', use: 'Counters, stock, "create it if it is not there". It also happens without threads: two requests at the same time are enough.',
        breaks: 'It fails once in a thousand runs and never while you watch. Look for a read and a later write of the same value, with a gap between them.',
        steps: [
          (r) => {
            const n = r.int(5, 12), s = (x) => String(x);
            return { kind: 'fill', goal: 'Both cooks work from what they have read. Fill in the numbers.', pic: { type: 'table', cols: ['What happens', 'Eggs'], rows: [['on the board', s(n)], ['Ola and Raj both read it', s(n)], ['Ola takes one and writes', ''], ['Raj takes one and writes', ''], ['really in the basket', '']], wide: [0.76, 0.24] }, slots: [5, 7, 9], want: { 5: s(n - 1), 7: s(n - 1), 9: s(n - 2) }, tray: [n - 3, n - 2, n - 1, n].map(s), reuse: true,
              miss: { 5: `Ola read ${n} and took one.`, 7: `Raj had read ${n} too, before Ola wrote.`, 9: 'Two eggs have been taken out.' }, no: 'What did this cook read?',
              nudge: 'Raj does not look at the board a second time.', aha: `The board says ${n - 1}, the basket says ${n - 2}. Each did it right, and together it is wrong.` };
          },
          { kind: 'pair', goal: 'One egg went missing from the count. Name the parts.', pairs: [['race condition', 'right or wrong, whoever is quicker', 'That is the trouble itself.'], ['atomic', 'read and write in one go, no gap between', 'Nobody can cut in there.'], ['critical section', 'the steps that only one may do at a time', 'That is a place in the code.'], ['thread-safe', 'however many cooks, the count is right', 'That is what you want to say of the finished thing.']],
            nudge: 'Which is the trouble, which is the place?', aha: 'The race is the trouble, the critical section is where it happens, atomic closes the gap.' },
          { kind: 'trace', from: 'Soren, review', goal: 'Two ways to take an egg. Tap what Soren means.', cmd: 'The [critical section] is two steps long and has no lock. The [atomic] call needs none, so only [this function] is thread-safe.',
            pic: { type: 'tokens', lines: ['function ⟦f1:takeEgg⟧() {', '  const n = ⟦rd:board.read()⟧', '  ⟦wr:board.write(n - 1)⟧', '}', '', 'function ⟦f2:grabEgg⟧() {', '  ⟦at:board.addAtomic(-1)⟧', '}'] }, path: [['rd', 'wr'], 'at', 'f2'],
            miss: { f1: 'Two threads in there at once, and an egg is lost in the count.', rd: 'That is one half of the two steps.', wr: 'That is one half of the two steps.', at: 'One step, no gap.', f2: 'That comes last in the sentence.' },
            nudge: 'Where could another thread slip in between?', aha: 'A read, a gap, a write: that is where a race lives. One atomic step has no gap.' },
          { kind: 'choose', from: 'Box office', goal: 'Which code closes the gap?', say: '"One seat was left, and we sold it twice. Both apps looked first, and both saw that one was free."', right: 'UPDATE seats SET free = free - 1\nWHERE free > 0',
            wrong: [['if (free > 0)\n  save(free - 1)', 'Both look, both see one, both save. That is what happened.'], ['await wait(100)\nif (free > 0) save(free - 1)', 'Rarer, and harder to find. Both can still look at once.'], ['const n = free\nif (n > 0) save(n - 1)', 'A copy in your hand is old the moment you take it.']], mono: true,
            nudge: 'Which one looks and takes in a single step?', aha: 'Look and take in one step. Then ask how many rows changed: 0 means too late.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Machine Hall: the machines behind an app, and the words for who carries, who answers and who stands in between.
ODD.set({
  id: 'machinehall',
  ideas: [
    {
      term: 'Server, host, instance, cluster', idea: 'A host is a machine that programs run on. A server is a program that answers requests. An instance is one running copy of it. A cluster is a group of hosts run together as one. The host carries, the server answers.',
      formula: 'a cluster holds hosts, a host carries instances', use: 'Many people also say server for the machine itself. When it matters, ask back: the program or the box?',
      breaks: 'Somebody restarts a whole machine because one copy was stuck, and its healthy neighbours go down too. Ask first: which instance, on which host?',
      steps: [
        { kind: 'mark', goal: 'Hall A loses its power at noon. Which stalls go dark?', pic: { type: 'grid', cells: [[{ art: 'shop', t: 'Juice 1, Hall A' }, { art: 'shop', t: 'Juice 2, Hall B' }], [{ art: 'shop', t: 'Soup, Hall A' }, { art: 'shop', t: 'Juice 3, Hall A' }], [{ art: 'shop', t: 'Bread, Hall B' }, { art: 'shop', t: 'Juice 4, Hall B' }]], wide: 160, max: 88 }, want: [0, 2, 3], fills: ['rose'], miss: { 0: 'The first juice stall stands in Hall A as well.', 1: 'Same juice, other hall. The lights are on over there.', 2: 'Soup needs light too, and it stands in Hall A.', 3: 'Juice 3 is in the dark hall. Read the sign again.', 4: 'Hall B has power. The bread is fine.', 5: 'Same juice, other hall. It goes on selling.' },
          nudge: 'Read where a stall stands, not what it sells.', aha: 'Four juice stalls, one recipe. Each stands in one hall, and goes dark with it.' },
        { kind: 'pair', goal: 'Same market, four words. Where does each one belong?', pairs: [['host', 'the hall: floor, power and water', 'That sells nothing. It carries the stalls.'], ['server', 'whoever answers at the counter', 'That is the one you ask for something.'], ['instance', 'juice stall number 3, one of four alike', 'That is one copy out of several.'], ['cluster', 'three halls, run together as one market', 'That is a group of halls under one name.']],
          nudge: 'One carries, one answers, one is a copy, one is a group.', aha: 'The host carries, the server answers. An instance is one copy, a cluster is many halls.' },
        { kind: 'trace', from: 'Mirela', goal: 'Something is stuck. Tap what Mirela names.', cmd: 'Restart the stuck [instance]. Its [host] is fine, and so is the rest of the [cluster].',
          pic: { type: 'tokens', lines: ['⟦cl:cluster market⟧', '⟦h1:host hall-a⟧    up 41 days', '  ⟦i1:juice-1⟧    running', '  ⟦i2:juice-2⟧    not answering', '⟦h2:host hall-b⟧    up 12 days', '  ⟦i3:juice-3⟧    running'] }, path: ['i2', 'h1', 'cl'],
          miss: { cl: 'That is everything together, all halls and stalls.', h1: 'That is a whole machine, with a healthy neighbour on it.', h2: 'A host too, but the stuck one does not live there.', i1: 'That copy is running.', i3: 'That copy is running, in the other hall.', i2: 'That is the stuck copy itself.' },
          nudge: 'What is indented stands inside the line above it.', aha: 'Restart the stall, not the hall. The neighbours will thank you.' },
        (r) => {
          const h = r.int(3, 5), p = r.int(2, 4);
          return { kind: 'pad', from: 'Tuan, tickets', goal: 'One host dies. How many instances of the server still answer?', say: `"Run ${p} instances of the server on each of the ${h} hosts. Then we can lose a host and still sell."`,
            pic: { type: 'grid', head: Array.from({ length: h }, (_, i) => `host ${i + 1}`), cells: Array.from({ length: p }, () => Array.from({ length: h }, () => ({ art: 'server', t: '' }))), max: 48 }, unit: 'instances', answer: (h - 1) * p,
            traps: [[h * p - 1, 'That is one instance less. A host does not fall alone.'], [h * p, 'That was before the host died.'], [h - 1, 'Those are the hosts that are left. What runs on them?']],
            nudge: 'Does a host fall alone, or does it take somebody along?', aha: `${h - 1} hosts left, ${p} instances on each: ${(h - 1) * p}. A host takes everything on it along.` };
        },
      ],
    },
    {
      term: 'Image, container, VM, registry', idea: 'An image is a program packed with all its files, and it never changes. A container is one running from that image, on the system of its host. A virtual machine is a whole pretend computer. A registry is where images are stored.',
      formula: 'image = packed, container = pitched', use: '"Pull the image" means fetch it from the registry. "Start a container" means run it. One image can have fifty containers at the same time.',
      breaks: 'Files saved inside a container are gone after the next deploy. Check whether they were written to a volume, which outlives the container.',
      steps: [
        { kind: 'fill', goal: 'Star or plain? Fill in the tent of each day.', say: 'Monday: a tent from the shop, and you paint a star on it. Tuesday and Friday: old tent thrown away, new one of the same model.', pic: { type: 'row', items: ['', '', ''], under: ['MONDAY', 'TUESDAY', 'FRIDAY'], max: 88 }, slots: [0, 1, 2], want: { 0: 'star', 1: 'plain', 2: 'plain' }, tray: ['star', 'plain'], reuse: true, no: 'Paint stays on the tent it was painted on.', miss: { 0: 'Monday is the day with the paint.', 1: 'The paint went away with the old tent.', 2: 'This one comes fresh from the shop, too.' },
          nudge: 'Where does the tent of Tuesday come from?', aha: 'The star was on one standing tent. The packed ones in the shop never got it.' },
        { kind: 'pair', goal: 'One campsite, four words engineers use. Match them.', pairs: [['image', 'the tent in its bag, always the same', 'That is packed, and nobody sleeps in it.'], ['container', 'a tent standing on the grass, in use', 'That one is pitched and lived in.'], ['registry', 'the shop shelf the bags come from', 'That is where the bags are kept.'], ['virtual machine', 'a mobile home with its own water and heating', 'That one brings everything, and it is heavy.']],
          nudge: 'An image waits in its bag. A container is standing.', aha: 'Image: packed. Container: pitched. Registry: the shop. Virtual machine: brings its own house.' },
        { kind: 'trace', from: 'Goran', goal: 'Tap what Goran means, piece by piece.', cmd: 'Pull the new [image] from our [registry], then replace the old [container].',
          pic: { type: 'tokens', lines: ['$ docker pull ⟦reg:reg.shop.io⟧/⟦img:api:2.1⟧', '$ docker ps', 'CONTAINER  IMAGE    STATUS', '⟦con:7f3a91⟧     ⟦old:api:2.0⟧  Up 9 days'] }, path: ['img', 'reg', 'con'],
          miss: { old: 'An image too, but the old one.', img: 'That is the new package, still in its bag.', reg: 'That is the shop it comes from.', con: 'That one is standing and running.' },
          nudge: 'Something that is up for 9 days is not in a bag.', aha: 'It leaves the registry as an image and runs as a container. Packed, then pitched.' },
        { kind: 'choose', from: 'Hana, print shop', goal: 'What do you offer Hana?', say: '"The label printer needs an older kernel than ours. And our host has to stay as it is."', right: 'Give it a virtual machine', wrong: [['Put the old kernel into the image', 'A container never starts it. It runs on the kernel of the host.'], ['Swap the kernel of the host', 'That would do it, and Hana said the host stays as it is.'], ['Pull a newer image', 'Newer files, and still the kernel of the host.']],
          nudge: 'Who brings a kernel, and who borrows one?', aha: 'A container borrows the kernel of its host. A virtual machine brings its own.' },
      ],
    },
    {
      term: 'Load balancer, proxy, gateway, CDN', idea: 'A proxy passes requests on for somebody else. A load balancer spreads them over several servers. A gateway is one front door for many services and checks who comes in. A CDN keeps copies close to the users.',
      formula: 'CDN: Copies Dropped Nearby', use: 'Often they stand in one line: CDN, gateway, load balancer, servers. One product may do several of these jobs, so ask what it does here.',
      breaks: 'Some users see old files, or one server does all the work. Follow a single request from door to door and note who answered it.',
      steps: [
        { kind: 'fill', goal: 'Send the next five people to a counter.', say: 'Town hall, counters A, B and C. People go round in turn, starting at A. Today B is closed.', pic: { type: 'row', items: ['', '', '', '', ''], under: ['1ST', '2ND', '3RD', '4TH', '5TH'], max: 64 }, slots: [0, 1, 2, 3, 4], want: { 0: 'A', 1: 'C', 2: 'A', 3: 'C', 4: 'A' }, tray: ['A', 'B', 'C'], reuse: true, no: 'Round in turn, and past the counter that is closed.',
          nudge: 'B is at lunch. Who comes after A, then?', aha: 'Five people served, and none of them had to know that B was closed.' },
        { kind: 'pair', goal: 'Who does what around the town hall?', pairs: [['load balancer', 'the usher who spreads people over counters', 'That one only cares who is free.'], ['gateway', 'the one front desk: checks you, sends you on', 'That is the door for every office.'], ['CDN', 'leaflets in every district, near your home', 'Those are copies, so nobody has to travel.'], ['proxy', 'a neighbour who goes to the counter for you', 'That one stands in for somebody else.']],
          nudge: 'CDN: Copies Dropped Nearby.', aha: 'Proxy: goes for you. Balancer: spreads. Gateway: one door for all. CDN: copies nearby.' },
        { kind: 'trace', from: 'Lucia', goal: 'Four stops on the way in. Tap what Lucia names.', cmd: 'Clear the [CDN] and fix the key check in the [gateway]. The [load balancer] is right to skip [the sick one].',
          pic: { type: 'tokens', lines: ['⟦cdn:img.shop.io⟧  copies in 40 cities', '⟦gw:api.shop.io⟧  checks keys, routes', '⟦lb:orders⟧       hands out in turn', '  ⟦s1:orders-1⟧   healthy', '  ⟦s2:orders-2⟧   no answer', '  ⟦s3:orders-3⟧   healthy'] }, path: ['cdn', 'gw', 'lb', 's2'],
          miss: { cdn: 'That one hands out copies near the user.', gw: 'That is the door where keys are checked.', lb: 'That one spreads the work over three.', s1: 'That server is well.', s3: 'That server is well.', s2: 'That one is ill. It comes at the end of the sentence.' },
          nudge: 'Read what each one does, not what it is called.', aha: 'Copies, one door, spread out. Each word is a job, whatever the machine is called.' },
        { kind: 'choose', from: 'Teo, security', goal: 'What do you change for Teo?', say: '"Since the proxy went in, every visitor has one and the same address in our logs."', right: 'Log the address the proxy passes along', wrong: [['Block that address, it must be a robot', 'That address is the proxy. Block it, and nobody gets in.'], ['Put a load balancer in front as well', 'One more in between, and still not the visitor.'], ['Delete those lines, the logs are broken', 'They are right. It really is the proxy who knocks.']],
          nudge: 'Who knocks at your server now?', aha: 'Behind a proxy, the server sees the proxy. The real address travels along in a header.' },
      ],
    },
    {
      term: 'Domain, DNS, IP address, port', idea: 'A domain is a name people can remember. DNS is the directory that turns the name into an IP address, the number of a machine on the network. The port is the number of a door on that machine, one for each program.',
      formula: 'name → DNS → IP address → port', use: '"Point the domain at the new box" means change the DNS entry. "Open port 5432" means let the network through to that one door.',
      breaks: 'It works by number but not by name: look at DNS. It works on the machine but not from outside: look at the port and the firewall.',
      steps: [
        { kind: 'trace', goal: 'Tap what you need, in the right order.', say: 'You know one thing: the name, Luna Puppet Clinic. Your puppet has lost an arm.', pic: { type: 'row', items: [{ art: 'door', t: 'door 3' }, { art: 'book', t: 'directory' }, { art: 'house', t: 'Mill Lane 12' }], max: 96 }, path: [1, 2, 0], whys: ['You only have a name. Who turns it into a street?', 'Door 3 of which house?', 'You are at the house. Where do you knock?'],
          nudge: 'What can you do with nothing but a name?', aha: 'Name, directory, street, door. A browser takes the same walk to a new site.' },
        { kind: 'fill', goal: 'The same walk on the web. Name each stop.', pic: { type: 'table', cols: ['You see', 'It is'], rows: [['luna.clinic', ''], ['203.0.113.7', ''], [':443', ''], ['name in, number out', '']], wide: [0.58, 0.42] }, slots: [1, 3, 5, 7], want: { 1: 'domain', 3: 'IP address', 5: 'port', 7: 'DNS' }, tray: ['port', 'DNS', 'IP address', 'domain', 'cluster'], no: 'A name, a house, a door, or the directory?', miss: { 1: 'That is the name on the sign, made for people.', 3: 'That is the street and house, as a number.', 5: 'A short number after a colon: which door?', 7: 'That is what the directory does.' },
          nudge: 'The name, the house, the door, the directory.', aha: 'Domain and DNS share the D: the name and its directory. IP is the house, port the door.' },
        { kind: 'trace', from: 'Farah', goal: 'The clinic does not answer. Tap what Farah reads out.', cmd: 'The name was [resolved] and the [IP address] is right. But nobody is listening on that [port].',
          pic: { type: 'tokens', lines: ['$ curl -v ⟦dom:luna.clinic⟧:⟦port:8443⟧', '* ⟦res:Host luna.clinic was resolved.⟧', '*   IPv4: ⟦ip:203.0.113.7⟧', '* ⟦err:Connection refused⟧'] }, path: ['res', 'ip', 'port'],
          miss: { dom: 'That is the name. Which line says it was looked up?', res: 'That line is only about looking up the name.', ip: 'That is the house number that came back.', port: 'That is the door. It comes last.', err: 'That is what the door said. Which door was it?' },
          nudge: 'Directory, house, door. Which of them said no?', aha: 'House found, nobody behind that door. Look at the port, and leave DNS in peace.' },
        { kind: 'order', from: 'Yusuf', goal: 'Move the shop to a new machine without losing a visitor.', say: '"Lower the TTL first, then move the domain. And let nobody knock at an empty house."', steps: [{ t: 'Start the shop on the new machine', after: [], why: '' }, { t: 'Lower the TTL of the DNS entry', after: [], why: '' }, { t: 'Wait until the old, long TTL is over', after: [1], why: 'Nothing has been lowered yet. You would wait for nothing.' }, { t: 'Point the DNS entry at the new IP address', after: [0, 2], why: 'The shop must run there first, and the old long TTL must be over.' }, { t: 'Switch off the old machine once it is quiet', after: [3], why: 'Everybody is still being sent there.' }, { t: 'Let the domain run out and buy it again', never: true, why: 'In between, somebody else can buy your name.' }], obvious: [0, 3, 1, 2, 4],
          nudge: 'TTL is how long others may keep the address they looked up.', aha: 'Others keep a DNS answer for as long as the TTL says. Make it short, then move.' },
      ],
    },
    {
      term: 'Scale up, scale out, elastic, stateless', idea: 'Scaling up means one stronger machine. Scaling out means more machines side by side. Elastic means that their number follows the demand, up and down. Stateless means that no machine remembers a visitor, so any of them will do.',
      formula: 'up = bigger, out = more', use: 'Databases are often scaled up first, because their data sits in one place. Web servers are scaled out.',
      breaks: 'The bill stays high at night although nobody is there. It scales out and never back in. Look at the lower limit of the autoscaling.',
      steps: [
        (r) => {
          const ks = [1, r.int(3, 5), 2, 1], people = ks.map((k) => k * 50 - r.pick([5, 10, 15, 20])), times = ['8:00', '10:00', '14:00', '20:00'], words = { 3: 'Three', 4: 'Four', 5: 'Five' };
          return { kind: 'fill', goal: 'A boat takes 50 people. How many boats at each time?', pic: { type: 'table', cols: ['Time', 'People', 'Boats'], rows: ks.map((_, i) => [times[i], String(people[i]), '']) }, slots: [2, 5, 8, 11], want: { 2: String(ks[0]), 5: String(ks[1]), 8: String(ks[2]), 11: String(ks[3]) }, tray: ['1', '2', '3', '4', '5'], reuse: true, no: 'Count in fifties. Nobody swims, and no boat sails empty.',
            nudge: 'The last few people need a boat too.', aha: `${words[ks[1]]} boats at ten, one in the evening. The others go home, because waiting boats cost money.` };
        },
        { kind: 'pair', goal: 'Four words down at the harbour. Match them.', pairs: [['scale up', 'swap the boat for one twice as big', 'Still one boat, only bigger.'], ['scale out', 'add more boats of the same kind', 'The boats stay small, there are more of them.'], ['elastic', 'more boats at ten, fewer again at night', 'That one goes in both directions.'], ['stateless', 'any boat will do, your ticket says it all', 'No boat has to remember you.']],
          nudge: 'Up is one taller boat. Out is more of them on the water.', aha: 'Up: bigger. Out: more. Elastic: as many as needed now. Stateless: it does not matter which.' },
        { kind: 'trace', from: 'Bram, concerts', goal: 'Tickets go on sale at ten. Tap what Bram means.', cmd: 'We cannot [scale up] any more, so let it [scale out] to 40 for the sale. And it is [not stateless] yet.',
          pic: { type: 'tokens', lines: ['web:', '  size      ⟦size:64 GB, the largest⟧', '  at least  ⟦min:3 machines⟧', '  at most   ⟦max:10 machines⟧', '  logins    ⟦ses:in local memory⟧'] }, path: ['size', 'max', 'ses'],
          miss: { size: 'That is how big one machine is.', min: 'That is the floor, for quiet nights.', max: 'That is how many there may be at once.', ses: 'That is about what a machine remembers.' },
          nudge: 'Which line is about size, which about number, which about memory of people?', aha: 'Size is up, number is out. Logins kept inside one machine are what makes it not stateless.' },
        { kind: 'choose', from: 'Support desk', goal: 'What puts an end to it?', say: '"Since we scaled out from one machine to three, people are logged out at random."', right: 'Keep the logins in one shared store', wrong: [['Give each of the three more memory', 'Each remembers more, and still only the people who came to it.'], ['Add a fourth machine next to them', 'Now the chance of meeting the right one is smaller still.'], ['Ask people to log in once more, please', 'They did. The next tap lands on another machine.']],
          nudge: 'Which machine knows you, and which one do you meet next?', aha: 'Scaling out needs stateless machines. What all must remember lives in one place they share.' },
      ],
    },
  ],
});
})();
(() => {
// Night Shift: bringing new versions to people, watching them, and the words said at three in the morning.
ODD.set({
  id: 'nightshift',
  ideas: [
    {
      term: 'Deploy, release, roll out, roll back', idea: 'To deploy is to put a new version on the machines. To release is to let people use it. A rollout gives it to more and more of them, step by step. A rollback returns to the version before.',
      formula: 'deploy: on the machines, release: with the people', use: 'As a verb it is two words, as a noun one: you roll back, and that was a rollback. App stores offer a rollout from 1% upwards.',
      breaks: 'The old version is back, and it cannot read what the new one saved. Before a deploy, ask whether the database can go back as well.',
      steps: [
        { kind: 'trace', goal: 'Tap when it is in place, then when visitors first see it.', say: 'Night shift at the museum. One dinosaur, 212 bones, one curtain.', pic: { type: 'row', items: [{ art: 'crate', t: 'crates come' }, { art: 'curtain', t: 'built, hidden' }, { art: 'door', t: 'doors open' }, { art: 'spotlight', t: 'curtain up' }], under: ['22:00', '02:00', '09:00', '10:00'], max: 88 }, path: [1, 3], miss: { 0: 'Still 212 bones in boxes.', 1: 'It stands there, and only the night shift knows.', 2: 'The visitors are in, and they see a curtain.', 3: 'That is when they see it. When was it ready?' },
          nudge: 'Ready and visible are two different moments.', aha: 'In place at two, seen at ten. The hours in between belong to you.' },
        { kind: 'pair', goal: 'The dinosaur again. What would engineers call each step?', pairs: [['deploy', 'build it up at night, behind the curtain', 'It is there, and nobody sees it yet.'], ['release', 'open the curtain for the visitors', 'That is the moment people get it.'], ['roll out', 'first one school class, then ten, then all', 'That goes in steps, from few to many.'], ['roll back', 'put the old dinosaur back in its place', 'That undoes it.']],
          nudge: 'One is about the building, one about the visitors.', aha: 'Deploy is for the machines, release is for the people. Roll out: bit by bit. Roll back: undo.' },
        { kind: 'trace', from: 'Sunniva', goal: 'The morning after. Tap what Sunniva goes through.', cmd: 'The [deploy] was clean. The [two roll-out steps] came too close together. The [rollback] took three minutes.',
          pic: { type: 'tokens', lines: ['02:10 ⟦dep:3.2 on all 8 machines⟧', '09:00 ⟦r5:3.2 shown to 5% of users⟧', '09:05 ⟦r50:3.2 shown to 50%⟧', '09:20 ⟦err:checkout errors up⟧', '09:23 ⟦rb:3.1 back on all 8 machines⟧'] }, path: ['dep', ['r5', 'r50'], 'rb'],
          miss: { dep: 'That is when it reached the machines.', r5: 'That is a step towards the users.', r50: 'That is a step towards the users.', err: 'That is what went wrong, not something anybody did.', rb: 'That is the way back, at the end.' },
          nudge: 'Machines first, then users, then the way back.', aha: 'Five minutes between 5% and 50% is no rollout. Nobody had time to look.' },
        { kind: 'choose', from: 'Ottilie, legal', goal: 'How do you do what Ottilie asks?', say: '"Do deploy it today. But please do not release it before Monday, I still have to read it."', right: 'Ship it today with the feature switched off', wrong: [['Keep the code on your own machine until Monday', 'Then it is not deployed today, and Monday gets both risks at once.'], ['Show it to 5% of the users until Monday', 'A small release is a release. Those 5% can read it before Ottilie.'], ['Deploy it today and roll it back tonight', 'Until tonight everybody has it, and on Monday nobody does.']],
          nudge: 'It may be in the building. Who may see it?', aha: 'Deployed and not released: the code is there, and the curtain is closed.' },
      ],
    },
    {
      term: 'Log, metric, trace, alert', idea: 'A log is a line for each thing that happened. A metric is a number measured again and again. A trace follows one request through every service it touches. An alert is a rule on top of them that calls a person.',
      formula: 'diary, thermometer, footprints, bell', use: '"Add a metric" means count or time something. "Add a log" means write a line. Numbers are cheap to keep for years, lines are not.',
      breaks: 'The same alert is closed every night without a look. It has become noise. Raise its limit, or take it away.',
      steps: [
        { kind: 'dial', goal: 'The ice cream store. At how many degrees should the bell ring?', say: 'A normal night has 4 to 7. At 12 the ice cream is soup, and the guard needs a while to get there.', frames: Array.from({ length: 10 }, (_, i) => ({ type: 'bars', items: [5, 7, 4, 6, 7, { n: 12, t: 'soup', fill: 'rose' }], under: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'soup'], line: i + 3, lineText: `${i + 3}°` })), ticks: Array.from({ length: 10 }, (_, i) => `${i + 3} degrees`), want: [5, 7], start: 0, low: 'That rings on a normal night. By Friday nobody gets up for it.', high: 'Too close to 12. The guard arrives with a spoon.', ends: ['cold', 'warm'],
          nudge: 'Above every normal night, and well before the soup.', aha: 'A good bell is silent on normal nights, and early enough on the bad one.' },
        { kind: 'pair', goal: 'What does the night watch use? Match the words.', pairs: [['log', 'the notebook: 02:14, side door was open', 'One line for each thing that happened.'], ['metric', 'the temperature, noted every minute', 'One number, again and again.'], ['trace', 'the footprints of one visitor, room by room', 'That follows one visitor all the way.'], ['alert', 'the bell that gets somebody out of bed', 'That calls a person.']],
          nudge: 'One counts, one tells, one follows, one shouts.', aha: 'Log: the diary. Metric: the thermometer. Trace: footprints. Alert: the bell.' },
        { kind: 'trace', from: 'Sanna', goal: 'Quarter past two. Follow what Sanna reads out.', cmd: 'The [alert] says that, the [metric] says since when, the [trace] says where, and the [log] says why.',
          pic: { type: 'tokens', lines: ['⟦me:seconds 0.4 0.4 0.5 2.3 2.6⟧', '⟦lo:02:14 stock: no free connection⟧', '⟦al:PAGE checkout slower than 2 s⟧', '⟦tr:cart 0.1 > stock 2.4 > pay 0.1⟧'] }, path: ['al', 'me', 'tr', 'lo'],
          miss: { al: 'That one only shouts.', me: 'One number over time: that shows when it changed.', tr: 'One order on its way through three services.', lo: 'A line somebody wrote at 02:14. It tells the reason.' },
          nudge: 'Shout, number, footprints, diary.', aha: 'That, since when, where, why: alert, metric, trace, log. In this order you find it.' },
        { kind: 'mark', from: 'Karim', goal: 'It is 3 am. Which of these may wake a person?', say: '"Page somebody only if it hurts and cannot wait for breakfast."', pic: { type: 'grid', cells: [[{ art: 'coin', t: 'Payments failing' }, { art: 'database', t: 'Disk 70% full' }], [{ art: 'key', t: 'One login failed' }, { art: 'database', t: 'Disk full by 4 am' }], [{ art: 'page', t: 'Report 5 min late' }, { art: 'door', t: 'Nobody can log in' }]], wide: 160, max: 88 }, want: [0, 3, 5], fills: ['rose'], miss: { 0: 'Money is being lost right now. Wake somebody.', 1: 'There is room for days. A ticket will do.', 2: 'Somebody mistyped a password. That happens all night.', 3: 'At breakfast it is too late: the disk is full in an hour.', 4: 'Nobody reads it before nine anyway.', 5: 'All users are locked out. That hurts now.' },
          nudge: 'What is worse at breakfast than it is now?', aha: 'Wake people for what hurts now, or will before breakfast. The rest is a ticket.' },
      ],
    },
    {
      term: 'SLI, SLO, SLA, error budget', idea: 'An SLI is what you measure, such as the share of requests that work. An SLO is your own target for it. An SLA is the signed promise, with a price if it is broken. The error budget is what the SLO lets fail.',
      formula: 'error budget = 100% − SLO', use: 'An SLO of 99.9% leaves about 43 minutes a month that may fail. An SLO of 99.99% leaves about 4.',
      breaks: 'Your own target is as loose as the contract. Then you hear of trouble on the day you owe money. Keep the SLO stricter than the SLA.',
      steps: [
        (r) => {
          const all = r.int(5, 8), late = r.int(2, all - 2), left = all - late; if (left === late) return null;
          return { kind: 'pad', goal: 'How many more may be late before we miss our own aim?', say: `Night buses, 100 this month. We want at least ${100 - all} of them on time. So far ${late} were late.`, pic: { type: 'row', items: [{ art: 'bus', t: '100 buses' }, { art: 'flag', t: `aim: ${100 - all}` }, { art: 'clock', t: `${late} late` }], max: 92 }, answer: left, unit: 'buses',
            traps: [[all, `That was the whole allowance. ${late} of it are used up.`], [late, 'Those were late already.'], [100 - all, 'That many have to be on time.']],
            nudge: 'How many may be late in the whole month? Some already were.', aha: `${all} may be late, ${late} were. That leaves ${left} for snow, or for trying something new.` };
        },
        { kind: 'fill', goal: 'Four lines on the board of the night buses. Name them.', say: 'I is for indicator: we measure it. O is for objective: we aim at it. A is for agreement: we signed it.', pic: { type: 'table', cols: ['On the board', 'It is'], rows: [['We aim for 95 of 100', ''], ['Under 90, money back', ''], ['97 were on time', ''], ['2 more could be late', '']], wide: [0.62, 0.38] }, slots: [1, 3, 5, 7], want: { 1: 'SLO', 3: 'SLA', 5: 'SLI', 7: 'error budget' }, tray: ['SLI', 'error budget', 'SLA', 'SLO'], no: 'Measured, aimed at, signed, or left to spend?', miss: { 1: 'An aim, set by ourselves. Which letter is that?', 3: 'Money back: somebody has signed that.', 5: 'That was counted, not wished for.', 7: 'That is what may still go wrong.' },
          nudge: 'Which line would a lawyer read?', aha: 'SLI: we measured. SLO: our own goal. SLA: ask a lawyer. Budget: what may still fail.' },
        { kind: 'trace', from: 'Dilan', goal: 'Take Dilan\'s sentence apart, one tap at a time.', cmd: 'The [SLI] is above the [SLO], so there is [error budget] left, and nobody has to open the [SLA].',
          pic: { type: 'tokens', lines: ['last 30 days', '  signed    ⟦sla:99.5% or a refund⟧', '  our aim   ⟦slo:99.9%⟧', '  measured  ⟦sli:99.95%⟧', '  may fail  ⟦bud:21 more minutes⟧'] }, path: ['sli', 'slo', 'bud', 'sla'],
          miss: { sla: 'There is a refund in it. That is the signed one.', slo: 'That is what we aim at, not what we got.', sli: 'That is what was measured.', bud: 'That is what may still go wrong this month.' },
          nudge: 'I measured, O aimed, A signed.', aha: 'Measured 99.95, aimed 99.9, signed 99.5. The aim is stricter than the promise, on purpose.' },
        { kind: 'choose', from: 'Abena', goal: 'What does Abena mean?', say: '"The error budget is burnt until the end of the quarter. No risky releases, please."', right: 'Too much has failed, so only safe changes now', wrong: [['We have no money left for new servers', 'Not that kind of budget. This one is counted in failures.'], ['The contract is broken, and customers get a refund', 'That is the SLA, further down. Our own aim is missed first.'], ['From now on not one request may fail', 'Some always will. The budget exists because of that.']],
          nudge: 'What is this budget counted in?', aha: 'An error budget is spent by failing. When it is gone, calm changes come before new ones.' },
      ],
    },
    {
      term: 'Staging, production, canary, feature flag', idea: 'Production is the real thing, with real users. Staging is a copy to rehearse on. A canary is a small part of production that gets the new version first. A feature flag switches a feature on or off without a deploy.',
      formula: 'staging → canary → everybody', use: 'A canary decides which machines or users get the new version first. A flag decides what the version shows. Many teams use both.',
      breaks: 'Old flags stay in the code for years, and nobody dares to touch them. Give each flag an owner and a day on which it goes.',
      steps: [
        { kind: 'order', from: 'Ride inspector', goal: 'A new roller coaster opens this week. In what order?', say: '"Nobody with a heartbeat goes first."', steps: [{ t: 'Send the train round with sandbags', after: [], why: '' }, { t: 'Let one train of guests ride', after: [0], why: 'The sandbags go first. They never complain.' }, { t: 'Look at how those guests come back', after: [1], why: 'Nobody has ridden yet, so there is nobody to look at.' }, { t: 'Open the ride for everybody', after: [2], why: 'Two thousand people would find out what one train can tell you.' }, { t: 'Open on the busiest day and see what breaks', never: true, why: 'It would break in front of everybody, and with them on it.' }], obvious: [0, 3, 1, 2],
          nudge: 'Whom would you rather surprise: sandbags, twenty guests or two thousand?', aha: 'Sandbags, then a few, then all. Each step risks more people and has fewer surprises left.' },
        { kind: 'pair', goal: 'Find the four words in the fun fair.', pairs: [['staging', 'the copy in the yard, for sandbags only', 'That is a rehearsal. No guest ever sees it.'], ['production', 'the real ride, with real guests', 'That is where it counts.'], ['canary', 'one train of guests, before all the others', 'A few go first, on the real ride.'], ['feature flag', 'the switch in the cabin that shuts the loop', 'On or off, without rebuilding anything.']],
          nudge: 'Miners once took a canary along. It noticed bad air first.', aha: 'Staging: rehearsal. Production: for real. Canary: a few go first. Flag: a switch.' },
        { kind: 'trace', from: 'Mateus', goal: 'Version 5.1 is ready. Follow the plan with your finger.', cmd: 'It passed in [staging]. In [production], give 5.1 to the [canary] only, and keep the [flag] off.',
          pic: { type: 'tokens', lines: ['⟦st:shop-test⟧  3 testers, fake cards', '⟦pr:shop-live⟧  real customers', '  ⟦ca:1 machine⟧    version 5.1', '  ⟦old:7 machines⟧  version 5.0', '  new checkout is ⟦fl:off⟧'] }, path: ['st', 'pr', 'ca', 'fl'],
          miss: { st: 'Fake cards: that is the rehearsal.', pr: 'Real customers: that is the real thing.', ca: 'That is the small part that goes first.', old: 'Those seven stay on the old version for now.', fl: 'That is the switch. It comes last.' },
          nudge: 'Where are the fake cards, and where is the small group?', aha: 'The canary limits who gets the version. The flag limits what the version shows.' },
        { kind: 'choose', from: 'Pager', goal: 'What do you do first?', say: '"Canary: 6% errors. The other seven machines: 0.1%. Staging was green all week."', right: 'Take the canary back, then look', wrong: [['Go on, because staging was green', 'Staging has three testers and fake cards. The canary has met real life.'], ['Send it to more machines for more numbers', 'The number you have is sixty times too high. What are you waiting for?'], ['Leave it running while you repair staging', 'Worth doing, once the guests are off the train.']],
          nudge: 'Who is hurt while you think?', aha: 'A canary that falls ill has done its job. Take it back, and most people never noticed.' },
      ],
    },
    {
      term: 'Latency, bandwidth, throughput, jitter', idea: 'Latency is how long one thing takes to arrive. Bandwidth is the most that could pass per second. Throughput is what really passes. Jitter is how much the latency changes from one time to the next.',
      formula: 'bandwidth: could pass, throughput: did pass', use: 'Games and calls suffer from latency and jitter. Large downloads and backups ask for bandwidth.',
      breaks: 'The line is rated high, and much less comes through. Look for the narrowest piece on the way: often it is the wifi or the disk.',
      steps: [
        (r) => {
          const m = r.pick([6, 8, 10, 12]);
          return { kind: 'pad', goal: 'How many minutes does your ride take next winter?', say: `The ski lift takes ${m} minutes to the top. Next winter its chairs seat 4 instead of 2. Motor and rope stay.`, pic: { type: 'row', items: [{ art: 'chair', t: '2 seats' }, { art: 'mountain', t: `${m} min` }, { art: 'chair', t: '4 seats' }], under: ['NOW', 'TO THE TOP', 'NEXT WINTER'], max: 92 }, answer: m, unit: 'min',
            traps: [[m / 2, 'Twice as many people go up. Not one of them goes faster.'], [m * 2, 'Same motor, same rope. Why would it be slower?']],
            nudge: 'What do wider chairs change, and for whom?', aha: `Still ${m} minutes. Wider chairs bring more people up, and you not a second sooner.` };
        },
        { kind: 'pair', goal: 'Four numbers from the ski lift. Name them.', pairs: [['latency', 'eight minutes from the bottom to the top', 'That is how long one ride takes.'], ['bandwidth', 'seats for 1,200 people an hour', 'That is what it could carry, if all were full.'], ['throughput', '700 people an hour really came up', 'That was counted at the top.'], ['jitter', 'eight minutes today, fourteen in the wind', 'That is about how much the ride time varies.']],
          nudge: 'One is what could come up. One is what did.', aha: 'Latency: how long. Bandwidth: how wide. Throughput: how much came. Jitter: how much it wobbles.' },
        { kind: 'trace', from: 'Oksana', goal: 'Will the video call hold? Tap what Oksana sees.', cmd: 'The [bandwidth] is huge and the [latency] is low, but with that much [jitter] the call will stutter.',
          pic: { type: 'tokens', lines: ['line rated at  ⟦bw:500 Mbit/s⟧', 'really moved   ⟦tp:6 Mbit/s⟧', 'usual trip     ⟦lat:24 ms⟧', 'trips vary     ⟦jit:20 to 180 ms⟧'] }, path: ['bw', 'lat', 'jit'],
          miss: { bw: 'That is how much the line could carry.', tp: 'That is what really went through. Nobody complains about it.', lat: 'That is how long a usual trip takes.', jit: 'That is how far the trips differ. It comes last.' },
          nudge: 'How wide, how long, how uneven?', aha: 'A call needs its sound at an even beat. Jitter spoils that, however wide the line.' },
        { kind: 'choose', from: 'Wei, home screen', goal: 'What helps most?', say: '"The screen takes four seconds. It makes 40 tiny calls, one after the other, 100 ms each."', right: 'Fetch it all with one call', wrong: [['Buy a line with ten times the bandwidth', 'A wider road, and still forty trips.'], ['Make each answer half as large', 'They are tiny already. The time goes into the trip.'], ['Measure the jitter first', 'The trips are even. There are too many of them.']],
          nudge: 'Is the time spent carrying, or travelling?', aha: 'Forty trips of 100 ms make four seconds. Bandwidth does not shorten a trip, so make fewer.' },
      ],
    },
  ],
});
})();
