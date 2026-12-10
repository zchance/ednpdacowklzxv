/* Little Steps: the first math trail of Ollie's Adventure Map (js/trail.js). Beginner and Kindergarten, 24 weeks in four lands.
   It stands on its own: one game (aml) with one skill per idea, every question made here from the template in js/map/math.js
   (a stage above 2 to 4 answer cards) or from the hands-on forms of js/aq.js (counters put into a frame, cards put in order, things sorted
   into two bins), and never a round of another game. Things to count are painted pictures
   (img/map/m_<name>.webp); ten frames, number lines, number bonds, shapes and the box are drawn so they are exact.
   Each week is five days (see "the weeks" below); each day goes objects -> pictures -> numbers. Spoken lines reuse the recorded clips wherever the exact words exist;
   the new ones are in NEW (keys new_am_ls_<k>, listed in tools/new-clips/ls.json by tools/map-clips.js).
   The lesson lines are recorded (new_tr_ls_1 to 24, from "title! text"), so titles and texts must not change. */
(function (LG) {
  const Q = LG.mq, D = Q.D, S = Q.say, V = LG.mathArt, { num, name, fact, fresh, near, numCards, range } = Q;
  const NEW = {
    hm: 'How many?', count_clue: 'Point to each one and count.', row_clue: 'A full row is five.', order_clue: 'Say the numbers in order.',
    word_num_q: 'Which number does this word say?',
    more_q: 'Which group has more?', fewer_q: 'Which group has fewer?', is_fewer: 'is fewer.', match_clue: 'They are lined up. Look at the ends of the rows.',
    same_q: 'Which row has the same number as this one?', same_claim: 'They have the same number.',
    odd_clue: 'Three are the same. One is different.', odd_why: 'This one is different.', pat_clue: 'Say the pattern out loud. Which part repeats?',
    bond_clue: 'Count on with your fingers.', hops_clue: 'Start at the dot. Count the hops.', sub_clue: 'Count the ones that are not crossed out.',
    sides_q: 'sides?', corners_q: 'corners?', which_ball: 'Which ball is', on: 'on the box', def_on: 'On means it sits on top.',
    /* the hands-on forms: building on a frame, putting in order, sorting into two bins */
    order_q: 'Put them in order, smallest first.', size_clue: 'Find the smallest one first.', small_big: 'From the smallest to the biggest!',
    grow_q: 'It grows by one each time. Put them in order.', grow_why: 'One more each time!',
    sort_q: 'Put each one where it belongs.', sorted: 'Every one is in the right place!', color_clue: 'Look at the color of each one.',
    is_big: 'That one is big.', is_small: 'That one is small.',
  };
  const L = k => ({ k: 'new_am_ls_' + k, t: NEW[k] });

  /* painted pictures by use (img/map/<id>.webp). One list per use: take an id out here if it paints badly. */
  const COUNT = Q.OBJ;                              // things to count, compare, add and take away
  const TALL = ['m_tree'], LONG = ['m_pencil', 'm_caterpillar'];   // taller and shorter; longer and shorter
  const SOLIDS = { sphere: ['m_ball', 'm_orange'], cube: ['m_box', 'm_block'], cylinder: ['m_can'], cone: ['m_cone', 'm_trafficcone'] };
  const FLAT = ['circle', 'square', 'triangle', 'rectangle'], COLS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];
  const NS = { triangle: 3, square: 4, rectangle: 4, hexagon: 6 };   // sides (and corners)
  /* a square is a rectangle too, so the two are never offered as right and wrong for each other */
  const CLOSE = { square: ['rectangle'], rectangle: ['square'] };
  const WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const n34 = c => (c.easy ? 3 : 4);
  const thatIs = n => ({ why: [S.THAT_IS, num(n)], whyCap: `That is ${n}.` });
  const that = v => [S.THAT_IS, num(v)], thatCap = v => `That is ${v}.`, cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  const pm = (n, lo, hi) => [n - 1, n + 1].filter(v => v >= lo && v <= hi);   // one fewer and one more
  /* lines that are recorded for other games, said here with the same words */
  const HIDE = { LEAD: Q.R('new_mt_hide_lead', 'dots. Some are hiding under the cup.'), Q: Q.R('new_mt_hide_q', 'How many are hiding?'), SEE: Q.R('new_mt_hide_see', 'That is how many you can see.') };
  /* "Is this right?": something is shown and Ollie says what it is, rightly or wrongly; the two cards are a green check (yes) and a red cross (no).
     The line is the Math Trail's (js/map/mt.js lists it for recording, key new_am_mt_right_q): the same key and words here, so it is recorded once.
     o.keys(c) -> what may be asked; o.make(c, k) -> { n: what is true, wrongs: [what is not], stage: v => html, claim: v => lines, cap: v => the same in words,
     clue, why, whyCap (each a value or v => value), m, cls }. Half of the questions say what is true, half one of the wrongs. */
  const RQ = Q.R('new_am_mt_right_q', 'Is this right?');
  const YN = yes => [{ id: 'yes', label: 'yes', ok: yes, html: D.yn(true) }, { id: 'no', label: 'no', ok: !yes, html: D.yn(false) }];
  const right = (id, o) => c => { const k = fresh(c, o.keys(c).flatMap(x => ['y' + x, 'n' + x]), id + ':'), q = o.make(c, k.slice(1)), yes = k[0] === 'y', v = yes ? q.n : c.pick(q.wrongs), f = x => (typeof x === 'function' ? x(v) : x);
    return Q.ask(c, { key: id + ':' + k, m: Object.assign({ truth: q.n, claim: v }, q.m), cls: q.cls, stage: q.stage(v), ask: q.claim(v).concat([RQ]), cap: (q.cap(v) + ' Is this right?').trim(), clue: f(q.clue), why: f(q.why), whyCap: f(q.whyCap), cards: YN(yes) }); };
  /* "That is seven. Is this right?" about something to count: the wrong number is one more or one fewer */
  const cRight = (id, lo, hi, easy, draw, clue) => right(id, { keys: c => range(lo, c.easy ? easy : hi), make: (c, k) => { const n = +k, st = draw(c, n);
    return Object.assign({ n, wrongs: pm(n, 1, Math.min(20, hi + 1)), stage: () => st, claim: that, cap: thatCap, clue }, thatIs(n)); } });

  /* count what is on the stage, tap the numeral. o: draw(c, n), ask, clue, easy (top number when easy), k (cards) */
  const cnt = (id, lo, hi, o) => c => { const n = fresh(c, range(lo, c.easy && o.easy ? o.easy : hi), id + ':');
    return Q.ask(c, Object.assign({ key: id + ':' + n, m: { n }, stage: o.draw(c, n), ask: o.ask || L('hm'), cards: numCards(c, n, 1, Math.min(20, hi + 2), o.k || n34(c)), clue: o.clue }, thatIs(n))); };
  /* a numeral on the stage, tap the picture that shows that many */
  const show = (id, hi, top, draw, clue) => c => { const n = fresh(c, range(1, c.easy ? Math.max(4, Math.ceil(hi * 0.6)) : hi), id + ':'), pic = c.pick(COUNT);
    return Q.ask(c, Object.assign({ key: id + ':' + n, m: { n }, cls: 'mq-low', stage: D.num(n), ask: [S.SHOWS, num(n)], cap: `Which one shows ${n}?`, clue,
      cards: c.shuffle(near(c, n, 1, top, hi > 5 ? n34(c) : 3)).map(v => ({ id: 'g' + v, v, label: v, ok: v === n, html: draw(pic, v), says: [S.THAT_IS, num(v)] })) }, thatIs(n))); };
  /* which group has more, or fewer: the answer is the only biggest (or smallest), so there is never a tie */
  /* always two groups: "more" and "fewer" compare two (three would need "most" and "fewest") */
  const cmp = (id, lo, hi, draw, o) => c => { const k = 2, opts = range(lo, hi).flatMap(v => [].concat(v - (k - 1) >= lo ? ['m' + v] : [], v + (k - 1) <= hi ? ['f' + v] : []));
    const key = fresh(c, opts, id + ':'), more = key[0] === 'm', n = +key.slice(1), others = c.shuffle(range(lo, hi).filter(v => (more ? v < n : v > n) && Math.abs(v - n) <= 3)).slice(0, k - 1), pics = c.shuffle(COUNT);
    return Q.ask(c, { key: id + ':' + key, m: { n, more }, rows: o.rows, ask: L(more ? 'more_q' : 'fewer_q'), clue: o.clue, why: [num(n), more ? S.IS_MORE : L('is_fewer')], whyCap: `${n} is ${more ? 'more' : 'fewer'}.`,
      cards: c.shuffle([n].concat(others)).map((v, i) => ({ id: 'g' + v, v, label: v, ok: v === n, html: draw(pics[i], v), says: [S.THAT_IS, num(v)] })) }); };
  /* what comes between a and a + 2 */
  const btw = (id, lo, hi) => c => { const a = fresh(c, range(lo, hi), id + ':'), n = a + 1;
    return Q.ask(c, { key: id + ':' + a, m: { n, a }, cls: 'mq-low', stage: D.tiles([a, '?', a + 2]), ask: [S.BETWEEN, num(a), S.AND, num(a + 2)], cap: `What comes between ${a} and ${a + 2}?`,
      cards: numCards(c, n, Math.max(0, lo - 1), Math.min(20, hi + 3), n34(c)), clue: L('order_clue'), why: [num(a), num(n), num(a + 2)], whyCap: `${a}, ${n}, ${a + 2}.` }); };
  /* what comes next in a pattern of shapes: every part differs in shape AND color, and at least two whole repeats (less one) are shown */
  const SH5 = FLAT.concat(['hexagon']);
  /* pics: the parts are painted things instead of shapes. The key is the unit and which shape (or thing) is first, so a round has different patterns. */
  const pat = (id, units, kEasy, kHard, pics) => c => { const k = fresh(c, units.flatMap(u => [0, 1, 2, 3, 4].map(j => u + j)), id + ':'), u = k.slice(0, -1), j = +k.slice(-1);
    const sh = [SH5[j]].concat(c.shuffle(SH5.filter(x => x !== SH5[j]))), cols = c.shuffle(COLS), ps = c.shuffle(COUNT), el = i => (pics ? ps[i] : [sh[i], cols[i]]), E = { A: el(0), B: el(1), C: el(2) }, str = e => (pics ? e : e.join(' '));
    const len = u.length > 2 ? u.length * 2 - 1 + c.rnd(3) : 4 + c.rnd(2), seq = Array.from({ length: len }, (_, i) => E[u[i % u.length]]), nx = E[u[len % u.length]], parts = [...new Set(u.split(''))].map(l => E[l]);
    const all = parts.concat([el(3), el(4)].slice(0, Math.max(0, (c.easy ? kEasy : kHard) - parts.length)));
    return Q.ask(c, { key: id + ':' + k, m: { unit: u, seq: seq.map(str), next: str(nx) }, cls: 'mq-low', stage: pics ? D.picrow(seq.concat(['?'])) : D.pattern(seq.concat(['?'])), ask: S.NEXT, clue: L('pat_clue'), why: S.FITS,
      cards: c.shuffle(all).map((e, i) => ({ id: 'p' + i, e: str(e), label: pics ? 'picture ' + (i + 1) : e[1] + ' ' + e[0], ok: e === nx, html: pics ? D.sized(e, 0.9) : D.shape(e[0], e[1]) })) }); };
  /* a pattern with the next one already put at its end, in a ring: "That one fits the pattern. Is this right?" */
  const patRight = (id, units) => right(id, { keys: () => units.flatMap(u => [0, 1, 2].map(j => u + j)), make: (c, k) => { const u = k.slice(0, -1), sh = c.shuffle(SH5), cols = c.shuffle(COLS), dr = l => D.shape(sh['ABC'.indexOf(l)], cols['ABC'.indexOf(l)]);
    const len = u.length > 2 ? u.length * 2 - 1 + c.rnd(3) : 4 + c.rnd(2), seq = Array.from({ length: len }, (_, i) => u[i % u.length]), n = u[len % u.length];
    return { n, wrongs: [...new Set(u.split(''))].filter(l => l !== n), m: { unit: u }, cls: 'mq-low', stage: v => D.ringed(seq.concat([v]).map(dr), len, 6), claim: () => [S.FITS], cap: () => S.FITS.t, clue: L('pat_clue'),
      why: v => (v === n ? S.FITS : L('pat_clue')) }; } });
  /* t dots: a of them can be seen, the rest hide under the cup */
  const cup = (id, t) => c => { const a = fresh(c, range(1, t - 1), id + ':'), b = t - a;
    return Q.ask(c, { key: id + ':' + a, m: { t, a, n: b }, stage: D.cup(a), ask: [num(t), HIDE.LEAD, HIDE.Q], cap: `${t} dots. Some are hiding under the cup. How many are hiding?`, clue: HIDE.SEE,
      cards: numCards(c, b, 0, t, n34(c)), why: [num(a), S.AND, num(b), t === 5 ? S.MAKE5 : S.MAKE10], whyCap: `${a} and ${b} make ${t}.` }); };
  /* a and how many more make t: on a frame with painted things in it (objects), or on a number bond (picture) */
  const parts = (id, t, bond) => c => { const a = fresh(c, range(1, t - 1), id + ':'), b = t - a;
    return Q.ask(c, { key: id + ':' + a, m: { t, a, n: b }, stage: bond ? D.bond(t, a, '?') : D.frame(a, { size: t, pic: c.pick(COUNT) }), ask: [num(a), t === 5 ? S.Q5 : S.Q10], cap: `${a} and how many more make ${t}?`,
      cards: numCards(c, b, 0, t, n34(c)), clue: bond ? L('bond_clue') : S.EMPTY, why: [num(a), S.AND, num(b), t === 5 ? S.MAKE5 : S.MAKE10], whyCap: `${a} and ${b} make ${t}.` }); };
  /* hops on the number line: a + k, or a - k */
  const hop = (id, sub) => c => { const k = 1 + c.rnd(c.easy ? 2 : 4), a = fresh(c, sub ? range(k + 1, 10) : range(1, 10 - k), id + ':'), n = sub ? a - k : a + k, op = sub ? S.MINUS : S.PLUS, sum = `${a} ${sub ? '−' : '+'} ${k} =`;
    return Q.ask(c, { key: id + ':' + a, m: { a, k, n, sub }, stage: D.col(D.eq(sum + ' ?'), D.line(10, { from: a, hops: sub ? -k : k })), ask: [num(a), op, num(k), S.EQ, S.WHAT], cap: sum + ' ?',
      cards: numCards(c, n, 0, 10, n34(c)), clue: L('hops_clue'), why: [num(a), op, num(k), S.EQ, num(n)], whyCap: `${sum} ${n}.` }); };
  /* the same shape in another color and size (and turned): the shape on the stage and one card share a shape, nothing else */
  const TURN = { triangle: [180, 90, 270], rectangle: [90, 35], square: [20, 70] };
  const sameQ = (id, turn) => c => { const s = fresh(c, turn ? Object.keys(TURN) : FLAT, id + ':'), cols = c.shuffle(COLS);
    const others = c.shuffle(FLAT.concat(['hexagon']).filter(x => x !== s && !(CLOSE[s] || []).includes(x))).slice(0, n34(c) - 1), rot = x => (turn && TURN[x] ? c.pick(TURN[x]) : 0);
    /* the right card never has the stage's color; one wrong card always does */
    const made = [{ x: s, col: cols[1] }].concat(others.map((x, i) => ({ x, col: cols[i === 0 ? 0 : i + 1] })));
    return Q.ask(c, { key: id + ':' + s, m: { shape: s }, cls: 'mq-low', stage: D.shape(s, cols[0]), ask: S.SAME_SHAPE, clue: S.NONDEF, why: fact(s),
      cards: c.shuffle(made).map((y, i) => ({ id: 'h' + i, shape: y.x, label: 'shape ' + (i + 1), ok: y.x === s, html: D.shape(y.x, y.col, { scale: c.pick([0.7, 0.95]), rot: rot(y.x) }), says: [fact(y.x)] })) }); };
  const BIGW = { '': 'bigger', b: 'taller', l: 'longer' }, SMALLW = { '': 'smaller', b: 'shorter', l: 'shorter' };
  const RELS = ['above', 'below', 'nextto', 'inside', 'on'], NOT = { above: ['on'], on: ['above'] };   // a ball on the box is also above it: never both
  const rel = w => (w === 'on' ? L('on') : S.where(w)), relDef = w => (w === 'on' ? L('def_on') : S.whereDef(w));

  /* ----- hands-on forms (js/aq.js): counters go into a frame, cards go into their places, things go into two bins. Nothing is tapped as an answer:
     it is built, put in order or sorted, and checked as it is done. A question that was asked lately (its key is in c.recent) is made again. ----- */
  const A = LG.aq, again = (c, f) => { const r = c.recent || []; let best, at = 1e9; for (let i = 0; i < 30 && at >= 0; i++) { const it = f(), k = r.lastIndexOf(it.key); if (k < at) { best = it; at = k; } } return best; };   // the one asked longest ago, best of all one not asked lately
  const SHOW = Q.R('mt_show', 'Show'), NEED = Q.R('snk_need', 'I need'), HAVE = Q.R('snk_have', 'I have');
  const CW = { red: Q.R('new_spy_red', 'red'), blue: Q.R('new_spy_blue', 'blue'), green: Q.R('new_spy_green', 'green'), yellow: Q.R('new_spy_yellow', 'yellow') };   // the colors that have a recorded name
  /* "Show 7.": fill an empty frame of 5, 10 or 20 boxes */
  const buildN = (id, lo, hi, frame, clue) => c => { const n = fresh(c, range(lo, hi), id + ':');
    return A.build(c, { key: id, n, frame, ask: [SHOW, num(n)], cap: `Show ${n}.`, clue, desc: `Fill the frame to show ${n}.`, m: { n } }); };
  /* "3. How many more make five?": a frame of t with a already in it; she puts in the rest */
  const buildPart = (id, t) => c => { const a = +fresh(c, range(1, t - 1).map(x => t + 'h' + x), id + ':').split('h')[1], b = t - a, M = t === 5 ? S.MAKE5 : S.MAKE10;
    return A.build(c, { key: id, n: t, have: a, frame: t, ask: [num(a), t === 5 ? S.Q5 : S.Q10], cap: `${a} and how many more make ${t}?`, clue: S.EMPTY, why: [num(a), S.AND, num(b), M], whyCap: `${a} and ${b} make ${t}.`, desc: `${a} are in the frame: put in more to make ${t}.`, m: { t, a, b } }); };
  /* "I need 8. I have 5.": painted things already in the frame, she adds on to the number she needs */
  const buildOn = c => { const k = fresh(c, range(c.easy ? 3 : 4, c.easy ? 6 : 10).flatMap(m => range(Math.max(1, m - 4), m - 1).map(a => m + 'h' + a)), 'buildon:'), [m, a] = k.split('h').map(Number);
    return A.build(c, { key: 'buildon', n: m, have: a, frame: 10, pic: c.pick(COUNT), ask: [NEED, num(m), HAVE, num(a)], cap: `I need ${m}. I have ${a}.`, clue: L('count_clue'), why: [num(a), S.AND, num(m - a), S.MAKE, num(m)], whyCap: `${a} and ${m - a} make ${m}.`, desc: `${a} are there: add on to make ${m}.`, m: { n: m, a } }); };
  /* three or four numbers from lo to hi, smallest first */
  const ordNum = (id, lo, hi) => c => again(c, () => { const k = c.easy ? 3 : 4, vs = c.shuffle(range(lo, hi)).slice(0, k).sort((x, y) => x - y);
    return A.order(c, { key: id, n: k, items: vs.map(v => ({ num: v })), ask: L('order_q'), clue: L('order_clue'), why: vs.map(num), whyCap: vs.join(', ') + '.', desc: `Put ${vs.join(', ')} in order.`, m: { vs } }); });
  /* the same painted thing at three or four sizes, smallest first (they stand on the floor, so the heights can be seen) */
  const ordSize = c => again(c, () => { const ks = c.easy ? [0.4, 0.68, 1] : [0.34, 0.54, 0.76, 1], pic = c.pick(COUNT);
    return A.order(c, { key: 'ordsize', n: ks.length, items: ks.map((s, i) => ({ id: pic + '_' + i, html: D.sized(pic, s, 'b'), label: 'a ' + pic.slice(2), says: L('size_clue') })), ask: L('order_q'), clue: L('size_clue'), why: L('small_big'), desc: 'Put the same thing in order of size.', m: { pic, ks } }); });
  /* a growing pattern: towers of cubes, one more each time */
  const TOWER = { red: '#ff5a5f', blue: '#4d96ff', green: '#3fc46a', yellow: '#ffc93d' };
  const tower = (k, max, col) => D.svg(range(1, k).map(i => `<rect class="mq-cube" x="6" y="${(max - i) * 40 + 4}" width="40" height="40" rx="5" fill="${TOWER[col]}" stroke="#3b2f63" stroke-width="3"/>`).join(''), 52, max * 40 + 8);
  const patGrow = c => again(c, () => { const n = c.easy ? 3 : 4, s = 1 + c.rnd(4), col = c.pick(Object.keys(TOWER)), ks = range(s, s + n - 1), max = s + n - 1;
    return A.order(c, { key: 'patgrow', n, items: ks.map(k => ({ id: col[0] + k, html: tower(k, max, col), label: k + ' cubes', says: [S.THAT_IS, num(k)] })), ask: L('grow_q'), clue: L('count_clue'), why: L('grow_why'), desc: `Towers of ${ks.join(', ')} cubes in order.`, m: { ks } }); });
  /* two bins: tokens are drawn shapes. groups: [[bin id, word, label html, name line, says lines, [[token id, html, label]...]], two of them] */
  const sortOf = (c, key, ask, clue, groups) => A.sort(c, { key, n: groups.reduce((s, g) => s + g[5].length, 0), ask, clue, why: L('sorted'), desc: `Sort into two bins: ${groups.map(g => g[1]).join(' and ')}.`,
    groups: Object.fromEntries(groups.map(([id, word, html, nm, says, toks]) => [id, { word, html, name: nm, says, items: toks.map(([tid, th, lab]) => ({ id: tid, html: th, label: lab })) }])) });
  const split = c => { const n = c.easy ? 4 : 6, a = c.pick(range(Math.max(1, n - 4), Math.min(4, n - 1))); return [a, n - a]; };
  const dot = col => D.svg(`<circle cx="50" cy="50" r="36" fill="${D.COLORS[col]}" stroke="#3b2f63" stroke-width="4"/>`, 100, 100);
  /* by color: shapes of two colors, each a different shape (so only the color tells them apart) */
  const sortColor = c => again(c, () => { const [x, y] = c.shuffle(Object.keys(CW)).slice(0, 2), [nx, ny] = split(c);
    const toks = (col, k) => c.shuffle(SH5).slice(0, k).map(s => [col + '_' + s, D.shape(s, col, { scale: c.pick([0.72, 0.95]) }), col + ' ' + s]);
    return sortOf(c, 'sortcolor', L('sort_q'), L('color_clue'), [[x, cap1(x), dot(x), CW[x], [S.THIS_IS, CW[x]], toks(x, nx)], [y, cap1(y), dot(y), CW[y], [S.THIS_IS, CW[y]], toks(y, ny)]]); });
  /* by shape: two shapes (never a square with a rectangle), each in other colors, sizes and turns */
  const sortShape = c => again(c, () => { const [x, y] = c.shuffle(SH5).filter((s, i, l) => !(CLOSE[l[0]] || []).includes(s)).slice(0, 2), [nx, ny] = split(c);
    const toks = (s, k) => c.shuffle(COLS).slice(0, k).map(col => [s + '_' + col, D.shape(s, col, { scale: c.pick([0.62, 0.8, 1]), rot: TURN[s] ? c.pick([0].concat(TURN[s])) : 0 }), col + ' ' + s]);
    return sortOf(c, 'sortshape', L('sort_q'), S.NONDEF, [x, y].map((s, i) => [s, cap1(s) + 's', D.shape(s, '#ece8ff'), name(s), [fact(s)], toks(s, i ? ny : nx)])); });
  /* by size: big and small shapes of every shape and color */
  const sortSize = c => again(c, () => { const [nb, ns] = split(c), all = c.shuffle(SH5.flatMap(s => COLS.map(col => [s, col]))).slice(0, nb + ns);
    const toks = (big, list) => list.map(([s, col]) => [(big ? 'big_' : 'small_') + s + '_' + col, D.shape(s, col, { scale: big ? 1 : 0.5 }), (big ? 'big ' : 'small ') + col + ' ' + s]);
    const ring = k => D.svg(`<circle cx="50" cy="50" r="${40 * k}" fill="none" stroke="#3b2f63" stroke-width="4" stroke-dasharray="8 6"/>`, 100, 100);
    return sortOf(c, 'sortsize', L('sort_q'), null, [['big', 'Big', ring(1), null, [L('is_big')], toks(true, all.slice(0, nb))], ['small', 'Small', ring(0.5), null, [L('is_small')], toks(false, all.slice(nb))]]); });

  const SK = [
    { id: 'c5', label: 'Counting things to 5', make: cnt('c5', 1, 5, { easy: 4, k: 3, draw: (c, n) => D.group(c.pick(COUNT), n), clue: L('count_clue') }) },
    { id: 'glance', label: 'Seeing how many at a glance (to 5)', make: cnt('glance', 1, 5, { k: 3, ask: S.DOTS, draw: (c, n) => (c.rnd(2) ? D.dots(n) : D.dots(n, c.shuffle([0, 1, 2, 3, 4, 5]))), clue: S.COUNT_DOTS }) },
    { id: 'c10', label: 'Counting things to 10', make: cnt('c10', 3, 10, { easy: 7, draw: (c, n) => D.group(c.pick(COUNT), n), clue: L('count_clue') }) },
    { id: 'frame10', label: 'Reading a ten frame', make: cnt('frame10', 1, 10, { easy: 6, ask: S.DOTS, draw: (c, n) => D.frame(n), clue: L('row_clue') }) },
    { id: 'c20', label: 'Counting things to 20', make: cnt('c20', 11, 20, { easy: 15, draw: (c, n) => D.group(c.pick(COUNT), n), clue: L('row_clue') }) },
    { id: 'frames20', label: 'Ten and some more on two ten frames', make: cnt('frames20', 11, 20, { easy: 15, ask: S.DOTS, draw: (c, n) => D.frames2(n), clue: S.COUNT_ON_10 }) },
    { id: 'between20', label: 'The number between, to 20', make: btw('between20', 9, 18) },
    { id: 'show5', label: 'A number and how many, to 5', make: show('show5', 5, 7, (pic, v) => D.group(pic, v, { cols: 3, wide: 3, high: 3 }), L('count_clue')) },
    { id: 'find', label: 'Finding a number you hear', make: c => { const n = fresh(c, range(c.easy ? 1 : 0, c.easy ? 5 : 10), 'find:');
      return Q.ask(c, Object.assign({ key: 'find:' + n, m: { n }, ask: [S.FIND, Object.assign(num(n), { hear: true })], cap: 'Find the number.',   /* the number is heard, never shown: in reading mode it is still said (js/audio.js) */ cards: c.shuffle(numCards(c, n, 0, 12, n34(c))) }, thatIs(n))); } },
    { id: 'show10', label: 'A number and how many, to 10', make: show('show10', 10, 10, (pic, v) => D.frame(v), L('row_clue')) },
    { id: 'words', label: 'Number words, zero to ten', make: c => { const k = fresh(c, range(0, 10).flatMap(n => ['w' + n, 'n' + n]), 'words:'), toWord = k[0] === 'w', n = +k.slice(1);
      const o = { key: 'words:' + k, m: { n, toWord }, cls: 'mq-low', why: [S.WORD_SAYS, num(n)], whyCap: `"${WORD[n]}" says ${n}.` };
      return Q.ask(c, Object.assign(o, toWord
        ? { stage: D.num(n), ask: [S.WORD_Q, num(n)], cap: `Which word says ${n}?`, cards: c.shuffle(near(c, n, 0, 10, n34(c))).map(v => ({ id: 'w' + v, v, label: WORD[v], ok: v === n, html: D.word(WORD[v]), says: [S.WORD_SAYS, num(v)] })) }
        : { stage: D.word(WORD[n]), ask: L('word_num_q'), cards: numCards(c, n, 0, 10, n34(c)) })); } },
    { id: 'more5', label: 'More and fewer, to 5', make: cmp('more5', 1, 5, (pic, v) => D.group(pic, v, { wide: 5, left: true }), { rows: true, clue: L('match_clue') }) },
    { id: 'more10', label: 'More and fewer on ten frames', make: cmp('more10', 3, 10, (pic, v) => D.frame(v), { clue: L('row_clue') }) },
    /* still the same: one card has as many as the row on the stage, pushed close or spread out. The trap is a row with one more or one fewer that is
       exactly as LONG as the stage row. Every row has a different number, so only one can be right. */
    { id: 'same', label: 'Still the same number when spread out', make: c => { const n = fresh(c, range(c.easy ? 3 : 4, c.easy ? 6 : 7), 'same:'), pic = c.pick(COUNT), len = (n - 1) * 84, trap = c.pick([n - 1, n + 1]);
      const rest = c.shuffle([n - 1, n + 1, n + 2, n - 2].filter(v => v >= 2 && v !== trap)).slice(0, n34(c) - 2);
      const rows = [{ v: n, step: c.pick([60, 108]) }, { v: trap, step: +(len / (trap - 1)).toFixed(1) }].concat(rest.map(v => ({ v, step: c.pick([60, 84]) })));
      return Q.ask(c, { key: 'same:' + n, m: { n }, rows: true, stage: D.row(pic, n, 84), ask: L('same_q'), clue: L('count_clue'), why: S.SAME_YES,
        cards: c.shuffle(rows).map(r => ({ id: 'r' + r.v, v: r.v, label: r.v, ok: r.v === n, html: D.row(pic, r.v, r.step), says: [S.THAT_IS, num(r.v)] })) }); } },
    /* the same picture at two sizes (three for biggest and smallest): tall things stand on the floor, long things start at the left */
    { id: 'size', label: 'Bigger, smaller, taller, shorter, longer', make: c => { const w = fresh(c, ['bigger', 'smaller', 'taller', 'shorter_b', 'longer', 'shorter_l'].concat(c.easy ? [] : ['biggest', 'smallest']), 'size:');
      const word = w.split('_')[0], dim = /tall|_b/.test(w) ? 'b' : /long|_l/.test(w) ? 'l' : '', three = /est$/.test(w), ks = c.shuffle(three ? [1, 0.7, 0.44] : [1, 0.58]), okK = /bigg|tall|long/.test(w) ? 1 : Math.min(...ks);
      const pic = c.pick(dim === 'b' ? TALL : dim === 'l' ? LONG : COUNT), W = S.size(word);
      return Q.ask(c, { key: 'size:' + w, m: { word, dim }, ask: [S.WHICH_IS, W], cap: `Which one is ${W.t}?`, why: [S.THIS_IS, W], whyCap: `This one is ${W.t}.`,
        cards: ks.map((k, i) => ({ id: 's' + i, v: k, label: 'picture ' + (i + 1), ok: k === okK, html: D.sized(pic, k, dim), says: three ? [] : [S.THIS_IS, S.size(k === 1 ? BIGW[dim] : SMALLW[dim])] })) }); } },
    { id: 'bigger', label: 'Which number is more', make: c => { const n = fresh(c, range(c.easy ? 3 : 1, 10), 'bigger:'), lo = c.pick(range(0, c.easy ? n - 3 : n - 1));
      return Q.ask(c, { key: 'bigger:' + n, m: { n, lo }, stage: D.line(10, { marks: [lo, n], hid: true }), ask: S.WHICH_MORE, clue: S.FURTHER, why: [num(n), S.IS_MORE], whyCap: `${n} is more.`,
        cards: c.shuffle([n, lo]).map(v => ({ id: 'n' + v, v, label: v, ok: v === n, html: D.num(v) })), wrong: () => ({ caption: 'Look at the number line.', parts: [S.FURTHER, S.TRY] }) }); } },
    /* three alike and one different: by kind (painted things), then by color, size or shape (drawn shapes, everything else the same) */
    { id: 'odd', label: 'Odd one out', make: c => { const k0 = fresh(c, (c.easy ? ['kind'] : ['kind', 'color', 'size', 'shape']).flatMap(b => [0, 1, 2, 3].map(i => b + i)), 'odd:'), by = k0.slice(0, -1), spot = +k0.slice(-1), cols = c.shuffle(COLS), sh = c.shuffle(FLAT), pics = c.shuffle(COUNT), big = c.rnd(2);
      const two = { kind: [[pics[0], D.sized(pics[0], 0.9)], [pics[1], D.sized(pics[1], 0.9)]], color: [[cols[0], D.shape(sh[0], cols[0])], [cols[1], D.shape(sh[0], cols[1])]],
        size: [[big ? 'big' : 'small', D.shape(sh[0], cols[0], { scale: big ? 1 : 0.5 })], [big ? 'small' : 'big', D.shape(sh[0], cols[0], { scale: big ? 0.5 : 1 })]],
        shape: [[sh[0], D.shape(sh[0], cols[0])], [(CLOSE[sh[0]] || []).includes(sh[1]) ? sh[2] : sh[1], '']] }[by];
      if (by === 'shape') two[1][1] = D.shape(two[1][0], cols[0]);
      return Q.ask(c, { key: 'odd:' + k0, m: { by, same: two[0][0], diff: two[1][0] }, ask: S.BELONG, clue: L('odd_clue'), why: L('odd_why'),
        cards: [0, 1, 2, 3].map(i => ({ id: 'o' + i, f: two[i === spot ? 1 : 0][0], label: 'picture ' + (i + 1), ok: i === spot, html: two[i === spot ? 1 : 0][1] })) }); } },
    { id: 'next', label: 'The number just before and just after', make: c => { const k = fresh(c, range(0, 9).map(x => 'a' + x).concat(range(1, 10).map(x => 'b' + x)), 'next:'), aft = k[0] === 'a', x = +k.slice(1), n = aft ? x + 1 : x - 1;
      return Q.ask(c, { key: 'next:' + k, m: { n, x, aft }, cls: 'mq-low', stage: D.tiles(aft ? [x, '?'] : ['?', x]), ask: [aft ? S.AFTER : S.BEFORE, num(x)], cap: `What comes ${aft ? 'after' : 'before'} ${x}?`,
        cards: numCards(c, n, 0, 11, n34(c)), clue: L('order_clue'), why: aft ? [num(x), num(n)] : [num(n), num(x)], whyCap: aft ? `${x}, ${n}.` : `${n}, ${x}.` }); } },
    { id: 'between', label: 'The number between, to 10', make: btw('between', 0, 8) },
    { id: 'pat', label: 'AB patterns: what comes next', make: pat('pat', ['AB'], 2, 3) },
    { id: 'pat3', label: 'ABC, AAB and ABB patterns: what comes next', make: pat('pat3', ['ABC', 'AAB', 'ABB'], 3, 4) },
    { id: 'parts5', label: 'Parts of 5 with things', make: parts('parts5', 5) },
    { id: 'bond5', label: 'Parts of 5 on a number bond', make: parts('bond5', 5, true) },
    { id: 'parts10', label: 'Parts of 10 with things', make: parts('parts10', 10) },
    { id: 'bond10', label: 'Parts of 10 on a number bond', make: parts('bond10', 10, true) },
    { id: 'add', label: 'Putting two groups together (to 10)', make: c => { const n = fresh(c, range(c.easy ? 2 : 3, c.easy ? 6 : 10), 'add:'), a = 1 + c.rnd(n - 1), b = n - a;
      return Q.ask(c, { key: 'add:' + n, m: { a, b, n }, stage: D.two(c.pick(COUNT), a, b), ask: S.ALL, cards: numCards(c, n, 1, 12, n34(c)), clue: L('count_clue'), why: [num(a), S.AND, num(b), S.MAKE, num(n)], whyCap: `${a} and ${b} make ${n}.` }); } },
    { id: 'addline', label: 'Adding on the number line', make: hop('addline') },
    { id: 'sub', label: 'Taking some away (within 10)', make: c => { const t = fresh(c, range(c.easy ? 2 : 3, c.easy ? 6 : 10), 'sub:'), k = 1 + c.rnd(Math.min(t - 1, 5)), n = t - k;
      return Q.ask(c, { key: 'sub:' + t, m: { t, k, n }, stage: D.group(c.pick(COUNT), t, { x: k }), ask: S.LEFT, cards: numCards(c, n, 0, 10, n34(c)), clue: L('sub_clue'), why: [num(t), S.MINUS, num(k), S.EQ, num(n)], whyCap: `${t} − ${k} = ${n}.` }); } },
    { id: 'subline', label: 'Taking away on the number line', make: hop('subline', true) },
    { id: 'shape4', label: 'Circle, square, triangle, rectangle', make: c => { const s = fresh(c, FLAT, 'shape4:'), cols = c.shuffle(COLS), others = c.shuffle(FLAT.concat(['hexagon']).filter(x => x !== s && !(CLOSE[s] || []).includes(x))).slice(0, n34(c) - 1);
      return Q.ask(c, { key: 'shape4:' + s, m: { shape: s }, ask: [S.SPY, name(s)], cap: `Can you spy the ${s}?`, clue: fact(s), why: fact(s),
        cards: c.shuffle([s].concat(others)).map((x, i) => ({ id: x, shape: x, label: x, ok: x === s, html: D.shape(x, cols[i]), says: [fact(x)] })) }); } },
    { id: 'sameshape', label: 'The same shape in another size and color', make: sameQ('sameshape') },
    { id: 'turn', label: 'The same shape when it is turned', make: sameQ('turn', true) },
    { id: 'sides', label: 'Counting sides and corners', make: c => { const k = fresh(c, Object.keys(NS).flatMap(s => ['s_' + s, 'c_' + s]), 'sides:'), what = k[0] === 's' ? 'sides' : 'corners', s = k.slice(2), n = NS[s];
      return Q.ask(c, { key: 'sides:' + k, m: { shape: s, what, n }, stage: D.shape(s, c.pick(COLS), { marks: what }), ask: what === 'sides' ? S.HM_SIDES : S.HM_CORNERS, cards: numCards(c, n, 2, 8, n34(c)), clue: L('count_clue'),
        why: [num(n), what === 'sides' ? S.SIDES : S.CORNERS], whyCap: `${n} ${what}!` }); } },
    { id: 'hassides', label: 'Which shape has 3, 4 or 6 sides', make: c => { const k = fresh(c, [3, 4, 6].flatMap(n => ['s' + n, 'c' + n]), 'hassides:'), what = k[0] === 's' ? 'sides' : 'corners', n = +k.slice(1), W = what === 'sides' ? S.SIDES : S.CORNERS;
      const shapes = ['triangle', c.pick(['square', 'rectangle']), 'hexagon'].concat(c.easy ? [] : ['circle']), cols = c.shuffle(COLS);
      return Q.ask(c, { key: 'hassides:' + k, m: { n, what }, ask: [S.HAS, num(n), L(what + '_q')], cap: `Which shape has ${n} ${what}?`, clue: L('count_clue'), why: [num(n), W], whyCap: `${n} ${what}!`,
        cards: c.shuffle(shapes).map((x, i) => ({ id: x, shape: x, label: x, ok: NS[x] === n, html: D.shape(x, cols[i]), says: x === 'circle' ? [fact(x)] : [num(NS[x]), W] })) }); } },
    { id: 'flat', label: 'Flat or solid', make: c => { const kind = fresh(c, Object.keys(SOLIDS), 'flat:'), pic = c.pick(SOLIDS[kind]), cols = c.shuffle(COLS), flats = c.shuffle(FLAT).slice(0, c.easy ? 2 : 3);
      return Q.ask(c, { key: 'flat:' + kind, m: { solid: kind }, ask: S.SOLID_Q, clue: S.SOLID_CLUE, why: fact(kind),
        cards: c.shuffle([{ id: pic, solid: kind, label: kind, ok: true, html: D.sized(pic, 0.9) }].concat(flats.map((x, i) => ({ id: 'f_' + x, shape: x, label: x, html: D.shape(x, cols[i]), says: [S.FLAT] })))) }); } },
    { id: 'solid', label: 'Sphere, cube, cylinder, cone', make: c => { const kind = fresh(c, Object.keys(SOLIDS), 'solid:'), others = c.shuffle(Object.keys(SOLIDS).filter(x => x !== kind)).slice(0, n34(c) - 1);
      return Q.ask(c, { key: 'solid:' + kind, m: { solid: kind }, ask: [S.SPY, name(kind)], cap: `Can you spy the ${kind}?`, clue: fact(kind), why: fact(kind),
        cards: c.shuffle([kind].concat(others)).map(x => ({ id: x, solid: x, label: x, ok: x === kind, html: D.sized(c.pick(SOLIDS[x]), 0.9), says: [fact(x)] })) }); } },
    { id: 'where', label: 'Position words: above, below, next to, inside, on', make: c => { const w = fresh(c, c.easy ? ['above', 'below', 'inside', 'nextto'] : RELS, 'where:'), others = c.shuffle(RELS.filter(x => x !== w && !(NOT[w] || []).includes(x))).slice(0, n34(c) - 1);
      return Q.ask(c, { key: 'where:' + w, m: { rel: w }, ask: [L('which_ball'), rel(w)], cap: `Which ball is ${rel(w).t}?`, clue: relDef(w), why: [S.THIS_IS, rel(w)], whyCap: `This one is ${rel(w).t}.`,
        cards: c.shuffle([w].concat(others)).map(x => ({ id: 'w_' + x, rel: x, label: rel(x).t, ok: x === w, html: D.box(x, c.rnd(2)), says: [S.THIS_IS, rel(x)] })) }); } },

    /* ----- more forms of the same ideas, for the weeks: another model (dots, frames, tiles, the number line, painted things), "Is this right?", odd one out ----- */
    { id: 'f20right', label: 'Is it right: two ten frames', make: cRight('f20right', 11, 20, 15, (c, n) => D.frames2(n), S.COUNT_ON_10) },
    { id: 'showdice', label: 'A number and how many dots', make: show('showdice', 6, 6, (pic, v) => D.dots(v), S.COUNT_DOTS) },
    /* a group of things with a number tile beside it: only "Is this right?" is said, so the tile has to be read */
    { id: 'tagright', label: 'Is it right: the number tile of a group', make: right('tagright', { keys: c => range(2, c.easy ? 5 : 10), make: (c, k) => { const n = +k, pic = c.pick(COUNT);
      return Object.assign({ n, wrongs: pm(n, 1, 11), stage: v => D.side([D.group(pic, n), D.tiles([v])], 50), claim: () => [], cap: v => v + '.', clue: L('count_clue') }, thatIs(n)); } }) },
    { id: 'wordpic', label: 'A number word and how many', make: c => { const n = fresh(c, range(1, c.easy ? 5 : 10), 'wordpic:');
      return Q.ask(c, { key: 'wordpic:' + n, m: { n }, cls: 'mq-low', stage: D.word(WORD[n]), ask: L('word_num_q'), clue: L('row_clue'), why: [S.WORD_SAYS, num(n)], whyCap: `"${WORD[n]}" says ${n}.`,
        cards: c.shuffle(near(c, n, 1, 10, n34(c))).map(v => ({ id: 'g' + v, v, label: v, ok: v === n, html: D.frame(v), says: [S.THAT_IS, num(v)] })) }); } },
    { id: 'wordright', label: 'Is it right: what a number word says', make: right('wordright', { keys: c => range(0, c.easy ? 5 : 10), make: (c, k) => { const n = +k;
      return { n, wrongs: pm(n, 0, 10), cls: 'mq-low', stage: () => D.word(WORD[n]), claim: v => [S.WORD_SAYS, num(v)], cap: v => `That word says ${v}.`, why: [S.WORD_SAYS, num(n)], whyCap: `"${WORD[n]}" says ${n}.` }; } }) },
    { id: 'moredice', label: 'More and fewer dots', make: cmp('moredice', 1, 6, (pic, v) => D.dots(v), { clue: S.COUNT_DOTS }) },
    /* two rows lined up, and "five is more." or "three is fewer." about one of them */
    { id: 'moreright', label: 'Is it right: more and fewer', make: right('moreright', { keys: c => range(2, c.easy ? 5 : 8).flatMap(a => ['m' + a, 'f' + a]), make: (c, k) => { const more = k[0] === 'm', a = +k.slice(1), b = c.pick(range(Math.max(1, a - 3), a - 1));
      const pics = c.shuffle(COUNT), top = c.rnd(2), W = more ? S.IS_MORE : L('is_fewer'), w = more ? 'more' : 'fewer', n = more ? a : b, g = (p, v) => D.group(p, v, { cols: 8, wide: 8, left: true }), st = D.col(g(pics[0], top ? a : b), g(pics[1], top ? b : a));
      return { n, wrongs: [more ? b : a], m: { a, b, more }, stage: () => st, claim: v => [num(v), W], cap: v => `${v} is ${w}.`, clue: L('match_clue'), why: [num(n), W], whyCap: `${n} is ${w}.` }; } }) },
    { id: 'spread', label: 'Counting things that are scattered about', make: cnt('spread', 3, 9, { easy: 6, clue: L('count_clue'),
      draw: (c, n) => D.scatter(c.pick(COUNT), c.shuffle(range(0, 14)).slice(0, n).sort((x, y) => x - y), range(1, n).map(() => [c.rnd(25), c.rnd(25)])) }) },
    /* two rows: the same number laid out differently (yes), or one more or one fewer in a row that is exactly as long (no) */
    { id: 'sameright', label: 'Is it right: two rows with the same number', make: right('sameright', { keys: c => range(3, c.easy ? 5 : 7), make: (c, k) => { const n = +k, pic = c.pick(COUNT), len = (n - 1) * 84;
      return { n, wrongs: [n - 1, n + 1], stage: v => D.col(D.row(pic, n, 84), D.row(pic, v, v === n ? c.pick([60, 108]) : +(len / (v - 1)).toFixed(1))), claim: () => [L('same_claim')], cap: () => NEW.same_claim, clue: L('count_clue'),
        why: v => (v === n ? S.SAME_YES : [num(n), S.AND, num(v)]), whyCap: v => (v === n ? S.SAME_YES.t : `${n} and ${v}.`) }; } }) },
    { id: 'sizeshape', label: 'Bigger and smaller shapes', make: c => { const k = fresh(c, ['bigger', 'smaller'].concat(c.easy ? [] : ['biggest', 'smallest']).flatMap(w => FLAT.map(s => w + '_' + s)), 'sizeshape:'), [w, s] = k.split('_');
      const three = /est$/.test(w), ks = c.shuffle(three ? [1, 0.7, 0.44] : [1, 0.56]), okK = /^bigg/.test(w) ? 1 : Math.min(...ks), col = c.pick(COLS), W = S.size(w);
      return Q.ask(c, { key: 'sizeshape:' + k, m: { word: w, shape: s }, ask: [S.WHICH_IS, W], cap: `Which one is ${W.t}?`, why: [S.THIS_IS, W], whyCap: `This one is ${W.t}.`,
        cards: ks.map((x, i) => ({ id: 's' + i, v: x, label: 'shape ' + (i + 1), ok: x === okK, html: D.shape(s, col, { scale: x }), says: three ? [] : [S.THIS_IS, S.size(x === 1 ? 'bigger' : 'smaller')] })) }); } },
    { id: 'biggerpic', label: 'Which number is more, with ten frames', make: c => { const n = fresh(c, range(c.easy ? 3 : 2, 10), 'biggerpic:'), lo = c.pick(c.easy ? range(1, n - 2) : range(Math.max(1, n - 3), n - 1));
      return Q.ask(c, { key: 'biggerpic:' + n, m: { n, lo }, rows: true, ask: S.WHICH_MORE, clue: L('row_clue'), why: [num(n), S.IS_MORE], whyCap: `${n} is more.`,
        cards: c.shuffle([n, lo]).map(v => ({ id: 'n' + v, v, label: v, ok: v === n, html: D.side([D.tiles([v]), D.frame(v)], 30), says: [S.THAT_IS, num(v)] })) }); } },
    { id: 'biggerright', label: 'Is it right: which number is more', make: right('biggerright', { keys: c => range(c.easy ? 3 : 1, 10), make: (c, k) => { const n = +k, lo = c.pick(range(0, c.easy ? n - 3 : n - 1));
      return { n, wrongs: [lo], m: { lo }, stage: () => D.line(10, { marks: [lo, n] }), claim: v => [num(v), S.IS_MORE], cap: v => `${v} is more.`, clue: S.FURTHER, why: [num(n), S.IS_MORE], whyCap: `${n} is more.` }; } }) },
    /* cards of dots: all but one show the same number, each laid out differently (so only the number can be the odd thing) */
    { id: 'numodd', label: 'Odd one out: how many dots', make: c => { const n = fresh(c, range(1, c.easy ? 4 : 5), 'numodd:'), o = c.pick(pm(n, 1, 6)), k = n34(c), used = {};
      const lay = (v, i) => { if (i === 0) return D.dots(v); for (;;) { const cells = c.shuffle([0, 1, 2, 3, 4, 5]).slice(0, v).sort(), id = v + ':' + cells.filter(x => x < 3).length;   /* how many sit in the top row: two cards never differ only in which side their dots are on */ if (!used[id]) { used[id] = 1; return D.dots(v, cells); } } };
      const made = range(1, k - 1).map((_, i) => ({ v: n, html: lay(n, i) })).concat([{ v: o, html: lay(o, c.rnd(2) ? 0 : 9) }]);
      return Q.ask(c, { key: 'numodd:' + n, m: { n, odd: o }, ask: S.BELONG, clue: S.COUNT_DOTS, why: L('odd_why'),
        cards: c.shuffle(made).map((x, i) => ({ id: 'o' + i, v: x.v, label: 'card ' + (i + 1), ok: x.v === o, html: x.html, says: [S.THAT_IS, num(x.v)] })) }); } },
    { id: 'gapline', label: 'The missing number on the number line', make: c => { const n = fresh(c, range(1, c.easy ? 5 : 9), 'gapline:');
      return Q.ask(c, { key: 'gapline:' + n, m: { n }, stage: D.line(10, { gap: n }), ask: [S.BETWEEN, num(n - 1), S.AND, num(n + 1)], cap: `What comes between ${n - 1} and ${n + 1}?`,
        cards: numCards(c, n, 0, 10, n34(c)), clue: L('order_clue'), why: [num(n - 1), num(n), num(n + 1)], whyCap: `${n - 1}, ${n}, ${n + 1}.` }); } },
    { id: 'patpic', label: 'AB patterns of things: what comes next', make: pat('patpic', ['AB'], 2, 3, true) },
    { id: 'patright', label: 'Is it right: what comes next in an AB pattern', make: patRight('patright', ['AB']) },
    { id: 'patpic3', label: 'ABC, AAB and ABB patterns of things: what comes next', make: pat('patpic3', ['ABC', 'AAB', 'ABB'], 3, 4, true) },
    { id: 'cup5', label: 'Parts of 5: how many are hiding under the cup', make: cup('cup5', 5) },
    { id: 'cup10', label: 'Parts of 10: how many are hiding under the cup', make: cup('cup10', 10) },
    { id: 'addframe', label: 'Putting together on a ten frame', make: c => { const n = fresh(c, range(c.easy ? 2 : 3, c.easy ? 6 : 10), 'addframe:'), a = 1 + c.rnd(n - 1), b = n - a;
      return Q.ask(c, { key: 'addframe:' + n, m: { a, b, n }, stage: D.frame(a, { b }), ask: S.ALL, cards: numCards(c, n, 1, 12, n34(c)), clue: S.COUNT_DOTS, why: [num(a), S.AND, num(b), S.MAKE, num(n)], whyCap: `${a} and ${b} make ${n}.` }); } },
    { id: 'subframe', label: 'Taking away on a ten frame', make: c => { const t = fresh(c, range(c.easy ? 2 : 3, c.easy ? 6 : 10), 'subframe:'), k = 1 + c.rnd(Math.min(t - 1, 5)), n = t - k;
      return Q.ask(c, { key: 'subframe:' + t, m: { t, k, n }, stage: D.tensx(t, k), ask: S.LEFT, cards: numCards(c, n, 0, 10, n34(c)), clue: L('sub_clue'), why: [num(t), S.MINUS, num(k), S.EQ, num(n)], whyCap: `${t} − ${k} = ${n}.` }); } },
    /* a sum with its answer, right or one out, above its picture */
    { id: 'addright', label: 'Is it right: a sum of two groups', make: right('addright', { keys: c => range(c.easy ? 2 : 3, c.easy ? 6 : 10), make: (c, k) => { const n = +k, a = 1 + c.rnd(n - 1), b = n - a, pic = D.two(c.pick(COUNT), a, b), says = v => [num(a), S.PLUS, num(b), S.EQ, num(v)];
      return { n, wrongs: pm(n, 1, 11), m: { a, b }, stage: v => D.col(D.eq(`${a} + ${b} = ${v}`), pic), claim: says, cap: v => `${a} + ${b} = ${v}.`, clue: L('count_clue'), why: says(n), whyCap: `${a} + ${b} = ${n}.` }; } }) },
    { id: 'subright', label: 'Is it right: taking some away', make: right('subright', { keys: c => range(c.easy ? 2 : 3, c.easy ? 6 : 10), make: (c, k0) => { const t = +k0, k = 1 + c.rnd(Math.min(t - 1, 5)), n = t - k, pic = D.group(c.pick(COUNT), t, { x: k }), says = v => [num(t), S.MINUS, num(k), S.EQ, num(v)];
      return { n, wrongs: pm(n, 0, 10), m: { t, k }, stage: v => D.col(D.eq(`${t} − ${k} = ${v}`), pic), claim: says, cap: v => `${t} − ${k} = ${v}.`, clue: L('sub_clue'), why: says(n), whyCap: `${t} − ${k} = ${n}.` }; } }) },
    /* shapes that all differ in color and size: all but one are the same shape */
    { id: 'shapeodd', label: 'Odd one out: shapes', make: c => { const s = fresh(c, FLAT, 'shapeodd:'), k = n34(c), cols = c.shuffle(COLS), o = c.pick(SH5.filter(x => x !== s && !(CLOSE[s] || []).includes(x))), sc = c.shuffle([1, 0.8, 0.62]);
      return Q.ask(c, { key: 'shapeodd:' + s, m: { shape: s, odd: o }, ask: S.BELONG, clue: S.NONDEF, why: L('odd_why'),
        cards: c.shuffle(range(0, k - 1)).map((j, i) => ({ id: 'o' + i, shape: j ? s : o, label: 'shape ' + (i + 1), ok: !j, html: D.shape(j ? s : o, cols[j], { scale: j ? sc[j - 1] : 0.8 }), says: [fact(j ? s : o)] })) }); } },
    /* the named shape among shapes that are all one color, turned and at different sizes */
    { id: 'spyturn', label: 'Naming a shape that is turned or small', make: c => { const s = fresh(c, FLAT, 'spyturn:'), col = c.pick(COLS), others = c.shuffle(SH5.filter(x => x !== s && !(CLOSE[s] || []).includes(x))).slice(0, n34(c) - 1);
      return Q.ask(c, { key: 'spyturn:' + s, m: { shape: s }, ask: [S.SPY, name(s)], cap: `Can you spy the ${s}?`, clue: S.NONDEF, why: fact(s),
        cards: c.shuffle([s].concat(others)).map(x => ({ id: x, shape: x, label: x, ok: x === s, html: D.shape(x, col, { scale: c.pick([0.62, 0.8, 1]), rot: TURN[x] ? c.pick(TURN[x]) : 0 }), says: [fact(x)] })) }); } },
    { id: 'sidesright', label: 'Is it right: how many sides and corners', make: right('sidesright', { keys: () => Object.keys(NS).flatMap(s => ['s_' + s, 'c_' + s]), make: (c, k) => { const what = k[0] === 's' ? 'sides' : 'corners', s = k.slice(2), n = NS[s], W = what === 'sides' ? S.SIDES : S.CORNERS, st = D.shape(s, c.pick(COLS), { marks: what });
      return { n, wrongs: pm(n, 2, 7), m: { shape: s, what }, stage: () => st, claim: v => [num(v), W], cap: v => `${v} ${what}!`, clue: L('count_clue'), why: [num(n), W], whyCap: `${n} ${what}!` }; } }) },
    /* a ball and an orange are both spheres: the same solid shape in another thing */
    { id: 'solidsame', label: 'The same solid shape in another thing', make: c => { const kind = fresh(c, Object.keys(SOLIDS).filter(x => SOLIDS[x].length > 1), 'solidsame:'), two = c.shuffle(SOLIDS[kind]), others = c.shuffle(Object.keys(SOLIDS).filter(x => x !== kind)).slice(0, n34(c) - 1);
      return Q.ask(c, { key: 'solidsame:' + kind, m: { solid: kind }, cls: 'mq-low', stage: D.sized(two[0], 0.9), ask: S.SAME_SHAPE, clue: fact(kind), why: fact(kind),
        cards: c.shuffle([[kind, two[1]]].concat(others.map(x => [x, c.pick(SOLIDS[x])]))).map(([x, p]) => ({ id: x, solid: x, label: x, ok: x === kind, html: D.sized(p, 0.9), says: [fact(x)] })) }); } },
    { id: 'solidright', label: 'Is it right: the name of a solid shape', make: right('solidright', { keys: () => Object.keys(SOLIDS), make: (c, s) => { const st = D.sized(c.pick(SOLIDS[s]), 0.9);
      return { n: s, wrongs: Object.keys(SOLIDS).filter(x => x !== s), cls: 'mq-low', stage: () => st, claim: v => [name(v)], cap: v => cap1(v) + '.', why: fact(s) }; } }) },
    /* a painted thing instead of the ball ("on" is left out: a painted thing does not sit as exactly as the ball does) */
    { id: 'wherepic', label: 'Position words with other things', make: c => { const P4 = ['above', 'below', 'nextto', 'inside'], w = fresh(c, P4, 'wherepic:'), pic = c.pick(COUNT), others = c.shuffle(P4.filter(x => x !== w)).slice(0, n34(c) - 1);
      return Q.ask(c, { key: 'wherepic:' + w, m: { rel: w }, ask: [S.WHICH_IS, S.where(w)], cap: `Which one is ${S.where(w).t}?`, clue: S.whereDef(w), why: [S.THIS_IS, S.where(w)], whyCap: `This one is ${S.where(w).t}.`,
        cards: c.shuffle([w].concat(others)).map(x => ({ id: 'w_' + x, rel: x, label: S.where(x).t, ok: x === w, html: D.boxpic(pic, x, c.rnd(2)), says: [S.THIS_IS, S.where(x)] })) }); } },
    { id: 'whereright', label: 'Is it right: where the ball is', make: right('whereright', { keys: c => (c.easy ? ['above', 'below', 'inside', 'nextto'] : RELS), make: (c, w) => { const st = D.box(w, c.rnd(2));
      return { n: w, wrongs: RELS.filter(x => x !== w && !(NOT[w] || []).includes(x)), stage: () => st, claim: v => [S.THIS_IS, rel(v)], cap: v => `This one is ${rel(v).t}.`, clue: v => relDef(v), why: [S.THIS_IS, rel(w)], whyCap: `This one is ${rel(w).t}.` }; } }) },

    /* ----- hands-on: build, put in order, sort (the makers are above SK) ----- */
    { id: 'build5', label: 'Showing a number to 5 on a five frame', make: buildN('build5', 1, 5, 5, L('count_clue')) },
    { id: 'build10', label: 'Showing a number to 10 on a ten frame', make: buildN('build10', 1, 10, 10, L('row_clue')) },
    { id: 'build20', label: 'Showing 11 to 20 on two ten frames', make: buildN('build20', 11, 20, 20, S.COUNT_ON_10) },
    { id: 'buildon', label: 'Adding on to make a number (I have, I need)', make: buildOn },
    { id: 'buildpart5', label: 'Filling the missing part of 5', make: buildPart('buildpart5', 5) },
    { id: 'buildpart10', label: 'Filling the missing part of 10', make: buildPart('buildpart10', 10) },
    { id: 'ordnum5', label: 'Putting numbers to 5 in order', make: ordNum('ordnum5', 1, 5) },
    { id: 'ordnum10', label: 'Putting numbers to 10 in order', make: ordNum('ordnum10', 0, 10) },
    { id: 'ordnum20', label: 'Putting numbers to 20 in order', make: ordNum('ordnum20', 5, 20) },
    { id: 'ordsize', label: 'Putting things in order of size, small to big', make: ordSize },
    { id: 'patgrow', label: 'A growing pattern: putting towers in order', make: patGrow },
    { id: 'sortcolor', label: 'Sorting by color', make: sortColor },
    { id: 'sortshape', label: 'Sorting by shape', make: sortShape },
    { id: 'sortsize', label: 'Sorting big and small', make: sortSize },
  ];
  Q.game({ id: 'aml', how: S.HOW, level: 'K', skills: SK, newLines: NEW });

  /* ---------- the weeks ----------
     A step is a WEEK: [title, what Ollie says, lesson picture, days]. days = five days, each a list of three stops;
     a stop: [game, level, skills, questions, kind]. kind: c = objects (painted things), p = pictures (dots, frames, bonds, patterns, shapes),
     a = numbers (numerals, words, the number line). The stops of a day go c, then p, then a. A day has 10 to 12 questions.
     Every week has at least three question forms of its own (W below: the easiest first, the third is the "new way" of day 3) and
     brings earlier weeks back on days 4 and 5:
       day 1 Learn it            the first two forms, in their easiest form (js/trail.js plays day 1 as "easy")
       day 2 Practise            the same two forms (and a fourth one when the week has it), with the full range of numbers
       day 3 A new way           the third form (and a fifth one), mixed with the first two
       day 4 Mix it up           all of this week's forms, then two rounds from earlier weeks
       day 5 Show what you know  this week's forms again, then a round from earlier weeks (a little longer)
     The hands-on forms (build, put in order, sort) are never a first or second form: they come from day 2 on, where the idea is practised.
     The last week is the big review: its own forms ("Is this right?" for sums and for numbers to 20) and a bit of every land each day (BIG). */
  const KIND = {};
  [['c', 'c5 c10 c20 show5 more5 same size add sub flat solid parts5 parts10 where tagright moreright spread sameright patpic patpic3 addright subright solidsame solidright wherepic whereright buildon ordsize'],
    ['a', 'between20 find words bigger next between addline subline wordright biggerright gapline ordnum5 ordnum10 ordnum20']].forEach(([k, ids]) => ids.split(' ').forEach(id => { KIND[id] = k; }));
  const kindOf = skills => (skills.some(s => KIND[s] === 'a') ? 'a' : skills.every(s => KIND[s] === 'c') ? 'c' : 'p');
  /* a skill with only a few different questions (on day 1, in its easiest form) is never asked more often in a round than it has questions */
  const FEW = { turn: 3, solidsame: 3 };
  const st = (skills, n) => { skills = skills.filter(Boolean); return ['aml', 'K', skills, Math.min(n, skills.length * Math.min(...skills.map(x => FEW[x] || 4))), kindOf(skills)]; };
  const day = (...stops) => stops.slice().sort((x, y) => 'cpa'.indexOf(x[4]) - 'cpa'.indexOf(y[4]));
  /* the forms of each week, easiest first */
  const W = [
    ['c5', 'glance', 'build5'], ['c10', 'frame10', 'build10'], ['c20', 'frames20', 'between20', 'build20', 'ordnum20'], ['show5', 'find', 'ordnum5'], ['show10', 'showdice', 'tagright'], ['words', 'wordpic', 'wordright'],
    ['more5', 'more10', 'moredice', 'moreright'], ['same', 'spread', 'sameright'], ['size', 'sizeshape', 'ordsize', 'sortsize'], ['biggerpic', 'bigger', 'biggerright'], ['odd', 'numodd', 'sortcolor'], ['next', 'between', 'gapline', 'ordnum10'],
    ['pat', 'patpic', 'patright'], ['pat3', 'patpic3', 'patgrow'], ['parts5', 'bond5', 'cup5', 'buildpart5'], ['parts10', 'bond10', 'cup10', 'buildpart10'], ['add', 'addline', 'addframe', 'buildon'], ['sub', 'subline', 'subframe'],
    ['shape4', 'shapeodd', 'sortshape'], ['sameshape', 'turn', 'spyturn'], ['sides', 'hassides', 'sidesright'], ['flat', 'solid', 'solidsame', 'solidright'], ['where', 'wherepic', 'whereright'], ['addright', 'subright', 'f20right'],
  ];
  /* the big review: two rounds from the four lands for each day */
  const BIG = [[['c20', 'show10', 'words'], ['more10', 'bigger', 'next']], [['pat3', 'bond10', 'addline'], ['subline', 'sides', 'solid']], [['frames20', 'between', 'same'], ['parts10', 'add', 'sub']],
    [['shape4', 'turn', 'hassides'], ['flat', 'wherepic', 'size']], [['c20', 'bond10', 'sides'], ['addline', 'subline', 'gapline']]];
  /* earlier weeks to keep alive (spiral review): the week before, and weeks further back */
  const back = (n, k, i) => (n - k >= 1 ? W[n - k - 1][i % W[n - k - 1].length] : null);
  const days = n => { const own = W[n - 1], [a, b, c3, d, e] = own;
    if (n === W.length) return BIG.map(([x, y], i) => day(st(i === 0 ? [a, b] : i === 1 ? [c3, a] : own, 4), st(x, 4), st(y, i === 4 ? 4 : 3)));
    const r1 = n > 1 ? [back(n, 1, 0), back(n, 1, 2), back(n, 2, 0)] : [a, b, c3], r2 = n > 3 ? [back(n, 3, 1), back(n, 6, 0), back(n, 10, 1)] : n > 1 ? [back(n, 1, 1), back(n, 2, 1)] : [a, c3], r3 = n > 1 ? [back(n, 1, 1), back(n, 4, 0), back(n, 8, 2), back(n, 2, 2)] : own;
    return [
      day(st([a], 4), st([b], 4), st([a, b], 3)),
      day(st([a], 4), st([b], 4), st(d ? [d] : [a, b], 3)),
      day(st([c3], 4), st(e ? [e] : [a, c3], 4), st([b, c3, d], 3)),
      day(st(own, 4), st(r1, 4), st(r2, 3)),
      day(st([a, b], 4), st([c3, d, e], 4), st(r3, 4))]; };
  LG.mapTrails = LG.mapTrails || {};
  LG.mapTrails.ls = { id: 'ls', name: 'Little Steps', sub: 'Math: Beginner and Kindergarten', icon: 'ic_ls', col: '#ffb020', pos: [14, 30], per: 6, math: true, game: 'aml',
    lands: [['Counting Corner', '#ffb020'], ['Compare Cove', '#2ec4b6'], ['Pattern Pond', '#4d96ff'], ['Shape Garden', '#3fc46a']],
    pics: { count: COUNT, tall: TALL, long: LONG, solids: SOLIDS },
    steps: [
      ['Counting to 5', 'Touch each one and say one number for each. The last number you say tells how many!', () => V.counters(5)],
      ['Counting to 10', 'Ten fits in a ten frame. Five on the top, five on the bottom.', () => V.frame(7)],
      ['Counting to 20', 'After ten comes eleven, twelve, thirteen... all the way to twenty!', () => V.frames2(14)],
      ['Finding numbers', 'Every number has its own shape. Let\'s find them!', () => V.nums([3, 7, 5])],
      ['Number and how many', 'The number tells how many. Five means five things.', () => V.frame(5)],
      ['Number words', 'Numbers can be written as words too. 5 and five say the same thing.', () => V.word(5, 'five')],
      ['More, fewer, same', 'Line them up, one across from one. Then you can see which group has more.', () => V.compare(5, 3)],
      ['Still the same', 'Spread them out or push them close. Count them: the number stays the same!', () => V.spread(4)],
      ['Big, small, tall, short', 'Look closely. Which one is bigger? Which one is taller? Which one is longer?', () => V.order()],
      ['Which number is more?', 'On the number line, numbers get bigger as you go along.', () => V.line(2, 5)],
      ['Odd one out', 'Look at what is the same and what is different. Which one does not belong?', () => V.pattern(['A', 'A', 'B', 'A'])],
      ['Before and after', 'Which number comes just before? Which number comes just after?', () => V.nums([6, '?', 8])],
      ['Patterns: AB', 'A pattern repeats. Red, blue, red, blue. What comes next?', () => V.pattern(['A', 'B', 'A', 'B', '?'])],
      ['Patterns: ABC', 'Some patterns have three parts that repeat. Say it with me!', () => V.pattern(['A', 'B', 'C', 'A', 'B', '?'])],
      ['Parts of 5', 'Two parts make a whole. Three and two make five.', () => V.bond(5, 3, 2)],
      ['Parts of 10', 'Ten can be made in lots of ways. Six and four make ten.', () => V.bond(10, 6, 4)],
      ['Putting together', 'Put two groups together and count them all. That is adding!', () => V.bar(4, 3, true)],
      ['Taking away', 'Take some away. How many are left? That is subtracting!', () => V.line(7, -3)],
      ['Four shapes', 'Circle, square, triangle, rectangle! Each shape has its own name.', () => V.shapes()],
      ['Same shape', 'A shape keeps its name when it is big or small, red or blue.', () => V.shapes()],
      ['Sides and corners', 'Count the sides. Count the corners. A triangle has three of each.', () => V.sides()],
      ['Flat and solid', 'A ball is a sphere. A box is a cube. You can hold a solid shape in your hands.', () => V.solid()],
      ['Where is it?', 'Above, below, next to, inside. Where is the ball?', () => V.where()],
      ['Big review', 'You know so much now! Let\'s play a little bit of everything.', () => V.review()],
    ].map((w, n) => w.concat([days(n + 1)])) };
})(window.LG = window.LG || {});
