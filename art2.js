// Still more pictures, for the boards. Same box and light as in kit.js: 48 by 48 around 0,0, lit from the top left.
{
  const { K } = globalThis.ODD, { rect: R, circle: C, path: P, line: L } = K;
  const O = (cx, cy, rx, ry, fill, more) => K.el('ellipse', { cx, cy, rx, ry, fill, ...more });
  const S = (d, colour, w = 3) => P(d, 'none', { stroke: colour, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  K.addArt({
    // Things to eat and to share
    egg: () => [P('M0-18Q14-4 14 6A14 13 0 0 1-14 6Q-14-4 0-18Z', 'paper'), P('M0-18Q14-4 14 6A14 13 0 0 1 3 19Q11 2 0-18Z', 'paper-d'), C(-4, 3, 1.6, 'peach'), C(3, 9, 1.6, 'peach'), C(-7, 10, 1.4, 'peach')],
    apple: () => [P('M0-9Q-17-15-17 3-15 19 0 17 15 19 17 3 17-15 0-9Z', 'rose'), P('M0-9Q17-15 17 3 15 19 0 17 10 6 0-9Z', 'rose-d'), S('M0-9Q0-16 4-19', 'peach-d', 2.6), P('M3-14Q8-21 14-17 10-11 3-14Z', 'sage')],
    orange: () => [C(1, 2, 17, 'peach-d'), C(0, 1, 16, 'peach'), C(-5, -5, 3.4, 'butter'), P('M0-14Q5-21 12-18 9-12 0-14Z', 'sage-d')],
    pizza: () => [C(0, 1, 19, 'peach-d'), C(0, 0, 18, 'peach'), C(0, 0, 14.500, 'butter'), ...[[-6, -5], [6, -3], [-2, 6], [8, 7]].map(([x, y]) => C(x, y, 3.2, 'rose')), S('M0-14V14M-14 0H14', 'peach-d', 1.4)],
    milk: () => [R(-6, -20, 12, 6, 'sky', 2), P('M-6-14H6L11-4V17a3 3 0 0 1-3 3H-8a3 3 0 0 1-3-3V-4Z', 'paper'), P('M3-14H6L11-4V17a3 3 0 0 1-3 3H3Z', 'paper-d'), R(-11, 2, 22, 9, 'sky', 0)],
    crate: () => [R(-19, -10, 38, 27, 'peach', 3), R(-19, -10, 38, 6, 'peach-d', 2), R(-19, 2, 38, 4, 'peach-d', 0), R(-19, -10, 5, 27, 'butter-d', 2), R(14, -10, 5, 27, 'butter-d', 2)],
    jug: () => [S('M9-6Q20-6 18 4 16 10 9 10', 'sky-d', 4), P('M-13-15H6L11-10V13a6 6 0 0 1-6 6H-7a6 6 0 0 1-6-6Z', 'sky'), P('M5-14 11-10V13a6 6 0 0 1-6 6H1Q6 4 5-14Z', 'sky-d'), R(-9, 1, 13, 3, 'paper', 1.5), R(-9, 8, 13, 3, 'paper', 1.5)],
    gift: () => [R(-16, -5, 32, 24, 'lilac', 3), P('M4-5H16V16a3 3 0 0 1-3 3H4Z', 'lilac-d'), R(-18, -10, 36, 8, 'rose', 2), R(-3, -10, 6, 29, 'butter', 0), S('M0-10Q-14-12-9-18-3-20 0-10 3-20 9-18 14-12 0-10', 'butter-d', 3)],
    candle: () => [P('M0-21Q6-13 0-9-6-13 0-21Z', 'butter'), L(0, -10, 0, -5, 'soft', 1.8), R(-6, -5, 12, 24, 'rose', 2), P('M1-5H6V17a2 2 0 0 1-2 2H1Z', 'rose-d'), R(-13, 16, 26, 5, 'lilac-d', 2.5)],
    // Animals
    cat: () => [P('M-12-6-13-20-4-13H4L13-20 12-6Z', 'peach'), C(0, -2, 13, 'peach'), P('M4-14A13 13 0 0 1 2 11Q8 0 4-14Z', 'peach-d'), P('M-12 20Q-13 8 0 8T12 20Z', 'peach'), C(-5, -3, 1.8, 'on'), C(5, -3, 1.8, 'on'), P('M-2 2H2L0 5Z', 'rose-d')],
    sheep: () => [...[[-9, -2], [0, -7], [9, -2], [7, 7], [-7, 7], [0, 3]].map(([x, y]) => C(x, y, 9, 'paper')), S('M-7 14V20M7 14V20', 'soft', 3.4), O(15, -3, 6, 7.5, 'soft'), C(16, -5, 1.3, 'paper')],
    wolf: () => [P('M-13 0-16-19-5-12H5L16-19 13 0 0 17Z', 'lilac-d'), P('M-8 0 0-4 8 0 0 17Z', 'paper'), C(-6, -4, 1.9, 'on'), C(6, -4, 1.9, 'on'), O(0, 14, 3.4, 2.4, 'on')],
    cabbage: () => [C(0, 2, 17, 'sage-d'), P('M0 18Q-20 12-13-8-4-2 0 18Z', 'sage'), P('M0 18Q20 12 13-8 4-2 0 18Z', 'sage'), P('M0 17Q-9 0 0-14 9 0 0 17Z', 'paper')],
    bird: () => [P('M-14 3Q-13-13 3-12T15 4 0 15-14 3Z', 'sky'), P('M-4 0Q8-4 9 7-2 13-4 0Z', 'sky-d'), P('M14-4 22-1 14 2Z', 'butter-d'), C(8, -4, 1.8, 'on'), S('M-2 15V20M4 15V20', 'peach-d', 2.2), P('M-13 2-22-3-20 8Z', 'sky-d')],
    fish: () => [P('M-9 0-20-10V10Z', 'peach-d'), O(3, 0, 15, 10, 'peach'), P('M6-9.500A15 10 0 0 1 6 9.500Q12 0 6-9.500Z', 'butter'), C(11, -3, 1.8, 'on')],
    rabbit: () => [O(-5, -12, 4, 10, 'paper'), O(5, -12, 4, 10, 'paper-d'), C(0, 5, 13, 'paper'), P('M4-7A13 13 0 0 1 3 18Q10 5 4-7Z', 'paper-d'), C(-4, 3, 1.8, 'on'), C(5, 3, 1.8, 'on'), P('M-2 8H2L0 11Z', 'rose-d')],
    hen: () => [P('M-17-4Q-14 17 2 17T16-2Q17-14 9-16T1-5Q-6 2-17-4Z', 'butter'), P('M6-16Q7-22 11-18 16-20 14-13Z', 'rose'), P('M16-10 22-7 16-5Z', 'peach-d'), C(11, -10, 1.7, 'on'), S('M-2 17V21M5 17V21', 'peach-d', 2.2)],
    // On the move
    train: () => [R(-19, -14, 38, 26, 'rose', 6), P('M8-14H13a6 6 0 0 1 6 6V6a6 6 0 0 1-6 6H8Z', 'rose-d'), R(-14, -9, 9, 9, 'sky', 2), R(-2, -9, 9, 9, 'sky', 2), R(-19, 3, 38, 3, 'paper', 0), ...[-12, 0, 12].map((x) => C(x, 14, 4, 'on'))],
    bus: () => [R(-20, -14, 40, 26, 'butter', 5), R(-16, -9, 8, 8, 'sky', 1.5), R(-5, -9, 8, 8, 'sky', 1.5), R(6, -9, 11, 14, 'sky-d', 1.5), C(-11, 13, 5, 'on'), C(11, 13, 5, 'on'), C(-11, 13, 1.8, 'paper'), C(11, 13, 1.8, 'paper')],
    boat: () => [L(0, -20, 0, 6, 'soft', 2.6), P('M2-19 16 3H2Z', 'paper'), P('M-2-13-12 3H-2Z', 'rose'), P('M-19 6H19L13 17H-13Z', 'peach'), P('M6 6H19L13 17H4Z', 'peach-d')],
    runner: () => [C(5, -15, 5, 'peach'), S('M3-9-2 3 6 9 3 19M-2 3-9 9-15 7M3-7 11-1 17-4M3-7-6-5-9 1', 'lilac-d', 4.4)],
    // Tools and odds and ends
    hat: () => [P('M-11 6V-9Q-11-15 0-15T11-9V6Z', 'lilac'), P('M4-14.500Q11-14 11-9V6H5Q7-5 4-14.500Z', 'lilac-d'), R(-11, 0, 22, 5, 'butter', 0), O(0, 8, 21, 5, 'lilac-d')],
    ladder: () => [S('M-8-20V20M8-20V20', 'peach-d', 3.6), S('M-8-13H8M-8-4H8M-8 5H8M-8 14H8', 'butter-d', 3.2)],
    brush: () => [R(-14, -18, 28, 13, 'sky', 3), R(5, -18, 9, 13, 'sky-d', 3), S('M0-5V2H-10V6', 'soft', 2.6), R(-13, 6, 6, 15, 'peach-d', 2)],
    scissors: () => [S('M-7 9 9-18M7 9-9-18', 'paper-d', 3.6), C(-9, 13, 5, 'none', { stroke: 'rose', 'stroke-width': 3.6 }), C(9, 13, 5, 'none', { stroke: 'rose-d', 'stroke-width': 3.6 }), C(0, -3, 1.8, 'on')],
    pencil: () => [P('M-17 17-14 6 9-17 17-9-6 14Z', 'butter'), P('M-2 10-10 2 9-17 17-9Z', 'butter-d', { opacity: 0.45 }), P('M-17 17-14 6-6 14Z', 'paper'), P('M-17 17-15.500 11.500-11.500 15.500Z', 'on'), P('M9-17 12-20 20-12 17-9Z', 'rose')],
    marble: () => [C(1, 2, 15, 'sky-d'), C(0, 0, 15, 'sky'), S('M-9 5Q0-9 9-3', 'paper', 3.4), C(-5, -7, 2.8, 'paper')],
    die: () => [R(-15, -13, 32, 32, 'paper-d', 6), R(-17, -16, 32, 32, 'paper', 6), ...[[-9, -8], [7, -8], [-1, 0], [-9, 8], [7, 8]].map(([x, y]) => C(x, y, 2.8, 'on'))],
    trophy: () => [S('M-10-13H-18Q-18-1-8 0M10-13H18Q18-1 8 0', 'butter-d', 3), P('M-11-18H11V-6Q11 5 0 6T-11-6Z', 'butter'), P('M4-18H11V-6Q11 4 2 6 6-4 4-18Z', 'butter-d'), R(-2.500, 5, 5, 8, 'butter-d', 0), R(-10, 13, 20, 6, 'lilac-d', 2)],
    balloon: () => [O(0, -6, 13, 15, 'rose'), P('M5-20A13 15 0 0 1 2 9Q9-6 5-20Z', 'rose-d'), P('M-3 9H3L0 5Z', 'rose-d'), S('M0 9Q5 14 0 20', 'soft', 1.8), O(-5, -11, 2.4, 4, 'paper')],
    chair: () => [R(-12, -20, 24, 20, 'sage', 3), P('M5-20H9a3 3 0 0 1 3 3V0H5Z', 'sage-d'), R(-14, 1, 28, 6, 'peach', 2), S('M-11 7V20M11 7V20', 'peach-d', 3.4)],
    table: () => [R(-21, -8, 42, 7, 'peach', 3), P('M8-8H18a3 3 0 0 1 3 3V-1H8Z', 'peach-d'), S('M-16-1V17M16-1V17', 'peach-d', 3.6)],
    wall: () => [R(-20, -14, 40, 30, 'peach-d', 2), ...[[-19, -13, 17], [0, -13, 18], [-19, -3, 8], [-9, -3, 17], [10, -3, 8], [-19, 7, 17], [0, 7, 18]].map(([x, y, w]) => R(x, y, w, 8, 'peach', 1))],
    machine: () => [R(-19, -8, 38, 25, 'lilac', 4), P('M9-8H15a4 4 0 0 1 4 4V13a4 4 0 0 1-4 4H9Z', 'lilac-d'), R(-13, -18, 10, 11, 'soft', 2), C(-8, 4, 6, 'paper'), C(-8, 4, 2.4, 'soft'), R(2, 0, 11, 3.400, 'butter', 1.5), R(2, 6, 11, 3.400, 'rose', 1.5)],
  });
}
