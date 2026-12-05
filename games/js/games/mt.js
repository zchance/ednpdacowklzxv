/* Make Ten (Requirements Spec v1.0, 5.3).
   Beginner (MT-008): make 5 with a five-frame or a hand of fingers, groups up to 5 at a glance, and a face-up pair match for 5.
     Make 10 (two five-frames, two hands) is added only after making 5 is mastered (MT-AC-001).
   Kindergarten (MT-009): every pair that makes 10 (0 and 10 through 10 and 0), breaking 2 to 10 into two parts in two ways,
     teen numbers as a full ten-frame and some ones, and a face-down memory pair match for 10 (MT-005).
   A finger tool (two tappable hands) is on every "how many more" item (MT-003). A wrong number fills the frame so the child sees
   over or under, and Pip asks to fix it with no negative words (MT-016, MT-AC-002). Right answers say the bond (MT-004). */
/* 1st grade (MT-010): number bonds within 20, fact families, make-ten strategy, missing numbers in any position.
   2nd grade (MT-011): quick recall within 20, make 100 with tens, make the next ten, bonds to 100 with tens and ones.
   3rd grade (beyond the numbered requirements, see ALIGNMENT.md): multiplication/division fact families within 100, missing factors, bonds to 1,000.
   Every level is a short list of skills (LVL-001); the kit asks for the skill she needs next (c.skill) and eases off when c.easy. */
