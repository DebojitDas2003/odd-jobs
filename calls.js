// Calls: somebody has a problem and you decide. The situations are written in calls/<id>.js.
// The six ways to play one (pick, size, clues, order, flaw, plan) live here and run on the same engine as the jobs.
(function (root) {
  const { ODD } = root;
  ODD.places = {};
  ODD.num = (n) => (Math.round(n * 100) / 100).toLocaleString('en-US');
  const said = (x, v) => (typeof x === 'function' ? x(v) : x);
  const range = (n) => [...Array(n).keys()];
  const turns = (n) => (n ? `${n} wrong ${n === 1 ? 'turn' : 'turns'}` : 'No wrong turns');
  const pay = (lost) => Math.max(1, 3 - lost);

  // ---- rules ------------------------------------------------------------------------------------
  // Pick: one or more moments, each with one best choice. A poor choice shows what it causes and costs a coin.
  const pick = {
    make: (c, v, rng) => ({
      beats: (c.beats || [c]).map((b) => ({ say: said(b.say, v), options: rng.shuffle(b.options.map((o) => ({ t: said(o.t, v), then: said(o.then, v) ?? '', cost: o.best ? 0 : o.cost || 1, best: !!o.best, tempting: !!o.tempting }))) })),
    }),
    init: () => ({ beat: 0, wrong: [], lost: 0, right: null }),
    act(l, s, a) {
      const o = l.beats[s.beat].options[a]; if (!o || s.right !== null || s.wrong.includes(a)) return s;
      if (!o.best) return { ...s, wrong: [...s.wrong, a], lost: s.lost + o.cost };
      return s.beat < l.beats.length - 1 ? { ...s, beat: s.beat + 1, wrong: [] } : { ...s, right: a };
    },
    status: (l, s) => ({ over: s.right !== null, won: s.right !== null, tips: pay(s.lost), text: l.beats.length > 1 ? `Moment ${s.beat + 1} of ${l.beats.length}` : turns(s.wrong.length) }),
    hint: (l, s) => l.beats.slice(s.beat).map((b) => b.options.findIndex((o) => o.best)),
    solve: (l, s) => (s.lost ? null : pick.hint(l, s)),
    naive: (l) => l.beats.flatMap((b) => { const t = b.options.findIndex((o) => o.tempting), w = t >= 0 ? t : b.options.findIndex((o) => !o.best); return [w, b.options.findIndex((o) => o.best)]; }),
  };

  // Size: a sum you can do in your head. The other numbers are the ones people really get.
  const size = {
    ...pick,
    make(c, v0, rng) {
      for (let round = 0; ; round++) {
        const v = round && c.vary ? c.vary(rng) : v0, right = c.answer(v);
        const all = [{ n: right, then: said(c.work, v), cost: 0, best: true }, ...c.traps.map((t, i) => ({ n: t.n(v), then: said(t.then, v), cost: t.cost || 1, best: false, tempting: i === 0 }))];
        const clear = all.every((a, i) => Number.isFinite(a.n) && all.every((b, j) => j <= i || Math.abs(a.n - b.n) > 0.12 * Math.max(Math.abs(a.n), Math.abs(b.n))));
        if (!clear && round < 80) continue;
        if (!clear) throw new Error('the numbers are too close together');
        all.sort((a, b) => a.n - b.n);
        return { grid: true, unit: said(c.unit, v) ?? '', beats: [{ say: said(c.say, v), options: all.map((o) => ({ ...o, t: ODD.num(o.n), tempting: !!o.tempting })) }] };
      }
    },
  };

  // Clues: each check costs time and rules some causes out. The board gives the least helpful answer that is still
  // consistent, so luck never pays: only checks that split what is left do.
  const after = (check, left, yes) => left.filter((i) => !(yes ? check.no : check.yes).includes(i));
  const answers = (check, left) => [true, false].filter((yes) => left.some((i) => !(yes ? check.no : check.yes).includes(i)));
  const need = (checks, left, memo = new Map()) => { // least time that always pins it down
    if (left.length <= 1) return 0;
    const key = left.join(); if (memo.has(key)) return memo.get(key);
    let best = Infinity; memo.set(key, Infinity);
    for (const c of checks) {
      const parts = answers(c, left).map((yes) => after(c, left, yes)); if (parts.some((p) => p.length === left.length)) continue;
      best = Math.min(best, c.cost + Math.max(...parts.map((p) => need(checks, p, memo))));
    }
    memo.set(key, best); return best;
  };
  const clues = {
    make(c, v, rng) {
      const l = { say: said(c.say, v), unit: c.unit || 'min', side: rng.int(0, 1), suspects: c.suspects, checks: c.checks.map((k) => ({ t: said(k.t, v), cost: k.mins, y: k.y, n: k.n, yes: k.yes || [], no: k.no || [] })) };
      l.par = need(l.checks, range(l.suspects.length)); return l;
    },
    init: (l) => ({ left: range(l.suspects.length), seen: {}, spent: 0, named: null, other: null }),
    act(l, s, a) {
      if (s.named !== null) return s;
      if (a?.who !== undefined) {
        if (!l.suspects[a.who]) return s;
        const others = s.left.filter((i) => i !== a.who);
        return { ...s, named: a.who, other: others.length ? others[(a.who + l.side) % others.length] : null };
      }
      const c = l.checks[a]; if (!c || s.seen[a] !== undefined) return s;
      const memo = new Map(), worst = answers(c, s.left).map((yes) => ({ yes, left: after(c, s.left, yes) })).sort((p, q) => need(l.checks, q.left, memo) - need(l.checks, p.left, memo) || q.left.length - p.left.length || (p.yes === !!l.side ? -1 : 1))[0];
      return { ...s, seen: { ...s.seen, [a]: worst.yes }, left: worst.left, spent: s.spent + c.cost };
    },
    status(l, s) {
      const won = s.named !== null && s.other === null, soon = s.spent + (won ? 0 : need(l.checks, s.left));
      return { over: s.named !== null, won, tips: s.named !== null && !won ? 0 : soon <= l.par ? 3 : soon <= l.par * 1.5 ? 2 : 1, text: `${s.spent} ${l.unit} spent${s.named !== null ? `, best is ${l.par}` : ''}`, // the best is told afterwards, or it would give the game away
        why: s.other === null ? '' : s.left.includes(s.named) ? `Not proved yet. It could still be: ${l.suspects[s.other].toLowerCase()}.` : `That one was already ruled out. Still open: ${l.suspects[s.other].toLowerCase()}.` };
    },
    solve: (l, s) => (s.named !== null || s.spent + need(l.checks, s.left) > l.par ? null : clues.hint(l, s)),
    hint(l, s) {
      const moves = [], memo = new Map();
      while (s.left.length > 1) {
        const go = range(l.checks.length).filter((i) => s.seen[i] === undefined).map((i) => { const c = l.checks[i], parts = answers(c, s.left).map((yes) => after(c, s.left, yes)); return { i, cost: parts.some((p) => p.length === s.left.length) ? Infinity : c.cost + Math.max(...parts.map((p) => need(l.checks, p, memo))) }; }).sort((p, q) => p.cost - q.cost)[0];
        if (!go || go.cost === Infinity) return null;
        moves.push(go.i); s = clues.act(l, s, go.i);
      }
      return [...moves, { who: s.left[0] }];
    },
    naive(l) { const moves = []; let s = clues.init(l); for (let i = 0; i < l.checks.length && s.left.length > 1; i++) { moves.push(i); s = clues.act(l, s, i); } return [...moves, { who: s.left[0] }]; },
  };

  // Order: some steps must wait for others, and some should not be done at all.
  const order = {
    make(c, v, rng) {
      const n = c.steps.length, obeys = (list) => { const got = new Set(); return list.every((i) => { const s = c.steps[i]; if (s.never || (s.after || []).some((j) => !got.has(j))) return false; got.add(i); return true; }); };
      let show; do show = rng.shuffle(range(n)); while (obeys(show));
      const to = (i) => show.indexOf(i);
      return { say: said(c.say, v), steps: show.map((i) => ({ t: said(c.steps[i].t, v), after: (c.steps[i].after || []).map(to), why: said(c.steps[i].why, v) ?? '', never: !!c.steps[i].never })), obvious: c.obvious.map(to) };
    },
    init: () => ({ done: [], miss: null, tried: [], lost: 0 }),
    act(l, s, a) {
      const step = l.steps[a]; if (!step || s.done.includes(a) || s.miss === a || (step.never && s.tried.includes(a))) return s;
      if (step.never || step.after.some((i) => !s.done.includes(i))) return { ...s, miss: a, tried: [...s.tried, a], lost: s.lost + 1 };
      return { ...s, done: [...s.done, a], miss: null };
    },
    status(l, s) { const all = l.steps.filter((x) => !x.never).length, over = s.done.length === all; return { over, won: over, tips: pay(s.lost), text: `${s.done.length} of ${all} in place` }; },
    solve: (l, s) => (s.lost ? null : order.hint(l, s)),
    hint(l, s) {
      const moves = [], got = new Set(s.done);
      for (;;) { const i = l.steps.findIndex((x, j) => !got.has(j) && !x.never && x.after.every((k) => got.has(k))); if (i < 0) return moves; moves.push(i); got.add(i); }
    },
    naive(l) { const s = [...l.obvious]; let at = order.init(l); const moves = []; for (const a of s) { moves.push(a); at = order.act(l, at, a); } for (let k = 0; k < 40 && !order.status(l, at).over; k++) { const i = order.hint(l, at)[0]; moves.push(i); at = order.act(l, at, i); } return moves; },
  };

  // Flaw: a small plan with one weak part. Tap it.
  const flaw = {
    make: (c, v) => ({ say: said(c.say, v), parts: c.parts.map((p) => ({ t: said(p.t, v), art: p.art, at: p.at, why: said(p.why, v) })), links: c.links, weak: c.weak, tempting: c.tempting }),
    init: () => ({ wrong: [], right: null }),
    act: (l, s, a) => (!l.parts[a] || s.right !== null || s.wrong.includes(a) ? s : a === l.weak ? { ...s, right: a } : { ...s, wrong: [...s.wrong, a] }),
    status: (l, s) => ({ over: s.right !== null, won: s.right !== null, tips: pay(s.wrong.length), text: turns(s.wrong.length) }),
    hint: (l) => [l.weak],
    solve: (l, s) => (s.wrong.length ? null : [l.weak]),
    naive: (l) => [l.tempting, l.weak],
  };

  // Plan: reach every target for the least money or time.
  const money = (l, n) => (/^[^a-z]$/i.test(l.unit) ? `${l.unit}${ODD.num(n)}` : `${ODD.num(n)} ${n === 1 ? l.unit.replace(/^([a-z]{3,}[^s])s\b/, '$1') : l.unit}`);
  const total = (l, on) => on.reduce((t, i) => t + l.items[i].cost, 0);
  const have = (l, on, id) => on.reduce((t, i) => t + (l.items[i].gives[id] || 0), 0);
  const short = (l, on) => l.needs.find((n) => have(l, on, n.id) < n.want) || null;
  const plan = {
    make(c, v) {
      const l = { say: said(c.say, v), unit: c.unit, button: c.button || 'Go', needs: c.needs, items: c.items.map((i) => ({ t: said(i.t, v), cost: i.cost, gives: i.gives || {} })), obvious: c.obvious };
      l.par = Infinity;
      for (let m = 0; m < 1 << l.items.length; m++) { const on = range(l.items.length).filter((i) => m >> i & 1); if (!short(l, on) && total(l, on) < l.par) { l.par = total(l, on); l.best = on; } }
      return l;
    },
    init: () => ({ on: [], lost: 0, done: false, missed: null }),
    act(l, s, a) {
      if (s.done) return s;
      if (a === 'go') { if (!s.on.length || s.missed) return s; const m = short(l, s.on); return m ? { ...s, lost: s.lost + 1, missed: m.id } : { ...s, done: true }; }
      if (!l.items[a]) return s;
      return { ...s, missed: null, on: s.on.includes(a) ? s.on.filter((i) => i !== a) : [...s.on, a] };
    },
    status(l, s) { const t = total(l, s.on), extra = s.done ? (t > l.par) + (t > l.par * 1.25) : 0; return { over: s.done, won: s.done, tips: pay(s.lost + extra), text: `${money(l, t)}${s.done ? `, best is ${money(l, l.par)}` : ''}` }; },
    hint: (l, s) => [...s.on.filter((i) => !l.best.includes(i)), ...l.best.filter((i) => !s.on.includes(i)), 'go'],
    solve: (l, s) => (s.lost ? null : plan.hint(l, s)),
    naive(l) { const on = l.obvious, ok = !short(l, on); return ok ? [...on, 'go'] : [...on, 'go', ...on.filter((i) => !l.best.includes(i)), ...l.best.filter((i) => !on.includes(i)), 'go']; },
  };

  const KINDS = (ODD.kinds = { pick, size, clues, order, flaw, plan });

  // ---- drawing ----------------------------------------------------------------------------------
  // The largest text that fits a box.
  const fit = (K, x, y, str, { w, h, size: big = 17, weight = 500, fill = 'on' }) => {
    for (let s = big; ; s--) { const n = K.text(x, y, str, { size: s, weight, fill, w, lines: Math.max(1, Math.floor(h / (s * 1.12))) }); if (+n.getAttribute('font-size') === s || s <= 13) return n; }
  };
  // Kinds with many cards get a shorter bubble, so that the cards have room.
  const TOP = 164, LOW = 132, END = 450;
  function scene(K, stage, l, top = TOP) {
    const deep = top - 22, up = top < TOP ? 5 : 0, bubble = K.g(221, 11 + deep / 2), text = K.g(); stage.append(K.circle(46, 50 - up, 38 - up, l.desk ? 'sky' : 'peach'), K.person(l.who, 46, 53 - up, 70 - up), K.art(l.art, 73, 76 - up, 32), K.text(47, 116 - up * 2, l.from, { size: 14, weight: 600, fill: 'ink', w: 88, lines: 3 }), bubble);
    bubble.append(K.path(`M-128 ${31 - deep / 2}-140 ${39 - deep / 2}-128 ${47 - deep / 2}Z`, 'paper'), K.rect(-129, -deep / 2, 258, deep, 'paper', 18), text);
    let now = '';
    return (str) => { if (str === now) return false; now = str; K.clear(text); text.append(fit(K, 0, 1, str, { w: 234, h: deep - 14 })); return true; };
  }
  // A card with free text in it. `slot` is the room it may use, the shade under it included.
  function card(K, stage, [x, y, w, h], onTap, label) {
    const t = K.tile({ x: x + w / 2, y: y + (h - 4) / 2, w, h: h - 4, r: Math.min(14, h / 3) }); stage.append(t);
    if (onTap) K.tap(t, onTap, label);
    t.mid = [x + w / 2, y + (h - 4) / 2];
    t.show = (text, { fill = 'paper', big = 17, weight = 500, mark, faint, left = 0, extra = [] } = {}) => {
      t.set({ fill, mark }); t.style.opacity = faint ? 0.5 : 1;
      t.firstChild.append(fit(K, left / 2, 0, text, { w: w - 26 - left, h: h - 14, size: big, weight }), ...extra); return t;
    };
    return t;
  }
  const rows = (n, gap = 9, from = TOP) => { const h = Math.min(92, (END - from - gap * (n - 1)) / n), top = from + (END - from - h * n - gap * (n - 1)) / 2; return range(n).map((i) => [12, top + i * (h + gap), 336, h]); };

  const VIEWS = {
    pick(K, stage, l, act) {
      const tell = scene(K, stage, l), zone = K.g(); stage.append(zone); let cards = [], shown = -1;
      const lay = (n) => (l.grid ? range(n).map((i) => [12 + (i % 2) * 172, TOP + Math.floor(i / 2) * 146, 164, 138]) : rows(n));
      const build = (b) => { K.clear(zone); shown = b; cards = l.beats[b].options.map((o, i) => card(K, zone, lay(l.beats[b].options.length)[i], () => act(i), l.unit ? `${o.t} ${l.unit}` : o.t)); };
      const paint = (s) => {
        if (shown !== s.beat) build(s.beat); tell(l.beats[s.beat].say);
        l.beats[s.beat].options.forEach((o, i) => {
          const bad = s.wrong.includes(i), good = s.right === i;
          if (bad || good) return cards[i].show(o.then || o.t, { fill: good ? 'sage' : 'rose', big: 16, mark: good ? 'pick' : undefined });
          if (l.grid) { cards[i].show('', { faint: s.right !== null }); cards[i].firstChild.append(fit(K, 0, l.unit ? -12 : 0, o.t, { w: 144, h: 50, size: 34, weight: 700 }), l.unit ? K.text(0, 26, l.unit, { size: 16, weight: 500, fill: 'on', w: 144, lines: 2 }) : ''); return null; }
          return cards[i].show(o.t, { faint: s.right !== null });
        });
      };
      return {
        async draw(s, prev, a) {
          if (!prev) { shown = -1; return paint(s); }
          if (s.beat !== prev.beat) { K.sfx('good'); cards[a].show(l.beats[prev.beat].options[a].t, { fill: 'sage', mark: 'pick' }); await cards[a].pop(); await K.wait(260); paint(s); return zone.enter(); }
          paint(s); K.sfx(s.right === null ? 'no' : 'good'); return s.right === null ? cards[a].shake() : cards[a].pop();
        },
        where: (s, a) => { const o = lay(l.beats[s.beat].options.length)[a]; return [{ tap: [o[0] + o[2] / 2, o[1] + o[3] / 2 - 2] }]; },
      };
    },

    clues(K, stage, l, act) {
      scene(K, stage, l, LOW)(l.say);
      const n = l.checks.length, deep = Math.ceil(n / 2), m = l.suspects.length, low = 82, ch = (END - LOW - low - 30 - 6 * deep) / deep;
      const box = (i) => [12 + (i % 2) * 171, LOW + Math.floor(i / 2) * (ch + 6), 165, ch], sw = (336 - (m - 1) * 6) / m, seat = (i) => [12 + i * (sw + 6), END - low, sw, low];
      const checks = l.checks.map((c, i) => card(K, stage, box(i), () => act(i), `${c.t}, ${c.cost} ${l.unit}`));
      stage.append(K.text(180, END - low - 15, 'What is it?', { size: 15, weight: 600, fill: 'soft' }));
      const people = l.suspects.map((t, i) => card(K, stage, seat(i), () => act({ who: i }), t));
      const paint = (s) => {
        l.checks.forEach((c, i) => {
          if (s.seen[i] !== undefined) { checks[i].show(s.seen[i] ? c.y : c.n, { fill: 'butter', big: 16 }); return; }
          checks[i].set({ fill: 'paper', mark: undefined });
          checks[i].firstChild.append(fit(K, 0, -9, c.t, { w: 145, h: ch - 32, size: 16 }), K.text(0, ch / 2 - 15, `${c.cost} ${l.unit}`, { size: 13, weight: 600, fill: 'on' }));
        });
        l.suspects.forEach((t, i) => {
          const out = !s.left.includes(i), hit = s.named === i;
          people[i].set({ fill: hit ? (s.other === null ? 'sage' : 'rose') : out ? 'paper' : 'lilac', mark: hit ? 'pick' : undefined }); people[i].style.opacity = out && !hit ? 0.45 : 1;
          people[i].firstChild.append(fit(K, 0, 0, t, { w: sw - 10, h: low - 14, size: 16, weight: 600 }));
          if (out && !hit) people[i].firstChild.append(K.line(-sw / 2 + 10, low / 2 - 12, sw / 2 - 10, -low / 2 + 10, 'rose-d', 3));
        });
      };
      return {
        async draw(s, prev, a) { paint(s); if (!prev) return; if (a.who !== undefined) { K.sfx(s.other === null ? 'good' : 'no'); await (s.other === null ? people[a.who].pop() : people[a.who].shake()); } else { K.sfx('place'); await checks[a].pop(200); } },
        where: (s, a) => { const o = a.who !== undefined ? seat(a.who) : box(a); return [{ tap: [o[0] + o[2] / 2, o[1] + o[3] / 2 - 2] }]; },
      };
    },

    order(K, stage, l, act) {
      scene(K, stage, l, LOW)(l.say);
      const slots = rows(l.steps.length, 7, LOW), cards = l.steps.map((x, i) => card(K, stage, slots[i], () => act(i), x.t));
      const paint = (s) => l.steps.forEach((x, i) => {
        const at = s.done.indexOf(i), miss = s.miss === i, dropped = x.never && s.tried.includes(i), h = slots[i][3];
        const badge = [K.circle(-168 + 24, 0, 14, at >= 0 ? 'on' : 'none', at >= 0 ? {} : { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '4 4' }), at >= 0 ? K.text(-144, 0, at + 1, { size: 16, weight: 700, fill: 'paper' }) : ''];
        cards[i].show(miss || dropped ? x.why : x.t, { fill: miss || dropped ? 'rose' : at >= 0 ? 'sage' : 'paper', big: h < 52 ? 15 : 17, left: 34, extra: badge });
      });
      return {
        async draw(s, prev, a) { paint(s); if (!prev) return; K.sfx(s.miss === a ? 'no' : 'place'); await (s.miss === a ? cards[a].shake() : cards[a].pop(180)); },
        where: (s, a) => [{ tap: [slots[a][0] + slots[a][2] / 2, slots[a][1] + slots[a][3] / 2 - 2] }],
      };
    },

    flaw(K, stage, l, act) {
      scene(K, stage, l)(l.say);
      const deep = Math.max(...l.parts.map((p) => p.at[1])) + 1, wide = Math.max(...l.parts.map((p) => p.at[0])) + 1, zone = [TOP + 2, 386], ch = (zone[1] - zone[0]) / deep, cw = 344 / wide, tw = Math.min(104, cw - 14), th = Math.min(68, ch - (deep > 2 ? 22 : 10)); // three rows still leave room for the arrows
      const spot = (i) => [8 + cw * (l.parts[i].at[0] + 0.5), zone[0] + ch * (l.parts[i].at[1] + 0.5)], wires = K.g(); stage.append(wires);
      for (const [a, b] of l.links) {
        const [x1, y1] = spot(a), [x2, y2] = spot(b), d = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / d, uy = (y2 - y1) / d, reach = Math.min(ux ? tw / 2 / Math.abs(ux) : 999, uy ? th / 2 / Math.abs(uy) : 999) + 5, ex = x2 - ux * reach, ey = y2 - uy * reach;
        wires.append(K.line(x1, y1, ex - ux * 5, ey - uy * 5, 'line', 3), K.path(`M${ex} ${ey}L${ex - ux * 9 - uy * 5} ${ey - uy * 9 + ux * 5}L${ex - ux * 9 + uy * 5} ${ey - uy * 9 - ux * 5}Z`, 'line'));
      }
      const tiles = l.parts.map((p, i) => { const [x, y] = spot(i), t = K.tile({ x, y, w: tw, h: th, r: 12 }); stage.append(t); return K.tap(t, () => act(i), p.t); });
      const note = K.g(180, 420); stage.append(note);
      const paint = (s, last) => {
        l.parts.forEach((p, i) => { const bad = s.wrong.includes(i), hit = s.right === i; tiles[i].set({ fill: hit ? 'sage' : bad ? 'rose' : 'paper', mark: hit ? 'pick' : undefined }); tiles[i].firstChild.append(K.circle(0, -th * 0.17, th * 0.29, hit || bad ? 'paper' : ['sky', 'lilac', 'butter', 'peach'][i % 4], { opacity: 0.55 }), K.art(p.art, 0, -th * 0.17, th * 0.5), K.text(0, th * 0.31, p.t, { size: 14, weight: 600, fill: 'on', w: tw - 8, lines: 1 })); });
        K.clear(note); const at = s.right ?? last ?? s.wrong[s.wrong.length - 1];
        note.append(at === undefined ? K.text(0, 0, 'Tap the part', { size: 16, weight: 500, fill: 'soft' }) : K.g(0, 0, K.rect(-168, -28, 336, 58, s.right === null ? 'rose' : 'sage', 14), fit(K, 0, 1, l.parts[at].why, { w: 312, h: 50, size: 16 })));
      };
      return {
        async draw(s, prev, a) { paint(s, prev ? a : undefined); if (!prev) return; K.sfx(s.right === a ? 'good' : 'no'); await (s.right === a ? tiles[a].pop() : tiles[a].shake()); },
        where: (s, a) => [{ tap: spot(a) }],
      };
    },

    plan(K, stage, l, act) {
      scene(K, stage, l, LOW)(l.say);
      const n = l.items.length, deep = Math.ceil(n / 2), top = LOW + 38, ch = (394 - top - 6 * (deep - 1)) / deep, box = (i) => [12 + (i % 2) * 171, top + Math.floor(i / 2) * (ch + 6), 165, ch], chips = K.g(); stage.append(chips);
      const cards = l.items.map((it, i) => card(K, stage, box(i), () => act(i), `${it.t}, ${money(l, it.cost)}`)), go = K.btn({ x: 180, y: 423, w: 160, label: l.button, on: () => act('go') }); stage.append(go);
      const cw = (336 - (l.needs.length - 1) * 6) / l.needs.length;
      const paint = (s) => {
        K.clear(chips);
        l.needs.forEach((d, i) => { const got = have(l, s.on, d.id), ok = got >= d.want, x = 12 + i * (cw + 6), miss = s.missed === d.id; chips.append(K.rect(x, LOW, cw, 32, 'well', 16), K.rect(x, LOW, Math.max(32, cw * Math.min(1, got / d.want)), 32, miss ? 'rose' : ok ? 'sage' : 'butter', 16, { opacity: got || miss ? 1 : 0 }), K.text(x + cw / 2, LOW + 16, d.want === 1 ? d.name : `${ODD.num(got)} of ${ODD.num(d.want)} ${d.name}`, { size: 15, weight: 600, fill: got / d.want > 0.9 || miss ? 'on' : 'ink', w: cw - 14, lines: 1 })); });
        l.items.forEach((it, i) => {
          const on = s.on.includes(i), gives = l.needs.filter((d) => it.gives[d.id]).map((d) => (d.want === 1 ? d.name : `${ODD.num(it.gives[d.id])} ${d.name}`)).join(', ');
          cards[i].set({ fill: on ? 'butter' : 'paper', mark: on ? 'pick' : undefined });
          const small = [money(l, it.cost), gives].filter(Boolean).join(', '), two = K.measure(small, 13, 500) > 153; // a card that serves three needs takes two small lines
          cards[i].firstChild.append(fit(K, 0, two ? -17 : -10, it.t, { w: 147, h: ch - (two ? 46 : 32), size: 16, weight: 600 }), K.text(0, ch / 2 - (two ? 22 : 16), small, { size: two ? 13 : 14, weight: 500, fill: 'on', w: 153, lines: two ? 2 : 1 }));
        });
      };
      return {
        async draw(s, prev, a) { paint(s); if (!prev) return; K.sfx(s.done ? 'good' : s.missed ? 'no' : 'tap'); if (a === 'go') await (s.done ? go.pop() : go.shake()); else await cards[a].pop(140); },
        where: (s, a) => { if (a === 'go') return [{ tap: [180, 423] }]; const o = box(a); return [{ tap: [o[0] + o[2] / 2, o[1] + o[3] / 2 - 2] }]; },
      };
    },
  };
  VIEWS.size = VIEWS.pick;
  ODD.callViews = VIEWS; ODD.callParts = { fit, card };

  // ---- one place, twenty calls ------------------------------------------------------------------
  ODD.call = (place) => {
    ODD.places[place.id] = place;
    const rule = (name) => (l, ...rest) => KINDS[l.kind][name](l, ...rest);
    ODD.job({
      id: place.id, call: true, hidden: true, undo: false, demo: () => null,
      facets: place.ideas.map(({ term, idea, formula, use, breaks }) => ({ term, idea, formula, use, breaks, nudge: (l) => l.nudge, aha: (l) => l.aha })),
      goal: (l) => l.goal,
      make(rng, f, step) {
        const c = place.ideas[f].calls[step], v = c.vary ? c.vary(rng) : {}, desk = step > 1;
        const luck = rng.int(0, 95), who = c.from ? [...c.from].reduce((h, x) => (h * 31 + x.charCodeAt(0)) % 9973, 7) % 96 : luck; // the same name always has the same face
        return { kind: c.kind, desk, who, art: c.art || (desk ? 'laptop' : place.art), from: c.from, goal: said(c.ask, v), nudge: said(c.nudge, v), aha: said(c.aha, v), ...KINDS[c.kind].make(c, v, rng) };
      },
      init: rule('init'), act: rule('act'), status: rule('status'), naive: rule('naive'), hint: rule('hint'),
      solve: (l, s = KINDS[l.kind].init(l)) => KINDS[l.kind].solve(l, s),
      view: (K, stage, l, act) => VIEWS[l.kind](K, stage, l, act),
    });
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
