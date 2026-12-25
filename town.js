// The town: one landmark for each part on the map, and in each part streets of buildings with twenty windows each. A finished level lights one window.
(function (root) {
  const { ODD } = root, { K } = ODD;
  const R = K.rect, C = K.circle, P = K.path;
  const mix = (name, part, dark = '#3b2c63') => `color-mix(in srgb, var(--${name}-d) ${part}%, ${dark})`;
  const paint = (n, fill) => { n.setAttribute('fill', fill); return n; };

  // The pigeon who does the jobs. The feet are at 0,0.
  ODD.bird = () => K.el('g', {},
    K.path('M-7-8V-1M6-8V-1M-11 0H-3M2 0H10', 'none', { stroke: '#e58f6a', 'stroke-width': 3, 'stroke-linecap': 'round' }),
    P('M-20-46Q-30-24-14-9-4-3 8-8 22-14 22-34 20-48 4-50Z', '#b9b2d6'), P('M8-49Q22-46 22-32 20-12 4-7 12-20 8-49Z', '#9a90c2'),
    P('M-24-40Q-42-30-40-16-28-18-17-12Z', '#8d82b8'), P('M-18-40Q-22-20-4-14 8-18 6-36-6-44-18-40Z', '#a59cca'),
    P('M-15-46Q-18-28-10-10L12-10Q20-24 16-47Z', '#ffd98a'), P('M7-47H16Q20-24 12-10H4Q10-28 7-47Z', '#f3bf66'), P('M-16-30H19V-23H-14Z', '#fff'),
    K.el('g', { class: 'head' }, P('M-9-46Q-10-62 0-64 14-64 15-46 3-40-9-46Z', '#8fbfa9'), C(4, -66, 14, '#b9b2d6'), P('M10-79Q19-74 18-64 15-54 6-52 14-66 10-79Z', '#9a90c2'),
      P('M16-68 28-63 16-59Z', '#ffb58f'), P('M16-63.500H28L16-59Z', '#e58f6a'), C(8, -69, 4.600, '#fff'), C(9.200, -69, 2.500, '#33284d'), K.el('rect', { class: 'lid', x: 3, y: -74, width: 10, height: 9.600, rx: 4, fill: '#9a90c2' }),
      P('M-8-73Q-6-86 8-84 16-82 17-75L22-74 21-71-8-72Z', '#e58fa3'), P('M8-84Q16-82 17-75L22-74 21-71 8-71.500Z', '#c96d86')));

  const ROOFS = [
    (w, y, c) => [R(-w / 2 - 4, y - 8, w + 8, 10, mix(c, 72), 3), R(w / 2 - 28, y - 26, 16, 14, mix(c, 60), 2), P(`M${w / 2 - 30} ${y - 26}L${w / 2 - 20} ${y - 35} ${w / 2 - 10} ${y - 26}Z`, mix(c, 48)), R(w / 2 - 26, y - 13, 3, 6, mix(c, 48), 0), R(w / 2 - 17, y - 13, 3, 6, mix(c, 48), 0)],
    (w, y, c) => [P(`M${-w / 2 - 6} ${y}L0 ${y - 32} ${w / 2 + 6} ${y}Z`, mix(c, 66)), P(`M0 ${y - 32}L${w / 2 + 6} ${y}H${w / 5}Z`, mix(c, 52)), C(0, y - 11, 6, mix('butter', 82))],
    (w, y, c) => [R(-w / 2 - 3, y - 6, w + 6, 8, mix(c, 72), 2), P(`M${-w / 3} ${y - 6}A${w / 3} ${w / 3.2} 0 0 1 ${w / 3} ${y - 6}Z`, mix(c, 62)), P(`M${w / 12} ${y - 6 - w / 3.3}A${w / 3} ${w / 3.2} 0 0 1 ${w / 3} ${y - 6}H${w / 8}Z`, mix(c, 50)), R(-1.500, y - 22 - w / 3.2, 3, 18, mix(c, 50), 1)],
    (w, y, c) => [P(`M${-w / 2 - 4} ${y}L${-w / 2 + 10} ${y - 24}H${w / 2 - 10}L${w / 2 + 4} ${y}Z`, mix(c, 62)), P(`M${w / 5} ${y - 24}H${w / 2 - 10}L${w / 2 + 4} ${y}H${w / 4}Z`, mix(c, 50)), R(-w / 2 + 16, y - 36, 9, 14, mix(c, 50), 1), R(-w / 2 + 14, y - 38, 13, 4, mix(c, 72), 1)],
    (w, y, c) => [R(-w / 2 - 3, y - 6, w + 6, 8, mix(c, 72), 2), R(-w / 4, y - 20, w / 2, 14, mix(c, 60), 2), K.line(w / 8, y - 20, w / 8, y - 44, mix(c, 50), 2), C(w / 8, y - 45, 2.600, 'rose')],
  ];
  const SHAPES = [[4, 5], [5, 4], [4, 5], [2, 10], [5, 4]];
  const BASE = 296, WIN = { w: 12, h: 13, gx: 7, gy: 7 };

  // done(id) gives the twenty scores of a job: '0' for not yet, '1' to '3' for coins earned.
  // Each part of town has its own view behind the houses. Colours come from the page, as --road, --below, --hills and --far.
  const VIEWS = { jobs: 'city', calls: 'water', words: 'city', classics: 'fair', maps: 'peaks', numbers: 'city', wits: 'peaks' };
  const cloud = (r, cx, cy) => P(`M${cx} ${cy}h${r.int(50, 90)}a9 9 0 0 0-4-17 16 16 0 0 0-30-6 13 13 0 0 0-22 6 9 9 0 0 0-4 17Z`, 'light-dark(#ffffff88, #ffffff18)');
  const skyline = (r, W, base, lo, hi) => { let d = ''; for (let bx = 10; bx < W; bx += r.int(34, 74)) { const bw = r.int(24, 52), bh = r.int(lo, hi); d += `M${bx} ${base}V${base - bh}H${bx + bw}V${base}Z`; } return P(d, 'var(--far)'); };

  ODD.drawTown = ({ side = 'jobs', done, has = () => true, art = () => null, next, onPick, fresh = [], least = 0 }) => {
    const look = VIEWS[side] || 'city', across = look === 'water' || look === 'peaks', ground = ['var(--road)', 'var(--below)'];
    const svg = K.el('svg', { role: 'group', 'aria-label': 'The town' }), far = K.g(), near = K.g(), spots = {};
    // A street that is still short stands in the middle of the page.
    let x = 46, n = 0;
    for (const d of ODD.sides[side].streets) {
      const from = x, here = Object.keys(d.jobs).filter(has); if (!here.length) { n++; continue; }
      here.forEach((id, i) => {
        const [cols, rows] = SHAPES[(i + n) % SHAPES.length], colour = K.PASTELS[(n * 2 + i * 5 + 1) % 6];
        const w = cols * (WIN.w + WIN.gx) + 17, slot = Math.max(w + 14, 104), top = BASE - 54 - rows * (WIN.h + WIN.gy) - 8, cx = x + slot / 2, wall = mix(colour, 90);
        const b = K.el('g', { class: 'building', transform: `translate(${cx} 0)`, role: 'button', tabindex: 0 });
        const scores = done(id), count = [...scores].filter((s) => s !== '0').length;
        b.setAttribute('aria-label', `${ODD.info[id].name}, ${count} of ${ODD.TIERS} done`);
        b.append(...ROOFS[(n * 3 + i * 2) % ROOFS.length](w, top, colour), R(-w / 2, top, w, BASE - top, wall, 3), P(`M${w / 2 - 9} ${top}H${w / 2 - 3}A3 3 0 0 1 ${w / 2} ${top + 3}V${BASE}H${w / 2 - 9}Z`, mix(colour, 60)));
        for (let t = 0; t < ODD.TIERS; t++) {
          // Windows fill from the ground floor up.
          const c = t % cols, r = rows - 1 - Math.floor(t / cols), on = scores[t] !== '0', hot = fresh.indexOf(`${id}/${t}`);
          const pane = K.el('rect', { class: `window${hot >= 0 ? ' lit' : ''}`, x: -w / 2 + 12 + c * (WIN.w + WIN.gx) - 0.5, y: top + 9 + r * (WIN.h + WIN.gy), width: WIN.w, height: WIN.h, rx: 2 });
          paint(pane, on ? (scores[t] === '3' ? '#ffeeb5' : '#f2c873') : mix(colour, 40, '#33265a'));
          if (hot >= 0) pane.style.animationDelay = `${0.5 + Math.min(hot, 12) * 0.12}s`;
          b.append(pane);
        }
        const aw = colour === 'butter' ? 'rose' : 'butter', fy = BASE - 40, icon = art(id);
        b.append(R(-w / 2 + 6, fy + 10, w / 2 - 8, 22, '#ffe9ae', 2), R(3, fy + 8, Math.min(18, w / 2 - 12), 32, mix(colour, 34), 2), R(-w / 2 - 2, fy - 6, w + 4, 8, `var(--${aw})`, 2));
        for (let a = 0, k = Math.round(w / 12); a < k; a++) b.append(P(`M${-w / 2 - 2 + a * (w + 4) / k} ${fy + 2}h${(w + 4) / k}a${(w + 4) / k / 2} 6 0 0 1 ${-(w + 4) / k} 0Z`, a % 2 ? '#fff' : `var(--${aw}-d)`));
        // A place that has a picture of its own hangs it out as a sign.
        if (icon) b.append(K.line(0, top - 2, 0, top - 14, mix(colour, 50), 4), C(0, top - 28, 21, mix(colour, 50)), C(0, top - 28, 18, '#fffaf0'), K.art(icon, 0, top - 28, 25));
        // The name sits on the pavement. The next job's name gets a lit sign.
        const isNext = next === id, sign = K.el('g', { class: 'shopname' });
        const label = K.text(0, BASE + 31, ODD.info[id].name, { size: 14, weight: 600, fill: isNext ? 'on' : '#ffffff', w: slot - 14 });
        sign.append(R(-slot / 2 + 4, BASE + 12, slot - 8, 38, isNext ? 'butter' : 'transparent', 10, { class: 'plate' }), label);
        b.append(sign);
        b.append(K.rect(-slot / 2, top - 50, slot, BASE + 50 - top + 50, 'transparent', 0));
        K.tap(b, () => onPick(id), b.getAttribute('aria-label')); b.classList.remove('tap');
        near.append(b); spots[id] = { x: cx, roof: icon ? top - 46 : top }; x += slot;
      });
      // A lamp and a street sign between streets.
      const mx = (from + x) / 2;
      near.append(K.text(mx, BASE + 68, d.name, { size: 15, weight: 700, fill: '#ffffff', w: x - from, lines: 1 }));
      near.append(K.line(x + 20, BASE + 4, x + 20, BASE - 70, '#4b3b78', 4), P(`M${x + 6} ${BASE - 70}H${x + 34}L${x + 28} ${BASE - 86}H${x + 12}Z`, '#ffe9ae'), R(x + 4, BASE - 72, 32, 4, '#4b3b78', 2));
      near.append(C(x + 46, BASE - 8, 13, '#6f9d86'), C(x + 58, BASE - 5, 10, '#5b8974'), C(x + 34, BASE - 4, 9, '#86b397'));
      x += 72; n++;
    }
    const W = Math.max(x + 10, least), H = 384, UP = 26, shift = (W - x - 10) / 2; // UP: room for the signs on the tallest roofs
    if (shift) { near.setAttribute('transform', `translate(${shift} 0)`); for (const id in spots) spots[id].x += shift; }
    svg.setAttribute('viewBox', `0 ${-UP} ${W} ${H + UP}`); svg.style.aspectRatio = `${W} / ${H + UP}`;
    // Far hills, then a pale skyline, then the street itself.
    const r = ODD.rng(side === 'calls' ? 'ridge' : side === 'jobs' ? 'sky' : side); let hills = `M0 ${BASE}V200`;
    const snow = [];
    if (across) for (let hx = 0; hx < W; hx += 230) { const px = hx + r.int(90, 130), py = r.int(70, 130), ey = r.int(190, 230); hills += `L${px} ${py}L${hx + 230} ${ey}`; snow.push(P(`M${px} ${py}l-16 ${25}l10-6 7 8 8-9 9 6Z`, 'light-dark(#ffffffcc, #ffffff55)')); }
    else for (let hx = 0; hx < W; hx += 300) hills += `Q${hx + 150} ${r.int(110, 190)} ${hx + 300} ${r.int(180, 215)}`;
    far.append(P(`${hills}V${BASE}Z`, 'var(--hills)'), ...snow);
    if (look === 'city') far.append(skyline(r, W, BASE, 70, 170));
    // The fair: big wheels and striped tents.
    else if (look === 'fair') for (let bx = 60; bx < W; bx += r.int(150, 230)) {
      if (r.chance(0.4)) { const q = r.int(44, 58), cy = BASE - q - 16; far.append(P(`M${bx - 24} ${BASE}L${bx} ${cy}L${bx + 24} ${BASE}`, 'none', { stroke: 'var(--far)', 'stroke-width': 5 }), C(bx, cy, q, 'none', { stroke: 'var(--far)', 'stroke-width': 5 })); for (let a = 0; a < 8; a++) { const ux = Math.cos(a * Math.PI / 4) * q, uy = Math.sin(a * Math.PI / 4) * q; far.append(K.line(bx, cy, bx + ux, cy + uy, 'var(--far)', 2.5), C(bx + ux, cy + uy, 7, 'var(--far)')); } }
      else { const tw = r.int(46, 66), th = r.int(66, 100); far.append(P(`M${bx - tw} ${BASE}V${BASE - th * 0.5}Q${bx - tw * 0.3} ${BASE - th * 0.62} ${bx} ${BASE - th}Q${bx + tw * 0.3} ${BASE - th * 0.62} ${bx + tw} ${BASE - th * 0.5}V${BASE}Z`, 'var(--far)'), P(`M${bx} ${BASE - th}v-16l14 5-14 5`, 'var(--far)')); }
    }
    else for (let bx = 6; bx < W; bx += r.int(26, 60)) { const th = r.int(26, 52); far.append(P(`M${bx} ${BASE}L${bx + 13} ${BASE - th}L${bx + 26} ${BASE}Z`, 'var(--far)')); }
    for (let cx = 120; cx < W; cx += r.int(260, 520)) { const cy = r.int(50, 96); far.append(cloud(r, cx, cy)); }
    const water = K.g(); if (look === 'water') for (let wx = 30; wx < W; wx += r.int(70, 150)) { const wy = BASE + r.int(56, 82); water.append(P(`M${wx} ${wy}q6-5 12 0t12 0 12 0`, 'none', { stroke: 'light-dark(#ffffff55, #ffffff22)', 'stroke-width': 2, 'stroke-linecap': 'round' })); }
    svg.append(far, R(0, BASE, W, 10, ground[0], 0), R(0, BASE + 10, W, H, ground[1], 0), water, near);
    if (next && spots[next]) { const s = spots[next], b = s.roof < 72 ? K.g(s.x + 30, BASE + 9, ODD.bird()) : K.g(s.x - 8, s.roof - 4, ODD.bird()); b.classList.add('perch'); svg.append(b); }
    svg.spot = spots; svg.wide = W;
    return svg;
  };

  // The whole town at one glance: a landmark for each part, on terraces when the page is tall and in one row when it is wide.
  // Twenty windows stand for the whole part, so the one being worked on glows a little more with every level.
  const MARKS = { jobs: ['key', 'peach', 0], calls: ['phone', 'sky', 4], words: ['book', 'rose', 1], classics: ['trophy', 'butter', 2], maps: ['compass', 'sage', 3], numbers: ['die', 'lilac', 0], wits: ['bulb', 'sky', 1] };
  const ROWS = [[], [1], [2], [1, 2], [2, 2], [2, 3], [3, 3], [2, 3, 2]];
  ODD.drawMap = ({ list, next, w, h, onPick }) => {
    const tall = w < h * 1.15 || w < 560, rows = tall ? ROWS[list.length] : [list.length], TOP = 36, need = tall ? rows.length * 128 + TOP : 300, W = Math.round(Math.max(tall ? 360 : 620, tall ? 0 : list.length * 160, need * w / h)), H = Math.round(W * h / w);
    const svg = K.el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', 'aria-label': 'The town', class: 'map' }), r = ODD.rng('map'), deep = tall && rows.length > 1 ? (H - TOP) / rows.length : H, size = Math.min(tall ? 1.12 : 1.9, (deep - 48) / 140, (W / Math.max(...rows) - 16) / 100);
    const at = rows.map((_, k) => (tall && rows.length > 1 ? TOP + deep * (k + 1) - 44 : H - 62)), first = at[0];
    let hills = `M0 ${first}V${first - 70}`; for (let x = 0; x < W; x += 180) hills += `Q${x + 90} ${first - r.int(110, 170)} ${x + 180} ${first - r.int(70, 95)}`;
    svg.append(P(`${hills}V${first}Z`, 'var(--hills)'), skyline(r, W, first, 40, 110)); for (let x = 40; x < W; x += r.int(200, 330)) svg.append(cloud(r, x, Math.max(40, first - r.int(170, 200))));
    let i = 0, perch = null;
    rows.forEach((n, k) => {
      const y = at[k], low = k === rows.length - 1, shade = 100 - (rows.length - 1 - k) * 18;
      const slope = k ? 9 : 0; // the terraces behind end in a soft curve
      svg.append(P(`M0 ${y + slope}Q${W / 2} ${y - slope} ${W} ${y + slope}V${low ? H : at[k + 1] + 14}H0Z`, `color-mix(in srgb, var(--below) ${shade}%, var(--hills))`), P(`M0 ${y + slope}Q${W / 2} ${y - slope} ${W} ${y + slope}v9Q${W / 2} ${y + 9 - slope} 0 ${y + slope + 9}Z`, 'var(--road)'));
      const cell = tall && n === 2 && rows.length > 1 ? W / 2.4 : W / n, x0 = (W - cell * n) / 2;
      for (let c = 0; c < n; c++, i++) {
        const { side, name, count, size: of, fresh } = list[i], [icon, colour, roof] = MARKS[side], w0 = 92, top = -100, x = x0 + cell * (c + 0.5), share = count / of * 20;
        const b = K.el('g', { class: 'building', role: 'button', tabindex: 0, transform: `translate(${x} ${y + 3})`, 'aria-label': `${name}, ${count} of ${of} done` }), g = K.el('g', { transform: `scale(${size})` });
        g.append(...ROOFS[roof](w0, top, colour), R(-w0 / 2, top, w0, -top, mix(colour, 90), 3), P(`M${w0 / 2 - 9} ${top}H${w0 / 2 - 3}A3 3 0 0 1 ${w0 / 2} ${top + 3}V0H${w0 / 2 - 9}Z`, mix(colour, 60)));
        for (let t = 0; t < 20; t++) {
          const glow = Math.max(0, Math.min(1, share - t)), hot = fresh && glow > 0 && (t === Math.floor(share) || t === Math.ceil(share) - 1);
          const pane = { x: -w0 / 2 + 11 + (t % 5) * 13.5, y: top + 25 + (3 - Math.floor(t / 5)) * 12, width: 9, height: 8.5, rx: 1.6 }; g.append(paint(K.el('rect', pane), mix(colour, 40, '#33265a')));
          if (glow) g.append(K.el('rect', { ...pane, class: `window${hot ? ' lit' : ''}`, fill: glow === 1 ? '#ffeeb5' : '#ffdf95', opacity: glow === 1 ? 1 : 0.4 + glow * 0.5 }));
        }
        const aw = colour === 'butter' ? 'rose' : 'butter';
        g.append(R(-w0 / 2 + 7, -20, w0 / 2 - 10, 15, '#ffe9ae', 2), R(4, -22, 15, 22, mix(colour, 34), 2), R(-w0 / 2 - 2, -29, w0 + 4, 6, `var(--${aw})`, 2));
        for (let a = 0; a < 8; a++) g.append(P(`M${-w0 / 2 - 2 + a * (w0 + 4) / 8} ${-23}h${(w0 + 4) / 8}a${(w0 + 4) / 16} 5 0 0 1 ${-(w0 + 4) / 8} 0Z`, a % 2 ? '#fff' : `var(--${aw}-d)`));
        g.append(C(0, top - 1, 22, mix(colour, 50)), C(0, top - 1, 19, '#fffaf0'), K.art(icon, 0, top - 1, 27));
        const on = next === side, sign = K.g(0, 25);
        sign.append(R(-Math.min(cell - 8, 112) / 2, -13, Math.min(cell - 8, 112), 27, on ? 'butter' : 'transparent', 13.5, { class: 'plate' }), K.text(0, 0.5, name, { size: 17, weight: 700, fill: on ? 'on' : '#ffffff' }));
        b.append(g, sign, K.rect(-cell / 2 + 2, top * size - 40, cell - 4, -top * size + 82, 'transparent', 0));
        K.tap(b, () => onPick(side), b.getAttribute('aria-label')); b.classList.remove('tap');
        if (on) perch = K.g(x - 33 * size, y + 3 + (top - 6) * size, K.el('g', { transform: `scale(${Math.min(0.72, size * 0.7)})` }, ODD.bird()));
        svg.append(b);
      }
      const bush = (bx) => svg.append(C(bx, y - 2, 11, '#6f9d86'), C(bx + 12, y + 1, 8, '#5b8974'), C(bx - 11, y + 2, 8, '#86b397'));
      if (cell * n < W - 40) { bush(16); bush(W - 20); }
    });
    if (perch) { perch.classList.add('perch'); svg.append(perch); }
    return svg;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
