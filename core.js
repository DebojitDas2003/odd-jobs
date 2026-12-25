// Core: the town, the level order and the pure play engine. Runs in the browser and in Node.
(function (root) {
  const STEPS = 4, FACETS = 5, TIERS = STEPS * FACETS;
  const ODD = (root.ODD = { jobs: {}, STEPS, FACETS, TIERS });

  // Ten streets, five jobs on each. `field` is only shown in the notebook, never during play.
  ODD.districts = [
    { id: 'maple', name: 'Maple Row', field: 'Finding and sorting', tint: 'lilac', jobs: { key: 'Lost Key', plates: 'Plate Stack', photo: 'Photo Line-up', coats: 'Coat Check', piles: 'Paper Piles' } },
    { id: 'cross', name: 'Crosstown', field: 'Graphs', tint: 'sky', jobs: { route: 'Delivery Run', cable: 'Power Lines', pipes: 'Burst Pipe', morning: 'Morning Rush', dogs: 'Barking Dogs' } },
    { id: 'market', name: 'Market Square', field: 'Best choices', tint: 'peach', jobs: { bag: 'Day Pack', change: 'Exact Change', booth: 'Booking Desk', stones: 'Stepping Stones', typo: 'Sign Repair' } },
    { id: 'kitchen', name: 'Old Kitchen', field: 'Operating systems', tint: 'rose', jobs: { counter: 'Small Counter', onecook: 'One Cook', spoons: 'Shared Spoons', till: 'Two Clerks', parking: 'Parking Lot' } },
    { id: 'post', name: 'Post Office', field: 'Networking and information', tint: 'butter', jobs: { letters: 'Torn Letters', ramp: 'On-Ramp', postcodes: 'Sorting Office', dots: 'Odd Dot', guess: 'Who Is It' } },
    { id: 'library', name: 'Library', field: 'Databases', tint: 'sage', jobs: { cards: 'Card Drawer', guests: 'Guest Lists', address: 'Address Book', powercut: 'Power Cut', bouncer: 'Door Checks' } },
    { id: 'hall', name: 'City Hall', field: 'System design', tint: 'sky', jobs: { tills: 'Checkout Rush', copies: 'Spare Keys', ring: 'Round Table', line: 'Sandwich Line', fuse: 'Plan B' } },
    { id: 'shop', name: 'Workshop', field: 'Software design and security', tint: 'lilac', jobs: { rooms: 'Office Move', domino: 'Dominoes', vending: 'Vending Machine', switches: 'Light Switches', locks: 'Lock Shop' } },
    { id: 'garden', name: 'The Gardens', field: 'Growth, trees and chance', tint: 'sage', jobs: { growth: 'Big Party', boxes: 'Moving Day', hedge: 'Hedge Trim', maze: 'Garden Maze', fair: 'Fairground' } },
    { id: 'news', name: 'Newsroom', field: 'Running it for real', tint: 'peach', jobs: { detective: 'House Detective', slips: 'Order Slips', newsstand: 'Newsstand', tuner: 'Radio Tuner', mailbags: 'Mail Bags' } },
  ];
  // Across the river: fifty places where somebody has a problem and rings. Written in calls/, played by calls.js.
  ODD.quarters = [
    { id: 'airport', name: 'Airport', field: 'When it breaks', tint: 'sky', jobs: { tower: 'Control Tower', baggage: 'Baggage Hall', gate: 'Gate 12', lostbags: 'Lost Luggage', runway: 'Runway Crew' } },
    { id: 'clinic', name: 'Night Clinic', field: 'Finding the cause', tint: 'sage', jobs: { triage: 'Front Desk', xray: 'X-ray Room', pharmacy: 'Pharmacy', ward: 'Ward Nine', lab: 'Test Lab' } },
    { id: 'theatre', name: 'Theatre', field: 'Shipping changes', tint: 'rose', jobs: { rehearsal: 'Rehearsal', script: 'Script Desk', wings: 'The Wings', boxoffice: 'Box Office', props: 'Prop Store' } },
    { id: 'harbour', name: 'Harbour', field: 'Moving things about', tint: 'sky', jobs: { cranes: 'The Cranes', customs: 'Customs Shed', ferry: 'Ferry Dock', lighthouse: 'Lighthouse', shipyard: 'Shipyard' } },
    { id: 'museum', name: 'Museum', field: 'Keeping data', tint: 'butter', jobs: { archive: 'The Archive', catalogue: 'Catalogue', loans: 'Loans Desk', restorer: 'Restoration', gallery: 'Gallery Shop' } },
    { id: 'hotel', name: 'Grand Hotel', field: 'Designing services', tint: 'peach', jobs: { reception: 'Reception', roomservice: 'Room Service', keydesk: 'Key Desk', housekeeping: 'Housekeeping', lifts: 'The Lifts' } },
    { id: 'festival', name: 'Festival', field: 'Sizing things', tint: 'lilac', jobs: { gates: 'Festival Gates', generators: 'Generators', mainstage: 'Main Stage', foodcourt: 'Food Court', campsite: 'Campsite' } },
    { id: 'bank', name: 'Bank', field: 'Keeping it safe', tint: 'sage', jobs: { vault: 'The Vault', teller: 'Bank Counter', idcheck: 'ID Check', records: 'Records Room', alarms: 'Alarm Room' } },
    { id: 'garage', name: 'Garage', field: 'Writing it well', tint: 'peach', jobs: { workbench: 'Workbench', engine: 'Engine Bay', bikes: 'Bike Stand', parts: 'Parts Counter', testdrive: 'Test Drive' } },
    { id: 'camp', name: 'Mountain Camp', field: 'Judgement and people', tint: 'lilac', jobs: { basecamp: 'Base Camp', maptent: 'Map Tent', radiohut: 'Radio Hut', ropes: 'Rope Team', summit: 'Summit Push' } },
  ];
  ODD.info = {};
  for (const [side, list] of [['jobs', ODD.districts], ['calls', ODD.quarters]]) for (const d of list) for (const id in d.jobs) ODD.info[id] = { id, name: d.jobs[id], district: d, side };

  // The order in which jobs first turn up. Neighbours are always from different streets.
  ODD.intro = ['key', 'cable', 'change', 'dots', 'onecook', 'route', 'bag', 'switches', 'photo', 'bouncer',
    'counter', 'domino', 'guess', 'plates', 'tills', 'morning', 'cards', 'boxes', 'line', 'coats',
    'locks', 'booth', 'letters', 'dogs', 'powercut', 'maze', 'till', 'fuse', 'stones', 'detective',
    'hedge', 'spoons', 'rooms', 'piles', 'growth', 'guests', 'ramp', 'vending', 'copies', 'slips',
    'typo', 'parking', 'fair', 'address', 'pipes', 'newsstand', 'postcodes', 'ring', 'tuner', 'mailbags'];
  ODD.introCalls = ['tower', 'lab', 'gates', 'wings', 'workbench', 'keydesk', 'archive', 'cranes', 'summit', 'vault',
    'basecamp', 'baggage', 'foodcourt', 'loans', 'engine', 'rehearsal', 'triage', 'reception', 'idcheck', 'lighthouse',
    'bikes', 'gallery', 'ward', 'lifts', 'script', 'runway', 'teller', 'generators', 'maptent', 'customs',
    'xray', 'boxoffice', 'restorer', 'testdrive', 'roomservice', 'radiohut', 'gate', 'mainstage', 'shipyard', 'records',
    'parts', 'housekeeping', 'pharmacy', 'props', 'lostbags', 'catalogue', 'campsite', 'ropes', 'alarms', 'ferry'];
  // The two halves of the game, a thousand levels each.
  ODD.sides = { jobs: { name: 'Jobs', one: 'Job', streets: ODD.districts, intro: ODD.intro }, calls: { name: 'Calls', one: 'Call', streets: ODD.quarters, intro: ODD.introCalls } };

  // More parts of town come from sides.js.
  ODD.addSide = (side, { name, one }, streets, intro) => { ODD.sides[side] = { name, one, streets, intro }; for (const d of streets) for (const id in d.jobs) ODD.info[id] = { id, name: d.jobs[id], district: d, side }; };
  ODD.fileOf = (id) => { const { side } = ODD.info[id]; return `${side === 'jobs' || side === 'calls' ? side : `sets/${side}`}/${id}.js`; };

  ODD.job = (def) => { ODD.jobs[def.id] = def; };

  // Seeded random numbers, so level 412 is the same level for everyone, always.
  ODD.rng = (seedText) => {
    let h = 1779033703 ^ seedText.length;
    for (let i = 0; i < seedText.length; i++) { h = Math.imul(h ^ seedText.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
    let a = h >>> 0;
    const r = () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    r.int = (lo, hi) => lo + Math.floor(r() * (hi - lo + 1));
    r.pick = (list) => list[Math.floor(r() * list.length)];
    r.chance = (p) => r() < p;
    r.shuffle = (list) => { const a2 = list.slice(); for (let i = a2.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a2[i], a2[j]] = [a2[j], a2[i]]; } return a2; };
    r.sample = (list, n) => r.shuffle(list).slice(0, n);
    return r;
  };

  // Tier 0..19 is facet 0..4 times step 0..3. `attempt` re-rolls jobs that hide something.
  ODD.level = (id, tier, attempt = 0) => {
    const job = ODD.jobs[id], facet = Math.floor(tier / STEPS), step = tier % STEPS;
    const level = job.make(ODD.rng(`${id}/${tier}/${job.hidden ? attempt : 0}`), facet, step);
    level.facet = facet; level.step = step;
    return level;
  };

  const words = (v, level, state) => (typeof v === 'function' ? v(level, state) : v ?? '');
  ODD.goal = (id, level) => words(ODD.jobs[id].goal, level);
  ODD.facetText = (id, level, key, state) => words(ODD.jobs[id].facets[level.facet][key], level, state);

  // Plays a list of moves through the pure rules. Returns every state on the way.
  ODD.runLevel = (job, level, actions) => {
    const states = [job.init(level)];
    for (const action of actions) {
      const now = states[states.length - 1];
      if (job.status(level, now).over) break;
      const next = job.act(level, now, action);
      if (next !== now) states.push(next);
    }
    const last = states[states.length - 1];
    return { states, last, status: job.status(level, last) };
  };
  ODD.run = (id, level, actions) => ODD.runLevel(ODD.jobs[id], level, actions);

  // 1,000 slots. Each job comes back after a growing gap, and never twice within three slots.
  ODD.schedule = (intro = ODD.intro) => {
    const total = intro.length * TIERS, out = [], live = [];
    let fresh = 0;
    const GAPS = [4, 9, 16];
    const introAt = (n) => (n < 6 ? n : Math.round(6 + (n - 6) * 15.2));
    for (let slot = 0; slot < total; slot++) {
      if (fresh < intro.length && slot >= introAt(fresh)) {
        live.push({ id: intro[fresh++], tier: 0, due: 0, last: -9 });
        const job = live[live.length - 1];
        out.push({ id: job.id, tier: job.tier++ }); job.last = slot; job.due = slot + GAPS[0];
        continue;
      }
      let best = null, bestScore = -Infinity;
      for (const job of live) {
        if (job.tier >= TIERS) continue;
        const rest = slot - job.last;
        // Late jobs come first; jobs with many levels left get a push so that nothing piles up at the end.
        const score = (slot - job.due) + (TIERS - job.tier) * 1.5 - (rest < 3 ? 1000 * (3 - rest) : 0);
        if (score > bestScore) { bestScore = score; best = job; }
      }
      out.push({ id: best.id, tier: best.tier++ });
      best.last = slot; best.due = slot + (best.tier % STEPS ? GAPS[best.tier % STEPS - 1] : 24);
    }
    return out;
  };

  // A small town plan: places on a loose grid joined by roads that never cross or brush past a third place.
  // Returns { spots: [{x, y}], links: [{a, b, len}] }, always joined up. `links` is how many roads to aim for.
  ODD.plan = (rng, { n, links = n + 2, cols = 3, x = 44, y = 44, w = 272, h = 370, jitter = 0.5 }) => {
    const rows = Math.ceil(n / cols), cw = cols > 1 ? w / (cols - 1) : 0, ch = rows > 1 ? h / (rows - 1) : 0;
    const cells = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.push([c, r]);
    const near = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
    const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    const cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
    for (let round = 0; ; round++) {
      const drop = new Set(rng.sample(cells.map((_, i) => i), cells.length - n));
      const spots = cells.filter((_, i) => !drop.has(i)).map(([c, r]) => ({ x: Math.round(Math.min(x + w, Math.max(x, x + c * cw + (rng() - 0.5) * cw * jitter))), y: Math.round(Math.min(y + h, Math.max(y, y + r * ch + (rng() - 0.5) * ch * jitter))) }));
      if (round < 60 && spots.some((p, i) => spots.some((q, j) => j > i && Math.hypot(p.x - q.x, p.y - q.y) < 72))) continue;
      const pairs = []; spots.forEach((p, a) => spots.forEach((q, b) => { if (b > a) pairs.push({ a, b, len: Math.hypot(p.x - q.x, p.y - q.y) }); }));
      pairs.sort((p, q) => p.len - q.len);
      const kept = [];
      for (const l of pairs) {
        const A = spots[l.a], B = spots[l.b];
        if (l.len > 215 || spots.some((p, i) => i !== l.a && i !== l.b && near(p, A, B) < 34)) continue;
        if (kept.some((k) => cross(A, B, spots[k.a], spots[k.b]))) continue;
        kept.push(l);
      }
      const joined = (list) => { const g = spots.map((_, i) => i), f = (i) => (g[i] === i ? i : (g[i] = f(g[i]))); list.forEach((l) => { g[f(l.a)] = f(l.b); }); return spots.every((_, i) => f(i) === f(0)); };
      if (!joined(kept) && round < 200) continue;
      let out = kept;
      for (const l of rng.shuffle(kept)) { if (out.length <= links) break; const less = out.filter((k) => k !== l); if (joined(less)) out = less; }
      return { spots, links: out.map((l) => ({ a: l.a, b: l.b, len: Math.round(l.len) })) };
    }
  };

  // Words that would give the game away. The checkers fail any play text that uses one.
  ODD.banned = ['algorithm', 'binary', 'graph', 'node', 'edge', 'cache', 'caching', 'queue', 'stack overflow', 'hash', 'array', 'database', 'server', 'packet', 'index',
    'recursion', 'recursive', 'heap', 'tree', 'pointer', 'memory', 'thread', 'mutex', 'deadlock', 'latency', 'bandwidth', 'throughput', 'shard', 'replica', 'quorum', 'boolean', 'variable',
    'function', 'loop', 'compute', 'computer', 'software', 'code', 'coding', 'program', 'data', 'query', 'sql', 'api', 'lesson', 'learn', 'study', 'quiz', 'theory', 'concept', 'exercise', 'student', 'optimal', 'optimise', 'optimize', 'greedy', 'dynamic'];
  // At an engineer's desk the trade's own words are fine; only the ones that smell of school are not.
  const SCHOOL = new Set(['lesson', 'learn', 'study', 'quiz', 'theory', 'concept', 'exercise', 'student', 'greedy']);
  // In a told story these are plain words again: a queue at the door, a tree in the yard.
  const PLAIN = new Set(['queue', 'tree', 'edge', 'memory', 'thread', 'loop', 'program', 'function']);
  ODD.leaks = (text, level) => ODD.banned.filter((w) => (level?.desk ? SCHOOL.has(w) : !level?.kind || !PLAIN.has(w))).filter((w) => new RegExp(`\\b${w}(s|es)?\\b`, 'i').test(String(text)));

  if (typeof module !== 'undefined') module.exports = ODD;
})(typeof globalThis !== 'undefined' ? globalThis : this);
