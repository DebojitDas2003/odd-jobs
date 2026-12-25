// Shell: screens, progress and the rhythm of a level. All rules live in the jobs.
{
  const { ODD } = globalThis, { K } = ODD, $ = (id) => document.getElementById(id);
  const { TIERS, STEPS } = ODD, SIDES = ODD.sides, ORDER = Object.keys(SIDES), all = Object.keys(ODD.info);
  const paths = Object.fromEntries(ORDER.map((k) => [k, ODD.schedule(SIDES[k].intro)])), slotOf = new Map(Object.values(paths).flatMap((p) => p.map((s, i) => [`${s.id}/${s.tier}`, i])));

  // ---- parcels --------------------------------------------------------------------------------
  // The levels come one street at a time, when they are first needed. packs/list.js says which files each street holds.
  const packs = ODD.packs || {}, asked = {}, sideOf = (id) => ODD.info[id].side, has = (id) => !!ODD.jobs[id] || packs[ODD.info[id].district.id]?.[id] !== undefined;
  ODD.load = (id) => {
    const street = ODD.info[id].district.id;
    if (ODD.jobs[id]) return Promise.resolve();
    return (asked[street] = asked[street] || new Promise((done, fail) => {
      const s = document.createElement('script'); s.src = `packs/${street}.js`; s.onload = done;
      s.onerror = () => { delete asked[street]; s.remove(); fail(new Error('out of reach')); };
      document.head.append(s);
    }));
  };
  const sizeOf = (side) => SIDES[side].intro.filter(has).length * TIERS, inTown = () => ORDER.filter((side) => sizeOf(side));

  let now = null, going = 0;
  const pause = 'odd-jobs-now';

  // ---- progress -------------------------------------------------------------------------------
  // done[id] is twenty digits, 0 for not yet and 1 to 3 for coins. Two devices merge by taking the higher digit.
  const blank = () => ({ done: {}, read: {}, sound: true, side: 'jobs', last: '' });
  const EMPTY = '0'.repeat(TIERS);
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => { try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)); } catch { /* private window: play on without saving */ } };
  const save = { ...blank(), ...read('odd-jobs', {}) };
  const done = (id) => save.done[id] || EMPTY;
  const litIn = (side) => SIDES[side].intro.reduce((n, id) => n + (has(id) ? [...done(id)].filter((c) => c !== '0').length : 0), 0);
  const total = () => ORDER.reduce((n, side) => n + litIn(side), 0);
  const merge = (other) => {
    let changed = false;
    for (const id in other?.done || {}) {
      if (!ODD.info[id]) continue;
      const theirs = String(other.done[id]).replace(/[^0-3]/g, '0').slice(0, TIERS).padEnd(TIERS, '0'), best = [...done(id)].map((c, i) => (theirs[i] > c ? theirs[i] : c)).join('');
      if (best !== done(id)) { save.done[id] = best; changed = true; }
    }
    for (const k in other?.read || {}) if (!save.read[k]) { save.read[k] = 1; changed = true; }
    return changed;
  };
  // Progress is kept on this device. A link ending in #save=... brings progress from somewhere else.
  // The better score of the two is kept, so opening such a link twice changes nothing.
  const keep = () => write('odd-jobs', save);
  const bring = () => {
    if (!location.hash.startsWith('#save=')) return;
    try { if (merge(JSON.parse(atob(decodeURIComponent(location.hash.slice(6)))))) keep(); } catch { /* not a real save: play on with what is here */ }
  };
  bring(); addEventListener('hashchange', bring);

  // ---- what comes next ------------------------------------------------------------------------
  const swapped = {}; let wins = 0;
  const firstOpen = (id) => done(id).indexOf('0');
  const nextOf = (side, but) => {
    const open = paths[side].filter((s) => has(s.id) && firstOpen(s.id) === s.tier && s.id !== but);
    return open.find((s) => !(swapped[s.id] > wins)) || open[0] || null;
  };
  // The mix goes round the whole town: first the lost key, then one of every part, then whichever part is furthest behind.
  // Never the same part twice running.
  const nextMix = (last = save.last) => {
    if (!total() && !last) { const s = nextOf('jobs'); if (s) return s; }
    const share = (side) => (litIn(side) ? (litIn(side) + 1) / sizeOf(side) : 0);
    const list = inTown().map((side) => ({ side, slot: nextOf(side), share: share(side) })).filter((x) => x.slot);
    list.sort((a, b) => (a.side === last) - (b.side === last) || a.share - b.share);
    return list[0]?.slot || null;
  };
  // Opening a building carries on where that job was left; a finished one offers its poorest level.
  const nextIn = (id) => {
    const t = firstOpen(id);
    if (t >= 0) return { id, tier: t };
    const scores = [...done(id)], low = Math.min(...scores.map(Number));
    return { id, tier: scores.indexOf(String(low)) };
  };
  // When nothing is left open, any level will do: the one with the fewest coins.
  const poorest = (sides) => nextIn(sides.flatMap((side) => SIDES[side].intro.filter(has)).reduce((a, b) => (Math.min(...done(b)) < Math.min(...done(a)) ? b : a)));

  // ---- town -----------------------------------------------------------------------------------
  const HELLO = { jobs: 'Small puzzles. Do them your way.', calls: 'Somebody has a problem. You make the call.', words: 'What people say, and what they mean by it.', classics: 'The famous ones. Each has one good trick.', maps: 'Places, and the lines between them.', numbers: 'Sums you can see and turn.', wits: 'Riddles for a quick head.' };
  let lastLit = null, lastMap = null, view = 'home';
  const lit = () => all.flatMap((id) => [...done(id)].map((c, t) => (c === '0' ? null : `${id}/${t}`)).filter(Boolean));
  const field = (tint) => { document.documentElement.style.setProperty('--field', `var(--f-${tint})`); };
  function show(name) { going += 1; for (const s of ['town', 'play', 'notes']) $(s).hidden = s !== name; }
  const paused = (fresh) => { const p = read(pause, null); return p && ODD.info[p.id] && has(p.id) && (fresh || p.moves?.length) ? p : null; };
  // Two views: the whole town with one landmark for each part, and one part with its own streets.
  function showTown(at = view) {
    show('town'); K.scope += 1; now = null; field('lilac'); view = SIDES[at] && sizeOf(at) ? at : 'home';
    const home = view === 'home', side = home ? null : view, next = home ? nextMix() : nextOf(side), p = paused(), on = p && (home || sideOf(p.id) === side) ? p : null;
    if (side && save.side !== side) { save.side = side; write('odd-jobs', save); }
    $('town').dataset.view = home ? 'home' : 'side'; $('town').dataset.side = side || 'home'; $('street-back').hidden = home;
    $('town-name').textContent = home ? 'Odd Jobs' : SIDES[side].name;
    const n = home ? total() : litIn(side), size = home ? inTown().reduce((a, b) => a + sizeOf(b), 0) : sizeOf(side), one = home ? '' : ` ${SIDES[side].one.toLowerCase()}`;
    $('count').textContent = n === size ? `All ${K.num(n)} windows are lit.` : n ? `${K.num(n)} of ${K.num(size)} windows lit` : home ? 'Do small jobs around town. Each one lights a window.' : HELLO[side];
    $('go').textContent = on ? 'Carry on' : !next ? `Play any${one || ' level'}` : n ? `Next${one}` : 'Start';
    if (on || (n && next)) $('go').append(Object.assign(document.createElement('span'), { textContent: `: ${ODD.info[(on || next).id].name}` }));
    const news = pages().filter((x) => !save.read[x.key]).length;
    $('open-notes').hidden = pages().length === 0;
    $('open-notes').textContent = 'Notebook'; if (news) $('open-notes').append(Object.assign(document.createElement('i'), { textContent: news, ariaLabel: `${news} new` }));
    if (home) drawHome(on ? on.id : next?.id); else drawSide(side, on ? on.id : next?.id);
  }
  function drawHome(next) {
    const list = inTown().map((side) => ({ side, name: SIDES[side].name, count: litIn(side), size: sizeOf(side), fresh: !!lastMap && litIn(side) > (lastMap[side] || 0) })), box = $('street');
    lastMap = Object.fromEntries(list.map((x) => [x.side, x.count]));
    box.replaceChildren(ODD.drawMap({ list, next: next && sideOf(next), w: box.clientWidth, h: box.clientHeight, onPick: (side) => { location.hash = side; } }));
    if (list.some((x) => x.fresh)) K.sfx('coin');
  }
  function drawSide(side, next) {
    const box = $('street'), on = lit(), fresh = lastLit ? on.filter((k) => !lastLit.has(k)) : []; lastLit = new Set(on);
    const town = ODD.drawTown({ side, done, has, art: (id) => packs[ODD.info[id].district.id]?.[id] || ODD.places[id]?.art, next, fresh, least: Math.ceil(box.clientWidth * 410 / Math.min(box.clientHeight, Math.max(540, innerWidth * 0.44))), onPick: (id) => start(nextIn(id), 'town') });
    $('street').replaceChildren(town);
    const spot = town.spot[next || SIDES[side].intro.find(has)];
    $('street').scrollLeft = (spot.x / town.wide) * $('street').scrollWidth - $('street').clientWidth / 2;
    if (fresh.length) K.sfx('coin');
  }

  // ---- playing --------------------------------------------------------------------------------
  // Fetches the street first when it is not here yet. Whoever goes elsewhere in the meantime is left alone.
  async function start(slot, mode, attempt = 0, moves = []) {
    if (!slot) return;
    if (!ODD.jobs[slot.id]) {
      const mine = (going += 1), slow = setTimeout(() => document.body.classList.add('waiting'), 200);
      let there = true; try { await ODD.load(slot.id); } catch { there = false; }
      clearTimeout(slow); document.body.classList.remove('waiting');
      if (mine !== going) return;
      if (!there || !ODD.jobs[slot.id]) { const sorry = 'That street is out of reach just now. Check your connection and try again.'; if ($('play').hidden) $('count').textContent = sorry; else say(sorry); return; }
    }
    open(slot.id, slot.tier, attempt, mode, moves);
    if (location.hash !== '#play') location.hash = 'play';
  }
  function open(id, tier, attempt = 0, mode = 'path', moves = []) {
    K.scope += 1;
    const job = ODD.jobs[id], level = ODD.level(id, tier, attempt), info = ODD.info[id];
    // An unfinished level is picked up exactly where it was left.
    const { states } = ODD.run(id, level, moves);
    now = ODD.now = { id, tier, attempt, mode, job, level, states, moves: moves.slice(0, states.length - 1), busy: false, nudged: false, over: false };
    show('play'); field(info.district.tint);
    $('job-name').textContent = info.name; $('job-no').textContent = `${one()} ${K.num(slotOf.get(`${id}/${tier}`) + 1)}`; $('swap-name').textContent = `Swap ${one().toLowerCase()}`; $('undo').hidden = noUndo();
    $('goal').textContent = ODD.goal(id, level);
    const svg = K.el('svg', { viewBox: `0 0 ${K.W} ${K.H}`, role: 'group', 'aria-label': `${info.name}. ${ODD.goal(id, level)}` }), stage = K.el('g');
    svg.append(stage); $('board').replaceChildren(svg);
    now.svg = svg; now.view = job.view(K, stage, level, act);
    now.view.draw(state(), null, null);
    $('tools').hidden = false; $('after').hidden = true; bird(''); say(''); hud();
    const soon = mode === 'mix' ? nextMix(info.side) : mode === 'path' ? nextOf(info.side, id) : null; if (soon) ODD.load(soon.id).catch(() => { /* it is asked for again when it is needed */ });
    if (level.step === 0 && !moves.length && done(id)[tier] === '0') setTimeout(ghostSoon(now), level.facet === 0 ? 1100 : 4200);
  }
  const one = () => SIDES[sideOf(now.id)].one;
  const state = () => now.states[now.states.length - 1];
  const noUndo = () => now.job.undo === false || now.level.noUndo;
  const say = (text) => { $('say').textContent = text; };
  const bird = (mood) => { const b = $('bird'); if (!b.firstChild) b.append(K.el('svg', { viewBox: '-38 -92 76 96' }, ODD.bird())); b.className = `bird ${mood}`; };

  function hud() {
    const s = now.job.status(now.level, state()), coins = $('coins'), open = s.tips === null || s.tips === undefined;
    [...coins.children].forEach((c, i) => { c.className = !open && i >= s.tips ? 'gone' : s.over && s.won ? 'paid' : ''; c.style.animationDelay = `${i * 0.12}s`; });
    coins.setAttribute('aria-label', open ? 'Three coins to earn' : `${s.tips} of 3 coins`);
    $('tally').textContent = s.text || '';
    $('undo').disabled = noUndo() || now.states.length < 2 || s.over;
    $('again').disabled = now.states.length < 2;
    return s;
  }
  const keepPlace = () => write(pause, { id: now.id, tier: now.tier, attempt: now.attempt, mode: now.mode, moves: now.moves });
  async function act(action) {
    if (!now || now.busy || now.over) return false;
    const me = now, before = state(), after = now.job.act(now.level, before, action);
    hideGhost();
    if (after === before) { K.sfx('no'); return false; }
    me.busy = true; me.states.push(after); me.moves.push(action);
    keepPlace();
    const status = me.job.status(me.level, after);
    if (!status.over) hud();
    await me.view.draw(after, before, action);
    if (now !== me) return true;
    me.busy = false;
    hud();
    if (status.over) finish(status); else if (status.note !== undefined) say(status.note);
    return true;
  }
  let sitting = { from: Date.now(), wins: 0 };
  function finish(status) {
    now.over = true; write(pause, null);
    $('tools').hidden = true; $('after').hidden = false; $('undo').disabled = true;
    if (status.won) {
      const old = done(now.id), tips = String(Math.max(1, Math.min(3, status.tips)));
      if (tips > old[now.tier]) save.done[now.id] = old.slice(0, now.tier) + tips + old.slice(now.tier + 1);
      save.last = sideOf(now.id);
      wins += 1; sitting.wins += 1; keep();
      K.sfx('win'); K.buzz(14); bird('glad');
      say(ODD.facetText(now.id, now.level, 'aha', state()));
      const rest = sitting.wins % 10 === 0;
      if (rest) $('tally').textContent = `${sitting.wins} done in ${Math.max(1, Math.round((Date.now() - sitting.from) / 60000))} min`;
      $('redo').hidden = tips === '3' && !rest; $('redo').textContent = rest ? 'Stop here' : 'Again';
      $('redo').onclick = () => (rest ? home() : retry());
      $('next').textContent = now.mode === 'mix' ? 'Next' : `Next ${one().toLowerCase()}`; $('next').onclick = onward;
    } else {
      K.sfx('no'); bird('hmm'); say(status.why || 'Not quite. Have another go.');
      $('redo').hidden = false; $('redo').textContent = `Swap ${one().toLowerCase()}`; $('redo').onclick = swap;
      $('next').textContent = 'Try again'; $('next').onclick = retry;
    }
    if (!K.fast) $('next').focus({ preventScroll: true });
  }
  const retry = () => { const { id, tier, attempt, mode } = now; write(pause, null); open(id, tier, attempt + 1, mode); };
  const onward = () => { const { id, mode } = now, side = sideOf(id); start((mode === 'town' ? nextIn(id) : mode === 'path' ? nextOf(side) : null) || nextMix() || nextIn(id), mode); };
  const swap = () => { const { id, mode } = now, side = sideOf(id); swapped[id] = wins + 8; write(pause, null); start((mode === 'mix' ? nextMix(side) : nextOf(side)) || nextIn(id), mode === 'mix' ? 'mix' : 'path'); };
  const home = () => { if (location.hash) history.length > 1 && cameFromTown ? history.back() : (location.hash = ''); else showTown(); };
  const undo = () => { if (now.busy || now.over || now.states.length < 2 || noUndo()) return; now.states.pop(); now.moves.pop(); keepPlace(); K.sfx('soft'); now.view.draw(state(), null, null); hud(); };

  // First tap says something. Second tap shows the next move.
  function nudge() {
    if (now.busy || now.over) return;
    if (!now.nudged) { now.nudged = true; say(ODD.facetText(now.id, now.level, 'nudge', state())); return; }
    const plan = (now.job.hint || now.job.solve)(now.level, state());
    if (plan?.length) ghost(plan[0]); else say('Easier from the start. Tap Restart.');
  }

  // ---- a ghost finger shows how a move is made ---------------------------------------------------
  let ghostNode = null;
  const hideGhost = () => { ghostNode?.remove(); ghostNode = null; };
  const ghostSoon = (me) => () => {
    if (now !== me || me.moves.length || me.over) return;
    ghost(me.job.demo ? me.job.demo(me.level) : me.job.solve(me.level, state())?.[0]);
    setTimeout(ghostSoon(me), 4200);
  };
  async function ghost(action) {
    if (!action || !now.view.where) return;
    hideGhost();
    const me = now, g = K.g(0, 0, K.circle(0, 0, 22, 'ink', { opacity: 0.16 }), K.circle(0, 0, 13, 'ink', { opacity: 0.4 }));
    g.id = 'finger'; ghostNode = g; me.svg.append(g);
    for (const step of me.view.where(state(), action) || []) {
      const [a, b] = step.drag || [step.tap, null];
      g.at(a[0], a[1] + 14); g.style.opacity = 0; g.fade(1, 160); await g.move(a[0], a[1], 260); await g.pop(260);
      if (b) await g.move(b[0], b[1], 640);
      await K.wait(200);
      if (ghostNode !== g) return;
    }
    await g.fade(0, 260); if (ghostNode === g) hideGhost();
  }

  // ---- notebook -------------------------------------------------------------------------------
  // A page turns up once two of the four levels behind it are done.
  function pages() {
    const out = [];
    for (const side of ORDER) for (const d of SIDES[side].streets) for (const id in d.jobs) {
      const marks = save.done[id]; if (!marks || !has(id)) continue;
      for (let i = 0; i < ODD.FACETS; i++) if ([...marks.slice(i * STEPS, i * STEPS + STEPS)].filter((c) => c !== '0').length >= 2) out.push({ key: `${id}/${i}`, id, i, d, side });
    }
    return out;
  }
  const h = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
  let shelf = null;
  async function showNotes() {
    show('notes'); now = null; K.scope += 1;
    const mine = going, find = $('find').value.trim().toLowerCase(), have = pages(), sides = ORDER.filter((side) => have.some((p) => p.side === side));
    if (!sides.includes(shelf)) shelf = sides.includes(save.side) ? save.side : sides[0];
    $('shelves').hidden = sides.length < 2;
    $('shelves').replaceChildren(...sides.map((side) => { const b = h('button', { textContent: SIDES[side].name, onclick: () => { shelf = side; $('find').value = ''; showNotes(); } }); b.setAttribute('aria-pressed', !find && side === shelf); return b; }));
    // A search goes through every part of town, otherwise one part is open at a time.
    const want = find ? have : have.filter((p) => p.side === shelf), away = [...new Set(want.map((p) => p.id))].filter((id) => !ODD.jobs[id]);
    if (away.length) { $('pages').replaceChildren(h('p', { className: 'empty', textContent: 'Fetching the pages.' })); try { await Promise.all(away.map(ODD.load)); } catch { if (mine === going) $('pages').replaceChildren(h('p', { className: 'empty', textContent: 'Some pages are out of reach just now. Check your connection and open the Notebook again.' })); return; } if (mine !== going) return; }
    drawPages(want.map((p) => ({ ...p, f: ODD.jobs[p.id].facets[p.i] })), find, have);
  }
  function drawPages(want, find, have) {
    const box = $('pages'); box.replaceChildren();
    const hit = (p) => !find || [p.f.term, p.f.idea, p.f.use, p.f.breaks, p.f.formula, ODD.info[p.id].name, p.d.field].join(' ').toLowerCase().includes(find);
    for (const d of new Set(want.map((p) => p.d))) {
      const mine = want.filter((p) => p.d === d && hit(p)); if (!mine.length) continue;
      box.append(h('h3', {}, h('span', { textContent: d.field }), h('small', { textContent: `${have.filter((p) => p.d === d).length} of ${Object.keys(d.jobs).filter(has).length * ODD.FACETS} pages` })));
      for (const p of mine) {
        const { f } = p, top = h('summary', { className: save.read[p.key] ? '' : 'new' }, h('b', { textContent: f.term }), h('span', { textContent: ODD.info[p.id].name }));
        const body = h('div', { className: 'page' }, h('p', { textContent: f.idea }), f.formula ? h('p', { className: 'sum', textContent: f.formula }) : null,
          h('p', {}, h('b', { textContent: 'At work' }), f.use), h('p', {}, h('b', { textContent: 'When it breaks' }), f.breaks),
          h('button', { textContent: 'Play this again', onclick: () => start({ id: p.id, tier: p.i * STEPS + 3 }, 'town') }));
        const page = h('details', {}, top, body);
        page.addEventListener('toggle', () => { if (page.open && !save.read[p.key]) { save.read[p.key] = 1; top.className = ''; keep(); } });
        box.append(page);
      }
    }
    if (!box.children.length) box.append(h('p', { className: 'empty', textContent: have.length ? 'No page has that word.' : 'Pages turn up here as you light windows.' }));
  }

  // ---- wiring ---------------------------------------------------------------------------------
  let cameFromTown = false, cameFromHome = false;
  const route = () => {
    const to = location.hash.slice(1), p = paused(true);
    if (to === 'play') { if (!now) { showTown('home'); if (p) start(p, p.mode, p.attempt, p.moves); else start(nextMix() || poorest(inTown()), 'mix'); } return; }
    cameFromTown = true;
    if (to === 'notes') showNotes(); else { if (!SIDES[to]) cameFromHome = true; showTown(SIDES[to] ? to : 'home'); }
  };
  const drawSound = () => { K.sound = save.sound; $('sound').setAttribute('aria-pressed', save.sound); $('sound').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6L8 10z"/>${save.sound ? '<path d="M16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>' : '<path d="M17 10l5 5M22 10l-5 5"/>'}</svg>`; };
  $('sound').onclick = () => { save.sound = !save.sound; drawSound(); keep(); K.sfx('tap'); };
  $('go').onclick = () => {
    const side = view === 'home' ? null : view, p = paused();
    if (p && (!side || sideOf(p.id) === side)) { start(p, p.mode, p.attempt, p.moves); return; }
    const n = side ? nextOf(side) : nextMix(); start(n || poorest(side ? [side] : inTown()), side ? (n ? 'path' : 'town') : 'mix');
  };
  $('street-back').onclick = () => { if (cameFromHome && history.length > 1) history.back(); else location.hash = ''; };
  // The map is drawn to fit, so it is drawn again when the window changes.
  let resized = 0; addEventListener('resize', () => { clearTimeout(resized); resized = setTimeout(() => { if (!$('town').hidden) showTown(); }, 120); });
  $('back').onclick = home; $('notes-back').onclick = home;
  $('open-notes').onclick = () => { location.hash = 'notes'; };
  $('find').oninput = showNotes;
  $('undo').onclick = undo; $('nudge').onclick = nudge; $('swap').onclick = swap;
  $('again').onclick = () => { const { id, tier, attempt, mode, job } = now; write(pause, null); open(id, tier, attempt + (job.hidden ? 1 : 0), mode); };
  addEventListener('hashchange', route);
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('town').hidden && view !== 'home') { $('street-back').click(); return; }
    if ($('play').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (now && !now.over && now.view.key?.(k)) { e.preventDefault(); return; }
    if (k === 'escape') home(); else if (now?.over) return; else if (k === 'z') undo(); else if (k === 'n') nudge(); else if (k === 'r' && now?.states.length > 1) $('again').click();
  });
  // A mouse wheel moves along the street.
  $('street').addEventListener('wheel', (e) => { if (view !== 'home' && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { $('street').scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

  Object.assign(ODD, { open, act, total, save, paths, showTown, finishNow: () => now });
  drawSound(); bird('');
  document.fonts?.ready.then(() => { if (now && !now.moves.length && !now.busy) open(now.id, now.tier, now.attempt, now.mode); else if (!$('town').hidden) showTown(); });
  route();
}
