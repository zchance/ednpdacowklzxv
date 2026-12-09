/* Math Trail: the second math trail of Ollie's Adventure Map (js/trail.js). 1st grade, 36 weeks in four lands of nine.
   It stands on its own like Little Steps (js/map/ls.js): one game (amm) with one skill per idea, every question made here from
   the template in js/map/math.js (a stage above 2 to 4 answer cards, or the cards alone) or from the hands-on forms of js/aq.js
   (counters put into ten frames, cards put in order, things sorted into two bins), and never a round of another game. Things to count are painted pictures (img/map/m_<name>.webp);
   the models are drawn so they are exact: ten frames, number lines, number bonds, bar models, tens rods and ones cubes, clocks,
   coins, rulers, cube trains, picture graphs, cut and joined shapes.
   Numbers: to 20 for adding and subtracting, to 100 for tens and ones, counting by tens and comparing; time to the hour and half hour.
   Spoken lines reuse the recorded clips wherever the exact words exist, and the lines Little Steps already lists (LS below:
   keys new_am_ls_<k>, in tools/new-clips/ls.json); the few new ones are in NEW (keys new_am_mt_<k>, listed by tools/map-clips.js in
   tools/new-clips/amm.json: mt.json is the list of the game Make Ten). The lesson lines are recorded (new_tr_mt_1 to 36, from "title! text"), so titles and texts must not change. */