(function (LG) {
  const A = LG.art, M = A.more;
  const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  const num = n => ({ k: 'num_' + n, t: W[n][0].toUpperCase() + W[n].slice(1) + '.' });
  const AND = { k: 'mt_and', t: 'and' }, MAKE = { k: 'mt_makes', t: 'make' };
  const nump = n => (n <= 20 ? [num(n)] : LG.kit.api.numParts(n));
  const bond = (a, b, t) => (t === 5 || t === 10 ? [num(a), AND, num(b), { k: 'mt_make_' + t, t: `make ${W[t]}!` }] : [num(a), AND, num(b), MAKE, num(t)]);
  const numCard = (n, dots) => ({ id: 'n' + n, label: String(n), hear: nump(n), html: `<span class="num"><b>${n}</b>${dots ? M.dots(n, '#4d96ff') : ''}</span>` });
  const fresh = (c, arr, pre) => { const f = arr.filter(x => !c.recent.includes(pre + x)); return c.pick(f.length ? f : arr); };
  const handsHTML = (n, size, tap) => `<div class="mt-hands${tap ? ' tool' : ''}">${A.mt.hand(Math.min(n, 5), { tap, base: 0 })}${size === 10 ? A.mt.hand(Math.max(0, n - 5), { tap, base: 5, flip: true }) : ''}${tap ? '<b class="mt-fcount">0</b>' : ''}</div>`;

  /* MT-AC-001: Beginner stays on 5 until making 5 is mastered (85% first try over 20 items, 2 sessions). */
  function fiveMastered(c) {
    const five = (c.history || []).filter(i => i.l === 'B' && /^m5:/.test(i.q));
    const done = five.filter(i => i.ok), ft = done.filter(i => i.ft).length, bad = five.filter(i => !i.ok).length;
    return done.length >= 20 && ft / Math.max(1, ft + bad) >= 0.85 && new Set(five.map(i => i.sess)).size >= 2;
  }
  /* MT-014: at Kindergarten, prefer the pairs to 10 with the fewest first-try wins so every pair gets practice. */
  function weakPair(c) {
    const ft = {}; for (let f = 0; f <= 10; f++) ft[f] = 0;
    (c.history || []).forEach(i => { const m = /^m10:(\d+)$/.exec(i.q || ''); if (m && i.ft && i.l === 'K') ft[+m[1]]++; });
    const min = Math.min(...Object.values(ft)), pool = Object.keys(ft).map(Number).filter(f => ft[f] <= min + 1 && !c.recent.includes('m10:' + f));
    return c.pick(pool.length ? pool : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  }

  /* ---- how many more (frame or fingers), with the finger tool ---- */
  function more(lv, c, forced) {
    const K = lv === 'K', size = forced || (K ? 10 : 5);
    const f = K ? weakPair(c) : fresh(c, size === 5 ? [1, 2, 3, 4] : [2, 3, 4, 5, 6, 7, 8], `m${size}:`), a = size - f;
    const fingers = !K && c.rnd(2) === 0;   // Beginner: "3 fingers up, how many more to make 5?"
    const near = []; for (let d = 1; d <= 3; d++) { if (a - d >= 0) near.push(a - d); if (a + d <= size) near.push(a + d); }
    const opts = c.shuffle([a].concat(c.shuffle(near.slice(0, 4)).slice(0, 2)));
    const cards = opts.map(n => Object.assign(numCard(n, !K), { ok: n === a }));
    const q = size === 5 ? { k: 'mt_q5', t: 'How many more make five?' } : { k: 'mt_q10', t: 'How many more make ten?' };
    const lead = fingers ? [num(f), f === 1 ? { k: 'mt_finger_up', t: 'finger up.' } : { k: 'mt_fingers_up', t: 'fingers up.' }] : [];
    const frameEl = () => document.querySelector('.k-q .mtf');
    const show = (add) => { const e = frameEl(); if (e) e.innerHTML = fingers ? handsHTML(f + Math.min(add, size - f), size, false) + (f + add > size ? `<span class="mt-extra">+${f + add - size}</span>` : '') : A.mt.frameOver(size, f, add); };
    const it = { key: `m${size}:${f}`, type: 'more', answer: 'n' + a, cards, cls: 'n3 mt mt' + size + (fingers ? ' mt-fing' : ''),
      caption: `${fingers ? f + (f === 1 ? ' finger' : ' fingers') + ' up. ' : ''}How many more make ${size}?`,
      prompt: lead.concat([q]), promptShort: lead.concat([q]),
      target: `<span class="mtf">${fingers ? handsHTML(f, size, false) : A.mt.frameOver(size, f, 0)}</span>`,
      board: () => `<div class="mt-board"><div class="cards">${cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div>${handsHTML(0, size, true)}</div>`,
      right: () => { show(a); return { caption: `Yes! ${f} and ${a} make ${size}!`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(bond(f, a, size)) }; },
      wrong: card => {
        const n = +card.id.slice(1); show(n); setTimeout(() => show(0), 2600);
        return n > a ? { caption: `${f} and ${n} is more than ${size}. Let's fix it.`, parts: [{ k: 'mt_over', t: "Look, some don't fit. That's more than we need. Let's fix it." }] }
                     : { caption: `There are still empty spaces. Let's fix it.`, parts: [{ k: 'mt_under', t: 'Look, there are still empty spaces. Let\'s fix it.' }] };
      },
      hint1: lead.concat([q]),
      hint2Replace: [{ k: 'mt_empty', t: 'Count the empty boxes.' }], hint2Caption: fingers ? 'Count the fingers still down.' : 'Count the empty boxes.',
      onHint(lv2) { if (lv2 === 2 && !fingers) document.querySelectorAll('.k-q .frame-art rect').forEach((r, i) => { if (i >= f) r.classList.add('mt-emptyglow'); }); },
      hint3: Array.from({ length: a }, (_, i) => num(i + 1)).concat(bond(f, a, size)), hint3Caption: `${a}! ${f} and ${a} make ${size}. Can you tap it?`,
      act(act, el, api) { if (act !== 'mt-finger') return; const on = !el.classList.contains('on'); fingerToggle(el, on, api); },
    };
    return it;
  }
  function fingerToggle(el, on, api) {
    const hands = el.closest('.mt-hands'); if (!hands) return;
    const n = Math.max(0, hands.querySelectorAll('.mt-finger.on').length + (on ? 1 : -1)), size = hands.querySelectorAll('.mt-hand').length * 5;
    hands.outerHTML = handsHTML(n, size, true);
    const cnt = document.querySelector('.mt-hands.tool .mt-fcount'); if (cnt) cnt.textContent = n;
    api.sfx('pop'); if (n > 0) api.say([num(n)]);
  }

  /* ---- at a glance (Beginner): how many dots, up to 5 ---- */
  function glance(lv, c) {
    const n = fresh(c, [1, 2, 3, 4, 5], 'g:'), pats = c.shuffle([1, 2, 3, 4, 5].filter(x => x !== n)).slice(0, 2);
    const cards = c.shuffle([n].concat(pats)).map(x => Object.assign(numCard(x, false), { ok: x === n }));
    const q = { k: 'mt_glance_q', t: 'How many dots?' };
    return { key: 'g:' + n, type: 'glance', answer: 'n' + n, cards, cls: 'n3 mt mt-glance',
      caption: 'How many dots?', prompt: [q], promptShort: [q],
      target: `<span class="mtf mt-dice">${M.dots(n, '#ff5a5f', 100, 44)}</span>`,
      right: () => ({ caption: `Yes! ${n}!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, num(n)] }),
      wrong: cd => ({ caption: `That is ${cd.id.slice(1)}. Let's count the dots.`, parts: [{ k: 'mt_countdots', t: "Let's count the dots." }].concat(Array.from({ length: n }, (_, i) => num(i + 1))) }),
      hint2Replace: [{ k: 'mt_countdots', t: "Let's count the dots." }], hint2Caption: "Let's count the dots.", hint3: [num(n)], hint3Caption: `${n}! Can you tap it?` };
  }

  /* ---- pair match (MT-005): Beginner face up, Kindergarten face down (memory) ---- */
  function pairs(lv, c, forced) {
    const K = lv === 'K', t = forced || (K ? 10 : 5);
    const firsts = t === 5 ? c.shuffle([1, 2, c.pick([1, 2])]) : c.shuffle([1, 2, 3, 4, 5]).slice(0, 3);
    const deck = c.shuffle(firsts.flatMap((x, j) => [{ v: x, p: j }, { v: t - x, p: j }])).map((d, i) => Object.assign(d, { id: 'k' + i }));
    const q = { k: 'mt_pair_q' + t, t: `Find two cards that make ${W[t]}.` };
    const it = { key: `p${t}:` + firsts.join(','), type: 'pairs', t, deck, open: [], matched: [], answer: null, cls: 'mt mt-pairs' + (K ? ' mt-memory' : ''),
      cards: deck.map(d => ({ id: d.id, label: K ? 'card' : String(d.v) })),
      caption: `Find two cards that make ${t}.`, prompt: [q], promptShort: [q],
      target: `<span class="mtf mt-goal"><b>${t}</b></span>`,
      extraKeys: ['mt_makes', 'mt_and', 'mt_flipback', 'mt_allpairs'].concat(Array.from({ length: t + 1 }, (_, i) => 'num_' + i)),
      board: () => `<div class="cards mt-deck">${deck.map(d => `<div class="card mt-pc${K ? '' : ' up'}" role="button" tabindex="0" data-act="k-card" data-id="${d.id}" aria-label="${K ? 'card' : d.v}">
          <span class="pic"><span class="mt-face"><b>${d.v}</b>${M.dots(d.v, '#4d96ff', 100, 44)}</span><span class="mt-back">?</span></span><span class="fnd">${A.star('#ffd93d')}</span></div>`).join('')}</div>`,
      get hint3() { return []; },
      hintEl: () => { const d = it.open.length ? deck.find(x => x.p === deck.find(y => y.id === it.open[0]).p && x.id !== it.open[0]) : deck.find(x => !it.matched.includes(x.id)); return d && document.querySelector(`[data-act="k-card"][data-id="${d.id}"]`); },
      demoEl: () => document.querySelector(`[data-act="k-card"][data-id="${deck[0].id}"]`),
      tap(id, api) {
        const d = deck.find(x => x.id === id), e = api.el(id); if (!d || it.matched.includes(id) || it.open.includes(id) || it.busy) return;
        const FL = K ? 'up' : 'sel'; e.classList.add(FL); api.sfx('pop'); it.open.push(id);
        if (it.open.length === 1) { api.say([num(d.v)]).then(ok => { if (ok) api.armIdle(); }); return; }
        const o = deck.find(x => x.id === it.open[0]), oe = api.el(o.id), sum = o.v + d.v; it.open = [];
        document.querySelectorAll('.glow,.arrow').forEach(x => x.classList.remove('glow', 'arrow'));
        if (sum === t) {
          it.matched.push(o.id, d.id); oe.classList.add('found', 'up'); e.classList.add('found', 'up'); oe.classList.remove('sel'); e.classList.remove('sel');
          if (it.matched.length === deck.length) { api.right(e, { caption: `You found all the pairs that make ${t}!`, parts: bond(o.v, d.v, t).concat([{ k: 'mt_allpairs', t: 'You found all the pairs!' }]) }); return; }
          api.sfx('ok'); api.say(bond(o.v, d.v, t)).then(ok => { if (ok) api.armIdle(); });
        } else {
          it.busy = true;
          api.wrong(null, { caption: `${o.v} and ${d.v} make ${sum}. Let's look again.`, parts: [num(o.v), AND, num(d.v), MAKE, num(sum), { k: 'mt_flipback', t: "Let's look again." }] }, { a: o.v + '+' + d.v });
          setTimeout(() => { e.classList.remove(FL); oe.classList.remove(FL); it.busy = false; }, 1600);
        }
      },
    };
    return it;
  }

  /* ---- break apart (Kindergarten): show n as two parts, find two ways ---- */
  function apart(lv, c) {
    const n = fresh(c, [4, 5, 6, 7, 8, 9, 10], 'ap:');
    const ways = c.shuffle(Array.from({ length: n - 1 }, (_, i) => [i + 1, n - i - 1]).filter(([x, y]) => x >= y)).slice(0, 2);
    const bad = [];
    while (bad.length < 2) { const x = 1 + c.rnd(n), y = Math.max(1, n - x + (c.rnd(2) ? 1 : -1)); if (x + y !== n && x <= 10 && y <= 10 && !bad.some(b => b[0] === x && b[1] === y)) bad.push([x, y]); }
    const opts = c.shuffle(ways.map(w => ({ w, ok: true })).concat(bad.map(w => ({ w, ok: false }))));
    const cards = opts.map((o, i) => ({ id: 'w' + i, label: `${o.w[0]} and ${o.w[1]}`, ok: o.ok, x: o.w[0], y: o.w[1],
      html: `<span class="mt-parts"><span class="mt-two">${M.dots(o.w[0], '#ff5a5f', 100, 44)}${M.dots(o.w[1], '#4d96ff', 100, 44)}</span><b>${o.w[0]} and ${o.w[1]}</b></span>` }));
    const q = [{ k: 'mt_show', t: 'Show' }, num(n), { k: 'mt_twoparts', t: 'as two parts. Find two ways!' }];
    const it = { key: 'ap:' + n, type: 'apart', found: [], answer: cards.find(x => x.ok).id, cards, cls: 'n4 mt mt-apart',
      caption: `Show ${n} as two parts. Find two ways!`, prompt: q, promptShort: q,
      target: `<span class="mtf mt-goal"><b>${n}</b>${M.dots(n, '#ff9f43', 100, 44)}</span>`,
      extraKeys: ['mt_another', 'mt_makes', 'mt_fixit', 'mt_addparts'],
      hintEl: () => { const x = cards.find(cd => cd.ok && !it.found.includes(cd.id)); return x && document.querySelector(`[data-act="k-card"][data-id="${x.id}"]`); },
      hint2Replace: [{ k: 'mt_addparts', t: 'Count both colors together.' }], hint2Caption: 'Count both colors together.',
      tap(id, api) {
        const cd = cards.find(x => x.id === id), e = api.el(id); if (!cd || it.found.includes(id)) return;
        if (!cd.ok) { api.wrong(e, { caption: `${cd.x} and ${cd.y} make ${cd.x + cd.y}. Let's fix it.`, parts: [num(cd.x), AND, num(cd.y), MAKE, num(cd.x + cd.y), { k: 'mt_fixit', t: "Let's fix it." }] }, { a: cd.x + '+' + cd.y }); return; }
        it.found.push(id); e.classList.add('found');
        document.querySelectorAll('.glow,.arrow').forEach(x => x.classList.remove('glow', 'arrow'));
        if (it.found.length === 2) { api.right(e, { caption: `Yes! ${cd.x} and ${cd.y} make ${n} too!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, num(cd.x), AND, num(cd.y), MAKE, num(n)] }); return; }
        it.answer = cards.find(x => x.ok && !it.found.includes(x.id)).id; api.K.hint = 0; api.sfx('ok');
        api.say([num(cd.x), AND, num(cd.y), MAKE, num(n), { k: 'mt_another', t: 'Find another way!' }]).then(ok => { api.setCap('Find another way!'); if (ok) api.armIdle(); });
      },
    };
    return it;
  }

  /* ---- teen numbers (Kindergarten): a full ten-frame and some ones ---- */
  function teen(lv, c) {
    const n = fresh(c, [11, 12, 13, 14, 15, 16, 17, 18, 19], 'tn:'), ones = n - 10;
    const opts = c.shuffle([n].concat(c.shuffle([n - 1, n + 1, 10 + (ones + 3) % 10 || 13].filter(x => x !== n && x >= 11 && x <= 20)).slice(0, 2)));
    const cards = opts.map(x => Object.assign(numCard(x, false), { ok: x === n }));
    const q = { k: 'mt_teen_q', t: 'Ten and some more. What number is it?' };
    return { key: 'tn:' + n, type: 'teen', answer: 'n' + n, cards, cls: 'n3 mt mt-teen',
      caption: 'Ten and some more. What number is it?', prompt: [q], promptShort: [q],
      target: `<span class="mtf mt-teenf">${M.frame(10, 10)}<span class="mt-ones">${M.dots(ones, '#4d96ff', 100, 44)}</span></span>`,
      right: () => ({ caption: `Yes! 10 and ${ones} make ${n}!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: 'mt_tenand', t: 'Ten and' }, num(ones), MAKE, num(n)] }),
      wrong: cd => ({ caption: `That is ${cd.id.slice(1)}. Let's count on from ten.`, parts: [num(+cd.id.slice(1)), { k: 'mt_counton', t: "Let's count on from ten." }] }),
      hint2Replace: [{ k: 'mt_counton', t: "Let's count on from ten." }], hint2Caption: "Let's count on from ten.",
      hint3: [num(10)].concat(Array.from({ length: ones }, (_, i) => num(11 + i))), hint3Caption: `${n}! Can you tap it?` };
  }


  /* ---- equation items for 1st-3rd grade: one blank, pick the number that completes it ---- */
  const OPS = { '+': { k: 'nw_plus', t: 'plus' }, '−': { k: 'nw_minus', t: 'minus' }, '×': { k: 'nw_times', t: 'times' }, '÷': { k: 'nw_divided', t: 'divided by' }, '=': { k: 'nw_equals', t: 'equals' } };
  const NP = n => LG.kit.numParts(n);
  function eqSpeech(tk, fill) { return tk.flatMap(x => x === 'Q' ? (fill == null ? [{ k: 'nw_what', t: 'what number' }] : NP(fill)) : OPS[x] ? [OPS[x]] : NP(x)); }
  function eqHTML(tk, fill) { return tk.map(x => x === 'Q' ? `<i class="mt-blank">${fill == null ? '?' : fill}</i>` : `<span class="${OPS[x] ? 'op' : 'nm'}">${x}</span>`).join(''); }
  const near = (a, lim, c, step = 1) => { const o = new Set(); for (const d of c.shuffle([1, 2, 3, 4, -1, -2, -3, -4])) { const v = a + d * step; if (v >= 0 && v <= lim && v !== a && o.size < 2) o.add(v); } let g = 0; while (o.size < 2 && g++ < 20) { const v = c.rnd(lim + 1); if (v !== a) o.add(v); } return [...o]; };
  /* each generator returns { tk, ans, wrongs, fam } : tk are the equation tokens (numbers, operators, 'Q'), fam an optional [a,b,c] family triangle */
  const R = (c, lo, hi) => lo + c.rnd(hi - lo + 1);
  const GEN = {
    /* 1st grade */
    bonds20(c) { const T = R(c, 11, c.easy ? 14 : 20), a = R(c, T - 10 < 1 ? 1 : T - 10, 9), b = T - a, flip = c.rnd(2); return flip ? { tk: [a, '+', 'Q', '=', T], ans: b } : { tk: ['Q', '+', b, '=', T], ans: a }; },
    family(c) { const a = R(c, 3, 9), b = R(c, 4, 9), T = a + b, v = c.rnd(4); return { fam: [a, b, T], ...[{ tk: [a, '+', b, '=', 'Q'], ans: T }, { tk: [T, '−', a, '=', 'Q'], ans: b }, { tk: [T, '−', b, '=', 'Q'], ans: a }, { tk: [b, '+', a, '=', 'Q'], ans: T }][v] }; },
    strategy(c) { const a = R(c, 6, 9), b = R(c, 11 - a + 1, 9), k = 10 - a, v = c.rnd(2); return v ? { tk: [a, '+', b, '=', a, '+', k, '+', 'Q'], ans: b - k, strat: 1 } : { tk: [a, '+', b, '=', 10, '+', 'Q'], ans: a + b - 10, strat: 1 }; },
    missing(c) { const T = R(c, 8, c.easy ? 12 : 20), a = R(c, 2, T - 2), b = T - a, v = c.rnd(5); return [{ tk: ['Q', '+', b, '=', T], ans: a }, { tk: [a, '+', 'Q', '=', T], ans: b }, { tk: [T, '−', 'Q', '=', a], ans: b }, { tk: ['Q', '−', a, '=', b], ans: T }, { tk: [T, '=', 'Q', '+', b], ans: a }][v]; },
    /* 2nd grade */
    fluency20(c) { const a = R(c, 3, 9), b = R(c, 4, 9), sub = c.rnd(3) === 0; return sub ? { tk: [a + b, '−', a, '=', 'Q'], ans: b } : { tk: [a, '+', b, '=', 'Q'], ans: a + b }; },
    hundred(c) { const a = R(c, 1, 9) * 10; return { tk: [a, '+', 'Q', '=', 100], ans: 100 - a, step: 10 }; },
    nextten(c) { const t = R(c, 2, 9) * 10, o = R(c, 1, 9), a = t - 10 + o; return { tk: [a, '+', 'Q', '=', t], ans: 10 - o }; },
    bonds100(c) { const a = R(c, 11, 89); const ten = a % 10 === 0; return { tk: [a, '+', 'Q', '=', 100], ans: 100 - a, step: ten ? 10 : 1 }; },
    /* 3rd grade */
    factfam(c) { const a = R(c, 2, 9), b = R(c, 2, 9), T = a * b, v = c.rnd(4); return { fam: [a, b, T], ...[{ tk: [a, '×', b, '=', 'Q'], ans: T }, { tk: [T, '÷', a, '=', 'Q'], ans: b }, { tk: [T, '÷', b, '=', 'Q'], ans: a }, { tk: [b, '×', a, '=', 'Q'], ans: T }][v] }; },
    missingfactor(c) { const a = R(c, 2, 9), b = R(c, 2, 9); return c.rnd(2) ? { tk: [a, '×', 'Q', '=', a * b], ans: b } : { tk: ['Q', '×', b, '=', a * b], ans: a }; },
    divfact(c) { const a = R(c, 2, 9), b = R(c, 2, 9), v = c.rnd(2); return v ? { tk: [a * b, '÷', a, '=', 'Q'], ans: b } : { tk: [a * b, '÷', 'Q', '=', a], ans: b }; },
    bonds1000(c) { const h = c.rnd(3) ? R(c, 1, 9) * 100 : R(c, 11, 99) * 10; return { tk: [h, '+', 'Q', '=', 1000], ans: 1000 - h, step: h % 100 ? 10 : 100 }; },
  };
  const LIM = { bonds20: 20, family: 20, strategy: 10, missing: 20, fluency20: 20, hundred: 100, nextten: 10, bonds100: 100, factfam: 81, missingfactor: 9, divfact: 9, bonds1000: 1000 };
  function eq(lv, c) {
    const sk = c.skill || ({ 1: 'bonds20', 2: 'fluency20', 3: 'factfam' })[lv]; let g = GEN[sk](c); for (let t = 0; t < 12 && c.recent.includes(`${sk}:${g.tk.join('')}`); t++) g = GEN[sk](c);
    const lim = LIM[sk], step = g.step || 1, key = `${sk}:${g.tk.join('')}`;
    let ans = g.ans, w = near(ans, lim, c, step); if (sk === 'factfam' && g.tk[1] === '×') w = [ans + g.fam[0], ans - g.fam[1]].filter(x => x > 0 && x !== ans).concat(near(ans, lim, c)).slice(0, 2);
    const cards = c.shuffle([ans].concat(w)).map(n => Object.assign(numCard(n, false), { ok: n === ans }));
    const q = sk === 'strategy' ? { k: 'mt_strat', t: 'Make a ten first, then add the rest!' } : g.fam ? { k: 'mt_fam', t: 'Think about the number family.' } : { k: 'mt_eq_q', t: 'Which number completes it?' };
    const stem = eqSpeech(g.tk), full = eqSpeech(g.tk, ans);
    const fam = g.fam ? `<span class="mt-tri">${g.fam.map((x, i) => `<b class="${i === 2 ? 'top' : ''}">${x}</b>`).join('')}</span>` : '';
    return { key, skill: sk, type: 'eq', answer: 'n' + ans, cards, cls: 'n3 mt mt-eq' + (g.fam ? ' mt-famq' : ''),
      caption: g.tk.map(x => x === 'Q' ? '?' : x).join(' '), prompt: [q].concat(stem), promptShort: stem,
      target: `<span class="mtf mt-equation">${fam}<span class="mt-eqt">${eqHTML(g.tk)}</span></span>`,
      right: () => { const e = document.querySelector('.k-q .mt-eqt'); if (e) e.innerHTML = eqHTML(g.tk, ans); return { caption: `Yes! ${g.tk.map(x => x === 'Q' ? ans : x).join(' ')}`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(full) }; },
      wrong: cd => ({ caption: `Let's try another one.`, parts: [{ k: 'fb_try', t: "Let's try another one." }] }),
      hint1: [q].concat(stem), hint2Drop: true, hint3: full, hint3Caption: `${ans}! Can you tap it?` };
  }

  LG.kit.register({
    id: 'mt', total: lv => (lv === 'K' ? 7 : lv === 'B' ? 6 : 6),
    skills: {
      B: [{ id: 'm5', label: 'Make 5' }, { id: 'glance', label: 'Dots at a glance' }, { id: 'm10', label: 'Early make 10' }],
      K: [{ id: 'pairs10', label: 'Pairs that make 10' }, { id: 'apart', label: 'Breaking numbers apart' }, { id: 'teen', label: 'Teen numbers' }],
      1: [{ id: 'bonds20', label: 'Number bonds within 20' }, { id: 'family', label: 'Fact families' }, { id: 'strategy', label: 'Make-ten strategy' }, { id: 'missing', label: 'Missing numbers' }],
      2: [{ id: 'fluency20', label: 'Quick recall within 20' }, { id: 'hundred', label: 'Make 100 with tens' }, { id: 'nextten', label: 'Make the next ten' }, { id: 'bonds100', label: 'Bonds to 100' }],
      3: [{ id: 'factfam', label: 'Multiplication and division families' }, { id: 'missingfactor', label: 'Missing factors' }, { id: 'divfact', label: 'Division facts' }, { id: 'bonds1000', label: 'Bonds to 1,000' }],
    },
    how: lv => (lv === 'B' || lv === 'K' ? [{ k: 'mt_how', t: 'Look at the boxes. How many more to fill them all up? Tap the number.' }] : [{ k: 'mt_eq_q', t: 'Which number completes it?' }]),
    make(lv, c) {
      const sk = c.skill, pick = a => c.pick(a);
      if (lv === 'B') {
        if (sk === 'glance') return Object.assign(glance(lv, c), { skill: sk });
        const size = sk === 'm10' ? 10 : 5;
        return Object.assign(c.rnd(4) === 0 ? pairs(lv, c, size) : more(lv, c, size), { skill: sk });
      }
      if (lv === 'K') {
        if (sk === 'apart') return Object.assign(apart(lv, c), { skill: sk });
        if (sk === 'teen') return Object.assign(teen(lv, c), { skill: sk });
        return Object.assign(c.rnd(4) === 0 && c.idx > 0 ? pairs(lv, c, 10) : more(lv, c, 10), { skill: sk });
      }
      return eq(lv, c);
    },
    check(it, lv) {
      if (lv === 'B' && !['more', 'glance', 'pairs'].includes(it.type)) return 'B type ' + it.type;
      if (it.type === 'more' && lv === 'B' && it.skill === 'm5' && !/^m5:/.test(it.key)) return 'B skill m5 not a make-5 item';
      if (it.type === 'apart' && it.cards.filter(x => x.ok).length !== 2) return 'apart ways';
      if (it.type === 'pairs' && it.deck.length !== 6) return 'pairs deck';
      if (it.type === 'eq') {
        const ok = it.cards.filter(x => x.ok); if (ok.length !== 1) return 'eq answers ' + ok.length;
        if (new Set(it.cards.map(x => x.id)).size !== it.cards.length) return 'eq duplicate cards';
        const m = /^[a-z0-9]+:(.*)$/.exec(it.key)[1];
      }
    },
  });
})(window.LG = window.LG || {});
