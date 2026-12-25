// Boards: the hands-on levels of Words, Classics, Maps, Numbers and Wits. A file calls ODD.set({ id, ideas }) with five ideas of four
// steps each. A step is plain data or a function of (rng) that returns it. How each kind works is told in BOARD-GUIDE.md.
(function (root) {
  const { ODD } = root;
  const range = (n) => [...Array(n).keys()], same = (a, b) => String(a) === String(b), num = (n) => (typeof n === 'number' ? ODD.num(n) : String(n));
  const pay = (lost) => Math.max(1, 3 - lost), one = (v) => (v !== null && typeof v === 'object' ? { ...v } : { t: v });
  const face = (name) => [...name].reduce((h, x) => (h * 31 + x.charCodeAt(0)) % 9973, 7) % 96; // the same name always has the same face
  const slips = (n) => (n ? `${n} ${n === 1 ? 'slip' : 'slips'}` : 'No slips');
  // A step may turn out dull for the numbers it drew. Returning null or calling ODD.again() draws new ones.
  class Again extends Error {} ODD.again = (why) => { throw new Again(why || 'again'); };

  // Which parts of a picture can be touched, without drawing it.
  const tokensOf = (lines) => lines.flatMap((t) => [...t.matchAll(/⟦([^:⟧]+):[^⟧]*⟧/g)].map((m) => m[1]));
  const IDS = {
    row: (p) => range(p.items.length), figures: (p) => range(p.items.length), bits: (p) => range(p.on.length), dice: (p) => range(p.faces.length), bars: (p) => range(p.items.length), code: (p) => range(p.lines.length),
    grid: (p) => p.cells.flatMap((r, y) => r.map((c, x) => (c === null ? null : y * p.cells[0].length + x))).filter((i) => i !== null), table: (p) => range(p.rows.length * p.cols.length), split: (p) => range((p.rows || [p.parts]).flat().length),
    net: (p) => [...range(p.spots.length), ...p.links.map((_, i) => `l${i}`)], tree: (p) => range(p.nodes.length), venn: (p) => (p.sets.length === 3 ? ['A', 'B', 'C', 'AB', 'AC', 'BC', 'ABC', 'out'] : ['A', 'B', 'AB', 'out']),
    numline: (p) => range((p.dots || []).length), plot: (p) => range((p.dots || []).length), tokens: (p) => tokensOf(p.lines), group: (p) => p.pics.filter((q) => q.touch).flatMap((q) => ODD.picIds(q)),
  };
  ODD.picIds = (pic) => (IDS[pic?.type] ? IDS[pic.type](pic) : []);
  const touchable = (c) => { const ids = Array.isArray(c.touch) ? c.touch : ODD.picIds(c.pic); return c.touch === 'nodes' ? ids.filter((i) => typeof i === 'number') : c.touch === 'links' ? ids.filter((i) => /^l\d/.test(i)) : ids; };
  const need = (ok, what) => { if (!ok) throw new Error(what); };

  // ---- ways to finish a mark or a walk ------------------------------------------------------------
  // ODD.tests[name](level, on, vals) => { ok, cost, why, text }. `on` lists the chosen ids, `vals` maps ids to their colour number.
  // `cost` makes it a contest: the least cost that is ok earns three coins, or the most when the rule says `most: true`.
  const nodesOn = (on) => on.filter((i) => typeof i === 'number'), linksOn = (on) => on.filter((i) => typeof i !== 'number').map((i) => +i.slice(1));
  ODD.tests = {
    exact: (l, on, vals) => { const want = l.rule.want, keys = Object.keys(want), wrong = l.touch.filter((i) => (vals[i] || 0) !== (want[i] || 0)), over = wrong.find((i) => vals[i]), id = over ?? wrong[0]; return { ok: !wrong.length, bad: id, why: id === undefined ? '' : l.whys[id] || (over !== undefined ? l.rule.over || 'One too many. Look at the red one.' : l.rule.under || 'There is still one missing.'), text: `${on.length} of ${keys.filter((k) => want[k]).length} marked` }; },
    sum: (l, on) => { const t = on.reduce((s, i) => s + l.rule.values[i], 0), { want, least, most } = l.rule; return { ok: want !== undefined ? t === want : (least === undefined || t >= least) && (most === undefined || t <= most), cost: l.rule.count ? on.length : undefined, why: want !== undefined ? `That makes ${num(t)}.` : `That makes ${num(t)}, not allowed.`, text: `${num(t)}${want !== undefined ? ` of ${num(want)}` : ''}` }; },
    joined: (l, on) => { const ls = linksOn(on), ok = ODD.g.joins(l.net, ls); return { ok, cost: ls.reduce((s, i) => s + (l.net.links[i].w ?? 1), 0), why: 'Somebody is still cut off.' }; },
    cover: (l, on) => ({ ok: ODD.g.covers(l.net, nodesOn(on)), cost: on.length, why: 'One road has nobody at either end.' }),
    near: (l, on) => ({ ok: ODD.g.near(l.net, nodesOn(on)), cost: on.length, why: 'Someone has no helper next door.' }),
    apart: (l, on) => ({ ok: on.length > 0 && ODD.g.apart(l.net, nodesOn(on)), cost: on.length, most: true, why: 'Two of them are neighbours.' }),
    clique: (l, on) => ({ ok: on.length > 0 && ODD.g.clique(l.net, nodesOn(on)), cost: on.length, most: true, why: 'Two of them do not know each other.' }),
    pairs: (l, on) => ({ ok: on.length > 0 && ODD.g.pairs(l.net, linksOn(on)), cost: on.length, most: true, why: 'Someone is in two pairs.' }),
    split: (l, on) => { const g = ODD.g.groups(ODD.g.without(l.net, { links: linksOn(on) })), apart = !g.some((x) => x.includes(l.rule.from) && x.includes(l.rule.to)); return { ok: apart, cost: linksOn(on).reduce((s, i) => s + (l.net.links[i].w ?? 1), 0), why: 'There is still a way through.' }; },
    colours: (l, on, vals) => { const clash = l.net.links.find((e) => vals[e.a] && vals[e.a] === vals[e.b]), empty = range(l.net.n).find((i) => !vals[i]); return { ok: !clash && empty === undefined, bad: clash?.a, cost: new Set(Object.values(vals).filter(Boolean)).size, why: clash ? 'Two neighbours share a colour.' : 'Someone has no colour yet.', text: `${new Set(Object.values(vals).filter(Boolean)).size} colours used` }; },
  };
  // ODD.walks[name](level, path) => { over, ok, cost, why, text }. Asked after every step.
  const costOf = (l, path) => path.slice(1).reduce((t, x, i) => { const w = l.net.links.filter((e) => (e.a === path[i] && e.b === x) || (!l.net.directed && e.b === path[i] && e.a === x)).map((e) => e.w ?? 1); return t + Math.min(...w); }, 0);
  ODD.walks = {
    way: (l, p) => ({ over: p.length > 1 && p[p.length - 1] === l.to, ok: true, cost: costOf(l, p) }),
    worst: (l, p) => ({ over: p.length > 1 && p[p.length - 1] === l.to, ok: true, cost: p.length < 2 ? 0 : Math.max(...p.slice(1).map((x, i) => costOf(l, [p[i], x]))) }),
    lines: (l, p) => ({ over: p.length === l.net.links.length + 1, ok: true, text: `${p.length - 1} of ${l.net.links.length} done` }),
    all: (l, p) => ({ over: new Set(p).size === l.net.n && (!l.ring || p[p.length - 1] === p[0]), ok: true, cost: l.net.links.some((e) => e.w !== undefined) ? costOf(l, p) : undefined, text: `${new Set(p).size} of ${l.net.n} seen` }),
  };

  // ---- kinds --------------------------------------------------------------------------------------
  const K0 = {};
  // Choose one answer. right: x, wrong: [[x, why], ...], where x is a text, a number or { pic }. The first wrong one is the tempting one.
  K0.choose = {
    make(c, rng) {
      const key = (x) => (typeof x.t === 'number' ? num(x.t) : x.t ?? JSON.stringify(x.pic)), right = { ...one(c.right), right: true, no: '' }, all = [right], seen = new Set([key(right)]);
      for (const [i, w] of c.wrong.entries()) { const [x, no, cost = 1] = Array.isArray(w) ? w : [w, '']; const o = { ...one(x), no: no || '', cost, tempting: i === 0 }; if (seen.has(key(o)) || (typeof o.t === 'number' && !Number.isFinite(o.t))) continue; seen.add(key(o)); all.push(o); }
      if (all.length < Math.min(3, c.wrong.length + 1)) ODD.again('answers fall together');
      const numbers = all.every((o) => typeof o.t === 'number'); const list = c.keep ? all : numbers ? all.sort((a, b) => a.t - b.t) : rng.shuffle(all);
      return { options: list.map((o) => ({ ...(o.pic ? { pic: o.pic } : {}), t: o.t === undefined ? '' : num(o.t), no: o.no, cost: o.cost || 0, right: !!o.right, tempting: !!o.tempting })), unit: c.unit || '', mono: !!c.mono };
    },
    init: () => ({ wrong: [], lost: 0, right: null }),
    act: (l, s, a) => { const o = l.options[a]; if (!o || s.right !== null || s.wrong.includes(a)) return s; return o.right ? { ...s, right: a } : { ...s, wrong: [...s.wrong, a], lost: s.lost + o.cost }; },
    status: (l, s) => ({ over: s.right !== null, won: s.right !== null, tips: pay(s.lost), text: slips(s.wrong.length), note: s.right === null && s.wrong.length ? l.options[s.wrong[s.wrong.length - 1]].no : '' }),
    hint: (l) => [l.options.findIndex((o) => o.right)],
    naive: (l) => { const t = l.options.findIndex((o) => o.tempting); return [t < 0 ? l.options.findIndex((o) => !o.right) : t, l.options.findIndex((o) => o.right)]; },
  };

  // Type a number. answer: n, traps: [[n, why], ...], unit, sign: true allows a minus, places allows a point.
  const keysOf = (l, text) => [...text];
  K0.pad = {
    make(c) {
      const answer = Math.round(c.answer * 1e6) / 1e6; need(Number.isFinite(answer), 'the answer is not a number'); const places = (String(answer).split('.')[1] || '').length; need(places <= 2, `the answer ${answer} has too many places, use choose`); need(String(Math.abs(answer)).length <= 7, `the answer ${answer} is too long to type`);
      return { answer, unit: c.unit || '', dot: places > 0 || !!c.dot, sign: answer < 0 || !!c.sign, traps: (c.traps || []).map(([n, no]) => [Math.round(n * 1e6) / 1e6, no]).filter(([n]) => Number.isFinite(n) && n !== answer) };
    },
    init: () => ({ typed: '', tried: [], lost: 0, right: false }),
    act(l, s, a) {
      if (s.right || typeof a !== 'string') return s;
      if (a === 'del') return s.typed ? { ...s, typed: s.typed.slice(0, -1) } : s;
      if (a === 'ok') { if (!/\d/.test(s.typed)) return s; const n = Number(s.typed); return n === l.answer ? { ...s, right: true } : { ...s, tried: [...s.tried, n], typed: '', lost: s.lost + (s.tried.includes(n) ? 0 : 1) }; }
      if (s.typed.length >= 8 || !/^[\d.-]$/.test(a) || (a === '.' && (!l.dot || s.typed.includes('.'))) || (a === '-' && (!l.sign || s.typed !== ''))) return s;
      return { ...s, typed: s.typed + a };
    },
    status(l, s) { const n = s.tried[s.tried.length - 1], trap = l.traps.find(([t]) => t === n); return { over: s.right, won: s.right, tips: pay(s.lost), text: slips(s.tried.length), note: s.right || n === undefined || s.typed ? '' : trap?.[1] || `${num(n)} is too ${n > l.answer ? 'high' : 'low'}.` }; },
    hint: (l, s) => { const want = String(l.answer); return want.startsWith(s.typed) ? [...keysOf(l, want.slice(s.typed.length)), 'ok'] : [...[...s.typed].map(() => 'del'), ...keysOf(l, want), 'ok']; },
    naive: (l) => { const t = l.traps[0]?.[0] ?? l.answer + 1, ok = String(t).length <= 8 && (t >= 0 || l.sign) && (Number.isInteger(t) || l.dot); return [...keysOf(l, String(ok ? t : Math.abs(Math.round(l.answer)) + 1)), 'ok', ...keysOf(l, String(l.answer)), 'ok']; },
  };

  // Do it by hand: tap the parts of the picture in the order the method visits them. path: [id | [ids in any order], ...].
  // looks[i] is how the picture is painted after i entries, asks[i] the bubble, whys[i] what a wrong tap is told, miss[id] what one part is told.
  K0.trace = {
    make(c, rng) {
      const touch = touchable(c), path = c.path.map((p) => (Array.isArray(p) ? p : [p])); need(path.length, 'the path is empty'); for (const p of path) { need(p.length, 'an empty group in the path'); for (const i of p) need(touch.some((t) => same(t, i)), `the path goes to ${i}, which is not in the picture`); }
      const wrong = touch.filter((i) => !path[0].some((p) => same(p, i)));
      if (c.cmd) need((c.cmd.match(/\[/g) || []).length === path.length, 'the command needs one [piece] for each step of the path');
      return { touch, path, cmd: c.cmd || '', looks: c.looks || null, asks: c.asks || null, whys: c.whys || null, miss: typeof c.miss === 'object' && c.miss ? c.miss : {}, no: typeof c.miss === 'string' ? c.miss : c.no || 'Not that one.', count: !!c.count, trail: c.trail || 'sage', tempting: c.tempting ?? (wrong.length ? rng.pick(wrong) : null), word: c.word || 'step' };
    },
    init: () => ({ at: 0, got: [], trail: [], wrong: [], lost: 0 }),
    act(l, s, a) {
      const id = l.touch.find((t) => same(t, a)); if (id === undefined || s.at >= l.path.length || s.got.some((g) => same(g, id))) return s;
      const now = l.path[s.at]; if (!now.some((p) => same(p, id))) return s.wrong.some((w) => same(w, id)) ? s : { ...s, wrong: [...s.wrong, id], lost: s.lost + 1 };
      const got = [...s.got, id], full = got.length === now.length; return { ...s, at: full ? s.at + 1 : s.at, got: full ? [] : got, trail: [...s.trail, id], wrong: [] };
    },
    status(l, s) { const over = s.at >= l.path.length, w = s.wrong[s.wrong.length - 1], all = l.path.reduce((t, p) => t + p.length, 0); return { over, won: over, tips: pay(s.lost), text: over ? slips(s.lost) : `${s.trail.length} of ${all}`, note: w === undefined ? '' : (typeof l.miss[w] === 'object' ? l.miss[w][s.at] : l.miss[w]) || l.whys?.[s.at] || l.no }; },
    hint: (l, s) => [...l.path[s.at].filter((p) => !s.got.some((g) => same(g, p))), ...l.path.slice(s.at + 1).flat()],
    naive: (l) => (l.tempting === null ? l.path.flat() : [l.tempting, ...l.path.flat()]),
  };

  // Mark parts of the picture, then say you are done. rule: { name, ... } is one of ODD.tests. Tapping goes round the colours in `fills`.
  K0.mark = {
    make(c) {
      const touch = touchable(c), rule = Array.isArray(c.want) ? { name: 'exact', want: Object.fromEntries(c.want.map((i) => [i, 1])), ...c.rule } : c.want ? { name: 'exact', want: c.want, ...c.rule } : c.rule, fixed = c.fixed || {}; need(ODD.tests[rule.name], `no test called ${rule.name}`);
      if (rule.want && rule.name === 'exact') for (const k in rule.want) need(touch.some((t) => same(t, k)), `${k} is wanted but not in the picture`);
      const l = { touch: touch.filter((i) => fixed[i] === undefined), rule, fixed, net: c.net || null, fills: c.fills || ['butter'], whys: c.miss || {}, button: c.button || 'Done', unit: c.unit || '', what: c.what || '' };
      const contest = ODD.tests[rule.name](l, [], fixed); let best = c.best || null;
      if (rule.name === 'exact') best = Object.keys(rule.want).flatMap((k) => { const id = l.touch.find((t) => same(t, k)); return id === undefined ? [] : [[id, rule.want[k]]]; });
      else if (!best) best = search(l, contest); else best = best.map((b) => (Array.isArray(b) ? b : [b, 1]));
      need(best, 'nothing in this picture fits the rule'); l.best = best;
      const got = ODD.tests[rule.name](l, best.map((b) => b[0]), { ...fixed, ...Object.fromEntries(best) }); need(got.ok, `the best answer does not pass the rule: ${got.why}`); l.par = got.cost ?? null; l.most = !!contest.most || !!got.most;
      l.tempting = (c.tempting || (best.length > 1 ? best.slice(0, -1) : l.touch.filter((i) => !best.some((b) => same(b[0], i))).slice(0, 1).map((i) => [i, 1]))).map((b) => (Array.isArray(b) ? b : [b, 1])); return l;
    },
    init: () => ({ vals: {}, lost: 0, missed: false, done: false }),
    act(l, s, a) {
      if (s.done) return s;
      if (a === 'go') { if (s.missed) return s; const r = judge(l, s); return r.ok ? { ...s, done: true } : { ...s, lost: s.lost + 1, missed: true }; }
      const id = l.touch.find((t) => same(t, a)); if (id === undefined) return s; const v = ((s.vals[id] || 0) + 1) % (l.fills.length + 1), vals = { ...s.vals }; if (v) vals[id] = v; else delete vals[id]; return { ...s, vals, missed: false };
    },
    status(l, s) { const r = judge(l, s), off = l.par === null || !s.done ? 0 : (l.most ? l.par - r.cost : r.cost - l.par), extra = off > 0 ? (off > Math.max(1, l.par * 0.25) ? 2 : 1) : 0, u = l.unit ? ` ${l.unit}` : ''; return { over: s.done, won: s.done, tips: pay(s.lost + extra), text: l.par !== null ? `${num(r.cost)}${u}, best is ${num(l.par)}` : r.text || `${Object.keys(s.vals).length} marked`, note: s.missed ? r.why : s.done && extra ? `That works. The best is ${num(l.par)}${u}.` : '' }; },
    hint(l, s) { const want = Object.fromEntries(l.best), n = l.fills.length + 1, moves = []; for (const i of l.touch) { let v = s.vals[i] || 0; while (v !== (want[i] || 0)) { moves.push(i); v = (v + 1) % n; } } return [...moves, 'go']; },
    naive(l) { const s = l.tempting.flatMap(([i, v]) => range(v).map(() => i)), at = s.reduce((x, a) => K0.mark.act(l, x, a), K0.mark.act(l, K0.mark.init(l), null)), r = judge(l, at); return r.ok ? [...s, 'go'] : [...s, 'go', ...K0.mark.hint(l, at)]; },
  };
  const judge = (l, s) => ODD.tests[l.rule.name](l, Object.keys(s.vals).map((k) => l.touch.find((t) => same(t, k))), { ...l.fixed, ...s.vals });
  // Tries every set of parts (up to 16) for the best one that passes.
  const search = (l) => { need(l.fills.length === 1 && l.touch.length <= 16, 'too many choices to search, give `best`'); let best = null, cost = null; const n = l.touch.length; for (let m = 0; m < 1 << n; m++) { const on = l.touch.filter((_, i) => m >> i & 1), r = ODD.tests[l.rule.name](l, on, Object.fromEntries(on.map((i) => [i, 1]))); if (r.ok && (best === null || (r.cost !== undefined && (r.most ? r.cost > cost : r.cost < cost)))) { best = on.map((i) => [i, 1]); cost = r.cost; } } return best; };

  // Walk from place to place along the lines. rule: 'way' | 'worst' | 'lines' | 'all'. from may be null: start anywhere. best: a best path.
  K0.walk = {
    make(c) {
      const net = c.net, rule = c.rule || 'way', l = { net: { n: net.n, links: net.links, directed: !!net.directed }, rule, from: c.from ?? null, to: c.to ?? null, ring: !!c.ring, once: rule === 'lines', best: c.best || null, unit: c.unit || '', tempting: c.tempting || null, twice: rule !== 'all' || !!c.twice };
      if (!l.best) l.best = rule === 'way' ? ODD.g.route(ODD.g.dijkstra(net, l.from).prev, l.to) : rule === 'worst' ? ODD.g.minimax(net, l.from, l.to)?.p : rule === 'lines' ? ODD.g.euler(net, l.ring) : ODD.g.hamilton(net, { from: l.from ?? 0, ring: l.ring })?.path;
      if (!l.best || (l.from !== null && l.best[0] !== l.from)) { need(rule === 'lines' && l.best && l.best[l.best.length - 1] === l.from, 'there is no such walk here'); l.best = l.best.slice().reverse(); }
      const r = ODD.walks[rule](l, l.best); need(r.over && r.ok, 'the best walk does not finish'); l.par = r.cost ?? null; return l;
    },
    init: (l) => ({ path: l.from === null ? [] : [l.from], stuck: false }),
    act(l, s, a) { if (typeof a !== 'number' || !(a >= 0 && a < l.net.n) || walked(l, s).over) return s; if (!s.path.length) return { ...s, path: [a] }; return onward(l, s.path).includes(a) ? { ...s, path: [...s.path, a] } : s; },
    status(l, s) {
      const r = walked(l, s), off = l.par === null || !r.over ? 0 : r.cost - l.par, u = l.unit ? ` ${l.unit}` : '', stuck = !r.over && s.path.length > 0 && !onward(l, s.path).length;
      return { over: r.over || stuck, won: r.over, tips: stuck ? 0 : off > 0 ? (off > Math.max(1, l.par * 0.25) ? 1 : 2) : 3, text: l.par !== null ? `${num(r.cost || 0)}${u}, best is ${num(l.par)}` : r.text || '', why: stuck ? 'A dead end. Every way on is used up.' : '', note: '' };
    },
    hint(l, s) { const at = s.path.length; if (s.path.every((x, i) => x === l.best[i])) return l.best.slice(at); if (l.rule === 'way') { const d = ODD.g.dijkstra(l.net, s.path[at - 1]); return ODD.g.route(d.prev, l.to).slice(1); } return []; },
    solve: (l, s) => (s.path.every((x, i) => x === l.best[i]) ? l.best.slice(s.path.length) : null),
    naive(l) { if (l.tempting) return l.tempting.slice(l.from === null ? 0 : 1); let p = l.from === null ? [l.best[0]] : [l.from]; const from = p.length; for (let k = 0; k < 40 && !ODD.walks[l.rule](l, p).over; k++) { const next = onward(l, p).filter((i) => !p.includes(i) || l.once || i === l.from); if (!next.length) break; const w = (i) => costOf(l, [p[p.length - 1], i]); p = [...p, l.to !== null && next.includes(l.to) ? l.to : next.sort((x, y) => w(x) - w(y) || x - y)[0]]; } return p.slice(l.from === null ? 0 : from); },
  };
  const walked = (l, s) => (s.path.length ? ODD.walks[l.rule](l, s.path) : { over: false, ok: true, cost: 0 });
  const onward = (l, p) => { const at = p[p.length - 1], used = new Set(); if (l.once) p.slice(1).forEach((x, i) => { const k = l.net.links.findIndex((e, j) => !used.has(j) && ((e.a === p[i] && e.b === x) || (!l.net.directed && e.b === p[i] && e.a === x))); used.add(k); }); return [...new Set(l.net.links.flatMap((e, j) => (used.has(j) ? [] : e.a === at ? [e.b] : !l.net.directed && e.b === at ? [e.a] : [])))].filter((i) => l.twice || !p.includes(i) || (l.ring && i === p[0] && p.length === l.net.n)); };
  ODD.onward = onward;

  // Put together what belongs together. pairs: [{ a, b, no }], extra: [{ b, no }]. `no` is said when this b is given to the wrong a.
  K0.pair = {
    make(c, rng) { const list = c.pairs.map((p) => (Array.isArray(p) ? { a: p[0], b: p[1], no: p[2] || '' } : p)), extra = (c.extra || []).map((p) => (Array.isArray(p) ? { b: p[0], no: p[1] || '' } : typeof p === 'string' ? { b: p, no: '' } : p)), left = rng.shuffle(range(list.length)), right = rng.shuffle(range(list.length + extra.length)), all = [...list, ...extra]; return { left: left.map((i) => one(list[i].a)), right: right.map((i) => ({ ...one(all[i].b), no: all[i].no || '' })), mate: left.map((i) => right.indexOf(i)), mono: c.mono || '', heads: c.heads || null }; },
    init: () => ({ hold: null, done: {}, lost: 0, miss: null }),
    act(l, s, a) {
      const m = /^([LR])(\d+)$/.exec(a || ''); if (!m) return s; const side = m[1], i = +m[2]; if (side === 'L' ? !l.left[i] || s.done[i] !== undefined : !l.right[i] || Object.values(s.done).includes(i)) return s;
      if (!s.hold || s.hold[0] === side) return s.hold === a ? { ...s, hold: null } : { ...s, hold: a, miss: null };
      const L = side === 'L' ? i : +s.hold.slice(1), R = side === 'R' ? i : +s.hold.slice(1); return l.mate[L] === R ? { ...s, hold: null, done: { ...s.done, [L]: R }, miss: null } : { ...s, hold: null, lost: s.lost + 1, miss: [L, R] };
    },
    status: (l, s) => { const n = Object.keys(s.done).length, over = n === l.left.length; return { over, won: over, tips: pay(s.lost), text: over ? slips(s.lost) : `${n} of ${l.left.length} pairs`, note: s.miss ? l.right[s.miss[1]].no || 'Those two do not belong together.' : '' }; },
    hint: (l, s) => { const left = range(l.left.length).filter((i) => s.done[i] === undefined), moves = left.flatMap((i) => [`L${i}`, `R${l.mate[i]}`]); if (!s.hold) return moves; if (s.hold[0] === 'L') { const i = +s.hold.slice(1); return [`R${l.mate[i]}`, ...left.filter((j) => j !== i).flatMap((j) => [`L${j}`, `R${l.mate[j]}`])]; } const i = l.mate.indexOf(+s.hold.slice(1)); return i < 0 ? [s.hold, ...moves] : [`L${i}`, ...left.filter((j) => j !== i).flatMap((j) => [`L${j}`, `R${l.mate[j]}`])]; },
    naive: (l) => ['L0', `R${range(l.right.length).find((r) => r !== l.mate[0])}`, ...l.left.flatMap((_, i) => [`L${i}`, `R${l.mate[i]}`])],
  };

  // Fill the blanks. want: { cell id: value }, tray: the values on offer (each may be used once, or often with reuse: true).
  K0.fill = {
    make(c) {
      const slots = (c.slots || Object.keys(c.want)).map((k) => ODD.picIds(c.pic).find((i) => same(i, k))); need(slots.every((i) => i !== undefined), 'a blank is not in the picture'); const tray = c.tray.map((v) => one(v)).map((o) => ({ ...o, t: o.t === undefined ? '' : num(o.t) })), val = (v) => tray.findIndex((o) => o.t === num(v)), want = Object.fromEntries(slots.map((i) => [i, val(c.want[i])]));
      need(slots.every((i) => want[i] >= 0), 'a wanted value is not in the tray'); if (!c.reuse) for (const i of slots) need(slots.filter((j) => want[j] === want[i]).length <= tray.filter((o) => o.t === tray[want[i]].t).length, 'a value is needed more often than the tray has it');
      return { slots, tray, want: Object.fromEntries(slots.map((i) => [i, tray[want[i]].t])), reuse: !!c.reuse, rule: c.rule || null, whys: c.miss || {}, no: c.no || 'One of them is not right yet.', button: c.button || 'Done' };
    },
    init: (l) => ({ at: l.slots[0], put: {}, lost: 0, bad: [], done: false }),
    act(l, s, a) {
      if (s.done) return s;
      if (a === 'go') { if (s.bad.length || Object.keys(s.put).length < l.slots.length) return s; const bad = filled(l, s); return bad.length ? { ...s, lost: s.lost + 1, bad } : { ...s, done: true }; }
      if (/^T\d+$/.test(a)) { const v = +a.slice(1); if (!l.tray[v] || s.at === null || (!l.reuse && Object.values(s.put).includes(v))) return s; const put = { ...s.put, [s.at]: v }, i = l.slots.indexOf(s.at), next = [...l.slots.slice(i + 1), ...l.slots.slice(0, i)].find((x) => put[x] === undefined); return { ...s, put, bad: s.bad.filter((b) => b !== s.at), at: next ?? null }; }
      const id = l.slots.find((x) => same(x, a)); if (id === undefined) return s; const put = { ...s.put }; if (put[id] === undefined && s.at === id) return s; delete put[id]; return { ...s, put, at: id, bad: s.bad.filter((b) => b !== id) };
    },
    status: (l, s) => ({ over: s.done, won: s.done, tips: pay(s.lost), text: s.done ? slips(s.lost) : `${Object.keys(s.put).length} of ${l.slots.length} filled`, note: s.bad.length ? l.whys[s.bad[0]] || l.no : '' }),
    hint(l, s) { const moves = []; let now = s; for (let k = 0; k < 60; k++) { const wrong = l.slots.find((i) => now.put[i] !== undefined && l.tray[now.put[i]].t !== l.want[i]); let a; if (wrong !== undefined) a = wrong; else if (Object.keys(now.put).length === l.slots.length) { moves.push('go'); return moves; } else { const at = now.at ?? l.slots.find((i) => now.put[i] === undefined), v = l.tray.findIndex((o, j) => o.t === l.want[at] && (l.reuse || !Object.values(now.put).includes(j))); a = now.at === null ? at : `T${v}`; } moves.push(a); now = K0.fill.act(l, now, a); } return moves; },
    naive(l) { const moves = []; let s = K0.fill.init(l); const n = l.tray.length; l.slots.forEach((_, k) => { const v = range(n).map((j) => (j + k) % n).find((j) => l.reuse || !Object.values(s.put).includes(j)); moves.push(`T${v}`); s = K0.fill.act(l, s, `T${v}`); }); moves.push('go'); s = K0.fill.act(l, s, 'go'); return s.done ? [...moves.slice(0, 0), ...moves] : [...moves, ...K0.fill.hint(l, s)]; },
  };
  const filled = (l, s) => (l.rule ? (ODD.tests[l.rule.name](l, l.slots.map((i) => l.tray[s.put[i]].t)).ok ? [] : l.slots) : l.slots.filter((i) => l.tray[s.put[i]].t !== l.want[i]));

  // Turn a dial. frames: a picture for each place of the dial, or ticks with one pic. want: index or [from, to]. low and high: what to say when it is off.
  K0.dial = {
    make(c) { const n = (c.frames || c.ticks).length, want = Array.isArray(c.want) ? c.want : [c.want, c.want]; need(want[0] >= 0 && want[1] < n && want[0] <= want[1], 'the wanted place is not on the dial'); need(c.start === undefined || c.start < want[0] || c.start > want[1], 'the dial starts on the answer'); const start = c.start ?? (want[0] > 0 ? 0 : n - 1); return { frames: c.frames || null, ticks: (c.ticks || range(n)).map(num), want, start, low: c.low || 'A little too low.', high: c.high || 'A little too high.', quiet: !!c.frames && !c.ticks && !c.count, button: c.button || 'Done', tempting: c.tempting ?? (want[1] + 2 < n ? want[1] + 2 : Math.max(0, want[0] - 2)), ends: c.ends || null }; },
    init: (l) => ({ at: l.start, tried: [], lost: 0, done: false }),
    act(l, s, a) { if (s.done) return s; if (a === 'go') return s.at >= l.want[0] && s.at <= l.want[1] ? { ...s, done: true } : s.tried.includes(s.at) ? s : { ...s, tried: [...s.tried, s.at], lost: s.lost + 1 }; const i = a?.to; return !Number.isInteger(i) || i < 0 || i >= l.ticks.length || i === s.at ? s : { ...s, at: i }; },
    status: (l, s) => ({ over: s.done, won: s.done, tips: pay(s.lost), text: slips(s.lost), note: s.tried.includes(s.at) && !s.done ? (s.at < l.want[0] ? l.low : l.high) : '' }),
    hint: (l, s) => (s.at >= l.want[0] && s.at <= l.want[1] ? ['go'] : [{ to: Math.floor((l.want[0] + l.want[1]) / 2) }, 'go']),
    naive: (l) => [...(l.tempting === l.start ? [] : [{ to: l.tempting }]), 'go', { to: l.want[0] }, 'go'],
  };

  // The kinds of the Calls side work here too, for a small scene inside a set.
  for (const k in K0) if (!K0[k].solve) K0[k].solve = (l, s = K0[k].init(l)) => (s.lost ? null : K0[k].hint(l, s));
  ODD.boards = K0; const kind = (l) => K0[l.kind] || ODD.kinds[l.kind], rule = (name) => (l, ...rest) => kind(l)[name](l, ...rest);
  const NO_UNDO = (k) => k !== 'walk', SHOWS = new Set(['trace', 'mark', 'walk', 'fill', 'dial', 'pair']);

  ODD.set = (file) => {
    ODD.sets = ODD.sets || {}; ODD.sets[file.id] = file;
    ODD.job({
      id: file.id, set: true, hidden: true,
      demo: (l) => (l.step === 0 && SHOWS.has(l.kind) ? kind(l).hint(l, kind(l).init(l))[0] : null),
      facets: file.ideas.map(({ term, idea, formula, use, breaks }) => ({ term, idea, formula, use, breaks, nudge: (l) => l.nudge, aha: (l) => l.aha })),
      goal: (l) => l.goal,
      make(rng, f, step) {
        const from = file.ideas[f].steps[step]; let last;
        for (let round = 0; round < 400; round++) {
          try {
            const c = typeof from === 'function' ? from(rng) : from; if (!c) continue; need(c.kind, 'the step has no kind');
            const old = !K0[c.kind], base = { kind: c.kind, desk: true, goal: c.goal ?? c.ask, nudge: c.nudge, aha: c.aha, noUndo: NO_UNDO(c.kind) };
            if (old) { need(ODD.kinds[c.kind], `no kind called ${c.kind}`); return { ...base, who: c.from ? face(c.from) : rng.int(0, 95), art: c.art || 'laptop', from: c.from || '', ...ODD.kinds[c.kind].make(c, {}, rng) }; }
            return { ...base, say: c.say || '', ...(c.pic ? { pic: c.pic } : {}), ...(c.who !== undefined || c.from ? { who: c.who ?? face(c.from) } : {}), ...K0[c.kind].make(c, rng) };
          } catch (e) { if (!(e instanceof Again)) throw e; last = e; }
        }
        throw new Error(`no fitting numbers after 400 tries${last ? ` (${last.message})` : ''}`);
      },
      init: rule('init'), act: rule('act'), status: rule('status'), naive: rule('naive'), hint: rule('hint'),
      solve: (l, s = kind(l).init(l)) => kind(l).solve(l, s),
      view: (K, stage, l, act) => (ODD.boardViews[l.kind] || ODD.callViews[l.kind])(K, stage, l, act),
    });
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