(function (LG) {
  const Q = LG.mq, D = Q.D, S = Q.say, V = LG.mathArt, { num, name, fact, fresh, near, numCards, range, R } = Q;
  const NEW = { quarters: 'quarters', coins_clue: 'Start with the biggest coin and count on.', right_q: 'Is this right?',
    /* the hands-on forms: building on frames, putting in order, sorting into two bins */
    add_part: 'Put in the missing part.', short_first: 'Put them in order, shortest first.', short_long: 'From the shortest to the longest!',
    early_first: 'Put the clocks in order, earliest first.', more_than: 'More than', less_than: 'Less than', is_less: 'is less than',
    ten_more: 'Ten cents or more', ten_less: 'Less than ten cents', coin_look: 'Look at the number on each coin.' };
  const L = k => ({ k: 'new_am_mt_' + k, t: NEW[k] });
  /* lines Little Steps lists for recording: the same words are not recorded twice */
  const LSN = LG.kit.games.aml.newLines, LS = k => ({ k: 'new_am_ls_' + k, t: LSN[k] });
  const NP = n => LG.kit.api.numParts(n), MP = cents => LG.kit.api.moneyParts(cents);

  /* recorded lines of the older games, by their words */
  const P = {
    WHOLE: R('new_nn_bar_whole', 'The whole is'), ONEPART: R('new_nn_bar_onepart', 'One part is'), MISSING: R('new_nn_bar_missing', 'What is the missing part?'), PARTS: R('new_nn_bar_parts', 'The parts are'), ALL: R('new_nn_bar_all', 'How many in all?'),
    CLUE_ALL: R('new_nn_bar_clue_all', 'Put the two parts together to make the whole.'), CLUE_PART: R('new_nn_bar_clue_part', 'Take the part you know away from the whole.'),
    TOP: R('new_nn_bar_top', 'The top bar is'), BOTTOM: R('new_nn_bar_bottom', 'The bottom bar is'), MORE: R('new_nn_bar_more', 'How many more is the top bar?'), MORE_IS: R('new_nn_bar_more_is', 'more.'), CLUE_CMP: R('new_nn_bar_clue_cmp', 'Look at the part of the top bar that sticks out.'),
    WHO_IS: R('new_nlr_who_is', 'Who is'), FRONT: R('new_nlr_front', 'The front of the line is by the flag.'), LAST: R('new_nlr_last', 'last'),
    TEEN_Q: R('mt_teen_q', 'Ten and some more. What number is it?'), TENAND: R('mt_tenand', 'Ten and'), STRAT: R('mt_strat', 'Make a ten first, then add the rest!'), BRIDGE: R('nlr_bridge', 'Hop to ten first, then the rest!'),
    SAME3: R('new_mt_same', 'The same three numbers go in every fact.'), TENS: R('nlr_tens', 'tens'), ONES: R('nlr_ones', 'ones'), BYTENS: R('new_nlr_bytens', 'Count by tens.'), HIDING: R('new_nlr_hiding', 'Which number is hiding?'),
    GREATER: R('new_nn_cmp_greater', 'Which number is greater?'), SMALLER: R('new_nn_cmp_smaller', 'Which number is smaller?'), CMP_CLUE: R('new_nn_cmp_clue', 'Look at the tens first. More tens make a greater number.'),
    IS_GREATER: R('new_nn_is_greater', 'is greater.'), IS_SMALLER: R('new_nn_is_smaller', 'is smaller.'),
    G_MOST: R('new_nn_g_most', 'Which snack has the most?'), G_FEWEST: R('new_nn_g_fewest', 'Which snack has the fewest?'), G_CLUE: R('new_nn_g_clue', 'Count the pictures in each row.'),
    JOIN_Q: R('spy_compose_q', 'Put the pieces together. What shape do they make?'), HALVES: R('nw_halves', 'halves'), HALF: R('nw_half', 'half'), QUARTER: R('nw_quarter', 'quarter'),
    SAMEPARTS: R('spy_sameparts', 'Count the parts. Are they all the same size?'), NOTEQUAL: R('spy_notequal', 'Those parts are not equal.'),
    READ_Q: R('cd_read_q', 'What time does this clock show?'), MATCH_Q: R('cd_match_q', 'Which clock matches?'), SHORT: R('cd_short', 'The short hand points to the hour.'), LONG: R('cd_long', 'The long hand points to the minutes.'),
    THIS_CLOCK: R('cd_this', 'This clock shows'), THAT_SAYS: R('cd_thatsays', 'That one says'), SWAPPED: R('cd_swap2', 'The hands are swapped. The short hand shows the hour.'),
    CUBES_CLUE: R('new_nn_cubes_clue', 'Count the cubes, from one end to the other.'), CUBES: R('new_nn_cubes', 'cubes long.'), RULER_CLUE: R('new_nn_ruler_clue', 'It starts at zero. Look where it ends.'), CM: R('new_nn_cm', 'centimeters.'),
    TAP_THE: R('snk_tapthe', 'Tap the'), HM_CENTS: R('snk_hm_cents', 'How many cents is this coin?'), HM_MONEY: R('snk_hm_money', 'How much money is this?'),
  };
  const ORD = { 1: R('sw_w_first', 'first'), 2: R('new_nlr_second', 'second'), 3: R('nw_third', 'third'), 4: R('nw_fourth', 'fourth') };
  const HW = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const hr = h => R('cd_h_' + h, `${HW[h]} o'clock`), halfPast = h => R('cd_half_' + h, `half past ${HW[h]}`);
  /* a time as it is said: "three o'clock", "half past three", and for the odd one out "six fifteen" */
  const timeP = (h, m) => (m === 0 ? [hr(h)] : m === 30 ? [halfPast(h)] : [num(h)].concat(m < 10 ? [R('cd_oh', 'oh')] : [], NP(m))), timeT = (h, m) => timeP(h, m).map(x => x.t).join(' ');
  const dig = (h, m) => `${h}:${m < 10 ? '0' + m : m}`, nx = h => (h % 12) + 1, pv = h => ((h + 10) % 12) + 1;
  const COINS = { penny: [1, R('nm_penny', 'penny'), R('coin_penny', 'A penny. One cent.')], nickel: [5, R('nm_nickel', 'nickel'), R('coin_nickel', 'A nickel. Five cents.')],
    dime: [10, R('nm_dime', 'dime'), R('coin_dime', 'A dime. Ten cents.')], quarter: [25, R('nm_quarter', 'quarter'), R('coin_quarter', 'A quarter. Twenty-five cents.')] };

  /* painted pictures by use (img/map/<id>.webp). One list per use: take an id out here if it paints badly. */
  const COUNT = Q.OBJ;                                                                                  // things to count, add and take away
  const ANIMALS = ['m_duck', 'm_fish', 'm_frog', 'm_butterfly', 'm_bird', 'm_bunny', 'm_cat', 'm_teddy'];   // who stands in line
  const SNACKS = ['m_apple', 'm_banana', 'm_strawberry', 'm_orange', 'm_cookie', 'm_cupcake'];            // the rows of a picture graph
  const THINGS = ['pencil', 'ribbon', 'worm'];                                                          // drawn, so their length is exact
  const COLS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];
  const NS = { circle: 0, triangle: 3, square: 4, rectangle: 4, pentagon: 5, hexagon: 6 };              // sides (and corners)
  const CLOSE = { square: ['rectangle'], rectangle: ['square'] };                                       // a square is a rectangle too: never right and wrong for each other
  const LOOKS = { triangle: 4, rectangle: 3 };                                                          // how many looks a shape has in D.shape (o.v)
  const n34 = c => (c.easy ? 3 : 4);
  const thatIs = n => ({ why: [S.THAT_IS].concat(NP(n)), whyCap: `That is ${n}.` });
  const nc = (c, n, lo, hi) => numCards(c, n, lo, hi, n34(c));
  const says = v => [S.THAT_IS].concat(NP(v));
  /* cards for a number above 20 (or a tens number): the values given, in counting order */
  const bigCards = (c, n, others) => [n].concat(c.shuffle([...new Set(others)].filter(v => v !== n)).slice(0, n34(c) - 1)).sort((a, b) => a - b).map(v => ({ id: 'n' + v, v, label: v, ok: v === n, html: D.num(v), says: says(v) }));

  /* ----- makers shared by several skills ----- */
  /* which of two numbers is more; the clue rings both on the number line */
  const more = (id, max, lo0) => c => { const n = fresh(c, range(c.easy ? lo0 + 2 : lo0, max), id + ':'), lo = c.pick(range(Math.max(0, n - (c.easy ? 9 : 4)), n - (c.easy ? 3 : 1)));
    return Q.ask(c, { key: id + ':' + n, m: { n, lo }, stage: D.line(max, { marks: [lo, n], hid: true }), ask: S.WHICH_MORE, clue: S.FURTHER, why: [num(n), S.IS_MORE], whyCap: `${n} is more.`,
      cards: c.shuffle([n, lo]).map(v => ({ id: 'n' + v, v, label: v, ok: v === n, html: D.num(v) })), wrong: () => ({ caption: 'Look at the number line.', parts: [S.FURTHER, S.TRY] }) }); };
  /* a number bond with the whole or one part missing. Above ten, one part is often ten ("fifteen is ten and five") and no part is more than ten. */
  const bond = (id, lo, hi, what) => c => { const k = fresh(c, range(lo, c.easy ? Math.min(hi, lo + 4) : hi).flatMap(w => (what || 'wp').split('').map(x => x + w)), id + ':'), whole = k[0] === 'w', w = +k.slice(1);
    const a = w > 10 && c.rnd(2) ? 10 : c.pick(range(Math.max(1, w - 10), Math.min(10, w - 1))), b = w - a;
    return Q.ask(c, Object.assign({ key: id + ':' + k, m: { w, a, b, whole }, why: [num(a), S.AND, num(b), S.MAKE, num(w)], whyCap: `${a} and ${b} make ${w}.` }, whole
      ? { stage: D.bond('?', a, b), ask: [P.PARTS, num(a), S.AND, num(b), P.ALL], cap: `The parts are ${a} and ${b}. How many in all?`, clue: P.CLUE_ALL, cards: nc(c, w, 1, 20) }
      : { stage: D.bond(w, a, '?'), ask: [P.WHOLE, num(w), P.ONEPART, num(a), P.MISSING], cap: `The whole is ${w}. One part is ${a}. What is the missing part?`, clue: P.CLUE_PART, cards: nc(c, b, 0, 20) })); };
  /* a sum above a number line: a + k or a - k. o: max, sub, hid (the hops wait for the clue), pairs(c) -> every [a, k] that may be asked, ten (hop to ten first) */
  const sum = (id, o) => c => { const k0 = fresh(c, o.pairs(c).map(p => p.join(o.sub ? '-' : '+')), id + ':'), [a, k] = k0.split(/[+-]/).map(Number), n = o.sub ? a - k : a + k, op = o.sub ? S.MINUS : S.PLUS, eq = `${a} ${o.sub ? '−' : '+'} ${k} =`;
    return Q.ask(c, { key: id + ':' + k0, m: { a, k, n, sub: !!o.sub }, stage: D.col(D.eq(eq + ' ?'), D.line(o.max, Object.assign({ from: a, hops: o.sub ? -k : k, hidHops: o.hid }, o.ten ? { marks: [10], split: 10 - a } : {}))),
      ask: [num(a), op, num(k), S.EQ, S.WHAT], cap: eq + ' ?', cards: nc(c, n, 0, o.max), clue: o.ten ? P.BRIDGE : LS('hops_clue'), why: [num(a), op, num(k), S.EQ, num(n)], whyCap: `${eq} ${n}.` }); };
  const pairs = (as, ks, ok) => as.flatMap(a => ks.map(k => [a, k])).filter(([a, k]) => ok(a, k));
  /* a bar model with the whole or one part missing */
  const barQ = (id, whole) => c => { const w = fresh(c, range(c.easy ? 5 : 8, c.easy ? 10 : 20), id + ':'), a = c.pick(range(Math.max(2, w - 12), Math.min(12, w - 2))), b = w - a;
    return Q.ask(c, Object.assign({ key: id + ':' + w, m: { w, a, b, whole }, why: [num(a), S.AND, num(b), S.MAKE, num(w)], whyCap: `${a} and ${b} make ${w}.` }, whole
      ? { stage: D.bar(a, b, ['?', a, b]), ask: [P.PARTS, num(a), S.AND, num(b), P.ALL], cap: `The parts are ${a} and ${b}. How many in all?`, clue: P.CLUE_ALL, cards: nc(c, w, 1, 20) }
      : { stage: D.bar(a, b, [w, a, '?']), ask: [P.WHOLE, num(w), P.ONEPART, num(a), P.MISSING], cap: `The whole is ${w}. One part is ${a}. What is the missing part?`, clue: P.CLUE_PART, cards: nc(c, b, 0, 20) })); };
  /* a pencil, a ribbon or a worm measured with cubes, or with the ruler */
  const measure = (id, ruler) => c => { const k = fresh(c, THINGS.flatMap(t => range(2, c.easy ? 6 : ruler ? 10 : 9).map(n => t + n)), id + ':'), thing = k.replace(/\d+/, ''), n = +k.replace(/\D+/, '');
    return Q.ask(c, { key: id + ':' + k, m: { thing, n }, stage: ruler ? D.ruler(thing, n, 10) : D.cubes(thing, n), ask: R(`new_nn_${ruler ? 'ruler' : 'cubes'}_${thing}`, ruler ? `How long is the ${thing}? Look at the ruler.` : `How many cubes long is the ${thing}?`),
      cards: nc(c, n, 1, 12), clue: ruler ? P.RULER_CLUE : P.CUBES_CLUE, why: [num(n), ruler ? P.CM : P.CUBES], whyCap: `${n} ${ruler ? 'centimeters' : 'cubes long'}.` }); };
  /* tens and ones: the numbers a child might mix n up with (the digits swapped, a ten more or fewer, one more or fewer) */
  const mixups = n => { const t = Math.floor(n / 10), u = n % 10; return [u * 10 + t, n + 10, n - 10, n + 1, n - 1].filter(v => v >= 11 && v <= 99 && v !== n); };
  const tensOnes = n => { const t = Math.floor(n / 10), u = n % 10; return { why: NP(t).concat([P.TENS], u ? [S.AND].concat(NP(u), [P.ONES]) : [], [S.MAKE], NP(n)), whyCap: `${t} tens${u ? ` and ${u} ones` : ''} make ${n}.` }; };
  const twoDigit = c => range(21, c.easy ? 59 : 99).filter(n => n % 10 !== 1);   // from 21, and never one "ones", so the words are right: "3 tens and 4 ones"
  /* which number is greater, or smaller: the tens always differ, and when it can the smaller number has the bigger ones digit (47 and 39) */
  const cmp100 = (id, draw) => c => { const k = fresh(c, range(c.easy ? 20 : 12, c.easy ? 79 : 98).flatMap(n => [].concat(n >= 20 ? ['g' + n] : [], n <= 89 ? ['s' + n] : [])), id + ':'), big = k[0] === 'g', n = +k.slice(1), t = Math.floor(n / 10), u = n % 10;
    const ot = c.pick(big ? range(1, t - 1) : range(t + 1, 9)), ous = range(0, 9).filter(x => (big ? x > u : x < u)), o = ot * 10 + (ous.length && !c.easy ? c.pick(ous) : c.rnd(10));
    return Q.ask(c, { key: id + ':' + k, m: { n, o, big }, ask: big ? P.GREATER : P.SMALLER, clue: P.CMP_CLUE, why: NP(n).concat([big ? P.IS_GREATER : P.IS_SMALLER]), whyCap: `${n} is ${big ? 'greater' : 'smaller'}.`,
      cards: c.shuffle([n, o]).map(v => ({ id: 'n' + v, v, label: v, ok: v === n, html: draw(v) })), wrong: () => ({ caption: 'Look at the tens first.', parts: [P.CMP_CLUE, S.TRY] }) }); };
  /* a picture graph of three snacks, each with a different number */
  const graphRows = (c, n, others) => c.shuffle(c.shuffle(SNACKS).slice(0, 3).map((pic, i) => ({ pic, n: i ? others[i - 1] : n, ask: !i })));
  /* a clock question. o: stage(h, m), card(h, m), ask(h, m), cap(h, m), clue, only (the cards are other hours), swap: false (no card with the hands swapped: digital
     cards stay on the hour and the half hour). Wrong clocks are real times: the other half hour, an hour on, an hour back, and on a clock face the two hands swapped. */
  const clockQ = (id, o) => c => { const k = fresh(c, range(1, 12).flatMap(h => o.mins.map(m => h + '_' + m)), id + ':'), [h, m] = k.split('_').map(Number);
    const swap = m === 30 ? (h !== 6 ? [6, (h * 5) % 60] : null) : h !== 12 ? [12, (h * 5) % 60] : null;   // the two hands the other way round
    const wrong = c.easy ? [[h, 30 - m], [nx(h), m]] : c.shuffle([[h, 30 - m], [nx(h), m], [pv(h), m]].concat(swap && o.swap !== false ? [swap] : [])).slice(0, 3), all = (o.only ? c.shuffle(range(1, 12).filter(x => x !== h)).slice(0, n34(c) - 1).map(x => [x, m]) : wrong);
    return Q.ask(c, { key: id + ':' + k, m: { h, m }, cls: o.low ? 'mq-low' : '', stage: o.stage && o.stage(h, m), ask: o.ask(h, m), cap: o.cap(h, m), clue: o.clue, why: [P.THIS_CLOCK].concat(timeP(h, m)), whyCap: `This clock shows ${timeT(h, m)}.`,
      cards: c.shuffle([[h, m]].concat(all)).map(([hh, mm]) => ({ id: `t${hh}_${mm}`, h: hh, mn: mm, label: dig(hh, mm), ok: hh === h && mm === m, html: o.card(hh, mm), says: swap && hh === swap[0] && mm === swap[1] && o.hands ? [P.SWAPPED] : [P.THAT_SAYS].concat(timeP(hh, mm)) })) }); };
  /* groups of two to five coins, biggest first, by what they are worth (to 50 cents): the easy ones have no quarter and at most three coins */
  const PURSE = (() => { const out = {}; for (let q = 0; q <= 1; q++) for (let d = 0; d <= 3; d++) for (let n = 0; n <= 2; n++) for (let p = 0; p <= 4; p++) { const k = q + d + n + p, v = 25 * q + 10 * d + 5 * n + p;
    if (k >= 2 && k <= 5 && v <= 50 && [q, d, n, p].filter(Boolean).length >= 2 && !(n === 2 && d) ) (out[v] = out[v] || []).push([].concat(Array(q).fill('quarter'), Array(d).fill('dime'), Array(n).fill('nickel'), Array(p).fill('penny'))); } return out; })();
  const purses = c => Object.keys(PURSE).map(Number).filter(v => !c.easy || PURSE[v].some(l => l.length <= 3 && !l.includes('quarter')));
  const purse = (c, v) => c.pick(PURSE[v].filter(l => !c.easy || (l.length <= 3 && !l.includes('quarter'))));
  const cents = (c, v, others) => [v].concat(c.shuffle([...new Set(others)].filter(x => x > 0 && x !== v)).slice(0, n34(c) - 1)).sort((a, b) => a - b).map(x => ({ id: 'c' + x, v: x, label: x + (x === 1 ? ' cent' : ' cents'), ok: x === v, html: D.num(x + '¢'), says: [S.THAT_IS].concat(MP(x)) }));
  /* what comes next in a pattern of shapes: every part differs in shape AND color, and two whole repeats less one are shown at least */
  const PSH = ['circle', 'square', 'triangle', 'rectangle', 'hexagon'];
  const pat = (id, units) => c => { const u0 = fresh(c, unitKeys(units), id + ':'), u = u0.slice(0, -1), sh = c.shuffle(PSH), cols = c.shuffle(COLS), el = i => [sh[i], cols[i]], E = { A: el(0), B: el(1), C: el(2) };
    const len = u.length * 2 - 1 + c.rnd(u.length > 3 ? 2 : 3), seq = Array.from({ length: len }, (_, i) => E[u[i % u.length]]), nxt = E[u[len % u.length]], parts = [...new Set(u.split(''))].map(l => E[l]);
    const all = parts.concat([el(3), el(4)].slice(0, Math.max(0, n34(c) - parts.length)));
    return Q.ask(c, { key: id + ':' + u0, m: { unit: u, seq: seq.map(e => e.join(' ')), next: nxt.join(' ') }, stage: D.pattern(seq.concat(['?'])), ask: S.NEXT, clue: LS('pat_clue'), why: S.FITS,
      cards: c.shuffle(all).map((e, i) => ({ id: 'p' + i, e: e.join(' '), label: e[1] + ' ' + e[0], ok: e === nxt, html: D.shape(e[0], e[1]) })) }); };
  /* a shape drawn in one of its looks, turned and sized by chance */
  const look = (c, s, col) => D.shape(s, col, { v: c.rnd(LOOKS[s] || 1), rot: s === 'circle' ? 0 : c.pick(s === 'square' ? [0, 20, 70] : [0, 90, 180, 270]), scale: c.pick([0.72, 0.9]) });
  /* a shape cut into parts: which one shows halves (two equal parts) or quarters (four equal parts); or which one has one half or one quarter colored */
  const CUTS = ['circle', 'square', 'rectangle'];
  const cutQ = (id, shade) => c => { const k = fresh(c, CUTS.flatMap(s => ['h_' + s, 'q_' + s]), id + ':'), half = k[0] === 'h', shape = k.slice(2), col = c.pick(COLS), v = c.rnd(6);
    /* [how it is cut, how many parts are colored]: the first is the right one; no wrong one shows the same amount, or close to it
       (the small part of a circle cut in two unequal parts is about a fifth, too close to a quarter: it is never offered against one quarter) */
    const opts = shade ? (half ? [['h2', 1], ['u2', 1], ['h4', 1], ['t3', 1]] : [['h4', 1], ['h2', 1], ['h4', 3], shape === 'circle' ? ['h4', 2] : ['u4', 1]]) : (half ? [['h2', 0], ['u2', 0], ['h4', 0], ['t3', 0]] : [['h4', 0], ['u4', 0], ['h2', 0], ['t3', 0]]);
    const W = half ? (shade ? [num(1), P.HALF] : [P.HALVES]) : (shade ? [num(1), P.QUARTER] : [L('quarters')]), words = (shade ? 'one ' : '') + W[W.length - 1].t;
    return Q.ask(c, { key: id + ':' + k, m: { shape, parts: half ? 2 : 4, shade: !!shade }, ask: [S.SHOWS].concat(W), cap: `Which one shows ${words}?`, clue: P.SAMEPARTS, why: W, whyCap: `${half ? 'Two' : 'Four'} equal parts: ${words}.`,
      cards: c.shuffle(opts.slice(0, n34(c)).map(([mode, sh], i) => ({ id: mode + '_' + sh, mode, label: `${D.CUTN[mode]} ${mode[0] === 'u' ? 'unequal' : 'equal'} parts${sh ? ', ' + sh + ' colored' : ''}`, ok: i === 0, html: D.cut(shape, mode, { v, shade: sh, col }), says: mode[0] === 'u' ? [P.NOTEQUAL] : [] }))) }); };

  /* ----- the other question forms of a week: the same idea asked another way (see the weeks at the end) ----- */
  /* more recorded lines, by their words */
  Object.assign(P, {
    HIDE_LEAD: R('new_mt_hide_lead', 'dots. Some are hiding under the cup.'), HIDE_Q: R('new_mt_hide_q', 'How many are hiding?'), HIDE_SEE: R('new_mt_hide_see', 'That is how many you can see.'),
    NEED: R('snk_need', 'I need'), HAVE: R('snk_have', 'I have'), HM_MORE: R('snk_hm_more', 'How many more do I need?'),
    BOTH: R('mt_addparts', 'Count both colors together.'), EQ_Q: R('mt_eq_q', 'Which number completes it?'), FAM: R('mt_fam', 'Think about the number family.'),
    MORETHAN: R('new_snk_morethan', 'is more than'), FEWERTHAN: R('new_snk_fewerthan', 'is fewer than'),
    FIRST: R('snk_first', 'The first one costs'), SECOND: R('snk_second', 'The second one costs'), TOTAL: R('snk_hm_total', 'How much in all?'),
    LATER_Q: R('cd_later_q', 'Which time is later?'), EARLIER_Q: R('cd_earlier_q', 'Which time is earlier?'), IS_LATER: R('cd_is_later', 'is later.'), IS_EARLIER: R('cd_is_earlier', 'is earlier.'),
    LATER_C: R('new_cd_later_c', 'Later means it comes after.'), EARLIER_C: R('new_cd_earlier_c', 'Earlier means it comes first.'), HALFPAST: R('cd_halfpast', 'half past'),
  });
  const that = v => [S.THAT_IS].concat(NP(v)), thatCap = v => `That is ${v}.`;
  const pm = (n, lo, hi) => [n - 1, n + 1].filter(v => v >= lo && v <= hi);
  const andMake = (a, b, w) => ({ why: [num(a), S.AND, num(b), S.MAKE, num(w)], whyCap: `${a} and ${b} make ${w}.` });
  const sumSays = (a, sub, k, v) => [num(a), sub ? S.MINUS : S.PLUS, num(k), S.EQ, num(v)], sumText = (a, sub, k, v) => `${a} ${sub ? '−' : '+'} ${k} = ${v}`;
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  /* "Is this right?": something is shown and Ollie says what it is, rightly or wrongly. The two cards are a green check (yes) and a red cross (no).
     o.keys(c) -> what may be asked; o.make(c, k) -> { n: the true value, wrongs: [values that are not true], stage: v => html, claim: v => lines,
     cap: v => the same in words, clue, why (lines, or v => lines), whyCap, m }. Half of the questions say the true value, half one of the wrong ones. */
  const YN = yes => [{ id: 'yes', label: 'yes', ok: yes, html: D.yn(true) }, { id: 'no', label: 'no', ok: !yes, html: D.yn(false) }];
  const right = (id, o) => c => { const k = fresh(c, o.keys(c).flatMap(x => ['y' + x, 'n' + x]), id + ':'), q = o.make(c, k.slice(1)), yes = k[0] === 'y', v = yes ? q.n : c.pick(q.wrongs), f = x => (typeof x === 'function' ? x(v) : x);
    return Q.ask(c, { key: id + ':' + k, m: Object.assign({ truth: q.n, claim: v }, q.m), stage: q.stage(v), ask: q.claim(v).concat([L('right_q')]), cap: q.cap(v) + ' Is this right?', clue: q.clue, why: f(q.why), whyCap: f(q.whyCap), cards: YN(yes) }); };
  /* "That is seven. Is this right?" about something to count. o: keys, lo, hi (the wrong value is one more or one fewer), draw(c, n) -> the stage, clue, why(n) */
  const countRight = (id, o) => right(id, { keys: o.keys, make: (c, k) => { const n = +k, st = o.draw(c, n); return Object.assign({ n, wrongs: (o.wrongs || (x => pm(x, o.lo, o.hi)))(n), stage: () => st, claim: that, cap: thatCap, clue: o.clue, m: { n } }, (o.why || thatIs)(n)); } });
  /* a sum with its picture and an answer that is right or one out: "4 + 3 = 8. Is this right?" o: keys(c) -> ['a+k' or 'a-k'], draw(c, a, k, sub) -> the picture, clue, why(a, k, n, sub) */
  const sumRight = (id, o) => right(id, { keys: o.keys, make: (c, k0) => { const sub = /-/.test(k0), [a, k] = k0.split(/[+-]/).map(Number), n = sub ? a - k : a + k, pic = o.draw(c, a, k, sub);
    return Object.assign({ n, wrongs: pm(n, 0, 20), stage: v => D.col(D.eq(sumText(a, sub, k, v)), pic), claim: v => sumSays(a, sub, k, v), cap: v => sumText(a, sub, k, v) + '.', clue: o.clue, m: { a, k, sub },
      why: sumSays(a, sub, k, n), whyCap: sumText(a, sub, k, n) + '.' }, o.why ? o.why(a, k, n) : {}); } });
  const str = l => l.map(p => p.join('+'));
  /* a bond or a bar with all three numbers on it: "seven and three make eleven. Is this right?" */
  const partsRight = (id, lo, hi, bar) => right(id, { keys: c => range(lo, c.easy ? lo + 4 : hi), make: (c, k) => { const w = +k, a = bar ? c.pick(range(Math.max(2, w - 12), Math.min(12, w - 2))) : w > 10 && c.rnd(2) ? 10 : c.pick(range(Math.max(1, w - 10), Math.min(10, w - 1))), b = w - a;
    return Object.assign({ n: w, wrongs: pm(w, Math.max(a, b) + 1, 20), stage: v => (bar ? D.bar(a, b, [v, a, b]) : D.bond(v, a, b)), claim: v => [num(a), S.AND, num(b), S.MAKE, num(v)], cap: v => `${a} and ${b} make ${v}.`, clue: P.CLUE_ALL, m: { a, b } }, andMake(a, b, w)); } });
  /* a thing measured with cubes or the ruler: "five cubes long. Is this right?" */
  const measureRight = (id, ruler) => right(id, { keys: c => THINGS.flatMap(t => range(2, c.easy ? 6 : 9).map(n => t + n)), make: (c, k) => { const thing = k.replace(/\d+/, ''), n = +k.replace(/\D+/, ''), U = ruler ? P.CM : P.CUBES, words = ruler ? 'centimeters' : 'cubes long', st = ruler ? D.ruler(thing, n, 10) : D.cubes(thing, n);
    return { n, wrongs: pm(n, 1, 10), stage: () => st, claim: v => [num(v), U], cap: v => `${v} ${words}.`, clue: ruler ? P.RULER_CLUE : P.CUBES_CLUE, why: [num(n), U], whyCap: `${n} ${words}.`, m: { thing, n } }; } });
  /* a clock and a time: "This clock shows three o'clock. Is this right?" A time is 'h_m'. o: mins, draw(h, m), clue, wrongs(h, m) */
  const tm = s => s.split('_').map(Number), tk = (h, m) => h + '_' + m;
  const clockRight = (id, o) => right(id, { keys: () => range(1, 12).flatMap(h => o.mins.map(m => tk(h, m))), make: (c, k) => { const [h, m] = tm(k), st = o.draw(h, m);
    return { n: k, wrongs: o.wrongs(h, m), stage: () => st, claim: v => [P.THIS_CLOCK].concat(timeP(...tm(v))), cap: v => `This clock shows ${timeT(...tm(v))}.`, clue: o.clue, why: [P.THIS_CLOCK].concat(timeP(h, m)), whyCap: `This clock shows ${timeT(h, m)}.`, m: { h, m } }; } });
  /* what comes after, before or between, in a row of number tiles: from lo to hi */
  const nearQ = (id, lo, hi) => c => { const top = c.easy ? Math.min(hi, lo + 40) : hi, k = fresh(c, range(lo, top - 1).map(x => 'a' + x).concat(range(lo + 1, top).map(x => 'b' + x), range(lo, top - 2).map(x => 'm' + x)), id + ':'), x = +k.slice(1), n = k[0] === 'b' ? x - 1 : x + 1, N = v => NP(v);
    const o = { a: { stage: D.tiles([x, '?']), ask: [S.AFTER].concat(N(x)), cap: `What comes after ${x}?`, why: N(x).concat(N(n)) }, b: { stage: D.tiles(['?', x]), ask: [S.BEFORE].concat(N(x)), cap: `What comes before ${x}?`, why: N(n).concat(N(x)) },
      m: { stage: D.tiles([x, '?', x + 2]), ask: [S.BETWEEN].concat(N(x), [S.AND], N(x + 2)), cap: `What comes between ${x} and ${x + 2}?`, why: N(x).concat(N(n), N(x + 2)) } }[k[0]];
    return Q.ask(c, Object.assign({ key: id + ':' + k, m: { n, x, how: k[0] }, cls: 'mq-low', cards: hi <= 20 ? nc(c, n, Math.max(0, lo - 2), hi) : bigCards(c, n, [n - 2, n - 1, n + 1, n + 2, n - 10, n + 10].filter(v => v >= 10 && v <= 100)), clue: LS('order_clue'),
      whyCap: (k[0] === 'a' ? [x, n] : k[0] === 'b' ? [n, x] : [x, n, x + 2]).join(', ') + '.' }, o)); };
  /* some dots can be seen, the rest hide under the cup: how many are hiding? */
  const cupQ = (id, lo, hi) => c => { const w = fresh(c, range(lo, c.easy ? lo + 4 : hi), id + ':'), a = c.pick(range(Math.max(1, w - 10), Math.min(10, w - 1))), b = w - a;
    return Q.ask(c, Object.assign({ key: id + ':' + w, m: { w, a, b }, stage: D.cup(a), ask: [num(w), P.HIDE_LEAD, P.HIDE_Q], cap: `${w} dots. Some are hiding under the cup. How many are hiding?`, clue: P.HIDE_SEE, cards: nc(c, b, 0, 20) }, andMake(a, b, w))); };
  /* a sum above a ten frame (or two): counters in two colors to add, or counters crossed out to take away */
  const frameSum = (id, o) => c => { const k0 = fresh(c, str(o.pairs(c)), id + ':'), [a, k] = k0.split('+').map(Number), n = o.sub ? a - k : a + k;
    return Q.ask(c, { key: id + ':' + k0, m: { a, k, n, sub: !!o.sub }, stage: D.col(D.eq(sumText(a, o.sub, k, '?')), o.sub ? D.tensx(a, k) : D.tens(a, k)), ask: [num(a), o.sub ? S.MINUS : S.PLUS, num(k), S.EQ, S.WHAT], cap: sumText(a, o.sub, k, '?'),
      cards: nc(c, n, 0, 20), clue: o.sub ? LS('sub_clue') : P.BOTH, why: sumSays(a, o.sub, k, n), whyCap: sumText(a, o.sub, k, n) + '.' }); };
  /* who, or which shape, is first, second, third, fourth, last in the line at the flag. "Fourth" is asked only in a line of five, where it is not also the last. */
  const SH5 = ['circle', 'square', 'triangle', 'hexagon', 'pentagon'];
  const lineQ = (id, shapes) => c => { const k = fresh(c, [4, 5].flatMap(len => ['first', 'second', 'third', 'last'].concat(len === 5 && !c.easy ? ['fourth'] : []).map(w => w + len)), id + ':'), w = k.slice(0, -1), len = +k.slice(-1);
    const pos = { first: 1, second: 2, third: 3, fourth: 4, last: len }[w], word = i => (i === len ? P.LAST : ORD[i]), others = c.shuffle(range(1, len).filter(i => i !== pos)).slice(0, n34(c) - 1);
    const sh = c.shuffle(SH5), cols = c.shuffle(COLS), pics = shapes ? range(0, len - 1).map(i => sh[i] + ' ' + cols[i]) : c.shuffle(ANIMALS).slice(0, len), draw = i => (shapes ? D.shape(sh[i], cols[i]) : D.sized(pics[i], 0.9));
    return Q.ask(c, { key: id + ':' + k, m: { len, pos, pics }, stage: shapes ? D.shapeline(range(0, len - 1).map(i => [sh[i], cols[i]])) : D.lineup(pics), ask: shapes ? [S.WHICH_IS, word(pos)] : [P.WHO_IS, word(pos)], cap: `${shapes ? 'Which one' : 'Who'} is ${w}?`, clue: P.FRONT,
      why: [S.THIS_IS, word(pos)], whyCap: `This one is ${w}.`, cards: c.shuffle([pos].concat(others)).map(i => ({ id: 'o' + i, pos: i, label: word(i).t, ok: i === pos, html: draw(i - 1), says: [S.THIS_IS, word(i)] })) }); };
  /* what comes next in a pattern of painted things, or of numbers */
  const UNITS = ['AB', 'ABC', 'AAB', 'ABB'], unitKeys = us => us.flatMap(u => [1, 2, 3].map(i => u + i));
  const patOf = (c, id, us, things) => { const k = fresh(c, unitKeys(us), id + ':'), u = k.slice(0, -1), E = { A: things[0], B: things[1], C: things[2] }, len = u.length * 2 - 1 + c.rnd(u.length > 2 ? 2 : 3);
    const seq = Array.from({ length: Math.max(len, 4) }, (_, i) => E[u[i % u.length]]), parts = [...new Set(u.split(''))].map(l => E[l]);
    return { k, u, seq, next: E[u[seq.length % u.length]], all: parts.concat(things.slice(3, 3 + Math.max(0, n34(c) - parts.length))) }; };
  /* three cards go together and one does not: "Which one does not belong?" (always four cards) */
  const oddQ = (c, o) => Q.ask(c, Object.assign({ ask: S.BELONG, clue: LS('odd_clue'), why: LS('odd_why') }, o, { cards: c.shuffle(o.same.map((x, i) => Object.assign({ id: 's' + i, ok: false }, x)).concat([Object.assign({ id: 'odd', ok: true }, o.odd)])) }));
  /* a sum that makes v, written on a card: an addition, or (when not easy) a subtraction */
  const exprs = (v, sub) => range(1, Math.floor(v / 2)).filter(a => v - a <= 10).map(a => ({ a, k: v - a, sub: false, t: `${a} + ${v - a}` })).concat(sub ? range(1, 3).filter(k => v + k <= 20).map(k => ({ a: v + k, k, sub: true, t: `${v + k} − ${k}` })) : []);
  const exprCard = (e, v, extra) => Object.assign({ v, label: e.t, html: D.eqc(e.t), says: [S.THAT_IS, num(v)] }, extra);
  /* pieces that make a shape: which pieces make the shape that is shown (or named)? Every card makes a different shape. */
  const joinPick = (id, spy) => c => { const k = fresh(c, Object.keys(D.JOIN), id + ':'), res = D.JOIN[k][0], cols = c.shuffle(COLS), seen = [res].concat(CLOSE[res] || []);
    const others = c.shuffle(Object.keys(D.JOIN)).filter(x => { const r = D.JOIN[x][0]; if (seen.includes(r)) return false; seen.push(r, ...(CLOSE[r] || [])); return true; }).slice(0, n34(c) - 1);
    return Q.ask(c, Object.assign({ key: id + ':' + k, m: { join: k, shape: res }, why: fact(res), cards: c.shuffle([k].concat(others)).map(x => ({ id: x, join: x, label: 'pieces of a ' + D.JOIN[x][0], ok: x === k, html: D.pieces(x, cols), says: [fact(D.JOIN[x][0])] })) },
      spy ? { ask: [S.SPY, name(res)], cap: `Can you spy the ${res}?`, clue: fact(res) } : { stage: D.shape(res, cols[2]), ask: S.SAME_SHAPE })); };
  /* every way to make an amount (a multiple of five cents) with up to six coins, biggest first: for "which one does not belong" */
  const WORTH = (() => { const out = {}; for (let q = 0; q <= 2; q++) for (let d = 0; d <= 5; d++) for (let n = 0; n <= 6; n++) for (const p of [0, 5]) { const k = q + d + n + p, v = 25 * q + 10 * d + 5 * n + p;
    if (k >= 1 && k <= 6 && v <= 55) (out[v] = out[v] || []).push([].concat(Array(q).fill('quarter'), Array(d).fill('dime'), Array(n).fill('nickel'), Array(p).fill('penny'))); } return out; })();

  /* ----- hands-on forms (js/aq.js): counters go into ten frames, cards go into their places, things go into two bins. Nothing is tapped as an answer:
     it is built, put in order or sorted, and checked as it is done. A question that was asked lately (its key is in c.recent) is made again. ----- */
  const A = LG.aq, again = (c, f) => { const r = c.recent || []; let best, at = 1e9; for (let i = 0; i < 30 && at >= 0; i++) { const it = f(), k = r.lastIndexOf(it.key); if (k < at) { best = it; at = k; } } return best; };   // the one asked longest ago, best of all one not asked lately
  const SHOW = R('mt_show', 'Show');
  /* "Show 7.": fill an empty frame (two frames for 11 to 20) */
  const buildN = (id, lo, hi, frame, clue, why) => c => { const n = fresh(c, range(lo, hi), id + ':');
    return A.build(c, Object.assign({ key: id, n, frame, ask: [SHOW, num(n)], cap: `Show ${n}.`, clue, desc: `Fill the frame to show ${n}.`, m: { n } }, why ? why(n) : {})); };
  /* "Show 9 + 4.": a counters are in the frame already, she puts in k more (on two frames, through ten) */
  const buildSum = (id, pairs, frame, clue) => c => { const [n, a] = fresh(c, pairs(c).map(([x, y]) => (x + y) + 'h' + x), id + ':').split('h').map(Number), k = n - a;
    return A.build(c, { key: id, n, have: a, frame, ask: [SHOW, num(a), S.PLUS, num(k)], cap: `Show ${a} + ${k}.`, clue, why: sumSays(a, false, k, n), whyCap: sumText(a, false, k, n) + '.', desc: `${a} are in the frame: put in ${k} more.`, m: { a, k, n } }); };
  /* a number bond on frames: the whole and one part are said, the part is in the frame, she puts in the missing part */
  const buildBond = (id, lo, hi) => c => { const k = fresh(c, range(lo, c.easy ? Math.min(hi, lo + 4) : hi).flatMap(w => range(Math.max(1, w - 10), Math.min(10, w - 1)).map(a => w + 'h' + a)), id + ':'), [w, a] = k.split('h').map(Number);
    return A.build(c, Object.assign({ key: id, n: w, have: a, frame: w > 10 ? 20 : 10, ask: [P.WHOLE, num(w), P.ONEPART, num(a), L('add_part')], cap: `The whole is ${w}. One part is ${a}. Put in the missing part.`, clue: P.CLUE_PART, desc: `Make ${w} from ${a}.`, m: { w, a, b: w - a } }, andMake(a, w - a, w))); };
  /* three or four cards in order, first to last. items(c, k) -> { items, why, whyCap, m } */
  const ordQ = (id, ask, clue, items) => c => again(c, () => { const k = c.easy ? 3 : 4, o = items(c, k);
    return A.order(c, Object.assign({ key: id, n: k, ask, clue, desc: `Put ${k} cards in order: ${ask.t}` }, o)); });
  const numsUp = (c, k, lo, hi) => c.shuffle(range(lo, hi)).slice(0, k).sort((x, y) => x - y);
  /* two bins. groups: [[bin id, word, label html, name lines, says lines, [[token id, html, label, says]...]], two of them] (a token's says: said when it goes in the wrong bin) */
  const sortOf = (c, key, ask, clue, groups, m) => A.sort(c, { key, n: groups.reduce((s, g) => s + g[5].length, 0), ask, clue, why: LS('sorted'), m, desc: `Sort into two bins: ${groups.map(g => g[1]).join(' and ')}.`,
    groups: Object.fromEntries(groups.map(([id, word, html, nm, sy, toks]) => [id, { word, html, name: nm, says: sy, items: toks.map(([tid, th, lab, sy]) => Object.assign({ id: tid, html: th, label: lab }, sy ? { says: sy } : {})) }])) });
  const split = c => { const n = c.easy ? 4 : 6, a = c.pick(range(Math.max(1, n - 4), Math.min(4, n - 1))); return [a, n - a]; };
  /* shapes with 3, 4, 5 or 6 sides, in their looks, colors and turns */
  const BYSIDES = { 3: ['triangle'], 4: ['square', 'rectangle'], 5: ['pentagon'], 6: ['hexagon'] };

  const SK = [
    /* --- Number Meadow --- */
    { id: 'tf', label: 'How many in a ten frame', make: c => { const n = fresh(c, range(c.easy ? 2 : 4, c.easy ? 7 : 10), 'tf:');
      return Q.ask(c, Object.assign({ key: 'tf:' + n, m: { n }, stage: D.frame(n, { pic: c.pick(COUNT) }), ask: LS('hm'), clue: LS('row_clue'), cards: nc(c, n, 1, 10) }, thatIs(n))); } },
    { id: 'more10', label: 'Which number is more, to 10', make: more('more10', 10, 2) },
    { id: 'bondw', label: 'Number bonds to 10: the whole', make: bond('bondw', 5, 10, 'w') },
    { id: 'bondp', label: 'Number bonds to 10: the missing part', make: bond('bondp', 5, 10, 'p') },
    { id: 'addobj', label: 'Adding two groups of things (to 10)', make: c => { const n = fresh(c, range(c.easy ? 3 : 5, c.easy ? 7 : 10), 'addobj:'), a = 1 + c.rnd(n - 1), b = n - a;
      return Q.ask(c, { key: 'addobj:' + n, m: { a, b, n }, stage: D.two(c.pick(COUNT), a, b), ask: S.ALL, cards: nc(c, n, 1, 12), clue: LS('count_clue'), why: [num(a), S.AND, num(b), S.MAKE, num(n)], whyCap: `${a} and ${b} make ${n}.` }); } },
    { id: 'add10', label: 'Adding within 10', make: sum('add10', { max: 10, hid: true, pairs: c => pairs(range(1, 9), range(1, c.easy ? 3 : 9), (a, k) => a + k <= 10 && (c.easy || a + k >= 5)) }) },
    { id: 'subobj', label: 'Taking away things (within 10)', make: c => { const t = fresh(c, range(c.easy ? 3 : 5, c.easy ? 7 : 10), 'subobj:'), k = 1 + c.rnd(Math.min(t - 1, 5)), n = t - k;
      return Q.ask(c, { key: 'subobj:' + t, m: { t, k, n }, stage: D.group(c.pick(COUNT), t, { x: k }), ask: S.LEFT, cards: nc(c, n, 0, 10), clue: LS('sub_clue'), why: [num(t), S.MINUS, num(k), S.EQ, num(n)], whyCap: `${t} − ${k} = ${n}.` }); } },
    { id: 'sub10', label: 'Subtracting within 10', make: sum('sub10', { max: 10, sub: true, hid: true, pairs: c => pairs(range(c.easy ? 2 : 5, 10), range(1, c.easy ? 3 : 9), (a, k) => a - k >= 0) }) },
    /* who is first, second, third, fourth, last: the line starts at the flag (lineQ) */
    { id: 'ord', label: 'First, second, third, fourth, last', make: lineQ('ord') },
    /* the name of a shape whatever it looks like: a thin or a right triangle is a triangle, a tall rectangle is a rectangle */
    { id: 'kinds', label: 'Naming a shape in any size and position', make: c => { const s = fresh(c, ['triangle', 'rectangle', 'square', 'hexagon', 'pentagon'], 'kinds:'), cols = c.shuffle(COLS);
      const others = c.shuffle(Object.keys(NS).filter(x => x !== s && !(CLOSE[s] || []).includes(x))).slice(0, n34(c) - 1);
      return Q.ask(c, { key: 'kinds:' + s, m: { shape: s }, ask: [S.SPY, name(s)], cap: `Can you spy the ${s}?`, clue: fact(s), why: fact(s),
        cards: c.shuffle([s].concat(others)).map((x, i) => ({ id: x, shape: x, label: x, ok: x === s, html: look(c, x, cols[i]), says: [fact(x)] })) }); } },
    { id: 'attr', label: 'Sides and corners make the shape', make: c => { const k = fresh(c, [3, 4, 5, 6].flatMap(n => ['s' + n, 'c' + n]), 'attr:'), what = k[0] === 's' ? 'sides' : 'corners', n = +k.slice(1), W = what === 'sides' ? S.SIDES : S.CORNERS, cols = c.shuffle(COLS);
      const four = c.pick(['square', 'rectangle']), each = ['circle', 'triangle', four, 'pentagon', 'hexagon'], ok = each.find(x => NS[x] === n), others = c.shuffle(each.filter(x => x !== ok)).slice(0, n34(c) - 1);   // one shape for each number of sides
      return Q.ask(c, { key: 'attr:' + k, m: { n, what }, ask: [S.HAS, num(n), LS(what + '_q')], cap: `Which shape has ${n} ${what}?`, clue: LS('count_clue'), why: [num(n), W], whyCap: `${n} ${what}!`,
        cards: c.shuffle([ok].concat(others)).map((x, i) => ({ id: x, shape: x, label: x, ok: x === ok, html: look(c, x, cols[i]), says: x === 'circle' ? [fact(x)] : [num(NS[x]), W] })) }); } },
    { id: 'pat', label: 'Patterns with three and four parts: what comes next', make: pat('pat', ['ABC', 'AAB', 'ABB', 'AABB']) },
    /* which group has more, or fewer: rows that start at the same edge, so they match one to one; never a tie */
    { id: 'moreobj', label: 'More and fewer, to 10', make: c => { const k = c.easy ? 2 : 3, opts = range(4, 10).flatMap(v => [].concat(v - (k - 1) >= 4 ? ['m' + v] : [], v + (k - 1) <= 10 ? ['f' + v] : []));
      const key = fresh(c, opts, 'moreobj:'), big = key[0] === 'm', n = +key.slice(1), others = c.shuffle(range(4, 10).filter(v => (big ? v < n : v > n) && Math.abs(v - n) <= 3)).slice(0, k - 1), pics = c.shuffle(COUNT);
      return Q.ask(c, { key: 'moreobj:' + key, m: { n, more: big }, rows: true, ask: LS(big ? 'more_q' : 'fewer_q'), clue: LS('match_clue'), why: [num(n), big ? S.IS_MORE : LS('is_fewer')], whyCap: `${n} is ${big ? 'more' : 'fewer'}.`,
        cards: c.shuffle([n].concat(others)).map((v, i) => ({ id: 'g' + v, v, label: v, ok: v === n, html: D.group(pics[i], v, { cols: 10, wide: 10, left: true }), says: says(v) })) }); } },
    { id: 'more20', label: 'Which number is more, to 20', make: more('more20', 20, 11) },
    /* --- Twenty Woods --- */
    { id: 'teen', label: 'Teen numbers: ten and some more', make: c => { const n = fresh(c, range(11, c.easy ? 15 : 19), 'teen:');
      return Q.ask(c, { key: 'teen:' + n, m: { n }, stage: D.tens(n), ask: P.TEEN_Q, clue: S.COUNT_ON_10, cards: nc(c, n, 10, 20), why: [P.TENAND, num(n - 10), S.MAKE, num(n)], whyCap: `Ten and ${n - 10} make ${n}.` }); } },
    { id: 'teenshow', label: 'Which ten frames show the teen number', make: c => { const n = fresh(c, range(11, c.easy ? 15 : 19), 'teenshow:');
      return Q.ask(c, { key: 'teenshow:' + n, m: { n }, cls: 'mq-low', stage: D.num(n), ask: [S.SHOWS, num(n)], cap: `Which one shows ${n}?`, clue: S.COUNT_ON_10, why: [P.TENAND, num(n - 10), S.MAKE, num(n)], whyCap: `Ten and ${n - 10} make ${n}.`,
        cards: c.shuffle(near(c, n, 11, 20, n34(c))).map(v => ({ id: 'g' + v, v, label: v, ok: v === n, html: D.tens(v, 0, { stack: true }), says: says(v) })) }); } },
    { id: 'c20', label: 'Counting things to 20 in rows of ten', make: c => { const n = fresh(c, range(11, c.easy ? 15 : 20), 'c20:');
      return Q.ask(c, Object.assign({ key: 'c20:' + n, m: { n }, stage: D.group(c.pick(COUNT), n, { cols: 10 }), ask: LS('hm'), clue: S.COUNT_ON_10, cards: nc(c, n, 9, 20) }, thatIs(n))); } },
    { id: 'near20', label: 'Before, after and between, to 20', make: c => { const k = fresh(c, range(10, 19).map(x => 'a' + x).concat(range(11, 20).map(x => 'b' + x), range(9, 18).map(x => 'm' + x)), 'near20:'), x = +k.slice(1), n = k[0] === 'b' ? x - 1 : x + 1;
      const o = { a: { stage: D.tiles([x, '?']), ask: [S.AFTER, num(x)], cap: `What comes after ${x}?`, why: [num(x), num(n)] }, b: { stage: D.tiles(['?', x]), ask: [S.BEFORE, num(x)], cap: `What comes before ${x}?`, why: [num(n), num(x)] },
        m: { stage: D.tiles([x, '?', x + 2]), ask: [S.BETWEEN, num(x), S.AND, num(x + 2)], cap: `What comes between ${x} and ${x + 2}?`, why: [num(x), num(n), num(x + 2)] } }[k[0]];
      return Q.ask(c, Object.assign({ key: 'near20:' + k, m: { n, x, how: k[0] }, cls: 'mq-low', cards: nc(c, n, 8, 20), clue: LS('order_clue'), whyCap: o.why.map(p => p.t).join(', ') + '.' }, o)); } },
    { id: 'add20', label: 'Adding within 20 by counting on', make: sum('add20', { max: 20, pairs: c => pairs(range(6, 18), range(c.easy ? 1 : 2, c.easy ? 3 : 6), (a, k) => a + k >= 11 && a + k <= 20) }) },
    /* make a ten: the blue counters fill the first frame, the rest go in the second */
    { id: 'maketen', label: 'Make a ten to add', make: c => { const k0 = fresh(c, pairs([9, 8, 7], range(2, 9), (a, k) => a + k >= 11 && a + k <= (c.easy ? 13 : 16)).map(p => p.join('+')), 'maketen:'), [a, b] = k0.split('+').map(Number), n = a + b, eq = `${a} + ${b} =`;
      return Q.ask(c, { key: 'maketen:' + k0, m: { a, b, n }, stage: D.col(D.eq(eq + ' ?'), D.tens(a, b, { two: true })), ask: [num(a), S.PLUS, num(b), S.EQ, S.WHAT], cap: eq + ' ?', cards: nc(c, n, 10, 20), clue: P.STRAT, why: [P.TENAND, num(n - 10), S.MAKE, num(n)], whyCap: `Ten and ${n - 10} make ${n}.` }); } },
    { id: 'bridge', label: 'Adding through ten on the number line', make: sum('bridge', { max: 20, ten: true, pairs: c => pairs([9, 8, 7], range(2, 9), (a, k) => a + k >= 11 && a + k <= (c.easy ? 13 : 17)) }) },
    { id: 'sub20obj', label: 'Taking away things (within 20)', make: c => { const t = fresh(c, range(11, c.easy ? 15 : 20), 'sub20obj:'), k = 1 + c.rnd(c.easy ? 4 : 9), n = t - k;
      return Q.ask(c, { key: 'sub20obj:' + t, m: { t, k, n }, stage: D.group(c.pick(COUNT), t, { cols: 10, x: k }), ask: S.LEFT, cards: nc(c, n, 0, 20), clue: LS('sub_clue'), why: [num(t), S.MINUS, num(k), S.EQ, num(n)], whyCap: `${t} − ${k} = ${n}.` }); } },
    { id: 'sub20', label: 'Subtracting within 20 by counting back', make: sum('sub20', { max: 20, sub: true, pairs: c => pairs(range(11, 20), range(c.easy ? 1 : 2, c.easy ? 3 : 6), (a, k) => a - k >= 5) }) },
    { id: 'tenobj', label: 'Ten and some more things', make: c => { const b = fresh(c, range(1, c.easy ? 5 : 10), 'tenobj:'), n = 10 + b;
      return Q.ask(c, { key: 'tenobj:' + b, m: { a: 10, b, n }, stage: D.two(c.pick(COUNT), 10, b), ask: S.ALL, cards: nc(c, n, 10, 20), clue: S.COUNT_ON_10, why: [P.TENAND, num(b), S.MAKE, num(n)], whyCap: `Ten and ${b} make ${n}.` }); } },
    { id: 'bond20', label: 'Number bonds to 20', make: bond('bond20', 11, 20) },
    { id: 'barw', label: 'Bar models: the whole', make: barQ('barw', true) },
    { id: 'barp', label: 'Bar models: the missing part', make: barQ('barp') },
    { id: 'cubes', label: 'Measuring with cubes', make: measure('cubes') },
    /* --- Hundred Hills --- */
    /* one bond, four facts: the answer is always one of the bond's three numbers, and those are the three cards */
    { id: 'family', label: 'Fact families', make: c => { const k = fresh(c, range(c.easy ? 5 : 7, c.easy ? 9 : 14).flatMap(w => ['+', '-'].map(o => w + o)), 'family:'), w = parseInt(k, 10), a = c.pick(range(Math.max(1, w - 9), Math.min(9, w - 1)).filter(x => x * 2 !== w)), b = w - a;
      const [x, y, n] = k.slice(-1) === '+' ? c.pick([[a, b, w], [b, a, w]]) : c.pick([[w, a, b], [w, b, a]]), sub = k.slice(-1) === '-', op = sub ? S.MINUS : S.PLUS, eq = `${x} ${sub ? '−' : '+'} ${y} =`;
      return Q.ask(c, { key: 'family:' + k, m: { w, a, b, x, y, n, sub }, stage: D.col(D.bond(w, a, b), D.eq(eq + ' ?')), ask: [num(x), op, num(y), S.EQ, S.WHAT], cap: eq + ' ?', clue: P.SAME3, why: [num(x), op, num(y), S.EQ, num(n)], whyCap: `${eq} ${n}.`,
        cards: [a, b, w].sort((p, q) => p - q).map(v => ({ id: 'n' + v, v, label: v, ok: v === n, html: D.num(v), says: says(v) })) }); } },
    /* the number that is hiding in a sum: the bond shows the same three numbers */
    { id: 'missing', label: 'The missing number in a sum', make: c => { const k = fresh(c, range(c.easy ? 4 : 6, c.easy ? 9 : 14).flatMap(w => ['x', 'y', 'z'].map(f => f + w)), 'missing:'), w = +k.slice(1), a = c.pick(range(Math.max(1, w - 9), Math.min(9, w - 1))), b = w - a;
      const o = { x: { eq: `? + ${b} = ${w}`, ask: [S.WHAT, S.PLUS, num(b), S.EQ, num(w)], why: [num(a), S.PLUS, num(b), S.EQ, num(w)], whyCap: `${a} + ${b} = ${w}.` }, y: { eq: `${b} + ? = ${w}`, ask: [num(b), S.PLUS, S.WHAT, S.EQ, num(w)], why: [num(b), S.PLUS, num(a), S.EQ, num(w)], whyCap: `${b} + ${a} = ${w}.` },
        z: { eq: `${w} − ? = ${b}`, ask: [num(w), S.MINUS, S.WHAT, S.EQ, num(b)], why: [num(w), S.MINUS, num(a), S.EQ, num(b)], whyCap: `${w} − ${a} = ${b}.` } }[k[0]];
      return Q.ask(c, { key: 'missing:' + k, m: { w, n: a, b, form: k[0] }, stage: D.col(D.eq(o.eq), D.bond(w, '?', b)), ask: o.ask, cap: o.eq, cards: nc(c, a, 0, 20), clue: P.CLUE_PART, why: o.why, whyCap: o.whyCap }); } },
    { id: 'blocks', label: 'Tens and ones: what number is it', make: c => { const n = fresh(c, twoDigit(c), 'blocks:');
      return Q.ask(c, Object.assign({ key: 'blocks:' + n, m: { n }, stage: D.blocks(n), ask: LS('hm'), clue: P.BYTENS, cards: bigCards(c, n, mixups(n)) }, tensOnes(n))); } },
    { id: 'showblocks', label: 'Tens and ones: which blocks show the number', make: c => { const n = fresh(c, twoDigit(c), 'showblocks:'), vs = [n].concat(c.shuffle([...new Set(mixups(n))]).slice(0, n34(c) - 1)), wide = Math.max(...vs.map(v => Math.floor(v / 10)));
      return Q.ask(c, Object.assign({ key: 'showblocks:' + n, m: { n }, cls: 'mq-low', stage: D.num(n), ask: [S.SHOWS].concat(NP(n)), cap: `Which one shows ${n}?`, clue: P.BYTENS,
        cards: c.shuffle(vs).map(v => ({ id: 'g' + v, v, label: v, ok: v === n, html: D.blocks(v, { wide }), says: says(v) })) }, tensOnes(n))); } },
    { id: 'rods', label: 'Counting rods of ten', make: c => { const t = fresh(c, range(2, c.easy ? 6 : 10), 'rods:'), n = t * 10;
      return Q.ask(c, Object.assign({ key: 'rods:' + t, m: { n }, stage: D.blocks(n), ask: LS('hm'), clue: P.BYTENS, cards: bigCards(c, n, [n - 20, n - 10, n + 10, n + 20].filter(v => v >= 10 && v <= 100)) }, thatIs(n))); } },
    { id: 'bytens', label: 'Counting by tens to 100', make: c => { const k = fresh(c, range(4, 10).map(t => 'n' + t).concat(range(2, 9).map(t => 'h' + t)), 'bytens:'), n = +k.slice(1) * 10, row = k[0] === 'n' ? [n - 30, n - 20, n - 10, '?'] : [n - 10, '?', n + 10];
      const all = row.map(v => (v === '?' ? n : v));
      return Q.ask(c, { key: 'bytens:' + k, m: { n, row: all, next: k[0] === 'n' }, cls: 'mq-low', stage: D.tiles(row), ask: k[0] === 'n' ? S.NEXT : P.HIDING, clue: P.BYTENS, why: all.flatMap(NP), whyCap: all.join(', ') + '.',
        cards: bigCards(c, n, range(1, 10).map(t => t * 10).filter(v => !all.includes(v)).sort((p, q) => Math.abs(p - n) - Math.abs(q - n)).slice(0, 4)) }); } },
    { id: 'cmpblocks', label: 'Comparing numbers to 100 with tens and ones', make: cmp100('cmpblocks', v => D.blocks(v, { wide: 9, label: true })) },
    { id: 'cmp100', label: 'Comparing numbers to 100', make: cmp100('cmp100', v => D.num(v)) },
    { id: 'graphcount', label: 'Picture graphs: how many in a row', make: c => { const n = fresh(c, range(1, c.easy ? 5 : 8), 'graphcount:'), rows = graphRows(c, n, c.shuffle(range(1, 8).filter(v => v !== n)).slice(0, 2));
      return Q.ask(c, Object.assign({ key: 'graphcount:' + n, m: { n, rows: rows.map(r => r.n), row: rows.findIndex(r => r.ask) }, stage: D.graph(rows, rows.findIndex(r => r.ask)), ask: LS('hm'), clue: LS('count_clue'), cards: nc(c, n, 1, 10) }, thatIs(n))); } },
    { id: 'graphmost', label: 'Picture graphs: most and fewest', make: c => { const k = fresh(c, range(4, 8).map(n => 'm' + n).concat(range(1, 5).map(n => 'f' + n)), 'graphmost:'), most = k[0] === 'm', n = +k.slice(1);
      const rows = graphRows(c, n, c.shuffle(most ? range(1, n - 1) : range(n + 1, 8)).slice(0, 2));
      return Q.ask(c, Object.assign({ key: 'graphmost:' + k, m: { n, most, rows: rows.map(r => r.n) }, stage: D.graph(rows), ask: most ? P.G_MOST : P.G_FEWEST, clue: P.G_CLUE,
        cards: c.shuffle(rows).map(r => ({ id: 's_' + r.pic, pic: r.pic, label: r.pic.slice(2), ok: !!r.ask, html: D.sized(r.pic, 0.9), says: says(r.n) })) }, thatIs(n))); } },
    /* two to four pieces a little apart: what shape do they make? The clue slides them together. */
    { id: 'compose', label: 'Putting shapes together', make: c => { const k = fresh(c, Object.keys(D.JOIN), 'compose:'), res = D.JOIN[k][0], cols = c.shuffle(COLS);
      const others = c.shuffle(PSH.filter(x => x !== res && !(CLOSE[res] || []).includes(x))).slice(0, n34(c) - 1);
      return Q.ask(c, { key: 'compose:' + k, m: { join: k, shape: res }, stage: D.pieces(k, cols), ask: P.JOIN_Q, why: fact(res),
        cards: c.shuffle([res].concat(others)).map((x, i) => ({ id: x, shape: x, label: x, ok: x === res, html: D.shape(x, cols[i + 2]), says: [fact(x)] })) }); } },
    { id: 'halves', label: 'Halves and quarters: equal parts', make: cutQ('halves') },
    { id: 'shade', label: 'One half and one quarter of a shape', make: cutQ('shade', true) },
    /* --- Clock Tower Town --- */
    { id: 'oclock', label: 'O\'clock: which clock shows the time', make: clockQ('oclock', { mins: [0], only: true, hands: true, card: (h, m) => D.clock(h, m), ask: h => [S.SHOWS, hr(h)], cap: h => `Which one shows ${HW[h]} o'clock?`, clue: P.SHORT }) },
    { id: 'readhour', label: 'O\'clock: reading the clock', make: clockQ('readhour', { mins: [0], only: true, stage: (h, m) => D.clock(h, m), card: (h, m) => D.digital(h, m), ask: () => P.READ_Q, cap: () => P.READ_Q.t, clue: P.SHORT }) },
    { id: 'half', label: 'Half past: which clock shows the time', make: clockQ('half', { mins: [30], hands: true, card: (h, m) => D.clock(h, m), ask: h => [S.SHOWS, halfPast(h)], cap: h => `Which one shows half past ${HW[h]}?`, clue: [P.SHORT, P.LONG] }) },
    { id: 'match', label: 'Matching a clock face to a digital clock', make: clockQ('match', { mins: [0, 30], swap: false, stage: (h, m) => D.clock(h, m), card: (h, m) => D.digital(h, m), ask: () => P.MATCH_Q, cap: () => P.MATCH_Q.t, clue: [P.SHORT, P.LONG] }) },
    { id: 'set', label: 'Which clock face shows the time', make: clockQ('set', { mins: [0, 30], low: true, hands: true, stage: (h, m) => D.digital(h, m), card: (h, m) => D.clock(h, m), ask: (h, m) => [S.SHOWS].concat(timeP(h, m)), cap: (h, m) => `Which one shows ${timeT(h, m)}?`, clue: [P.SHORT, P.LONG] }) },
    { id: 'ruler', label: 'Measuring with a ruler', make: measure('ruler', true) },
    { id: 'coinfind', label: 'Penny, nickel, dime, quarter', make: c => { const k = fresh(c, Object.keys(COINS), 'coinfind:'), others = c.shuffle(Object.keys(COINS).filter(x => x !== k)).slice(0, n34(c) - 1);
      return Q.ask(c, { key: 'coinfind:' + k, m: { coin: k, v: COINS[k][0] }, ask: [P.TAP_THE, COINS[k][1]], cap: `Tap the ${k}.`, clue: MP(COINS[k][0]), clueCap: `A ${k} is ${COINS[k][0]}¢.`, why: COINS[k][2],
        cards: c.shuffle([k].concat(others)).map(x => ({ id: x, coin: x, label: x, ok: x === k, html: D.coin(x), says: [COINS[x][2]] })) }); } },
    { id: 'coinval', label: 'What each coin is worth', make: c => { const k = fresh(c, Object.keys(COINS), 'coinval:'), v = COINS[k][0];
      return Q.ask(c, { key: 'coinval:' + k, m: { coin: k, v }, stage: D.coin(k), ask: P.HM_CENTS, why: COINS[k][2], cards: cents(c, v, [1, 5, 10, 25]) }); } },
    /* a few coins, biggest first: how much is it? One wrong card is how many coins there are. */
    { id: 'coinsum', label: 'Counting coins', make: c => { const v = fresh(c, purses(c), 'coinsum:'), list = purse(c, v);
      return Q.ask(c, { key: 'coinsum:' + v, m: { v, coins: list }, stage: D.coins(list, { totals: true }), ask: P.HM_MONEY, clue: L('coins_clue'), why: MP(v), whyCap: `${v} cents.`, cards: cents(c, v, [list.length].concat(c.shuffle([v - 1, v + 1, v - 5, v + 5, v + 10, v - 10]))) }); } },
    /* which group of coins makes the amount: every group is worth something different */
    { id: 'pay', label: 'Which coins make the amount', make: c => { const all = purses(c), v = fresh(c, all, 'pay:'), others = all.filter(x => x !== v).sort((a, b) => Math.abs(a - v) - Math.abs(b - v)).slice(0, 5);
      return Q.ask(c, { key: 'pay:' + v, m: { v }, ask: [S.SHOWS].concat(MP(v)), cap: `Which one shows ${v} cents?`, clue: L('coins_clue'), why: MP(v), whyCap: `${v} cents.`,
        cards: c.shuffle([v].concat(c.shuffle(others).slice(0, n34(c) - 1))).map(x => ({ id: 'c' + x, v: x, label: x + ' cents', ok: x === v, html: D.coins(purse(c, x), { cols: 3, rows: 2 }), says: [S.THAT_IS].concat(MP(x)) })) }); } },
    { id: 'barmore', label: 'Bar models: how many more', make: c => { const a = fresh(c, range(c.easy ? 4 : 6, c.easy ? 8 : 12), 'barmore:'), d = 1 + c.rnd(Math.min(a - 2, c.easy ? 3 : 6)), b = a - d;
      return Q.ask(c, { key: 'barmore:' + a, m: { a, b, n: d }, stage: D.bars2(a, b), ask: [P.TOP, num(a), P.BOTTOM, num(b), P.MORE], cap: `The top bar is ${a}. The bottom bar is ${b}. How many more is the top bar?`, cards: nc(c, d, 1, 12), clue: P.CLUE_CMP, why: [num(d), P.MORE_IS], whyCap: `${d} more.` }); } },
    /* ===== the other forms of each week's idea: another model, the question the other way round, a number that is missing,
       "Is this right?" (two cards: yes and no), "Which one does not belong?", a little story ===== */
    /* --- Number Meadow --- */
    { id: 'tfshow', label: 'Which ten frame shows the number', make: c => { const n = fresh(c, range(c.easy ? 2 : 4, c.easy ? 7 : 10), 'tfshow:');
      return Q.ask(c, Object.assign({ key: 'tfshow:' + n, m: { n }, cls: 'mq-low', stage: D.num(n), ask: [S.SHOWS, num(n)], cap: `Which one shows ${n}?`, clue: LS('row_clue'),
        cards: near(c, n, 1, 10, n34(c)).map(v => ({ id: 'g' + v, v, label: v, ok: v === n, html: D.frame(v), says: says(v) })) }, thatIs(n))); } },
    { id: 'near10', label: 'Before, after and between, to 10', make: nearQ('near10', 1, 10) },
    { id: 'make10', label: 'How many more make ten', make: c => { const a = fresh(c, range(c.easy ? 5 : 1, 9), 'make10:'), b = 10 - a;
      return Q.ask(c, { key: 'make10:' + a, m: { a, b }, stage: D.frame(a), ask: [num(a), S.Q10], cap: `${a}. How many more make ten?`, clue: S.EMPTY, cards: nc(c, b, 0, 10), why: [num(a), S.AND, num(b), S.MAKE10], whyCap: `${a} and ${b} make ten!` }); } },
    { id: 'cup10', label: 'Bonds to 10: how many are hiding under the cup', make: cupQ('cup10', 4, 10) },
    { id: 'addframe', label: 'Adding two colors in a ten frame', make: frameSum('addframe', { pairs: c => pairs(range(1, 9), range(1, c.easy ? 3 : 9), (a, k) => a + k <= 10 && a + k >= (c.easy ? 3 : 5)) }) },
    { id: 'subframe', label: 'Taking counters away in a ten frame', make: frameSum('subframe', { sub: true, pairs: c => pairs(range(c.easy ? 3 : 5, 10), range(1, c.easy ? 3 : 6), (a, k) => a - k >= 1) }) },
    { id: 'subright', label: 'Is it right: taking things away', make: sumRight('subright', { keys: c => pairs(range(c.easy ? 3 : 5, 10), range(1, c.easy ? 3 : 5), (a, k) => a - k >= 1).map(p => p.join('-')), draw: (c, a, k) => D.group(c.pick(COUNT), a, { x: k }), clue: LS('sub_clue') }) },
    { id: 'ordshape', label: 'First, second, third, last in a line of shapes', make: lineQ('ordshape', true) },
    { id: 'ordright', label: 'Is it right: the place in the line', make: right('ordright', { keys: c => range(1, c.easy ? 3 : 4), make: (c, k) => { const pos = +k, len = pos === 4 || c.rnd(2) ? 5 : 4, pics = c.shuffle(ANIMALS).slice(0, len), st = D.lineup(pics, pos - 1);
      return { n: pos, wrongs: range(1, 4).filter(v => v !== pos), stage: () => st, claim: v => [S.THIS_IS, ORD[v]], cap: v => `This one is ${ORD[v].t}.`, clue: P.FRONT, why: [S.THIS_IS, ORD[pos]], whyCap: `This one is ${ORD[pos].t}.`, m: { len, pos, pics } }; } }) },
    { id: 'sidesn', label: 'Counting the sides and corners of a shape', make: c => { const k = fresh(c, ['triangle', 'square', 'rectangle', 'pentagon', 'hexagon'].flatMap(s => ['s_' + s, 'c_' + s]), 'sidesn:'), what = k[0] === 's' ? 'sides' : 'corners', s = k.slice(2), n = NS[s];
      return Q.ask(c, { key: 'sidesn:' + k, m: { shape: s, n, what }, stage: D.shape(s, c.pick(COLS), { marks: what }), ask: what === 'sides' ? S.HM_SIDES : S.HM_CORNERS, clue: LS('count_clue'), cards: nc(c, n, 2, 8), why: [num(n), what === 'sides' ? S.SIDES : S.CORNERS], whyCap: `${n} ${what}!` }); } },
    /* the same shape in another color, size and position; one wrong card has the color of the shape above */
    { id: 'sameshape', label: 'The same shape in another color and position', make: c => { const s = fresh(c, Object.keys(NS), 'sameshape:'), cols = c.shuffle(COLS), others = c.shuffle(Object.keys(NS).filter(x => x !== s && !(CLOSE[s] || []).includes(x))).slice(0, n34(c) - 1);
      return Q.ask(c, { key: 'sameshape:' + s, m: { shape: s }, stage: D.shape(s, cols[0]), ask: S.SAME_SHAPE, clue: S.NONDEF, why: fact(s),
        cards: c.shuffle([s].concat(others).map((x, i) => ({ id: x, shape: x, label: x, ok: x === s, html: look(c, x, i === 0 ? cols[1] : i === 1 ? cols[0] : cols[i]), says: [fact(x)] }))) }); } },
    { id: 'shapeodd', label: 'Shapes: which one does not belong', make: c => { const a = fresh(c, Object.keys(NS), 'shapeodd:'), b = c.pick(Object.keys(NS).filter(x => x !== a && !(CLOSE[a] || []).includes(x))), cols = c.shuffle(COLS);
      return oddQ(c, { key: 'shapeodd:' + a, m: { shape: a, odd: b }, same: [0, 1, 2].map(i => ({ shape: a, label: a, html: look(c, a, cols[i]), says: [fact(a)] })), odd: { shape: b, label: b, html: look(c, b, cols[3]) } }); } },
    { id: 'patpic', label: 'Patterns of things: what comes next', make: c => { const p = patOf(c, 'patpic', UNITS, c.shuffle(COUNT).slice(0, 5));
      return Q.ask(c, { key: 'patpic:' + p.k, m: { unit: p.u, seq: p.seq, next: p.next }, stage: D.picrow(p.seq.concat(['?'])), ask: S.NEXT, clue: LS('pat_clue'), why: S.FITS,
        cards: c.shuffle(p.all).map(e => ({ id: e, pic: e, label: e.slice(2), ok: e === p.next, html: D.sized(e, 0.9) })) }); } },
    { id: 'patnum', label: 'Patterns of numbers: what comes next', make: c => { const p = patOf(c, 'patnum', UNITS, c.shuffle(range(1, 9)).slice(0, 5));
      return Q.ask(c, { key: 'patnum:' + p.k, m: { unit: p.u, seq: p.seq, next: p.next }, cls: 'mq-low', stage: D.tiles(p.seq.concat(['?'])), ask: S.NEXT, clue: LS('pat_clue'), why: S.FITS,
        cards: p.all.slice().sort((x, y) => x - y).map(v => ({ id: 'n' + v, v, label: v, ok: v === p.next, html: D.num(v), says: says(v) })) }); } },
    { id: 'moreframe', label: 'Which ten frame has more, or fewer', make: c => { const key = fresh(c, range(3, 10).flatMap(v => [].concat(v >= 4 ? ['m' + v] : [], v <= 9 ? ['f' + v] : [])), 'moreframe:'), big = key[0] === 'm', n = +key.slice(1);
      const others = c.shuffle(range(2, 10).filter(v => (big ? v < n : v > n) && Math.abs(v - n) <= 3)).slice(0, (c.easy ? 2 : 3) - 1);
      return Q.ask(c, { key: 'moreframe:' + key, m: { n, more: big }, ask: LS(big ? 'more_q' : 'fewer_q'), clue: LS('row_clue'), why: [num(n), big ? S.IS_MORE : LS('is_fewer')], whyCap: `${n} is ${big ? 'more' : 'fewer'}.`,
        cards: c.shuffle([n].concat(others)).map(v => ({ id: 'g' + v, v, label: v, ok: v === n, html: D.frame(v), says: says(v) })) }); } },
    /* two rows that line up, and a sentence about them: "seven is more than five. Is this right?" */
    { id: 'moreright', label: 'Is it right: more than, fewer than', make: right('moreright', { keys: c => range(c.easy ? 3 : 4, c.easy ? 8 : 10), make: (c, k) => { const a = +k, b = c.pick(range(Math.max(2, a - 3), Math.min(10, a + 3)).filter(v => v !== a)), pics = c.shuffle(COUNT), T = { more: P.MORETHAN, fewer: P.FEWERTHAN }, n = a > b ? 'more' : 'fewer';
      const st = D.col(D.group(pics[0], a, { cols: 10, wide: 10, left: true }), D.group(pics[1], b, { cols: 10, wide: 10, left: true })), claim = v => [num(a), T[v], num(b)], cap = v => `${a} is ${v} than ${b}.`;
      return { n, wrongs: [a > b ? 'fewer' : 'more'], stage: () => st, claim, cap, clue: LS('match_clue'), why: claim(n), whyCap: cap(n), m: { a, b } }; } }) },
    /* little stories */
    { id: 'story', label: 'A story to add: two kinds of things', make: c => { const n = fresh(c, range(c.easy ? 3 : 5, c.easy ? 7 : 10), 'story:'), a = 1 + c.rnd(n - 1), b = n - a, pics = c.shuffle(COUNT);
      return Q.ask(c, Object.assign({ key: 'story:' + n, m: { a, b, n }, stage: D.two2(pics[0], a, pics[1], b), ask: S.ALL, cards: nc(c, n, 1, 12), clue: LS('count_clue') }, andMake(a, b, n))); } },
    { id: 'need', label: 'A story: how many more do I need', make: c => { const w = fresh(c, range(c.easy ? 4 : 6, c.easy ? 8 : 10), 'need:'), a = c.pick(range(Math.max(1, w - 6), w - 1)), b = w - a;
      return Q.ask(c, Object.assign({ key: 'need:' + w, m: { w, a, b }, stage: D.slots(c.pick(COUNT), w, a), ask: [P.NEED, num(w), P.HAVE, num(a), P.HM_MORE], cap: `I need ${w}. I have ${a}. How many more do I need?`, clue: S.EMPTY, cards: nc(c, b, 0, 10) }, andMake(a, b, w))); } },
    { id: 'eqright10', label: 'Is it right: sums within 10', make: sumRight('eqright10', { keys: c => str(pairs(range(1, 9), range(1, c.easy ? 3 : 6), (a, k) => a + k <= 10 && a + k >= 4)).concat(pairs(range(4, 10), range(1, c.easy ? 3 : 6), (a, k) => a - k >= 0).map(p => p.join('-'))),
      draw: (c, a, k, sub) => D.line(10, { from: a, hops: sub ? -k : k, hidHops: true }), clue: LS('hops_clue') }) },
    /* --- Twenty Woods --- */
    { id: 'teenfind', label: 'Finding a teen number that is said', make: c => { const n = fresh(c, range(11, c.easy ? 15 : 19), 'teenfind:');
      return Q.ask(c, Object.assign({ key: 'teenfind:' + n, m: { n }, ask: [S.FIND, num(n)], cap: `Find the number ${n}.`, cards: bigCards(c, n, [(n - 10) * 10, (n - 10) * 10 + 1, n - 10, n + 1, n - 1].filter(v => v > 1)) }, thatIs(n))); } },
    { id: 'hide20', label: 'The number that is hiding on the number line', make: c => { const n = fresh(c, range(c.easy ? 2 : 6, c.easy ? 9 : 19), 'hide20:');
      return Q.ask(c, { key: 'hide20:' + n, m: { n }, stage: D.line(c.easy ? 10 : 20, { gap: n }), ask: P.HIDING, clue: LS('order_clue'), cards: nc(c, n, 0, 20), why: [num(n - 1), num(n), num(n + 1)], whyCap: `${n - 1}, ${n}, ${n + 1}.` }); } },
    { id: 'add20obj', label: 'Adding two groups of things (to 20)', make: c => { const n = fresh(c, range(11, c.easy ? 15 : 20), 'add20obj:'), a = c.pick(range(Math.max(6, n - 9), Math.min(12, n - 2))), b = n - a;
      return Q.ask(c, Object.assign({ key: 'add20obj:' + n, m: { a, b, n }, stage: D.two(c.pick(COUNT), a, b), ask: S.ALL, cards: nc(c, n, 9, 20), clue: LS('count_clue') }, andMake(a, b, n))); } },
    { id: 'add20right', label: 'Is it right: adding on the number line to 20', make: sumRight('add20right', { keys: c => str(pairs(range(6, 18), range(c.easy ? 1 : 2, c.easy ? 3 : 6), (a, k) => a + k >= 11 && a + k <= 20)), draw: (c, a, k) => D.line(20, { from: a, hops: k }), clue: LS('hops_clue') }) },
    { id: 'maketenshow', label: 'Which ten frames show the sum', make: c => { const k0 = fresh(c, str(pairs([9, 8, 7], range(2, 9), (a, k) => a + k >= 11 && a + k <= (c.easy ? 13 : 16))), 'maketenshow:'), [a, b] = k0.split('+').map(Number), n = a + b;
      return Q.ask(c, { key: 'maketenshow:' + k0, m: { a, b, n }, cls: 'mq-low', stage: D.eq(`${a} + ${b}`), ask: [S.SHOWS, num(a), S.PLUS, num(b)], cap: `Which one shows ${a} + ${b}?`, clue: P.BOTH, why: [P.TENAND, num(n - 10), S.MAKE, num(n)], whyCap: `Ten and ${n - 10} make ${n}.`,
        cards: c.shuffle([[a, b]].concat(c.shuffle([[a, b + 1], [a - 1, b], [a, b - 1]]).slice(0, n34(c) - 1))).map(([x, y]) => ({ id: `g${x}_${y}`, x, y, label: `${x} + ${y}`, ok: x === a && y === b, html: D.tens(x, y, { two: true, stack: true }), says: [num(x), S.PLUS, num(y)] })) }); } },
    { id: 'sub20frame', label: 'Taking counters away in two ten frames', make: frameSum('sub20frame', { sub: true, pairs: c => pairs(range(11, c.easy ? 15 : 20), range(1, c.easy ? 4 : 9), (a, k) => a - k >= 2) }) },
    { id: 'sub20right', label: 'Is it right: taking things away (within 20)', make: sumRight('sub20right', { keys: c => pairs(range(11, c.easy ? 15 : 20), range(1, c.easy ? 4 : 8), (a, k) => a - k >= 2).map(p => p.join('-')), draw: (c, a, k) => D.group(c.pick(COUNT), a, { cols: 10, x: k }), clue: LS('sub_clue') }) },
    { id: 'cup20', label: 'Bonds to 20: how many are hiding under the cup', make: cupQ('cup20', 11, 20) },
    /* a story in things, and the bar model that shows it */
    { id: 'barshow', label: 'Which bar model shows the story', make: c => { const n = fresh(c, range(c.easy ? 5 : 7, c.easy ? 9 : 12), 'barshow:'), a = c.pick(range(2, n - 2)), b = n - a;
      return Q.ask(c, Object.assign({ key: 'barshow:' + n, m: { a, b, n }, stage: D.two(c.pick(COUNT), a, b), ask: [S.SHOWS, num(a), S.AND, num(b)], cap: `Which one shows ${a} and ${b}?`, clue: LS('count_clue'),
        cards: c.shuffle([[a, b]].concat(c.shuffle([[a, b + 1], [a + 1, b], [a - 1, b], [a, b - 1]].filter(([x, y]) => x >= 1 && y >= 1)).slice(0, n34(c) - 1))).map(([x, y]) => ({ id: `b${x}_${y}`, x, y, label: `${x} and ${y}`, ok: x === a && y === b, html: D.bar(x, y, [x + y, x, y]), says: [num(x), S.AND, num(y)] })) }, andMake(a, b, n))); } },
    { id: 'barright', label: 'Is it right: a bar model', make: partsRight('barright', 6, 20, true) },
    { id: 'cubeshow', label: 'Which one is that many cubes long', make: c => { const k = fresh(c, THINGS.flatMap(t => range(2, c.easy ? 5 : 8).map(n => t + n)), 'cubeshow:'), thing = k.replace(/\d+/, ''), n = +k.replace(/\D+/, ''), vs = near(c, n, 1, 9, n34(c)), wide = Math.max(...vs);
      return Q.ask(c, { key: 'cubeshow:' + k, m: { thing, n }, rows: true, ask: [S.WHICH_IS, num(n), P.CUBES], cap: `Which one is ${n} cubes long?`, clue: P.CUBES_CLUE, why: [num(n), P.CUBES], whyCap: `${n} cubes long.`,
        cards: vs.map(v => ({ id: 'l' + v, v, label: v + ' cubes long', ok: v === n, html: D.cubes(thing, v, wide), says: [num(v), P.CUBES] })) }); } },
    { id: 'longer', label: 'Longer and shorter, measured with cubes', make: c => { const k = fresh(c, range(3, 9).map(v => 'l' + v).concat(range(2, 8).map(v => 's' + v)), 'longer:'), long = k[0] === 'l', n = +k.slice(1), o = c.pick(range(2, 9).filter(v => (long ? v < n : v > n) && Math.abs(v - n) <= 3)), th = c.shuffle(THINGS), w = long ? 'longer' : 'shorter';
      return Q.ask(c, { key: 'longer:' + k, m: { n, o, long }, rows: true, ask: [S.WHICH_IS, S.size(w)], cap: `Which one is ${w}?`, clue: P.CUBES_CLUE, why: [S.THIS_IS, S.size(w)], whyCap: `This one is ${w}.`,
        cards: c.shuffle([[n, th[0]], [o, th[1]]]).map(([v, t]) => ({ id: 'l' + v, v, label: `${t}, ${v} cubes long`, ok: v === n, html: D.cubes(t, v, Math.max(n, o)), says: [num(v), P.CUBES] })) }); } },
    /* sums as answer cards */
    { id: 'sumshow', label: 'Which sum makes the number', make: c => { const n = fresh(c, range(c.easy ? 4 : 6, c.easy ? 10 : 18), 'sumshow:'), vs = near(c, n, 2, 19, n34(c));
      const cards = vs.map(v => { const e = c.pick(exprs(v, !c.easy)); return exprCard(e, v, { id: 'e' + v, ok: v === n, e }); }), e = cards.find(x => x.ok).e;
      return Q.ask(c, { key: 'sumshow:' + n, m: { n }, cls: 'mq-low', stage: D.num(n), ask: [S.SHOWS, num(n)], cap: `Which one shows ${n}?`, why: sumSays(e.a, e.sub, e.k, n), whyCap: `${e.t} = ${n}.`, cards }); } },
    { id: 'cmpsum', label: 'Which sum is more', make: c => { const n = fresh(c, range(c.easy ? 5 : 7, c.easy ? 10 : 18), 'cmpsum:'), o = n - 1 - c.rnd(3), e = c.pick(exprs(n, !c.easy)), f = c.pick(exprs(o, !c.easy));
      return Q.ask(c, { key: 'cmpsum:' + n, m: { n, o }, ask: S.WHICH_MORE, why: sumSays(e.a, e.sub, e.k, n).concat([num(n), S.IS_MORE]), whyCap: `${e.t} = ${n}. ${n} is more.`, cards: c.shuffle([exprCard(e, n, { id: 'e' + n, ok: true }), exprCard(f, o, { id: 'e' + o, ok: false })]) }); } },
    { id: 'sumodd', label: 'Sums: which one does not belong', make: c => { const n = fresh(c, range(c.easy ? 4 : 6, c.easy ? 10 : 16), 'sumodd:'), o = c.pick(pm(n, 3, 17)), same = c.shuffle(exprs(n, true)).slice(0, 3), e = c.pick(exprs(o, true));
      return oddQ(c, { key: 'sumodd:' + n, m: { n, odd: o }, whyCap: `This one is different. The others make ${n}.`, same: same.map(x => exprCard(x, n)), odd: exprCard(e, o) }); } },
    /* --- Hundred Hills --- */
    { id: 'famright', label: 'Is it right: a fact of the family', make: right('famright', { keys: c => range(c.easy ? 5 : 7, c.easy ? 9 : 14).flatMap(w => ['+', '-'].map(o => w + o)), make: (c, k) => { const w = parseInt(k, 10), a = c.pick(range(Math.max(1, w - 9), Math.min(9, w - 1)).filter(x => x * 2 !== w)), b = w - a, sub = k.slice(-1) === '-';
      const [x, y, n] = sub ? c.pick([[w, a, b], [w, b, a]]) : c.pick([[a, b, w], [b, a, w]]);
      return { n, wrongs: pm(n, 1, 20), stage: v => D.col(D.bond(w, a, b), D.eq(sumText(x, sub, y, v))), claim: v => sumSays(x, sub, y, v), cap: v => sumText(x, sub, y, v) + '.', clue: P.SAME3, why: sumSays(x, sub, y, n), whyCap: sumText(x, sub, y, n) + '.', m: { w, a, b, x, y, sub } }; } }) },
    /* three facts of the family in the bond, and one fact of another family */
    { id: 'famodd', label: 'Fact families: which fact does not belong', make: c => { const w = fresh(c, range(c.easy ? 5 : 7, c.easy ? 9 : 14), 'famodd:'), a = c.pick(range(Math.max(1, w - 9), Math.min(9, w - 1)).filter(x => x * 2 !== w)), b = w - a;
      const facts = c.shuffle([[a, false, b, w], [b, false, a, w], [w, true, a, b], [w, true, b, a]]).slice(0, 3), odd = c.pick([[a, false, b + 1, w + 1], [w + 1, true, a, b + 1]]), card = f => ({ fact: f, label: sumText(...f), html: D.eqc(sumText(...f)), says: [P.SAME3] });
      return oddQ(c, { key: 'famodd:' + w, m: { w, a, b }, stage: D.bond(w, a, b), clue: P.SAME3, same: facts.map(card), odd: card(odd) }); } },
    { id: 'missline', label: 'The missing number, on the number line', make: c => { const k0 = fresh(c, str(pairs(range(1, 12), range(c.easy ? 5 : 7, c.easy ? 10 : 16), (a, w) => w - a >= 1 && w - a <= (c.easy ? 3 : 6))), 'missline:'), [a, w] = k0.split('+').map(Number), n = w - a;
      return Q.ask(c, { key: 'missline:' + k0, m: { a, w, n }, stage: D.col(D.eq(`${a} + ? = ${w}`), D.line(w > 10 ? 20 : 10, { from: a, hops: n, marks: [w] })), ask: [num(a), S.PLUS, S.WHAT, S.EQ, num(w)], cap: `${a} + ? = ${w}`, cards: nc(c, n, 0, 10), clue: LS('hops_clue'), why: sumSays(a, false, n, w), whyCap: `${a} + ${n} = ${w}.` }); } },
    /* numbers only: the first number of a take-away is missing, or the sum is written the other way round */
    { id: 'misseq', label: 'The missing number in a sum, numbers only', make: c => { const k = fresh(c, range(c.easy ? 5 : 7, c.easy ? 10 : 16).flatMap(w => ['s' + w, 'e' + w]), 'misseq:'), w = +k.slice(1), a = c.pick(range(Math.max(1, w - 9), Math.min(9, w - 1))), b = w - a, s = k[0] === 's';
      return Q.ask(c, { key: 'misseq:' + k, m: { w, a, b, form: k[0] }, cls: 'mq-low', stage: D.eq(s ? `? − ${b} = ${a}` : `${w} = ${a} + ?`), ask: P.EQ_Q, clue: P.FAM, cards: nc(c, s ? w : b, 0, 20),
        why: s ? sumSays(w, true, b, a) : [num(w), S.EQ, num(a), S.PLUS, num(b)], whyCap: s ? `${w} − ${b} = ${a}.` : `${w} = ${a} + ${b}.` }); } },
    { id: 'find100', label: 'Finding a number to 100 that is said', make: c => { const n = fresh(c, twoDigit(c), 'find100:');
      return Q.ask(c, Object.assign({ key: 'find100:' + n, m: { n }, ask: [S.FIND].concat(NP(n)), cap: `Find the number ${n}.`, cards: bigCards(c, n, mixups(n)) }, tensOnes(n))); } },
    { id: 'blocksright', label: 'Is it right: tens and ones', make: countRight('blocksright', { keys: twoDigit, wrongs: mixups, draw: (c, n) => D.blocks(n), clue: P.BYTENS, why: tensOnes }) },
    { id: 'tenrows', label: 'Counting things in rows of ten', make: c => { const t = fresh(c, range(2, c.easy ? 5 : 6), 'tenrows:'), n = t * 10;
      return Q.ask(c, Object.assign({ key: 'tenrows:' + t, m: { n }, stage: D.group(c.pick(COUNT), n, { cols: 10 }), ask: LS('hm'), clue: P.BYTENS, cards: bigCards(c, n, [n - 20, n - 10, n + 10, n + 20].filter(v => v >= 10 && v <= 100)) }, thatIs(n))); } },
    { id: 'rodsright', label: 'Is it right: counting rods of ten', make: countRight('rodsright', { keys: c => range(2, c.easy ? 6 : 10).map(t => t * 10), wrongs: n => [n - 10, n + 10].filter(v => v >= 10 && v <= 100), draw: (c, n) => D.blocks(n), clue: P.BYTENS }) },
    { id: 'graphall', label: 'Picture graphs: how many in all', make: c => { const n = fresh(c, range(c.easy ? 6 : 8, c.easy ? 10 : 15), 'graphall:'), tri = [];
      for (let x = 1; x <= 6; x++) for (let y = x + 1; y <= 7; y++) { const z = n - x - y; if (z > y && z <= 8) tri.push([x, y, z]); }
      const ns = c.shuffle(c.pick(tri)), rows = c.shuffle(SNACKS).slice(0, 3).map((pic, i) => ({ pic, n: ns[i] }));
      return Q.ask(c, Object.assign({ key: 'graphall:' + n, m: { n, rows: ns }, stage: D.graph(rows), ask: S.ALL, clue: P.G_CLUE, cards: nc(c, n, 3, 20) }, thatIs(n))); } },
    { id: 'graphright', label: 'Is it right: reading a picture graph', make: right('graphright', { keys: c => range(1, c.easy ? 5 : 8), make: (c, k) => { const n = +k, rows = graphRows(c, n, c.shuffle(range(1, 8).filter(v => v !== n)).slice(0, 2)), st = D.graph(rows, rows.findIndex(r => r.ask));
      return Object.assign({ n, wrongs: pm(n, 1, 9), stage: () => st, claim: that, cap: thatCap, clue: LS('count_clue'), m: { n } }, thatIs(n)); } }) },
    { id: 'composesame', label: 'Which pieces make the shape', make: joinPick('composesame') },
    { id: 'composespy', label: 'Which pieces make the shape that is named', make: joinPick('composespy', true) },
    /* are the parts equal? Two cards: yes and no */
    { id: 'equal', label: 'Equal parts or not', make: c => { const k = fresh(c, CUTS.flatMap(s => ['h2', 'h4', 'u2', 'u4'].map(m => m + '_' + s)), 'equal:'), mode = k.slice(0, 2), shape = k.slice(3), yes = mode[0] === 'h', W = yes ? [mode === 'h2' ? P.HALVES : L('quarters')] : [P.NOTEQUAL];
      return Q.ask(c, { key: 'equal:' + k, m: { shape, mode }, stage: D.cut(shape, mode, { v: c.rnd(6), col: c.pick(COLS) }), ask: P.SAMEPARTS, why: W, whyCap: yes ? `${mode === 'h2' ? 'Two' : 'Four'} equal parts: ${W[0].t}.` : W[0].t, cards: YN(yes) }); } },
    { id: 'after100', label: 'Before, after and between, to 100', make: nearQ('after100', 21, 99) },
    { id: 'tenschart', label: 'Tens and ones in a chart: what number is it', make: c => { const n = fresh(c, twoDigit(c).filter(v => v % 10 >= 2), 'tenschart:'), t = Math.floor(n / 10), u = n % 10;
      return Q.ask(c, Object.assign({ key: 'tenschart:' + n, m: { n }, stage: D.chart(t, u), ask: NP(t).concat([P.TENS, S.AND], NP(u), [P.ONES, S.MAKE, S.WHAT]), cap: `${t} tens and ${u} ones make what number?`, clue: P.BYTENS, cards: bigCards(c, n, mixups(n)) }, tensOnes(n))); } },
    /* one number shown three ways (the numeral, tens and ones, ten frames or the chart) and another number */
    { id: 'modelodd', label: 'Numbers shown in different ways: which one does not belong', make: c => { const n = fresh(c, range(12, 19).concat(c.easy ? [] : range(22, 59).filter(v => v % 10 >= 2 && v % 10 !== Math.floor(v / 10))), 'modelodd:'), o = c.pick(n < 20 ? pm(n, 11, 19) : mixups(n).filter(v => v % 10 >= 1));
      const M = [v => D.num(v), v => D.blocks(v, { wide: 6 }), v => (v < 20 ? D.tens(v, 0, { stack: true }) : D.chart(Math.floor(v / 10), v % 10))], card = (v, i) => ({ v, model: i, label: `${v}`, html: M[i](v), says: that(v) });
      return oddQ(c, { key: 'modelodd:' + n, m: { n, odd: o }, whyCap: `This one is different. The others show ${n}.`, same: [0, 1, 2].map(i => card(n, i)), odd: card(o, c.rnd(3)) }); } },
    /* --- Clock Tower Town --- */
    { id: 'halfany', label: 'Half past: where the long hand points', make: c => { const h = fresh(c, range(1, 12), 'halfany:'), others = [[h, 0]].concat(c.shuffle(range(1, 12).filter(x => x !== h && x !== 6)).slice(0, n34(c) - 2).map(x => [x, 0]));
      return Q.ask(c, { key: 'halfany:' + h, m: { h, m: 30 }, ask: [S.SHOWS, P.HALFPAST], cap: 'Which one shows half past?', clue: P.LONG, why: [P.THIS_CLOCK, halfPast(h)], whyCap: `This clock shows half past ${HW[h]}.`,
        cards: c.shuffle([[h, 30]].concat(others)).map(([hh, mm]) => ({ id: `t${hh}_${mm}`, h: hh, mn: mm, label: dig(hh, mm), ok: mm === 30, html: D.clock(hh, mm), says: [P.THAT_SAYS].concat(timeP(hh, mm)) })) }); } },
    { id: 'halfright', label: 'Is it right: half past', make: clockRight('halfright', { mins: [30], draw: (h, m) => D.clock(h, m), clue: [P.SHORT, P.LONG], wrongs: h => [tk(nx(h), 30), tk(pv(h), 30)] }) },
    { id: 'digsay', label: 'Which digital clock shows the time that is said', make: clockQ('digsay', { mins: [0, 30], swap: false, card: (h, m) => D.digital(h, m), ask: (h, m) => [S.SHOWS].concat(timeP(h, m)), cap: (h, m) => `Which one shows ${timeT(h, m)}?`, clue: [] }) },
    { id: 'digright', label: 'Is it right: reading a digital clock', make: clockRight('digright', { mins: [0, 30], draw: (h, m) => D.digital(h, m), clue: [], wrongs: (h, m) => [tk(h, 30 - m), tk(nx(h), m), tk(pv(h), m)] }) },
    /* two clock faces in the same half of the day: which time is later, or earlier */
    { id: 'later', label: 'Which time is later, or earlier', make: c => { const k = fresh(c, range(4, 23).map(t => 'l' + t).concat(range(2, 21).map(t => 'e' + t)), 'later:'), late = k[0] === 'l', t = +k.slice(1), o = late ? t - 1 - c.rnd(Math.min(4, t - 2)) : t + 1 + c.rnd(Math.min(4, 23 - t)), T = x => [Math.floor(x / 2), (x % 2) * 30];
      const [h, m] = T(t);
      return Q.ask(c, { key: 'later:' + k, m: { h, m, o: T(o), late }, ask: late ? P.LATER_Q : P.EARLIER_Q, clue: late ? P.LATER_C : P.EARLIER_C, why: timeP(h, m).concat([late ? P.IS_LATER : P.IS_EARLIER]), whyCap: `${cap1(timeT(h, m))} is ${late ? 'later' : 'earlier'}.`,
        cards: c.shuffle([t, o]).map(x => { const [hh, mm] = T(x); return { id: `t${hh}_${mm}`, h: hh, mn: mm, label: dig(hh, mm), ok: x === t, html: D.clock(hh, mm), says: [P.THAT_SAYS].concat(timeP(hh, mm)) }; }) }); } },
    /* a digital clock and a clock face side by side, and the time said: does the clock face show it too? A wrong face is half an hour or an hour out, or has its hands swapped. */
    { id: 'setright', label: 'Is it right: the hands for a digital time', make: right('setright', { keys: () => range(1, 12).flatMap(h => [0, 30].map(m => tk(h, m))), make: (c, k) => { const [h, m] = tm(k), swap = m === 30 ? (h !== 6 ? [6, (h * 5) % 60] : null) : h !== 12 ? [12, (h * 5) % 60] : null;
      const said = timeP(h, m), face = v => { const [hh, mm] = tm(v); return swap && hh === swap[0] && mm === swap[1] ? [P.SWAPPED] : [P.THAT_SAYS].concat(timeP(hh, mm)); };
      return { n: k, wrongs: [tk(h, 30 - m), tk(nx(h), m), tk(pv(h), m)].concat(swap ? [tk(...swap)] : []), stage: v => D.side([D.digital(h, m), D.clock(...tm(v))], 30), claim: () => said, cap: () => cap1(timeT(h, m)) + '.', clue: [P.SHORT, P.LONG],
        why: v => (v === k ? [P.THIS_CLOCK].concat(said) : face(v)), whyCap: v => (v === k ? `This clock shows ${timeT(h, m)}.` : face(v).map(x => x.t).join(' ') + '.'), m: { h, m } }; } }) },
    { id: 'rulershow', label: 'Which one is that many centimeters long', make: c => { const k = fresh(c, THINGS.flatMap(t => range(2, c.easy ? 5 : 7).map(n => t + n)), 'rulershow:'), thing = k.replace(/\d+/, ''), n = +k.replace(/\D+/, ''), vs = near(c, n, 1, 8, n34(c));
      return Q.ask(c, { key: 'rulershow:' + k, m: { thing, n }, rows: true, ask: [S.WHICH_IS, num(n), P.CM], cap: `Which one is ${n} centimeters?`, clue: P.RULER_CLUE, why: [num(n), P.CM], whyCap: `${n} centimeters.`,
        cards: vs.map(v => ({ id: 'l' + v, v, label: v + ' centimeters', ok: v === n, html: D.ruler(thing, v, 8), says: [num(v), P.CM] })) }); } },
    { id: 'rulerright', label: 'Is it right: measuring with a ruler', make: measureRight('rulerright', true) },
    /* two coins: the one that is worth more is not always the bigger one */
    { id: 'coinmore', label: 'Which coin is worth more', make: c => { const names = Object.keys(COINS), k = fresh(c, names.flatMap((a, i) => names.slice(i + 1).map(b => a + '_' + b)), 'coinmore:'), two = k.split('_'), best = two[1];
      return Q.ask(c, { key: 'coinmore:' + k, m: { coins: two }, ask: S.WHICH_MORE, why: MP(COINS[best][0]).concat([S.IS_MORE]), whyCap: `${COINS[best][0]} cents is more.`, cards: c.shuffle(two).map(x => ({ id: x, coin: x, label: x, ok: x === best, html: D.coin(x), says: [COINS[x][2]] })) }); } },
    { id: 'pursemore', label: 'Which coins are worth more', make: c => { const all = purses(c).sort((a, b) => a - b), v = fresh(c, all.slice(2), 'pursemore:'), o = c.pick(all.filter(x => x < v).slice(-4));
      return Q.ask(c, { key: 'pursemore:' + v, m: { v, o }, ask: S.WHICH_MORE, clue: L('coins_clue'), why: MP(v).concat([S.IS_MORE]), whyCap: `${v} cents is more.`,
        cards: c.shuffle([v, o]).map(x => ({ id: 'c' + x, v: x, label: x + ' cents', ok: x === v, html: D.coins(purse(c, x), { cols: 3, rows: 2 }), says: [S.THAT_IS].concat(MP(x)) })) }); } },
    { id: 'payright', label: 'Is it right: counting coins', make: right('payright', { keys: purses, make: (c, k) => { const n = +k, list = purse(c, n), st = D.coins(list, { totals: true });
      return { n, wrongs: [...new Set([n - 1, n + 1, n - 5, n + 5, list.length])].filter(v => v > 0 && v !== n), stage: () => st, claim: v => [S.THAT_IS].concat(MP(v)), cap: v => `That is ${v} cent${v === 1 ? '' : 's'}.`, clue: L('coins_clue'), why: MP(n), whyCap: `${n} cents.`, m: { coins: list } }; } }) },
    { id: 'barmoreshow', label: 'Which bars show that many more', make: c => { const a = fresh(c, range(c.easy ? 4 : 6, c.easy ? 8 : 12), 'barmoreshow:'), d = 1 + c.rnd(Math.min(a - 3, c.easy ? 3 : 5)), ds = near(c, d, 1, a - 1, n34(c));
      return Q.ask(c, { key: 'barmoreshow:' + a, m: { a, n: d }, ask: [S.SHOWS, num(d), P.MORE_IS], cap: `Which one shows ${d} more?`, clue: P.CLUE_CMP, why: [num(d), P.MORE_IS], whyCap: `${d} more.`,
        cards: ds.map(x => ({ id: 'd' + x, d: x, label: `${a} and ${a - x}`, ok: x === d, html: D.bars2(a, a - x), says: [num(x), P.MORE_IS] })) }); } },
    { id: 'barmoreright', label: 'Is it right: how many more', make: right('barmoreright', { keys: c => range(c.easy ? 4 : 6, c.easy ? 8 : 12), make: (c, k) => { const a = +k, d = 1 + c.rnd(Math.min(a - 2, c.easy ? 3 : 6)), st = D.bars2(a, a - d);
      return { n: d, wrongs: pm(d, 1, 12), stage: () => st, claim: v => [num(v), P.MORE_IS], cap: v => `${v} more.`, clue: P.CLUE_CMP, why: [num(d), P.MORE_IS], whyCap: `${d} more.`, m: { a, b: a - d } }; } }) },
    /* stories for the big review */
    { id: 'buy2', label: 'A story with prices: how much in all', make: c => { const n = fresh(c, range(c.easy ? 5 : 8, c.easy ? 10 : 20), 'buy2:'), x = c.pick(range(Math.max(2, n - 10), Math.min(10, n - 2))), y = n - x, pics = c.shuffle(SNACKS);
      return Q.ask(c, { key: 'buy2:' + n, m: { x, y, n }, stage: D.priced([[pics[0], x], [pics[1], y]]), ask: [P.FIRST].concat(MP(x), [P.SECOND], MP(y), [P.TOTAL]), cap: `The first one costs ${x} cents. The second one costs ${y} cents. How much in all?`, clue: LS('bond_clue'), why: MP(n), whyCap: `${n} cents.`,
        cards: cents(c, n, [n - 1, n + 1, n - 2, n + 2]) }); } },
    { id: 'needbar', label: 'A story in two bars: how many more do I need', make: c => { const w = fresh(c, range(c.easy ? 5 : 7, c.easy ? 9 : 14), 'needbar:'), d = 1 + c.rnd(Math.min(w - 3, c.easy ? 3 : 6)), a = w - d;
      return Q.ask(c, { key: 'needbar:' + w, m: { w, a, n: d }, stage: D.bars2(w, a), ask: [P.NEED, num(w), P.HAVE, num(a), P.HM_MORE], cap: `I need ${w}. I have ${a}. How many more do I need?`, clue: P.CLUE_CMP, cards: nc(c, d, 1, 12), why: [num(d), P.MORE_IS], whyCap: `${d} more.` }); } },
    /* three groups of coins worth the same, and one worth five cents more or less */
    { id: 'coinodd', label: 'Coins: which group is not worth the same', make: c => { const vs = Object.keys(WORTH).map(Number).filter(v => WORTH[v].length >= 3 && v >= 10 && (!c.easy || v <= 30)), v = fresh(c, vs, 'coinodd:'), o = c.pick([v - 5, v + 5].filter(x => WORTH[x]));
      const card = (list, x) => ({ v: x, coins: list, label: x + ' cents', html: D.coins(list, { cols: 3, rows: 2 }), says: [S.THAT_IS].concat(MP(x)) });
      return oddQ(c, { key: 'coinodd:' + v, m: { v, odd: o }, clue: L('coins_clue'), whyCap: `This one is different. The others are ${v} cents.`, same: c.shuffle(WORTH[v]).slice(0, 3).map(l => card(l, v)), odd: card(c.pick(WORTH[o]), o) }); } },

    /* ----- hands-on: build, put in order, sort (the makers are above SK) ----- */
    { id: 'buildtf', label: 'Showing a number to 10 on a ten frame', make: buildN('buildtf', 1, 10, 10, LS('row_clue')) },
    { id: 'buildbond', label: 'Number bonds to 10: filling the missing part', make: buildBond('buildbond', 3, 10) },
    { id: 'buildadd', label: 'Adding within 10 on a ten frame', make: buildSum('buildadd', c => pairs(range(1, 8), range(1, 8), (a, k) => a + k <= (c.easy ? 7 : 10) && a + k >= 3), 10, LS('count_clue')) },
    { id: 'buildteen', label: 'Showing a teen number on two ten frames', make: buildN('buildteen', 11, 19, 20, S.COUNT_ON_10, n => ({ why: [P.TENAND, num(n - 10), S.MAKE, num(n)], whyCap: `Ten and ${n - 10} make ${n}.` })) },
    { id: 'ord20', label: 'Putting numbers to 20 in order', make: ordQ('ord20', LS('order_q'), LS('order_clue'), (c, k) => { const vs = numsUp(c, k, 0, 20); return { items: vs.map(v => ({ num: v })), why: vs.map(num), whyCap: vs.join(', ') + '.', m: { vs } }; }) },
    { id: 'buildmaketen', label: 'Make a ten, then some more, on two ten frames', make: buildSum('buildmaketen', c => pairs(range(c.easy ? 8 : 6, 9), range(2, 9), (a, k) => a >= k && a + k > 10 && a + k <= 18), 20, P.STRAT) },
    { id: 'buildbond20', label: 'Number bonds to 20: filling the missing part', make: buildBond('buildbond20', 11, 20) },
    { id: 'ordlen', label: 'Putting lengths in order, shortest first', make: ordQ('ordlen', L('short_first'), P.CUBES_CLUE, (c, k) => { const vs = numsUp(c, k, 2, 8), th = c.pick(THINGS);
      return { items: vs.map(v => ({ id: th + v, html: D.cubes(th, v, 8), label: `${th}, ${v} cubes long`, says: [num(v), P.CUBES] })), why: L('short_long'), m: { vs, thing: th } }; }) },
    { id: 'sortsides', label: 'Sorting shapes by how many sides', make: c => again(c, () => { const [x, y] = c.shuffle([3, 4, 5, 6]).slice(0, 2), sp = split(c);
      const toks = (n, k) => c.shuffle(BYSIDES[n].flatMap(s => COLS.map(col => [s, col]))).slice(0, k).map(([s, col]) => [s + '_' + col, look(c, s, col), col + ' ' + s]);
      return sortOf(c, 'sortsides', LS('sort_q'), S.HM_SIDES, [x, y].map((n, i) => ['s' + n, n + ' sides', '', [num(n), S.SIDES], [num(n), S.SIDES], toks(n, sp[i])]), { sides: [x, y] }); }) },
    { id: 'ordnum100', label: 'Putting numbers to 100 in order', make: ordQ('ordnum100', LS('order_q'), P.CMP_CLUE, (c, k) => { const vs = numsUp(c, k, 10, 99); return { items: vs.map(v => ({ num: v })), why: vs.flatMap(NP), whyCap: vs.join(', ') + '.', m: { vs } }; }) },
    { id: 'sortcmp', label: 'Sorting numbers: more than or less than a number', make: c => again(c, () => { const x = c.pick(range(3, 8)) * 10 + (c.easy ? 0 : c.pick([0, 5])), [nm, nl] = split(c);
      const up = c.shuffle(range(x + 1, Math.min(99, x + 30))).slice(0, nm), down = c.shuffle(range(Math.max(10, x - 30), x - 1)).slice(0, nl), tok = v => ['n' + v, D.num(v), String(v), NP(v).concat(v > x ? [P.MORETHAN] : [L('is_less')], NP(x))];
      return sortOf(c, 'sortcmp', LS('sort_q'), P.CMP_CLUE, [['more', `More than ${x}`, '', [L('more_than')].concat(NP(x)), null, up.map(tok)], ['less', `Less than ${x}`, '', [L('less_than')].concat(NP(x)), null, down.map(tok)]], { x }); }) },
    { id: 'ordtime', label: 'Putting times on the hour in order through the morning', make: ordQ('ordtime', L('early_first'), P.EARLIER_C, (c, k) => { const hs = numsUp(c, k, 6, 11);
      return { items: hs.map(h => ({ id: 't' + h, html: D.clock(h, 0), label: dig(h, 0), says: [P.THIS_CLOCK, hr(h)] })), why: hs.map(hr), whyCap: hs.map(h => timeT(h, 0)).join(', ') + '.', m: { hs } }; }) },
    { id: 'sortcoin', label: 'Sorting coins: ten cents or more, or less', make: c => again(c, () => { const n = c.easy ? 4 : 6, big = c.pick(range(Math.max(1, n - 4), Math.min(4, n - 1)));
      const coins = (kinds, k) => range(1, k).map(() => c.pick(kinds)).map((kd, i) => [kd + i, D.coin(kd), kd, [COINS[kd][2]]]);
      return sortOf(c, 'sortcoin', LS('sort_q'), L('coin_look'), [['ten', '10¢ or more', '', L('ten_more'), null, coins(['dime', 'quarter'], big)], ['less', 'Less than 10¢', '', L('ten_less'), null, coins(['penny', 'nickel'], n - big)]]); }) },
  ];
  Q.game({ id: 'amm', how: S.HOW, level: 'K', skills: SK, newLines: NEW });

  /* ---------- the weeks ----------
     A step is a WEEK: [title, what Ollie says, lesson picture, days]. days = five days, each a list of two or three stops;
     a stop: [game, level, skills, questions, kind]. kind: c = objects (things to count, coins, cubes), p = pictures (frames, bonds, bars,
     blocks, clocks, graphs, shapes), a = numbers (numerals, sums, the number line). The stops of a day go c, then p, then a.
     Every week has at least three question forms of its own (W below: the easiest first, the third is the "new way" of day 3) and
     reviews earlier weeks on days 4 and 5:
       day 1 Learn it            the first two forms, in their easiest form (js/trail.js plays day 1 as "easy")
       day 2 Practise            the same two forms (and a fourth one when the week has it), with the full range of numbers
       day 3 A new way           the third form (and a fifth one), mixed with the first two
       day 4 Mix it up           all of this week's forms, then two rounds from earlier weeks
       day 5 Show what you know  this week's forms again, then a round from earlier weeks
     A sixth form (week 6) takes the fourth one's place on day 2. The hands-on forms (build, put in order, sort) are never a first or second form:
     they come from day 2 on, where the idea is practised.
     A review week (9, 18, 27, 36) also brings the skills of its land back from day 1 (LAND below). */
  const KIND = {};
  [['c', 'tf addobj subobj subright ord ordright moreobj moreright story need c20 add20obj sub20obj sub20right tenobj cubes cubeshow longer tenrows patpic coinfind coinval coinmore coinsum pay pursemore payright coinodd buy2 ordlen sortcoin'],
    ['a', 'more10 near10 add10 sub10 eqright10 more20 near20 hide20 add20 add20right bridge sub20 teenfind sumshow cmpsum sumodd missing missline misseq bytens cmp100 find100 after100 patnum ord20 ordnum100 sortcmp']].forEach(([k, ids]) => ids.split(' ').forEach(id => { KIND[id] = k; }));
  const kindOf = skills => (skills.some(s => KIND[s] === 'a') ? 'a' : skills.every(s => KIND[s] === 'c') ? 'c' : 'p');
  /* a skill with only a few different questions is never asked more often in a round than it has questions */
  const FEW = { coinfind: 4, coinval: 4, tenrows: 4 };
  const st = (skills, n) => { skills = skills.filter(Boolean); const room = skills.reduce((s, x) => s + (FEW[x] || 5), 0); return ['amm', 'K', skills, Math.min(n, room), kindOf(skills)]; };
  const day = (...stops) => stops.slice().sort((x, y) => 'cpa'.indexOf(x[4]) - 'cpa'.indexOf(y[4]));
  /* the forms of each week, easiest first */
  const W = [
    ['tf', 'more10', 'tfshow', 'near10', 'buildtf'], ['bondw', 'bondp', 'make10', 'cup10', 'buildbond'], ['addobj', 'add10', 'addframe', 'buildadd'], ['subobj', 'sub10', 'subframe', 'subright'],
    ['ord', 'ordshape', 'ordright'], ['kinds', 'attr', 'sidesn', 'sameshape', 'shapeodd', 'sortsides'], ['pat', 'patpic', 'patnum'], ['moreobj', 'more20', 'moreframe', 'moreright'], ['story', 'need', 'eqright10'],
    ['teen', 'teenshow', 'teenfind', 'buildteen'], ['c20', 'near20', 'hide20', 'ord20'], ['add20obj', 'add20', 'add20right'], ['maketen', 'bridge', 'maketenshow', 'buildmaketen'],
    ['sub20obj', 'sub20', 'sub20frame', 'sub20right'], ['tenobj', 'bond20', 'cup20', 'buildbond20'], ['barw', 'barp', 'barshow', 'barright'], ['cubes', 'cubeshow', 'longer', 'ordlen'], ['sumshow', 'cmpsum', 'sumodd'],
    ['family', 'famright', 'famodd'], ['missing', 'missline', 'misseq'], ['blocks', 'showblocks', 'find100', 'blocksright'], ['rods', 'bytens', 'tenrows', 'rodsright'], ['cmpblocks', 'cmp100', 'ordnum100', 'sortcmp'],
    ['graphcount', 'graphmost', 'graphall', 'graphright'], ['compose', 'composesame', 'composespy'], ['halves', 'shade', 'equal'], ['after100', 'tenschart', 'modelodd'],
    ['oclock', 'readhour', 'ordtime'], ['half', 'halfany', 'halfright'], ['match', 'digsay', 'digright'], ['set', 'later', 'setright'], ['ruler', 'rulershow', 'rulerright'],
    ['coinfind', 'coinval', 'coinmore', 'sortcoin'], ['coinsum', 'pay', 'pursemore', 'payright'], ['barmore', 'barmoreshow', 'barmoreright'], ['buy2', 'needbar', 'coinodd'],
  ];
  /* what a review week brings back from its land (the lesson line says what) */
  const LAND = { 9: ['bondp', 'add10', 'sub10', 'bondw', 'addframe', 'subframe'], 18: ['add20', 'barw', 'cubes', 'sub20', 'barp', 'cubeshow'], 27: ['family', 'cmp100', 'graphcount', 'blocks', 'graphmost', 'missing'],
    36: ['pay', 'half', 'barmore', 'add20', 'set', 'barw', 'sub20', 'blocks', 'coinsum'] };
  /* earlier weeks to keep alive (spiral review): the two weeks before, and weeks further back */
  const back = (n, k, i) => (n - k >= 1 ? W[n - k - 1][i % W[n - k - 1].length] : null);
  const days = n => { const [a, b, c3, d, e, f] = W[n - 1], land = LAND[n], own = W[n - 1];
    const r1 = n > 1 ? [back(n, 1, 0), back(n, 1, 2), back(n, 2, 0)] : [a, b, c3], r2 = n > 3 ? [back(n, 3, 1), back(n, 6, 0), back(n, 10, 1)] : [d || a, e || b, c3], r3 = n > 1 ? [back(n, 1, 1), back(n, 4, 0), back(n, 8, 2)] : own;
    if (land) return [
      day(st([a], 5), st([b], 4), st(land.slice(0, 3), 5)), day(st([a, b], 5), st(land.slice(0, 3), 5), st(land.slice(3, 6), 4)), day(st([c3], 5), st([a, b], 4), st(land.slice(0, 6), 5)),
      day(st(own, 5), st(land.slice(0, 3), 5), st(land.length > 6 ? land.slice(6) : land.slice(3, 6), 4)), day(st(own, 5), st(land.slice(0, 3), 5), st(land.slice(3, 6), 4))];
    return [
      day(st([a], 5), st([b], 5), st([a, b], 4)),
      day(st([a], 5), st([b], 5), st(f ? [f] : d ? [d] : [a, b], 4)),
      day(st([c3], 5), st(e ? [e] : [a, c3], 4), st([b, c3, d], 5)),
      day(st(own, 5), st(r1, 5), st(r2, 4)),
      day(st([a, b], 5), st([c3, d, e, f], 5), st(r3, 4))]; };
  const step = (title, text, pic) => [title, text, pic];
  LG.mapTrails = LG.mapTrails || {};
  LG.mapTrails.mt = { id: 'mt', name: 'Math Trail', sub: 'Math: 1st grade', icon: 'ic_mt', col: '#b79bff', pos: [36, 20], per: 9, math: true, game: 'amm',
    lands: [['Number Meadow', '#3fc46a'], ['Twenty Woods', '#2ec4b6'], ['Hundred Hills', '#b79bff'], ['Clock Tower Town', '#ff9f43']],
    pics: { count: COUNT, animals: ANIMALS, snacks: SNACKS }, forms: W,
    steps: [
      step('Numbers to 10', 'A ten frame shows a number at a glance. Seven is five and two more.', () => V.frame(7)),
      step('Number bonds to 10', 'A number bond shows a whole and its two parts. Ten is seven and three.', () => V.bond(10, 7, 3)),
      step('Adding within 10', 'Adding puts the parts together to make the whole. Four and three make seven.', () => V.bar(4, 3, true)),
      step('Subtracting within 10', 'Subtracting takes a part away from the whole. Seven take away three leaves four.', () => V.line(7, -3)),
      step('First, second, third', 'Order words tell the place: first, second, third... and last!', () => V.nums(['1st', '2nd', '3rd'])),
      step('What makes a shape', 'Sides and corners give a shape its name. Color and size do not.', () => V.sides()),
      step('Patterns', 'Find the part that repeats. Then you can tell what comes next.', () => V.pattern(['A', 'B', 'C', 'A', 'B', '?'])),
      step('More and fewer', 'Match them one to one. The group with some left over has more.', () => V.compare(6, 4)),
      step('Review: Number Meadow', 'Let\'s practise bonds, adding and subtracting together.', () => V.review()),
      step('Teen numbers', 'Thirteen is ten and three more: a full ten frame and three.', () => V.tens(13)),
      step('Numbers to 20', 'Count on past ten: eleven, twelve, thirteen... twenty!', () => V.line(10, 4, 20)),
      step('Adding within 20', 'Start at the bigger number and count on.', () => V.line(9, 4, 20)),
      step('Make a ten', 'Make a ten first! Nine and four: move one to make ten, then three more is thirteen.', () => V.bond(4, 1, 3)),
      step('Subtracting within 20', 'Take away from the ten, or count back. Both get the same answer.', () => V.frame(10)),
      step('Bonds to 20', 'A number bond can be big too. Fifteen is ten and five.', () => V.bond(15, 10, 5)),
      step('Bar models', 'A bar model is a picture of a story. Two parts make the whole bar.', () => V.bar(5, 3)),
      step('Measuring with cubes', 'Line the cubes up end to end. Count them to find how long it is.', () => V.cubes(4)),
      step('Review: Twenty Woods', 'Let\'s practise adding, bar models and measuring.', () => V.review()),
      step('Fact families', 'Three numbers make a family: three and four make seven, so seven take away four is three.', () => V.bond(7, 3, 4)),
      step('Missing numbers', 'Use the number bond to find the number that is hiding.', () => V.bond(9, '?', 4)),
      step('Tens and ones', 'Thirty-four is three tens and four ones.', () => V.tens(34)),
      step('Counting by tens', 'Ten, twenty, thirty, forty... count by tens all the way to one hundred!', () => V.tens(40)),
      step('Comparing to 100', 'Look at the tens first. The number with more tens is greater.', () => V.nums([47, '>', 39])),
      step('Picture graphs', 'A picture graph shows how many. Count each row, then compare.', () => V.graph()),
      step('Putting shapes together', 'Shapes join to make new shapes. A triangle on a square makes a house!', () => V.compose()),
      step('Halves and quarters', 'Two equal parts are halves. Four equal parts are quarters.', () => V.halves()),
      step('Review: Hundred Hills', 'Let\'s practise fact families, big numbers and graphs.', () => V.review()),
      step('O\'clock', 'When the long hand points to twelve, it is o\'clock. The short hand tells the hour.', () => V.clock(3, 0)),
      step('Half past', 'When the long hand points to six, it is half past.', () => V.clock(3, 30)),
      step('Matching clocks', 'Three thirty on a clock face is 3:30 on a digital clock.', () => V.clock(3, 30)),
      step('Setting the clock', 'Move the hands to show the time. Long hand first, then the short hand.', () => V.clock(6, 30)),
      step('Measuring with a ruler', 'Start at zero. Read the number where it ends.', () => V.ruler()),
      step('Coins', 'Each coin has its own value. A dime is ten cents, even though it is small.', () => V.coins()),
      step('Paying with coins', 'Count the coins, the biggest value first.', () => V.coins()),
      step('Bar models: how many more', 'Put two bars side by side. The part that sticks out tells how many more.', () => V.barcmp(8, 5)),
      step('Big review', 'You finished the whole trail! Let\'s play a little bit of everything.', () => V.review()),
    ].map((s, i) => s.concat([days(i + 1)])) };
})(window.LG = window.LG || {});
