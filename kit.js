// Kit: drawing, motion, touch and sound helpers shared by every job. Stage units are 360 wide by 460 tall.
(function (root) {
  const ODD = root.ODD, NS = 'http://www.w3.org/2000/svg';
  const K = (ODD.K = { W: 360, H: 460, fast: false, scope: 0, sound: true });
  const calm = () => K.fast || (root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // Colour names map to CSS variables, so both themes work. `on` is ink on a pastel, `ink` is ink on the stage.
  K.c = (name) => (!name || name === 'none' ? 'none' : /^(#|transparent|currentColor)|\(/.test(name) ? name : `var(--${name})`);
  K.PASTELS = ['rose', 'peach', 'butter', 'sage', 'sky', 'lilac'];
  K.num = (n) => (Math.round(n * 100) / 100).toLocaleString('en-US');

  // ---- nodes ----------------------------------------------------------------------------------
  const COLOURS = new Set(['fill', 'stroke']);
  K.el = (tag, attrs = {}, ...kids) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] !== undefined && attrs[k] !== null) n.setAttribute(k, COLOURS.has(k) ? K.c(attrs[k]) : attrs[k]);
    n.append(...kids.flat().filter((x) => x !== null && x !== undefined && x !== false));
    return n;
  };
  // Waits stop for good once the player leaves the level, so a late animation can never touch the next one.
  K.wait = (ms) => new Promise((done) => {
    const mine = K.scope;
    if (K.fast) return Promise.resolve().then(() => mine === K.scope && done());
    setTimeout(() => mine === K.scope && done(), calm() ? Math.min(ms, 60) : ms);
  });

  // Gives a group the shared moves: at, move, pop, shake, fade, out.
  const rig = (n) => {
    n.at = (x, y) => { n.x0 = x; n.y0 = y; n.style.transition = 'none'; n.style.translate = `${x}px ${y}px`; return n; };
    n.move = (x, y, ms = 280) => {
      n.x0 = x; n.y0 = y;
      if (calm()) { n.at(x, y); return K.wait(0); }
      n.getBoundingClientRect();
      n.style.transition = `translate ${ms}ms cubic-bezier(.3,.8,.3,1)`; n.style.translate = `${x}px ${y}px`;
      return K.wait(ms);
    };
    const run = (frames, ms) => { if (!calm() && n.animate) n.animate(frames, { duration: ms, easing: 'ease-out' }); return K.wait(ms); };
    n.pop = (ms = 260) => run([{ scale: 1 }, { scale: 1.14 }, { scale: 1 }], ms);
    n.shake = (ms = 300) => run([{ rotate: '0deg' }, { rotate: '-5deg' }, { rotate: '5deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], ms);
    n.enter = (ms = 220) => run([{ opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1 }], ms);
    n.fade = (to, ms = 220) => { n.style.transition = calm() ? 'none' : `opacity ${ms}ms`; n.style.opacity = to; return K.wait(ms); };
    n.out = async (ms = 220) => { await n.fade(0, ms); n.remove(); };
    return n;
  };
  K.g = (x = 0, y = 0, ...kids) => { const n = K.el('g', { class: 'rig' }, ...kids); return rig(n).at(x, y); };
  K.clear = (n) => n.replaceChildren();
  K.rect = (x, y, w, h, fill, r = 8, more = {}) => K.el('rect', { x, y, width: w, height: h, rx: r, fill, ...more });
  K.circle = (x, y, r, fill, more = {}) => K.el('circle', { cx: x, cy: y, r, fill, ...more });
  K.path = (d, fill = 'none', more = {}) => K.el('path', { d, fill, ...more });
  K.line = (x1, y1, x2, y2, stroke = 'line', w = 3, more = {}) => K.el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round', ...more });

  // ---- text -----------------------------------------------------------------------------------
  let pen;
  K.measure = (str, size = 16, weight = 600) => {
    pen = pen || document.createElement('canvas').getContext('2d');
    pen.font = `${weight} ${size}px Gabarito, "Trebuchet MS", sans-serif`;
    return pen.measureText(String(str)).width;
  };
  // x,y is the middle of the text. With `w` it wraps to `lines`, then shrinks, and never goes below 13.
  K.text = (x, y, str, { size = 16, weight = 600, fill = 'ink', anchor = 'middle', w = 0, lines = 2 } = {}) => {
    const wrap = (s) => {
      const out = []; let row = '';
      for (const word of String(str).split(' ')) {
        const next = row ? `${row} ${word}` : word;
        if (row && K.measure(next, s, weight) > w) { out.push(row); row = word; } else row = next;
      }
      return [...out, row];
    };
    let rows = w ? wrap(size) : [String(str)];
    while (w && size > 13 && (rows.length > lines || rows.some((r) => K.measure(r, size, weight) > w))) { size -= 1; rows = wrap(size); }
    const over = w && (rows.length > lines || rows.some((r) => K.measure(r, size, weight) > w + 1)); // told to the checkers, never seen by players
    const gap = size * 1.12, n = K.el('text', { ...(over ? { 'data-over': rows.length } : {}), x, y, 'font-size': size, 'font-weight': weight, fill, 'text-anchor': anchor });
    rows.forEach((r, i) => n.append(Object.assign(K.el('tspan', { x, y: y + (i - (rows.length - 1) / 2) * gap + size * 0.35 }), { textContent: r })));
    return n;
  };

  // ---- pieces ---------------------------------------------------------------------------------
  // A chunky game piece. x,y is its middle. Call set({ label, fill, mark }) to change it later.
  K.tile = ({ x = 0, y = 0, w = 56, h = 56, fill = 'paper', label, sub, art, artSize, size = 18, r = 12, depth = 4, mark, dim } = {}) => {
    const n = K.g(x, y), face = K.el('g', { class: 'face' });
    n.append(face);
    const o = { fill, label, sub, art, size, mark, dim };
    n.set = (next = {}) => {
      Object.assign(o, next); K.clear(face);
      const deep = K.PASTELS.includes(o.fill) || o.fill === 'paper' ? `${o.fill}-d` : 'line';
      if (depth) face.append(K.rect(-w / 2, -h / 2 + depth, w, h, deep, r));
      face.append(K.rect(-w / 2, -h / 2, w, h, o.fill, r, o.mark ? { stroke: { good: 'good', bad: 'bad', pick: 'ink' }[o.mark] || o.mark, 'stroke-width': 3.5 } : {}));
      const s = artSize || Math.min(w, h) * (o.label !== undefined ? 0.55 : 0.78);
      if (o.art) face.append(K.art(o.art, 0, o.label !== undefined ? -h * 0.14 : 0, s));
      if (o.label !== undefined && o.label !== null) face.append(K.text(0, o.art ? h * 0.3 : o.sub ? -h * 0.13 : 0, o.label, { size: o.size, fill: 'on', w: w - 8, lines: o.art || o.sub ? 1 : Math.max(1, Math.floor(h / (o.size * 1.15))) }));
      if (o.sub !== undefined && o.sub !== null) face.append(K.text(0, h * 0.24, o.sub, { size: 14, weight: 500, fill: 'on', w: w - 6, lines: 1 }));
      n.style.opacity = o.dim ? 0.38 : 1;
      return n;
    };
    n.w = w; n.h = h;
    return n.set();
  };
  // A dashed place that a piece can go.
  K.slot = ({ x, y, w = 60, h = 60, label, r = 12, fill = 'well' }) => {
    const n = K.g(x, y, K.rect(-w / 2, -h / 2, w, h, fill, r, { stroke: 'line', 'stroke-width': 2, 'stroke-dasharray': '5 6' }));
    if (label !== undefined) n.append(K.text(0, 0, label, { size: 15, weight: 500, fill: 'soft', w: w - 8 }));
    n.w = w; n.h = h; n.id0 = null;
    return n;
  };
  K.btn = ({ x, y, w = 132, h = 50, label, fill = 'butter', on, size = 18 }) => K.tap(K.tile({ x, y, w, h, label, fill, size, r: h / 2 }), on, label);

  // A road, wire or pipe with a wide touch area and an optional number on it.
  K.link = (x1, y1, x2, y2, { w = 7, stroke = 'line', label, at = 0.5, dash, size = 15 } = {}) => {
    const n = K.g(0, 0), ln = K.line(x1, y1, x2, y2, stroke, w, dash ? { 'stroke-dasharray': dash } : {});
    n.append(K.line(x1, y1, x2, y2, 'transparent', 34, { class: 'hit' }), ln);
    n.mid = [x1 + (x2 - x1) * at, y1 + (y2 - y1) * at];
    if (label !== undefined) {
      const lw = Math.max(28, K.measure(label, size) + 14);
      n.append(K.rect(n.mid[0] - lw / 2, n.mid[1] - 13, lw, 26, 'paper', 13, { stroke: 'line', 'stroke-width': 1.5 }), K.text(n.mid[0], n.mid[1], label, { size, fill: 'on' }));
    }
    n.set = ({ stroke: s, w: nw, dash: d }) => { if (s) ln.setAttribute('stroke', K.c(s)); if (nw) ln.setAttribute('stroke-width', nw); if (d !== undefined) ln.setAttribute('stroke-dasharray', d); return n; };
    return n;
  };

  // A small ruled grid of text. cell(r, c) gives a rigged group with set({ fill, label, mark }).
  K.table = ({ x, y, cols, rows, cw, rh = 34, head, size = 15 }) => {
    const n = K.g(x, y), wide = Array.isArray(cw) ? cw : cols.map(() => cw), left = wide.map((_, i) => wide.slice(0, i).reduce((a, b) => a + b, 0)), cells = [];
    cols.forEach((c, i) => n.append(K.text(left[i] + wide[i] / 2, rh / 2, c, { size: 14, weight: 700, fill: 'soft', w: wide[i] - 6, lines: 1 })));
    rows.forEach((row, r) => {
      cells.push(row.map((v, c) => {
        const cell = K.tile({ x: left[c] + wide[c] / 2, y: rh * (r + 1.5), w: wide[c] - 3, h: rh - 3, r: 6, depth: 0, label: v, size, fill: head === c ? 'lilac' : 'paper' });
        n.append(cell); return cell;
      }));
    });
    n.cell = (r, c) => cells[r][c]; n.cells = cells; n.w = wide.reduce((a, b) => a + b, 0); n.h = rh * (rows.length + 1);
    return n;
  };
  // Small text that rises and fades: "+3", "late", "missed".
  K.float = (parent, x, y, str, fill = 'ink') => {
    const n = K.g(x, y, K.text(0, 0, str, { size: 18, weight: 700, fill }));
    parent.append(n);
    if (K.fast) { n.remove(); return K.wait(0); }
    n.move(x, y - 26, 620); setTimeout(() => n.out(200), 480);
    return K.wait(300);
  };
  // Walks a piece along points at a steady pace.
  K.walk = async (n, points, perUnit = 2.2) => {
    for (const [x, y] of points) await n.move(x, y, Math.max(90, Math.hypot(x - n.x0, y - n.y0) * perUnit));
  };

  // ---- touch ----------------------------------------------------------------------------------
  K.tap = (n, fn, label) => {
    n.classList.add('tap'); n.setAttribute('role', 'button'); n.setAttribute('tabindex', '0');
    if (label !== undefined) n.setAttribute('aria-label', label);
    n.addEventListener('click', (e) => { e.stopPropagation(); fn(e); });
    n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); fn(e); } });
    return n;
  };
  K.point = (n, e) => { const svg = n.ownerSVGElement, p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  // Drag a rigged piece onto a zone { id, x, y, w, h }. A press without a drag calls onTap, so every drag needs a tap way too.
  K.drag = (n, { zones, onDrop, onTap, label }) => {
    n.classList.add('tap', 'drag'); n.setAttribute('role', 'button'); n.setAttribute('tabindex', '0');
    if (label !== undefined) n.setAttribute('aria-label', label);
    let from = null;
    n.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      const p = K.point(n, e); from = { p, x: n.x0, y: n.y0, moved: false };
      try { n.setPointerCapture(e.pointerId); } catch { /* a scripted pointer has no capture */ }
    });
    n.addEventListener('pointermove', (e) => {
      if (!from) return;
      const p = K.point(n, e), dx = p[0] - from.p[0], dy = p[1] - from.p[1];
      if (!from.moved && Math.hypot(dx, dy) < 7) return;
      if (!from.moved) { from.moved = true; n.parentNode.append(n); n.classList.add('held'); }
      n.at(from.x + dx, from.y + dy);
    });
    const end = (e) => {
      if (!from) return;
      const was = from; from = null; n.classList.remove('held');
      if (!was.moved) return;
      n.dragged = true; setTimeout(() => { n.dragged = false; }, 0);
      const near = zones().map((z) => ({ z, d: Math.hypot(Math.max(0, Math.abs(n.x0 - z.x) - z.w / 2), Math.max(0, Math.abs(n.y0 - z.y) - z.h / 2)), c: Math.hypot(n.x0 - z.x, n.y0 - z.y) }))
        .filter((o) => o.d < 26).sort((a, b) => a.d - b.d || a.c - b.c)[0];
      const back = () => n.move(was.x, was.y, 200);
      if (e.type === 'pointercancel' || !near || onDrop(near.z.id) === false) { back(); K.sfx('soft'); }
    };
    n.addEventListener('pointerup', end); n.addEventListener('pointercancel', end);
    n.addEventListener('click', (e) => { e.stopPropagation(); if (!n.dragged && onTap) onTap(); });
    n.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && onTap) { e.preventDefault(); e.stopPropagation(); onTap(); } });
    return n;
  };

  // ---- sound ----------------------------------------------------------------------------------
  let ac;
  const TUNES = { tap: [[520, 0, 0.05]], place: [[330, 0, 0.07], [440, 0.05, 0.08]], soft: [[240, 0, 0.08]], no: [[196, 0, 0.1], [165, 0.08, 0.14]], good: [[523, 0, 0.09], [659, 0.08, 0.12]], coin: [[988, 0, 0.06], [1319, 0.06, 0.16]], whoosh: [[300, 0, 0.12, 620]], win: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.12], [1047, 0.3, 0.26]] };
  K.sfx = (name) => {
    if (!K.sound || K.fast || !TUNES[name]) return;
    try {
      ac = ac || new (root.AudioContext || root.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      for (const [f, at, len, to] of TUNES[name]) {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
        o.type = 'triangle'; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len + 0.08);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len + 0.1);
      }
    } catch { /* no sound is fine */ }
  };
  K.buzz = (ms = 8) => { try { if (!K.fast) navigator.vibrate?.(ms); } catch { /* not on this device */ } };

  // ---- pictures -------------------------------------------------------------------------------
  // Drawn in a 48 by 48 box around 0,0. Light comes from the top left, so the right side takes the darker shade.
  const R = K.rect, C = K.circle, P = K.path, L = K.line;
  const ART = {
    house: () => [P('M-17-2V19H17V-2Z', 'paper'), P('M6-2V19H17V-2Z', 'paper-d'), P('M-22 0 0-20 22 0Z', 'rose'), P('M0-20 22 0H8Z', 'rose-d'), R(-6, 5, 11, 14, 'lilac-d', 2), C(2, 12, 1.2, 'butter')],
    shop: () => [R(-19, -4, 38, 23, 'paper', 2), R(-14, 4, 13, 10, 'sky', 2), R(4, 3, 10, 16, 'lilac-d', 2), P('M-22-5-18-17H18L22-5Z', 'peach'), P('M-8-5-7-17H7L8-5Z', 'paper'), P('M-22-5a7 6 0 0 0 14 0 7 6 0 0 0 16 0 7 6 0 0 0 14 0Z', 'peach-d')],
    key: () => [C(-10, -6, 10, 'butter-d'), C(-11, -7, 10, 'butter'), C(-11, -7, 4, 'stage'), P('M-4-2 15 15 19 11 0-7Z', 'butter'), P('M9 9 4 14 8 18 13 13ZM15 14 11 18 14 21 19 17Z', 'butter-d')],
    lock: () => [P('M-9-3V-9a9 9 0 0 1 18 0V-3', 'none', { stroke: 'paper-d', 'stroke-width': 5 }), R(-15, -4, 30, 23, 'butter', 5), P('M5-4H10a5 5 0 0 1 5 5V14a5 5 0 0 1-5 5H5Z', 'butter-d'), C(0, 6, 3.4, 'on'), R(-1.4, 6, 2.8, 8, 'on', 1)],
    letter: () => [R(-19, -12, 38, 26, 'paper', 3), P('M-19-9 0 5 19-9V-11Q19-12 17-12H-17Q-19-12-19-10Z', 'paper-d'), P('M-19-10 0 4 19-10', 'none', { stroke: 'lilac-d', 'stroke-width': 2 }), C(0, 4, 4, 'rose')],
    parcel: () => [R(-17, -14, 34, 32, 'peach', 3), P('M6-14H14a3 3 0 0 1 3 3V15a3 3 0 0 1-3 3H6Z', 'peach-d'), R(-4, -14, 7, 32, 'butter', 0), R(-17, -3, 34, 6, 'butter', 0)],
    coat: () => [P('M-7-16H7L18-8 14 6 10 3V19H-10V3L-14 6-18-8Z', 'sky'), P('M3-16H7L18-8 14 6 10 3V19H3Z', 'sky-d'), P('M-7-16 0-5 7-16', 'paper'), C(0, 1, 1.5, 'on'), C(0, 9, 1.5, 'on')],
    plate: () => [C(1, 2, 19, 'paper-d'), C(0, 0, 19, 'paper'), C(0, 0, 11, 'none', { stroke: 'sky', 'stroke-width': 3 })],
    cup: () => [P('M10-6h5a6 6 0 0 1 0 13h-6', 'none', { stroke: 'rose-d', 'stroke-width': 4 }), P('M-15-10H12V9a8 8 0 0 1-8 8H-7a8 8 0 0 1-8-8Z', 'rose'), P('M5-10H12V9a8 8 0 0 1-8 8H1Z', 'rose-d'), R(-15, -12, 27, 5, 'peach', 2.5)],
    pot: () => [R(-23, -4, 46, 5, 'lilac-d', 2.5), P('M-17-7H17V10a7 7 0 0 1-7 7H-10a7 7 0 0 1-7-7Z', 'lilac'), P('M8-7H17V10a7 7 0 0 1-7 7H5Z', 'lilac-d'), R(-19, -11, 38, 5, 'paper-d', 2.5), C(0, -14, 3.4, 'butter-d')],
    spoon: () => [R(-2.4, -4, 5, 25, 'paper-d', 2.4), K.el('ellipse', { cx: 0, cy: -11, rx: 8, ry: 11, fill: 'paper-d' }), K.el('ellipse', { cx: -1, cy: -12, rx: 5.4, ry: 8, fill: 'paper' })],
    book: () => [R(-15, -18, 31, 36, 'sage-d', 3), R(-15, -18, 27, 34, 'sage', 3), R(-10, -10, 16, 4, 'paper', 2), R(-10, -3, 11, 3, 'paper', 1.5), R(-13, 13, 28, 4, 'paper', 1)],
    card: () => [R(-18, -12, 36, 25, 'paper-d', 3), R(-18, -14, 36, 25, 'paper', 3), R(-14, -9, 18, 4, 'rose', 2), R(-14, -2, 28, 3, 'paper-d', 1.5), R(-14, 4, 22, 3, 'paper-d', 1.5)],
    coin: () => [C(1.5, 2, 17, 'butter-d'), C(0, 0, 17, 'butter'), C(0, 0, 11.5, 'none', { stroke: 'butter-d', 'stroke-width': 2.4 })],
    bulb: () => [C(0, -6, 14, 'butter'), P('M-7 4H7V12H-7Z', 'butter'), R(-7, 10, 14, 5, 'paper-d', 1.5), R(-5, 16, 10, 4, 'soft', 2), P('M-4 4-5-4 0-1 5-4 4 4', 'none', { stroke: 'butter-d', 'stroke-width': 2 })],
    bulboff: () => [C(0, -6, 14, 'paper-d'), P('M-7 4H7V12H-7Z', 'paper-d'), R(-7, 10, 14, 5, 'lilac-d', 1.5), R(-5, 16, 10, 4, 'soft', 2), P('M-4 4-5-4 0-1 5-4 4 4', 'none', { stroke: 'soft', 'stroke-width': 2 })],
    car: () => [P('M-13-5-8-14H7L14-5Z', 'sky'), R(-21, -6, 42, 15, 'rose', 6), P('M4-6H15a6 6 0 0 1 6 6V3a6 6 0 0 1-6 6H4Z', 'rose-d'), C(-11, 10, 5.4, 'on'), C(11, 10, 5.4, 'on'), C(-11, 10, 2, 'paper'), C(11, 10, 2, 'paper')],
    van: () => [R(-22, -15, 30, 25, 'paper', 3), P('M8-9H15L22 0V10H8Z', 'sky-d'), P('M11-6H14L19 1H11Z', 'paper'), R(-18, -8, 20, 5, 'peach', 2), C(-11, 11, 5.4, 'on'), C(12, 11, 5.4, 'on'), C(-11, 11, 2, 'paper'), C(12, 11, 2, 'paper')],
    dog: () => [P('M-14 18V4Q-14-4-4-4H6L8 18H2V9H-7V18Z', 'peach'), C(9, -8, 10, 'peach'), P('M2-15Q-4-16-3-4 3-2 4-9ZM15-15Q21-16 20-4 15-3 14-9Z', 'peach-d'), C(6, -9, 1.6, 'on'), C(13, -9, 1.6, 'on'), K.el('ellipse', { cx: 9.5, cy: -4.5, rx: 2.6, ry: 1.9, fill: 'on' }), P('M-14 5Q-21 2-19-6', 'none', { stroke: 'peach-d', 'stroke-width': 4 })],
    flower: () => [L(0, 0, 0, 20, 'sage-d', 3.4), P('M0 14Q9 13 11 6 2 6 0 14Z', 'sage'), ...[0, 72, 144, 216, 288].map((a) => C(8 * Math.sin(a * 0.01745), -7 - 8 * Math.cos(a * 0.01745), 6.4, 'rose')), C(0, -7, 5, 'butter')],
    bush: () => [R(-3, 6, 6, 14, 'peach-d', 2), C(-9, 2, 10, 'sage'), C(9, 2, 10, 'sage-d'), C(0, -8, 12, 'sage')],
    sandwich: () => [P('M-20 9H20V13a4 4 0 0 1-4 4H-16a4 4 0 0 1-4-4Z', 'butter-d'), R(-22, 3, 44, 6, 'sage', 3), R(-20, -2, 40, 5, 'rose', 2), P('M-20-2Q-20-16 0-16T20-2Z', 'butter')],
    shoe: () => [P('M-17-10H-4Q-2 0 12 2 20 4 20 12H-17Z', 'sky'), R(-19, 11, 40, 6, 'paper-d', 3), P('M-4-4 2-7M0 0 5-4', 'none', { stroke: 'paper', 'stroke-width': 2.4 })],
    sock: () => [P('M-9-19H7V4Q7 8 12 9 18 11 15 17 12 20 2 18-9 15-9 6Z', 'lilac'), R(-9, -19, 16, 6, 'rose', 2), P('M-9-7H7V-3H-9Z', 'paper')],
    clock: () => [C(1.4, 2, 18, 'lilac-d'), C(0, 0, 18, 'lilac'), C(0, 0, 13, 'paper'), L(0, 0, 0, -8, 'on', 2.6), L(0, 0, 6, 3, 'on', 2.6)],
    phone: () => [R(-11, -20, 24, 40, 'soft', 5), R(-12, -20, 23, 39, 'on', 5), R(-9, -15, 17, 27, 'sky', 2), C(-0.5, 15.5, 1.8, 'paper')],
    radio: () => [L(6, -10, 15, -21, 'soft', 2.4), R(-20, -10, 40, 28, 'rose', 5), R(6, -10, 14, 28, 'rose-d', 5), C(-8, 4, 8, 'paper'), C(-8, 4, 4, 'rose-d'), R(4, -4, 12, 4, 'butter', 2), C(10, 9, 3.4, 'paper')],
    box: () => [R(-17, -9, 34, 27, 'peach', 2), P('M5-9H17V18H5Z', 'peach-d'), P('M-17-9-22-17H-3L0-9ZM17-9 22-17H3L0-9Z', 'butter')],
    jar: () => [R(-13, -10, 26, 29, 'sky', 6), P('M4-10H13V13a6 6 0 0 1-6 6H4Z', 'sky-d'), R(-11, 0, 22, 12, 'paper', 2), R(-12, -18, 24, 8, 'rose', 3)],
    ticket: () => [P('M-20-11H20V-4a4 4 0 0 0 0 8V11H-20V4a4 4 0 0 0 0-8Z', 'butter'), P('M8-11H20V-4a4 4 0 0 0 0 8V11H8Z', 'butter-d'), L(8, -9, 8, 9, 'paper', 2, { 'stroke-dasharray': '2 5' })],
    flag: () => [L(-10, -20, -10, 20, 'soft', 3.4), P('M-10-19Q2-24 16-16V0Q2-8-10-2Z', 'rose')],
    tapwater: () => [R(-17, -9, 22, 9, 'paper-d', 3), P('M2-9H8a7 7 0 0 1 7 7V6H6V1H2Z', 'paper-d'), R(-8, -18, 5, 10, 'soft', 1), R(-14, -20, 17, 5, 'rose', 2.5), P('M10.500 10Q5 17 10.500 20 16 17 10.500 10Z', 'sky-d')],
    drop: () => [P('M0-19Q15 0 13 8A13 12 0 0 1-13 8Q-15 0 0-19Z', 'sky'), P('M0-19Q15 0 13 8A13 12 0 0 1 2 19Q9 6 0-19Z', 'sky-d')],
    star: () => [P('M0-19 5.600-6.500 19-5 9 4 12 18 0 11-12 18-9 4-19-5-5.600-6.500Z', 'butter', { stroke: 'butter-d', 'stroke-width': 1.6 })],
    cake: () => [R(-18, -2, 36, 19, 'rose', 3), R(-18, 6, 36, 4, 'paper', 0), P('M-18-1Q-12 5-6-1T6-1 18-1V-4H-18Z', 'paper'), R(-1.500, -14, 3, 10, 'sky', 1), C(0, -17, 2.600, 'butter')],
    bread: () => [P('M-18-4Q-20-15-6-15H8Q21-14 18-4V16H-18Z', 'peach'), P('M8-15Q21-14 18-4V16H6V-4Q9-10 8-15Z', 'peach-d'), P('M-11-6V8M-3-6V8', 'none', { stroke: 'butter', 'stroke-width': 3 })],
    basket: () => [P('M-13-4Q-12-19 0-19T13-4', 'none', { stroke: 'peach-d', 'stroke-width': 4 }), P('M-20-5H20L15 17H-15Z', 'peach'), P('M5-5H20L15 17H4Z', 'peach-d'), R(-22, -8, 44, 6, 'butter', 3)],
    plug: () => [R(-8, -20, 4, 11, 'paper-d', 1), R(4, -20, 4, 11, 'paper-d', 1), P('M-13-10H13V0a12 12 0 0 1-26 0Z', 'lilac'), P('M4-10H13V0a12 12 0 0 1-10 11Z', 'lilac-d'), L(0, 12, 0, 20, 'soft', 4)],
    umbrella: () => [P('M-20 0A20 19 0 0 1 20 0Q13-5 7 0 0-5-7 0-13-5-20 0Z', 'sky'), P('M0-19A20 19 0 0 1 20 0Q13-5 7 0 6-13 0-19Z', 'sky-d'), P('M0-3V14a5 5 0 0 0 9 0', 'none', { stroke: 'soft', 'stroke-width': 3 })],
    camera: () => [R(-20, -10, 40, 27, 'lilac', 5), R(-8, -16, 16, 8, 'lilac-d', 3), C(0, 4, 10, 'paper'), C(0, 4, 6, 'sky-d'), C(13, -4, 2.200, 'butter')],
    bell: () => [P('M-14 9Q-10 4-10-4a10 10 0 0 1 20 0Q10 4 14 9Z', 'butter'), P('M3-13.500A10 10 0 0 1 10-4Q10 4 14 9H5Q7-4 3-13.500Z', 'butter-d'), C(0, 13, 4, 'peach-d'), C(0, -16, 2.600, 'butter-d')],
    bag: () => [P('M-8-10V-14a8 7 0 0 1 16 0V-10', 'none', { stroke: 'sage-d', 'stroke-width': 4 }), R(-17, -11, 34, 30, 'sage', 7), P('M6-11H10a7 7 0 0 1 7 7V12a7 7 0 0 1-7 7H6Z', 'sage-d'), R(-10, 2, 17, 11, 'paper', 3)],
  };
  K.artNames = Object.keys(ART);
  K.addArt = (more) => { Object.assign(ART, more); K.artNames = Object.keys(ART); };
  K.art = (name, x = 0, y = 0, size = 48) => {
    if (!ART[name]) throw new Error(`No picture called "${name}"`);
    return K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})`, 'aria-hidden': 'true' }, ...ART[name]());
  };
  // Townsfolk. The same number always gives the same person.
  K.person = (i, x = 0, y = 0, size = 48) => {
    const skin = ['#f3cdb0', '#c98f6b', '#8d5a3f', '#e6b48f', '#6d4431', '#f7dcc6'][i % 6], hair = ['#4a3550', '#8a5a3c', '#2e2438', '#c98a4b', '#7d6b8f', '#b8543f'][(i * 5 + 2) % 6], top = K.PASTELS[(i * 7 + 1) % 6], cut = i % 4;
    return K.el('g', { transform: `translate(${x} ${y}) scale(${size / 48})`, 'aria-hidden': 'true' },
      cut === 1 ? P('M-13 8Q-15-20 0-20T13 8Z', hair) : null, P('M-17 22Q-17 7 0 7T17 22Z', top), P('M4 7.300Q17 9 17 22H6Q8 13 4 7.300Z', `${top}-d`), C(0, -5, 11.500, skin),
      cut === 0 ? P('M-12-4Q-13-18 0-18T12-4Q7-11 0-11T-12-4Z', hair) : cut === 1 ? P('M-11-6Q-8-17 0-17T11-6Q2-9-2-13-5-8-11-6Z', hair) : cut === 2 ? [C(0, -18, 5, hair), P('M-12-5Q-12-17 0-17T12-5Q6-12 0-12T-12-5Z', hair)] : P('M-12-7Q-10-20 3-18 14-17 12-6 8-12-2-11-8-11-12-7Z', hair),
      C(-4, -4, 1.500, '#33284d'), C(4, -4, 1.500, '#33284d'), P('M-3 1Q0 3.500 3 1', 'none', { stroke: '#33284d', 'stroke-width': 1.500, 'stroke-linecap': 'round' }));
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
