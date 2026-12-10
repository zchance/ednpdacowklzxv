/* Math Trail 2: the third math trail of Ollie's Adventure Map (js/trail.js). 2nd grade, 36 weeks in four lands of nine.
   It stands on its own like Math Trail (js/map/mt.js): one game (amn) with its own skills, every question made here from the template in
   js/map/math.js (a stage above 2 to 4 answer cards) or from the hands-on forms of js/aq.js (sort, order) and one of its own (build3 below:
   hundreds, tens and ones put together with flats, rods and cubes), and never a round of another game.
   Each week goes from things to count (painted single objects, img/map/m_<name>.webp, and bills and coins), to pictures (base-ten blocks,
   bar models, number lines, arrays, fraction strips, clocks, scales, jugs, graphs: drawn so they are exact), to plain numbers.
   Numbers to 1000; adding and subtracting within 1000 with and without regrouping; bar models; multiplying and dividing in the tables of
   2, 3, 4, 5 and 10; halves, quarters and thirds; dollars and cents; meters, kilograms, grams and liters; time to five minutes, a.m. and p.m.;
   shape patterns, solid shapes and picture graphs with a scale. Wrong answers are the mistakes a child really makes (a ten not carried, the
   digits swapped, the groups counted instead of the things, the smaller digit taken from the bigger one...).
   Spoken lines reuse recorded clips wherever the exact words exist (numbers to 9,999 and money through LG.kit.api.numParts and moneyParts),
   the lines Little Steps and Math Trail already list (new_am_ls_*, new_am_mt_*), and the few new ones in NEW (keys new_am_mt2_<k>, listed by
   tools/map-clips.js in tools/new-clips/mt2.json). The lesson lines are new_tr_mt2_1 to 36 (from "title! text"). */
