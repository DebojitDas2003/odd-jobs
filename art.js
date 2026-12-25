// More pictures, for the places across the river. Same box and light as in kit.js: 48 by 48 around 0,0, lit from the top left.
{
  const { K } = globalThis.ODD, { rect: R, circle: C, path: P, line: L } = K;
  const O = (cx, cy, rx, ry, fill) => K.el('ellipse', { cx, cy, rx, ry, fill });
  const stroke = (d, colour, w = 3) => P(d, 'none', { stroke: colour, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  K.addArt({
    // At the desk
    laptop: () => [R(-17, -15, 34, 24, 'on', 3), R(-14, -12, 28, 18, 'sky', 1.5), P('M-22 9H22L19 15H-19Z', 'paper-d'), R(-5, 9, 10, 2.4, 'soft', 1), L(-10, -7, 2, -7, 'paper', 2.4), L(-10, -2, 7, -2, 'paper', 2.4)],
    server: () => [R(-15, -19, 30, 38, 'lilac-d', 4), R(-15, -19, 26, 38, 'lilac', 4), ...[-13, -1, 11].flatMap((y) => [R(-11, y - 2, 18, 7, 'paper', 2), C(3, y + 1.5, 1.8, 'sage-d')])],
    chart: () => [R(-19, -16, 38, 33, 'paper', 4), R(-13, 2, 6, 10, 'sky', 1), R(-4, -4, 6, 16, 'lilac', 1), R(5, -10, 6, 22, 'rose', 1), L(-15, 13, 15, 13, 'soft', 2)],
    bug: () => [stroke('M-8-4-16-9M-9 3H-18M-8 9-15 15M8-4 16-9M9 3H18M8 9 15 15M-4-13-8-19M4-13 8-19', 'soft', 2.4), O(0, 4, 10, 13, 'rose'), P('M2-9A10 13 0 0 1 2 17Z', 'rose-d'), C(0, -10, 6, 'on'), C(-4, 2, 1.8, 'on'), C(5, 7, 1.8, 'on')],
    database: () => [P('M-15-12V12a15 6 0 0 0 30 0V-12Z', 'sky'), P('M5-7V17.600A15 6 0 0 0 15 12V-12Z', 'sky-d'), O(0, -12, 15, 6, 'paper'), stroke('M-15 0a15 6 0 0 0 30 0', 'paper', 2.4)],
    cloud: () => [P('M-13 12a9 9 0 0 1-1-18 13 13 0 0 1 25-3 10.500 10.500 0 0 1 2 21Z', 'paper'), P('M13 12a10.500 10.500 0 0 0-2-21Q18 2 5 12Z', 'paper-d')],
    wifi: () => [stroke('M-17-5a24 24 0 0 1 34 0M-11 2a15 15 0 0 1 22 0', 'sky-d', 4), C(0, 10, 4, 'sky-d')],
    page: () => [P('M-14-19H6L14-11V19H-14Z', 'paper'), P('M6-19 14-11H6Z', 'paper-d'), L(-8, -7, 4, -7, 'lilac-d', 2.6), L(-8, 0, 8, 0, 'paper-d', 2.6), L(-8, 7, 6, 7, 'paper-d', 2.6)],
    folder: () => [P('M-19-13H-6L-2-8H19V15H-19Z', 'butter-d'), P('M-19-4H19V15H-19Z', 'butter')],
    switch: () => [R(-19, -10, 38, 21, 'sage-d', 10.5), R(-19, -11, 38, 20, 'sage', 10), C(9, -1, 8, 'paper')],
    // Airport
    plane: () => [P('M-20 4 18-14Q23-14 20-9L-14 9Z', 'paper'), P('M-2 1-14-13-9-15 9-6ZM2 4 8 18 12 15 13-3Z', 'sky-d'), P('M-20 4-22-6-18-7-12 1Z', 'sky')],
    suitcase: () => [stroke('M-6-11V-17H6V-11', 'soft', 3.4), R(-19, -11, 38, 28, 'peach', 5), P('M8-11H14a5 5 0 0 1 5 5V12a5 5 0 0 1-5 5H8Z', 'peach-d'), R(-13, -11, 4, 28, 'butter', 0)],
    tower: () => [P('M-5 0H5L8 19H-8Z', 'paper-d'), P('M-15-12H15L10 0H-10Z', 'sky'), P('M4-12H15L10 0H4Z', 'sky-d'), R(-17, -16, 34, 5, 'lilac-d', 2), L(0, -16, 0, -22, 'soft', 2.4)],
    siren: () => [P('M-12 10V0a12 12 0 0 1 24 0V10Z', 'rose'), P('M3-11.600A12 12 0 0 1 12 0V10H4Z', 'rose-d'), R(-17, 10, 34, 7, 'soft', 3), stroke('M0-20V-16M-16-15-13-12M16-15 13-12', 'butter-d', 3)],
    // Clinic
    cross: () => [R(-18, -18, 36, 36, 'paper', 8), P('M-5-12H5V-5H12V5H5V12H-5V5H-12V-5H-5Z', 'rose')],
    pill: () => [K.el('g', { transform: 'rotate(-35)' }, R(-19, -8, 38, 16, 'paper', 8), P('M0-8H11a8 8 0 0 1 0 16H0Z', 'rose'), P('M0 3H18A8 8 0 0 1 11 8H0Z', 'rose-d'))],
    thermometer: () => [R(-5, -20, 10, 30, 'paper', 5), C(0, 12, 9, 'paper'), C(0, 12, 6, 'rose'), R(-2, -9, 4, 20, 'rose', 2)],
    glass: () => [stroke('M7 7 17 17', 'peach-d', 6), C(-3, -3, 14, 'lilac-d'), C(-3, -3, 10.500, 'sky'), stroke('M-9-5a7 7 0 0 1 6-5', 'paper', 2.6)],
    // Theatre
    mask: () => [P('M-16-15Q0-9 16-15V0Q14 18 0 19-14 18-16 0Z', 'butter'), P('M4-12Q10-12 16-15V0Q14 18 2 19 12 6 4-12Z', 'butter-d'), O(-6.500, -2, 3.4, 2.4, 'on'), O(6.500, -2, 3.4, 2.4, 'on'), P('M-8 6Q0 10 8 6 6 14 0 14T-8 6Z', 'on')],
    curtain: () => [R(-20, -16, 40, 34, 'butter', 1), P('M-20-18H-1Q-3 6-17 18H-20Z', 'rose'), P('M20-18H1Q3 6 17 18H20Z', 'rose-d'), R(-22, -20, 44, 5, 'lilac-d', 2)],
    spotlight: () => [P('M-3-2 19 12 6 20Z', 'butter'), K.el('g', { transform: 'rotate(35)' }, R(-18, -10, 22, 15, 'lilac', 4), R(1, -11, 5, 17, 'lilac-d', 2))],
    // Harbour
    ship: () => [R(-10, -9, 20, 12, 'paper', 2), R(-2, -18, 7, 10, 'rose', 1), P('M-21 3H21L15 15H-15Z', 'sky-d'), stroke('M-20 19q5-4 10 0t10 0 10 0 10 0', 'sky', 2.6)],
    crane: () => [P('M-10 19V-15H-4V19Z', 'butter-d'), P('M-18-16H20V-11H-18Z', 'butter'), stroke('M14-11V1', 'soft', 2.4), R(8, 1, 13, 10, 'rose', 1.5), R(-16, 17, 18, 4, 'soft', 1)],
    container: () => [R(-21, -10, 42, 23, 'sage', 2), R(9, -10, 12, 23, 'sage-d', 2), ...[-16, -10, -4, 2].map((x) => L(x, -6, x, 9, 'sage-d', 2.4))],
    lighthouse: () => [P('M12-13 23-18V-7Z', 'butter'), P('M-7-8H7L10 19H-10Z', 'paper'), P('M-8 1H8L8.800 8H-8.800Z', 'rose'), R(-7, -17, 14, 9, 'butter', 1), P('M-9-17 0-23 9-17Z', 'rose-d')],
    // Museum
    frame: () => [R(-19, -16, 38, 32, 'butter-d', 3), R(-15, -12, 30, 24, 'sky', 1), P('M-15 12-5-2 2 5 7 0 15 9V12Z', 'sage-d'), C(7, -6, 3, 'butter')],
    vase: () => [P('M-6-18H6L4-9Q15-2 11 9 8 18 0 18T-11 9Q-15-2-4-9Z', 'lilac'), P('M2-18H6L4-9Q15-2 11 9 8 18 1 18 8 2 2-9Z', 'lilac-d'), stroke('M-11 3H11', 'butter', 3)],
    shelf: () => [R(-19, -18, 38, 36, 'peach-d', 2), R(-16, -15, 32, 14, 'paper', 1), R(-16, 2, 32, 13, 'paper', 1), R(-13, -12, 5, 11, 'rose', 1), R(-7, -13, 5, 12, 'sky', 1), R(2, -11, 6, 10, 'sage', 1), R(-12, 5, 6, 10, 'lilac', 1), R(0, 4, 5, 11, 'butter', 1), R(7, 6, 6, 9, 'rose', 1)],
    // Hotel
    deskbell: () => [P('M-15 8a15 15 0 0 1 30 0Z', 'butter'), P('M4-6.500A15 15 0 0 1 15 8H7Q9-1 4-6.500Z', 'butter-d'), R(-19, 8, 38, 6, 'lilac-d', 3), C(0, -10, 3.4, 'peach-d')],
    lift: () => [R(-17, -20, 34, 40, 'lilac-d', 3), R(-12, -13, 11, 30, 'paper', 1), R(1, -13, 11, 30, 'paper-d', 1), P('M-6-16 0-19 6-16Z', 'butter')],
    bed: () => [R(-21, -10, 5, 26, 'peach-d', 2), R(-17, 0, 38, 10, 'sky', 3), R(-15, -6, 13, 8, 'paper', 3), R(17, 2, 4, 14, 'peach-d', 2)],
    tray: () => [P('M-14 5a14 14 0 0 1 28 0Z', 'paper'), P('M4-8.500A14 14 0 0 1 14 5H7Q8-3 4-8.500Z', 'paper-d'), C(0, -11, 2.600, 'butter-d'), R(-20, 6, 40, 5, 'lilac-d', 2.5)],
    // Festival
    tent: () => [P('M0-17 21 16H-21Z', 'peach'), P('M0-17 21 16H9Z', 'peach-d'), P('M0-3 7 16H-7Z', 'on'), stroke('M0-17V-22', 'soft', 2.4)],
    speaker: () => [R(-13, -20, 26, 40, 'lilac-d', 4), R(-13, -20, 22, 40, 'lilac', 4), C(-2, 7, 8, 'on'), C(-2, 7, 3, 'paper-d'), C(-2, -10, 5, 'on')],
    battery: () => [R(-18, -9, 34, 20, 'sage-d', 4), R(-18, -10, 34, 19, 'sage', 4), R(16, -4, 5, 8, 'soft', 1.5), P('M1-8-7 2H-1L-3 8 6-2H0Z', 'butter')],
    // Bank
    safe: () => [R(-18, -18, 36, 35, 'lilac-d', 4), R(-14, -14, 28, 27, 'lilac', 2), C(0, -1, 8, 'paper'), stroke('M0-1V-7M0-1 5 2M0-1-5 2', 'soft', 2.4), R(-13, 17, 6, 4, 'soft', 1), R(7, 17, 6, 4, 'soft', 1)],
    shield: () => [P('M0-20 17-14V0Q16 14 0 20-16 14-17 0V-14Z', 'sky'), P('M0-20 17-14V0Q16 14 0 20Z', 'sky-d'), stroke('M-7 0-2 6 8-6', 'paper', 4)],
    badge: () => [R(-14, -12, 28, 32, 'paper', 4), R(-5, -19, 10, 9, 'rose', 2), C(0, -2, 5, 'peach'), P('M-8 11a8 7 0 0 1 16 0Z', 'sky'), L(-7, 15, 7, 15, 'paper-d', 2.4)],
    // Garage
    wrench: () => [K.el('g', { transform: 'rotate(45)' }, R(-3.400, -8, 6.8, 28, 'paper-d', 3), P('M-9-17-3-10H3L9-17Q12-5 3-2H-3Q-12-5-9-17Z', 'paper-d'), P('M-9-17-3-10H0V-2H-3Q-12-5-9-17Z', 'paper'))],
    gear: () => [...[0, 45, 90, 135].map((a) => K.el('g', { transform: `rotate(${a})` }, R(-4, -19, 8, 38, 'sky-d', 2))), C(0, 0, 14, 'sky'), C(0, 0, 5.500, 'stage')],
    bike: () => [C(-12, 7, 9, 'none', { stroke: 'on', 'stroke-width': 3 }), C(12, 7, 9, 'none', { stroke: 'on', 'stroke-width': 3 }), stroke('M-12 7-5-7H7L0 7ZM-5-7-7-12H-11M7-7 12 7M7-7 6-13H12', 'rose-d', 3)],
    tyre: () => [C(0, 0, 18, 'on'), C(0, 0, 10, 'paper-d'), C(0, 0, 4, 'soft'), stroke('M0-10V-5M8.700 5 4.300 2.500M-8.700 5-4.300 2.500', 'soft', 2.4)],
    fuel: () => [R(-15, -17, 22, 35, 'rose', 3), R(-11, -13, 14, 10, 'paper', 1.5), stroke('M7-4H11Q14-4 14 0V8a3 3 0 0 0 6 0V-7L15-13', 'soft', 2.8)],
    // Camp
    mountain: () => [P('M-22 16-6-14 4 4 9-4 22 16Z', 'lilac'), P('M-6-14 4 4-2 16H22L9-4 4 4Z', 'lilac-d'), P('M-6-14-11-5-7-7-4-3-1-5Z', 'paper')],
    map: () => [P('M-20-12-7-16 7-12 20-16V12L7 16-7 12-20 16Z', 'paper'), P('M-7-16 7-12V16L-7 12Z', 'sage'), stroke('M-15 6-9 0-2 4 4-4 13-6', 'rose-d', 2.6), C(14, -7, 3, 'rose')],
    rope: () => [C(0, 2, 15, 'none', { stroke: 'peach-d', 'stroke-width': 7 }), C(0, 2, 15, 'none', { stroke: 'butter', 'stroke-width': 3 }), stroke('M10-10Q18-18 14-21', 'peach-d', 4)],
    compass: () => [C(1, 2, 18, 'rose-d'), C(0, 0, 18, 'rose'), C(0, 0, 13, 'paper'), P('M0-10 4 0H-4Z', 'rose-d'), P('M0 10 4 0H-4Z', 'sky-d')],
    torch: () => [P('M6-7 22-15V15L6 7Z', 'butter'), R(-20, -5, 20, 10, 'sky', 3), P('M0-5 7-9V9L0 5Z', 'sky-d')],
    // Anywhere
    fire: () => [P('M1-20Q14-7 13 5A13 13 0 0 1-13 5Q-13-3-6-9-5-3-2-3-4-12 1-20Z', 'peach'), P('M1-2Q8 4 6 10A6.500 6.500 0 0 1-6 10Q-6 4 1-2Z', 'butter')],
    scales: () => [stroke('M0-17V15M-15-11H15M-9 17H9', 'soft', 3), P('M-22 3H-8a7 7 0 0 1-14 0Z', 'butter'), P('M8 3H22a7 7 0 0 1-14 0Z', 'butter-d'), stroke('M-15-11-21 3M-15-11-9 3M15-11 9 3M15-11 21 3', 'soft', 1.6)],
    hourglass: () => [P('M-11-16H11Q11-5 2 0 11 5 11 16H-11Q-11 5-2 0-11-5-11-16Z', 'sky'), P('M-7-8H7Q4-3 0-1-4-3-7-8ZM-9 16Q-8 9 0 7 8 9 9 16Z', 'butter'), R(-14, -20, 28, 5, 'peach-d', 2), R(-14, 15, 28, 5, 'peach-d', 2)],
    sign: () => [R(-2, -4, 4, 24, 'peach-d', 1), P('M-19-18H12L20-10 12-2H-19Z', 'butter'), L(-13, -10, 8, -10, 'butter-d', 3)],
    door: () => [R(-14, -20, 28, 40, 'peach-d', 2), R(-10, -16, 20, 36, 'peach', 1), C(5, 3, 2.2, 'butter')],
    tree: () => [R(-3, 4, 6, 16, 'peach-d', 2), P('M0-21 14-4H-14Z', 'sage'), P('M0-12 17 9H-17Z', 'sage-d')],
    calendar: () => [R(-17, -14, 34, 32, 'paper', 4), P('M-17-5V-10a4 4 0 0 1 4-4H13a4 4 0 0 1 4 4V-5Z', 'rose'), ...[-9, 0, 9].flatMap((x) => [1, 10].map((y) => R(x - 2.500, y - 1, 5, 5, x === 9 && y === 1 ? 'rose-d' : 'paper-d', 1))), stroke('M-8-18V-11M8-18V-11', 'soft', 3)],
  });
}
