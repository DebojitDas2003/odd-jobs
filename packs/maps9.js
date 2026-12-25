// Workshop Yard
(() => {
// Crawler: a robot that reads the web by following links, politely and without getting lost.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()], num = (n) => n.toLocaleString('en-GB');
  const draw = (net, more = {}) => ({ type: 'net', directed: true, spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links.map((e) => ({ a: e.a, b: e.b })) });
  const flip = (e) => ({ a: e.b, b: e.a });
  // Links that point either way, by chance.
  const loose = (r, opt) => { const net = G.make(r, opt); return { ...net, directed: true, links: net.links.map((e) => (r.chance(0.5) ? flip(e) : { a: e.a, b: e.b })) }; };
  // A site where every page can be reached from A.
  const site = (r, opt) => { const net = G.make(r, opt), { prev } = G.bfs(net, 0); return { ...net, directed: true, links: net.links.map((e) => (prev[e.b] === e.a ? { a: e.a, b: e.b } : prev[e.a] === e.b || r.chance(0.5) ? flip(e) : { a: e.a, b: e.b })) }; };
  ODD.set({
    id: 'crawler',
    ideas: [
      {
        term: 'Crawling as breadth-first search', idea: 'Pages are nodes and links are arrows. Start with a few known pages. Fetch one, write its new links at the end of a list, and go on with the list. So pages close to the start come first, and far ones later.',
        formula: 'a list of open addresses + a set of seen ones', use: 'Search engines, link checkers, site maps, price watchers. The same loop walks through folders, friends or the pages of an API.',
        breaks: 'It fetches the same page again and again. Check that an address counts as seen from the moment it goes on the list.',
        steps: [
          (r) => {
            const net = G.until(r, () => loose(r, { n: 8, links: 11 }), (x) => { const d = G.bfs(x, 0).dist, k = d.filter((v) => v === 1 || v === 2).length; return k >= 3 && k <= 5 && d.includes(2) && d.some((v) => v > 2); }), { dist } = G.bfs(net, 0), want = seq(8).filter((i) => dist[i] === 1 || dist[i] === 2);
            return { kind: 'mark', goal: 'You are on page A. Tap every page you can see within two clicks.', say: 'Each arrow is a link from one page to another.', pic: draw(net, { 0: { fill: 'butter' } }), touch: seq(8).slice(1), want, miss: Object.fromEntries(seq(8).filter((i) => dist[i] > 2).map((i) => [i, dist[i] === Infinity ? 'No chain of arrows leads there from A.' : `That takes ${dist[i]} clicks.`])), nudge: 'An arrow is a one-way street.', aha: `${want.length} pages within two clicks. A page that nobody links to is never found this way.` };
          },
          (r) => {
            const net = G.until(r, () => site(r, { n: 7, links: 9 }), (x) => { const b = G.bfs(x, 0), o = b.order.join(); return Math.max(...b.dist) >= 2 && o !== seq(7).join() && o !== G.dfs(x, 0).order.join(); }), { order } = G.bfs(net, 0);
            return { kind: 'trace', goal: 'The robot has opened A. Tap the pages in the order it opens them.', say: 'It writes the new links of a page at the end of its list, from A to Z. It always takes the first one.', pic: draw(net, { 0: { fill: 'sage' } }), touch: seq(7).slice(1), path: order.slice(1), count: true, trail: 'sage', no: 'Another page was written on the list before that one.', nudge: 'Keep the list in your head: who was written down first?', aha: 'Old finds first. So it reads all pages one click away, then two clicks, and so on.' };
          },
          (r) => {
            const net = G.until(r, () => site(r, { n: 8, links: 10 }), (x) => { const m = Math.max(...G.bfs(x, 0).dist); return m >= 3 && m <= 4; }), { dist } = G.bfs(net, 0), top = Math.max(...dist), slots = seq(8).slice(1).sort((a, b) => dist[a] - dist[b]);
            return { kind: 'fill', from: 'Ines, shop site', goal: 'Write on each page how many clicks it is from the front page A.', say: 'Pages far from the front page are hardly ever visited. I need the numbers.', pic: draw(net, Object.fromEntries(slots.map((i) => [i, { t: '' }]))), slots, want: Object.fromEntries(slots.map((i) => [i, dist[i]])), tray: seq(top + 1).map((i) => i + 1), reuse: true, no: 'Follow the arrows from A again: the shortest way there has another length.', nudge: 'All the ones first, then the twos.', aha: `The deepest page is ${top} clicks away. One link on the front page would make that 1.` };
          },
          { kind: 'trace', from: 'Goran, review', goal: 'Tap the slip.', say: 'The robot vanished into one shop, 4,000 pages deep. It should look around near the start first.', pic: { type: 'tokens', lines: ['const list = [⟦start:home⟧]', 'while (⟦more:list.length⟧) {', '  const url = ⟦take:list.pop()⟧', '  const page = await ⟦get:fetch(url)⟧', '  for (const u of ⟦links:links(page)⟧)', '    if (⟦seen:isNew(u)⟧) ⟦put:list.push(u)⟧', '}'] }, path: ['take'], tempting: 'put', miss: { start: 'One known page is enough to begin.', more: 'As long as something is open. Right.', get: 'Gets the page. Right.', links: 'All links on it. Right.', seen: 'Each page once. Right.', put: 'New links go to the end. That is where they belong.' }, nudge: 'From which end of the list does it take the next one?', aha: 'pop takes the newest find, so it runs deep. shift takes the oldest, and it goes wide.' },
        ],
      },
      {
        term: 'Politeness and the frontier', idea: 'The list of addresses still to fetch is called the frontier. A good one keeps a queue for each site, and a clock that says when the site may be asked again. So many sites are read at once, each of them slowly.',
        formula: 'for each host: one queue, one next allowed time', use: 'Crawlers, senders of webhooks, mail servers, and every client of an API with a rate limit.',
        breaks: 'Sites block you or answer more and more slowly. Look at requests per host, not at the total, and check that robots.txt is read.',
        steps: [
          (r) => {
            const p = r.int(3, 6), C = 60 / p;
            return { kind: 'dial', goal: 'Turn to the shortest pause that the shop can stand.', say: `You read a price list by phone, one page for each call. The shop can answer ${C} calls a minute.`, frames: seq(10).map((i) => ({ type: 'bars', items: [Math.round(600 / (i + 1)) / 10, { n: C, fill: 'sage' }], under: [`every ${i + 1} s`, 'shop can'], line: C, lineText: '' })), want: p - 1, start: 0, low: 'More calls than the shop can answer. Its customers hear a busy tone.', high: 'The shop is fine, but you wait longer than you need to.', ends: ['1 second', '10 seconds'], nudge: 'Sixty seconds. How many calls fit in?', aha: `One call every ${p} seconds makes ${C} a minute. The shop sets the pace, not the caller.` };
          },
          (r) => {
            const letters = r.shuffle(['A', 'A', 'A', 'B', 'B', 'C', 'C']), seen = {}, items = letters.map((c) => `${c}${(seen[c] = (seen[c] || 0) + 1)}`), path = [], left = seq(7); let last = '';
            while (left.length) { const at = left.find((i) => letters[i] !== last); if (at === undefined) return null; path.push(at); last = letters[at]; left.splice(left.indexOf(at), 1); }
            if (path.filter((x, i) => x !== i).length < 3) return null;
            const fill = { A: 'sky', B: 'peach', C: 'lilac' };
            return { kind: 'trace', goal: 'Always take the first address whose site is not resting.', say: 'Letters are sites, numbers are pages. After each visit a site rests for one turn.', pic: { type: 'row', items: items.map((t, i) => ({ t, fill: fill[letters[i]] })) }, path, count: true, trail: 'sage', no: 'Its site is resting, or an earlier address is ready.', nudge: 'Which letter did you visit a moment ago? Skip it once.', aha: 'No site gets two visits in a row, and the robot is never idle.' };
          },
          (r) => {
            const k = r.int(5, 20), s = r.pick([2, 3, 4]), m = r.pick([5, 6, 8, 10]), ans = k * s; if (ans % m || ans / m === k) return null;
            return { kind: 'pad', from: 'Farid, crawler team', goal: 'How many minutes does it take at best?', say: `One site has ${num(k * 60)} pages. It allows one page every ${s} seconds, whoever asks. We put ${m} machines on it.`, unit: 'min', answer: ans, traps: [[ans / m, `Divided by ${m}. But the site gives out one page at a time, whoever asks.`], [k, `That would be one page a second. It allows one every ${s}.`], [ans * 60, 'Those are seconds.']], nudge: 'What does a second machine do while the first one waits?', aha: `${ans} minutes, with one machine or with ${m}. The site sets the speed.` };
          },
          { kind: 'choose', from: 'Nadia, crawler team', goal: 'What does the robot do?', say: 'A site answers "429, too many requests". There are 300 more addresses of that site on the list.', right: 'Leave the whole site alone for a while, then go slower', wrong: [['Skip this address and take the next one from the site', 'Same door, same answer. It was not about that address.'], ['Ask again at once, from another machine', 'Now two machines are too fast. That looks like an attack.'], ['Strike the site off the list for good', 'It said "too fast", it did not say "go away".']], nudge: 'Who is complaining: one page, or the site?', aha: 'The limit belongs to the site, so the pause does too. Other sites carry on.' },
        ],
      },
      {
        term: 'Canonical addresses', idea: 'One page often has many addresses: capital letters, tracking codes, parts in another order. Write each address in one fixed form before you compare it with the ones you have seen. A page can also name its own preferred address in a canonical link.',
        formula: 'the key is clean(address), not the address', use: 'Crawlers, caches, visitor counts, search ranking. The same trick works for phone numbers, mail addresses and file paths.',
        breaks: 'The cache rarely hits, or pages turn up twice. Print ten keys that should be the same and compare them letter by letter.',
        steps: [
          (r) => {
            const a = r.int(1, 9), b = r.int(1, 9); if (a === b) return null; const n = `${a}${b}`, m = `${b}${a}`, [w, long, short, odd, other] = r.pick([['Hill', 'Road', 'Rd', 'Row', 'Mill'], ['Lake', 'Street', 'St', 'Steps', 'Lane'], ['Park', 'Avenue', 'Ave', 'Alley', 'Bark']]);
            const same = r.sample([`${n} ${w} ${short}`, `${w} ${long} ${n}`, `${n} ${w.toUpperCase()} ${long.toUpperCase()}`, `No. ${n}, ${w} ${short}.`], 3), diff = r.sample([`${m} ${w} ${long}`, `${n} ${w} ${odd}`, `${n}a ${w} ${long}`, `${n} ${other} ${long}`], 3), all = r.shuffle([...same, ...diff]), want = seq(6).filter((i) => same.includes(all[i]));
            return { kind: 'mark', goal: `Tap every envelope that goes to ${n} ${w} ${long}.`, say: 'Six envelopes, written by six different people.', pic: { type: 'grid', wide: 150, cells: [0, 2, 4].map((i) => [all[i], all[i + 1]]) }, want, miss: Object.fromEntries(seq(6).filter((i) => !want.includes(i)).map((i) => [i, 'That is another door. One letter or digit is enough.'])), nudge: 'Read it like the postman: which door is it?', aha: 'Three spellings, one door. Write them all the same way before you compare.' };
          },
          (r) => {
            const keep = r.sample(['colour=red', 'size=42', 'page=3', 'item=881'], 2), junk = r.sample(['utm_source=mail', 'session=8f3a', 'ref=newsletter', 'click_id=77c1'], 2), all = r.shuffle([...keep, ...junk]), want = [...seq(4).filter((i) => junk.includes(all[i])).map((i) => `p${i}`), 'frag'];
            return { kind: 'mark', goal: 'Tap every part that can go, and you still get the same page.', say: 'The same list of shoes is in our store forty times, each time with another tail.', pic: { type: 'tokens', lines: ['shop.example', '  /⟦path:shoes⟧', ...all.map((t, i) => `  ${i ? '&' : '?'}⟦p${i}:${t}⟧`), '  #⟦frag:reviews⟧'] }, want, miss: { path: 'Without it you are on the front page.', ...Object.fromEntries(seq(4).filter((i) => keep.includes(all[i])).map((i) => [`p${i}`, 'It says what to show. Without it you see something else.'])) }, nudge: 'What says which shoes to show, and what is only about your visit?', aha: 'Tracking, session and the part after # can go. Sort the rest, and forty become one.' };
          },
          (r) => {
            const N = r.int(3, 9) * 10, a = r.int(3, 6), b = r.int(2, 4), x = N * a * b;
            return { kind: 'pad', from: 'Zeynep, search team', goal: 'How many addresses does the robot find in this shop?', say: `The shop has ${N} lists. Each can be sorted in ${a} ways and shown in ${b} sizes, and the address says which.`, unit: 'addresses', answer: x, traps: [[N * (a + b), `Each way of sorting comes in all ${b} sizes. So multiply those two as well.`], [N + a + b, 'Every list has all of these, not the shop as a whole.'], [N, 'That is how many are worth reading.']], nudge: 'How many addresses does a single list have?', aha: `${N} × ${a} × ${b} = ${num(x)} addresses for ${N} lists. Clean up first, then fetch.` };
          },
          { kind: 'choose', from: 'Oksana, news search', goal: 'How does the robot notice?', say: 'Two newspapers print the same report. Only the date at the top and the adverts differ.', right: 'Cut both into short pieces and count the shared ones', wrong: [['Compare one checksum for each page', 'One other digit in the date, and the whole checksum is different.'], ['Compare the length of the two pages', 'Many pages are equally long and have nothing else in common.'], ['Compare the addresses after cleaning them up', 'Two newspapers, two addresses, however clean they are.']], nudge: 'Nearly the same is not the same. What can measure "nearly"?', aha: 'For "equal" one checksum will do. For "nearly equal" take many small pieces and count.' },
        ],
      },
      {
        term: 'Link rot and redirects', idea: 'When a page moves or dies, nobody tells the pages that link to it. So a crawler comes back from time to time, notes what each address answers now, and follows a redirect for a few steps at most.',
        use: 'Link checkers, shops that change their system, manuals, QR codes on printed things, links that open an app.',
        breaks: 'Visitors land on error pages after a site has been rebuilt. List the old addresses with the most links to them and test those first.',
        steps: [
          (r) => {
            const things = r.sample(['clock', 'vase', 'bag', 'book', 'shoe', 'box', 'bell', 'cup', 'hat', 'candle'], 6), gone = r.pick(['piano', 'globe', 'sofa']), chain = things.slice(0, r.int(4, 5)), next = Object.fromEntries(chain.map((t, i) => [t, chain[i + 1] || gone]));
            things.slice(chain.length).forEach((t) => { next[t] = r.pick(chain); }); const all = r.shuffle(things);
            return { kind: 'trace', goal: `Start at the ${chain[0]}. Follow the notes until one leads nowhere.`, say: 'The treasure hunt from last summer. A note on each thing names the next one.', pic: { type: 'grid', wide: 100, cells: [0, 3].map((i) => [0, 1, 2].map((j) => ({ art: all[i + j], t: `see ${next[all[i + j]]}` }))) }, path: chain.map((t) => all.indexOf(t)), count: true, trail: 'butter', whys: [`The ${chain[0]} comes first.`], no: 'Read the note on the last thing you tapped.', nudge: 'Read the note, then look for that thing.', aha: `The note still says "${gone}". Somebody took it away and never told the note.` };
          },
          (r) => {
            const net = G.until(r, () => loose(r, { n: 7, links: 10 }), (x) => G.indegree(x).some((k, i) => k >= 2 && x.links.some((e) => e.a === i))), v = r.pick(seq(7).filter((i) => G.indegree(net)[i] >= 2 && net.links.some((e) => e.a === i))), want = seq(net.links.length).filter((i) => net.links[i].b === v).map((i) => `l${i}`);
            return { kind: 'mark', goal: `Page ${L[v]} has been deleted. Tap every link that now leads nowhere.`, say: 'An arrow starts on the page that holds the link.', pic: draw(net, { [v]: { fill: 'rose' } }), touch: 'links', want, miss: Object.fromEntries(seq(net.links.length).filter((i) => net.links[i].b !== v).map((i) => [`l${i}`, net.links[i].a === v ? 'That link was on the deleted page. It is gone as well.' : 'That one still arrives somewhere.'])), nudge: 'Look at the tips of the arrows, not at their tails.', aha: `${want.length} broken links on ${want.length} pages, and nobody there has been told.` };
          },
          { kind: 'pair', from: 'Samir, link checker', goal: 'What does the robot do after each answer?', pairs: [['404, for the third time', 'strike it off the list', 'Only when it has been gone for a while.'], ['301, moved for good', 'write down the new address', 'For that the answer has to name a new address.'], ['503, too busy', 'come back later', 'That is for bad timing. Nothing is lost yet.'], ['200, "page not found"', 'read the text and count it as gone', 'That is for a page that says "fine" and shows an apology.']], extra: [['ask ten more times at once', 'Nothing gets better by asking ten times in a second.']], nudge: 'Which answers are final, and which are only bad timing?', aha: 'Gone, moved, busy, or lying with a smile: four answers, four things to do.' },
          (r) => {
            // Chain p > q > live, r > q, ring s > t > u > s, v > s, w > second live page.
            const names = r.shuffle(L.slice(0, 9).split('')), flat = r.chance(0.5), at = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 2], [2, 2], [1.5, 1], [0, 2], [3, 1], [3, 2]], who = seq(10).map((i) => (i < 9 ? names[i] : 'J')), links = [[0, 1], [1, 2], [3, 1], [4, 5], [5, 6], [6, 4], [7, 4], [8, 9]].map(([a, b]) => ({ a, b })), end = { 0: who[2], 1: who[2], 3: who[2], 4: 'ring', 5: 'ring', 6: 'ring', 7: 'ring', 8: who[9] };
            const ask = r.shuffle([r.pick([0, 3]), 7, 8, r.pick([4, 5, 6])]);
            return { kind: 'fill', from: 'Agnes, old shop site', goal: 'Where does a visitor to each old address end up?', say: 'Each arrow passes visitors on. The green pages, with no arrow out, are alive. Write "ring" if they go round for ever.', pic: { type: 'group', way: 'down', share: [4, 2], pics: [{ type: 'net', directed: true, spots: at.map(([x, y], i) => ({ x, y: flat ? 2 - y : y, t: who[i], ...(i === 2 || i === 9 ? { fill: 'sage' } : {}) })), links }, { type: 'grid', touch: true, head: ask.map((i) => who[i]), side: ['ends at'], cells: [ask.map(() => '')], max: 46 }] }, slots: seq(4), want: Object.fromEntries(ask.map((i, k) => [k, end[i]])), tray: [who[2], who[9], who[1], who[4], 'ring'], reuse: true, no: 'Keep following the arrows until you are on a green page, or back where you were.', nudge: 'Put a finger on it and follow, step by step.', aha: 'Point every old address straight at its living page. A ring never gets there.' };
          },
        ],
      },
      {
        term: 'Crawler traps', idea: 'Some sites make pages without end: calendars, filters that combine, links that add a piece to their own address. Every address is new and every page loads fine, so nothing looks broken. Only the numbers for that site give it away.',
        use: 'Crawlers, link checkers, import jobs, and every client that follows "next" until there is no next.',
        breaks: 'One host fills the list. Group the open addresses by host once an hour, and look at the largest group.',
        steps: [
          (r) => {
            const w = r.int(4, 8), counts = seq(12).map((i) => (i > w ? 0 : i === w ? r.int(1, 3) : r.int(0, 4))); if (!counts.slice(1, w).includes(0)) return null;
            const days = counts.map((k) => r.sample(seq(28), k));
            return { kind: 'dial', goal: 'Turn to the last month that has anything in it.', say: 'The calendar of a chess club. Every page has a button "next month".', frames: seq(12).map((i) => ({ type: 'group', way: 'down', share: [1, 5], pics: [{ type: 'text', t: `Month ${i + 1}`, size: 20 }, { type: 'grid', cells: seq(4).map((row) => seq(7).map((d) => (days[i].includes(row * 7 + d) ? { t: '•', fill: 'butter' } : ' '))), max: 34 }] })), want: w, start: 0, low: 'Something still comes after this month.', high: 'Empty, and so is every month from here to the year 9999.', ends: ['month 1', 'month 12'], nudge: 'One empty month does not mean the end.', aha: `Nothing comes after month ${w + 1}, but the button is always there. A robot would press it for ever.` };
          },
          (r) => {
            const bad = [`cal/${r.int(2090, 2900)}-0${r.int(1, 9)}`, r.pick(['a/b/a/b/a/b', 'up/up/up/up', 'red/new/red/new']), `page=${r.int(41, 98)}${r.int(100, 999)}`], fine = r.sample(['about', 'news/today', 'page=2', 'rules', 'photos/may', 'members'], 3), all = r.shuffle([...bad, ...fine]), want = seq(6).filter((i) => bad.includes(all[i]));
            return { kind: 'mark', goal: 'Tap the addresses that smell of a machine without an end.', say: 'Next on the list, all from one small chess club.', pic: { type: 'grid', wide: 150, cells: [0, 2, 4].map((i) => [all[i], all[i + 1]]) }, want, miss: Object.fromEntries(seq(6).filter((i) => !want.includes(i)).map((i) => [i, 'Looks like a page that somebody made on purpose.'])), nudge: 'Which ones could go on like that for ever?', aha: 'Far-off years, repeated parts, huge page numbers: the marks of a page factory.' };
          },
          { kind: 'choose', from: 'Wren, crawler team', goal: 'What stops this, on any site?', say: 'Last night 9 of 10 pages came from one small club. Its calendar has a page for every month there will ever be.', right: 'A limit on pages and depth for each site', wrong: [['Skipping pages that were seen before', 'Every month has a new address and a new date. None was seen before.'], ['Leaving out addresses with "calendar" in them', 'The next site calls it "agenda", or "page=9999".'], ['Waiting until the calendar ends', 'That calendar will outlive the robot.']], nudge: 'What do all endless sites have in common, whatever their pages are called?', aha: 'You cannot know every trap. You can decide how much one site may cost you.' },
          { kind: 'order', from: 'Dag, crawler team', goal: 'Put the work of the robot in order, for one page.', say: 'Every page brings new links. Not all of them belong on the list.', steps: [{ t: 'Fetch the page', after: [], why: '' }, { t: 'Pull the links out of the page', after: [0], why: 'There is no page yet to pull links out of.' }, { t: 'Write every link in its clean form', after: [1], why: 'The links are still inside the page.' }, { t: 'Drop links that were seen before', after: [2], why: 'Too early: the same page in another spelling would slip through.' }, { t: 'Drop links beyond the limit of the site', after: [3], why: 'Too early: links you already had would use up the limit.' }, { t: 'Put the remaining links on the list', after: [4], why: 'Whatever is on the list gets fetched, twins and traps included.' }], obvious: [0, 1, 3, 2, 4, 5], nudge: 'What has to be true before you can compare two links?', aha: 'Clean, compare, limit, then add. Swap two of them, and twins or traps get in.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Call Graph: who needs whom in a program, what can be thrown away, and what holds on for ever.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()], num = (n) => n.toLocaleString('en-GB');
  const draw = (net, more = {}) => ({ type: 'net', directed: !!net.directed, spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links.map((e) => ({ a: e.a, b: e.b })) });
  // Arrows that point either way, by chance.
  const loose = (r, opt) => { const net = G.make(r, opt); return { ...net, directed: true, links: net.links.map((e) => (r.chance(0.5) ? { a: e.b, b: e.a } : { a: e.a, b: e.b })) }; };
  const outs = (net, i) => net.links.filter((e) => e.a === i).map((e) => e.b);
  // Letters for a net whose starting place is called R.
  const named = (n, root) => { let k = 0; return seq(n).map((i) => (i === root ? 'R' : L[k++])); };
  ODD.set({
    id: 'callgraph',
    ideas: [
      {
        term: 'Call graph', idea: 'Functions are nodes, and an arrow leads from each function to the ones it calls. Against the arrows you find everybody who is touched by a change. Along the arrows you find everything that one call sets off.',
        formula: 'caller → called', use: 'What a change can break, dead code, profilers and flame graphs, stack traces, "find all references".',
        breaks: 'One harmless call takes a second, or a change breaks a screen far away. Print the chain of callers, not only the last one.',
        steps: [
          (r) => {
            const net = G.until(r, () => ({ ...G.makeDag(r, { n: 8, links: 10 }), directed: true }), (x) => seq(8).some((v) => { const k = seq(8).filter((i) => i !== v && G.reach(x, i).includes(v)).length; return k >= 3 && k <= 5 && k > G.indegree(x)[v]; }));
            const v = r.pick(seq(8).filter((c) => { const k = seq(8).filter((i) => i !== c && G.reach(net, i).includes(c)).length; return k >= 3 && k <= 5 && k > G.indegree(net)[c]; })), want = seq(8).filter((i) => i !== v && G.reach(net, i).includes(v)), d = G.indegree(net)[v];
            return { kind: 'mark', goal: `${L[v]} is ill today. Tap everybody whose work stands still.`, say: 'A workshop. An arrow means: cannot finish without the other one.', pic: draw(net, { [v]: { fill: 'rose' } }), touch: seq(8).filter((i) => i !== v), want, miss: Object.fromEntries(seq(8).filter((i) => i !== v && !want.includes(i)).map((i) => [i, `No arrow leads from there to ${L[v]}, not even by a detour.`])), nudge: 'Go against the arrows, and keep going.', aha: `${want.length} stand still. Arrows straight to ${L[v]}: ${d}. The rest waits through somebody else.` };
          },
          (r) => {
            const tree = G.until(r, () => G.makeTree(r, { n: 8, most: 3, deep: 4 }), (x) => G.levels(x.kids).length >= 3 && G.pre(x.kids).join() !== G.levels(x.kids).flat().join()), names = r.shuffle(L.slice(0, 8).split(''));
            return { kind: 'trace', goal: 'Start at the top. Tap the boxes in the order they begin.', say: 'Each box asks the ones below it, from left to right, and waits until each is done.', pic: { type: 'tree', nodes: names, kids: tree.kids }, touch: 'nodes', path: G.pre(tree.kids), count: true, trail: 'butter', no: 'Another one begins first. Down before right.', nudge: 'A box is done only when everything below it is done.', aha: 'Down first, then right. The boxes above you are still waiting: that is the call stack.' };
          },
          (r) => {
            const a = r.int(5, 20), b = r.int(2, 5), c = r.int(1, 6), x = a * b + c, traps = [[a * b, 'S also calls P directly. Those are missing.'], [a + b + c, `Every run of R brings its own ${b} calls. Multiply along a way.`], [b + c, 'R does not run only once.']]; if (new Set([x, ...traps.map((t) => t[0])]).size < 4) return null;
            return { kind: 'pad', from: 'Mei, profiler', goal: 'How often does P run when S runs once?', say: 'The number on an arrow says how often one run of the first calls the second.', pic: { type: 'net', directed: true, spots: [{ x: 0, y: 0, t: 'S', under: 'screen' }, { x: 2, y: 0, t: 'R', under: 'row' }, { x: 1, y: 1.6, t: 'P', under: 'price' }], links: [{ a: 0, b: 1, w: a }, { a: 1, b: 2, w: b }, { a: 0, b: 2, w: c }] }, unit: 'times', answer: x, traps, nudge: 'There are two ways from S to P. Count each of them.', aha: `${a} × ${b} + ${c} = ${x}. Multiply along a way, then add up the ways.` };
          },
          { kind: 'trace', from: 'Tariq, clean-up', goal: 'Tap the place where onPay was called after all.', say: 'The tool said that nobody calls onPay. I deleted it, and paying broke.', pic: { type: 'tokens', lines: ['const on = { ⟦reg:pay: onPay⟧ }', "⟦log:log⟧('ready')", 'socket.⟦sub:onmessage⟧ = (msg) => {', '  const kind = ⟦kind:msg.type⟧', '  ⟦call:on[kind]⟧(msg.data)', '}'] }, path: ['call'], tempting: 'reg', miss: { reg: 'Here it is only put into a box. Nobody runs it yet.', log: 'Writes one line. Innocent.', sub: 'It runs when a message comes, but it does not pick the function.', kind: 'That only reads a word, such as "pay".' }, nudge: 'Which line runs something whose name you cannot read there?', aha: 'Which function runs is decided while the program runs. A tool that only reads code misses it.' },
        ],
      },
      {
        term: 'Module graph and layers', idea: 'Files are nodes, imports are arrows. Put every file one level above the highest file it imports. If that works for all of them, there is no ring, and each layer can be tested and replaced without the ones above it.',
        formula: 'level = 1 + the highest level it imports', use: 'Build order, monorepos, lint rules for imports, cutting an app into packages.',
        breaks: 'An import is undefined at the start, or one small change rebuilds everything. Draw the imports of that file, two steps far.',
        steps: [
          (r) => {
            const lines = r.shuffle([[0, 3], [1, 3], [1, 4], [2, 4], [2, 5], [3, 6], [4, 6], [4, 7], [5, 7], [5, 8]]).slice(0, 9), up = r.sample(seq(9), r.int(2, 3)), links = lines.map(([a, b], i) => (up.includes(i) ? { a: b, b: a } : { a, b })), names = r.shuffle(L.slice(0, 9).split(''));
            return { kind: 'mark', goal: 'Tap every call that goes the wrong way.', say: 'A house with three floors. You may ring down for help, but never up.', pic: { type: 'net', directed: true, spots: seq(9).map((i) => ({ x: i % 3, y: Math.floor(i / 3), t: names[i] })), links }, touch: 'links', want: up.map((i) => `l${i}`), miss: Object.fromEntries(seq(9).filter((i) => !up.includes(i)).map((i) => [`l${i}`, 'That one rings down. Allowed.'])), nudge: 'Look at the tips. Which ones point up?', aha: 'With calls that only go down, you can rebuild the top floor and nobody below notices.' };
          },
          (r) => {
            const level = (x) => { const v = Array(x.n).fill(0), go = (i) => v[i] || (v[i] = 1 + Math.max(0, ...outs(x, i).map(go))); seq(x.n).forEach(go); return v; };
            const net = G.until(r, () => ({ ...G.makeDag(r, { n: 7, links: 9 }), directed: true }), (x) => { const v = level(x), m = Math.max(...v); return m >= 3 && m <= 5 && v.filter((k) => k > 1).length >= 4; }), v = level(net), slots = seq(7).filter((i) => v[i] > 1).sort((a, b) => v[a] - v[b]), top = Math.max(...v);
            return { kind: 'fill', goal: 'Write the floor on every box.', say: 'An arrow means: rests on. A box sits one floor above the highest box it rests on.', pic: draw(net, Object.fromEntries(seq(7).map((i) => [i, { t: v[i] > 1 ? '' : '1' }]))), slots, want: Object.fromEntries(slots.map((i) => [i, v[i]])), tray: seq(top).map((i) => i + 2), reuse: true, no: 'Look at all the boxes it rests on. The highest one counts.', nudge: 'Begin with a box that rests on ground-floor boxes only.', aha: `${top} floors, and every arrow points down. So you can build from the ground up.` };
          },
          { kind: 'choose', from: 'Sofia, shop app', goal: 'What ends the ring for good?', say: 'The two files need each other, and at the start one of them is undefined. total only adds up prices.', pic: { type: 'code', lines: ['// cart.ts', "import { nameOf } from './user'", '// user.ts', "import { total } from './cart'"] }, right: 'Move total into a file of its own', wrong: [['Import total later, inside a function', 'It starts again. The ring is still there, only better hidden.'], ['Load user.ts first, then cart.ts', 'user.ts asks for cart.ts at once, so nothing is gained.'], ['Add an index file that exports both', 'One more stop on the same ring.']], nudge: 'Which small part does user.ts really want?', aha: 'Two files that need each other often need a third one below them.' },
          { kind: 'choose', from: 'Henrik, review', goal: 'What would you ask for?', say: 'The date helper is used by 200 files. It now imports the shopping cart, to find out the language of the customer.', right: 'Hand the language in as a parameter', wrong: [['Nothing, it is only one small import', 'All 200 files now drag the cart along, tests included.'], ['Move the date helper into the cart', 'Then 200 files import a cart to print a date.'], ['Copy the language code into the helper', 'Two places to mend, and the helper still knows about customers.']], nudge: 'Who stands on whom here?', aha: 'What lies below should not know who stands on it. Hand in what it needs.' },
        ],
      },
      {
        term: 'Tree shaking', idea: 'Start at the file where the app begins and follow every import that is really used. What you reach is kept, the rest is dropped. It is a search for everything reachable, done while the app is built.',
        formula: 'keep = everything reachable from the entry', use: 'Bundles for web and apps, linkers for C and Swift, small container images, removing unused CSS.',
        breaks: 'The bundle grows by far more than you use. Ask a bundle analyser for the chain of imports that leads to the largest file.',
        steps: [
          (r) => {
            const [needs, starts] = r.pick([[{ tent: ['pegs', 'rope'], pegs: ['hammer'], rope: [], hammer: [], stove: ['gas', 'lighter'], gas: [], lighter: [] }, ['tent', 'stove']], [{ boat: ['oars', 'pump'], pump: ['hose'], oars: [], hose: [], kite: ['string'], string: [], radio: [] }, ['boat']]]), start = r.pick(starts), rows = r.shuffle(Object.keys(needs)), come = [], go = (t) => needs[t].forEach((x) => { if (!come.includes(x)) { come.push(x); go(x); } }); go(start);
            const touch = seq(7).filter((i) => rows[i] !== start).map((i) => i * 2), want = touch.filter((i) => come.includes(rows[i / 2]));
            return { kind: 'mark', goal: `The ${start} is packed. Tap everything that has to come with it.`, say: 'You travel light this time: nothing that is not needed.', pic: { type: 'table', cols: ['thing', 'needs'], rows: rows.map((t) => [t, needs[t].join(', ') || 'nothing']) }, touch, want, miss: Object.fromEntries(touch.filter((i) => !want.includes(i)).map((i) => [i, 'Nothing in the bag asks for that.'])), nudge: 'What does a thing in the bag need in turn?', aha: `What the ${start} needs, and what those things need. The rest stays at home.` };
          },
          (r) => {
            const net = G.until(r, () => loose(r, { n: 7, links: 8 }), (x) => { const k = G.reach(x, 0).length; return k >= 4 && k <= 5 && outs(x, 0).length < k - 1; }), kb = seq(7).map(() => r.int(1, 9) * 10), sum = (ids) => ids.reduce((t, i) => t + kb[i], 0), got = G.reach(net, 0), ans = sum(got), traps = [[sum(seq(7)), 'That includes files that nobody asks for.'], [sum([0, ...outs(net, 0)]), 'A needed file brings along what it needs itself.'], [ans - kb[0], 'The yellow file itself has to come along too.']]; if (new Set([ans, ...traps.map((t) => t[0])]).size < 4) return null;
            return { kind: 'pad', goal: 'How many KB end up in the app?', say: 'The app starts at the yellow file. An arrow means: uses. The numbers are sizes in KB.', pic: draw(net, Object.fromEntries(seq(7).map((i) => [i, { t: String(kb[i]), ...(i ? {} : { fill: 'butter' }) }]))), unit: 'KB', answer: ans, traps, nudge: 'Follow the arrows from the yellow file and add up as you go.', aha: `${ans} of ${sum(seq(7))} KB. What cannot be reached from the start stays behind.` };
          },
          { kind: 'trace', from: 'Amara, web team', goal: 'Tap what forces the tool to keep them all.', say: 'This page shows one icon. The bundle holds all 900.', pic: { type: 'tokens', lines: ["import ⟦react:React⟧ from 'react'", "import * as ⟦all:Icons⟧ from './icons'", 'const name = ⟦key:page.icon⟧', 'const One = ⟦dyn:Icons[name]⟧', 'export default () => ⟦use:<One />⟧'] }, path: ['dyn'], tempting: 'all', miss: { react: 'Needed, and there is no icon in it.', all: 'The star alone is fine. With Icons.Home the tool would keep one.', key: 'That only reads a word.', use: 'By now the choice has been made.' }, nudge: 'While the app is being built, does anybody know which icon it will be?', aha: 'Icons[name] could be any of the 900. So all of them have to stay.' },
          { kind: 'choose', from: 'Mateo, design system', goal: 'Why did the tool throw it out?', say: 'We told the tool: a file may go if none of its exports is used. Since then reset.css is missing.', pic: { type: 'code', lines: ["import './reset.css'", "import { Button } from './ui'"] }, right: 'It is imported for what it does, not for a name', wrong: [['No file in the project imports it', 'Line 1 does. But it takes no name from it.'], ['Style files cannot go into a bundle', 'They can. It was in there last week.'], ['It was larger than the tool allows', 'Size plays no part here. Only use does.']], nudge: 'Which name does line 1 take out of the file?', aha: 'Some files work by being loaded. Put them on the list of files with side effects.' },
        ],
      },
      {
        term: 'Mark and sweep', idea: 'From time to time the collector starts at the roots: global variables and whatever is on the call stack. It follows every pointer and marks what it meets. Whatever has no mark at the end is freed.',
        formula: 'garbage = everything − reachable from the roots', use: 'JavaScript, Java, Go and C#. Deleting stored files that no record points to works the same way.',
        breaks: 'Memory grows although the collector runs. Take two heap snapshots, and ask who still holds the objects that pile up.',
        steps: [
          (r) => {
            const net = G.until(r, () => { const x = G.make(r, { n: 9, links: 11 }), off = r.sample(seq(x.links.length), 5); return { ...x, links: x.links.filter((_, i) => !off.includes(i)).map((e) => ({ a: e.a, b: e.b })) }; }, (x) => { const g = G.groups(x), lost = g.filter((k) => !k.includes(0)), k = lost.flat().length; return k >= 3 && k <= 5 && lost.some((q) => q.length >= 2) && g.find((q) => q.includes(0)).some((i) => i && !x.links.some((e) => (e.a === 0 && e.b === i) || (e.b === 0 && e.a === i))); }), hold = G.groups(net).find((g) => g.includes(0)), want = seq(9).filter((i) => !hold.includes(i));
            return { kind: 'mark', goal: 'Tap every boat that will drift away.', say: 'Q is the quay, the lines are ropes. Tonight there will be a storm.', pic: draw(net, { 0: { t: 'Q', fill: 'butter' } }), touch: seq(9).slice(1), want, miss: Object.fromEntries(hold.filter((i) => i).map((i) => [i, 'Follow its ropes: in the end they lead to the quay.'])), nudge: 'A rope to another boat only helps if that boat holds.', aha: `${want.length} boats drift off. Some were tied up well, but only to each other.` };
          },
          (r) => {
            const net = G.until(r, () => loose(r, { n: 9, links: 11 }), (x) => { const k = G.reach(x, 0).length; return k >= 5 && k <= 7 && Math.max(...G.bfs(x, 0).dist.filter((d) => d < Infinity)) >= 2; }), { dist } = G.bfs(net, 0), top = Math.max(...dist.filter((d) => d < Infinity)), rest = seq(9).filter((i) => dist[i] === Infinity), names = named(9, 0);
            return { kind: 'trace', goal: 'Tap all that R leads to, nearest first. Then sweep out the rest.', say: 'R is what the program holds in its hand. An arrow means: holds on to.', pic: draw(net, Object.fromEntries(seq(9).map((i) => [i, { t: names[i], ...(i ? {} : { fill: 'butter' }) }]))), touch: seq(9).slice(1), path: [...seq(top).map((d) => seq(9).filter((i) => dist[i] === d + 1)), rest], trail: 'sage', whys: [...seq(top).map(() => 'Something nearer to R is still open, or no arrow leads there from R.'), 'All that is in use has been marked. Now the rest.'], nudge: 'One arrow away from R, then two, and so on.', aha: `${rest.length} are swept out. Nobody searched for rubbish: it is what the walk never reached.` };
          },
          { kind: 'trace', from: 'Jonas, photo app', goal: 'Cut one arrow, so that the closed screen and its photos can go.', say: 'The list holds every screen that wants to know when the window changes its size.', pic: { type: 'net', directed: true, spots: [{ x: 0, y: 1, t: 'W', under: 'window' }, { x: 1, y: 1, t: 'L', under: 'list' }, { x: 2, y: 0, t: 'C', under: 'closed' }, { x: 3, y: 0, t: 'P', under: '20 MB' }, { x: 2, y: 2, t: 'N', under: 'new' }], links: [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 1, b: 4 }, { a: 0, b: 4 }] }, touch: 'links', path: ['l1'], tempting: 'l2', miss: { l0: 'Then the new screen hears nothing either.', l2: 'The photos go, but the closed screen stays.', l3: 'That is the new screen. It wants to stay on the list.', l4: 'The new screen is on show. Leave it alone.' }, nudge: 'Start at C. Who is still holding it?', aha: 'Nobody took the closed screen off the list. One forgotten arrow keeps 20 MB alive.' },
          (r) => { const k = r.int(4, 30), m = r.int(10, 60) * 10; return { kind: 'pad', from: 'Leila, backend', goal: 'How many milliseconds does the marking take?', say: `${num(k * 10000)} objects are in use, ${num(m * 10000)} are rubbish. The collector walks through 10,000 objects in a millisecond.`, unit: 'ms', answer: k, traps: [[k + m, 'The walk never comes to the rubbish. No arrow leads there.'], [m, 'That is the rubbish. The walk starts at what is in use.']], nudge: 'Which of them does the walk get to see?', aha: `${k} ms. Marking costs by what lives. The rubbish, however much, costs it nothing.` }; },
        ],
      },
      {
        term: 'Reference counting', idea: 'Each object counts the pointers that lead to it. At zero it is freed at once, and whatever it pointed to counts down as well. No search and no long pause. But each object sees its own count, never the whole picture.',
        formula: 'new pointer: +1, pointer gone: −1, at 0: free', use: 'Swift and Objective-C, Python, shared pointers in C++, names of a file on disk.',
        breaks: 'Objects stay although the screen that used them is closed. Draw who points to whom, and look at what still has a count above zero.',
        steps: [
          (r) => {
            const lone = (x) => seq(x.n).filter((i) => !G.indegree(x)[i]), net = G.until(r, () => ({ ...G.makeDag(r, { n: 7, links: 10 }), directed: true }), (x) => lone(x).length === 1 && Math.max(...G.indegree(x)) >= 2 && seq(7).filter((i) => G.indegree(x)[i] !== outs(x, i).length).length >= 3), root = lone(net)[0], deg = G.indegree(net), slots = seq(7).filter((i) => i !== root);
            return { kind: 'fill', goal: 'Write on each balloon how many others hold it.', say: 'An arrow means: holds on to. You are at the start, and nobody has to hold you.', pic: draw(net, Object.fromEntries(seq(7).map((i) => [i, i === root ? { t: 'you', fill: 'butter' } : { t: '' }]))), slots, want: Object.fromEntries(slots.map((i) => [i, deg[i]])), tray: seq(Math.max(...deg) + 2), reuse: true, no: 'Count the tips that touch it, not the tails.', nudge: 'Only the tips of the arrows count.', aha: 'Each knows how many hold it. When that number is 0, it flies off.' };
          },
          (r) => {
            const lone = (x) => seq(x.n).filter((i) => !G.indegree(x)[i]);
            // Lets go of v and returns what falls, one after the other, or null when two fall at once.
            const fall = (x, root, v) => { const c = G.indegree(x), out = []; c[v] -= 1; let now = c[v] === 0 ? [v] : []; while (now.length) { if (now.length > 1) return null; const i = now[0]; out.push(i); now = []; outs(x, i).forEach((j) => { c[j] -= 1; if (!c[j]) now.push(j); }); } return { out, c }; };
            const good = (x) => { const s = lone(x); if (s.length !== 1) return null; for (const v of outs(x, s[0])) { const f = fall(x, s[0], v); if (f && f.out.length >= 3 && f.out.length <= 5 && seq(x.n).some((i) => i !== s[0] && !f.out.includes(i) && f.c[i] < G.indegree(x)[i])) return { root: s[0], v, out: f.out }; } return null; };
            const net = G.until(r, () => ({ ...G.makeDag(r, { n: 8, links: 11 }), directed: true }), good, 4000), { root, v, out } = good(net), deg = G.indegree(net), cut = net.links.findIndex((e) => e.a === root && e.b === v), pic = draw(net, Object.fromEntries(seq(8).map((i) => [i, i === root ? { t: 'you', fill: 'butter' } : { t: String(deg[i]) }]))); pic.links[cut].dash = true;
            return { kind: 'trace', goal: 'Tap what flies off, one after the other.', say: 'The numbers say how many held each balloon this morning. Now you let go: the dashed arrow is gone.', pic, touch: seq(8).filter((i) => i !== root), path: out, looks: seq(out.length + 1).map((k) => ({ dims: out.slice(0, k) })), no: 'Count again: something still holds that one.', nudge: 'At 0 it goes. Whatever it held is held by one less.', aha: `${out.length} are gone, and you let go of one. Each takes its own arrows along.` };
          },
          (r) => {
            const net = G.until(r, () => loose(r, { n: 8, links: 10 }), (x) => { const u = seq(8).filter((i) => !G.reach(x, 0).includes(i)), d = G.indegree(x); return u.length >= 3 && u.length <= 4 && u.every((i) => d[i] >= 1) && G.reach(x, 0).length >= 4; }, 6000), got = G.reach(net, 0), want = seq(8).filter((i) => !got.includes(i)), names = named(8, 0);
            return { kind: 'mark', goal: 'Tap what is never freed, although R can no longer reach it.', say: 'R is the program. An object is freed as soon as no arrow points to it.', pic: draw(net, Object.fromEntries(seq(8).map((i) => [i, { t: names[i], ...(i ? {} : { fill: 'butter' }) }]))), touch: seq(8).slice(1), want, miss: Object.fromEntries(got.filter((i) => i).map((i) => [i, 'R can still get there, so it is in use.'])), nudge: 'First see how far R gets. Then look at the others.', aha: `${want.length} objects hold on in a ring, or hang on one. Their count never gets to 0.` };
          },
          { kind: 'trace', from: 'Noa, music app', goal: 'Tap the reference that should not count.', say: 'This language counts references. Albums that nobody uses any more stay in memory.', pic: { type: 'tokens', lines: ['class Album {', '  var ⟦name:name: String⟧', '  var ⟦songs:songs: [Song]⟧', '}', 'class Song {', '  var ⟦title:title: String⟧', '  var ⟦up:album: Album⟧', '}'] }, path: ['up'], tempting: 'songs', miss: { name: 'A text points back at nobody.', songs: 'Then nobody holds the songs, and they are gone at once.', title: 'A text points back at nobody.' }, nudge: 'Who owns whom? The way back is only a hint.', aha: 'Make the way back weak. The album owns its songs, a song only knows its album.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Recommender: tips that come from walking along the lines between people and things.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()], num = (n) => n.toLocaleString('en-GB');
  const draw = (net, more = {}, keep = false) => ({ type: 'net', spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links.map((e) => (keep ? { ...e } : { a: e.a, b: e.b })) });
  // p people in the top row, q things in the bottom row. has: for each person the things.
  const club = (p, q, has) => ({ n: p + q, spots: [...seq(p).map((i) => ({ x: (i * 3) / (p - 1), y: 0 })), ...seq(q).map((j) => ({ x: (j * 3) / (q - 1), y: 2 }))], links: has.flatMap((mine, i) => mine.map((j) => ({ a: i, b: p + j }))) });
  const drawClub = (net, p, more = {}) => draw(net, Object.fromEntries(seq(net.n).map((i) => [i, { ...(i < p ? { t: L[i], fill: 'sky' } : { t: String(i - p + 1), fill: 'butter' }), ...(more[i] || {}) }])));
  const taste = (r, p, q, lo = 1, hi = 3) => seq(p).map(() => r.sample(seq(q), r.int(lo, hi)).sort((a, b) => a - b));
  // Two knots of four with one line between them.
  const twoClubs = (r) => { const names = r.shuffle(L.slice(0, 8).split('')), spots = [[0, 0], [0, 2], [1, 0], [1, 2], [2, 0], [2, 2], [3, 0], [3, 2]].map(([x, y]) => ({ x, y })), knot = (k, slant) => [[0, 1], [0, 2], [1, 3], [2, 3], slant ? [0, 3] : [1, 2]].map(([a, b]) => ({ a: a + k, b: b + k })); return { n: 8, names, spots, links: [...knot(0, r.chance(0.5)), ...knot(4, r.chance(0.5)), { a: r.pick([2, 3]), b: r.pick([4, 5]) }] }; };
  ODD.set({
    id: 'recommend',
    ideas: [
      {
        term: 'People-item graph (bipartite)', idea: 'There are two kinds of nodes, people and things, and lines only from one kind to the other. Two people are alike when they share things, two things are alike when they share people. A walk of three steps leads from a person to something new.',
        formula: 'person → thing → person → new thing', use: 'Shops, music, reading lists, jobs and applicants, words and documents.',
        breaks: 'The tips are things people already have, or things that nobody wants. Print the walk behind one tip, step by step.',
        steps: [
          (r) => { const net = club(5, 4, taste(r, 5, 4, 1, 2)), { dist } = G.bfs(net, 0), to = seq(5).filter((i) => dist[i] === 4); if (!to.length) return null; const t = r.pick(to); return { kind: 'walk', goal: `Get from A to ${L[t]} in as few steps as you can.`, say: 'Letters are readers, numbers are books. A line means: has read it.', pic: drawClub(net, 5), net, from: 0, to: t, unit: 'steps', nudge: 'Two readers never touch. What lies between them?', aha: 'Reader, book, reader, book, reader. People meet only through something both have read.' }; },
          (r) => {
            const net = club(5, 5, taste(r, 5, 5, 1, 3)), { dist } = G.bfs(net, 0), items = seq(5).map((j) => j + 5), want = items.filter((i) => dist[i] === 3); if (want.length < 2 || want.length > 3 || !items.some((i) => dist[i] > 3)) return null;
            return { kind: 'mark', goal: 'Which unread books can A hear of from readers of the same books?', say: 'Letters are readers, numbers are the books they have read.', pic: drawClub(net, 5), touch: items, want, miss: Object.fromEntries(items.filter((i) => dist[i] !== 3).map((i) => [i, dist[i] === 1 ? 'A has read that one.' : 'Nobody who shares a book with A has read that one.'])), nudge: 'From A down to a book, up to its readers, down to their books.', aha: `Three steps bring A ${want.length} new books. That walk is already a recommender.` };
          },
          (r) => {
            const has = taste(r, 5, 5, 2, 3), net = club(5, 5, has), share = has.map((m) => m.filter((j) => has[0].includes(j)).length), votes = seq(5).map((j) => seq(5).slice(1).reduce((t, u) => t + (has[u].includes(j) ? share[u] : 0), 0)), fresh = seq(5).filter((j) => !has[0].includes(j)).sort((a, b) => votes[b] - votes[a]);
            if (fresh.length < 2 || votes[fresh[0]] < 2 || votes[fresh[0]] === votes[fresh[1]] || !share.slice(1).some((s) => s >= 2)) return null; const best = fresh[0];
            return { kind: 'trace', from: 'Noor, podcast app', goal: 'Which new podcast gets the most votes for A?', say: 'One vote for each way from A over a shared podcast and its other listener to a new podcast.', pic: drawClub(net, 5), touch: seq(5).map((j) => j + 5), path: [best + 5], tempting: fresh[1] + 5, no: 'Count the ways from A once more. Another one has more.', miss: Object.fromEntries(has[0].map((j) => [j + 5, 'A listens to that one already.'])), nudge: 'Who shares the most with A? Their picks count more often.', aha: `The winner is ${best + 1}, with ${votes[best]} votes. The more a listener shares with A, the more ways there are.` };
          },
          { kind: 'choose', from: 'Kwame, podcast app', goal: 'What do you change?', say: 'Everybody has the welcome episode. So everybody seems alike, and all of them get the same tips.', right: 'Make a shared rare one count for more', wrong: [['Compare only people who share five or more', 'New listeners share less than that. They would get no tips at all.'], ['Show each person twice as many tips', 'More of the same, for everybody.'], ['Leave out listeners with only a few lines', 'They did no harm. The one with all the lines did.']], nudge: 'What does it tell you that two people share this one?', aha: 'Sharing what everybody has says nothing. Weigh each shared thing by how rare it is.' },
        ],
      },
      {
        term: 'Common neighbours', idea: 'Two nodes with many neighbours in common are likely to get a line of their own. Counting them is one of the oldest ways to guess lines that are missing or still to come, and it is hard to beat.',
        formula: 'score(a, b) = number of neighbours both have', use: '"People you may know", related articles, likely partners in trade, missing facts in a knowledge graph.',
        breaks: 'The same few popular nodes are suggested to everybody. Compare the plain count with the number of neighbours each one has.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 8, links: 13 }), pal = (a, b) => G.linkOf(net, a, b) >= 0, both = (b) => seq(8).filter((i) => i && i !== b && pal(0, i) && pal(b, i)), can = seq(8).filter((b) => b && !pal(0, b) && both(b).length >= 2); if (!can.length) return null;
            const b = r.pick(can), want = both(b);
            return { kind: 'mark', goal: `A and ${L[b]} have never met. Tap everyone who could introduce them.`, say: 'A line means: they know each other.', pic: draw(net, { 0: { fill: 'butter' }, [b]: { fill: 'butter' } }), touch: seq(8).filter((i) => i && i !== b), want, miss: Object.fromEntries(seq(8).filter((i) => i && i !== b && !want.includes(i)).map((i) => [i, pal(0, i) ? `Knows A, but not ${L[b]}.` : pal(b, i) ? `Knows ${L[b]}, but not A.` : 'Knows neither of them.'])), nudge: 'It has to be somebody with a line to both.', aha: `${want.length} people know both. The more there are, the harder it gets never to meet.` };
          },
          (r) => {
            const net = G.make(r, { n: 8, links: 13 }), pal = (a, b) => G.linkOf(net, a, b) >= 0, far = seq(8).filter((i) => i && !pal(0, i)); if (far.length < 3) return null; const ask = r.sample(far, Math.min(4, far.length)).sort((a, b) => a - b), count = ask.map((b) => seq(8).filter((i) => pal(0, i) && pal(b, i)).length), top = Math.max(...count); if (top < 2 || count.filter((c) => c === top).length > 1) return null;
            return { kind: 'fill', goal: 'How many friends does A share with each of these?', say: `None of them knows A yet.`, pic: { type: 'group', way: 'down', share: [4, 2], pics: [draw(net, { 0: { fill: 'butter' } }), { type: 'grid', touch: true, head: ask.map((i) => L[i]), side: ['shared'], cells: [ask.map(() => '')], max: 46 }] }, slots: seq(ask.length), want: Object.fromEntries(count.map((c, i) => [i, c])), tray: seq(top + 2), reuse: true, no: 'Count the people who have a line to both.', nudge: 'Go through the friends of A and see whom else they know.', aha: `A and ${L[ask[count.indexOf(top)]]} share the most. That line is the likeliest to come next.` };
          },
          (r) => {
            const a = r.int(8, 60), b = r.int(8, 60), c = r.int(3, 20), all = a + b - c, ans = (100 * c) / all; if (c > Math.min(a, b) - 2 || ans % 1) return null; const traps = [[Math.round((100 * c) / (a + b)), 'The shared ones went into the total twice.'], [Math.round((100 * c) / Math.min(a, b)), 'That compares with the shorter list only.'], [c, 'That is how many, not how many per cent.']]; if (new Set([ans, ...traps.map((t) => t[0])]).size < 4) return null;
            return { kind: 'pad', from: 'Milan, contacts app', goal: 'How many per cent of all their different contacts do they share?', say: `One has ${a} contacts, the other has ${b}. ${c} names are on both lists.`, pic: { type: 'venn', sets: ['one', 'other'], labels: { AB: c }, on: ['AB'] }, unit: '%', answer: ans, traps, nudge: 'Put both lists together. How many different names are there?', aha: `${c} of ${all} is ${ans} per cent. Among thousands of names, ${c} would mean very little.` };
          },
          { kind: 'choose', from: 'Elif, friend tips', goal: 'How can both be true?', say: 'I tested the tool on every pair of people in town. It is right 99.9 per cent of the time, and it has not found one friendship.', right: 'It says "no" to every pair', wrong: [['It was tested on too few pairs', 'It was tested on all of them. That is the trouble.'], ['It mixes up yes and no', 'Then it would be wrong nearly every time.'], ['It has not run for long enough', 'It could run for a year and still say "no".']], nudge: 'Of all the pairs in a town, how many know each other?', aha: 'Nearly all pairs are strangers. Count the real lines it finds, not how often it is right.' },
        ],
      },
      {
        term: 'Co-occurrence graph', idea: 'Go through all orders, lists or sentences. For each pair of things that turn up together, add 1 to the line between them. Heavy lines show what belongs together, and nobody ever had to describe the things.',
        formula: 'weight(a, b) = number of baskets that hold both', use: '"Bought together", related tags, words with a similar meaning, files that always change together.',
        breaks: 'Everything seems related to the most popular thing. Compare each count with what luck alone would give.',
        steps: [
          (r) => {
            const goods = r.sample(['bread', 'milk', 'egg', 'apple', 'candle', 'cake', 'fish', 'orange', 'bulb'], 5), bags = seq(5).map(() => r.sample(goods, r.int(2, 3))), pairs = seq(5).flatMap((i) => seq(5).slice(i + 1).map((j) => ({ i, j, k: bags.filter((b) => b.includes(goods[i]) && b.includes(goods[j])).length }))).sort((a, b) => b.k - a.k), [top, next] = pairs; if (top.k < 3 || next.k === top.k) return null;
            return { kind: 'mark', goal: 'Which two things share a bag most often? Tap both below.', say: 'Five shopping bags, one in each row.', pic: { type: 'group', way: 'down', share: [5, 2], pics: [{ type: 'grid', cells: bags.map((b) => [0, 1, 2].map((c) => (b[c] ? { art: b[c] } : null))), side: seq(5).map((i) => `bag ${i + 1}`), max: 40 }, { type: 'row', touch: true, items: goods.map((g) => ({ art: g })) }] }, want: [top.i, top.j], miss: Object.fromEntries(seq(5).filter((i) => i !== top.i && i !== top.j).map((i) => [i, 'Another pair shares more bags than any pair with this one.'])), nudge: 'Do not count things. Count pairs.', aha: `They share ${top.k} of 5 bags. Draw a line between them and write ${top.k} on it.` };
          },
          (r) => {
            const songs = 'ABCDE'.split(''), lists = seq(5).map(() => r.sample(songs, r.int(2, 4)).sort()), all = songs.flatMap((a, i) => songs.slice(i + 1).map((b) => [a, b])), ask = r.sample(all, 4), k = ask.map(([a, b]) => lists.filter((l) => l.includes(a) && l.includes(b)).length), top = Math.max(...k); if (top < 2 || k.filter((x) => x === top).length > 1 || new Set(k).size < 3) return null;
            return { kind: 'fill', goal: 'How often is each pair on the same playlist?', say: 'Five playlists, one in each row. Letters are songs.', pic: { type: 'group', way: 'down', share: [5, 2], pics: [{ type: 'grid', cells: lists.map((l) => [0, 1, 2, 3].map((c) => l[c] || null)), side: seq(5).map((i) => `list ${i + 1}`), max: 36 }, { type: 'grid', touch: true, head: ask.map((p) => p.join(' + ')), cells: [ask.map(() => '')], max: 44 }] }, slots: seq(4), want: Object.fromEntries(k.map((x, i) => [i, x])), tray: seq(top + 2), reuse: true, no: 'Count only the lists that hold both letters.', nudge: 'One pair at a time, list by list.', aha: `Each number goes on the line between two songs. ${ask[k.indexOf(top)].join(' + ')} gets the thickest of these.` };
          },
          (r) => {
            const N = 1000, B = r.pick([200, 300, 400, 600]), P = r.pick([20, 30, 40, 50, 70, 80]), ans = (P * B) / N, traps = [[P, 'All of them? Only a part of all orders holds a carrier bag.'], [B, 'That is every order with a carrier bag.'], [B / 10, 'That is the share in per cent. Now take it of the pumps.']]; if (new Set([ans, ...traps.map((t) => t[0])]).size < 4) return null;
            return { kind: 'pad', from: 'Tove, web shop', goal: 'How many pump orders would hold a carrier bag by pure chance?', say: `Of ${num(N)} orders, ${B} hold a carrier bag and ${P} hold a bike pump. The robot says: pumps and bags belong together.`, unit: 'orders', answer: ans, traps, nudge: 'What share of all orders holds a bag? Pumps get the same share.', aha: `${ans} of ${P}, without any connection. Only what goes beyond that means something.` };
          },
          (r) => {
            const T = (n) => (n * (n - 1)) / 2, w = r.int(6, 12), M = r.int(T(w) + 1, T(w + 1) - 1);
            return { kind: 'dial', from: 'Ottilie, night jobs', goal: 'Turn to the largest order that stays within the limit.', say: `One school ordered 2,000 things at once: two million pairs. Now we allow ${M} pairs for each order.`, frames: seq(15).map((i) => ({ type: 'bars', items: [{ n: i + 2, t: String(i + 2), fill: 'sky' }, { n: T(i + 2), t: String(T(i + 2)), fill: 'peach' }], under: ['things', 'pairs'], line: M, lineText: '' })), want: w - 2, start: 0, low: 'You can afford a larger one.', high: 'Over the limit. Pairs run ahead of things.', ends: ['2 things', '16 things'], nudge: 'Every thing meets every other one.', aha: `${w} things make ${T(w)} pairs. Twice the things, about four times the pairs.` };
          },
        ],
      },
      {
        term: 'Cold start', idea: 'A new person or a new thing has no lines yet, so every method that walks along lines has nothing to say. Until lines come, something else must speak: what the thing is about, or what people around here like.',
        use: 'New users, new products, a new shop, or an old system in a new country.',
        breaks: 'New things stay at zero for weeks while old ones grow. Plot views against age, and count those that never got a single one.',
        steps: [
          (r) => {
            const idleP = r.sample(seq(5), r.int(1, 2)), idleQ = r.sample(seq(5), r.int(1, 2)), live = seq(5).filter((j) => !idleQ.includes(j)), has = seq(5).map((i) => (idleP.includes(i) ? [] : r.sample(live, r.int(1, 3)).sort((a, b) => a - b))); if (live.some((j) => !has.some((h) => h.includes(j)))) return null;
            const net = club(5, 5, has), want = [...idleP, ...idleQ.map((j) => j + 5)].sort((a, b) => a - b);
            return { kind: 'mark', goal: 'The robot lives on lines. Tap all about whom it can say nothing.', say: 'Letters are readers, numbers are books. A line means: has read it.', pic: drawClub(net, 5), want, touch: 'nodes', miss: Object.fromEntries(seq(10).filter((i) => !want.includes(i)).map((i) => [i, 'There is a line, so there is something to go on.'])), nudge: 'Readers can be lonely, and so can books.', aha: `${want.length} of them have no line at all. Everything new begins like that.` };
          },
          (r) => {
            const pick = () => { const on = r.sample(seq(4), r.int(2, 3)); return seq(4).map((i) => (on.includes(i) ? 1 : 0)); }, old = seq(3).map(pick), fresh = seq(3).map(pick), both = (a, b) => a.reduce((t, v, i) => t + v * b[i], 0), like = fresh.map((f) => { const s = old.map((o) => both(f, o)), m = Math.max(...s); return s.filter((x) => x === m).length === 1 ? s.indexOf(m) : -1; }); if (like.includes(-1) || new Set(like).size < 2) return null;
            const row = (v, last) => [...v.map((x) => (x ? '●' : '·')), last];
            return { kind: 'fill', goal: 'Which old book is each new one most like?', say: 'Nobody has read the new ones yet. But we know what they are like.', pic: { type: 'grid', head: ['sea', 'crime', 'funny', 'short', 'like'], side: ['A', 'B', 'C', 'new 1', 'new 2', 'new 3'], cells: [...old.map((v) => row(v, null)), ...fresh.map((v) => row(v, ''))], max: 42 }, slots: [19, 24, 29], want: Object.fromEntries(like.map((k, i) => [19 + i * 5, 'ABC'[k]])), tray: ['A', 'B', 'C'], reuse: true, no: 'Another old book has more black dots in common with it.', nudge: 'Count the black dots that sit in the same columns.', aha: 'No readers yet, so the book itself has to speak, until the first lines come.' };
          },
          { kind: 'choose', from: 'Rafael, music app', goal: 'How does a new song get its first line?', say: 'The app suggests songs that have been played. New songs have not been played, so nobody ever hears them.', right: 'Keep a few places for unplayed songs', wrong: [['Suggest the most played songs more often', 'Then the old ones get more lines still, and the new ones none.'], ['Wait until people search for the song', 'Nobody searches for a song they have never heard of.'], ['Give each new song 1,000 invented plays', 'Plays by nobody. The robot still does not know who would like it.']], nudge: 'No plays, no tips. No tips, no plays. Where can you cut in?', aha: 'Somebody has to go first. Spend a small share of the places on finding out.' },
          (r) => {
            const V = r.pick([20000, 40000, 60000, 80000]), s = r.pick([2, 3, 5, 10]), n = r.pick([50, 100, 200]), spend = (V * s) / 100, ans = spend / n; if (ans % 1 || ans < 3) return null;
            return { kind: 'pad', from: 'Ngozi, music app', goal: 'How many new songs can we try out each day?', say: `New songs get ${s} per cent of the ${num(V)} plays a day. Each song needs ${n} plays before we trust its numbers.`, unit: 'songs', answer: ans, traps: [[spend, `Those are plays. Each song uses up ${n} of them.`], [V / n, `That would take all plays, not ${s} per cent of them.`]], nudge: 'First the plays you may spend, then the price of one song.', aha: `${num(spend)} plays, ${n} for each song: ${ans} a day. More songs would mean knowing less about each.` };
          },
        ],
      },
      {
        term: 'Bubbles and bridges', idea: 'Tips follow the strongest lines, and those stay inside a group of things that are alike. Every click makes them stronger. The few lines that lead out look weak, and they are the only way to anything new.',
        use: 'Feeds, shops, news, hiring. In a company, the person who talks to two departments is such a bridge.',
        breaks: 'Clicks rise while each person sees fewer and fewer topics. Count the different topics per person, week by week.',
        steps: [
          (r) => { const net = twoClubs(r), { a, b } = net.links[10]; return { kind: 'mark', goal: 'Tap the two people through whom news gets to the other club.', say: 'Two clubs in one town. A line means: they talk to each other.', pic: draw(net, Object.fromEntries(seq(8).map((i) => [i, { t: net.names[i] }]))), touch: 'nodes', want: [a, b], miss: Object.fromEntries(seq(8).filter((i) => i !== a && i !== b).map((i) => [i, 'That one only talks to people of the same club.'])), nudge: 'Which line crosses the gap? Who holds its ends?', aha: 'One line joins the clubs. If either of these two moves away, each club talks only to itself.' }; },
          (r) => {
            const net = twoClubs(r); net.links.forEach((e, i) => { e.w = i === 10 ? r.int(1, 2) : r.int(4, 9); }); const start = net.names.indexOf('A'), out = G.out(net), path = []; let at = start;
            while (path.length < 3) { const open = out[at].filter((e) => e.to !== start && !path.includes(e.to)).sort((p, q) => q.w - p.w); if (!open.length || (open[1] && open[1].w === open[0].w)) return null; at = open[0].to; path.push(at); }
            if (path.some((i) => i < 4 !== start < 4)) return null;
            return { kind: 'trace', goal: 'It starts with A. Tap the next three videos, in order.', say: 'The number says how alike two videos are. The app always plays the most alike one that is new.', pic: draw(net, Object.fromEntries(seq(8).map((i) => [i, { t: net.names[i], ...(i === start ? { fill: 'sage' } : {}) }])), true), touch: seq(8).filter((i) => i !== start), path, count: true, trail: 'sage', no: 'From where you are, a higher number leads to another new one.', nudge: 'Look only at the lines of the video that is on now.', aha: 'Three videos later you are still among the same four. The weak line to the other half comes last.' };
          },
          (r) => {
            const up = r.chance(0.5), y = (v) => (up ? v : 2 - v), names = ['A', ...r.shuffle('BCDEFGH'.split(''))], alike = r.int(8, 9), low = r.sample([2, 3, 4], 2), small = r.int(1, 2);
            const at = [[1, 1], [0, 0], [0, 2], [2, 0], [2, 2], [3, 2], [3, 1], ...(small === 2 ? [[3, 0]] : [])], links = [{ a: 0, b: 1 }, { a: 0, b: 2 }, { a: 4, b: 5 }, { a: 5, b: 6 }, ...(small === 2 ? [{ a: 3, b: 7 }] : []), { a: 1, b: 2, t: String(alike), dash: true }, { a: 0, b: 3, t: String(low[0]), dash: true }, { a: 0, b: 4, t: String(low[1]), dash: true }], k = links.length;
            return { kind: 'trace', from: 'Greta, news app', goal: 'Which dashed line opens up the most new pages for A?', say: 'We may add one dashed line. Its number says how alike the two pages are.', pic: { type: 'net', spots: at.map(([x, v], i) => ({ x, y: y(v), t: names[i], ...(i ? {} : { fill: 'butter' }) })), links }, touch: [`l${k - 3}`, `l${k - 2}`, `l${k - 1}`], path: [`l${k - 1}`], tempting: `l${k - 3}`, miss: { [`l${k - 3}`]: 'Very much alike, and A gets to both of them already.', [`l${k - 2}`]: `New, but it opens only ${small === 1 ? 'one page' : 'two pages'}.` }, nudge: 'How far does A get today? Which line adds the most to that?', aha: `It opens three new pages. The line with the ${alike} would have opened none.` };
          },
          { kind: 'choose', from: 'Yusuf, news app', goal: 'Do we take the surprises out again?', say: 'Two of ten tips now come from outside the bubble. In the first week, clicks fell by 3 per cent.', right: 'Wait and see how many come back next month', wrong: [['Yes, fewer clicks mean that the tips are worse', 'People click on what they know. That does not tell you whether they stay.'], ['No, surprises are always good for people', 'Perhaps. Then it should show up somewhere. Where do you look?'], ['Take five of ten, then we see it sooner', 'First find out what two of them do.']], nudge: 'What does a click measure, and what does it leave out?', aha: 'Clicks show today. A bubble shows later, when people get bored and leave.' },
        ],
      },
    ],
  });
})();
})();
(() => {
// Histories: versions that remember where they came from, and what can be asked of such a net.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()], num = (n) => n.toLocaleString('en-GB');
  const draw = (net, more = {}) => ({ type: 'net', directed: !!net.directed, spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links.map((e) => ({ a: e.a, b: e.b })) });
  // A history from rows of [name, x, y, names of the versions it was made from]. Letters run from old to new, arrows lead back.
  const story = (r, rows) => { const s = rows.map((v) => [...v, r()]).sort((p, q) => p[1] - q[1] || p[4] - q[4]), id = Object.fromEntries(s.map((v, i) => [v[0], i])); return { n: s.length, directed: true, id, spots: s.map((v) => ({ x: v[1], y: v[2] })), links: s.flatMap((v, i) => v[3].map((p) => ({ a: i, b: id[p] }))) }; };
  // The main line m0, m1, ... with extra parents for some of its versions.
  const main = (n, y = 1, more = {}) => seq(n).map((i) => [`m${i}`, i, y, [...(i ? [`m${i - 1}`] : []), ...(more[i] || [])]]);
  ODD.set({
    id: 'histories',
    ideas: [
      {
        term: 'Version history as a DAG', idea: 'Every version points back to the one it was made from, and a merge points back to two. The arrows only lead into the past, so there are no rings. What a version contains is everything you can reach from it.',
        formula: 'history of v = everything reachable from v', use: 'Git and its relatives, versions of documents, data pipelines, releases of a package.',
        breaks: 'A change was merged and is missing in the product. Ask whether the released version can reach it, not whether it was merged somewhere.',
        steps: [
          (r) => {
            const inside = (x, v) => G.reach(x, v).filter((i) => i !== v), fits = (x, v) => { const k = inside(x, v).length, d = x.links.filter((e) => e.a === v).length; return k >= 3 && k <= 5 && k > d; };
            const net = G.until(r, () => ({ ...G.makeDag(r, { n: 8, links: 10 }), directed: true }), (x) => seq(8).some((v) => fits(x, v))), v = r.pick(seq(8).filter((i) => fits(net, i))), want = inside(net, v), d = net.links.filter((e) => e.a === v).length;
            return { kind: 'mark', goal: `Which tapes are somewhere inside tape ${L[v]}? Tap them all.`, say: 'Mixtapes. The arrows of a tape lead to the older tapes it was mixed from.', pic: draw(net, { [v]: { fill: 'butter' } }), touch: seq(8).filter((i) => i !== v), want, miss: Object.fromEntries(seq(8).filter((i) => i !== v && !want.includes(i)).map((i) => [i, `No way along the arrows leads there from ${L[v]}.`])), nudge: 'A tape inside a tape inside a tape still counts.', aha: `${want.length} older tapes are in it. Its own arrows name only ${d}.` };
          },
          (r) => {
            const net = story(r, [...main(5, 1, { 3: ['u1'] }), ['u0', 1, 0, ['m0']], ['u1', 2, 0, ['u0']], ['d0', r.int(2, 3), 2, ['m1']], ['d1', 4, 2, ['d0']]]), top = net.id.m4, got = G.reach(net, top); let day = r.int(1, 3); const days = seq(net.n).map(() => (day += r.int(1, 3)));
            const path = got.filter((i) => i !== top).sort((a, b) => days[b] - days[a]);
            return { kind: 'trace', goal: `Start at ${L[top]}. Tap everything it was made from, newest first.`, say: 'Below each version is the day it was made. An arrow leads to the version it was made from.', pic: draw(net, Object.fromEntries(seq(net.n).map((i) => [i, { under: `day ${days[i]}`, ...(i === top ? { fill: 'sage' } : {}) }]))), touch: seq(net.n).filter((i) => i !== top), path, count: true, trail: 'sage', tempting: net.id.d1, no: `Either a newer one is still open, or ${L[top]} was not made from it.`, nudge: `Is there a way from ${L[top]} to it? Only then look at the day.`, aha: 'That is what a log shows. The side line that never came back is not in it.' };
          },
          (r) => {
            const early = r.chance(0.6), n = r.int(3, 4), net = story(r, [...main(5, 1, early ? { 3: ['u1'] } : {}), ...seq(n).map((i) => [`u${i}`, i + 1, 0, [i ? `u${i - 1}` : 'm0']])]), F = net.id[`u${n - 1}`], M = net.id.m4, old = G.reach(net, M), want = G.reach(net, F).filter((i) => !old.includes(i)); if (want.length < 2) return null;
            return { kind: 'mark', from: 'Paloma, review', goal: 'Tap the versions that the branch would bring to main.', say: `main stands at ${L[M]}, the branch at ${L[F]}. What do I have to review?`, pic: draw(net, { [M]: { under: 'main', fill: 'butter' }, [F]: { under: 'branch', fill: 'sky' } }), touch: 'nodes', want, miss: Object.fromEntries(old.map((i) => [i, 'main gets there already, along its own arrows.'])), nudge: 'First see how far main gets. What is left over?', aha: `${want.length} versions. All the others can be reached from main already.` };
          },
          { kind: 'choose', from: 'Dilan, tidying up', goal: 'What do you answer?', say: 'My branch is merged into main, so I deleted its name. Are my five versions gone now?', right: 'No, the arrows from main still lead to them', wrong: [['Yes, they went away together with the branch', 'A branch is a name tag. You threw away the tag, not the versions.'], ['No, because they were copied into main', 'Nothing was copied. The merge has an arrow to the last of them.'], ['Only if nobody else has fetched them', 'It does not matter who has them. main leads to them.']], nudge: 'What keeps a version alive: its name, or an arrow to it?', aha: 'A branch is a movable name for one version. The history hangs on arrows, not on names.' },
        ],
      },
      {
        term: 'Merge base', idea: 'The merge base is the newest version that two branches share: their lowest common ancestor in the history. A merge compares both ends with it. Only then can it tell who changed something and who left it alone.',
        formula: 'merged = base + changes on one side + changes on the other', use: 'Merging branches, reviews that show only your own work, notes that sync after a day without a network.',
        breaks: 'A merge shows changes that nobody made, or clashes everywhere. Check which version it took as the base.',
        steps: [
          (r) => {
            const tree = G.makeTree(r, { n: 10, most: 3, deep: 4 }), ids = seq(10).slice(1), pairs = ids.flatMap((a) => ids.filter((b) => b > a).map((b) => [a, b, G.meet(tree.parent, a, b)])).filter(([a, b, m]) => m && m !== a && m !== b && !(tree.parent[a] === m && tree.parent[b] === m)); if (!pairs.length) return null;
            const [a, b, m] = r.pick(pairs), above = G.up(tree.parent, m).slice(1);
            return { kind: 'trace', goal: `Who is the closest person that both ${L[a]} and ${L[b]} descend from?`, say: 'A family. Parents stand above their children.', pic: { type: 'tree', nodes: seq(10).map((i) => L[i]), kids: tree.kids }, touch: seq(10).filter((i) => i !== a && i !== b), path: [m], tempting: 0, looks: [{ fills: { [a]: 'butter', [b]: 'butter' } }, { fills: { [a]: 'butter', [b]: 'butter', [m]: 'sage' } }], miss: Object.fromEntries(above.map((i) => [i, 'True for both. But somebody is closer.'])), no: 'They do not both descend from that one.', nudge: 'Go up from both, until the two ways meet.', aha: `The two ways meet at ${L[m]}. Everybody above is shared as well, only farther back.` };
          },
          (r) => {
            const way = r.pick(['none', 'took', 'gave']), net = story(r, [...main(5, 1, way === 'gave' ? { 3: ['u1'] } : {}), ['u0', 1, 0, ['m0']], ['u1', 2, 0, ['u0']], ['u2', 3, 0, ['u1', ...(way === 'took' ? ['m2'] : [])]], ['u3', 4, 0, ['u2']]]), M = net.id.m4, F = net.id.u3, both = G.reach(net, M).filter((i) => G.reach(net, F).includes(i)), best = both.filter((i) => !both.some((j) => j !== i && G.reach(net, j).includes(i))); if (best.length !== 1) return null;
            return { kind: 'trace', goal: `Tap the newest version that is inside both ${L[M]} and ${L[F]}.`, say: 'Two lines of work. An arrow leads to the version before.', pic: draw(net, { [M]: { fill: 'butter' }, [F]: { fill: 'butter' } }), touch: seq(net.n).filter((i) => i !== M && i !== F), path: best, tempting: way === 'none' ? net.id.u0 : net.id.m0, miss: Object.fromEntries(both.filter((i) => i !== best[0]).map((i) => [i, 'Both have it. But they share a newer one.'])), no: 'Only one of the two has that inside.', nudge: `See how far ${L[M]} gets. Then walk back from ${L[F]} until you meet it.`, aha: `Both have ${L[best[0]]} and all it was made from. What only one side has, a merge must bring together.` };
          },
          (r) => {
            const v = r.sample(seq(20).map((i) => i + 1), 9), kinds = r.shuffle([[v[0], v[1], v[0], v[1]], [v[2], v[2], v[3], v[3]], [v[4], v[5], v[6], 'clash'], r.chance(0.5) ? [v[7], v[8], v[8], v[8]] : [v[7], v[7], v[7], v[7]]]), right = kinds.map((k) => k[3]), tray = [...new Set([...right.filter((x) => x !== 'clash'), v[0], v[2], v[5], v[6]])].sort((a, b) => a - b);
            return { kind: 'fill', from: 'Vera, settings team', goal: 'What does the merged file say? Put "clash" where a person must decide.', say: 'Two people changed the same file. "before" is the last version that both of them had.', pic: { type: 'grid', head: ['before', 'mine', 'yours', 'new'], side: ['limit', 'width', 'tries', 'pages'], cells: kinds.map((k) => [k[0], k[1], k[2], '']), wide: 66, max: 46 }, slots: [3, 7, 11, 15], want: Object.fromEntries(right.map((x, i) => [i * 4 + 3, x])), tray: [...tray, 'clash'], reuse: true, no: 'Compare both sides with "before": who changed it, and who left it alone?', nudge: 'Look at "before" first, in every row.', aha: 'Without the column "before", every difference would look like a clash.' };
          },
          { kind: 'choose', from: 'Anton, review', mono: true, goal: 'Which command shows only what I changed?', say: 'main has moved on by 60 versions since I branched off to "mine".', right: 'git diff main...mine', wrong: [['git diff main..mine', 'It compares the two tips. The news on main looks as if you had deleted it.'], ['git diff main', 'Your folder against the tip of main. All 60 versions of news get in the way.'], ['git log mine', 'Every version back to the first day, and no changes shown.']], nudge: 'Compare with the place you left, not with where main is now.', aha: 'Three dots: from the common ancestor to you. Two dots: from tip to tip.' },
        ],
      },
      {
        term: 'Rebase', idea: 'A rebase takes your versions off their old place and makes them again on top of another one. The changes are the same, but the version before is not, so each gets a new name. The old ones stay around until they are cleaned up.',
        formula: 'name = hash(content, version before, author, message)', use: 'Tidying up your own work before a review, keeping a branch up to date, joining small versions into one.',
        breaks: 'A push is refused after you tidied up. Compare the names on your machine with the ones on the server before you force anything.',
        steps: [
          (r) => {
            const n = r.int(4, 5), at = r.int(1, n - 3), k = r.int(2, 3), names = r.shuffle(L.slice(0, n + k).split(''));
            return { kind: 'trace', goal: 'Hang your wagons on the end. Tap the new train, front first.', say: `Your blue wagons hang on wagon ${names[at]}. The train has grown since, and now they are in the way.`, pic: { type: 'net', spots: [...seq(n).map((i) => ({ x: i, y: 1, t: names[i], ...(i ? {} : { under: 'front' }) })), ...seq(k).map((i) => ({ x: at + 0.6 + i, y: 0, t: names[n + i], fill: 'sky' }))], links: [...seq(n - 1).map((i) => ({ a: i, b: i + 1 })), { a: at, b: n }, ...seq(k - 1).map((i) => ({ a: n + i, b: n + i + 1 }))] }, path: seq(n + k), count: true, trail: 'sage', no: 'Another wagon comes first: the long train, then the blue ones as they were.', nudge: 'First everything on the main track.', aha: `One line instead of two. The first blue wagon now hangs on ${names[n - 1]}, no longer on ${names[at]}.` };
          },
          (r) => {
            const k = r.int(2, 3), z = r.int(0, k - 2), net = story(r, [...main(4, 2), ...seq(k).map((i) => [`u${i}`, i + 1, 1, [i ? `u${i - 1}` : 'm0']]), ['z0', z + 2, 0, [`u${z}`]]]), mine = seq(k).map((i) => net.id[`u${i}`]), F = mine[k - 1], Z = net.id.z0, M = net.id.m3;
            return { kind: 'mark', goal: `Branch ${L[F]} moves to the end of main. Which versions get new names?`, say: 'A name is made from the content and from the name of the version before.', pic: draw(net, { [F]: { fill: 'sky', under: 'yours' }, [M]: { fill: 'butter', under: 'main' }, [Z]: { fill: 'lilac', under: 'Bo' } }), touch: 'nodes', want: mine, miss: { ...Object.fromEntries(seq(4).map((i) => [net.id[`m${i}`], 'It stays where it is, so its name stays too.'])), [Z]: 'That one belongs to Bo. Nobody moves it, it stays on the old copy.' }, nudge: 'Which one gets another version before it? And the one after that?', aha: `${k} new names. ${L[Z]} still hangs on the old ${L[mine[z]]}, which your branch no longer has.` };
          },
          { kind: 'choose', from: 'Yuki, same branch', goal: 'What happened?', say: 'You pushed, I pulled. Now I have each of your versions twice, once with the old name and once with a new one.', right: 'They were rebased after Yuki had taken them', wrong: [['Git stored each of them twice by mistake', 'For Git they are different versions. The names say so.'], ['Yuki pulled twice in a row', 'The second time brings the same names, so nothing new.'], ['Both of us wrote the same changes', 'All of them, word for word? Rather not.']], nudge: 'When does a version get a new name although its content is the same?', aha: 'Move only what nobody else has. What others have taken should stay where it is.' },
          (r) => { const n = r.int(3, 9); return { kind: 'pad', from: 'Kasimir, long branch', goal: 'How many times at most does line 12 clash when I rebase?', say: `My branch has ${n} versions, and every one of them changes line 12. main has changed line 12 as well.`, unit: 'times', answer: n, traps: [[1, 'That is a merge: two ends meet once.'], [n + 1, 'The version on main is not made again. Only yours are.']], nudge: 'Your versions are put back one by one.', aha: `Up to ${n} times, once for each version. A merge would ask you once.` }; },
        ],
      },
      {
        term: 'Bisecting a history', idea: 'One old version is fine, a later one is broken. Every test in between throws out a part of the suspects. A history with branches has no plain middle, so count for each version how many suspects it would clear.',
        formula: 'about log₂ n tests for n suspects', use: 'git bisect, but also: which release, which setting, which row of data or which package makes it crash.',
        breaks: 'The search ends at a version that cannot be guilty. Test that one and the one before it once more, by hand.',
        steps: [
          (r) => {
            const f = r.int(1, 8), path = [], known = [{ 0: 'ok', 8: 'bad' }]; let lo = 0, hi = 8; while (hi - lo > 1) { const mid = (lo + hi) / 2; path.push(mid); if (mid >= f) hi = mid; else lo = mid; known.push({ ...known[known.length - 1], [mid]: mid >= f ? 'bad' : 'ok' }); }
            return { kind: 'trace', goal: 'Find the first photo with the broken vase. You get three looks.', say: 'Nine photos of one vase, in order. In the first it is whole (ok), in the last it is broken (bad).', pic: { type: 'grid', cells: [0, 3, 6].map((i) => [0, 1, 2].map((j) => String(i + j + 1))), max: 52 }, touch: seq(9).slice(1, 8), path, looks: known.map((k) => ({ labels: k, fills: Object.fromEntries(Object.entries(k).map(([i, v]) => [i, v === 'ok' ? 'sage' : 'rose'])) })), no: 'With bad luck that leaves more photos open than the one in the middle.', nudge: 'Look only between the last "ok" and the first "bad".', aha: `Photo ${f + 1}, after three looks. For a thousand photos you would need about ten.` };
          },
          (r) => {
            const n = r.int(4, 5), join = r.int(3, n - 1), net = story(r, [...main(n, 1, { [join]: ['u1'] }), ['u0', 1, 0, ['m0']], ['u1', 2, 0, ['u0']]]), k = seq(net.n).map((i) => G.reach(net, i).length), slots = seq(net.n);
            return { kind: 'fill', goal: 'Write on each version how many it clears, itself included.', say: 'If a version is fine, everything it was made from is fine too. That is where its arrows lead.', pic: draw(net, Object.fromEntries(slots.map((i) => [i, { t: '' }]))), slots, want: Object.fromEntries(slots.map((i) => [i, k[i]])), tray: seq(net.n + 1).map((i) => i + 1), reuse: true, no: 'Count all versions that its arrows lead to, each of them once, and itself.', nudge: 'Begin with the oldest one: it clears only itself.', aha: 'Where two lines join you cannot add up. What both sides share counts once.' };
          },
          (r) => {
            const net = story(r, r.pick([[...main(5, 1, { 4: ['u0'] }), ['u0', 2, 0, ['m0']]], [...main(5, 1, { 2: ['u0'], 4: ['d0'] }), ['u0', 1, 0, ['m0']], ['d0', 3, 2, ['m2']]], [...main(5, 1, { 3: ['u1'], 4: ['d1'] }), ['u0', 1, 0, ['m0']], ['u1', 2, 0, ['u0']], ['d0', 2, 2, ['m1']], ['d1', 3, 2, ['d0']]]])), n = net.n, k = seq(n).map((i) => G.reach(net, i).length), half = k.map((x) => Math.min(x, n - x)), top = Math.max(...half), best = seq(n).filter((i) => half[i] === top); if (best.length !== 1) return null; const names = r.shuffle(L.slice(0, n).split('')), last = net.id.m4;
            return { kind: 'trace', from: 'Tui, on call', goal: 'Which version do you test first?', say: `One of these ${n} brought the bug. Below each: how many are cleared if it passes. If it fails, only those are left.`, pic: draw(net, Object.fromEntries(seq(n).map((i) => [i, { t: names[i], under: `clears ${k[i]}`, ...(i === last ? { fill: 'rose' } : {}) }]))), touch: 'nodes', path: best, tempting: last, no: 'If you are unlucky, that leaves more of them than another choice.', miss: { [last]: 'That is where you saw the bug. You know the answer.' }, nudge: 'Suppose you are unlucky every time. What is left then?', aha: `${k[best[0]]} of ${n}: whether it passes or fails, close to half of them are out.` };
          },
          { kind: 'choose', from: 'Fabio, on call', goal: 'What went wrong?', say: 'Halving blames a version that only changed a comment. The test misses the bug about one time in five.', right: 'One false "fine" sent the search the wrong way', wrong: [['The comment is guilty after all', 'Comments do not run. Somebody always hopes so.'], ['Halving does not work when there are merges', 'It does. You only have to count what each version clears.'], ['There were too many versions for halving', 'Many is what it is good at. Each test takes off half.']], nudge: 'Every answer throws half away. How sure is each answer?', aha: 'Halving believes every answer. With a shaky test, run it ten times before you say "fine".' },
        ],
      },
      {
        term: 'Content addresses and Merkle trees', idea: 'Name a thing by a fingerprint of its content: same content, same name. Let the fingerprint of a folder be made from those of the things in it, and so on up to a single one. If the top ones are equal, everything below is equal.',
        formula: 'name = hash(content), parent = hash(names below)', use: 'Git objects, layers of a container, downloads from many peers, backups that skip what they have, databases that look for differences.',
        breaks: 'The same content gets different names on two machines. Look for dates, line endings, or an order that is not fixed.',
        steps: [
          (r) => {
            const leaf = r.int(7, 14), up = []; for (let i = leaf; i; ) { i = Math.floor((i - 1) / 2); up.push(i); }
            return { kind: 'mark', goal: `Somebody changed letter ${L[leaf - 7]}. Tap every lid whose seal no longer fits.`, say: 'Boxes in boxes. The seal on each lid is made from what lies right below it.', pic: { type: 'tree', nodes: seq(15).map((i) => (i < 7 ? String(i + 1) : L[i - 7])), kids: seq(15).map((i) => (i < 7 ? [2 * i + 1, 2 * i + 2] : [])) }, touch: seq(7), fixed: { [leaf]: 'rose' }, want: up, miss: Object.fromEntries(seq(7).filter((i) => !up.includes(i)).map((i) => [i, 'Nothing below that lid has changed.'])), nudge: 'Go up from the letter, lid by lid.', aha: 'Three seals, up to the top one. One look at the top tells you that something changed.' };
          },
          (r) => {
            const v = seq(4).map(() => r.int(1, 9)), a = (v[0] + v[1]) % 10, b = (v[2] + v[3]) % 10, top = (a + b) % 10; if (v[0] + v[1] < 10 && v[2] + v[3] < 10) return null; if (new Set([a, b, top]).size < 3) return null; const tray = [...new Set([a, b, top, (top + 1) % 10, (a + 9) % 10, (b + 5) % 10])].sort((p, q) => p - q);
            return { kind: 'fill', goal: 'Fill in the seals, up to the top.', say: 'A toy seal: add the two numbers right below, and keep only the last digit.', pic: { type: 'tree', nodes: ['', '', '', ...v.map(String)], kids: [[1, 2], [3, 4], [5, 6], [], [], [], []] }, slots: [1, 2, 0], want: { 0: top, 1: a, 2: b }, tray, reuse: true, no: 'Add the two numbers right below, and keep only the last digit.', nudge: 'From the bottom up. The top one needs both halves first.', aha: `The top seal is ${top}. Change any one number at the bottom, and it is another.` };
          },
          (r) => {
            const hex = '0123456789abcdef'.split(''), all = r.sample(hex.flatMap((a) => hex.slice(10).map((b) => b + a)), 10), leaf = r.int(3, 6), mid = Math.floor((leaf - 1) / 2), way = [0, mid, leaf], theirs = seq(7).map((i) => (way.includes(i) ? all[7 + way.indexOf(i)] : all[i])), at = [[1.5, 0], [0.5, 1], [2.5, 1], [0, 2], [1, 2], [2, 2], [3, 2]];
            return { kind: 'trace', from: 'Zainab, file sync', goal: 'Start at the top. Go down only where the two seals differ.', say: 'In each circle the seal on my side, below it the one on yours. The bottom row are files.', pic: { type: 'net', spots: at.map(([x, y], i) => ({ x, y, t: all[i], under: theirs[i] })), links: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].map(([a, b]) => ({ a, b })) }, touch: 'nodes', path: way, trail: 'butter', whys: ['Begin with the top one. If it were equal, you would be done.'], no: 'Those two are equal, or you have not come down that far yet.', nudge: 'Equal seals: everything below is equal too.', aha: 'Three steps down to the one file. With a million files it would be about twenty.' };
          },
          (r) => { const k = r.int(5, 10), n = 2 ** k, all = 2 * n - 1; return { kind: 'pad', from: 'Cosmo, backup', goal: 'How many seals are made anew, with the one of the file itself?', say: `${num(n)} files, each with a seal. Then one seal for each pair, for each pair of pairs, up to a single one. One file changes.`, unit: 'seals', answer: k + 1, traps: [[k, 'The seal of the file itself counts as well.'], [n, 'The other files did not change, and neither did their seals.'], [all, 'Those are all the seals there are.']], nudge: 'How often can you halve the number of files until one is left?', aha: `One for the file and ${k} above it: ${k + 1} of ${num(all)} seals.` }; },
        ],
      },
    ],
  });
})();
})();
(() => {
// Big Maps: what to do with a graph that is too large for one machine, or for one look.
(() => {
  const G = ODD.g, L = 'ABCDEFGHIJ', seq = (n) => [...Array(n).keys()], num = (n) => n.toLocaleString('en-GB');
  const draw = (net, more = {}, keep = false) => ({ type: 'net', directed: !!net.directed, spots: net.spots.map((s, i) => ({ x: s.x, y: s.y, t: L[i], ...(more[i] || {}) })), links: net.links.map((e) => (keep ? { a: e.a, b: e.b, w: e.w } : { a: e.a, b: e.b })) });
  const near = (net, i) => net.links.flatMap((e) => (e.a === i ? [e.b] : e.b === i ? [e.a] : []));
  ODD.set({
    id: 'bigmaps',
    ideas: [
      {
        term: 'Graph partitioning', idea: 'A graph that is too large for one machine is cut into parts. Each line between two parts turns into a message over the network, thousands of times slower than a look into memory. So you search for parts with few lines between them.',
        formula: 'cut = lines whose ends are on different machines', use: 'Social networks, road maps, simulations on a mesh, spreading a database by who talks to whom.',
        breaks: 'More machines make the job slower. Measure for each machine how long it works and how long it waits for messages.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 8, links: 11 }), cut = (set) => net.links.filter((e) => set.includes(e.a) !== set.includes(e.b)).length, sets = []; for (let a = 1; a < 8; a++) for (let b = a + 1; b < 8; b++) for (let c = b + 1; c < 8; c++) sets.push({ set: [0, a, b, c], k: cut([0, a, b, c]) }); sets.sort((p, q) => p.k - q.k); const [best, next] = sets; if (best.k === next.k || best.k < 2 || best.k > 3) return null; const want = best.set.slice(1);
            return { kind: 'mark', goal: 'Tap the three who ride with A, so that the fewest lines are cut.', say: 'Two buses with four seats each. A line means: they want to chat on the way.', pic: draw(net), touch: seq(8).slice(1), fixed: { 0: 'sky' }, want, miss: Object.fromEntries(seq(8).slice(1).filter((i) => !want.includes(i)).map((i) => [i, 'There is a group of four around A that cuts fewer lines.'])), nudge: 'Look for a knot of four with few lines leading out.', aha: `${best.k} lines are cut, the other ${net.links.length - best.k} stay inside a bus. No other split does as well.` };
          },
          (r) => {
            const net = G.make(r, { n: 8, links: 11 }), on = r.shuffle([1, 1, 1, 2, 2, 2, 3, 3]), between = (p, q) => net.links.filter((e) => [on[e.a], on[e.b]].sort().join() === `${p},${q}`).length, k = [between(1, 2), between(1, 3), between(2, 3)], sum = k[0] + k[1] + k[2], top = Math.max(...k); if (new Set(k).size < 2 || top > 5 || sum < 3 || sum > 9) return null; const fill = { 1: 'sky', 2: 'peach', 3: 'lilac' };
            return { kind: 'fill', goal: 'How many lines run between each two machines?', say: 'The number in a place says which machine keeps it.', pic: { type: 'group', way: 'down', share: [4, 2], pics: [draw(net, Object.fromEntries(seq(8).map((i) => [i, { t: String(on[i]), fill: fill[on[i]] }]))), { type: 'grid', touch: true, head: ['1 and 2', '1 and 3', '2 and 3'], cells: [['', '', '']], max: 46 }] }, slots: [0, 1, 2], want: { 0: k[0], 1: k[1], 2: k[2] }, tray: seq(top + 2), reuse: true, no: 'Count the lines with exactly these two numbers at their ends.', nudge: 'Lines with the same number at both ends do not count.', aha: `${sum} of ${net.links.length} lines run between machines. Along each of them, news has to travel.` };
          },
          (r) => { const k = r.pick([4, 5, 10, 20, 25, 50]), ans = 100 - 100 / k; return { kind: 'pad', from: 'Radek, social app', goal: 'How many per cent of all friendships run between machines, on average?', say: `We have ${k} machines. Where a user is stored is decided by a throw of the dice.`, unit: '%', answer: ans, traps: [[100 / k, `That is the part that stays at home: one machine in ${k}.`], [50, `Two friends, but ${k} machines they can land on.`]], nudge: 'One friend has landed. Where must the other one land to be close?', aha: `Only one friend in ${k} lands on the same machine. ${ans} per cent of the lines are cut.` }; },
          { kind: 'choose', from: 'Lotte, map team', goal: 'Why is the job still slow?', say: 'My split cuts only 3 roads. The bars show how many places each machine keeps.', pic: { type: 'bars', items: [{ n: 4, fill: 'sky' }, { n: 980, fill: 'rose' }, { n: 12, fill: 'sky' }, { n: 4, fill: 'sky' }], under: ['one', 'two', 'three', 'four'] }, right: 'One machine still does most of the work', wrong: [['Three cut roads are too many for a network', 'Three messages. The network did not even notice.'], ['Four machines are too few for this map', 'With forty, most of them would be as bored as these three.'], ['Splitting a map never makes a job faster', 'It does, as soon as the work is split as well.']], nudge: 'Look at the bars, not at the roads.', aha: 'Few lines cut, and parts of equal size. One without the other is worth little.' },
        ],
      },
      {
        term: 'Edge cut and vertex cut', idea: 'An edge cut gives each node one home and cuts lines between homes. A vertex cut gives each line one home, and copies the nodes whose lines live in several homes. Both have a price: messages along cut lines, or copies that must be kept equal.',
        formula: 'edge cut: count cut lines. vertex cut: count copies', use: 'Every system that spreads a graph over machines chooses one of the two, often without telling you.',
        breaks: 'One machine is always the last to finish. Look for the node with the most lines, and at where its lines are kept.',
        steps: [
          (r) => {
            const flip = r.chance(0.5), three = r.chance(0.5), names = r.shuffle(L.slice(0, 8).split('')), at = [[0.9, 1], [0, 0], [0, 2], [2.1, 0], [2.1, 1], [2.1, 2], [3, 0.5], [3, 1.6]], links = [[0, 1], [0, 2], [1, 2], [0, 3], [0, 5], [6, 3], [6, 4], [6, 7], [4, 7], [7, 5], ...(three ? [[0, 4]] : [])].map(([a, b]) => ({ a, b })), c = three ? 3 : 2, ends = three ? [3, 4, 5] : [3, 5];
            return { kind: 'trace', goal: 'Open one place on both banks, so that no line needs the ferry.', say: 'A river runs between the blue bank and the pink one. Every line across it needs a ferry.', pic: { type: 'net', spots: at.map(([x, y], i) => ({ x: flip ? 3 - x : x, y, t: names[i], fill: i < 3 ? 'sky' : 'peach' })), links }, touch: 'nodes', path: [0], tempting: 6, no: 'None of its lines crosses the river.', miss: { 6: 'Busy, but all of its lines stay on its own bank.', ...Object.fromEntries(ends.map((i) => [i, 'That saves one ferry. There are more lines across.'])) }, nudge: 'Look at the lines across the river. What do they share?', aha: `${c} ferries saved by one more shop. Copy the busy place instead of cutting its lines.` };
          },
          (r) => {
            const net = G.make(r, { n: 7, links: 9 }), w = net.links.map(() => r.int(1, 3)), homes = seq(7).map((i) => new Set(w.filter((_, l) => net.links[l].a === i || net.links[l].b === i)).size), deg = G.degree(net); if (new Set(homes).size < 3 || seq(7).filter((i) => deg[i] > homes[i]).length < 2) return null; net.links.forEach((e, l) => { e.w = w[l]; });
            return { kind: 'fill', goal: 'On how many machines does each place live?', say: 'The number on a line is the machine that keeps it. A place lives wherever one of its lines is kept.', pic: draw(net, Object.fromEntries(seq(7).map((i) => [i, { t: '' }])), true), slots: seq(7), want: Object.fromEntries(homes.map((h, i) => [i, h])), tray: [1, 2, 3, 4], reuse: true, no: 'Count the different numbers on its lines, not the lines.', nudge: 'Two lines with the same number need only one copy.', aha: `No line is cut. The price: ${homes.reduce((a, b) => a + b)} copies for 7 places.` };
          },
          (r) => { const F = r.int(2, 9) * 1000000, k = r.pick([20, 25, 40, 50]); return { kind: 'pad', from: 'Shira, live feed', goal: 'How many messages carry one post to all the copies?', say: `A star has ${num(F)} fans on ${k} machines. The star lives on one of them, and every other one keeps a copy of the star.`, unit: 'messages', answer: k - 1, traps: [[F, 'That was the plan without copies: one for each fan.'], [k, 'The home of the star does not write to itself.'], [F / k, 'Those are the fans on one machine. Their copy tells them.']], nudge: 'Who has to hear it from another machine?', aha: `${k - 1} messages instead of nearly ${num(F)}. Each copy tells the fans next to it.` }; },
          { kind: 'pair', from: 'Piet, data team', goal: 'Which way of splitting fits which map?', pairs: [['stars with many fans', 'keep the lines whole, copy the busy places', 'That pays when single places have a huge number of lines.'], ['road map', 'cut a few lines, copy nothing', 'That is cheap when no place has more than a few lines.'], ['separate families', 'cut nothing, one group for each machine', 'That works when no line leads from group to group.']], extra: [['copy every place to every machine', 'Then each machine holds the whole map. That did not fit.']], nudge: 'How many lines does the busiest place have in each?', aha: 'Look at the busiest place before you cut. A crossing has four roads, a star has millions.' },
        ],
      },
      {
        term: 'Message passing in rounds', idea: 'No machine sees the whole graph. In each round every node reads what its neighbours sent, updates its own value and sends a new message. Then all wait for each other, and the next round begins.',
        formula: 'read, update, send, wait', use: 'Page ranking, finding connected groups, shortest ways and graph neural networks on many machines.',
        breaks: 'The job runs for hundreds of rounds and hardly anything changes. Look for long thin chains in the graph.',
        steps: [
          (r) => {
            const net = G.until(r, () => G.make(r, { n: 9, links: 11 }), (x) => Math.max(...G.bfs(x, 0).dist) >= 3), { dist } = G.bfs(net, 0), top = Math.max(...dist);
            return { kind: 'trace', goal: 'The fire starts at A. Tap the hills, round by round.', say: 'Whoever sees a fire lights one in the next round. A line means: they see each other.', pic: draw(net, { 0: { fill: 'peach' } }), touch: seq(9).slice(1), path: seq(top).map((d) => seq(9).filter((i) => dist[i] === d + 1)), trail: 'peach', no: 'A hill nearer to the fire is still dark.', nudge: 'Finish one round before you begin the next.', aha: `${top} rounds for 9 hills. Nobody had a map, each looked only at its neighbours.` };
          },
          (r) => {
            const net = G.make(r, { n: 6, links: 7 }), v = r.sample(seq(20).map((i) => i + 1), 6), after = seq(6).map((i) => Math.min(v[i], ...near(net, i).map((j) => v[j]))), later = seq(6).map((i) => Math.min(after[i], ...near(net, i).map((j) => after[j]))), low = Math.min(...v); if (after.filter((x) => x === low).length > 4 || new Set(after).size < 3 || later.every((x, i) => x === after[i])) return null;
            return { kind: 'fill', goal: 'Below is the number each has now. Write what it has after the bell.', say: 'At the bell all call out their number. Each keeps the smallest it hears, or its own if that is smaller.', pic: draw(net, Object.fromEntries(seq(6).map((i) => [i, { t: '', under: String(v[i]) }]))), slots: seq(6), want: Object.fromEntries(after.map((x, i) => [i, x])), tray: v.slice().sort((a, b) => a - b), reuse: true, no: 'Only direct neighbours can be heard, with the numbers from before the bell.', nudge: 'Use the numbers below the circles, not the ones you have written.', aha: 'One bell, one step. In each round, news travels along one line and no farther.' };
          },
          (r) => {
            const net = G.make(r, { n: 9, links: 11 }), v = r.sample(seq(90).map((i) => i + 10), 9), s = v.indexOf(Math.min(...v)), ans = Math.max(...G.bfs(net, s).dist); if (ans < 3) return null; const traps = [[ans + 1, 'One more round only shows that nothing changes any more.'], [8, 'Only if all nine stood in one long row, with this number at the end.'], [near(net, s).length, 'Those are its neighbours. The news has to go farther than that.']].filter((t, i, all) => t[0] !== ans && all.findIndex((u) => u[0] === t[0]) === i); if (traps.length < 3) return null;
            return { kind: 'pad', from: 'Bashir, big data', goal: `After how many rounds does every place show ${v[s]}?`, say: 'In each round, every place takes the smallest number among its own and those of its neighbours.', pic: draw(net, Object.fromEntries(seq(9).map((i) => [i, { t: String(v[i]), ...(i === s ? { fill: 'butter' } : {}) }]))), unit: 'rounds', answer: ans, traps, nudge: 'Which place is the farthest from the yellow one?', aha: `${ans} rounds: as many as there are lines to the farthest place.` };
          },
          { kind: 'choose', from: 'Signe, cluster', goal: 'What shortens the job the most?', say: '30 rounds. 99 machines work for 2 seconds in each round, one works for 9. At the end of a round, all wait for all.', right: 'Give the slow one less to do', wrong: [['Make the 99 machines twice as fast', 'Then they wait for 8 seconds in each round instead of 7.'], ['Put a faster network between them', 'Nobody waits for the network here. They wait for one machine.'], ['Buy a few more machines like the 99', 'They would wait too, as long as the slow one keeps its share.']], nudge: 'How long is one round, and because of whom?', aha: '30 rounds of 9 seconds: 270. A round is as slow as its slowest machine.' },
        ],
      },
      {
        term: 'Sampling a graph', idea: 'The graph is too large to look at, so you look at a part. But how you pick decides what you see. Picking nodes, following lines and walking around at random each show another picture. Say how you picked before you say what you found.',
        use: 'Estimates on social graphs, training graph neural networks, a test graph that fits on a laptop.',
        breaks: 'A number from the sample does not match the full count. Count one small piece completely, and compare.',
        steps: [
          (r) => {
            const net = G.make(r, { n: 8, links: 11 }), deg = G.degree(net), s = deg.slice().sort((a, b) => b - a); if (s[0] === s[1]) return null; const best = deg.indexOf(s[0]);
            return { kind: 'trace', goal: 'At which place do you end up most often?', say: 'It is dark. You grab any string and follow it to one of its two ends, as a coin decides.', pic: draw(net), touch: 'nodes', path: [best], tempting: deg.indexOf(s[1]), no: 'More strings end at another place.', nudge: 'How many strings end at each place?', aha: `${s[0]} of ${net.links.length} strings end there. If you follow lines, you meet the popular ones too often.` };
          },
          (r) => {
            const net = { ...G.makeDag(r, { n: 9, links: 13, weights: [1, 9] }), directed: true }, out = (i) => net.links.filter((e) => e.a === i).sort((p, q) => p.w - q.w), start = seq(9).find((i) => out(i).length >= 3); if (start === undefined) return null; if (seq(9).some((i) => new Set(out(i).map((e) => e.w)).size < out(i).length)) return null;
            const one = out(start).slice(0, 2).map((e) => e.b), two = one.flatMap((i) => out(i).slice(0, 2).map((e) => e.b)), want = [...new Set([...one, ...two])].sort((a, b) => a - b), third = out(start)[2].b; if (want.length < 4 || want.includes(third)) return null;
            let k = 1; const names = seq(9).map((i) => (i === start ? 'A' : L[k++]));
            return { kind: 'mark', goal: 'Start at A and go two rounds. Tap every place you get to.', say: 'From each place you may take two arrows at most: the ones with the smallest numbers.', pic: draw(net, Object.fromEntries(seq(9).map((i) => [i, { t: names[i], ...(i === start ? { fill: 'butter' } : {}) }])), true), touch: seq(9).filter((i) => i !== start), want, miss: Object.fromEntries(seq(9).filter((i) => i !== start && !want.includes(i)).map((i) => [i, 'Two smaller numbers went first, or no two rounds from A lead there.'])), nudge: 'Round one: two arrows from A. Then two from each of those.', aha: `${want.length} places. Even if A had a million arrows, it could never be more than 6.` };
          },
          (r) => { const k = r.pick([3, 4, 5, 10]), s = r.int(2, 9) * 100, ans = s * k * k; return { kind: 'pad', from: 'Wanda, statistics', goal: 'About how many friendships are there in all?', say: `I picked one user in ${k} at random. Between the ones I picked there are ${num(s)} friendships.`, unit: 'friendships', answer: ans, traps: [[s * k, 'A friendship is only seen when both friends were picked.'], [s, 'Those are the ones between the users you picked.']], nudge: 'A line has two ends. How likely is it that both were picked?', aha: `Both ends have to be picked: one line in ${k * k}. So ${num(s)} × ${k * k} = ${num(ans)}.` }; },
          { kind: 'choose', from: 'Cyril, fraud team', goal: 'What do you answer?', say: 'I picked one account in a hundred at random, and found no ring of five accounts. So we have none, right?', right: 'No, whole rings hardly ever get picked', wrong: [['Right, one account in a hundred is plenty', 'For an average it is. Here all five of a ring have to be picked.'], ['Pick one in fifty, and then we can be sure', 'Twice as many, and still hardly ever all five of a ring.'], ['Samples picked at random are always wrong', 'They are fine for counting accounts. Rings are another matter.']], nudge: 'What must happen for a ring of five to show up whole?', aha: 'To find small groups, pick a few starts and look at everything around them.' },
        ],
      },
      {
        term: 'Contraction hierarchies', idea: 'Take the unimportant places off the map, one by one. Where the quickest way led through such a place, add a shortcut with the same total. A search then climbs from both ends to the important places and meets there, after a few hundred steps.',
        formula: 'shortcut(a, c) = w(a, b) + w(b, c)', use: 'Route planners for whole continents. The same bargain, work in advance for quick answers, is behind every index.',
        breaks: 'Routes come quickly and ignore what happened today. Check when the map was prepared, and what has changed since.',
        steps: [
          (r) => {
            const a = r.int(3, 9), b = r.int(3, 9), c = r.int(4, 12), d = r.int(4, 12), x = a + b; if (a === b || c + d <= x) return null;
            return { kind: 'pad', goal: 'Which number goes on the dashed line?', say: 'Nobody ever stops in B, so it leaves the big map. The dashed line has to stand in for it.', pic: { type: 'net', spots: [{ x: 0, y: 1, t: 'A' }, { x: 1, y: 0, t: 'B', fill: 'lilac', under: 'village' }, { x: 2, y: 1, t: 'C' }, { x: 1, y: 2, t: 'D' }], links: [{ a: 0, b: 1, w: a }, { a: 1, b: 2, w: b }, { a: 0, b: 2, t: '?', dash: true }, { a: 0, b: 3, w: c }, { a: 3, b: 2, w: d }] }, unit: 'min', answer: x, traps: [[c + d, 'That is the way over D. There is a quicker one.'], [a, 'That only gets you to B.'], [b, 'That is from B onwards. You start at A.']], nudge: 'It should say how long the quickest way from A to C takes.', aha: `${a} + ${b} = ${x}. B is gone from the map, and nobody gets a wrong time.` };
          },
          (r) => {
            const a = r.int(2, 9), b = r.int(2, 9), c = r.int(2, 9), d = r.int(3, 16), e = r.int(3, 16), net = { n: 4, links: [{ a: 0, b: 3, w: a }, { a: 1, b: 3, w: b }, { a: 2, b: 3, w: c }, { a: 0, b: 1, w: d }, { a: 1, b: 2, w: e }] }, rest = G.without(net, { nodes: [3] }), via = [a + b, a + c, b + c], other = [[0, 1], [0, 2], [1, 2]].map(([p, q]) => G.dijkstra(rest, p).dist[q]); if (via.some((v, i) => v === other[i])) return null;
            const right = via.map((v, i) => (v < other[i] ? v : 'none')), k = right.filter((v) => v === 'none').length; if (k < 1 || k > 2) return null; const tray = [...new Set([...via, ...other])].sort((p, q) => p - q);
            return { kind: 'fill', goal: 'Which new lines are needed? Write their minutes, or "none".', say: 'M leaves the map. A new line is only needed where the way over M was the quickest.', pic: { type: 'group', way: 'down', share: [3, 2], pics: [{ type: 'net', spots: [{ x: 0, y: 0, t: 'A' }, { x: 2, y: 0, t: 'B' }, { x: 2, y: 2, t: 'C' }, { x: 0.7, y: 1.2, t: 'M', fill: 'lilac' }], links: net.links }, { type: 'grid', touch: true, head: ['A to B', 'A to C', 'B to C'], cells: [['', '', '']], wide: 90, max: 50 }] }, slots: [0, 1, 2], want: { 0: right[0], 1: right[1], 2: right[2] }, tray: [...tray, 'none'], reuse: true, no: 'Compare the way over M with the best way that does not touch M.', nudge: 'One pair at a time: over M, or without it?', aha: 'A new line stands for a way through a place that is gone. No need, no line.' };
          },
          (r) => {
            const names = r.shuffle(L.slice(0, 6).split('')), rows = [], split = (lo, hi) => { if (hi - lo < 2) return; const m = r.int(lo + 1, hi - 1); rows.push([names[lo], names[hi], names[m]]); split(lo, m); split(m, hi); }; split(0, 5); const sorted = names.slice().sort();
            return { kind: 'trace', from: 'Bea, navigation', goal: `Drive from ${names[0]} to ${names[5]}. Tap every place on the way, both ends too.`, say: 'Each row opens up a shortcut. If there is no row for two places, a real road joins them.', pic: { type: 'group', way: 'down', share: [4, 1], pics: [{ type: 'table', cols: ['from', 'to', 'leads over'], rows: rows.length > 1 ? [rows[0], ...r.shuffle(rows.slice(1))] : rows }, { type: 'row', touch: true, items: sorted }] }, path: names.map((c) => sorted.indexOf(c)), count: true, trail: 'sage', no: 'Another place comes first. Open up the shortcut to that one.', nudge: 'Begin with the longest one. Which place does it lead over?', aha: 'One shortcut for the search, six places for the driver. Unpacking is cheap.' };
          },
          { kind: 'choose', from: 'Iker, navigation', goal: 'What do we do at noon?', say: 'The shortcuts for the whole country were made last night. At noon a bridge is closed.', right: 'Redo only the shortcuts over the bridge', wrong: [['Change only the number on the bridge itself', 'The shortcuts over it keep the old time. Cars would drive to the river.'], ['Make all shortcuts in the country again', 'Correct, and ready by the evening.'], ['Search without shortcuts until tomorrow', 'Correct as well, and a thousand times slower for everybody.']], nudge: 'Which numbers were made from the number on the bridge?', aha: 'Work done in advance makes questions quick and changes dear. Redo only what the change touches.' },
        ],
      },
    ],
  });
})();
})();