(function (LG) {
  const Q = LG.mq, D = Q.D, S = Q.say, V = LG.mathArt, { num, name, fact, fresh, near, range, R } = Q, A = LG.aq;
  const NEW = {
    hundreds: 'hundreds', byhund: 'Count by hundreds.', cmp_clue: 'Look at the hundreds first, then the tens.', greatest: 'the greatest',
    order_up: 'Put them in order, from smallest to greatest.', order_down: 'Put them in order, from greatest to smallest.',
    worth_q: 'What is the red digit worth?', worth_clue: 'Is it in the hundreds, the tens or the ones?', what_is: 'What is',
    ten_more: 'ten more than', ten_less: 'ten less than', hund_more: 'one hundred more than', hund_less: 'one hundred less than', more_clue: 'Only one digit changes.',
    build: 'Build the number', build_clue: 'Hundreds first, then tens, then ones.', seq_clue: 'How much does it go up each time?',
    even_clue: 'Make pairs. Is one left over?', eo_sort: 'Is it even or odd? Put each one in its place.', arrow_q: 'Which number does the arrow point to?', nl_clue: 'Count the jumps between the marks.',
    sort500: 'Less than 500, or more than 500?', less500: 'less than 500', more500: 'more than 500',
    ten_ones: 'Ten ones make one ten.', carry_clue: 'Add the ones first. Ten ones make a ten.', borrow_clue: 'Not enough ones? Break a ten into ten ones.',
    hm_fewer: 'How many fewer is the bottom bar?', top_q: 'How long is the top bar?', dollars_clue: 'Count the dollars first, then the cents.', same_amt: 'Which one is the same amount?', costs_most: 'Which one costs the most?',
    groups_of: 'groups of', hm_groups: 'How many groups?', in_each: 'How many in each group?', match_q: 'Which one matches the picture?', jumps_clue: 'Count the jumps.',
    frac_q: 'What part is colored?', frac_clue: 'Count the equal parts. How many are colored?', whole_q: 'How many make one whole?', frac_cmp_clue: 'More equal parts means smaller parts.',
    meters: 'meters.', rope_q: 'How long is the rope?', unit_q: 'Centimeters or meters? Put each one in its place.', kg: 'kilograms.', grams: 'grams.', weigh_q: 'How heavy is it?',
    heavier: 'Which one is heavier?', lighter: 'Which one is lighter?', bal_clue: 'The heavier side goes down.', liters: 'liters.', jug_q: 'How much water is in the jug?',
    jug_more: 'Which jug has more water?', jug_clue: 'Look at the top of the water.', fives: 'Count by fives around the clock.', minpast_q: 'How many minutes after the hour?',
    hours_q: 'How many hours?', hours: 'hours.', ends_at: 'It ends at', hour60: 'One hour is sixty minutes.', hrs_is: 'hours is how many minutes?', mins_is: 'minutes is how many hours?',
    order_time: 'Put them in order, from earliest to latest.',
    curved_q: 'Does it have a curved face? Put each one in its place.', flat_only: 'only flat faces', curved: 'a curved face', key_is: 'Each picture stands for', jug_order: 'Put the jugs in order, from least to most water.',
    /* the hundred chart */
    hc_tap: 'Tap it on the chart.', one_more: 'one more than', one_less: 'one less than', hc_row_clue: 'Find the right row first. Then look along the row.',
    hc_down: 'Ten more is one row down. Ten less is one row up.', hc_side: 'One more is the next square. One less is the one before.', hc_miss_clue: 'Look at the numbers next to it, above it and below it.',
  };
  const L = k => ({ k: 'new_am_mt2_' + k, t: NEW[k] });
  /* lines Little Steps and Math Trail list for recording: the same words are not recorded twice */
  const LSN = LG.kit.games.aml.newLines, LS = k => ({ k: 'new_am_ls_' + k, t: LSN[k] }), RIGHT_Q = R('new_am_mt_right_q', 'Is this right?'), QUARTERS = R('new_am_mt_quarters', 'quarters');
  const NP = n => LG.kit.api.numParts(n), MP = cents => LG.kit.api.moneyParts(cents);
  /* recorded lines of the older games, by their words */
  const P = {
    WHOLE: R('new_nn_bar_whole', 'The whole is'), ONEPART: R('new_nn_bar_onepart', 'One part is'), MISSING: R('new_nn_bar_missing', 'What is the missing part?'), PARTS: R('new_nn_bar_parts', 'The parts are'), ALL: R('new_nn_bar_all', 'How many in all?'),
    CLUE_ALL: R('new_nn_bar_clue_all', 'Put the two parts together to make the whole.'), CLUE_PART: R('new_nn_bar_clue_part', 'Take the part you know away from the whole.'),
    TOP: R('new_nn_bar_top', 'The top bar is'), BOTTOM: R('new_nn_bar_bottom', 'The bottom bar is'), MORE: R('new_nn_bar_more', 'How many more is the top bar?'), MORE_IS: R('new_nn_bar_more_is', 'more.'), CLUE_CMP: R('new_nn_bar_clue_cmp', 'Look at the part of the top bar that sticks out.'),
    TENS: R('nlr_tens', 'tens'), ONES: R('nlr_ones', 'ones'), BYTENS: R('new_nlr_bytens', 'Count by tens.'), HIDING: R('new_nlr_hiding', 'Which number is hiding?'),
    GREATER: R('new_nn_cmp_greater', 'Which number is greater?'), SMALLER: R('new_nn_cmp_smaller', 'Which number is smaller?'), IS_GREATER: R('new_nn_is_greater', 'is greater.'), IS_SMALLER: R('new_nn_is_smaller', 'is smaller.'),
    MORETHAN: R('new_snk_morethan', 'is more than'), FEWERTHAN: R('new_snk_fewerthan', 'is fewer than'), EVEN: R('nlr_even', 'even'), ODD: R('nlr_odd', 'odd'), EO_Q: R('nlr_evenodd', 'Is it even or odd?'),
    HM_MONEY: R('snk_hm_money', 'How much money is this?'), FIRST: R('snk_first', 'The first one costs'), SECOND: R('snk_second', 'The second one costs'), TOTAL: R('snk_hm_total', 'How much in all?'),
    PAID: R('snk_ipaid', 'I paid'), COSTS: R('snk_costs', 'It costs'), CHANGE: R('snk_givechange', 'Give me my change.'),
    TIMES: R('nw_times', 'times'), DIVIDED: R('nw_divided', 'divided by'), ROWSOF: R('spy_rowsof', 'rows of'), GROUPS_CLUE: R('new_mt_groups', 'Count the groups. Count how many in each group.'), ROWS_CLUE: R('new_mt_rows', 'Count the rows. Count how many in each row.'),
    BAGS: R('snk_bags', 'bags.'), EACH_ALL: R('snk_each_all', 'In each bag. How many in all?'), SHARE: R('snk_share', 'Share'), SNACKS: R('snk_snacks_p', 'snacks.'), FRIENDS: R('snk_friends_p', 'friends.'), EACH_GET: R('snk_friends_q', 'How many does each one get?'),
    JUMP_BACK: R('nlr_jump_back', 'Jump back by'), FROM: R('nlr_from', 'from'), TO_ZERO: R('nlr_to_zero', 'to zero. How many jumps?'), JUMPS_OF: R('nlr_jumps_of', 'jumps of'),
    HALF: R('nw_half', 'half'), HALVES: R('nw_halves', 'halves'), THIRD: R('nw_third', 'third'), THIRDS: R('nw_thirds', 'thirds'), QUARTER: R('nw_quarter', 'quarter'),
    SAMEPARTS: R('spy_sameparts', 'Count the parts. Are they all the same size?'), NOTEQUAL: R('spy_notequal', 'Those parts are not equal.'),
    CM: R('new_nn_cm', 'centimeters.'), RULER_CLUE: R('new_nn_ruler_clue', 'It starts at zero. Look where it ends.'), LONGER: R('new_spy_longer', 'longer'), SHORTER: R('new_spy_shorter', 'shorter'),
    READ_Q: R('cd_read_q', 'What time does this clock show?'), SHORT: R('cd_short', 'The short hand points to the hour.'), LONG: R('cd_long', 'The long hand points to the minutes.'), THIS_CLOCK: R('cd_this', 'This clock shows'), THAT_SAYS: R('cd_thatsays', 'That one says'),
    COUNTCLOCK: R('new_cd_countclock', 'Count around the clock with me.'), MINUTES: R('cd_minutes', 'minutes.'), STARTS: R('cd_starts', 'It starts at'), AM: R('cd_am', 'a.m.'), PM: R('cd_pm', 'p.m.'), AMPM_Q: R('cd_ampm_q', 'Is it a.m. or p.m.?'),
    EARLIER_C: R('new_cd_earlier_c', 'Earlier means it comes first.'), PAT_ODD: R('new_spy_pat_odd_q', 'Which one does not fit the pattern?'), CHECK: R('new_snk_check', 'Now tap the green check.'),
    G_MOST: R('new_nn_g_most', 'Which snack has the most?'), G_FEWEST: R('new_nn_g_fewest', 'Which snack has the fewest?'), G_CLUE: R('new_nn_g_clue', 'Count the pictures in each row.'),
  };
  const BILLS = { 1: R('bill_1', 'A one dollar bill. One dollar.'), 5: R('bill_5', 'A five dollar bill. Five dollars.'), 10: R('bill_10', 'A ten dollar bill. Ten dollars.') };
  const HW = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const hr = h => R('cd_h_' + h, `${HW[h]} o'clock`);
  /* a time as a digital clock reads it: "three o'clock", "three oh five", "three forty-five" */
  const timeP = (h, m) => (m === 0 ? [hr(h)] : [num(h)].concat(m < 10 ? [R('cd_oh', 'oh')] : [], NP(m))), timeT = (h, m) => timeP(h, m).map(x => x.t).join(' ');
  const dig = (h, m) => `${h}:${m < 10 ? '0' + m : m}`, nx = h => (h % 12) + 1, pv = h => ((h + 10) % 12) + 1;
  /* the daily things of the clock game, said with their recorded lines: "Breakfast is at", "We eat breakfast in the morning." */
  const ACT = { wakeup: ['We wake up at', 'We wake up in the morning.', [6, 7], 'am'], breakfast: ['Breakfast is at', 'We eat breakfast in the morning.', [7, 8], 'am'], park: ['We play at the park at', 'We play at the park in the afternoon.', [2, 3, 4], 'pm'],
    dinner: ['Dinner is at', 'We eat dinner in the evening.', [5, 6], 'pm'], bath: ['Bath time is at', 'We take a bath in the evening.', [7], 'pm'], bedtime: ['Bedtime is at', 'We go to bed at night.', [8, 9], 'pm'] };

  /* painted pictures by use (img/map/<id>.webp). One list per use: take an id out here if it paints badly. */
  const COUNT = Q.OBJ;                                                                                   // things to count, put in groups and rows
  const SMALL = ['m_apple', 'm_strawberry', 'm_cookie', 'm_button', 'm_star', 'm_flower', 'm_acorn', 'm_shell', 'm_leaf', 'm_ball', 'm_duck', 'm_fish'];   // things for groups and arrays
  const SNACKS = ['m_apple', 'm_banana', 'm_strawberry', 'm_orange', 'm_cookie', 'm_cupcake'];             // the rows of a picture graph, things with a price
  const SHORT_THINGS = ['m_pencil', 'm_leaf', 'm_carrot', 'm_shell', 'm_caterpillar', 'm_button', 'm_acorn'], LONG_THINGS = ['m_tree', 'm_door', 'm_bed'];   // measured in centimeters, in meters
  const SOLIDS = { sphere: ['m_ball', 'm_orange'], cube: ['m_box', 'm_block'], cylinder: ['m_can'], cone: ['m_cone', 'm_trafficcone'], prism: ['m_shoebox'] };
  const COLS = ['red', 'blue', 'green', 'yellow', 'purple', 'orange'];
  const n34 = c => (c.easy ? 3 : 4);
  const says = v => [S.THAT_IS].concat(NP(v)), that = says, thatCap = v => `That is ${v}.`;
  const thatIs = n => ({ why: [S.THAT_IS].concat(NP(n)), whyCap: `That is ${n}.` });
  const digs = n => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10], fromD = (h, t, u) => h * 100 + t * 10 + u;
  const usd = c => '$' + Math.floor(c / 100) + '.' + String(c % 100).padStart(2, '0'), cents$ = c => (c % 100 ? usd(c) : '$' + c / 100);
  /* numeral cards: the right number and the first of the mistakes given (in the order given), then numbers near it; in counting order.
     o: lo, hi (what may be shown), fmt (how a card writes it), say (what a wrong tap says) */
  const mcards = (c, n, mis, o) => { o = o || {}; const k = o.k || n34(c), lo = o.lo != null ? o.lo : 0, hi = o.hi != null ? o.hi : 9999, seen = new Set([n]), out = [];
    const add = v => { if (out.length < k - 1 && Number.isInteger(v) && v >= lo && v <= hi && !seen.has(v)) { seen.add(v); out.push(v); } };
    mis.forEach(add); [10, 1, 100, 2, 20, 5].forEach(d => { add(n + d); add(n - d); });
    const f = o.fmt || (v => v);
    return [n].concat(out).sort((a, b) => a - b).map(v => ({ id: 'n' + v, v, label: String(f(v)), ok: v === n, html: D.num(f(v)), says: (o.say || says)(v) })); };
  /* the mistakes a child makes reading a three-digit number: the tens and ones swapped, the hundreds and tens swapped, a ten or a hundred more or fewer */
  const mix3 = n => { const [h, t, u] = digs(n); return [fromD(h, u, t), fromD(t, h, u), n + 10, n - 10, n + 100, n - 100, n + 1, n - 1].filter(v => v >= 100 && v <= 999 && v !== n); };
  /* when a zero is left out or put in: 305 read as 35 or 350, 340 as 34 or 304 */
  const zeroes = n => { const [h, t, u] = digs(n); return (t === 0 ? [h * 10 + u, fromD(h, u, 0)] : u === 0 ? [h * 10 + t, fromD(h, 0, t)] : []).filter(v => v !== n && v > 0); };
  const pvWhy = n => { const [h, t, u] = digs(n), W = [];
    if (h) W.push(...NP(h), L('hundreds')); if (t) W.push(...NP(t), P.TENS); if (u) W.push(...NP(u), P.ONES);
    return { why: W.concat([S.MAKE], NP(n)), whyCap: [h ? `${h} hundreds` : '', t ? `${t} tens` : '', u ? `${u} ones` : ''].filter(Boolean).join(', ') + ` make ${n}.` }; };
  /* three-digit numbers whose digits are all different from each other and not zero, so a swap is always another number (and the words "3 hundreds 4 tens 5 ones" fit) */
  const three = c => range(c.easy ? 111 : 102, c.easy ? 599 : 998).filter(n => { const [h, t, u] = digs(n); return t && u && h !== t && t !== u && h !== u; });
  const threeZ = c => range(101, c.easy ? 599 : 999).filter(n => { const [h, t, u] = digs(n); return (t === 0) !== (u === 0) && h !== t && h !== u && t !== u; });
  const cap1 = s => s.charAt(0).toUpperCase() + s.slice(1);
  /* "Is this right?": something is shown and Ollie says what it is, rightly or wrongly. o.keys(c) -> what may be asked; o.make(c, k) -> { n: the true value,
     wrongs: [values that are not true], stage: v => html, claim: v => lines, cap: v => words, clue, why (lines, or v => lines), whyCap, m }. Half say the true value. */
  const YN = yes => [{ id: 'yes', label: 'yes', ok: yes, html: D.yn(true) }, { id: 'no', label: 'no', ok: !yes, html: D.yn(false) }];
  const right = (id, o) => c => { const k = fresh(c, o.keys(c).flatMap(x => ['y' + x, 'n' + x]), id + ':'), q = o.make(c, k.slice(1)), yes = k[0] === 'y', v = yes ? q.n : c.pick(q.wrongs), f = x => (typeof x === 'function' ? x(v) : x);
    return Q.ask(c, { key: id + ':' + k, m: Object.assign({ truth: q.n, claim: v }, q.m), stage: q.stage(v), ask: q.claim(v).concat([RIGHT_Q]), cap: q.cap(v) + ' Is this right?', clue: q.clue, why: f(q.why), whyCap: f(q.whyCap), cards: YN(yes) }); };
  /* "That is 345. Is this right?" about a drawing */
  const countRight = (id, o) => right(id, { keys: o.keys, make: (c, k) => { const n = +k, st = o.draw(c, n); return Object.assign({ n, wrongs: o.wrongs(n), stage: () => st, claim: that, cap: thatCap, clue: o.clue, m: { n } }, (o.why || thatIs)(n)); } });
  /* three cards go together and one does not: "Which one does not belong?" (always four cards) */
  const oddQ = (c, o) => Q.ask(c, Object.assign({ ask: S.BELONG, clue: LS('odd_clue'), why: LS('odd_why') }, o, { cards: c.shuffle(o.same.map((x, i) => Object.assign({ id: 's' + i, ok: false }, x)).concat([Object.assign({ id: 'odd', ok: true }, o.odd)])) }));
  /* n things (or counters) in pairs, one pair above the other in each column: the last one has no partner when n is odd */
  const pairs = (n, pic) => D.svg(range(0, n - 1).map(i => { const x = 6 + Math.floor(i / 2) * 64, y = 6 + (i % 2) * 64; return pic ? D.ob(pic, x, y, 56) : `<circle class="mq-dot" cx="${x + 28}" cy="${y + 28}" r="22" fill="#ff5a5f"/>`; }).join(''), Math.ceil(n / 2) * 64 + 6, 134);
  const numSvg = v => D.svg(D.txt(100, 72, v, 64), 200, 100);
  const blocks = (n, o) => { const [h, t, u] = digs(n); return D.blocks3(h, t, u, o); };

  /* ----- build3: hundreds, tens and ones put together by hand (a hands-on form in the way of LG.aq.build, js/aq.js) -----
     "Build the number 243." Three places (hundreds, tens, ones). She taps a pile under a place (or drags from it) to put one more flat, rod or cube in,
     taps a piece to take it back, and taps the green check when she is done: it is checked once, on the check. Another number is a wrong tap and Ollie
     says what she built ("That is 234."). Hint 2 writes how many are in each place; hint 3 Ollie builds it and she taps the check.
     Ids for item.tap: 'sup_h' 'sup_t' 'sup_o' (the piles), 'col_h'... (the places: one more), 'pc_h' 'pc_t' 'pc_o' (a piece: one fewer), 'check'. */
  const ICON = { h: `<svg viewBox="0 0 40 40" class="mq-svg"><rect x="4" y="4" width="32" height="32" fill="#7ab8ff" stroke="#3b2f63" stroke-width="1.6"/><path d="M12 4v32M20 4v32M28 4v32M4 12h32M4 20h32M4 28h32" stroke="#fff" stroke-width="1"/></svg>`,
    t: `<svg viewBox="0 0 40 40" class="mq-svg"><rect x="16" y="2" width="8" height="36" rx="1.5" fill="#4d96ff" stroke="#3b2f63" stroke-width="1.6"/></svg>`, o: `<svg viewBox="0 0 40 40" class="mq-svg"><rect x="13" y="13" width="14" height="14" rx="2" fill="#ff9f43" stroke="#3b2f63" stroke-width="1.6"/></svg>` };
  const PLACE = { h: ['hundreds', L('hundreds'), 100], t: ['tens', P.TENS, 10], o: ['ones', P.ONES, 1] };
  function build3(c, o) {
    const n = o.n, want = { h: digs(n)[0], t: digs(n)[1], o: digs(n)[2] }, st = { h: 0, t: 0, o: 0, nums: false, bad: false, glow: false }, q = [].concat(o.ask), YES = R('fb_yes', 'Yes!');
    const value = () => st.h * 100 + st.t * 10 + st.o, why = pvWhy(n);
    const q$ = s => (typeof document !== 'undefined' && document.querySelector ? document.querySelector(s) : null), paint = () => { const b = q$('.hx-board'); if (b) b.innerHTML = it.inner(); };
    const col = x => `<div class="hx-bin${st.bad ? ' hx-bad' : ''}" role="button" tabindex="0" data-act="k-card" data-id="col_${x}" data-drop="col_${x}" aria-label="${PLACE[x][0]}: ${st[x]}"><div class="hx-lab">${ICON[x]}<span class="hx-word">${PLACE[x][0]}${st.nums ? ': ' + st[x] : ''}</span></div>` +
      `<div class="hx-in">${Array.from({ length: st[x] }, () => `<span class="hx-put mq-pc3" role="button" tabindex="0" data-act="k-card" data-id="pc_${x}" data-drag="pc_${x}" aria-label="Take one back">${ICON[x]}</span>`).join('')}</div></div>`;
    const it = {
      key: o.key + ':' + n, type: 'build3', hx: 'build3', st, n, m: Object.assign({ n }, o.m), cls: 'aq hx hx-sort mq-build3', caption: o.cap || q.map(x => x.t).join(' '), prompt: q, target: '<span class="aq-ask">?</span>',
      hint2: [L('build_clue')].concat(q), hint2Caption: NEW.build_clue, hint3: why.why, hint3Caption: why.whyCap + ' Now tap the green check.',
      inner: () => `<div class="hx-zones hx-z3">${['h', 't', 'o'].map(col).join('')}</div><div class="hx-tray">${['h', 't', 'o'].map(x => `<div class="hx-tok hx-supply" role="button" tabindex="0" data-act="k-card" data-id="sup_${x}" data-drag="sup_${x}" aria-label="Add ${PLACE[x][0]}">${ICON[x]}</div>`).join('')}<button type="button" class="hx-check${st.glow ? ' hx-glow' : ''}" data-act="k-card" data-id="check" aria-label="Done">${LG.kit.api.UI.check}</button></div>`,
      board: () => `<div class="hx-board hx-sort-board mq-b3">${it.inner()}</div>`, hintEl: () => null, demoEl: () => q$('.hx-supply'), count: value, left: () => [],
      right: () => ({ caption: 'Yes! ' + why.whyCap, parts: [YES].concat(why.why) }), wrong: v => ({ caption: `That is ${v}.`, parts: [S.THAT_IS].concat(NP(v)) }),
      tap(id, api) { id = String(id); const x = id.slice(-1);
        if (id === 'check') { const v = value(); if (v === n) { st.bad = false; paint(); return api.right(null, it.right(), { n: v }); } st.bad = true; st.glow = false; paint(); return api.wrong(null, it.wrong(v), { n: v }); }
        st.bad = false; st.glow = false;
        if ((/^sup_|^col_/.test(id)) && PLACE[x]) { if (st[x] < 9) st[x]++; } else if (/^pc_/.test(id) && PLACE[x]) { if (st[x] > 0) st[x]--; } else { api.armIdle(); return; }
        api.sfx('pop'); paint(); api.armIdle(); },
      drop(from, to, api) { from = String(from); const x = from.slice(-1); if (!PLACE[x]) return false;
        if (/^sup_/.test(from)) { if (to !== 'col_' + x || st[x] >= 9) { paint(); api.armIdle(); return false; } st[x]++; }
        else if (/^pc_/.test(from)) { if (to === 'col_' + x) { paint(); api.armIdle(); return false; } if (st[x] > 0) st[x]--; } else return false;
        st.bad = false; st.glow = false; api.sfx('pop'); paint(); api.armIdle(); return true; },
      onHint(h) { if (h === 2) { st.nums = true; st.bad = false; paint(); } if (h >= 3) { Object.assign(st, want, { nums: true, bad: false, glow: true }); it.hint3Replace = why.why.concat([P.CHECK]); paint(); } },
      check() { if (!(n >= 100 && n <= 999)) return 'a number from 100 to 999'; if (!q.length) return 'a question'; },
    };
    return it;
  }

  /* ----- the hundred chart: 1 to 100 in ten rows of ten, drawn exactly -----
     A square is 100 by 100; the number n sits in row rowOf(n) and column colOf(n). The rows of ten take turns with a pale blue tint, and the
     tens column (10, 20 ... 100) is pale yellow. hcInner(o) draws o.r0..o.r1 rows and o.c0..o.c1 columns (the whole chart when left out):
       hide   numbers drawn as blank grey squares;   q  the square drawn '?' (dashed);   mark  a square with a thick pink ring;   lit  squares tinted blue
       band   { col } or { row }: a column or a row tinted green (the clue);   bad  a wrong tap (pink);   found  the right tap (green)
       show   the answer at hint 3 (gold, its ring pulses);   arrow  [from, to]: an arrow from one square to the other;   tap  every square is a button
     For the tests: <g class="hc-chart" data-r0 data-c0>, then one <g class="hc-cell[ hc-<state>]" data-n> per square: its rect, then its text.
     Styles of its own (the board is one big chart, not a stage above cards) are added once to the page by hcStyle(). */
  const HC = 100, INK_HC = '#3b2f63', rowOf = n => Math.floor((n - 1) / 10), colOf = n => (n - 1) % 10;
  const HC_FILL = { found: '#9be15d', show: '#fff1a8', bad: '#ffc9d6', mark: '#ffe3ef', lit: '#bfe0ff', q: '#ffffff', hid: '#dcdce8', band: '#d3f4c4' };
  const hcCenter = n => [colOf(n) * HC + HC / 2, rowOf(n) * HC + HC / 2];
  function hcInner(o) {
    const r0 = o.r0 || 0, r1 = o.r1 != null ? o.r1 : 9, c0 = o.c0 || 0, c1 = o.c1 != null ? o.c1 : 9, has = (l, n) => !!l && l.includes(n), out = [];
    for (let r = r0; r <= r1; r++) for (let k = c0; k <= c1; k++) {
      const n = r * 10 + k + 1, x = (k - c0) * HC, y = (r - r0) * HC, q = n === o.q, hid = has(o.hide, n), band = !!o.band && (o.band.col === k || o.band.row === r);
      const s = n === o.found ? 'found' : n === o.show ? 'show' : n === o.bad ? 'bad' : n === o.mark ? 'mark' : has(o.lit, n) ? 'lit' : q ? 'q' : hid ? 'hid' : band ? 'band' : '';
      const fill = HC_FILL[s] || (k === 9 ? '#fff1c2' : r % 2 ? '#ffffff' : '#eef4ff'), ring = s === 'mark' ? '#ff4d8d' : s === 'show' ? '#ff9f1c' : s === 'found' ? '#2f9e44' : INK_HC, sw = s === 'mark' || s === 'show' ? 9 : s === 'found' ? 6 : 2.5;
      const btn = o.tap ? ` role="button" tabindex="0" data-act="k-card" data-id="c${n}" aria-label="${n}"` : '';
      const pulse = s === 'show' ? '<animate attributeName="stroke-width" values="6;14;6" dur="1.2s" repeatCount="indefinite"/>' : '';
      const label = q ? '?' : hid ? '' : String(n), fs = label.length > 2 ? 38 : 46;
      out.push(`<g class="hc-cell${s ? ' hc-' + s : ''}" data-n="${n}"${btn}><rect x="${x + 4}" y="${y + 4}" width="${HC - 8}" height="${HC - 8}" rx="12" fill="${fill}" stroke="${ring}" stroke-width="${sw}"${q ? ' stroke-dasharray="12 8"' : ''}>${pulse}</rect>${label ? D.txt(x + HC / 2, y + 65, label, fs, q ? '#ff4d8d' : INK_HC) : ''}</g>`);
    }
    let arrow = '';
    if (o.arrow) { const [a, b] = o.arrow.map(hcCenter).map(([x, y]) => [x - c0 * HC, y - r0 * HC]), dx = b[0] - a[0], dy = b[1] - a[1], L0 = Math.hypot(dx, dy), ux = dx / L0, uy = dy / L0;
      const p = [a[0] + ux * 30, a[1] + uy * 30], e = [b[0] - ux * 34, b[1] - uy * 34], hd = [[e[0] + ux * 22, e[1] + uy * 22], [e[0] - uy * 16, e[1] + ux * 16], [e[0] + uy * 16, e[1] - ux * 16]], f = v => +v.toFixed(1);
      arrow = `<g class="hc-arrow" data-from="${o.arrow[0]}" data-to="${o.arrow[1]}" pointer-events="none"><path d="M${f(p[0])} ${f(p[1])}L${f(e[0])} ${f(e[1])}" stroke="#ff4d8d" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M${hd.map(([x, y]) => f(x) + ' ' + f(y)).join('L')}Z" fill="#ff4d8d"/></g>`; }
    return { w: (c1 - c0 + 1) * HC, h: (r1 - r0 + 1) * HC, svg: `<g class="hc-chart" data-r0="${r0}" data-c0="${c0}" transform="translate(6 6)">${out.join('')}${arrow}</g>` };
  }
  /* a piece of the chart on the stage above answer cards (nothing to tap on it) */
  const hcPiece = o => { const g = hcInner(o); return D.svg(g.svg, g.w + 12, g.h + 12); };
  /* the whole chart as the board: every square is a button */
  const hcBoard = o => { const g = hcInner(Object.assign({ tap: true }, o)); return `<svg class="hc-svg" viewBox="0 0 ${g.w + 12} ${g.h + 12}" xmlns="http://www.w3.org/2000/svg" role="group" aria-label="Hundred chart">${g.svg}</svg>`; };
  const HC_CSS = '.aq-board.hc-board { grid-template-rows: minmax(0, 1fr); }\n.game.mq .aq-stage.hc-stage { padding: 1vmin; }\n' +
    '.hc-stage > svg.hc-svg { display: block; flex: 1 1 0; width: 100%; height: 100%; min-width: 0; min-height: 0; overflow: visible; touch-action: manipulation; -webkit-tap-highlight-color: transparent; }\n' +
    '.hc-svg .hc-cell { cursor: pointer; outline: none; }\n.hc-svg .hc-cell:focus-visible rect { stroke: #4d96ff; stroke-width: 8; }\n.hc-svg text { user-select: none; pointer-events: none; }\n.hc-svg .hc-arrow { pointer-events: none; }';
  const hcStyle = () => { if (typeof document === 'undefined' || !document.head || !document.querySelector || document.querySelector('#mq-hc-css')) return; const s = document.createElement('style'); s.id = 'mq-hc-css'; s.textContent = HC_CSS; document.head.appendChild(s); };
  const hc$ = s => (typeof document !== 'undefined' && document.querySelector ? document.querySelector(s) : null);
  /* a question answered by tapping a square of the whole chart (100 choices, so it is never a coin flip).
     o: key, n (the answer), ask (lines), cap, clue (line), clueCap, band (shown at hint 2: the column or the row the answer is in, never the answer alone),
        mark (a ringed square: where to start), lit (squares tinted: a pattern), arrow (a square: hint 3 draws an arrow from it to the answer), why, whyCap, m.
     A wrong square: Ollie says what it is ("That is 76.") and it stays pink until the next tap; then the kit's next hint. Hint 2 tints the band;
     hint 3 rings the answer in gold (with the arrow from the marked square) and she taps it. */
  function hcTap(c, o) {
    hcStyle();
    const n = o.n, q = [].concat(o.ask), why = [].concat(o.why), YES = R('fb_yes', 'Yes!'), st = { bad: null, band: null, show: false, found: false };
    const draw = () => hcBoard({ mark: o.mark, lit: o.lit, band: st.band, bad: st.bad, found: st.found ? n : null, show: st.show ? n : null, arrow: st.show && o.arrow != null ? [o.arrow, n] : null });
    const paint = () => { const b = hc$('.hc-board .hc-stage'); if (b) b.innerHTML = draw(); }, cell = id => (typeof document !== 'undefined' && document.querySelector ? hc$(`.hc-board [data-id="${id}"]`) : null);
    const it = {
      key: o.key, type: 'chart', hx: 'chart', st, n, m: Object.assign({ n, mark: o.mark, lit: o.lit }, o.m), cls: 'aq mq hc-tap', desc: o.cap + ` (answer: ${n})`,
      caption: o.cap, prompt: q, target: '<span class="aq-ask">?</span>',
      hint2: [].concat(o.clue, q), hint2Caption: o.clueCap || o.clue.t, hint3: why, hint3Caption: o.whyCap + ' Can you tap it?',
      inner: draw, board: () => `<div class="aq-board hc-board"><div class="aq-stage hc-stage">${draw()}</div></div>`, hintEl: () => null, demoEl: () => null,
      right: () => ({ caption: 'Yes! ' + o.whyCap, parts: [YES].concat(why) }), wrong: v => ({ caption: `That is ${v}.`, parts: [S.THAT_IS].concat(NP(v)) }),
      tap(id, api) { const v = +String(id).replace(/^c/, '');
        if (!(Number.isInteger(v) && v >= 1 && v <= 100) || st.found) { api.armIdle(); return; }
        if (v === n) { st.found = true; st.bad = null; paint(); return api.right(cell('c' + v), it.right(), { n: v }); }
        st.bad = v; paint(); return api.wrong(cell('c' + v), it.wrong(v), { n: v, pic: String(v) }); },
      onHint(h) { if (h === 2) { st.band = o.band; st.bad = null; paint(); } if (h >= 3) { st.band = o.band; st.show = true; st.bad = null; paint(); } },
      check() { if (!(Number.isInteger(n) && n >= 1 && n <= 100)) return 'an answer from 1 to 100'; if (!q.length) return 'a question';
        if (o.mark != null && !(o.mark >= 1 && o.mark <= 100)) return 'a marked square on the chart'; if (o.band && !(o.band.col === colOf(n) || o.band.row === rowOf(n))) return 'the clue band holds the answer'; },
    };
    return it;
  }
  /* "ten more", "one less"...: d is the step, the word line, and the band that shows it (ten more and ten less: the column; one more and one less: the row the answer is in) */
  const HC_MORE = { tm: [10, 'ten_more', 'hc_down'], tl: [-10, 'ten_less', 'hc_down'], om: [1, 'one_more', 'hc_side'], ol: [-1, 'one_less', 'hc_side'] };

  const SK = [
    /* ===== Thousand Bay: numbers to 1000 ===== */
    /* things in rows of ten: count the tens, then the ones */
    { id: 'c100', label: 'Counting things in rows of ten, to 100', make: c => { const n = fresh(c, range(c.easy ? 22 : 31, c.easy ? 59 : 99).filter(v => v % 10 >= 2 && Math.floor(v / 10) !== v % 10), 'c100:'), t = Math.floor(n / 10), u = n % 10;
      return Q.ask(c, { key: 'c100:' + n, m: { n }, stage: D.group(c.pick(COUNT), n, { cols: 10 }), ask: LS('hm'), clue: P.BYTENS, why: NP(t).concat([P.TENS, S.AND], NP(u), [P.ONES, S.MAKE], NP(n)), whyCap: `${t} tens and ${u} ones make ${n}.`,
        cards: mcards(c, n, c.shuffle([u * 10 + t, n + 10, n - 10, n + 1, n - 1]), { lo: 10, hi: 99 }) }); } },
    /* hundreds flats: three hundreds are 300, not 30 (counted as tens) or 3 */
    { id: 'flats', label: 'Counting hundreds', make: c => { const h = fresh(c, range(1, c.easy ? 5 : 9), 'flats:'), n = h * 100;
      return Q.ask(c, { key: 'flats:' + h, m: { n }, stage: D.blocks3(h, 0, 0), ask: LS('hm'), clue: L('byhund'), why: NP(h).concat([L('hundreds'), S.MAKE], NP(n)), whyCap: `${h} hundreds make ${n}.`, cards: mcards(c, n, [h * 10, n + 100, n - 100, h], { lo: 1, hi: 1000 }) }); } },
    /* counting by hundreds: what comes next, or what is hiding */
    { id: 'byhund', label: 'Counting by hundreds to 1000', make: c => { const k = fresh(c, range(4, 10).map(h => 'n' + h).concat(range(2, 9).map(h => 'h' + h)), 'byhund:'), n = +k.slice(1) * 100, row = k[0] === 'n' ? [n - 300, n - 200, n - 100, '?'] : [n - 100, '?', n + 100], all = row.map(v => (v === '?' ? n : v));
      return Q.ask(c, { key: 'byhund:' + k, m: { n, row: all, next: k[0] === 'n' }, cls: 'mq-low', stage: D.tiles(row), ask: k[0] === 'n' ? S.NEXT : P.HIDING, clue: L('byhund'), why: all.flatMap(NP), whyCap: all.join(', ') + '.',
        cards: mcards(c, n, c.shuffle([n - 90, n + 100, n - 100]).concat([n / 10]), { lo: 1, hi: 1100 }) }); } },
    /* counting by tens over a hundred: after 290 comes 300 (not "2100") */
    { id: 'byten3', label: 'Counting by tens past a hundred', make: c => { const n = fresh(c, range(c.easy ? 13 : 11, c.easy ? 49 : 99).filter(t => c.easy ? t % 10 >= 3 : t % 10 <= 2).map(t => t * 10), 'byten3:'), row = [n - 30, n - 20, n - 10, '?'], h = Math.floor((n - 10) / 100), t = ((n - 10) / 10) % 10;
      const glue = t === 9 ? +(`${h}${t + 1}0`) : null;   // 290, then "2" "10" "0": 2100
      return Q.ask(c, { key: 'byten3:' + n, m: { n, row: [n - 30, n - 20, n - 10, n] }, cls: 'mq-low', stage: D.tiles(row), ask: S.NEXT, clue: P.BYTENS, why: [n - 30, n - 20, n - 10, n].flatMap(NP), whyCap: [n - 30, n - 20, n - 10, n].join(', ') + '.',
        cards: mcards(c, n, [glue, n - 9, n + 100, n + 10].filter(v => v != null && v <= 9999), { lo: 10, hi: 9999 }) }); } },
    { id: 'flatsright', label: 'Is it right: hundreds and tens', make: countRight('flatsright', { keys: c => range(1, c.easy ? 5 : 9).flatMap(h => (c.easy ? [0] : [0, 2, 5]).map(t => h * 100 + t * 10)), draw: (c, n) => blocks(n), clue: L('byhund'),
      wrongs: n => { const [h, t] = digs(n); return [n + 100, n - 100, h * 10 + t, n + 10].filter(v => v > 0 && v !== n && v <= 999); }, why: pvWhy }) },
    /* --- hundreds, tens and ones --- */
    { id: 'pv3', label: 'Hundreds, tens and ones: what number is it', make: c => { const n = fresh(c, three(c), 'pv3:');
      return Q.ask(c, Object.assign({ key: 'pv3:' + n, m: { n }, stage: blocks(n), ask: LS('hm'), clue: L('build_clue'), cards: mcards(c, n, c.shuffle(mix3(n).slice(0, 4)).concat(mix3(n).slice(4)), { lo: 100, hi: 999 }) }, pvWhy(n))); } },
    { id: 'pvbuild', label: 'Building a number with hundreds, tens and ones', make: c => { const n = fresh(c, three(c).filter(v => !c.easy || v % 10 <= 5), 'pvbuild:');
      return build3(c, { key: 'pvbuild', n, ask: [L('build')].concat(NP(n)), cap: `Build the number ${n}.` }); } },
    { id: 'pvchart', label: 'A place-value chart: what number is it', make: c => { const n = fresh(c, three(c).concat(c.easy ? [] : threeZ(c)), 'pvchart:'), [h, t, u] = digs(n);
      return Q.ask(c, Object.assign({ key: 'pvchart:' + n, m: { n }, stage: D.chart3(h, t, u), ask: NP(h).concat([L('hundreds')], NP(t), [P.TENS, S.AND], NP(u), [P.ONES, S.MAKE, S.WHAT]), cap: `${h} hundreds, ${t} tens and ${u} ones make what number?`, clue: L('build_clue'),
        cards: mcards(c, n, zeroes(n).concat(c.shuffle(mix3(n).slice(0, 2)), mix3(n).slice(2)), { lo: 10, hi: 999 }) }, pvWhy(n))); } },
    { id: 'pvshow', label: 'Which blocks show the number', make: c => { const n = fresh(c, three(c), 'pvshow:'), vs = [n].concat(c.shuffle(mix3(n).slice(0, 4)).slice(0, n34(c) - 1)), wide = Math.max(...vs.map(v => Math.min(5, digs(v)[0])));
      return Q.ask(c, Object.assign({ key: 'pvshow:' + n, m: { n }, cls: 'mq-low', stage: D.num(n), ask: [S.SHOWS].concat(NP(n)), cap: `Which one shows ${n}?`, clue: L('build_clue'),
        cards: c.shuffle(vs).map(v => ({ id: 'g' + v, v, label: String(v), ok: v === n, html: blocks(v, { wide }), says: says(v) })) }, pvWhy(n))); } },
    { id: 'pvright', label: 'Is it right: hundreds, tens and ones', make: countRight('pvright', { keys: three, draw: (c, n) => blocks(n), clue: L('build_clue'), wrongs: n => mix3(n).slice(0, 4), why: pvWhy }) },
    /* --- reading and writing numbers to 1000 --- */
    { id: 'find1000', label: 'Finding a number to 1000 that is said', make: c => { const n = fresh(c, three(c).concat(c.easy ? [] : threeZ(c)), 'find1000:');
      return Q.ask(c, Object.assign({ key: 'find1000:' + n, m: { n }, ask: [S.FIND].concat(NP(n)), cap: `Find the number ${n}.`, cards: mcards(c, n, zeroes(n).concat(c.shuffle(mix3(n).slice(0, 2))), { lo: 10, hi: 999 }) }, pvWhy(n))); } },
    /* 300 + 40 + 5: one wrong card writes the parts one after the other (3405) */
    { id: 'expand', label: 'Hundreds, tens and ones added: what number is it', make: c => { const n = fresh(c, three(c).concat(c.easy ? [] : threeZ(c)), 'expand:'), [h, t, u] = digs(n), parts = [h * 100, t * 10, u].filter(Boolean);
      const eq = parts.join(' + ');
      return Q.ask(c, { key: 'expand:' + n, m: { n, parts }, cls: 'mq-low', stage: D.eq(eq + ' = ?'), ask: parts.flatMap((p, i) => (i ? [S.PLUS] : []).concat(NP(p))).concat([S.EQ, S.WHAT]), cap: eq + ' = ?', clue: L('build_clue'),
        why: parts.flatMap((p, i) => (i ? [S.PLUS] : []).concat(NP(p))).concat([S.EQ], NP(n)), whyCap: `${eq} = ${n}.`, cards: mcards(c, n, zeroes(n).concat(c.shuffle(mix3(n).slice(0, 2))), { lo: 10, hi: 999 }) }); } },
    /* what a digit is worth: the 4 in 345 is 40 */
    { id: 'digitval', label: 'What a digit is worth', make: c => { const k = fresh(c, three(c).flatMap(n => ['h', 't', 'u'].map(p => p + n)), 'digitval:'), p = k[0], n = +k.slice(1), [h, t, u] = digs(n), d = { h, t, u }[p], v = d * { h: 100, t: 10, u: 1 }[p];
      const stage = D.svg(String(n).split('').map((x, i) => D.txt(60 + i * 90, 110, x, 120, i === 'htu'.indexOf(p) ? '#e03131' : '#3b2f63')).join(''), 290, 140), W = { h: L('hundreds'), t: P.TENS, u: P.ONES }[p];
      return Q.ask(c, { key: 'digitval:' + k, m: { n, place: p, v }, cls: 'mq-low', stage: `<span class="mq-digval" data-n="${n}" data-p="${p}">${stage}</span>`, ask: L('worth_q'), clue: L('worth_clue'), why: [S.THAT_IS].concat(NP(v)), whyCap: `It is worth ${v}.`,
        cards: [d, d * 10, d * 100].map(x => ({ id: 'v' + x, v: x, label: String(x), ok: x === v, html: D.num(x), says: says(x) })).concat(c.easy ? [] : [{ id: 'w' + n, v: n, label: String(n), ok: false, html: D.num(n), says: says(n) }]) }); } },
    { id: 'expright', label: 'Is it right: a number as hundreds, tens and ones', make: right('expright', { keys: three, make: (c, k) => { const n = +k, [h, t, u] = digs(n), sw = fromD(h, u, t), w2 = fromD(t, h, u);
      const parts = v => digs(v).map((d, i) => d * [100, 10, 1][i]), eq = v => `${n} = ${parts(v).join(' + ')}`, claim = v => NP(n).concat([S.EQ], parts(v).flatMap((p, i) => (i ? [S.PLUS] : []).concat(NP(p))));
      return { n, wrongs: [sw, w2], stage: v => D.col(D.eq(eq(v)), blocks(n)), claim, cap: v => eq(v) + '.', clue: L('build_clue'), why: claim(n), whyCap: eq(n) + '.', m: { n } }; } }) },
    /* --- comparing --- */
    { id: 'cmpblk3', label: 'Comparing numbers to 1000 with blocks', make: c => cmp3(c, 'cmpblk3', v => blocks(v, { wide: 5, label: v })) },
    { id: 'cmp3', label: 'Comparing numbers to 1000', make: c => cmp3(c, 'cmp3', v => D.num(v)) },
    { id: 'cmp3right', label: 'Is it right: comparing numbers to 1000', make: right('cmp3right', { keys: c => three(c).filter(n => n % 7 === 0 || !c.easy), make: (c, k) => { const a = +k, b = cmpOther(c, a), T = { more: P.MORETHAN, fewer: P.FEWERTHAN }, n = a > b ? 'more' : 'fewer';
      const st = D.side([numSvg(a), numSvg(b)], 40), claim = v => NP(a).concat([T[v]], NP(b)), cap = v => `${a} is ${v} than ${b}.`;
      return { n, wrongs: [a > b ? 'fewer' : 'more'], stage: () => `<span class="mq-two" data-a="${a}" data-b="${b}">${st}</span>`, claim, cap, clue: L('cmp_clue'), why: claim(n), whyCap: cap(n), m: { a, b } }; } }) },
    /* --- ordering --- */
    { id: 'order3', label: 'Putting numbers in order, smallest first', make: c => orderNums(c, 'order3', true) },
    { id: 'order3d', label: 'Putting numbers in order, greatest first', make: c => orderNums(c, 'order3d', false) },
    { id: 'greatest', label: 'The greatest and the smallest number', make: c => { const k = fresh(c, ['g', 's'].flatMap(w => range(1, 8).map(i => w + i)), 'greatest:'), big = k[0] === 'g', vs = trio(c, n34(c)), n = big ? Math.max(...vs) : Math.min(...vs);
      return Q.ask(c, { key: 'greatest:' + k + ':' + vs.join('_'), m: { vs, big }, ask: [S.WHICH_IS, big ? L('greatest') : S.size('smallest')], cap: `Which one is ${big ? 'the greatest' : 'the smallest'}?`, clue: L('cmp_clue'), why: NP(n).concat([big ? P.IS_GREATER : P.IS_SMALLER]), whyCap: `${n} is ${big ? 'greater' : 'smaller'}.`,
        cards: c.shuffle(vs).map(v => ({ id: 'n' + v, v, label: String(v), ok: v === n, html: D.num(v), says: says(v) })) }); } },
    { id: 'orderblk', label: 'Putting blocks in order, smallest first', make: c => { const vs = trio(c, n34(c)).sort((a, b) => a - b), wide = 5;
      return A.order(c, { key: 'orderblk', ask: L('order_up'), clue: L('cmp_clue'), why: vs.flatMap(NP), whyCap: vs.join(', ') + '.', m: { vs }, items: vs.map(v => ({ id: 'b' + v, v, html: blocks(v, { wide }), label: String(v), says: says(v) })) }); } },
    /* --- ten more, a hundred more --- */
    { id: 'more10b', label: 'Ten more, ten less, a hundred more, with blocks', make: c => moreQ(c, 'more10b', true) },
    { id: 'more10', label: 'Ten more, ten less, a hundred more, a hundred less', make: c => moreQ(c, 'more10', false) },
    /* counting on by 2, 5, 10 or 100: what is hiding */
    { id: 'seq3', label: 'Number patterns: counting on by 2, 5, 10 or 100', make: c => { const k = fresh(c, (c.easy ? [10, 100] : [2, 5, 10, 100]).flatMap(s => range(1, 6).map(i => s + '_' + i)), 'seq3:'), s = +k.split('_')[0], start = seqStart(c, s), row = range(0, 4).map(i => start + i * s), gap = c.easy ? 4 : 1 + c.rnd(3), n = row[gap];
      return Q.ask(c, { key: 'seq3:' + k + ':' + start, m: { row, gap, step: s }, cls: 'mq-low', stage: D.tiles(row.map((v, i) => (i === gap ? '?' : v))), ask: gap === 4 ? S.NEXT : P.HIDING, clue: L('seq_clue'), why: row.flatMap(NP), whyCap: row.join(', ') + '.',
        cards: mcards(c, n, c.shuffle([n + 1, n - 1, n + s, n - s]).concat(s !== 10 ? [n + 10 - s] : []), { lo: 0, hi: 9999 }) }); } },
    { id: 'seqright', label: 'Is it right: what comes next in a number pattern', make: right('seqright', { keys: c => (c.easy ? [10, 100] : [2, 5, 10, 100]).flatMap(s => range(1, 4).map(i => s + '_' + i)), make: (c, k) => { const s = +k.split('_')[0], start = seqStart(c, s), row = range(0, 2).map(i => start + i * s), n = start + 3 * s;
      const claim = v => row.flatMap(NP).concat(NP(v)), cap = v => row.concat([v]).join(', ') + '.';
      return { n, wrongs: [n + 1, n - 1, n + s].concat(s === 10 && row[2] % 100 === 90 ? [+(String(Math.floor(row[2] / 100)) + '100')] : []), stage: v => D.tiles(row.concat([v])), claim, cap, clue: L('seq_clue'), why: claim(n), whyCap: cap(n), m: { row, step: s } }; } }) },
    /* --- even and odd --- */
    { id: 'eobj', label: 'Even or odd: things in pairs', make: c => { const n = fresh(c, range(c.easy ? 2 : 5, c.easy ? 10 : 20), 'eobj:'), ev = n % 2 === 0, W = ev ? P.EVEN : P.ODD;
      return Q.ask(c, { key: 'eobj:' + n, m: { n }, stage: pairs(n, c.pick(SMALL)), ask: P.EO_Q, clue: L('even_clue'), why: NP(n).concat([W]), whyCap: `${n} is ${ev ? 'even' : 'odd'}.`,
        cards: [['even', P.EVEN], ['odd', P.ODD]].map(([id, w]) => ({ id, label: id, ok: (id === 'even') === ev, html: D.word(id), says: [L('even_clue')] })) }); } },
    { id: 'eosort', label: 'Sorting numbers: even or odd', make: c => { const pool = c.shuffle(range(c.easy ? 2 : 11, c.easy ? 20 : 99)), ev = pool.filter(v => v % 2 === 0).slice(0, 3), od = pool.filter(v => v % 2).slice(0, 3);
      const item = v => ({ id: 'n' + v, html: `<span class="hx-num">${v}</span>`, label: String(v), says: NP(v).concat([v % 2 ? P.ODD : P.EVEN]) });
      return A.sort(c, { key: 'eosort', ask: L('eo_sort'), clue: L('even_clue'), why: LS('count_clue'), whyCap: 'Even numbers end in 0, 2, 4, 6 or 8.', m: { ev, od },
        groups: { even: { word: 'even', name: P.EVEN, says: P.EVEN, items: ev.map(item) }, odd: { word: 'odd', name: P.ODD, says: P.ODD, items: od.map(item) } } }); } },
    { id: 'evenpick', label: 'Which number is even, or odd', make: c => { const k = fresh(c, ['e', 'o'].flatMap(w => range(1, 6).map(i => w + i)), 'evenpick:'), ev = k[0] === 'e', base = c.pick(range(c.easy ? 1 : 11, c.easy ? 9 : 90));
      const vs = range(base, base + 7).filter(v => (v % 2 === 0) === ev).slice(0, 1).concat(range(base, base + 7).filter(v => (v % 2 === 0) !== ev).slice(0, n34(c) - 1)), n = vs[0];
      return Q.ask(c, { key: 'evenpick:' + k + ':' + base, m: { ev, vs }, ask: [S.WHICH_IS, ev ? P.EVEN : P.ODD], cap: `Which one is ${ev ? 'even' : 'odd'}?`, clue: L('even_clue'), why: NP(n).concat([ev ? P.EVEN : P.ODD]), whyCap: `${n} is ${ev ? 'even' : 'odd'}.`,
        cards: vs.slice().sort((a, b) => a - b).map(v => ({ id: 'n' + v, v, label: String(v), ok: v === n, html: D.num(v), says: NP(v).concat([v % 2 ? P.ODD : P.EVEN]) })) }); } },
    { id: 'eoright', label: 'Is it right: even or odd counters', make: right('eoright', { keys: c => range(c.easy ? 2 : 5, c.easy ? 10 : 20), make: (c, k) => { const n = +k, ev = n % 2 === 0 ? 'even' : 'odd', st = pairs(n);
      const claim = v => NP(n).concat([v === 'even' ? P.EVEN : P.ODD]);
      return { n: ev, wrongs: [ev === 'even' ? 'odd' : 'even'], stage: () => st, claim, cap: v => `${n} is ${v}.`, clue: L('even_clue'), why: claim(ev), whyCap: `${n} is ${ev}.`, m: { n } }; } }) },
    /* --- number lines to 1000 --- */
    { id: 'nlgap', label: 'The number that is hiding on a number line to 1000', make: c => { const k = fresh(c, (c.easy ? [100] : [100, 10]).flatMap(s => range(1, 8).map(i => s + '_' + i)), 'nlgap:'), s = +k.split('_')[0], lo = s === 100 ? 0 : 100 * (1 + c.rnd(8)), n10 = 10, gap = +k.split('_')[1] + (s === 100 ? 0 : 1), n = lo + gap * s;
      return Q.ask(c, { key: 'nlgap:' + k + ':' + lo, m: { lo, step: s, gap, n }, stage: D.nline(lo, s, n10, { gap }), ask: P.HIDING, clue: s === 100 ? L('byhund') : P.BYTENS, why: [n - s, n, n + s].flatMap(NP), whyCap: `${n - s}, ${n}, ${n + s}.`,
        cards: mcards(c, n, c.shuffle([n + s, n - s, n + 1]).concat([s === 100 ? n / 10 : n + 100]), { lo: 0, hi: 1100 }) }); } },
    { id: 'nlarrow', label: 'Where the arrow points on a number line', make: c => { const k = fresh(c, range(1, 9).flatMap(i => ['a' + i, 'b' + i]), 'nlarrow:'), lo = 100 * c.rnd(9), s = 10, i = +k.slice(1), n = lo + i * s;
      return Q.ask(c, { key: 'nlarrow:' + k + ':' + lo, m: { lo, step: s, n }, stage: D.nline(lo, s, 10, { arrow: n, labels: c.easy ? 'all' : 'ends' }), ask: L('arrow_q'), clue: L('nl_clue'), why: [S.THAT_IS].concat(NP(n)), whyCap: `That is ${n}.`,
        cards: mcards(c, n, c.shuffle([n + 10, n - 10, lo + i]).concat([lo + i * 100 <= 1000 ? lo + i * 100 : n + 1]), { lo: 0, hi: 1100 }) }); } },
    /* adding tens or hundreds on the number line: start at the dot and hop */
    { id: 'nlhop', label: 'Adding tens and hundreds on a number line', make: c => { const k = fresh(c, (c.easy ? [10] : [10, 100]).flatMap(s => range(2, 5).flatMap(j => range(0, 4).map(i => s + '_' + j + '_' + i))), 'nlhop:'), [s, j, i] = k.split('_').map(Number), lo = s === 100 ? 0 : 100 * (1 + c.rnd(8)), a = lo + i * s, b = j * s, n = a + b, eq = `${a} + ${b} =`;
      return Q.ask(c, { key: 'nlhop:' + k + ':' + lo, m: { a, b, n, step: s }, stage: D.col(D.eq(eq + ' ?'), D.nline(lo, s, 10, { from: a, hops: j, hidHops: false })), ask: NP(a).concat([S.PLUS], NP(b), [S.EQ, S.WHAT]), cap: eq + ' ?', clue: L('jumps_clue'), why: NP(a).concat([S.PLUS], NP(b), [S.EQ], NP(n)), whyCap: `${eq} ${n}.`,
        cards: mcards(c, n, c.shuffle([a + j, n + s, n - s]).concat([a + b * (s === 10 ? 10 : 0.1)].filter(Number.isInteger)), { lo: 0, hi: 1100 }) }); } },
    { id: 'nlright', label: 'Is it right: where the arrow points', make: right('nlright', { keys: c => range(1, 9), make: (c, k) => { const i = +k, lo = 100 * c.rnd(9), n = lo + i * 10, st = D.nline(lo, 10, 10, { arrow: n, labels: 'ends' });
      return Object.assign({ n, wrongs: [n + 10, n - 10, lo + i], stage: () => st, claim: that, cap: thatCap, clue: L('nl_clue'), m: { lo, n } }, thatIs(n)); } }) },
    /* --- review --- */
    /* one number shown three ways (the numeral, blocks, the chart) and another number */
    { id: 'modelodd3', label: 'Numbers to 1000 shown in different ways: which one does not belong', make: c => { const n = fresh(c, three(c), 'modelodd3:'), o = c.pick(mix3(n).slice(0, 4));
      const M = [v => D.num(v), v => blocks(v, { wide: 5 }), v => D.chart3(...digs(v))], card = (v, i) => ({ v, model: i, label: `${v}`, html: M[i](v), says: that(v) });
      return oddQ(c, { key: 'modelodd3:' + n, m: { n, odd: o }, whyCap: `This one is different. The others show ${n}.`, same: [0, 1, 2].map(i => card(n, i)), odd: card(o, c.rnd(3)) }); } },
    { id: 'sort500', label: 'Sorting numbers: less than 500 or more than 500', make: c => { const pool = c.shuffle(range(c.easy ? 100 : 400, c.easy ? 900 : 600).filter(v => v !== 500 && (c.easy || Math.abs(v - 500) <= 99))), lo = pool.filter(v => v < 500).slice(0, 3), hi = pool.filter(v => v > 500).slice(0, 3);
      const item = (v, w) => ({ id: 'n' + v, html: `<span class="hx-num">${v}</span>`, label: String(v), says: NP(v).concat([L(w)]) });
      return A.sort(c, { key: 'sort500', ask: L('sort500'), clue: L('cmp_clue'), why: L('cmp_clue'), m: { lo, hi },
        groups: { less: { word: '< 500', name: L('less500'), says: L('less500'), items: lo.map(v => item(v, 'less500')) }, more: { word: '> 500', name: L('more500'), says: L('more500'), items: hi.map(v => item(v, 'more500')) } } }); } },
    /* what comes after, before or between, across a hundred: after 399 is 400 */
    { id: 'between3', label: 'Before, after and between, to 1000', make: c => { const k = fresh(c, range(1, 9).flatMap(h => ['a', 'b', 'm'].map(w => w + h)), 'between3:'), h = +k.slice(1) * 100, w = k[0], x = w === 'a' ? h - 1 : w === 'b' ? h : h - 1, n = w === 'b' ? h - 1 : h;
      const o = { a: { stage: D.tiles([x, '?']), ask: [S.AFTER].concat(NP(x)), cap: `What comes after ${x}?`, row: [x, n] }, b: { stage: D.tiles(['?', x]), ask: [S.BEFORE].concat(NP(x)), cap: `What comes before ${x}?`, row: [n, x] },
        m: { stage: D.tiles([x, '?', x + 2]), ask: [S.BETWEEN].concat(NP(x), [S.AND], NP(x + 2)), cap: `What comes between ${x} and ${x + 2}?`, row: [x, n, x + 2] } }[w];
      return Q.ask(c, { key: 'between3:' + k, m: { n, x, how: w }, cls: 'mq-low', stage: o.stage, ask: o.ask, cap: o.cap, clue: LS('order_clue'), why: o.row.flatMap(NP), whyCap: o.row.join(', ') + '.',
        cards: mcards(c, n, w === 'b' ? [h + 99, h - 10, h + 1] : [+`${h / 100 - 1}100`, h + 1, h + 10], { lo: 0, hi: 9999 }) }); } },
    /* --- the hundred chart (numbers to 100 by ones and by tens: the step before three-digit numbers) --- */
    /* "Find the number 67": tap it on the whole chart. Hint 2 tints its row (ten squares), hint 3 rings it. */
    { id: 'hcfind', label: 'The hundred chart: finding a number to 100', make: c => { const n = fresh(c, range(1, c.easy ? 60 : 100), 'hcfind:');
      return hcTap(c, { key: 'hcfind:' + n, n, ask: [S.FIND].concat(NP(n), [L('hc_tap')]), cap: `Find the number ${n}. Tap it on the chart.`, clue: L('hc_row_clue'), band: { row: rowOf(n) }, why: NP(n), whyCap: `This is ${n}.` }); } },
    /* a square is ringed: "What is ten more than 34?" Ten more is one row down, one more the next square (at the end of a row: the start of the next row).
       Hint 2 tints the column (ten more or less) or the answer's row (one more or less); hint 3 draws the arrow from the ringed square to the answer. */
    { id: 'hcmore', label: 'The hundred chart: ten more, ten less, one more, one less', make: c => { const k = fresh(c, (c.easy ? ['tm', 'om'] : ['tm', 'tl', 'om', 'ol']).flatMap(w => range(1, 6).map(i => w + i)), 'hcmore:'), w = k.slice(0, 2), [d, word, clue] = HC_MORE[w];
      const n0 = c.pick(range(1, 100).filter(v => v + d >= 1 && v + d <= 100 && !(c.easy && rowOf(v) !== rowOf(v + d) && Math.abs(d) === 1))), n = n0 + d;
      return hcTap(c, { key: 'hcmore:' + k + ':' + n0, n, mark: n0, arrow: n0, m: { n0, d }, ask: [L('what_is'), L(word)].concat(NP(n0), [L('hc_tap')]), cap: `What is ${NEW[word]} ${n0}? Tap it on the chart.`,
        clue: L(clue), band: Math.abs(d) === 10 ? { col: colOf(n0) } : { row: rowOf(n) }, why: [S.THAT_IS].concat(NP(n)), whyCap: `${cap1(NEW[word])} ${n0} is ${n}.` }); } },
    /* counting by tens from any number: 7, 17, 27 are lit, she taps what comes next (one row down) */
    { id: 'hcby10', label: 'The hundred chart: counting by tens from any number', make: c => { const s = fresh(c, range(1, c.easy ? 40 : 70), 'hcby10:'), lit = [s, s + 10, s + 20], n = s + 30;
      return hcTap(c, { key: 'hcby10:' + s, n, lit, arrow: s + 20, m: { row: lit }, ask: [P.BYTENS].concat(...lit.map(NP), [S.NEXT, L('hc_tap')]), cap: `Count by tens: ${lit.join(', ')}. What comes next? Tap it on the chart.`,
        clue: L('hc_down'), band: { col: colOf(s) }, why: lit.concat([n]).flatMap(NP), whyCap: `${lit.join(', ')}, ${n}.` }); } },
    /* a piece of the chart with some squares blank: which number goes in the '?' square? Wrong cards are one or ten away (the one before, the one above...).
       The '?' square always has its neighbours in the piece showing, so it can be worked out. */
    { id: 'hcmiss', label: 'The hundred chart: the missing number', make: c => { const n = fresh(c, range(c.easy ? 11 : 2, c.easy ? 60 : 100), 'hcmiss:'), rows = 3, cols = c.easy ? 3 : 4;
      const r0 = Math.max(0, Math.min(10 - rows, rowOf(n) - c.rnd(rows))), c0 = Math.max(0, Math.min(10 - cols, colOf(n) - c.rnd(cols))), nb = [n - 10, n + 10].concat(rowOf(n - 1) === rowOf(n) ? [n - 1] : [], rowOf(n + 1) === rowOf(n) ? [n + 1] : []);
      const cells = range(r0, r0 + rows - 1).flatMap(r => range(c0, c0 + cols - 1).map(k => r * 10 + k + 1)), hide = c.shuffle(cells.filter(v => v !== n && !nb.includes(v))).slice(0, c.easy ? 1 : 2 + c.rnd(2)).sort((a, b) => a - b);
      return Q.ask(c, { key: 'hcmiss:' + n + ':' + r0 + c0, m: { n, r0, c0, hide }, stage: hcPiece({ r0, r1: r0 + rows - 1, c0, c1: c0 + cols - 1, hide, q: n }), ask: P.HIDING, clue: L('hc_miss_clue'),
        why: [S.THAT_IS].concat(NP(n)), whyCap: `That is ${n}.`, cards: mcards(c, n, c.shuffle([n + 1, n - 1, n + 10, n - 10]), { lo: 1, hi: 100 }) }); } },
  ];
  /* ----- makers shared by several skills of Thousand Bay ----- */
  /* the other number to compare with a: the hundreds the same and the tens differ, or the hundreds differ and the other number has the bigger tens or ones */
  function cmpOther(c, a) { const [h, t, u] = digs(a);
    for (let i = 0; i < 40; i++) { const sameH = c.rnd(2) === 0, b = sameH ? fromD(h, c.pick(range(0, 9).filter(x => x !== t)), c.pick(range(1, 9))) : fromD(c.pick(range(1, 9).filter(x => x !== h)), c.pick(range(0, 9)), c.pick(range(1, 9)));
      if (b !== a && b >= 100 && (sameH || digs(b)[1] !== t || digs(b)[2] !== u)) return b; }
    return a + 100 <= 999 ? a + 100 : a - 100; }
  function cmp3(c, id, draw) { const k = fresh(c, three(c).flatMap(n => (n % 3 === 0 ? ['g' + n] : ['s' + n])), id + ':'), big = k[0] === 'g', a = +k.slice(1), b = cmpOther(c, a), n = big ? Math.max(a, b) : Math.min(a, b);
    return Q.ask(c, { key: id + ':' + k, m: { a, b, big }, ask: big ? P.GREATER : P.SMALLER, clue: L('cmp_clue'), why: NP(n).concat([big ? P.IS_GREATER : P.IS_SMALLER]), whyCap: `${n} is ${big ? 'greater' : 'smaller'}.`,
      cards: c.shuffle([a, b]).map(v => ({ id: 'n' + v, v, label: String(v), ok: v === n, html: draw(v), says: says(v) })), wrong: () => ({ caption: NEW.cmp_clue, parts: [L('cmp_clue'), S.TRY] }) }); }
  /* three or four different numbers to order: some share their hundreds, so the tens decide (never two the same) */
  function trio(c, k) { const h = c.pick(range(1, 8)), out = new Set();
    while (out.size < k) { const hh = c.rnd(3) ? h + c.rnd(2) : c.pick(range(1, 9)), v = fromD(hh, c.rnd(10), c.rnd(10)); if (v >= 100 && v <= 999) out.add(v); }
    return [...out]; }
  function orderNums(c, id, up) { const vs = trio(c, n34(c)).sort((a, b) => (up ? a - b : b - a));
    return A.order(c, { key: id, ask: L(up ? 'order_up' : 'order_down'), clue: L('cmp_clue'), why: vs.flatMap(NP), whyCap: vs.join(', ') + '.', m: { vs, up }, items: vs.map(v => ({ num: v })) }); }
  /* ten more, ten less, a hundred more, a hundred less: only one digit changes (no carrying here) */
  function moreQ(c, id, pic) { const k = fresh(c, ['tm', 'tl', 'hm', 'hl'].filter(w => !c.easy || w[1] === 'm').flatMap(w => range(1, 6).map(i => w + i)), id + ':'), w = k.slice(0, 2);
    const ok = n => { const [h, t] = digs(n); return w === 'tm' ? t < 9 : w === 'tl' ? t > 0 : w === 'hm' ? h < 9 : h > 1; }, n0 = c.pick(three(c).filter(ok)), d = { tm: 10, tl: -10, hm: 100, hl: -100 }[w], n = n0 + d;
    const W = { tm: 'ten_more', tl: 'ten_less', hm: 'hund_more', hl: 'hund_less' }[w], mis = [n0 + Math.sign(d), n0 - d, n0 + d * 10, n0 + (Math.abs(d) === 10 ? 100 : 10) * Math.sign(d)].filter(v => v > 0 && v < 1000);
    return Q.ask(c, { key: id + ':' + k + ':' + n0, m: { n0, d, n }, stage: pic ? blocks(n0) : D.num(n0), cls: pic ? '' : 'mq-low', ask: [L('what_is'), L(W)].concat(NP(n0)), cap: `What is ${NEW[W]} ${n0}?`, clue: L('more_clue'),
      why: [S.THAT_IS].concat(NP(n)), whyCap: `${cap1(NEW[W])} ${n0} is ${n}.`, cards: mcards(c, n, mis, { lo: 1, hi: 9999 }) }); }
  /* where a counting pattern starts: by 2 or 5 within 100, by 10 a number with ones, by 100 from 0 to 500 */
  const seqStart = (c, s) => (s === 2 ? 2 * c.rnd(40) + c.rnd(2) : s === 5 ? 5 * c.rnd(15) : s === 10 ? 10 * (1 + c.rnd(60)) + c.rnd(10) : 100 * c.rnd(5) + (c.rnd(2) ? 10 * c.rnd(10) : 0));
  /* ===== Regroup Ridge: adding and subtracting within 1000, bar models, money ===== */
  const opSay = (a, sub, k, v) => NP(a).concat([sub ? S.MINUS : S.PLUS], NP(k), [S.EQ], v === '?' ? [S.WHAT] : NP(v)), opText = (a, sub, k, v) => `${a} ${sub ? '−' : '+'} ${k} = ${v}`;
  const sumWhy = (a, sub, k) => { const v = sub ? a - k : a + k; return { why: opSay(a, sub, k, v), whyCap: opText(a, sub, k, v) + '.' }; };
  /* what a child gets when the ten is not carried (each column keeps only its ones), or when every column's sum is written down whole */
  const noCarry = (a, b) => { const x = digs(a), y = digs(b); return fromD((x[0] + y[0]) % 10, (x[1] + y[1]) % 10, (x[2] + y[2]) % 10) + (x[0] + y[0] >= 10 ? 1000 : 0); };
  const glued = (a, b) => { const x = digs(a), y = digs(b); return +x.map((d, i) => String(d + y[i])).join(''); };
  /* taking the smaller digit from the bigger one in each column, and forgetting that a ten (or a hundred) was broken up */
  const smallFromBig = (a, b) => { const x = digs(a), y = digs(b); return fromD(Math.abs(x[0] - y[0]), Math.abs(x[1] - y[1]), Math.abs(x[2] - y[2])); };
  const noBorrow = (a, b) => { const x = digs(a), y = digs(b); let u = x[2] - y[2], t = x[1] - y[1]; if (u < 0) u += 10; if (t < 0) t += 10; return fromD(x[0] - y[0], t, u); };
  /* pairs 'a+b' (b may have two digits): carry = the columns that make a new ten or hundred ('' none, 'u' the ones, 't' the tens, 'ut' both) */
  const addPairs = (c, carry, max) => { const out = [];
    for (let i = 0; out.length < 40 && i < 4000; i++) { const a = 100 + c.rnd(800), b = c.rnd(3) ? 100 + c.rnd(800) : 10 + c.rnd(90), x = digs(a), y = digs(b);
      const cu = x[2] + y[2] >= 10, ct = x[1] + y[1] + (cu ? 1 : 0) >= 10; if (a + b > (max || 999) || cu !== carry.includes('u') || ct !== carry.includes('t') || x[2] === 0 || y[2] === 0) continue; out.push(a + '+' + b); }
    return out; };
  const subPairs = (c, borrow) => { const out = [];
    for (let i = 0; out.length < 40 && i < 4000; i++) { const a = 200 + c.rnd(800), b = c.rnd(3) ? 100 + c.rnd(800) : 10 + c.rnd(90), x = digs(a), y = digs(b);
      if (b >= a || a > 999) continue; const bu = x[2] < y[2], bt = x[1] - (bu ? 1 : 0) < y[1]; if (bu !== borrow.includes('u') || bt !== borrow.includes('t') || a - b < 10) continue; out.push(a + '-' + b); }
    return out; };
  const pair2 = k => k.split(/[+-]/).map(Number);
  /* a sum in columns, or above blocks: o = { pairs(c) -> ['a+b'...], sub, draw(a, b, sub, v) -> stage, mis(a, b, n) -> mistakes, clue } */
  const opQ = (id, o) => c => { const k = fresh(c, o.pairs(c), id + ':'), [a, b] = pair2(k), sub = !!o.sub, n = sub ? a - b : a + b;
    return Q.ask(c, Object.assign({ key: id + ':' + k, m: { a, b, n, sub }, stage: o.draw(a, b, sub), ask: opSay(a, sub, b, '?'), cap: opText(a, sub, b, '?'), clue: o.clue, cards: mcards(c, n, o.mis(a, b, n), { lo: 0, hi: 9999 }) }, sumWhy(a, sub, b))); };
  const opRight = (id, o) => right(id, { keys: o.pairs, make: (c, k) => { const [a, b] = pair2(k), sub = !!o.sub, n = sub ? a - b : a + b;
    return Object.assign({ n, wrongs: o.mis(a, b, n).filter(v => v !== n && v >= 0).slice(0, 3), stage: v => o.draw(a, b, sub, v), claim: v => opSay(a, sub, b, v), cap: v => opText(a, sub, b, v) + '.', clue: o.clue, m: { a, b, sub } }, sumWhy(a, sub, b)); } });
  const vertDraw = (a, b, sub, v) => D.vert(a, b, sub ? '-' : '+', v != null ? { ans: v } : {});
  const blkDraw = (a, b, sub) => D.col(D.eq(opText(a, sub, b, '?')), D.side([blocks(a), blocks(b)], 50));
  /* in your head: a three-digit number and some ones, tens or hundreds, with no new ten: put into the wrong place they make the mistakes */
  const mentalPairs = (c, sub) => { const out = []; range(0, 2).forEach(p => range(1, 9).forEach(d => { for (let i = 0; i < 3; i++) { const a = c.pick(three(c)), x = digs(a)[2 - p], k = d * [1, 10, 100][p];
    if (sub ? x >= d : x + d <= 9) out.push(a + (sub ? '-' : '+') + k); } })); return out; };
  const placeMis = (a, k, sub) => { const s = sub ? -1 : 1, p = k >= 100 ? 100 : k >= 10 ? 10 : 1, d = k / p; return [10, 100, 1].filter(q => q !== p).map(q => a + s * d * q).concat([a - s * k]); };
  const usdSay = v => [S.THAT_IS].concat(MP(v));
  SK.push(
    { id: 'addobj2', label: 'Adding two groups of things in rows of ten', make: c => { const k = fresh(c, range(11, 59).flatMap(a => range(11, 40).filter(b => a + b <= (c.easy ? 69 : 99) && a % 10 + b % 10 <= 9 && a % 10 && b % 10).map(b => a + '+' + b)), 'addobj2:'), [a, b] = pair2(k), n = a + b;
      return Q.ask(c, Object.assign({ key: 'addobj2:' + k, m: { a, b, n }, stage: D.col(D.eq(opText(a, false, b, '?')), D.two(c.pick(COUNT), a, b, { cols: 10 })), ask: S.ALL, clue: P.BYTENS, cards: mcards(c, n, [n + 10, n - 10, n + 1], { lo: 10, hi: 99 }) }, sumWhy(a, false, b))); } },
    { id: 'addblk', label: 'Adding hundreds, tens and ones with blocks', make: opQ('addblk', { pairs: c => addPairs(c, '', c.easy ? 599 : 999), draw: blkDraw, clue: L('build_clue'), mis: (a, b, n) => [n + 10, n - 10, n + 100, n - 100] }) },
    { id: 'addmental', label: 'Adding ones, tens or hundreds in your head', make: opQ('addmental', { pairs: c => mentalPairs(c, false), draw: (a, b) => D.eq(opText(a, false, b, '?')), clue: L('more_clue'), mis: (a, b) => placeMis(a, b, false) }) },
    { id: 'addvert', label: 'Adding in columns, no new ten', make: opQ('addvert', { pairs: c => addPairs(c, '', c.easy ? 599 : 999), draw: vertDraw, clue: L('build_clue'), mis: (a, b, n) => [n + 10, n - 10, n + 100, n - 100] }) },
    { id: 'addright', label: 'Is it right: adding in columns', make: opRight('addright', { pairs: c => addPairs(c, '', 999), draw: vertDraw, clue: L('build_clue'), mis: (a, b, n) => [n + 10, n - 10, n + 100] }) },
    /* ten ones make a ten: 2 hundreds, 3 tens and 14 ones is 244 */
    { id: 'trade', label: 'Ten ones make a ten: what number is it', make: c => { const k = fresh(c, range(1, 8).flatMap(h => range(0, 8).flatMap(t => range(10, c.easy ? 13 : 18).map(u => `${h}_${t}_${u}`))), 'trade:'), [hh, t, u] = k.split('_').map(Number), n = hh * 100 + t * 10 + u;
      return Q.ask(c, { key: 'trade:' + k, m: { n }, stage: D.blocks3(hh, t, u), ask: LS('hm'), clue: L('ten_ones'), why: [L('ten_ones'), S.THAT_IS].concat(NP(n)), whyCap: `Ten ones make one ten. That is ${n}.`, cards: mcards(c, n, [n - 10, +`${hh}${t}${u}`, n + 10], { lo: 100, hi: 9999 }) }); } },
    { id: 'addrblk', label: 'Adding with blocks: ten ones make a ten', make: opQ('addrblk', { pairs: c => addPairs(c, 'u', c.easy ? 599 : 999), draw: blkDraw, clue: L('ten_ones'), mis: (a, b, n) => [noCarry(a, b), glued(a, b), n + 10] }) },
    { id: 'addr', label: 'Adding in columns with a new ten or hundred', make: opQ('addr', { pairs: c => (c.easy ? addPairs(c, 'u') : addPairs(c, 'u').concat(addPairs(c, 't'), addPairs(c, 'ut'))), draw: vertDraw, clue: L('carry_clue'), mis: (a, b, n) => [noCarry(a, b), glued(a, b), n + 10, n - 10] }) },
    { id: 'addrright', label: 'Is it right: adding with a new ten', make: opRight('addrright', { pairs: c => addPairs(c, 'u').concat(c.easy ? [] : addPairs(c, 't')), draw: vertDraw, clue: L('carry_clue'), mis: (a, b, n) => [noCarry(a, b), n + 10, n - 10] }) },
    /* --- taking away --- */
    { id: 'subobj2', label: 'Taking away things in rows of ten', make: c => { const k = fresh(c, range(c.easy ? 25 : 35, c.easy ? 59 : 99).flatMap(a => range(11, 49).filter(b => b < a - 9 && b % 10 <= a % 10 && b % 10 && (a - b) % 10).map(b => a + '-' + b)), 'subobj2:'), [a, b] = pair2(k), n = a - b;
      return Q.ask(c, Object.assign({ key: 'subobj2:' + k, m: { a, b, n }, stage: D.col(D.eq(opText(a, true, b, '?')), D.group(c.pick(COUNT), a, { cols: 10, x: b })), ask: S.LEFT, clue: LS('sub_clue'), cards: mcards(c, n, [n + 10, n - 10, n + 1, n - 1], { lo: 1, hi: 99 }) }, sumWhy(a, true, b))); } },
    { id: 'subblk', label: 'Taking away hundreds, tens and ones with blocks', make: c => { const k = fresh(c, subPairs(c, ''), 'subblk:'), [a, b] = pair2(k), n = a - b, x = digs(a), y = digs(b);
      return Q.ask(c, Object.assign({ key: 'subblk:' + k, m: { a, b, n }, stage: D.col(D.eq(opText(a, true, b, '?')), D.blocks3(x[0], x[1], x[2], { x: { h: y[0], t: y[1], u: y[2] } })), ask: opSay(a, true, b, '?'), cap: opText(a, true, b, '?'), clue: LS('sub_clue'), cards: mcards(c, n, [a + b, n + 10, n - 10, n + 100].filter(v => v < 10000), { lo: 0 }) }, sumWhy(a, true, b))); } },
    { id: 'submental', label: 'Taking away ones, tens or hundreds in your head', make: opQ('submental', { sub: true, pairs: c => mentalPairs(c, true), draw: (a, b) => D.eq(opText(a, true, b, '?')), clue: L('more_clue'), mis: (a, b) => placeMis(a, b, true).filter(v => v >= 0) }) },
    { id: 'subvert', label: 'Taking away in columns, no ten to break', make: opQ('subvert', { sub: true, pairs: c => subPairs(c, ''), draw: vertDraw, clue: L('build_clue'), mis: (a, b, n) => [a + b, n + 10, n - 10, n + 100].filter(v => v < 10000) }) },
    /* a ten broken into ten ones, then some taken away */
    { id: 'subrblk', label: 'Taking away with blocks: break a ten', make: c => { const k = fresh(c, subPairs(c, 'u'), 'subrblk:'), [a, b] = pair2(k), n = a - b, x = digs(a), y = digs(b);
      return Q.ask(c, Object.assign({ key: 'subrblk:' + k, m: { a, b, n }, stage: D.col(D.eq(opText(a, true, b, '?')), D.blocks3(x[0], x[1] - 1, x[2] + 10, { x: { h: y[0], t: y[1], u: y[2] } })), ask: opSay(a, true, b, '?'), cap: opText(a, true, b, '?'), clue: L('borrow_clue'),
        cards: mcards(c, n, [smallFromBig(a, b), noBorrow(a, b), n + 10], { lo: 0 }) }, sumWhy(a, true, b))); } },
    { id: 'subr', label: 'Taking away in columns, breaking a ten or a hundred', make: opQ('subr', { sub: true, pairs: c => (c.easy ? subPairs(c, 'u') : subPairs(c, 'u').concat(subPairs(c, 't'), subPairs(c, 'ut'))), draw: vertDraw, clue: L('borrow_clue'), mis: (a, b, n) => [smallFromBig(a, b), noBorrow(a, b), n + 10, n - 10] }) },
    { id: 'subrright', label: 'Is it right: taking away, breaking a ten', make: opRight('subrright', { sub: true, pairs: c => subPairs(c, 'u').concat(c.easy ? [] : subPairs(c, 't')), draw: vertDraw, clue: L('borrow_clue'), mis: (a, b, n) => [smallFromBig(a, b), noBorrow(a, b), n + 10] }) },
    /* the number that is missing: ? + 127 = 352 (take away to find it) */
    { id: 'missadd', label: 'The missing number in a sum to 1000', make: c => { const k = fresh(c, subPairs(c, '').concat(c.easy ? [] : subPairs(c, 'u')), 'missadd:'), [w, b] = pair2(k), n = w - b, f = c.rnd(2);
      const eq = f ? `? + ${b} = ${w}` : `${b} + ? = ${w}`, ask = f ? [S.WHAT, S.PLUS].concat(NP(b), [S.EQ], NP(w)) : NP(b).concat([S.PLUS, S.WHAT, S.EQ], NP(w));
      return Q.ask(c, { key: 'missadd:' + k, m: { w, b, n }, cls: 'mq-low', stage: D.eq(eq), ask, cap: eq, clue: P.CLUE_PART, why: NP(n).concat([S.PLUS], NP(b), [S.EQ], NP(w)), whyCap: `${n} + ${b} = ${w}.`, cards: mcards(c, n, [w + b, smallFromBig(w, b), n + 10, n - 10].filter(v => v < 10000), { lo: 0 }) }); } },
    /* --- bar models with big numbers --- */
    { id: 'bar3w', label: 'Bar models to 1000: the whole', make: c => bar3Q(c, 'bar3w', true) },
    { id: 'bar3p', label: 'Bar models to 1000: the missing part', make: c => bar3Q(c, 'bar3p', false) },
    /* a sum or a take-away, and the bar model that shows it: the wrong ones put the whole as a part, or a number that is not in the sum */
    { id: 'bar3show', label: 'Which bar model shows the sum', make: c => { const k = fresh(c, range(c.easy ? 20 : 30, c.easy ? 60 : 99).flatMap(x => (c.easy ? ['+'] : ['+', '-']).map(s => x * 10 + s)), 'bar3show:'), w = parseInt(k, 10), sub = k.endsWith('-'), a = barPart(c, w), b = w - a;
      const good = sub ? [w, a, '?'] : ['?', a, b], bad = sub ? [['?', w, a], [w, '?', b + 10], [w + a, a, '?']] : [[a, '?', b], ['?', a, b + 100], ['?', w, b]];
      const list = [good].concat(c.shuffle(bad).slice(0, n34(c) - 1));
      return Q.ask(c, { key: 'bar3show:' + k, m: { w, a, b, sub }, cls: 'mq-low', stage: D.eq(sub ? `${w} − ${a} = ?` : `${a} + ${b} = ?`), ask: [S.SHOWS].concat(sub ? NP(w).concat([S.MINUS], NP(a)) : NP(a).concat([S.PLUS], NP(b))), cap: `Which one shows ${sub ? `${w} − ${a}` : `${a} + ${b}`}?`,
        clue: sub ? P.CLUE_PART : P.CLUE_ALL, why: sub ? [P.WHOLE].concat(NP(w), [P.ONEPART], NP(a)) : [P.PARTS].concat(NP(a), [S.AND], NP(b)), whyCap: sub ? `The whole is ${w}. One part is ${a}.` : `The parts are ${a} and ${b}.`,
        cards: c.shuffle(list.map((L3, i) => ({ id: 'b' + i, label: L3.join(' '), ok: i === 0, html: D.bar3(a, b, L3), says: [P.CLUE_ALL] }))) }); } },
    { id: 'bar3right', label: 'Is it right: a bar model to 1000', make: right('bar3right', { keys: c => range(c.easy ? 20 : 30, c.easy ? 60 : 99).map(x => x * 10 + (c.easy ? 0 : 5)), make: (c, k) => { const w = +k, a = barPart(c, w), b = w - a;
      return { n: w, wrongs: [noCarry(a, b), w + 10, w - 10].filter(v => v !== w && v > Math.max(a, b)), stage: v => D.bar3(a, b, [v, a, b]), claim: v => NP(a).concat([S.AND], NP(b), [S.MAKE], NP(v)), cap: v => `${a} and ${b} make ${v}.`, clue: P.CLUE_ALL, why: NP(a).concat([S.AND], NP(b), [S.MAKE], NP(w)), whyCap: `${a} and ${b} make ${w}.`, m: { a, b } }; } }) },
    { id: 'bcmore', label: 'Bar models: how many more', make: c => bcQ(c, 'bcmore', 'more') },
    { id: 'bcless', label: 'Bar models: how many fewer', make: c => bcQ(c, 'bcless', 'less') },
    { id: 'bctop', label: 'Bar models: the bigger amount', make: c => bcQ(c, 'bctop', 'top') },
    { id: 'bcright', label: 'Is it right: how many more', make: right('bcright', { keys: c => range(c.easy ? 20 : 30, c.easy ? 60 : 99).map(x => x * 10), make: (c, k) => { const a = +k, b = a - barDiff(c, a), d = a - b;
      return { n: d, wrongs: [a + b, d + 10, d - 10].filter(v => v > 0 && v !== d && v < 10000), stage: v => D.bars3(a, b, [a, b, v]), claim: v => NP(v).concat([P.MORE_IS]), cap: v => `${v} more.`, clue: P.CLUE_CMP, why: NP(d).concat([P.MORE_IS]), whyCap: `${d} more.`, m: { a, b } }; } }) },
    /* --- money --- */
    { id: 'bills', label: 'Counting dollar bills', make: c => { const v = fresh(c, Object.keys(WALLET).map(Number).filter(x => !c.easy || x <= 20), 'bills:'), list = c.pick(WALLET[v]);
      return Q.ask(c, { key: 'bills:' + v, m: { v, bills: list }, stage: D.money(list, []), ask: P.HM_MONEY, clue: L('dollars_clue'), why: MP(v * 100), whyCap: `${v} dollars.`, cards: mcards(c, v, [list.length, v + 1, v - 1, v + 5, v - 5], { lo: 1, hi: 99, fmt: x => '$' + x, say: x => usdSay(x * 100) }) }); } },
    { id: 'dolcent', label: 'Counting dollars and cents', make: c => { const v = fresh(c, purses2(c), 'dolcent:'), [bl, co] = purse2(v), d = Math.floor(v / 100), ce = v % 100;
      return Q.ask(c, { key: 'dolcent:' + v, m: { v, bills: bl, coins: co }, stage: D.money(bl, co), ask: P.HM_MONEY, clue: L('dollars_clue'), why: MP(v), whyCap: usd(v) + '.',
        cards: mcards(c, v, [d * 100 + co.length, ce * 100 + d, v + 10, v - 10, v + 100], { lo: 1, hi: 9999, fmt: usd, say: usdSay }) }); } },
    /* the same amount in cents and in dollars and cents: 345¢ is $3.45 (not $34.50) */
    { id: 'centsdol', label: 'Cents and dollars: the same amount', make: c => { const v = fresh(c, range(c.easy ? 101 : 105, c.easy ? 499 : 999).filter(x => x % 10 && Math.floor(x / 10) % 10 && x % 10 !== Math.floor(x / 10) % 10), 'centsdol:'), [hh, t, u] = digs(v);
      return Q.ask(c, { key: 'centsdol:' + v, m: { v }, cls: 'mq-low', stage: D.num(v + '¢'), ask: [S.THAT_IS].concat(NP(v), [R('nw_cents', 'cents'), L('same_amt')]), cap: `${v}¢. Which one is the same amount?`, clue: L('dollars_clue'), why: MP(v), whyCap: `${v}¢ is ${usd(v)}.`,
        cards: mcards(c, v, [v * 10, fromD(hh, u, t), hh * 1000 + t * 10 + u], { lo: 1, hi: 99999, fmt: usd, say: usdSay }) }); } },
    { id: 'moneyright', label: 'Is it right: dollars and cents', make: right('moneyright', { keys: purses2, make: (c, k) => { const v = +k, [bl, co] = purse2(v), st = D.money(bl, co);
      return { n: v, wrongs: [v + 10, v - 10, Math.floor(v / 100) * 100 + co.length, v + 100].filter(x => x > 0 && x !== v), stage: () => st, claim: usdSay, cap: x => `That is ${usd(x)}.`, clue: L('dollars_clue'), why: MP(v), whyCap: usd(v) + '.', m: { bills: bl, coins: co } }; } }) },
    { id: 'moneymore', label: 'Which money is worth more', make: c => { const all = purses2(c), v = fresh(c, all, 'moneymore:'), o = c.pick(all.filter(x => x !== v && Math.abs(x - v) <= 300 && x % 100 !== v % 100)), big = Math.max(v, o);
      return Q.ask(c, { key: 'moneymore:' + v, m: { v, o }, ask: S.WHICH_MORE, clue: L('dollars_clue'), why: MP(big).concat([S.IS_MORE]), whyCap: `${usd(big)} is more.`,
        cards: c.shuffle([v, o]).map(x => { const [bl, co] = purse2(x); return { id: 'c' + x, v: x, label: usd(x), ok: x === big, html: D.money(bl, co), says: usdSay(x) }; }) }); } },
    { id: 'pricecmp', label: 'Which price is the most', make: c => { const k = fresh(c, range(1, 9).flatMap(d => range(1, 4).map(i => d + '_' + i)), 'pricecmp:'), d = +k.split('_')[0], vs = priceSet(c, d, n34(c)), big = Math.max(...vs);
      return Q.ask(c, { key: 'pricecmp:' + k + ':' + vs.join('_'), m: { vs }, ask: L('costs_most'), clue: L('dollars_clue'), why: MP(big).concat([S.IS_MORE]), whyCap: `${usd(big)} is the most.`,
        cards: vs.slice().sort((a, b) => a - b).map(x => ({ id: 'c' + x, v: x, label: usd(x), ok: x === big, html: D.num(usd(x)), says: usdSay(x) })) }); } },
    { id: 'ordermoney', label: 'Putting prices in order', make: c => { const vs = priceSet(c, 1 + c.rnd(8), n34(c)).sort((a, b) => a - b);
      return A.order(c, { key: 'ordermoney', ask: L('order_up'), clue: L('dollars_clue'), why: L('dollars_clue'), m: { vs }, items: vs.map(x => ({ id: 'c' + x, v: x, html: `<span class="hx-num">${usd(x)}</span>`, label: usd(x), says: usdSay(x) })) }); } },
    { id: 'buy2d', label: 'A story with prices in dollars and cents', make: c => { const n = fresh(c, range(c.easy ? 2 : 3, c.easy ? 5 : 9).flatMap(d => [25, 50, 75, 40, 90].map(x => d * 100 + x)), 'buy2d:'), x = 100 * (1 + c.rnd(Math.floor(n / 100) - 1)) + 5 * c.rnd(n % 100 / 5 + 1), y = n - x, pics = c.shuffle(SNACKS);
      return Q.ask(c, { key: 'buy2d:' + n, m: { x, y, n }, stage: priced([[pics[0], x], [pics[1], y]]), ask: [P.FIRST].concat(MP(x), [P.SECOND], MP(y), [P.TOTAL]), cap: `The first one costs ${usd(x)}. The second one costs ${usd(y)}. How much in all?`, clue: L('dollars_clue'), why: MP(n), whyCap: usd(n) + '.',
        cards: mcards(c, n, [n - 100, n + 100, n - 10, n + 10], { lo: 1, hi: 9999, fmt: usd, say: usdSay }) }); } },
    /* --- review --- */
    /* "I paid ten dollars. It costs six dollars twenty-five cents. Give me my change." */
    { id: 'change', label: 'A story: the change from a bill', make: c => { const k = fresh(c, (c.easy ? [5, 10] : [5, 10, 20]).flatMap(p => range(1, p - 1).flatMap(d => (c.easy ? [0] : [0, 25, 50, 75]).map(ce => p + '_' + (d * 100 + ce)))), 'change:'), [p, cost] = k.split('_').map(Number), n = p * 100 - cost;
      return Q.ask(c, { key: 'change:' + k, m: { paid: p * 100, cost, n }, stage: D.side([D.money([p], []), priced([[c.pick(SNACKS), cost]])], 40), ask: [P.PAID].concat(MP(p * 100), [P.COSTS], MP(cost), [P.CHANGE]), cap: `I paid $${p}. It costs ${usd(cost)}. Give me my change.`, clue: P.CLUE_PART, why: MP(n), whyCap: usd(n) + '.',
        cards: mcards(c, n, [p * 100 + cost, n + 100, n - 100, n + 50].filter(v => v > 0), { lo: 1, hi: 9999, fmt: usd, say: usdSay }) }); } },
    /* three sums worth the same, and one that is ten or a hundred off */
    { id: 'addsubodd', label: 'Sums to 1000: which one does not belong', make: c => { const n = fresh(c, range(c.easy ? 20 : 25, c.easy ? 60 : 89).map(x => x * 10 + (c.easy ? 0 : 3)), 'addsubodd:'), card = e => ({ v: e.v, label: e.t, html: D.eqc(e.t), says: [S.THAT_IS].concat(NP(e.v)) });
      const mk = (v, i) => { const sub = i % 2 === 1, k = 10 * (2 + c.rnd(15)) + (sub ? 0 : c.rnd(10)); return sub ? { v, t: `${v + k} − ${k}` } : { v, t: `${v - k} + ${k}` }; };
      const same3 = [0, 1, 2].map(i => mk(n, i)), odd = mk(n + c.pick([10, -10, 100]), c.rnd(2));
      return oddQ(c, { key: 'addsubodd:' + n, m: { n, odd: odd.v }, whyCap: `This one is different. The others make ${n}.`, same: same3.map(card), odd: card(odd) }); } },
    { id: 'missnum3', label: 'The missing tens or hundreds', make: c => { const k = fresh(c, three(c).flatMap(a => ['t', 'h'].filter(w => digs(a)[w === 't' ? 1 : 0] < 9).map(w => w + a)), 'missnum3:'), w0 = k[0], a = +k.slice(1), p = w0 === 't' ? 10 : 100, d = (1 + c.rnd(9 - digs(a)[w0 === 't' ? 1 : 0])) * p, w = a + d;
      return Q.ask(c, { key: 'missnum3:' + k, m: { a, w, n: d }, cls: 'mq-low', stage: D.eq(`${a} + ? = ${w}`), ask: NP(a).concat([S.PLUS, S.WHAT, S.EQ], NP(w)), cap: `${a} + ? = ${w}`, clue: L('more_clue'), why: NP(a).concat([S.PLUS], NP(d), [S.EQ], NP(w)), whyCap: `${a} + ${d} = ${w}.`,
        cards: mcards(c, d, [d / p, w, d * 10, a + w].filter(v => v < 10000 && v !== d), { lo: 1 }) }); } },
  );
  /* a bar model with big numbers: each part is at least a fifth of the whole, so both are wide enough to write on */
  function barPart(c, w) { const lo = Math.ceil(w / 5 / 10), hi = Math.floor(w * 4 / 5 / 10); return 10 * c.pick(range(lo, hi)) + (w % 10 ? c.rnd(w % 10 + 1) : 0); }
  function barDiff(c, a) { return Math.max(10, Math.round(a * (0.2 + 0.04 * c.rnd(10)) / 10) * 10); }
  function bar3Q(c, id, whole) { const w = fresh(c, range(c.easy ? 20 : 25, c.easy ? 60 : 99).map(x => x * 10 + (c.easy ? 0 : 5)), id + ':'), a = barPart(c, w), b = w - a;
    return Q.ask(c, Object.assign({ key: id + ':' + w, m: { w, a, b, whole }, why: NP(a).concat([S.AND], NP(b), [S.MAKE], NP(w)), whyCap: `${a} and ${b} make ${w}.` }, whole
      ? { stage: D.bar3(a, b, ['?', a, b]), ask: [P.PARTS].concat(NP(a), [S.AND], NP(b), [P.ALL]), cap: `The parts are ${a} and ${b}. How many in all?`, clue: P.CLUE_ALL, cards: mcards(c, w, [noCarry(a, b), w + 10, w - 10, w + 100].filter(v => v !== w), { lo: 1 }) }
      : { stage: D.bar3(a, b, [w, a, '?']), ask: [P.WHOLE].concat(NP(w), [P.ONEPART], NP(a), [P.MISSING]), cap: `The whole is ${w}. One part is ${a}. What is the missing part?`, clue: P.CLUE_PART, cards: mcards(c, b, [w + a, smallFromBig(w, a), b + 10, b - 10].filter(v => v < 10000), { lo: 1 }) })); }
  /* two bars: the top bar a, the bottom bar b; how many more, how many fewer, or the top bar from the bottom bar and the difference */
  function bcQ(c, id, what) { const a = fresh(c, range(c.easy ? 20 : 30, c.easy ? 60 : 99).map(x => x * 10 + (c.easy || what === 'top' ? 0 : 5)), id + ':'), d = barDiff(c, a), b = a - d;
    if (what === 'top') return Q.ask(c, { key: id + ':' + a, m: { a, b, d }, stage: D.bars3(a, b, ['?', b, d]), ask: [P.BOTTOM].concat(NP(b), [P.TOP], NP(d), [P.MORE_IS, L('top_q')]), cap: `The bottom bar is ${b}. The top bar is ${d} more. How long is the top bar?`, clue: P.CLUE_ALL,
      why: NP(b).concat([S.PLUS], NP(d), [S.EQ], NP(a)), whyCap: `${b} + ${d} = ${a}.`, cards: mcards(c, a, [b - d, a + 10, a - 10, noCarry(b, d)].filter(v => v > 0 && v !== a), { lo: 1 }) });
    return Q.ask(c, { key: id + ':' + a, m: { a, b, d }, stage: D.bars3(a, b, [a, b, '?']), ask: [P.TOP].concat(NP(a), [P.BOTTOM], NP(b), [what === 'more' ? P.MORE : L('hm_fewer')]), cap: `The top bar is ${a}. The bottom bar is ${b}. How many ${what === 'more' ? 'more is the top bar' : 'fewer is the bottom bar'}?`, clue: P.CLUE_CMP,
      why: NP(a).concat([S.MINUS], NP(b), [S.EQ], NP(d)), whyCap: `${a} − ${b} = ${d}.`, cards: mcards(c, d, [a + b, smallFromBig(a, b), d + 10, d - 10].filter(v => v > 0 && v !== d && v < 10000), { lo: 1 }) }); }
  /* bills that make whole dollars, biggest first (to 40 dollars, two to five bills of two or three kinds) */
  const WALLET = (() => { const out = {}; for (let t = 0; t <= 3; t++) for (let f = 0; f <= 1; f++) for (let o = 0; o <= 4; o++) { const k = t + f + o, v = 10 * t + 5 * f + o;
    if (k >= 2 && k <= 5 && [t, f, o].filter(Boolean).length >= 2 && v <= 40) (out[v] = out[v] || []).push([].concat(Array(t).fill(10), Array(f).fill(5), Array(o).fill(1))); } return out; })();
  /* an amount in dollars and cents: up to five bills, then up to six coins, biggest first */
  function purses2(c) { return range(1, c.easy ? 6 : 15).flatMap(d => (c.easy ? [35, 45, 60, 75, 85, 30] : [36, 45, 60, 75, 85, 41, 52, 30]).map(ce => d * 100 + ce)); }
  function purse2(v) { const d = Math.floor(v / 100), ce = v % 100, bl = d >= 10 ? [10].concat(d - 10 >= 5 ? [5] : [], Array((d - 10) % 5).fill(1)) : d >= 5 ? [5].concat(Array(d - 5).fill(1)) : Array(d).fill(1);
    const co = []; let r = ce; [['quarter', 25], ['dime', 10], ['nickel', 5], ['penny', 1]].forEach(([k, x]) => { while (r >= x) { co.push(k); r -= x; } });
    return [bl, co]; }
  /* prices with the same dollars or one more, where the cents decide: $4.09 and $4.90 */
  function priceSet(c, d, k) { const out = new Set([d * 100 + 9 + 10 * c.rnd(2), d * 100 + 90 + c.rnd(2)]); while (out.size < k) out.add((d + c.rnd(2)) * 100 + 5 * (1 + c.rnd(19))); return [...out].slice(0, k); }
  /* painted things with a price tag in dollars and cents */
  const priced = list => D.svg(list.map(([id, v], i) => `<g class="mq-priced" data-c="${v}">${D.ob(id, i * 220 + 6, 4, 120)}<path d="M${i * 220 + 96} 96h88l16 20-16 20h-88z" fill="#fff3b0" stroke="#3b2f63" stroke-width="3" stroke-linejoin="round"/>${D.txt(i * 220 + 142, 126, usd(v), 26)}</g>`).join(''), list.length * 220 - 10, 142);
  /* ===== Times Table Grove: equal groups, arrays, the tables of 2, 3, 4, 5 and 10, sharing and grouping, fractions ===== */
  const X = (a, b) => `${a} × ${b}`, DV = (a, b) => `${a} ÷ ${b}`;
  const mulSay = (a, b, v) => NP(a).concat([P.TIMES], NP(b), [S.EQ], v === '?' ? [S.WHAT] : NP(v)), divSay = (a, b, v) => NP(a).concat([P.DIVIDED], NP(b), [S.EQ], v === '?' ? [S.WHAT] : NP(v));
  const mulWhy = (a, b) => ({ why: mulSay(a, b, a * b), whyCap: `${X(a, b)} = ${a * b}.` }), divWhy = (n, k) => ({ why: divSay(n, k, n / k), whyCap: `${DV(n, k)} = ${n / k}.` });
  /* facts g groups of k, k from the tables asked; g from 2 to 10 (to 5 when easy) */
  const facts = (c, T) => T.flatMap(k => range(2, c.easy ? 5 : 10).map(g => g + 'x' + k));
  const gk = s => s.split('x').map(Number);
  /* the mistakes of a times fact: added instead, one group too many or too few, the next fact */
  const mulMis = (g, k) => [g + k, g * k + k, g * k - k, g * (k + 1), g * k + 1].filter(v => v > 0 && v !== g * k);
  const divMis = (n, k) => [n - k, k, n / k + 1, n / k - 1, n].filter(v => v > 0 && v !== n / k);
  const FW = { 2: [P.HALF, P.HALVES, 'half', 'halves'], 3: [P.THIRD, P.THIRDS, 'third', 'thirds'], 4: [P.QUARTER, QUARTERS, 'quarter', 'quarters'] };
  const fracSay = (n, d) => NP(n).concat([FW[d][n === 1 ? 0 : 1]]), fracT = (n, d) => `${NUMW[n]} ${FW[d][n === 1 ? 2 : 3]}`;
  const NUMW = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight'];
  const fcard = (n, d, ok, html) => ({ id: `f${n}_${d}`, v: n / d, label: `${n}/${d}`, ok, html: html || D.frac(n, d), says: FW[d] ? [S.THAT_IS].concat(fracSay(n, d)) : [L('frac_clue')] });
  const grpQ = (id, T, plate) => c => { const k = fresh(c, facts(c, T), id + ':'), [g, kk] = gk(k), n = g * kk;
    return Q.ask(c, Object.assign({ key: id + ':' + k, m: { g, k: kk, n }, stage: D.groups(c.pick(SMALL), kk, g, { cols: g > 6 ? 5 : g > 4 ? 3 : g }), ask: NP(g).concat([L('groups_of')], NP(kk), [S.ALL]), cap: `${g} groups of ${kk}. How many in all?`, clue: P.GROUPS_CLUE,
      cards: mcards(c, n, mulMis(g, kk), { lo: 1, hi: 200 }) }, mulWhy(g, kk))); };
  const arrQ = (id, T) => c => { const k = fresh(c, facts(c, T).filter(s => gk(s)[0] <= 6), id + ':'), [r, cc] = gk(k), n = r * cc;
    return Q.ask(c, Object.assign({ key: id + ':' + k, m: { r, c: cc, n }, stage: D.arr(r, cc, { pic: c.pick(SMALL) }), ask: NP(r).concat([P.ROWSOF], NP(cc), [S.ALL]), cap: `${r} rows of ${cc}. How many in all?`, clue: P.ROWS_CLUE,
      cards: mcards(c, n, mulMis(r, cc), { lo: 1, hi: 200 }) }, mulWhy(r, cc))); };
  const timesQ = (id, T) => c => { const k = fresh(c, facts(c, T).concat(c.easy ? [] : facts(c, T).map(s => s.split('x').reverse().join('x'))), id + ':'), [a, b] = gk(k), n = a * b;
    return Q.ask(c, Object.assign({ key: id + ':' + k, m: { a, b, n }, cls: 'mq-low', stage: D.eq(`${X(a, b)} = ?`), ask: mulSay(a, b, '?'), cap: `${X(a, b)} = ?`, clue: P.GROUPS_CLUE, cards: mcards(c, n, mulMis(a, b), { lo: 1, hi: 200 }) }, mulWhy(a, b))); };
  const mulRight = (id, T) => right(id, { keys: c => facts(c, T), make: (c, k) => { const [a, b] = gk(k), n = a * b;
    return Object.assign({ n, wrongs: mulMis(a, b).slice(0, 3), stage: v => D.eq(`${X(a, b)} = ${v}`), claim: v => mulSay(a, b, v), cap: v => `${X(a, b)} = ${v}.`, clue: P.GROUPS_CLUE, m: { a, b } }, mulWhy(a, b)); } });
  /* sharing: n things and g plates, how many on each plate */
  const shareKeys = (c, T) => facts(c, T).map(s => { const [g, k] = gk(s); return g * k + '/' + g; });
  SK.push(
    /* --- equal groups --- */
    { id: 'grpall', label: 'Equal groups: how many in all', make: grpQ('grpall', [2, 3, 4, 5]) },
    { id: 'grpn', label: 'Equal groups: how many groups, how many in each', make: c => { const k = fresh(c, facts(c, [2, 3, 4, 5]).flatMap(s => ['g' + s, 'k' + s]).filter(s => { const [g, kk] = gk(s.slice(1)); return g !== kk; }), 'grpn:'), w = k[0], [g, kk] = gk(k.slice(1)), n = g * kk, want = w === 'g' ? g : kk;
      return Q.ask(c, { key: 'grpn:' + k, m: { g, k: kk, n, what: w }, stage: D.groups(c.pick(SMALL), kk, g, { cols: g > 6 ? 5 : g > 4 ? 3 : g }), ask: L(w === 'g' ? 'hm_groups' : 'in_each'), clue: P.GROUPS_CLUE, why: NP(g).concat([L('groups_of')], NP(kk)), whyCap: `${g} groups of ${kk}.`,
        cards: mcards(c, want, [w === 'g' ? kk : g, n, want + 1, want - 1].filter(v => v > 0), { lo: 1, hi: 200 }) }); } },
    /* which picture shows 3 groups of 4: not 4 groups of 3, and not groups that are not equal */
    { id: 'grpshow', label: 'Which picture shows equal groups', make: c => { const k = fresh(c, facts(c, [2, 3, 4, 5]).filter(s => { const [g, kk] = gk(s); return g !== kk && g <= 6 && kk >= 3; }), 'grpshow:'), [g, kk] = gk(k), pic = c.pick(SMALL);
      const uneven = range(0, g - 1).map(i => kk + (i === 0 ? 1 : i === 1 ? -1 : 0)), list = [['ok', kk, g], ['swap', g, kk], ['uneven', uneven, g], ['more', kk + 1, g]].slice(0, n34(c));
      return Q.ask(c, { key: 'grpshow:' + k, m: { g, k: kk }, cls: 'mq-low', stage: D.eq(`${g} groups of ${kk}`), ask: [S.SHOWS].concat(NP(g), [L('groups_of')], NP(kk)), cap: `Which one shows ${g} groups of ${kk}?`, clue: P.GROUPS_CLUE, why: NP(g).concat([L('groups_of')], NP(kk)), whyCap: `${g} groups of ${kk}.`,
        cards: c.shuffle(list.map(([id, a, b]) => ({ id, label: id, ok: id === 'ok', html: D.groups(pic, a, b, { cols: 3 }), says: [P.GROUPS_CLUE] }))) }); } },
    { id: 'grpright', label: 'Is it right: equal groups', make: right('grpright', { keys: c => facts(c, [2, 3, 4, 5]).filter(s => { const [g, kk] = gk(s); return g !== kk; }), make: (c, k) => { const [g, kk] = gk(k), st = D.groups(c.pick(SMALL), kk, g, { cols: g > 6 ? 5 : g > 4 ? 3 : g });
      const claim = v => { const [a, b] = gk(v); return NP(a).concat([L('groups_of')], NP(b)); };
      return { n: k, wrongs: [kk + 'x' + g], stage: () => st, claim, cap: v => { const [a, b] = gk(v); return `${a} groups of ${b}.`; }, clue: P.GROUPS_CLUE, why: claim(k), whyCap: `${g} groups of ${kk}.`, m: { g, k: kk } }; } }) },
    /* --- arrays --- */
    { id: 'arrall', label: 'Arrays: how many in all', make: arrQ('arrall', [2, 3, 4, 5]) },
    { id: 'arrmul', label: 'Arrays: which times sentence matches', make: c => { const k = fresh(c, facts(c, [2, 3, 4, 5]).filter(s => { const [r, cc] = gk(s); return r <= 6 && r !== cc; }), 'arrmul:'), [r, cc] = gk(k);
      const list = [['ok', X(r, cc), mulSay(r, cc, '?').slice(0, -2)], ['plus', `${r} + ${cc}`, NP(r).concat([S.PLUS], NP(cc))], ['more', X(r, cc + 1), NP(r).concat([P.TIMES], NP(cc + 1))], ['less', X(r - 1, cc), NP(r - 1).concat([P.TIMES], NP(cc))]].slice(0, n34(c));
      return Q.ask(c, Object.assign({ key: 'arrmul:' + k, m: { r, c: cc }, stage: D.arr(r, cc), ask: L('match_q'), clue: P.ROWS_CLUE, cards: c.shuffle(list.map(([id, t, s]) => ({ id, label: t, ok: id === 'ok', html: D.eqc(t), says: s }))) }, mulWhy(r, cc))); } },
    { id: 'arrright', label: 'Is it right: rows of', make: right('arrright', { keys: c => facts(c, [2, 3, 4, 5]).filter(s => { const [r, cc] = gk(s); return r <= 6 && r !== cc; }), make: (c, k) => { const [r, cc] = gk(k), st = D.arr(r, cc);
      const claim = v => { const [a, b] = gk(v); return NP(a).concat([P.ROWSOF], NP(b)); };
      return { n: k, wrongs: [cc + 'x' + r, r + 'x' + (cc + 1)].filter(v => gk(v)[0] <= 10), stage: () => st, claim, cap: v => { const [a, b] = gk(v); return `${a} rows of ${b}.`; }, clue: P.ROWS_CLUE, why: claim(k), whyCap: `${r} rows of ${cc}.`, m: { r, c: cc } }; } }) },
    /* --- the tables of 2, 5 and 10 --- */
    { id: 'grp2510', label: 'Groups of 2, 5 or 10: how many in all', make: grpQ('grp2510', [2, 5, 10]) },
    /* skip counting on a number line: g jumps of k */
    { id: 'skipnl', label: 'Jumps of 2, 5 or 10 on a number line', make: c => { const k = fresh(c, facts(c, [2, 5, 10]).filter(s => gk(s)[0] <= 8), 'skipnl:'), [g, kk] = gk(k), n = g * kk;
      return Q.ask(c, Object.assign({ key: 'skipnl:' + k, m: { g, k: kk, n }, stage: D.col(D.eq(`${X(g, kk)} = ?`), D.nline(0, kk, 10, { from: 0, hops: g, hidHops: false })), ask: NP(g).concat([P.JUMPS_OF], NP(kk), [S.EQ, S.WHAT]), cap: `${g} jumps of ${kk} = ?`, clue: L('jumps_clue'),
        cards: mcards(c, n, mulMis(g, kk), { lo: 1, hi: 200 }) }, mulWhy(g, kk))); } },
    { id: 'times2510', label: 'Times facts of 2, 5 and 10', make: timesQ('times2510', [2, 5, 10]) },
    { id: 'mulright', label: 'Is it right: times facts of 2, 5 and 10', make: mulRight('mulright', [2, 5, 10]) },
    /* --- the tables of 3 and 4 --- */
    { id: 'grp34', label: 'Groups of 3 or 4: how many in all', make: grpQ('grp34', [3, 4]) },
    { id: 'arr34', label: 'Arrays of 3 or 4 in a row', make: arrQ('arr34', [3, 4]) },
    { id: 'times34', label: 'Times facts of 3 and 4', make: timesQ('times34', [3, 4]) },
    { id: 'missfac', label: 'The missing number in a times fact', make: c => { const k = fresh(c, facts(c, [2, 3, 4, 5, 10]), 'missfac:'), [a, b] = gk(k), n = a * b;
      return Q.ask(c, Object.assign({ key: 'missfac:' + k, m: { a, b, n }, cls: 'mq-low', stage: D.eq(`${a} × ? = ${n}`), ask: NP(a).concat([P.TIMES, S.WHAT, S.EQ], NP(n)), cap: `${a} × ? = ${n}`, clue: P.GROUPS_CLUE, cards: mcards(c, b, [n - a, n, b + 1, b - 1, a].filter(v => v > 0 && v !== b), { lo: 1, hi: 200 }) }, mulWhy(a, b))); } },
    { id: 'mul34right', label: 'Is it right: times facts of 3 and 4', make: mulRight('mul34right', [3, 4]) },
    /* --- sharing --- */
    { id: 'share', label: 'Sharing things equally on plates', make: c => { const k = fresh(c, shareKeys(c, [2, 3, 4, 5]).filter(s => +s.split('/')[0] <= 20), 'share:'), [n, g] = k.split('/').map(Number), e = n / g;
      return Q.ask(c, Object.assign({ key: 'share:' + k, m: { n, g, e }, stage: D.col(D.group(c.pick(SMALL), n, { cols: 10 }), D.groups(c.pick(SMALL), 0, g, { plate: true, cols: g })), ask: [P.SHARE].concat(NP(n), [P.SNACKS], NP(g), [P.FRIENDS, P.EACH_GET]), cap: `Share ${n} snacks. ${g} friends. How many does each one get?`, clue: P.GROUPS_CLUE,
        cards: mcards(c, e, [g, n - g, e + 1, e - 1].filter(v => v > 0 && v !== e), { lo: 1, hi: 200 }) }, divWhy(n, g))); } },
    { id: 'divfact', label: 'Dividing: sharing facts', make: c => { const k = fresh(c, shareKeys(c, [2, 3, 4, 5, 10]), 'divfact:'), [n, g] = k.split('/').map(Number), e = n / g;
      return Q.ask(c, Object.assign({ key: 'divfact:' + k, m: { n, g, e }, cls: 'mq-low', stage: D.eq(`${DV(n, g)} = ?`), ask: divSay(n, g, '?'), cap: `${DV(n, g)} = ?`, clue: P.GROUPS_CLUE, cards: mcards(c, e, divMis(n, g).filter(v => v !== e), { lo: 1, hi: 200 }) }, divWhy(n, g))); } },
    { id: 'shareright', label: 'Is it right: shared on plates', make: right('shareright', { keys: c => shareKeys(c, [2, 3, 4, 5]).filter(s => +s.split('/')[0] <= 20), make: (c, k) => { const [n, g] = k.split('/').map(Number), e = n / g, st = D.groups(c.pick(SMALL), e, g, { plate: true, cols: g > 5 ? 3 : g });
      return Object.assign({ n: e, wrongs: [g, e + 1, e - 1].filter(v => v > 0 && v !== e), stage: v => D.col(D.eq(`${DV(n, g)} = ${v}`), st), claim: v => divSay(n, g, v), cap: v => `${DV(n, g)} = ${v}.`, clue: P.GROUPS_CLUE, m: { n, g } }, divWhy(n, g)); } }) },
    /* --- grouping --- */
    { id: 'grpdiv', label: 'Dividing: how many groups', make: c => { const k = fresh(c, facts(c, [2, 3, 4, 5]), 'grpdiv:'), [g, kk] = gk(k), n = g * kk;
      return Q.ask(c, Object.assign({ key: 'grpdiv:' + k, m: { n, k: kk, g }, stage: D.col(D.eq(`${DV(n, kk)} = ?`), D.groups(c.pick(SMALL), kk, g, { cols: g > 6 ? 5 : g > 4 ? 3 : g })), ask: divSay(n, kk, '?'), cap: `${DV(n, kk)} = ?`, clue: P.GROUPS_CLUE,
        cards: mcards(c, g, [kk, n, g + 1, g - 1, n - kk].filter(v => v > 0 && v !== g), { lo: 1, hi: 200 }) }, divWhy(n, kk))); } },
    /* jump back by 4 from 12 to zero: how many jumps */
    { id: 'divline', label: 'Dividing on a number line: how many jumps back', make: c => { const k = fresh(c, facts(c, [2, 3, 4, 5]).filter(s => gk(s)[0] <= 10), 'divline:'), [g, kk] = gk(k), n = g * kk;
      return Q.ask(c, Object.assign({ key: 'divline:' + k, m: { n, k: kk, g }, stage: D.col(D.eq(`${DV(n, kk)} = ?`), D.nline(0, kk, 10, { from: 0, hops: g, hidHops: false })), ask: [P.JUMP_BACK].concat(NP(kk), [P.FROM], NP(n), [P.TO_ZERO]), cap: `Jump back by ${kk} from ${n} to zero. How many jumps?`, clue: L('jumps_clue'),
        cards: mcards(c, g, [kk, n, g + 1, g - 1].filter(v => v > 0 && v !== g), { lo: 1, hi: 200 }) }, divWhy(n, kk))); } },
    /* a fact family: three true and one not */
    { id: 'famodd', label: 'Times and divide facts that go together: which one does not belong', make: c => { const k = fresh(c, facts(c, [2, 3, 4, 5, 10]).filter(s => { const [a, b] = gk(s); return a !== b; }), 'famodd:'), [a, b] = gk(k), n = a * b;
      const T = [`${X(a, b)} = ${n}`, `${X(b, a)} = ${n}`, `${DV(n, a)} = ${b}`, `${DV(n, b)} = ${a}`], bad = c.pick([`${DV(n, a)} = ${a}`, `${X(a, b)} = ${n + a}`, `${DV(n, b)} = ${b}`].filter(t => !T.includes(t)));
      const card = t => ({ label: t, html: D.eqc(t), says: [P.GROUPS_CLUE] });
      return oddQ(c, { key: 'famodd:' + k, m: { a, b, n, odd: bad }, whyCap: 'This one is not true. The others are.', same: c.shuffle(T).slice(0, 3).map(card), odd: card(bad) }); } },
    { id: 'divright', label: 'Is it right: divide facts', make: right('divright', { keys: c => shareKeys(c, [2, 5, 10, 3, 4]), make: (c, k) => { const [n, g] = k.split('/').map(Number), e = n / g;
      return Object.assign({ n: e, wrongs: divMis(n, g).filter(v => v !== e).slice(0, 3), stage: v => D.eq(`${DV(n, g)} = ${v}`), claim: v => divSay(n, g, v), cap: v => `${DV(n, g)} = ${v}.`, clue: P.GROUPS_CLUE, m: { n, g } }, divWhy(n, g)); } }) },
    /* --- halves, quarters and thirds --- */
    { id: 'fracname', label: 'Naming the part that is colored', make: c => { const k = fresh(c, [[1, 2], [1, 3], [2, 3], [1, 4], [2, 4], [3, 4]].filter(([n]) => !c.easy || n === 1).map(([n, d]) => n + '_' + d), 'fracname:'), [n, d] = k.split('_').map(Number);
      const opts = [[d - n, d], [n, d - n], [1, d === 2 ? 4 : 2], [n, d === 4 ? 3 : 4], [1, d === 3 ? 4 : 3]].filter(([a, b]) => a >= 1 && a <= b && FW[b] && a / b !== n / d), seen = new Set(), wr = [];
      opts.forEach(([a, b]) => { if (!seen.has(a / b) && wr.length < n34(c) - 1) { seen.add(a / b); wr.push([a, b]); } });
      const col = c.pick(['#ffb020', '#4d96ff', '#2fbf71']);
      return Q.ask(c, { key: 'fracname:' + k + ':' + col.slice(1), m: { n, d }, stage: D.fstrip(d, n, { col }), ask: L('frac_q'), clue: L('frac_clue'), why: [S.THAT_IS].concat(fracSay(n, d)), whyCap: `That is ${fracT(n, d)}.`, cards: c.shuffle([fcard(n, d, true)].concat(wr.map(([a, b]) => fcard(a, b, false)))) }); } },
    /* which strip shows one third: not one cut into parts that are not equal */
    { id: 'fracshow', label: 'Which one shows a half, a third or a quarter', make: c => { const k = fresh(c, [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [2, 4]].filter(([n]) => !c.easy || n === 1).map(([n, d]) => n + '_' + d), 'fracshow:'), [n, d] = k.split('_').map(Number);
      const uneq = d === 2 ? [0.7, 0.3] : d === 3 ? [0.5, 0.25, 0.25] : [0.4, 0.3, 0.15, 0.15], list = [['ok', d, n], ['uneq', uneq, n], ['other', d === 4 ? 3 : 4, n], ['white', d, d - n !== n ? d - n : n + 1 < d ? n + 1 : n - 1]].filter(x => x[2] >= 1).slice(0, n34(c));
      const col = c.pick(['#ffb020', '#4d96ff', '#2fbf71']);
      return Q.ask(c, { key: 'fracshow:' + k + ':' + col.slice(1), m: { n, d }, cls: 'mq-low', stage: D.frac(n, d), ask: [S.SHOWS].concat(fracSay(n, d)), cap: `Which one shows ${fracT(n, d)}?`, clue: P.SAMEPARTS, why: [S.THAT_IS].concat(fracSay(n, d)), whyCap: `That is ${fracT(n, d)}.`,
        cards: c.shuffle(list.map(([id, p, sh]) => ({ id, label: id, ok: id === 'ok', html: D.fstrip(p, sh, { w: 300, col }), says: id === 'uneq' ? [P.NOTEQUAL] : [L('frac_clue')] }))) }); } },
    { id: 'fracwhole', label: 'How many halves, thirds or quarters make a whole', make: c => { const d = fresh(c, [2, 3, 4], 'fracwhole:'), word = FW[d];
      return Q.ask(c, { key: 'fracwhole:' + d + ':' + c.rnd(3), m: { d }, stage: D.side([D.frac(1, d), D.fstrip(d, 1, { w: 300 })], 30), ask: NP(1).concat([word[0], L('whole_q')]), cap: `One ${word[2]}. How many make one whole?`, clue: L('frac_clue'), why: NP(d).concat([word[1], S.MAKE], NP(1)), whyCap: `${NUMW[d]} ${word[3]} make one whole.`,
        cards: mcards(c, d, [1, d + 1, d * 2], { lo: 1, hi: 9 }) }); } },
    { id: 'fracright', label: 'Is it right: naming the part that is colored', make: right('fracright', { keys: c => [[1, 2], [1, 3], [2, 3], [1, 4], [2, 4], [3, 4]].map(x => x.join('_')), make: (c, k) => { const [n, d] = k.split('_').map(Number), st = D.fstrip(d, n);
      const wr = [[d - n, d], [n, d - n], [n, d === 4 ? 3 : 4]].filter(([a, b]) => a >= 1 && a <= b && FW[b] && a / b !== n / d).map(x => x.join('_'));
      const claim = v => { const [a, b] = v.split('_').map(Number); return [S.THAT_IS].concat(fracSay(a, b)); };
      return { n: k, wrongs: wr, stage: () => st, claim, cap: v => { const [a, b] = v.split('_').map(Number); return `That is ${fracT(a, b)}.`; }, clue: L('frac_clue'), why: claim(k), whyCap: `That is ${fracT(n, d)}.`, m: { n, d } }; } }) },
    /* --- comparing fractions --- */
    { id: 'fraccmp', label: 'Comparing fractions with strips', make: c => { const k = fresh(c, FPAIRS, 'fraccmp:'), [p, q] = k.split('v').map(s => s.split('_').map(Number)), big = p[0] / p[1] > q[0] / q[1] ? p : q;
      return Q.ask(c, { key: 'fraccmp:' + k, m: { p, q }, ask: S.WHICH_MORE, clue: L('frac_cmp_clue'), why: fracSay(big[0], big[1]).concat([S.IS_MORE]), whyCap: `${cap1(fracT(big[0], big[1]))} is more.`,
        cards: c.shuffle([p, q]).map(([n, d]) => fcard(n, d, n === big[0] && d === big[1], D.fstrip(d, n, { w: 300 }))) }); } },
    { id: 'fraccmpn', label: 'Comparing fractions written as numbers', make: c => { const k = fresh(c, FPAIRS, 'fraccmpn:'), [p, q] = k.split('v').map(s => s.split('_').map(Number)), big = p[0] / p[1] > q[0] / q[1] ? p : q;
      return Q.ask(c, { key: 'fraccmpn:' + k, m: { p, q }, ask: S.WHICH_MORE, clue: L('frac_cmp_clue'), why: fracSay(big[0], big[1]).concat([S.IS_MORE]), whyCap: `${cap1(fracT(big[0], big[1]))} is more.`,
        cards: c.shuffle([p, q]).map(([n, d]) => fcard(n, d, n === big[0] && d === big[1])) }); } },
    { id: 'fracorder', label: 'Putting fractions in order', make: c => { const set = c.pick([[[1, 4], [1, 3], [1, 2]], [[1, 4], [2, 4], [3, 4]], [[1, 3], [2, 3], [3, 3]]]), strip = c.rnd(2) === 1, up = c.easy || c.rnd(2) === 1, list = up ? set : set.slice().reverse();
      return A.order(c, { key: 'fracorder', ask: L(up ? 'order_up' : 'order_down'), clue: L('frac_cmp_clue'), why: L('frac_cmp_clue'), m: { list, up }, n: 3,
        items: list.map(([n, d]) => ({ id: `f${n}_${d}${strip ? 's' : ''}`, html: strip ? D.fstrip(d, n, { w: 240 }) : D.frac(n, d), label: `${n}/${d}`, says: [S.THAT_IS].concat(fracSay(n, d)) })) }); } },
    /* adding parts of one whole: 1 quarter and 2 quarters (the mistake: the bottoms added too) */
    { id: 'fracadd', label: 'Adding quarters and thirds', make: c => { const k = fresh(c, [[1, 1, 4], [1, 2, 4], [2, 1, 4], [1, 3, 4], [2, 2, 4], [1, 1, 3], [1, 2, 3], [2, 1, 3], [1, 1, 2]].map(x => x.join('_')), 'fracadd:'), [a, b, d] = k.split('_').map(Number), s = a + b;
      const plus = D.svg(D.txt(30, 76, '+', 60), 60, 124), eqs = D.svg(D.txt(30, 76, '=', 60), 60, 124), qb = D.svg(`<rect x="12" y="20" width="76" height="84" rx="12" fill="#fff" stroke="#3b2f63" stroke-width="3.5" stroke-dasharray="9 7"/>${D.txt(50, 78, '?', 56, '#ff6fa8')}`, 100, 124);
      const wr = [[s, d * 2], [s + 1, d], [s - 1, d], [a * b, d]].filter(([n, dd]) => n >= 1 && n <= dd && n / dd !== s / d);
      const seen = new Set([s + '_' + d]), list = [fcard(s, d, true)]; wr.forEach(([n, dd]) => { if (!seen.has(n + '_' + dd) && list.length < n34(c)) { seen.add(n + '_' + dd); list.push(fcard(n, dd, false)); } });
      return Q.ask(c, { key: 'fracadd:' + k, m: { a, b, d }, stage: `<span class="mq-fadd" data-a="${a}" data-b="${b}" data-d="${d}">${D.side([D.frac(a, d), plus, D.frac(b, d), eqs, qb], 8)}</span>`, ask: fracSay(a, d).concat([S.PLUS], fracSay(b, d), [S.EQ, S.WHAT]), cap: `${a}/${d} + ${b}/${d} = ?`, clue: L('frac_clue'),
        why: fracSay(a, d).concat([S.PLUS], fracSay(b, d), [S.EQ], fracSay(s, d)), whyCap: `${a}/${d} + ${b}/${d} = ${s}/${d}.`, cards: c.shuffle(list) }); } },
    /* --- review --- */
    { id: 'mulstory', label: 'A story: bags with the same number in each', make: c => { const k = fresh(c, facts(c, [2, 3, 4, 5, 10]), 'mulstory:'), [g, kk] = gk(k), n = g * kk;
      return Q.ask(c, Object.assign({ key: 'mulstory:' + k, m: { g, k: kk, n }, cls: 'mq-low', stage: D.eq(`${g} bags, ${kk} in each bag`), ask: NP(g).concat([P.BAGS], NP(kk), [P.EACH_ALL]), cap: `${g} bags. ${kk} in each bag. How many in all?`, clue: P.GROUPS_CLUE,
        cards: mcards(c, n, mulMis(g, kk), { lo: 1, hi: 200 }) }, mulWhy(g, kk))); } },
    { id: 'divstory', label: 'A story: sharing snacks among friends', make: c => { const k = fresh(c, shareKeys(c, [2, 3, 4, 5, 10]), 'divstory:'), [n, g] = k.split('/').map(Number), e = n / g;
      return Q.ask(c, Object.assign({ key: 'divstory:' + k, m: { n, g, e }, cls: 'mq-low', stage: D.eq(`${n} snacks, ${g} friends`), ask: [P.SHARE].concat(NP(n), [P.SNACKS], NP(g), [P.FRIENDS, P.EACH_GET]), cap: `Share ${n} snacks. ${g} friends. How many does each one get?`, clue: P.GROUPS_CLUE,
        cards: mcards(c, e, divMis(n, g).filter(v => v !== e), { lo: 1, hi: 200 }) }, divWhy(n, g))); } },
    { id: 'fracodd', label: 'Fractions shown in different ways: which one does not belong', make: c => { const k = fresh(c, [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]].map(x => x.join('_')), 'fracodd:'), [n, d] = k.split('_').map(Number), o = c.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4]].filter(([a, b]) => a / b !== n / d));
      const M = [(a, b) => D.frac(a, b), (a, b) => D.fstrip(b, a, { w: 300 }), (a, b) => D.fstrip(b, a, { w: 300, col: '#4d96ff' })], card = (a, b, i) => ({ label: `${a}/${b}`, html: M[i](a, b), says: [S.THAT_IS].concat(fracSay(a, b)) });
      return oddQ(c, { key: 'fracodd:' + k, m: { n, d }, whyCap: `This one is different. The others show ${fracT(n, d)}.`, same: [0, 1, 2].map(i => card(n, d, i)), odd: card(o[0], o[1], c.rnd(3)) }); } },
  );
  /* pairs of fractions to compare: unit fractions (the mistake: the bigger number at the bottom is more), and parts of the same whole */
  const FPAIRS = ['1_2v1_3', '1_2v1_4', '1_3v1_4', '1_4v3_4', '2_4v3_4', '1_4v2_4', '1_3v2_3', '2_3v1_3', '3_4v1_4', '1_3v1_2'];
  const evalFact = t => { const m = /^(\d+) ([×÷]) (\d+) = (\d+)$/.exec(t); return [+m[4], m[2] === '×' ? +m[1] * +m[3] === +m[4] : +m[1] / +m[3] === +m[4]]; };
  /* ===== Measure Market: meters, kilograms and grams, liters, time, shape patterns, solid shapes, picture graphs ===== */
  const UNIT = { m: [L('meters'), 'meters'], kg: [L('kg'), 'kilograms'], g: [L('grams'), 'grams'], L: [L('liters'), 'liters'] };
  /* number cards with a unit: "6 m", said "6 meters." */
  const ucards = (c, n, u, mis, o) => mcards(c, n, mis, Object.assign({ fmt: v => `${v} ${u}`, say: v => NP(v).concat([UNIT[u][0]]) }, o));
  const uWhy = (v, u) => ({ why: [S.THAT_IS].concat(NP(v), [UNIT[u][0]]), whyCap: `That is ${v} ${UNIT[u][1]}.` });
  const thingPic = id => D.sized(id, 0.9, '');
  const SOLW = { sphere: R('spy_sphere', 'sphere'), cube: R('spy_cube', 'cube'), cylinder: R('spy_cylinder', 'cylinder'), cone: R('spy_cone', 'cone'), prism: R('spy_prism', 'rectangular prism') };
  const CURVED = { sphere: true, cylinder: true, cone: true, cube: false, prism: false };
  /* light to heavy: on a balance the one further along this list goes down */
  const HEAVY = ['m_leaf', 'm_button', 'm_pencil', 'm_strawberry', 'm_apple', 'm_orange', 'm_can'];
  /* a kitchen scale: kilograms (to 10, marks every 2) or grams (to 1000, marks every 200) */
  const DIALS = { kg: { max: 10, every: 2, vals: c => range(1, 10) }, g: { max: 1000, every: 200, vals: c => range(1, 19).map(x => x * 50).filter(v => !c.easy || v % 100 === 0) } };
  const dialQ = (id, u) => c => { const v = fresh(c, DIALS[u].vals(c), id + ':'), d = DIALS[u], step = d.every / (d.every % 5 === 0 && d.every >= 5 ? 5 : 2);
    return Q.ask(c, Object.assign({ key: id + ':' + v, m: { v, u }, stage: D.dial(v, d.max, d.every, u), ask: L('weigh_q'), clue: L('nl_clue'), cards: ucards(c, v, u, [v + step, v - step, v + d.every, d.max - v].filter(x => x > 0 && x !== v), { lo: 1, hi: d.max }) }, uWhy(v, u))); };
  const clocks = c => range(1, 12).flatMap(h => range(1, 11).map(k => k * 5).filter(m => !c.easy || m % 15 === 0 || m === 5 || m === 10).map(m => h + '_' + m));
  const hm = k => k.split('_').map(Number);
  /* the mistakes of reading a clock: the minutes read as the number the long hand points to (3:04 for 3:20), the hands swapped, the next hour when the hour hand is past the middle */
  const clockMis = (h, m) => [[h, m / 5], [m / 5 || 12, h * 5], [m >= 30 ? nx(h) : pv(h), m], [h, m + 5 < 60 ? m + 5 : m - 10]].filter(([a, b]) => a >= 1 && a <= 12 && b >= 0 && b < 60 && b % 1 === 0 && !(a === h && b === m));
  const tcard = (h, m, ok, html) => ({ id: `t${h}_${m}`, v: h * 60 + m, label: dig(h, m), ok, html: html || D.num(dig(h, m)), says: [P.THAT_SAYS].concat(timeP(h, m)) });
  const dedupeT = (list, k) => { const seen = new Set(), out = []; list.forEach(x => { const s = x[0] + '_' + x[1]; if (!seen.has(s) && out.length < k) { seen.add(s); out.push(x); } }); return out; };
  /* a shape pattern: a unit of 2 or 3 looks repeated; a look is [shape, color, scale, turn] */
  const look = e => D.shape(e[0], e[1], { scale: e[2], rot: e[3] });
  const patRow = list => D.side(list.map(e => (e === '?' ? D.qbox() : look(e))), 6);
  const UNITS = ['AB', 'ABB', 'AAB', 'ABC'];
  function patUnit(c, kind) { const sh = c.pick(kind === 'turn' ? ['triangle', 'rectangle'] : ['circle', 'square', 'triangle', 'hexagon']), col = c.pick(COLS), u = c.pick(kind === 'turn' && sh === 'rectangle' ? UNITS.slice(0, 3) : UNITS);
    const vary = kind === 'turn' ? (sh === 'triangle' ? [0, 180, 90] : [0, 90]) : [1, 0.6, 0.8], looks = vary.map(x => (kind === 'turn' ? [sh, col, 0.85, x] : [sh, col, x, 0]));
    return { u, unit: u.split('').map(ch => looks['ABC'.indexOf(ch)]), looks: looks.slice(0, new Set(u.split('')).size), sh, col }; }
  const lkey = e => e.join('|');
  SK.push(
    /* --- meters --- */
    { id: 'ropem', label: 'Measuring a rope in meters', make: c => { const max = c.pick([6, 8]), n = fresh(c, range(2, max), 'ropem:');
      return Q.ask(c, Object.assign({ key: 'ropem:' + n + ':' + max, m: { n, max }, stage: D.tape(n, max), ask: L('rope_q'), clue: P.RULER_CLUE, cards: ucards(c, n, 'm', [n + 1, n - 1, max], { lo: 1, hi: max + 1 }) }, uWhy(n, 'm'))); } },
    { id: 'unitsort', label: 'Sorting things: centimeters or meters', make: c => { const sh = c.shuffle(SHORT_THINGS).slice(0, c.easy ? 2 : 3), lg = c.shuffle(LONG_THINGS).slice(0, 2);
      return A.sort(c, { key: 'unitsort', ask: L('unit_q'), clue: L('unit_q'), why: L('unit_q'), m: { sh, lg }, groups: { cm: { word: 'cm', name: P.CM, says: P.CM, pics: sh }, m: { word: 'm', name: L('meters'), says: L('meters'), pics: lg } } }); } },
    { id: 'lencmp', label: 'Which rope is longer or shorter', make: c => { const k = fresh(c, range(2, 7).flatMap(a => range(2, 7).filter(b => b > a).map(b => a + '_' + b)).flatMap(s => ['l' + s, 's' + s]), 'lencmp:'), long = k[0] === 'l', [a, b] = k.slice(1).split('_').map(Number), n = long ? b : a;
      return Q.ask(c, { key: 'lencmp:' + k, m: { a, b, long }, ask: [S.WHICH_IS, long ? P.LONGER : P.SHORTER], cap: `Which one is ${long ? 'longer' : 'shorter'}?`, clue: P.RULER_CLUE, why: [S.THAT_IS].concat(NP(n), [L('meters')]), whyCap: `That is ${n} meters.`,
        cards: c.shuffle([a, b]).map(v => ({ id: 'r' + v, v, label: v + ' m', ok: v === n, html: D.tape(v, 7), says: NP(v).concat([L('meters')]) })) }); } },
    { id: 'ropemright', label: 'Is it right: a rope in meters', make: right('ropemright', { keys: c => range(2, 8), make: (c, k) => { const n = +k, max = 8, st = D.tape(n, max);
      return Object.assign({ n, wrongs: [n + 1, n - 1], stage: () => st, claim: v => [S.THAT_IS].concat(NP(v), [L('meters')]), cap: v => `That is ${v} meters.`, clue: P.RULER_CLUE, m: { n } }, uWhy(n, 'm')); } }) },
    /* --- kilograms and grams --- */
    { id: 'kgdial', label: 'Reading a scale in kilograms', make: dialQ('kgdial', 'kg') },
    { id: 'gdial', label: 'Reading a scale in grams', make: dialQ('gdial', 'g') },
    { id: 'heavier', label: 'Which one is heavier or lighter on a balance', make: c => { const k = fresh(c, range(0, HEAVY.length - 1).flatMap(i => range(i + 2, HEAVY.length - 1).map(j => i + '_' + j)).flatMap(s => ['h' + s, 'l' + s]), 'heavier:'), heavy = k[0] === 'h', [i, j] = k.slice(1).split('_').map(Number), left = c.rnd(2) === 0;
      const L2 = left ? HEAVY[j] : HEAVY[i], R2 = left ? HEAVY[i] : HEAVY[j], want = heavy ? HEAVY[j] : HEAVY[i];
      return Q.ask(c, { key: 'heavier:' + k, m: { i, j, heavy }, stage: D.balance(L2, R2, left ? 'L' : 'R'), ask: L(heavy ? 'heavier' : 'lighter'), clue: L('bal_clue'), why: L('bal_clue'), whyCap: NEW.bal_clue,
        cards: [L2, R2].map(id => ({ id, label: id.slice(2), ok: id === want, html: thingPic(id), says: [L('bal_clue')] })) }); } },
    { id: 'kgright', label: 'Is it right: reading a scale', make: right('kgright', { keys: c => DIALS.kg.vals(c).map(v => 'kg' + v).concat(DIALS.g.vals(c).filter(v => v % 100 === 0).map(v => 'g' + v)), make: (c, k) => { const u = k.startsWith('kg') ? 'kg' : 'g', v = +k.replace(/\D+/, ''), d = DIALS[u], st = D.dial(v, d.max, d.every, u), step = u === 'kg' ? 1 : 100;
      return Object.assign({ n: v, wrongs: [v + step, v - step].filter(x => x > 0 && x <= d.max), stage: () => st, claim: x => [S.THAT_IS].concat(NP(x), [UNIT[u][0]]), cap: x => `That is ${x} ${UNIT[u][1]}.`, clue: L('nl_clue'), m: { v, u } }, uWhy(v, u)); } }) },
    /* --- liters --- */
    { id: 'jugread', label: 'How many liters are in a jug', make: c => { const k = fresh(c, (c.easy ? [5, 6] : [5, 8, 10]).flatMap(mx => range(1, mx - 1).map(x => x + '_' + mx)), 'jugread:'), [v, max] = k.split('_').map(Number);
      return Q.ask(c, Object.assign({ key: 'jugread:' + k, m: { v, max }, stage: D.jug(v, max), ask: L('jug_q'), clue: L('jug_clue'), cards: ucards(c, v, 'L', [max, max - v, v + 1, v - 1].filter(x => x > 0 && x !== v), { lo: 1, hi: max }) }, uWhy(v, 'L'))); } },
    { id: 'jugmore', label: 'Which jug has more water', make: c => { const k = fresh(c, range(1, 7).flatMap(a => range(a + 1, 8).map(b => a + '_' + b)), 'jugmore:'), [a, b] = k.split('_').map(Number);
      return Q.ask(c, Object.assign({ key: 'jugmore:' + k, m: { a, b }, ask: L('jug_more'), clue: L('jug_clue'), cards: c.shuffle([a, b]).map(v => ({ id: 'j' + v, v, label: v + ' L', ok: v === b, html: D.jug(v, 8), says: NP(v).concat([L('liters')]) })) }, uWhy(b, 'L'))); } },
    { id: 'jugorder', label: 'Putting jugs in order, least water first', make: c => { const max = 8, vs = c.shuffle(range(1, max)).slice(0, n34(c)).sort((a, b) => a - b);
      return A.order(c, { key: 'jugorder', ask: L('jug_order'), clue: L('jug_clue'), why: L('jug_clue'), m: { vs }, items: vs.map(v => ({ id: 'j' + v, v, html: D.jug(v, max), label: v + ' L', says: NP(v).concat([L('liters')]) })) }); } },
    { id: 'literright', label: 'Is it right: liters in a jug', make: right('literright', { keys: c => range(1, 7), make: (c, k) => { const v = +k, max = 8, st = D.jug(v, max);
      return Object.assign({ n: v, wrongs: [v + 1, v - 1, max - v].filter(x => x > 0 && x !== v), stage: () => st, claim: x => [S.THAT_IS].concat(NP(x), [L('liters')]), cap: x => `That is ${x} liters.`, clue: L('jug_clue'), m: { v } }, uWhy(v, 'L')); } }) },
    /* --- time to five minutes --- */
    { id: 'clock5', label: 'Reading a clock to five minutes', make: c => { const k = fresh(c, clocks(c), 'clock5:'), [h, m] = hm(k);
      return Q.ask(c, { key: 'clock5:' + k, m: { h, m }, stage: D.clock(h, m), ask: P.READ_Q, clue: L('fives'), why: [P.THIS_CLOCK].concat(timeP(h, m)), whyCap: `This clock shows ${dig(h, m)}.`,
        cards: c.shuffle([tcard(h, m, true)].concat(dedupeT(clockMis(h, m), n34(c) - 1).map(([a, b]) => tcard(a, b, false)))) }); } },
    { id: 'setclock', label: 'Which clock shows the time', make: c => { const k = fresh(c, clocks(c), 'setclock:'), [h, m] = hm(k);
      return Q.ask(c, { key: 'setclock:' + k, m: { h, m }, cls: 'mq-low', stage: D.num(dig(h, m)), ask: [S.SHOWS].concat(timeP(h, m)), cap: `Which one shows ${dig(h, m)}?`, clue: P.LONG, why: [P.SHORT, P.LONG], whyCap: 'The short hand points to the hour. The long hand points to the minutes.',
        cards: c.shuffle([tcard(h, m, true, D.clock(h, m))].concat(dedupeT(clockMis(h, m).filter(([a, b]) => b % 5 === 0), n34(c) - 1).map(([a, b]) => tcard(a, b, false, D.clock(a, b))))) }); } },
    { id: 'min5', label: 'How many minutes after the hour', make: c => { const k = fresh(c, clocks(c), 'min5:'), [h, m] = hm(k);
      return Q.ask(c, { key: 'min5:' + k, m: { h, m }, stage: D.clock(h, m), ask: L('minpast_q'), clue: L('fives'), why: NP(m).concat([P.MINUTES]), whyCap: `${m} minutes.`, cards: mcards(c, m, [m / 5, 60 - m, m + 5, m - 5].filter(v => v > 0 && v !== m && v < 60), { lo: 1, hi: 59 }) }); } },
    { id: 'clock5right', label: 'Is it right: reading a clock', make: right('clock5right', { keys: clocks, make: (c, k) => { const [h, m] = hm(k), st = D.clock(h, m);
      return { n: k, wrongs: clockMis(h, m).filter(([a, b]) => b % 5 === 0).map(x => x.join('_')), stage: () => st, claim: v => [P.THIS_CLOCK].concat(timeP(...hm(v))), cap: v => `This clock shows ${dig(...hm(v))}.`, clue: L('fives'), why: [P.THIS_CLOCK].concat(timeP(h, m)), whyCap: `This clock shows ${dig(h, m)}.`, m: { h, m } }; } }) },
    /* --- a.m. and p.m., hours and minutes --- */
    { id: 'ampm', label: 'Morning or evening: a.m. or p.m.', make: c => { const k = fresh(c, Object.keys(ACT).flatMap(a => ACT[a][2].map(h => a + '_' + h)), 'ampm:'), [a, hs] = k.split('_'), h = +hs, ap = ACT[a][3];
      return Q.ask(c, { key: 'ampm:' + k, m: { act: a, h, ap }, stage: D.clock(h, 0), ask: [R('cd_c_' + a, ACT[a][0]), hr(h), P.AMPM_Q], cap: `${ACT[a][0]} ${h} o'clock. Is it a.m. or p.m.?`, clue: R('cd_f_' + a, ACT[a][1]), why: [R('cd_f_' + a, ACT[a][1]), ap === 'am' ? P.AM : P.PM], whyCap: `${ACT[a][1]} ${ap === 'am' ? 'a.m.' : 'p.m.'}`,
        cards: ['am', 'pm'].map(x => ({ id: x, label: x, ok: x === ap, html: D.sky(x), says: [x === 'am' ? P.AM : P.PM] })) }); } },
    { id: 'hours', label: 'How many hours from start to end', make: c => { const k = fresh(c, range(1, 9).flatMap(h => range(1, Math.min(5, 11 - h)).map(d => h + '_' + d)), 'hours:'), [h, d] = hm(k), e = h + d;
      return Q.ask(c, { key: 'hours:' + k, m: { h, d, e }, stage: D.side([D.clock(h, 0), D.clock(e, 0)], 40), ask: [P.STARTS, hr(h), L('ends_at'), hr(e), L('hours_q')], cap: `It starts at ${h} o'clock. It ends at ${e} o'clock. How many hours?`, clue: P.SHORT, why: NP(d).concat([L('hours')]), whyCap: `${d} hours.`,
        cards: mcards(c, d, [e, d + 1, d - 1, h].filter(v => v > 0 && v !== d), { lo: 1, hi: 12 }) }); } },
    { id: 'hourmin', label: 'Hours and minutes', make: c => { const k = fresh(c, range(2, 5).flatMap(h => ['h' + h, 'm' + h]), 'hourmin:'), w = k[0], h = +k.slice(1), mins = h * 60;
      return w === 'h'
        ? Q.ask(c, { key: 'hourmin:' + k, m: { h, mins, w }, cls: 'mq-low', stage: D.eq(`${h} hours = ? minutes`), ask: NP(h).concat([L('hrs_is')]), cap: `${h} hours is how many minutes?`, clue: L('hour60'), why: NP(mins).concat([P.MINUTES]), whyCap: `${mins} minutes.`, cards: mcards(c, mins, [h * 100, h * 10, mins + 60, mins - 60], { lo: 1, hi: 999 }) })
        : Q.ask(c, { key: 'hourmin:' + k, m: { h, mins, w }, cls: 'mq-low', stage: D.eq(`${mins} minutes = ? hours`), ask: NP(mins).concat([L('mins_is')]), cap: `${mins} minutes is how many hours?`, clue: L('hour60'), why: NP(h).concat([L('hours')]), whyCap: `${h} hours.`, cards: mcards(c, h, [mins / 10, h + 1, h - 1], { lo: 1, hi: 99 }) }); } },
    { id: 'timeorder', label: 'Putting morning times in order', make: c => { const hs = c.shuffle(range(6, 11)).slice(0, n34(c)).sort((a, b) => a - b), ts = hs.map(h => [h, 5 * c.rnd(12)]);
      return A.order(c, { key: 'timeorder', ask: L('order_time'), clue: P.EARLIER_C, why: P.EARLIER_C, m: { ts }, items: ts.map(([h, m]) => ({ id: `t${h}_${m}`, v: h * 60 + m, html: D.clock(h, m), label: dig(h, m), says: [P.THIS_CLOCK].concat(timeP(h, m)) })) }); } },
    /* --- shape patterns --- */
    { id: 'patsize', label: 'Shape patterns: big and small', make: c => patQ(c, 'patsize', 'size', false) },
    { id: 'patturn', label: 'Shape patterns: turned shapes', make: c => patQ(c, 'patturn', 'turn', false) },
    { id: 'pathide', label: 'Shape patterns: what is hiding', make: c => patQ(c, 'pathide', c.rnd(2) ? 'size' : 'turn', true) },
    /* --- solid shapes --- */
    { id: 'solidname', label: 'Naming solid shapes', make: c => { const k = fresh(c, Object.keys(SOLW), 'solidname:'), col = c.pick(COLS), near = { cube: ['prism', 'cylinder', 'sphere'], prism: ['cube', 'cylinder', 'cone'], cylinder: ['cone', 'cube', 'sphere'], cone: ['cylinder', 'sphere', 'prism'], sphere: ['cylinder', 'cube', 'cone'] }[k];
      return Q.ask(c, { key: 'solidname:' + k + ':' + col, m: { k }, ask: [S.SPY, SOLW[k]], cap: `Can you spy the ${SOLW[k].t}?`, clue: SOLW[k], why: [S.THIS_IS, SOLW[k]], whyCap: `This one is the ${SOLW[k].t}.`,
        cards: c.shuffle([k].concat(near.slice(0, n34(c) - 1))).map(x => ({ id: x, label: x, ok: x === k, html: D.solid(x, col), says: [SOLW[x]] })) }); } },
    { id: 'solidobj', label: 'Things shaped like solid shapes', make: c => { const k = fresh(c, Object.keys(SOLIDS), 'solidobj:'), right1 = c.pick(SOLIDS[k]), others = c.shuffle(Object.keys(SOLIDS).filter(x => x !== k && !(k === 'cube' && x === 'prism') && !(k === 'prism' && x === 'cube'))).slice(0, n34(c) - 1);
      return Q.ask(c, { key: 'solidobj:' + k + ':' + right1, m: { k }, stage: D.solid(k, c.pick(COLS)), ask: S.SAME_SHAPE, clue: SOLW[k], why: [S.THIS_IS, SOLW[k]], whyCap: `This one is the ${SOLW[k].t}.`,
        cards: c.shuffle([[right1, k]].concat(others.map(x => [c.pick(SOLIDS[x]), x]))).map(([id, x]) => ({ id, label: id.slice(2), ok: x === k, html: thingPic(id), says: [SOLW[x]] })) }); } },
    { id: 'solidsort', label: 'Sorting solid shapes: curved face or only flat faces', make: c => { const col = c.pick(COLS), flat = c.shuffle(['cube', 'prism', 'o:m_box', 'o:m_block', 'o:m_shoebox']).slice(0, 3), cur = c.shuffle(['sphere', 'cylinder', 'cone', 'o:m_ball', 'o:m_can', 'o:m_cone', 'o:m_orange']).slice(0, 3);
      const item = x => (x.startsWith('o:') ? { id: x.slice(2), html: thingPic(x.slice(2)), label: x.slice(4) } : { id: 's_' + x, html: D.solid(x, col), label: x, says: [SOLW[x]] });
      return A.sort(c, { key: 'solidsort', ask: L('curved_q'), clue: L('curved_q'), why: L('curved_q'), m: { flat, cur },
        groups: { flat: { word: 'flat', name: L('flat_only'), says: L('flat_only'), items: flat.map(item) }, curved: { word: 'curved', name: L('curved'), says: L('curved'), items: cur.map(item) } } }); } },
    /* --- picture graphs with a scale --- */
    { id: 'pgcount', label: 'Picture graphs: each picture stands for 2, 5 or 10', make: c => { const g = pgData(c, 'pgcount'), r = g.rows[g.hl], v = r.n * g.scale;
      return Q.ask(c, { key: g.key, m: { scale: g.scale, rows: g.rows, hl: g.hl }, stage: D.pgraph(g.rows, g.scale, g.hl), ask: [L('key_is')].concat(NP(g.scale), [LS('hm')]), cap: `Each picture stands for ${g.scale}. How many?`, clue: L('key_is'), why: [S.THAT_IS].concat(NP(v)), whyCap: `That is ${v}.`,
        cards: mcards(c, v, [r.n, v + g.scale, v - g.scale, v + 1], { lo: 1, hi: 99 }) }); } },
    { id: 'pgmost', label: 'Picture graphs: the most and the fewest', make: c => { const g = pgData(c, 'pgmost'), most = g.key.includes(':m'), ns = g.rows.map(r => r.n), want = most ? Math.max(...ns) : Math.min(...ns), row = g.rows.find(r => r.n === want);
      return Q.ask(c, { key: g.key, m: { scale: g.scale, rows: g.rows }, stage: D.pgraph(g.rows, g.scale), ask: most ? P.G_MOST : P.G_FEWEST, clue: P.G_CLUE, why: P.G_CLUE, whyCap: NEW.key_is + ` ${g.scale}.`,
        cards: g.rows.slice(0, n34(c)).concat(g.rows.slice(0, n34(c)).includes(row) ? [] : []).map(r => ({ id: r.pic, label: r.pic.slice(2), ok: r === row, html: thingPic(r.pic), says: [P.G_CLUE] })) }); } },
    { id: 'pgright', label: 'Is it right: a picture graph with a scale', make: right('pgright', { keys: c => range(1, 12), make: (c, k) => { const g = pgData(c, 'pgright'), r = g.rows[g.hl], v = r.n * g.scale, st = D.pgraph(g.rows, g.scale, g.hl);
      return Object.assign({ n: v, wrongs: [r.n, v + g.scale, v - g.scale].filter(x => x > 0 && x !== v), stage: () => st, claim: that, cap: thatCap, clue: L('key_is'), m: { scale: g.scale, rows: g.rows, hl: g.hl } }, thatIs(v)); } }) },
    /* --- review --- */
    /* the same amount three ways (bills and coins, dollars and cents, cents) and one that is not */
    { id: 'moneyodd', label: 'Money shown in different ways: which one does not belong', make: c => { const v = fresh(c, range(1, 9).flatMap(d => [25, 50, 75, 10, 35].map(ce => d * 100 + ce)), 'moneyodd:'), o = c.pick([v + 10, v - 10, v + 100, v * 10 > 9999 ? v + 5 : fromD(digs(v)[0], digs(v)[2], digs(v)[1])].filter(x => x > 0 && x !== v));
      const M = [x => { const [bl, co] = purse2(x); return D.money(bl, co); }, x => D.num(usd(x)), x => D.num(x + '¢')], card = (x, i) => ({ label: usd(x), html: M[i](x), says: usdSay(x) });
      return oddQ(c, { key: 'moneyodd:' + v, m: { v, o }, whyCap: `This one is different. The others are ${usd(v)}.`, same: [0, 1, 2].map(i => card(v, i)), odd: card(o, c.rnd(3)) }); } },
    { id: 'endtime', label: 'When does it end: hours later', make: c => { const k = fresh(c, range(1, 9).flatMap(h => range(2, Math.min(5, 11 - h)).map(d => h + '_' + d)), 'endtime:'), [h, d] = hm(k), e = h + d;
      return Q.ask(c, { key: 'endtime:' + k, m: { h, d, e }, stage: D.clock(h, 0), ask: [P.STARTS, hr(h), R('cd_lasts', 'It lasts')].concat(NP(d), [L('hours'), R('cd_endq', 'When does it end?')]), cap: `It starts at ${h} o'clock. It lasts ${d} hours. When does it end?`, clue: P.SHORT, why: [hr(e)], whyCap: `${e} o'clock.`,
        cards: c.shuffle([tcard(e, 0, true)].concat(dedupeT([[d, 0], [e + 1, 0], [e - 1, 0], [h - d > 0 ? h - d : e + 2, 0]].filter(([a]) => a >= 1 && a <= 12 && a !== e), n34(c) - 1).map(([a, b]) => tcard(a, b, false)))) }); } },
    { id: 'measright', label: 'Is it right: meters, kilograms and liters', make: right('measright', { keys: c => ['m', 'kg', 'L'].flatMap(u => range(2, 7).map(v => u + v)), make: (c, k) => { const u = k.replace(/\d+/, ''), v = +k.replace(/\D+/, ''), st = u === 'm' ? D.tape(v, 8) : u === 'kg' ? D.dial(v, 10, 2, 'kg') : D.jug(v, 8);
      return Object.assign({ n: v, wrongs: [v + 1, v - 1], stage: () => st, claim: x => [S.THAT_IS].concat(NP(x), [UNIT[u][0]]), cap: x => `That is ${x} ${UNIT[u][1]}.`, clue: u === 'L' ? L('jug_clue') : u === 'm' ? P.RULER_CLUE : L('nl_clue'), m: { v, u } }, uWhy(v, u)); } }) },
  );
  /* a shape pattern: the unit shown twice (and the start of a third) with the next one to find, or one in the middle hiding */
  function patQ(c, id, kind, hide) { for (let t = 0; ; t++) { const p = patUnit(c, kind), seq = range(0, p.u.length * 2 + (p.u.length === 2 ? 1 : 0)).map(i => p.unit[i % p.u.length]), at = hide ? p.u.length + c.rnd(p.u.length) : seq.length - 1, want = seq[at];
      const others = (kind === 'turn' ? (p.sh === 'triangle' ? [0, 180, 90, 270] : [0, 90]).map(x => [p.sh, p.col, 0.85, x]) : [1, 0.6, 0.8].map(x => [p.sh, p.col, x, 0])).concat([[p.sh === 'circle' ? 'square' : 'circle', p.col, want[2], 0], [p.sh, COLS.find(x => x !== p.col), want[2], want[3]]]);
      const opts = []; others.forEach(e => { if (lkey(e) !== lkey(want) && !opts.some(o => lkey(o) === lkey(e)) && opts.length < n34(c) - 1) opts.push(e); });
      const key = id + ':' + p.u + p.sh + p.col + kind[0] + at + ':' + lkey(want).replace(/\W/g, '');
      if (t < 5 && c.recent && c.recent.includes(key)) continue;
      return Q.ask(c, { key, m: { unit: p.u, at, kind }, cls: 'mq-low', stage: patRow(seq.map((e, i) => (i === at ? '?' : e))), ask: hide ? P.HIDING : S.NEXT, clue: LS('pat_clue'), why: LS('pat_clue'), whyCap: 'The pattern repeats.',
        cards: c.shuffle([want].concat(opts)).map((e, i) => ({ id: 'p' + lkey(e).replace(/\W/g, ''), label: lkey(e), ok: e === want, html: look(e), says: [LS('pat_clue')] })) }); } }
  /* a picture graph: 3 or 4 snacks, a scale of 2, 5 or 10, 1 to 6 pictures in a row (all different), one row lit */
  function pgData(c, id) { for (let t = 0; ; t++) { const k = n34(c), pics = c.shuffle(SNACKS).slice(0, k), ns = c.shuffle(range(1, 6)).slice(0, k), scale = c.pick(c.easy ? [2, 10] : [2, 5, 10]), hl = c.rnd(k), most = c.rnd(2) === 0;
      const key = `${id}:${scale}:${ns.join('')}:${hl}${id === 'pgmost' ? (most ? ':m' : ':f') : ''}`; if (t < 5 && c.recent && c.recent.includes(key)) continue;
      return { key, scale, hl, rows: pics.map((pic, i) => ({ pic, n: ns[i] })) }; } }
  Q.game({ id: 'amn', how: S.HOW, level: 'K', skills: SK, newLines: NEW });
  /* ----- the weeks: 36 lessons, five days each, played from js/trail.js -----
     A day is two or three stops of 10 to 14 questions in all; a stop is [game, level, skills, how many, kind], kind c = things to count (painted
     objects, bills and coins), p = pictures (blocks, bars, number lines, arrays, strips, clocks, scales, jugs, graphs), a = numbers and sums.
     The stops of a day go c, then p, then a. Every week has at least three forms of its own (W below, easiest first) and reviews on days 4 and 5,
     as Math Trail does (js/map/mt.js): day 1 Learn it (easy), 2 Practise, 3 A new way, 4 Mix it up, 5 Show what you know.
     The hands-on forms (build3, put in order, sort) are never a first or second form. A review week (9, 18, 27, 36) also brings back its land (LAND).
     The hundred chart (hcfind, hcmore, hcby10, hcmiss: numbers to 100) comes in week 1 (finding a number), week 6 (ten more and one more on the chart
     before ten more with blocks, and counting by tens), week 8 (the missing number) and the review of week 9; later weeks bring hcmore back (back() below). */
  const KIND = {};
  [['c', 'c100 eobj addobj2 subobj2 bills dolcent moneyright moneymore grpall grpn grpshow grpright grp2510 grp34 arrall arr34 share shareright grpdiv heavier solidobj unitsort solidsort'],
    ['a', 'byhund byten3 find1000 expand digitval expright cmp3 cmp3right greatest order3 order3d more10 seq3 seqright evenpick eosort between3 sort500 addmental addvert addright addr addrright submental subvert subr subrright missadd missnum3 addsubodd centsdol pricecmp ordermoney buy2d change times2510 mulright times34 missfac mul34right divfact famodd divright fraccmpn fracadd mulstory divstory hourmin moneyodd endtime']]
    .forEach(([k, ids]) => ids.split(' ').forEach(id => { KIND[id] = k; }));
  const kindOf = skills => (skills.some(s => KIND[s] === 'a') ? 'a' : skills.every(s => KIND[s] === 'c') ? 'c' : 'p');
  const FEW = {};
  const st = (skills, n) => { skills = skills.filter(Boolean); const room = skills.reduce((s, x) => s + (FEW[x] || 5), 0); return ['amn', 'K', skills, Math.min(n, room), kindOf(skills)]; };
  const day = (...stops) => stops.slice().sort((x, y) => 'cpa'.indexOf(x[4]) - 'cpa'.indexOf(y[4]));
  /* the forms of each week, easiest first */
  const W = [
    ['c100', 'flats', 'byhund', 'flatsright', 'byten3', 'hcfind'], ['pv3', 'pvchart', 'pvbuild', 'pvright', 'pvshow'], ['find1000', 'expand', 'digitval', 'expright'], ['cmpblk3', 'cmp3', 'cmp3right'],
    ['greatest', 'cmpblk3', 'orderblk', 'order3', 'order3d'], ['hcmore', 'more10b', 'more10', 'seq3', 'seqright', 'hcby10'], ['eobj', 'evenpick', 'eosort', 'eoright'], ['nlgap', 'nlarrow', 'nlhop', 'nlright', 'hcmiss'], ['between3', 'modelodd3', 'sort500'],
    ['addobj2', 'addblk', 'addvert', 'addmental', 'addright'], ['trade', 'addrblk', 'addr', 'addrright'], ['subobj2', 'subblk', 'subvert', 'submental'], ['subrblk', 'subr', 'subrright', 'missadd'],
    ['bar3w', 'bar3p', 'bar3show', 'bar3right'], ['bcmore', 'bcless', 'bctop', 'bcright'], ['bills', 'dolcent', 'centsdol', 'moneyright'], ['moneymore', 'pricecmp', 'ordermoney', 'buy2d'], ['change', 'addsubodd', 'missnum3'],
    ['grpall', 'grpn', 'grpshow', 'grpright'], ['arrall', 'arrmul', 'arrright'], ['grp2510', 'times2510', 'skipnl', 'mulright'], ['grp34', 'times34', 'arr34', 'missfac', 'mul34right'], ['share', 'divfact', 'shareright'],
    ['grpdiv', 'divline', 'famodd', 'divright'], ['fracname', 'fracwhole', 'fracshow', 'fracright'], ['fraccmp', 'fraccmpn', 'fracorder', 'fracadd'], ['mulstory', 'divstory', 'fracodd'],
    ['ropem', 'lencmp', 'unitsort', 'ropemright'], ['heavier', 'kgdial', 'gdial', 'kgright'], ['jugread', 'jugmore', 'jugorder', 'literright'], ['clock5', 'min5', 'setclock', 'clock5right'],
    ['ampm', 'hours', 'hourmin', 'timeorder'], ['patsize', 'patturn', 'pathide'], ['solidname', 'solidobj', 'solidsort'], ['pgcount', 'pgmost', 'pgright'], ['moneyodd', 'endtime', 'measright'],
  ];
  /* what a review week brings back from its land (the lesson line says what) */
  const LAND = { 9: ['pv3', 'cmp3', 'more10', 'evenpick', 'nlarrow', 'expand', 'hcmiss', 'hcby10'], 18: ['addr', 'subr', 'bar3w', 'dolcent', 'bcmore', 'bar3p'], 27: ['times2510', 'divfact', 'fracname', 'times34', 'grpall', 'fraccmp'],
    36: ['addr', 'subr', 'times2510', 'clock5', 'fracname', 'dolcent', 'bar3w', 'divfact', 'jugread'] };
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
  LG.mapTrails.mt2 = { id: 'mt2', name: 'Math Trail 2', sub: 'Math: 2nd grade', icon: 'ic_mt2', col: '#f03e3e', pos: [60, 86], per: 9, math: true, game: 'amn',
    lands: [['Thousand Bay', '#4d96ff'], ['Regroup Ridge', '#ff9f43'], ['Times Table Grove', '#3fc46a'], ['Measure Market', '#f03e3e']],
    pics: { count: COUNT, small: SMALL, snacks: SNACKS, short: SHORT_THINGS, long: LONG_THINGS, solids: [].concat(...Object.values(SOLIDS)), heavy: HEAVY }, forms: W,
    steps: [
      step('Counting by hundreds', 'Ten tens make one hundred. Count by hundreds: one hundred, two hundred, three hundred... all the way to one thousand!', () => V.blocks3(3, 0, 0)),
      step('Hundreds, tens and ones', 'Two hundreds, four tens and three ones make two hundred forty-three.', () => V.blocks3(2, 4, 3)),
      step('Reading big numbers', 'Each digit has a place. In three hundred forty-five, the four is worth forty.', () => V.chart3(3, 4, 5)),
      step('Comparing to 1000', 'Look at the hundreds first. If they are the same, look at the tens.', () => V.nums([452, '>', 425])),
      step('Putting numbers in order', 'Find the smallest number first, then the next one, all the way to the greatest.', () => V.nums([128, 281, 812])),
      step('Number patterns', 'Ten more changes only the tens digit. One hundred more changes only the hundreds digit.', () => V.nums([340, 350, 360, '?'])),
      step('Even and odd', 'Put things in pairs. If one is left over, the number is odd. If none is left, it is even.', () => V.arr(4, 2)),
      step('Number lines to 1000', 'Count the jumps between the marks to find where the arrow points.', () => V.nline(300, 10, 10, { arrow: 360, labels: 'ends' })),
      step('Review: Thousand Bay', 'Let\'s practice hundreds, tens and ones, comparing and number lines.', () => V.review()),
      step('Adding without regrouping', 'Add the ones, then the tens, then the hundreds.', () => V.vert(324, 152, '+', 476)),
      step('Adding with regrouping', 'Ten ones make one ten. Carry the new ten to the tens place.', () => V.vert(247, 135, '+', 382)),
      step('Subtracting without regrouping', 'Take away the ones, then the tens, then the hundreds.', () => V.vert(486, 253, '-', 233)),
      step('Subtracting with regrouping', 'Not enough ones? Break a ten into ten ones, then take away.', () => V.vert(352, 127, '-', 225)),
      step('Bar models: parts and whole', 'Two parts make the whole bar. Add the parts, or take a part away from the whole.', () => V.bar3(300, 150, ['?', 300, 150])),
      step('Bar models: comparing', 'Put two bars side by side. The part that sticks out tells how many more.', () => V.bars3(500, 300, [500, 300, '?'])),
      step('Dollars and cents', 'One dollar is one hundred cents. Count the dollars first, then the cents.', () => V.money([5, 1], ['quarter', 'dime'])),
      step('Comparing money', 'Look at the dollars first. If they are the same, the cents tell which is more.', () => V.nums(['$4.09', '<', '$4.90'])),
      step('Review: Regroup Ridge', 'Let\'s practice adding, subtracting, bar models and money.', () => V.review()),
      step('Equal groups', 'Three groups of four is twelve. Every group has the same number.', () => V.groups(3, 4)),
      step('Arrays', 'Rows of the same size make an array. Three rows of five is fifteen.', () => V.arr(3, 5)),
      step('Times tables of 2, 5 and 10', 'Count by twos, fives or tens. Four times five is twenty.', () => V.nline(0, 5, 10, { from: 0, hops: 4, hidHops: false })),
      step('Times tables of 3 and 4', 'Four times three is twelve. Three times four is twelve too!', () => V.arr(4, 3)),
      step('Sharing', 'Share twelve snacks among three friends. Each one gets four. Twelve divided by three is four.', () => V.groups(3, 4)),
      step('Grouping', 'Twelve in groups of four makes three groups. Jump back by four to zero: three jumps.', () => V.nline(0, 4, 10, { from: 0, hops: 3, hidHops: false })),
      step('Halves, quarters and thirds', 'Equal parts have special names. Three equal parts are thirds.', () => V.fstrips([[2, 1], [3, 1], [4, 1]])),
      step('Comparing fractions', 'More equal parts means smaller parts. One quarter is less than one half.', () => V.fstrips([[2, 1], [4, 1]])),
      step('Review: Times Table Grove', 'Let\'s practice times tables, sharing and fractions.', () => V.review()),
      step('Meters', 'A meter is about one big step. Long things like a door are measured in meters.', () => V.tape(3, 6)),
      step('Kilograms and grams', 'Heavy things are weighed in kilograms, light things in grams. The heavier side of a balance goes down.', () => V.dial(4, 10, 2, 'kg')),
      step('Liters', 'Liters tell how much water a jug holds. Look at the top of the water.', () => V.jug(3, 5)),
      step('Time to five minutes', 'The long hand moves five minutes from one number to the next. Count by fives!', () => V.clock(4, 25)),
      step('A.m., p.m. and hours', 'A.m. is the morning. P.m. is the afternoon and evening. One hour is sixty minutes.', () => V.clock(7, 0)),
      step('Shape patterns', 'A pattern can change size or turn. Find the part that repeats.', () => V.pattern(['A', 'B', 'B', 'A', 'B', '?'])),
      step('Solid shapes', 'A ball is a sphere, a can is a cylinder, and a shoebox is a rectangular prism.', () => V.solids()),
      step('Picture graphs with a scale', 'In this graph each picture stands for two. Three pictures stand for six.', () => V.graph()),
      step('Big review', 'You finished the whole trail! Let\'s play a little bit of everything.', () => V.review()),
    ].map((s, i) => s.concat([days(i + 1)])) };
})(window.LG = window.LG || {});
