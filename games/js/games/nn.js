/* Number Nook: the number and measuring skills that no other game covers. It was played from the math trails of Ollie's Adventure Map; they now have their own questions (js/map/), so nothing starts it any more.
   Beginner     find    - "Find the number 7": tap the numeral (0 to 10; 1 to 5 when the round is easing off).
   Kindergarten words   - a numeral is shown; tap the word that says it (one to ten).
                same    - two rows of counters, one spread out: which row has more, or are they the same? (moving them does not change how many)
   1st grade    length  - how many cubes long is it? The cubes are lined up under the thing, from its end.
                ruler   - how long is it? The thing starts at 0 on a centimeter ruler.
                graph   - a picture graph of three snacks: how many, which has the most or the fewest, how many more.
                cmp100  - which number is greater (or smaller), 10 to 99.
                bars    - bar models drawn to scale: two parts and the whole, a missing part, or how many more (within 20).
   Hints follow the kit: 1 the question again slowly, 2 a clue (dots for the number, the rows lined up, the cubes numbered, the tens and ones
   written out) and one wrong choice goes away, 3 Ollie shows and says the answer. Lines with no recording yet are spoken by the device voice
   (keys start with new_nn_, listed in tools/new-clips/nn.json). */
(function (LG) {
  const mk = LG.art.mk, M = LG.art.more, INK = '#3b2f63';
  const COLORS = ['#ff5a5f', '#4d96ff', '#3fc46a', '#ffb020', '#b79bff', '#ff9f43', '#2ec4b6', '#ff8fc7'];
  const WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
  const L = k => ({ k: 'new_nn_' + k, t: NEW[k] });
  const NEW = {
    how: 'Listen to Ollie, then tap the answer.',
    find: 'Find the number', that_is: 'That is', dots_clue: 'It is this many.',
    word_q: 'Which word says', word_says: 'That word says',
    same_q: 'Which row has more? Or are they the same?', same_clue: "Let's line them up. Now look.",
    top_more: 'The top row has more.', bot_more: 'The bottom row has more.', same_yes: 'They are the same! Moving them does not change how many.',
    top: 'The top row.', bot: 'The bottom row.', same: 'The same.',
    cubes_pencil: 'How many cubes long is the pencil?', cubes_ribbon: 'How many cubes long is the ribbon?', cubes_worm: 'How many cubes long is the worm?',
    cubes_clue: 'Count the cubes, from one end to the other.', cubes: 'cubes long.',
    ruler_pencil: 'How long is the pencil? Look at the ruler.', ruler_ribbon: 'How long is the ribbon? Look at the ruler.', ruler_worm: 'How long is the worm? Look at the ruler.',
    ruler_clue: 'It starts at zero. Look where it ends.', cm: 'centimeters.',
    g_howmany: 'How many', g_are: 'are there?', g_most: 'Which snack has the most?', g_fewest: 'Which snack has the fewest?',
    g_more: 'How many more', g_than: 'than', g_clue: 'Count the pictures in each row.', g_most_is: 'has the most.', g_fewest_is: 'has the fewest.',
    cmp_greater: 'Which number is greater?', cmp_smaller: 'Which number is smaller?', cmp_clue: 'Look at the tens first. More tens make a greater number.',
    is_greater: 'is greater.', is_smaller: 'is smaller.',
    bar_parts: 'The parts are', bar_all: 'How many in all?', bar_whole: 'The whole is', bar_onepart: 'One part is', bar_missing: 'What is the missing part?',
    bar_top: 'The top bar is', bar_bottom: 'The bottom bar is', bar_more: 'How many more is the top bar?', bar_more_is: 'more.',
    bar_clue_all: 'Put the two parts together to make the whole.', bar_clue_part: 'Take the part you know away from the whole.', bar_clue_cmp: 'Look at the part of the top bar that sticks out.',
  };
  const YES = { k: 'fb_yes', t: 'Yes!' }, TRY = { k: 'fb_try', t: "Let's try another one." };
  const num = n => LG.kit.numParts(n);
  const fresh = (c, list, pre) => { const r = new Set(c.recent || []), ok = list.filter(x => !r.has(pre + x)); return c.pick(ok.length ? ok : list); };
  const numCard = (n, o) => Object.assign({ id: 'n' + n, label: String(n), html: `<span class="nn-num">${n}</span>` }, o || {});
  const near = (c, n, lo, hi, k) => { const s = new Set([n]); let t = 0; while (s.size < k && t++ < 99) { const d = c.pick([-2, -1, 1, 2, 3, -3]); const x = n + d; if (x >= lo && x <= hi) s.add(x); } return c.shuffle([...s]); };
  const dots = n => `<span class="nn-dots">${Array.from({ length: n }, () => '<i></i>').join('')}</span>`;
  const q$ = s => (typeof document !== 'undefined' && document.querySelector ? document.querySelector(s) : null);
  const addCls = cl => { const g = q$('.game.k-nn'); if (g) g.classList.add(cl); };

  /* --- Beginner: find the number --- */
  function find(c) {
    const max = c.easy ? 5 : 10, n = fresh(c, Array.from({ length: max }, (_, i) => i + 1), 'find:'), k = c.easy ? 3 : 4;
    const ns = near(c, n, 0, max, k), cards = ns.map(x => numCard(x, { ok: x === n }));
    const ask = [L('find')].concat(num(n));
    return { key: 'find:' + n, type: 'find', answer: 'n' + n, cards, cls: 'n' + cards.length + ' nn-nums',
      caption: `Find the number ${n}.`, prompt: ask, target: '<span class="nn-ask">?</span>',
      onHint(h) { if (h >= 2) { const t = q$('.k-q'); if (t) t.innerHTML = dots(n); } },
      hint2: [L('dots_clue')].concat(ask), hint2Caption: `It is this many. Find ${n}.`, hint2Drop: true,
      hint3: num(n), hint3Caption: `This is ${n}! Can you tap it?`,
      right: () => ({ caption: `Yes! That is ${n}.`, parts: [YES, L('that_is')].concat(num(n)) }),
      wrong: cd => ({ caption: `That is ${cd.label}.`, parts: [L('that_is')].concat(num(+cd.label), [TRY]) }) };
  }

  /* --- Kindergarten: number words --- */
  function words(c) {
    const n = fresh(c, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 'word:'), ns = near(c, n, 1, 10, 3);
    const cards = ns.map(x => ({ id: 'w' + x, label: WORD[x], ok: x === n, html: `<span class="nn-word">${WORD[x]}</span>` }));
    const ask = [L('word_q')].concat(num(n));
    return { key: 'word:' + n, type: 'words', answer: 'w' + n, cards, cls: 'n3 nn-words',
      caption: `Which word says ${n}?`, prompt: ask, target: `<span class="nn-num">${n}</span>`,
      hint2: ask, hint2Caption: `One is gone. Which word says ${n}?`, hint2Drop: true,
      hint3: num(n), hint3Caption: `"${WORD[n]}" says ${n}! Can you tap it?`,
      right: () => ({ caption: `Yes! "${WORD[n]}" says ${n}.`, parts: [YES, L('word_says')].concat(num(n)) }),
      wrong: cd => ({ caption: `That word says ${WORD.indexOf(cd.label)}.`, parts: [L('word_says')].concat(num(WORD.indexOf(cd.label)), [TRY]) }) };
  }

  /* --- Kindergarten: still the same (two rows, one spread out) --- */
  function same(c) {
    const a = 3 + c.rnd(c.easy ? 3 : 5), kind = fresh(c, ['same', 'same', 'top', 'bot'], 'same:'), b = kind === 'same' ? a : Math.max(2, a + (c.rnd(2) ? 1 : -1) * (c.easy ? 2 : 1));
    /* the row with more is never the longer-looking one: the smaller (or equal) row is the one spread out, so counting beats looking */
    let top = a, bot = b; if (kind === 'top' && top < bot) [top, bot] = [bot, top]; if (kind === 'bot' && bot < top) [top, bot] = [bot, top];
    const spread = kind === 'same' ? c.pick(['top', 'bot']) : kind === 'top' ? 'bot' : 'top', col = c.pick(COLORS), col2 = c.pick(COLORS.filter(x => x !== col));
    const row = (n, cl, wide) => `<div class="nn-row ${wide ? 'wide' : ''}" style="--n:${n}">${Array.from({ length: n }, () => `<i style="background:${cl}"></i>`).join('')}</div>`;
    const board = `<div class="nn-rows">${row(top, col, spread === 'top')}${row(bot, col2, spread === 'bot')}</div>`;
    const ans = kind;
    const mini = (t, b, eq) => mk(`${[0, 1, 2].map(i => `<circle cx="${18 + i * 26}" cy="22" r="9" fill="${t ? col : '#ddd8ee'}"/><circle cx="${18 + i * 26}" cy="56" r="9" fill="${b ? col2 : '#ddd8ee'}"/>`).join('')}${eq ? '<path d="M86 32h16M86 46h16" stroke-width="5"/>' : ''}`, `0 0 ${eq ? 108 : 88} 78`, 'art nn-mini');
    const cards = [{ id: 'top', label: 'The top row', html: mini(true, false), hear: [L('top')] }, { id: 'same', label: 'The same', html: mini(true, true, true), hear: [L('same')] }, { id: 'bot', label: 'The bottom row', html: mini(false, true), hear: [L('bot')] }].map(x => Object.assign(x, { ok: x.id === ans }));
    const say = { top: L('top_more'), bot: L('bot_more'), same: L('same_yes') };
    return { key: `same:${kind}:${top}:${bot}`, type: 'same', answer: ans, cards, cls: 'n3 nn-same', board: it => `${board}<div class="cards">${it.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div>`,
      caption: 'Which row has more? Or are they the same?', prompt: [L('same_q')], target: '<span class="nn-ask">?</span>',
      onHint(h) { if (h >= 2) addCls('nn-lined'); },
      hint2: [L('same_clue'), L('same_q')], hint2Caption: "Let's line them up. Now look.", hint2Drop: false,
      hint3: [say[ans]], hint3Caption: 'This one! Can you tap it?',
      right: () => ({ caption: { top: 'Yes! The top row has more.', bot: 'Yes! The bottom row has more.', same: 'Yes! They are the same.' }[ans], parts: [YES, say[ans]] }),
      wrong: () => ({ caption: "Let's count each row.", parts: [TRY] }) };
  }

  /* --- 1st grade: measuring --- */
  const THING = {
    pencil: (w, col) => `<rect x="10" y="6" width="${w - 22}" height="18" fill="${col}"/><rect x="0" y="6" width="10" height="18" rx="3" fill="#ff8fc7"/><path d="M${w - 12} 6L${w} 15L${w - 12} 24Z" fill="#ffe0b8"/><path d="M${w - 4} 12.5L${w} 15L${w - 4} 17.5Z" fill="${INK}"/>`,
    ribbon: (w, col) => `<rect x="0" y="7" width="${w}" height="16" fill="${col}"/>`,
    worm: (w, col) => `<rect x="0" y="5" width="${w}" height="20" rx="10" fill="${col}"/><circle cx="${w - 9}" cy="12" r="2.6" fill="${INK}"/>`,
  };
  function length(c) {
    const n = fresh(c, c.easy ? [2, 3, 4, 5] : [3, 4, 5, 6, 7, 8, 9], 'len:'), thing = c.pick(Object.keys(THING)), U = 22, col = c.pick(COLORS);
    const W = n * U, cubes = Array.from({ length: n + 2 }, (_, i) => `<g class="nn-cube ${i < n ? 'in' : 'out'}"><rect x="${i * U + 1}" y="34" width="${U - 2}" height="${U - 2}" rx="3" fill="${i < n ? '#ffd93d' : '#ffe9a8'}"/><text class="nn-cn" x="${i * U + U / 2}" y="${34 + U / 2 + 5}" text-anchor="middle" font-size="12">${i + 1}</text></g>`).join('');
    const pic = mk(`<g transform="translate(0 0)">${THING[thing](W, col)}</g>${cubes}`, `-2 0 ${(n + 2) * U + 4} 60`, 'art nn-measure');
    const cards = near(c, n, 1, 12, 3).map(x => numCard(x, { ok: x === n, hear: num(x) }));
    const ask = [L('cubes_' + thing)];
    return { key: `len:${n}:${thing}`, type: 'length', answer: 'n' + n, cards, cls: 'n3 nn-nums', board: it => `<div class="nn-stage">${pic}</div><div class="cards">${it.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div>`,
      caption: NEW['cubes_' + thing], prompt: ask, target: '<span class="nn-ask">?</span>',
      onHint(h) { if (h >= 2) addCls('nn-numbered'); },
      hint2: [L('cubes_clue')].concat(ask), hint2Caption: 'Count the cubes, from one end to the other.', hint2Drop: true,
      hint3: num(n).concat([L('cubes')]), hint3Caption: `${n} cubes long! Can you tap it?`,
      right: () => ({ caption: `Yes! ${n} cubes long.`, parts: [YES].concat(num(n), [L('cubes')]) }),
      wrong: cd => ({ caption: `Not ${cd.label}. Count the cubes under it.`, parts: [TRY] }) };
  }
  function ruler(c) {
    const n = fresh(c, c.easy ? [3, 4, 5, 6] : [3, 4, 5, 6, 7, 8, 9, 10, 11], 'rul:'), thing = c.pick(Object.keys(THING)), U = 24, col = c.pick(COLORS), top = 12;
    const ticks = Array.from({ length: top + 1 }, (_, i) => `<path d="M${i * U} 34v${i % 1 === 0 ? 12 : 6}" stroke-width="2"/><text x="${i * U}" y="62" text-anchor="middle" font-size="12" class="nn-rn">${i}</text>`).join('');
    const halves = Array.from({ length: top }, (_, i) => `<path d="M${i * U + U / 2} 34v6" stroke-width="1.4"/>`).join('');
    const pic = mk(`${THING[thing](n * U, col)}<rect x="-6" y="32" width="${top * U + 12}" height="36" rx="4" fill="#ffe9a8"/>${ticks}${halves}<text x="${top * U - 2}" y="46" font-size="10" text-anchor="end" class="nn-rn">cm</text>
      <path class="nn-end" d="M${n * U} 0v70" stroke="#ff5a5f" stroke-width="2.5" stroke-dasharray="4 4"/>`, `-10 -2 ${top * U + 20} 72`, 'art nn-measure');
    const cards = near(c, n, 1, 12, 3).map(x => numCard(x, { ok: x === n, hear: num(x) }));
    const ask = [L('ruler_' + thing)];
    return { key: `rul:${n}:${thing}`, type: 'ruler', answer: 'n' + n, cards, cls: 'n3 nn-nums', board: it => `<div class="nn-stage">${pic}</div><div class="cards">${it.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div>`,
      caption: NEW['ruler_' + thing], prompt: ask, target: '<span class="nn-ask">?</span>',
      onHint(h) { if (h >= 2) addCls('nn-endline'); },
      hint2: [L('ruler_clue')].concat(ask), hint2Caption: 'It starts at 0. Look where it ends.', hint2Drop: true,
      hint3: num(n).concat([L('cm')]), hint3Caption: `${n} centimeters! Can you tap it?`,
      right: () => ({ caption: `Yes! ${n} centimeters long.`, parts: [YES].concat(num(n), [L('cm')]) }),
      wrong: cd => ({ caption: `Not ${cd.label}. Look where it ends on the ruler.`, parts: [TRY] }) };
  }

  /* --- 1st grade: picture graphs --- */
  const SNACK = { apple: ['snk_s_apple', 'apple', 'snk_apples', 'apples'], strawberry: ['snk_s_strawberry', 'strawberry', 'snk_strawberries', 'strawberries'], cookie: ['snk_s_cookie', 'cookie', 'snk_cookies', 'cookies'], cupcake: ['snk_s_cupcake', 'cupcake', 'snk_cupcakes', 'cupcakes'] };
  const one = s => ({ k: SNACK[s][0], t: SNACK[s][1] }), many = s => ({ k: SNACK[s][2], t: SNACK[s][3] });
  function graph(c) {
    const kinds = c.shuffle(Object.keys(SNACK)).slice(0, 3), counts = c.shuffle([2, 3, 4, 5, 6, 7]).slice(0, 3), cnt = {}; kinds.forEach((k, i) => (cnt[k] = counts[i]));
    const q = fresh(c, c.easy ? ['howmany', 'most'] : ['howmany', 'most', 'fewest', 'more'], 'graph:');
    const grid = `<div class="nn-graph">${kinds.map(k => `<div class="nn-grow"><span class="nn-glab">${mk(M.PIC[k]())}</span>${Array.from({ length: cnt[k] }, () => `<span class="nn-gpic">${mk(M.PIC[k]())}</span>`).join('')}<span class="nn-gnum">${cnt[k]}</span></div>`).join('')}</div>`;
    const by = kinds.slice().sort((a, b) => cnt[b] - cnt[a]);
    let ans, cards, ask, cap, rightP, rightC, model;
    if (q === 'most' || q === 'fewest') {
      const a = q === 'most' ? by[0] : by[2]; ans = 's_' + a;
      cards = kinds.map(k => ({ id: 's_' + k, label: SNACK[k][1], ok: k === a, html: mk(M.PIC[k]()), hear: [one(k)] }));
      ask = [L(q === 'most' ? 'g_most' : 'g_fewest')]; cap = NEW[q === 'most' ? 'g_most' : 'g_fewest'];
      rightP = [YES, many(a), L(q === 'most' ? 'g_most_is' : 'g_fewest_is')]; rightC = `Yes! The ${SNACK[a][3]} have the ${q}.`; model = [many(a), L(q === 'most' ? 'g_most_is' : 'g_fewest_is')];
    } else {
      const a = c.pick(kinds), b = c.pick(kinds.filter(k => cnt[k] < cnt[a])) || null;
      const qq = q === 'more' && b ? 'more' : 'howmany', n = qq === 'more' ? cnt[a] - cnt[b] : cnt[a];
      ans = 'n' + n; cards = near(c, n, 1, 9, 3).map(x => numCard(x, { ok: x === n, hear: num(x) }));
      ask = qq === 'more' ? [L('g_more'), many(a), L('g_than'), many(b)] : [L('g_howmany'), many(a), L('g_are')];
      cap = qq === 'more' ? `How many more ${SNACK[a][3]} than ${SNACK[b][3]}?` : `How many ${SNACK[a][3]} are there?`;
      rightP = [YES].concat(num(n)); rightC = `Yes! ${n}.`; model = num(n);
    }
    return { key: `graph:${q}:${kinds.join(',')}`, type: 'graph', answer: ans, cards, cls: 'n3 nn-g', board: it => `<div class="nn-stage">${grid}</div><div class="cards">${it.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div>`,
      caption: cap, prompt: ask, target: '<span class="nn-ask">?</span>',
      onHint(h) { if (h >= 2) addCls('nn-gcount'); },
      hint2: [L('g_clue')].concat(ask), hint2Caption: 'Count the pictures in each row.', hint2Drop: true,
      hint3: model, hint3Caption: 'This one! Can you tap it?',
      right: () => ({ caption: rightC, parts: rightP }), wrong: () => ({ caption: 'Count the pictures again.', parts: [TRY] }) };
  }

  /* --- 1st grade: compare numbers to 100 --- */
  function cmp100(c) {
    const g = fresh(c, ['greater', 'smaller'], 'cmp:'), sameTens = !c.easy && c.rnd(3) === 0;
    let a = 10 + c.rnd(90), b; let t = 0;
    do { b = sameTens ? Math.floor(a / 10) * 10 + c.rnd(10) : 10 + c.rnd(90); } while ((b === a || (!sameTens && Math.floor(b / 10) === Math.floor(a / 10))) && t++ < 99);
    if (b === a) b = a === 99 ? 98 : a + 1;
    const n = g === 'greater' ? Math.max(a, b) : Math.min(a, b);
    const tens = x => `<small class="nn-to">${Math.floor(x / 10)} tens ${x % 10} ones</small>`;
    const cards = c.shuffle([a, b]).map(x => numCard(x, { ok: x === n, hear: num(x), html: `<span class="nn-num">${x}</span>${tens(x)}` }));
    const ask = [L('cmp_' + g)];
    return { key: `cmp:${g}:${a}:${b}`, type: 'cmp100', answer: 'n' + n, cards, cls: 'n2 nn-nums nn-cmp',
      caption: NEW['cmp_' + g], prompt: ask, target: `<span class="nn-ask">${g === 'greater' ? '&gt;' : '&lt;'}</span>`,
      onHint(h) { if (h >= 2) addCls('nn-showtens'); },
      hint2: [L('cmp_clue')].concat(ask), hint2Caption: 'Look at the tens first.', hint2Drop: false,
      hint3: num(n).concat([L('is_' + g)]), hint3Caption: `${n} is ${g}! Can you tap it?`,
      right: () => ({ caption: `Yes! ${n} is ${g}.`, parts: [YES].concat(num(n), [L('is_' + g)]) }),
      wrong: cd => ({ caption: `${cd.label} is ${g === 'greater' ? 'smaller' : 'greater'}.`, parts: num(+cd.label).concat([L(g === 'greater' ? 'is_smaller' : 'is_greater'), TRY]) }) };
  }

  /* --- 1st grade: bar models (part-whole and comparison). The bars are drawn to scale with faint unit squares, so the picture
     still shows the counting underneath (objects, then pictures, then numbers). --- */
  const AND = { k: 'mt_and', t: 'and' };
  function bars(c) {
    const v = fresh(c, c.easy ? ['total', 'total', 'part'] : ['total', 'part', 'compare'], 'bar:');
    const a = 2 + c.rnd(c.easy ? 5 : 9), b = 1 + c.rnd(c.easy ? 4 : 8), U = 24, colA = '#4d96ff', colB = '#ff9f43';
    const seg = (x, n, col, lab, y, q) => `<rect x="${x}" y="${y}" width="${n * U}" height="34" rx="5" fill="${col}"/>${Array.from({ length: n - 1 }, (_, i) => `<path d="M${x + (i + 1) * U} ${y + 4}v26" stroke="#fff" stroke-width="1.4" opacity=".55"/>`).join('')}<text x="${x + n * U / 2}" y="${y + 24}" text-anchor="middle" font-size="18" font-weight="700" fill="#fff" class="nn-bt ${q ? 'nn-q' : ''}">${lab}</text>`;
    const brace = (x, w, y, lab, q) => `<path d="M${x + 2} ${y}q0 -10 10 -10H${x + w / 2 - 8}q8 0 8 -9q0 9 8 9H${x + w - 12}q10 0 10 10" fill="none" stroke-width="2.6"/><text x="${x + w / 2}" y="${y - 24}" text-anchor="middle" font-size="18" font-weight="700" class="nn-bl ${q ? 'nn-q' : ''}">${lab}</text>`;
    let n, pic, ask, cap, model;
    if (v === 'compare') {
      const big = a + b, W = (big + 1) * U;
      pic = mk(`${seg(0, big, colA, big, 6)}${seg(0, a, colB, a, 52)}<path d="M${a * U + 2} 69H${big * U - 2}" stroke-dasharray="5 4" stroke-width="2.6"/><text x="${(a + big) * U / 2}" y="98" text-anchor="middle" font-size="18" font-weight="700" class="nn-bl nn-q">?</text>`, `-4 0 ${W} 104`, 'art nn-bar');
      n = b; ask = [L('bar_top')].concat(num(big), [L('bar_bottom')], num(a), [L('bar_more')]); cap = `The top bar is ${big}. The bottom bar is ${a}. How many more is the top bar?`; model = num(b).concat([L('bar_more_is')]);
    } else {
      const w = a + b, W = (w + 1) * U;
      if (v === 'total') { n = w; pic = mk(`${brace(0, w * U, 40, '?', true)}${seg(0, a, colA, a, 44)}${seg(a * U, b, colB, b, 44)}`, `-4 0 ${W} 84`, 'art nn-bar'); ask = [L('bar_parts')].concat(num(a), [AND], num(b), [L('bar_all')]); cap = `The parts are ${a} and ${b}. How many in all?`; }
      else { n = b; pic = mk(`${brace(0, w * U, 40, w)}${seg(0, a, colA, a, 44)}${seg(a * U, b, colB, '?', 44, true)}`, `-4 0 ${W} 84`, 'art nn-bar'); ask = [L('bar_whole')].concat(num(w), [L('bar_onepart')], num(a), [L('bar_missing')]); cap = `The whole is ${w}. One part is ${a}. What is the missing part?`; }
      model = num(n);
    }
    const cards = near(c, n, 1, 20, 3).map(x => numCard(x, { ok: x === n, hear: num(x) }));
    return { key: `bar:${v}:${a}:${b}`, type: 'bars', answer: 'n' + n, cards, cls: 'n3 nn-nums', board: it => `<div class="nn-stage">${pic}</div><div class="cards">${it.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div>`,
      caption: cap, prompt: ask, target: '<span class="nn-ask">?</span>',
      onHint(h) { if (h >= 2) addCls('nn-units'); },
      hint2: [L(v === 'compare' ? 'bar_clue_cmp' : v === 'total' ? 'bar_clue_all' : 'bar_clue_part')].concat(ask), hint2Caption: v === 'compare' ? 'Look at the part that sticks out.' : v === 'total' ? 'Put the parts together.' : 'Take the part you know away from the whole.', hint2Drop: true,
      hint3: model, hint3Caption: 'This one! Can you tap it?',
      right: () => ({ caption: `Yes! ${n}.`, parts: [YES].concat(num(n)) }), wrong: () => ({ caption: 'Look at the bars again.', parts: [TRY] }) };
  }

  const SKILLS = {
    B: [{ id: 'find', label: 'Find the number (0 to 10)' }],
    K: [{ id: 'words', label: 'Number words one to ten' }, { id: 'same', label: 'Still the same: moving things does not change how many' }],
    1: [{ id: 'length', label: 'Measure with cubes' }, { id: 'ruler', label: 'Measure with a ruler (centimeters)' }, { id: 'graph', label: 'Picture graphs' }, { id: 'cmp100', label: 'Compare numbers to 100' }, { id: 'bars', label: 'Bar models: parts, whole and how many more' }],
  };
  const F = { find, words, same, length, ruler, graph, cmp100, bars };
  LG.kit.register({
    id: 'nn', how: [L('how')], readHow: 'Read the question, then tap the answer.', skills: SKILLS, total: 6, newLines: NEW,
    make(lv, c) { const sk = c.skill && SKILLS[lv].some(s => s.id === c.skill) ? c.skill : c.pick(SKILLS[lv]).id; const it = F[sk](c); it.skill = sk;
      if (it.board) { const b = it.board; it.board = (i, k) => `<div class="nn-board">${b(i, k)}</div>`; }   // the picture and the cards share one grid cell
      return it; },
    check(it) {
      if (it.cards.filter(x => x.ok).length !== 1) return 'one right answer';
      if (new Set(it.cards.map(x => x.id)).size !== it.cards.length) return 'card ids unique';
      if (!it.cards.some(x => x.id === it.answer && x.ok)) return 'answer is the right card';
    },
  });
})(window.LG = window.LG || {});
