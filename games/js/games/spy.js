/* Shape Spy (spec 5.5). Item types:
   Beginner (SPY-009): only circle, square, triangle, rectangle, mostly upright, drawn in several proportions (SPY-004).
     pick   - "Can you spy the triangle?" 3 choices
     same   - "Which one is the same shape as this?" (matching)
     scene  - spy mission in the park: "Find all the circles!" (2-3 to find among other shapes); every right tap says the shape's name
     pattern - "What comes next?" a row in an AB (then AAB, ABB) pattern, by shape, by colour, or both
     sort   - "Which one does not belong?" (three alike in shape, or corners against no corners); "Tap all the shapes with corners!"
     size   - bigger / smaller, longer / shorter, taller / shorter, and the biggest / smallest / middle-sized of three
   Kindergarten (SPY-010): adds hexagon, turned shapes, not-quite shapes, counting sides and corners, 3D solids.
     pick (4 choices, turned), real ("Which one is a real triangle?" against a gap / a curvy side, all three drawn as plain outlines),
     count (tap each side or corner, each one is marked as it is counted, then "How many sides?": the last mark is not numbered or said),
     solid3d ("Can you spy the cylinder?" with drawn solids and real objects: box, can, ball, party hat), flat ("Which one is solid, not flat?"), scene,
     pattern2 (ABC and AABB patterns; "Which one does not fit the pattern?"), where (above, below, next to, inside, between).
   A square is a rectangle, so a square is never a wrong choice when rectangles are asked for.
   Choice cards carry no name speaker when the name is the answer ("spy the triangle").
   Hint step 2 is a clue (the shape's fact, the pattern said aloud, the things lined up) and one wrong choice goes away; step 3 shows and says the answer.
   A wrong tap names the shape and one attribute (SPY-017). */
(function (LG) {
  const M = LG.art.more, S = () => LG.art.spy, mk = LG.art.mk, INK = '#3b2f63';
  const FLAT_B = ['circle', 'square', 'triangle', 'rectangle'], FLAT_K = FLAT_B.concat(['hexagon']), SOLIDS = ['cube', 'cone', 'cylinder', 'sphere'], CORNERED = ['triangle', 'square', 'rectangle'];
  const COLORS = ['#ff5a5f', '#4d96ff', '#3fc46a', '#ffb020', '#b79bff', '#ff9f43', '#2ec4b6', '#ff8fc7'];
  const ROT = { circle: [0], square: [0, 15, -20, 45], triangle: [0, 25, -30, 180, 90], rectangle: [0, 90, 20, -15], hexagon: [0, 30, 15] };
  const FACT = { circle: 'A circle is round. It has no corners.', square: 'A square has four sides, all the same.', triangle: 'A triangle has three sides.',
    rectangle: 'A rectangle has four sides and four square corners.', hexagon: 'A hexagon has six sides.',
    cube: 'A cube is like a box.', cone: 'A cone is like a party hat.', cylinder: 'A cylinder is like a can.', sphere: 'A sphere is like a ball.' };
  const PLURAL = { circle: 'circles', square: 'squares', triangle: 'triangles', rectangle: 'rectangles', hexagon: 'hexagons' };
  const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  /* Lines with no recording yet (tools/new-clips/spy.json): the device voice says them until a clip is added to the pack. */
  const NEW = {
    fact_rectangle: FACT.rectangle, solid_clue: 'A solid shape is not flat. You can hold it, like a ball or a box.',
    red: 'red', blue: 'blue', yellow: 'yellow', green: 'green',
    pat_q: 'What comes next?', pat_odd_q: 'Which one does not fit the pattern?', pat_fits: 'That one fits the pattern.',
    sort_q: 'Which one does not belong?', has_corners: 'That one has corners.', corners_clue: 'Look for corners. Corners are the pointy parts.', all_corners: 'Tap all the shapes with corners!',
    which_is: 'Which one is', this_is: 'This one is', bigger: 'bigger', smaller: 'smaller', longer: 'longer', shorter: 'shorter', taller: 'taller',
    biggest: 'the biggest', smallest: 'the smallest', middle: 'the middle-sized one', lineup: "Let's line them up.",
    tap_shape: 'Tap the shape that is', above: 'above the box', below: 'below the box', nextto: 'next to the box', inside: 'inside the box', between: 'between the boxes',
    def_above: 'Above means higher up, over the top.', def_below: 'Below means lower down, underneath.', def_nextto: 'Next to means right beside it.', def_inside: 'Inside means in it.', def_between: 'Between means in the middle of the two.',
  };
  const nw = id => ({ k: 'new_spy_' + id, t: NEW[id] });
  const num = n => ({ k: 'num_' + n, t: W[n] });
  const name = s => ({ k: 'spy_' + s, t: s });
  /* The recorded rectangle clip (spy_fact_rectangle) describes only long rectangles, and a square is a rectangle too: it is not played any more. */
  const fact = s => (s === 'rectangle' ? nw('fact_rectangle') : { k: 'spy_fact_' + s, t: FACT[s] });
  const TRY = { k: 'fb_try', t: "Let's try another one." }, YES = { k: 'fb_yes', t: 'Yes!' }, TAPIT = { k: 'hint3b', t: 'Can you tap it?' };
  const FIND = { k: 'spy_find', t: 'Can you spy the' }, MORE = { k: 'spy_more', t: 'Keep looking!' }, ALLFOUND = { k: 'spy_allfound', t: 'You found them all!' };
  const glass = `<svg viewBox="0 0 100 100" class="art"><circle cx="42" cy="42" r="28" fill="#d6efff"/><path d="M62 62l26 26" stroke="#a9744f" stroke-width="12" fill="none"/><circle cx="42" cy="42" r="28" fill="none" stroke-width="6"/><text class="ns" x="42" y="54" font-size="34" font-weight="700" text-anchor="middle" fill="#2f6fd6" font-family="Kid Reader,sans-serif">?</text></svg>`;
  const qt = word => `<span class="qpic">${glass}</span>${word ? `<span class="qsm">${word}</span>` : ''}`;
  const wrap = (html, sc = 1) => `<span style="display:block;width:100%;height:100%;transform:scale(${sc})">${html}</span>`;
  const an = w => (/^[aeiou]/.test(w) ? 'an' : 'a');
  const isSolid = s => SOLIDS.includes(s);
  const q$ = sel => document.querySelector(sel);
  const cardEl = id => q$(`[data-act="k-card"][data-id="${id}"]`);

  /* ---- flat shapes in several proportions (SPY-004): skinny, wide and right-angled triangles; long thin and nearly square rectangles ---- */
  const VAR = {
    square: { reg: [[16, 16], [84, 16], [84, 84], [16, 84]] },
    triangle: { iso: [[50, 12], [88, 84], [12, 84]], skinny: [[50, 5], [69, 95], [31, 95]], wide: [[50, 29], [94, 71], [6, 71]], right: [[17, 15], [83, 85], [17, 85]] },
    rectangle: { wide: [[6, 28], [94, 28], [94, 72], [6, 72]], long: [[4, 37], [96, 37], [96, 63], [4, 63]], near: [[12, 23], [88, 23], [88, 77], [12, 77]] },
    hexagon: { reg: Array.from({ length: 6 }, (_, i) => [50 + 42 * Math.cos(Math.PI / 3 * i), 50 + 42 * Math.sin(Math.PI / 3 * i)]) },
  };
  const vars = s => Object.keys(VAR[s] || { reg: 0 });
  const ptsOf = (s, v) => VAR[s][v] || VAR[s][vars(s)[0]];
  const f1 = p => p.map(v => +(+v).toFixed(1)).join(' ');
  const shapeIn = (s, col, rot = 0, v) => (s === 'circle' ? `<circle data-s="circle" cx="50" cy="50" r="36" fill="${col}"/>`
    : `<polygon data-s="${s}" data-v="${VAR[s][v] ? v : vars(s)[0]}" points="${ptsOf(s, v).map(f1).join(' ')}" fill="${col}"${rot ? ` transform="rotate(${rot} 50 50)"` : ''}/>`);
  const flatPic = (s, col, rot = 0, v) => (s === 'circle' || VAR[s] ? mk(shapeIn(s, col, rot, v)) : M.shape(s, col, rot));
  const pv = (c, s) => (c.easy ? vars(s)[0] : c.pick(vars(s)));   // which proportion to draw
  const solidPic = (s, col, c) => (c.rnd(2) ? S().solid(s, col) : LG.art.pic(S().OBJ[s]));
  const anyPic = (s, col, c) => (isSolid(s) ? solidPic(s, col, c) : flatPic(s, col, c.easy ? 0 : c.pick(ROT[s]), pv(c, s)));
  const wrongShape = s => ({ caption: `That's ${an(s)} ${s}. ${FACT[s]}`, parts: [name(s), fact(s), TRY] });

  /* ---- what to ask about next ----
     Keys are "type:target[:more]". The same target never comes twice running, whatever the question type, and with four or more to choose from
     not within the last two or three questions either (the old filter gave up as soon as every key was in the recent list). */
  function fresh(c, arr, pre) {
    const rec = (c.recent || []).map(String), n = Math.max(1, Math.min(arr.length - 2, 3)), last = rec.slice(-n);
    const ok = arr.filter(x => !last.some(k => k === pre + x || k.split(':')[1] === String(x)));
    const unseen = ok.filter(x => !rec.includes(pre + x));
    return c.pick(unseen.length ? unseen : ok.length ? ok : arr);
  }
  /* For questions with many possible keys: make another one while this exact question was asked in the last few. */
  function novel(c, gen) {
    const rec = c.recent || [], last = rec[rec.length - 1]; let it = gen();
    for (let t = 0; t < 24 && rec.includes(it.key); t++) it = gen();
    for (let t = 0; t < 24 && it.key === last; t++) it = gen();
    return it;
  }

  function pick(lv, c, pool) {
    const K = lv === 'K', ans = fresh(c, pool, 'pick:'), cols = c.shuffle(COLORS);
    const others = c.shuffle(pool.filter(s => s !== ans && !(ans === 'rectangle' && s === 'square'))).slice(0, (K ? 3 : 2) - (c.easy ? 1 : 0));
    const cards = c.shuffle([ans].concat(others)).map((s, i) => { const v = pv(c, s); return { id: s, label: s, ok: s === ans, v,
      html: wrap(flatPic(s, cols[i], K && !c.easy ? c.pick(ROT[s]) : 0, v), K ? 0.62 + c.rnd(38) / 100 : 0.8 + c.rnd(20) / 100) }; });
    return { key: 'pick:' + ans, type: 'pick', answer: ans, cards, cls: 'n' + cards.length,
      caption: `Can you spy the ${ans}?`, prompt: [FIND, name(ans)], target: qt(ans),
      right: () => ({ caption: `Yes! ${FACT[ans]}`, parts: [YES, fact(ans)] }),
      wrong: cd => wrongShape(cd.id), hint2: [fact(ans)], hint2Caption: FACT[ans], hint2Drop: true,
      hint3: [name(ans)], hint3Caption: `The ${ans}! Can you tap it?` };
  }
  function same(lv, c) {
    const ans = fresh(c, FLAT_B, 'same:'), cols = c.shuffle(COLORS);
    const others = c.shuffle(FLAT_B.filter(s => s !== ans && !(ans === 'rectangle' && s === 'square'))).slice(0, c.easy ? 1 : 2);
    const cards = c.shuffle([ans].concat(others)).map((s, i) => { const v = pv(c, s); return { id: s, label: s, ok: s === ans, v, hear: [name(s)], html: wrap(flatPic(s, cols[i + 1], 0, v), 0.6 + c.rnd(35) / 100) }; });
    return { key: 'same:' + ans, type: 'same', answer: ans, cards, cls: 'n' + cards.length,
      caption: 'Which one is the same shape as this?', prompt: [{ k: 'spy_same_q', t: 'Which one is the same shape as this?' }],
      target: `<span class="qpic">${flatPic(ans, cols[0], 0, pv(c, ans))}</span>`,
      right: () => ({ caption: `Yes! They are both ${PLURAL[ans]}.`, parts: [YES, name(ans), fact(ans)] }),
      wrong: cd => wrongShape(cd.id), hint2: [fact(ans)], hint2Caption: FACT[ans], hint2Drop: true,
      hint3: [name(ans)], hint3Caption: `The ${ans}! Can you tap it?` };
  }
  /* Not-quite shapes (SPY-005). All three are drawn the same way, as thick outlines with no fill, so only the gap or the curvy side tells them apart. */
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  function outline(P, kind, side, col, rot) {
    const n = P.length, a = P[side], b = P[(side + 1) % n], round = Array.from({ length: n }, (_, i) => P[(side + i + 1) % n]);   // b, then on round to a
    let d = 'M' + P.map(f1).join('L') + 'Z';
    if (kind === 'gap') d = 'M' + f1(lerp(a, b, 0.7)) + round.map(p => 'L' + f1(p)).join('') + 'L' + f1(lerp(a, b, 0.3));
    if (kind === 'curvy') {
      const cx = P.reduce((t, p) => t + p[0], 0) / n, cy = P.reduce((t, p) => t + p[1], 0) / n, m = lerp(a, b, 0.5), len = Math.hypot(b[0] - a[0], b[1] - a[1]), out = Math.hypot(m[0] - cx, m[1] - cy) || 1;
      d = 'M' + f1(a) + 'Q' + f1([m[0] + (m[0] - cx) / out * len * 0.36, m[1] + (m[1] - cy) / out * len * 0.36]) + ' ' + f1(b) + round.slice(1).map(p => 'L' + f1(p)).join('') + 'Z';
    }
    return mk(`<g transform="rotate(${rot} 50 50)"><path data-kind="${kind}" d="${d}" style="fill:none;stroke:${col};stroke-width:9;stroke-linejoin:round;stroke-linecap:round"/></g>`);
  }
  function real(lv, c) {
    const ans = fresh(c, ['triangle', 'square'], 'real:'), col = c.pick(COLORS), rot = c.easy ? 0 : c.pick([0, 0, 15, -15]);
    const P = ptsOf(ans, c.easy || ans === 'square' ? null : c.pick(['iso', 'right', 'wide'])).map(p => [50 + (p[0] - 50) * 0.82, 50 + (p[1] - 50) * 0.82]);
    const cards = c.shuffle(['real', 'gap', 'curvy']).map(k => ({ id: k, label: k === 'real' ? ans : k === 'gap' ? `${ans} with a gap` : `${ans} with a curvy side`, ok: k === 'real', html: wrap(outline(P, k, c.rnd(P.length), col, rot), 0.9) }));
    return { key: 'real:' + ans, type: 'real', answer: 'real', cards, cls: 'n3',
      caption: `Which one is a real ${ans}?`, prompt: [{ k: 'spy_real_' + ans, t: `Which one is a real ${ans}?` }], target: qt(ans),
      right: () => ({ caption: `Yes! ${FACT[ans]} It is closed, with straight sides.`, parts: [YES, fact(ans), { k: 'spy_closed', t: 'It is closed, with straight sides.' }] }),
      wrong: cd => cd.id === 'gap' ? { caption: 'That one has a gap. A real shape is closed.', parts: [{ k: 'spy_gap', t: 'That one has a gap. A real shape is closed.' }, TRY] }
                                    : { caption: 'That one has a curvy side.', parts: [{ k: 'spy_curvy', t: 'That one has a curvy side.' }, TRY] },
      hint2: [{ k: 'spy_closed', t: 'It is closed, with straight sides.' }], hint2Caption: 'Closed, with straight sides.', hint2Drop: true,
      hint3: [], hint3Caption: 'This one! Can you tap it?' };
  }
  function solid3d(lv, c) {
    const ans = fresh(c, SOLIDS, '3d:'), others = c.shuffle(SOLIDS.filter(s => s !== ans)).slice(0, c.easy ? 1 : 2), cols = c.shuffle(COLORS);
    const cards = c.shuffle([ans].concat(others)).map((s, i) => ({ id: s, label: s, ok: s === ans, html: wrap(solidPic(s, cols[i], c), 0.85) }));
    return { key: '3d:' + ans, type: '3d', answer: ans, cards, cls: 'n' + cards.length,
      caption: `Can you spy the ${ans}?`, prompt: [FIND, name(ans)], target: qt(ans),
      right: () => ({ caption: `Yes! ${FACT[ans]}`, parts: [YES, fact(ans)] }),
      wrong: cd => wrongShape(cd.id), hint2: [fact(ans)], hint2Caption: FACT[ans], hint2Drop: true,
      hint3: [name(ans)], hint3Caption: `The ${ans}! Can you tap it?` };
  }
  function flat(lv, c) {
    const s3 = fresh(c, SOLIDS, 'flat:'), fl = c.shuffle(FLAT_K).slice(0, 2), cols = c.shuffle(COLORS);
    const cards = c.shuffle([s3].concat(fl)).map((s, i) => ({ id: s, label: s, ok: s === s3, hear: [name(s)], html: wrap(anyPic(s, cols[i], c), 0.85) }));
    return { key: 'flat:' + s3, type: 'flat', answer: s3, cards, cls: 'n3',
      caption: 'Which one is solid, not flat?', prompt: [{ k: 'spy_solid_q', t: 'Which one is solid, not flat?' }], target: qt('solid'),
      right: () => ({ caption: `Yes! ${FACT[s3]}`, parts: [YES, fact(s3)] }),
      wrong: cd => ({ caption: `That's ${an(cd.id)} ${cd.id}. That one is flat.`, parts: [name(cd.id), { k: 'spy_flat', t: 'That one is flat.' }, TRY] }),
      hint2: [nw('solid_clue')], hint2Caption: NEW.solid_clue, hint2Drop: true,
      hint3: [name(s3)], hint3Caption: `The ${s3}! Can you tap it?` };
  }

  /* ---- spy mission scene: find every shape of one kind (o.yes) among others (o.no) ---- */
  const SLOTS = [[6, 8], [28, 6], [52, 10], [72, 16], [8, 44], [32, 40], [56, 46], [76, 50], [18, 74], [44, 76], [66, 78]];
  function findAll(c, o) {
    const n = c.easy ? 2 : 2 + c.rnd(2), list = c.shuffle(Array.from({ length: n }, () => c.pick(o.yes)).concat(Array.from({ length: (c.easy ? 5 : 6) - n }, () => c.pick(o.no))));
    const slots = c.shuffle(SLOTS), clearRect = o.yes.concat(o.no).includes('square');   // next to squares, rectangles are drawn clearly long
    const objs = list.map((s, i) => ({ id: 'o' + i, s, ok: o.yes.includes(s), x: slots[i][0], y: slots[i][1], size: 11 + c.rnd(8), col: c.pick(COLORS),
      rot: !c.easy && (o.turn || c.rnd(3) === 0) ? c.pick(ROT[s]) : 0, v: s === 'rectangle' && clearRect ? c.pick(['wide', 'long']) : pv(c, s) }));
    const first = objs.find(x => x.ok);
    const it = { key: o.key, type: 'scene', answer: first.id, objs, found: [], need: n, cls: 'spy-scene-item', cards: objs.map(x => ({ id: x.id, label: x.s, ok: x.ok })),
      caption: o.caption, prompt: o.prompt, target: o.target,
      demoEl: () => cardEl(first.id),
      hintEl: () => { const x = objs.find(x => x.ok && !it.found.includes(x.id)); return x && cardEl(x.id); },
      hint2: o.hint2, hint2Caption: o.hint2Caption, hint2Drop: true, hint3: o.hint3, hint3Caption: o.hint3Caption,
      board: () => `<div class="spy-park"><svg class="spy-bg" viewBox="0 0 100 60" preserveAspectRatio="none"><rect width="100" height="60" fill="#d6efff"/><path d="M0 40q25-8 50 0t50 0v20H0z" fill="#9be15d"/></svg><span class="spy-sun"></span>
        ${objs.map(x => `<div class="spy-obj" role="button" tabindex="0" data-act="k-card" data-id="${x.id}" aria-label="${x.s}" style="left:${x.x}%;top:${x.y}%;width:${x.size}%;"><span class="pic">${flatPic(x.s, x.col, x.rot, x.v)}</span><span class="fnd">${LG.art.star('#ffd93d')}</span></div>`).join('')}</div>`,
      tap(id, api) {
        const x = objs.find(x => x.id === id), e = api.el(id); if (!x || !e || it.found.includes(id) || e.classList.contains('gone')) return;
        if (!x.ok) { api.wrong(e, o.wrong(x.s), { pic: x.s }); return; }
        it.found.push(id); e.classList.add('found'); e.classList.remove('glow', 'arrow'); api.sfx('pop'); api.burst(e);
        if (it.found.length >= n) api.right(e, o.done(n));
        else api.say([name(x.s), MORE]).then(ok => { if (ok) api.armIdle(); });   // SPY-009: the shape's name on every tap
      },
    };
    return it;
  }
  function scene(lv, c) {
    const K = lv === 'K', pool = K ? FLAT_K : FLAT_B, tgt = fresh(c, pool, 'scene:');
    return findAll(c, { key: 'scene:' + tgt, yes: [tgt], no: pool.filter(s => s !== tgt && !(tgt === 'rectangle' && s === 'square')), turn: K,
      caption: `Find all the ${PLURAL[tgt]}!`, prompt: [{ k: 'spy_all_' + tgt, t: `Find all the ${PLURAL[tgt]}!` }], target: qt(PLURAL[tgt]),
      hint2: [fact(tgt)], hint2Caption: FACT[tgt], hint3: [name(tgt)], hint3Caption: `A ${tgt}! Can you tap it?`,
      wrong: wrongShape, done: n => ({ caption: 'You found them all!', parts: [ALLFOUND, num(n), { k: 'spy_' + PLURAL[tgt], t: PLURAL[tgt] }] }) });
  }

  /* ---- count sides or corners (SPY-002/003/019) ---- */
  function count(lv, c) {
    const s = fresh(c, c.easy ? ['triangle', 'square', 'rectangle'] : ['triangle', 'square', 'rectangle', 'hexagon'], 'count:'), what = c.rnd(2) ? 'sides' : 'corners';
    const pts = ptsOf(s, pv(c, s)), n = pts.length, rot = c.easy ? 0 : c.pick(ROT[s]), col = c.pick(COLORS);
    const near = c.shuffle([n - 1, n + 1, n + 2].filter(x => x >= 2 && x <= 7)).slice(0, 2);
    const nums = c.shuffle([n].concat(near)), HM = { k: 'spy_hm_' + what, t: what === 'sides' ? 'How many sides?' : 'How many corners?' };
    const TAPQ = { k: 'spy_' + what + '_q', t: what === 'sides' ? 'Tap each side to count it.' : 'Tap each corner to count it.' };
    const it = { key: 'count:' + s, type: 'count', shape: s, what, n, marked: [], phase: 1, answer: 'p0', cls: 'spy-count-item',
      cards: pts.map((_, i) => ({ id: 'p' + i, label: what === 'sides' ? 'side' : 'corner' })).concat(nums.map(x => ({ id: 'n' + x, label: String(x), ok: x === n }))),
      /* two steps, so the question that is repeated (idle, "hear it again", hint step 1) is the one she is on */
      get caption() { return it.phase === 1 ? TAPQ.t : HM.t; }, get prompt() { return it.phase === 1 ? [TAPQ] : [HM]; },
      target: qt(what),
      demoEl: () => cardEl('p0'),
      hintEl: () => (it.phase === 1 ? cardEl('p' + pts.findIndex((_, i) => !it.marked.includes('p' + i))) : cardEl('n' + n)),
      /* Step 2 once the marks are made: the marks blink one after the other so she can count them herself, and one wrong number goes away. The number is not said. */
      get hint2() { return it.phase === 1 ? null : [{ k: 'spy_countagain', t: "Let's count the marks together." }]; },
      get hint2Caption() { return it.phase === 1 ? null : "Let's count the marks together."; },
      onHint(k, api) {
        if (k !== 2 || it.phase !== 2) return;
        const w = c.shuffle(nums.filter(x => x !== n)).map(x => api.el('n' + x)).filter(e => e && !e.classList.contains('gone'));
        if (w.length > 1) w[0].classList.add('gone');
        const b = q$('.spy-big'); if (b) { b.classList.remove('cnt'); void b.offsetWidth; b.classList.add('cnt'); }
      },
      get hint3() { return it.phase === 1 ? [] : [num(n)]; }, get hint3Caption() { return it.phase === 1 ? 'This one! Can you tap it?' : `${n}! Can you tap it?`; },
      board: () => {
        const lab = (x, y) => `<text class="lab" x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" transform="rotate(${-rot} ${x.toFixed(1)} ${y.toFixed(1)})"></text>`;   // numbers stay upright on a turned shape
        let marks = '';
        pts.forEach((p, i) => {
          if (what === 'sides') { const q = pts[(i + 1) % n]; marks += `<g class="spy-part" role="button" data-act="k-card" data-id="p${i}" aria-label="side"><line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="hit"/><line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="ln"/>${lab((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)}</g>`; }
          else marks += `<g class="spy-part" role="button" data-act="k-card" data-id="p${i}" aria-label="corner"><circle cx="${p[0]}" cy="${p[1]}" r="9" class="hit"/><circle cx="${p[0]}" cy="${p[1]}" r="4.5" class="dot"/>${lab(p[0], p[1])}</g>`;
        });
        return `<div class="spy-countb"><svg viewBox="-12 -12 124 124" class="spy-big ${what}"><g transform="rotate(${rot} 50 50)"><polygon points="${pts.map(f1).join(' ')}" fill="${S().shade(col, .45)}" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>${marks}</g></svg>
          <div class="cards spy-nums" hidden>${nums.map(x => `<div class="card spy-num" role="button" tabindex="0" data-act="k-card" data-id="n${x}" aria-label="${x}"><span class="pic"><span class="word">${x}</span></span></div>`).join('')}</div></div>`;
      },
      tap(id, api) {
        const e = api.el(id); if (!e) return;
        if (id[0] === 'p') {
          if (it.phase !== 1) return;
          if (it.marked.includes(id)) { api.say([{ k: 'spy_counted', t: 'We counted that one already.' }]).then(ok => { if (ok) api.armIdle(); }); return; }
          it.marked.push(id); e.classList.add('on'); e.classList.remove('glow', 'arrow'); e.style.setProperty('--i', it.marked.length - 1); api.sfx('pop');
          document.querySelectorAll('.glow,.arrow').forEach(x => x.classList.remove('glow', 'arrow'));
          if (it.marked.length < n) {
            const lab = e.querySelector('.lab'); if (lab) lab.textContent = it.marked.length;
            api.say([num(it.marked.length)]).then(ok => { if (ok) api.armIdle(); });
          } else {   // the last mark is not numbered and its number is not said: "How many?" is hers to count
            it.phase = 2; it.answer = 'n' + n; api.K.hint = Math.min(api.K.hint, 1);
            const ns = q$('.spy-nums'); if (ns) ns.hidden = false;
            api.setCap(HM.t); api.say([HM], { instr: true }).then(ok => { if (ok) api.armIdle(); });
          }
          return;
        }
        if (it.phase !== 2 || e.classList.contains('gone')) return;
        const x = +id.slice(1);
        if (x === n) api.right(e, { caption: `Yes! ${an(s)[0].toUpperCase() + an(s).slice(1)} ${s} has ${n} ${what}!`, parts: [YES, num(n), { k: 'spy_' + what, t: what + '!' }] }, { a: x });
        else api.wrong(e, { caption: `${x}? Let's count the marks.`, parts: [num(x), TRY] }, { a: x });
      },
    };
    return it;
  }

  /* ---- patterns: what comes next, and the one that does not fit ---- */
  const PC = [['red', '#ff5a5f'], ['blue', '#4d96ff'], ['yellow', '#ffd93d'], ['green', '#3fc46a']];
  /* three things to build a pattern from: different shapes in one colour, one shape in different colours, or both at once (the easiest) */
  function patEls(lv, c, attr) {
    const pool = lv === 'K' ? FLAT_K : FLAT_B, one = c.pick(COLORS); let sh, pc;
    do sh = c.shuffle(pool).slice(0, 3); while (sh.includes('square') && sh.includes('rectangle'));
    do pc = c.shuffle(PC).slice(0, 3); while (pc.some(x => x[0] === 'red') && pc.some(x => x[0] === 'green'));   // red and green are never the two to tell apart
    return [0, 1, 2].map(i => (attr === 'colour' ? { id: pc[i][0], s: sh[0], col: pc[i][1], say: nw(pc[i][0]) } : { id: sh[i], s: sh[i], col: attr === 'both' ? pc[i][1] : one, say: name(sh[i]) }));
  }
  const elPic = e => mk(shapeIn(e.s, e.col));
  const patAttr = c => (c.easy ? 'both' : c.pick(['shape', 'colour', 'both']));
  function patNext(lv, c, units) {
    return novel(c, () => {
      /* total = places in the row, the empty one included: the pattern is seen (all but) twice before the empty place */
      const unit = c.pick(units), attr = patAttr(c), E = patEls(lv, c, attr), L = unit.length, used = unit.indexOf('C') < 0 ? 2 : 3;
      const total = L === 2 ? 5 + c.rnd(2) : L === 4 ? 8 + c.rnd(2) : 7 + c.rnd(3), at = i => E[unit.charCodeAt(i % L) - 65], seq = Array.from({ length: total - 1 }, (_, i) => at(i)), ans = at(total - 1);
      const showGap = ghost => { const g = q$('.spy-gap'); if (g) { g.innerHTML = elPic(ans); g.classList.add(ghost ? 'ghost' : 'filled'); } };
      const cards = c.shuffle(c.easy ? E.slice(0, used) : E).map(e => ({ id: e.id, label: e.id, ok: e === ans, hear: [e.say], html: wrap(elPic(e), 0.8) }));
      const it = { key: `pat:${unit}:${attr}:${E.slice(0, used).map(e => e.id).join('-')}:${total}`, type: 'pattern', unit, attr, seq: seq.map(e => e.id), answer: ans.id, cards, cls: 'spy-pat-item',
        caption: 'What comes next?', prompt: [nw('pat_q')], target: qt('next?'),
        board: () => `<div class="spy-patb"><div class="spy-row">${seq.map((e, i) => `<span class="spy-cell" style="--i:${i}">${elPic(e)}</span>`).join('')}<span class="spy-cell spy-gap" style="--i:${total - 1}"><b>?</b></span></div>${LG.kit.api.cards(it)}</div>`,
        /* Step 2: the pattern is said aloud by name and stops at the empty place. Step 3 shows the answer in the empty place and says it. */
        onHint(k) { if (k === 2) { const r = q$('.spy-row'); if (r) r.classList.add('chant'); } if (k === 3) showGap(true); },
        hint2: seq.map(e => e.say), hint2Caption: 'Say the pattern out loud. What comes next?', hint2Drop: true,
        hint3: [ans.say], hint3Caption: 'This one comes next! Can you tap it?',
        right: () => { showGap(false); return { caption: 'Yes! That one comes next.', parts: [YES, ans.say] }; },
        wrong: cd => ({ caption: "Let's look at the pattern again.", parts: cd.hear.concat([TRY]) }) };
      return it;
    });
  }
  function patOdd(lv, c) {
    return novel(c, () => {
      const unit = c.pick(c.easy ? ['AB'] : ['ABC', 'ABC', 'AAB', 'ABB', 'AB']), attr = patAttr(c), E = patEls(lv, c, attr), L = unit.length, used = unit.indexOf('C') < 0 ? 2 : 3, len = L === 2 ? 6 : 8;
      /* The odd one sits after the first whole run, in a place the row shows three times, so two others out-vote it and no other single change would mend the row. */
      const places = Array.from({ length: len }, (_, i) => i).filter(i => i >= L && Math.floor((len - 1 - i % L) / L) + 1 >= 3);
      const at = i => E[unit.charCodeAt(i % L) - 65], bad = c.pick(places), good = at(bad);
      const swap = c.easy ? E[2] : c.pick(E.slice(0, used).filter(e => e !== good)), row = Array.from({ length: len }, (_, i) => (i === bad ? swap : at(i)));
      const cards = row.map((e, i) => ({ id: 'x' + i, label: e.id, ok: i === bad, html: wrap(elPic(e), 0.85) }));
      const it = { key: `pat:odd:${unit}:${attr}:${E.slice(0, used).map(e => e.id).join('-')}:${bad}`, type: 'patodd', unit, attr, row: row.map(e => e.id), bad, fix: good.id, answer: 'x' + bad, cards, cls: 'spy-odd-item',
        caption: NEW.pat_odd_q, prompt: [nw('pat_odd_q')], target: qt(''),
        board: () => `<div class="spy-patb"><div class="cards spy-rowcards" style="--n:${len}">${cards.map(cd => LG.kit.api.cardHTML(cd)).join('')}</div></div>`,
        onHint(k) { if (k === 2) { const r = q$('.spy-rowcards'); if (r) r.classList.add('chant'); } },
        hint2: row.map(e => e.say), hint2Caption: 'Say the pattern out loud. Which one does not fit?',
        hint3: [], hint3Caption: 'This one does not fit. Can you tap it?',
        right: () => { const e = q$(`[data-act="k-card"][data-id="x${bad}"] .pic`); if (e) e.innerHTML = wrap(elPic(good), 0.85); return { caption: 'Yes! Now the pattern works.', parts: [YES, good.say] }; },
        wrong: () => ({ caption: NEW.pat_fits, parts: [nw('pat_fits'), TRY] }) };
      return it;
    });
  }

  /* ---- sorting: which one does not belong; tap all the shapes with corners ---- */
  const cdots = (s, v) => `<g class="spy-cdots">${ptsOf(s, v).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`).join('')}</g>`;
  function sortOdd(lv, c, kind) {
    const cols = c.shuffle(COLORS); let list, odd, maj = null;
    if (kind === 'corners') { list = CORNERED.map(s => ({ s, v: pv(c, s) })); odd = 'circle'; }
    else {
      do { maj = c.pick(FLAT_B); odd = c.pick(FLAT_B.filter(s => s !== maj)); } while ([maj, odd].includes('square') && [maj, odd].includes('rectangle'));
      const vs = c.shuffle(vars(maj)); list = [0, 1, 2].map(i => ({ s: maj, v: c.easy ? vars(maj)[0] : vs[i % vs.length] }));
    }
    list.push({ s: odd, v: pv(c, odd), odd: true });
    const cards = c.shuffle(list).map((x, i) => ({ id: 'o' + i, s: x.s, v: x.v, label: x.s, ok: !!x.odd,
      html: wrap(mk(shapeIn(x.s, cols[i], 0, x.v) + (kind === 'corners' && x.s !== 'circle' ? cdots(x.s, x.v) : '')), c.easy ? 0.85 : 0.6 + c.rnd(36) / 100) }));
    const it = { key: kind === 'corners' ? 'sort:corners' : `sort:shape:${maj}:${odd}`, type: 'sort', kind, answer: cards.find(x => x.ok).id, cards, cls: 'n4',
      caption: NEW.sort_q, prompt: [nw('sort_q')], target: qt(''),
      /* Step 2 points out the feature: what the three alike have, with the corners marked on one of them. */
      onHint(k, api) { if (k !== 2 || kind !== 'corners') return; const e = cards.filter(x => !x.ok).map(x => api.el(x.id)).find(e => e && !e.classList.contains('gone')); if (e) e.classList.add('spy-showc'); },
      hint2: kind === 'corners' ? [nw('corners_clue')] : [fact(maj)], hint2Caption: kind === 'corners' ? NEW.corners_clue : FACT[maj], hint2Drop: true,
      hint3: [name(odd)], hint3Caption: 'This one does not belong. Can you tap it?',
      right: () => (kind === 'corners' ? { caption: `Yes! ${FACT.circle}`, parts: [YES, fact('circle')] } : { caption: `Yes! That one is ${an(odd)} ${odd}. The others are ${PLURAL[maj]}.`, parts: [YES, name(odd), fact(odd)] }),
      wrong: cd => (kind === 'corners' ? { caption: `That's ${an(cd.s)} ${cd.s}. ${NEW.has_corners}`, parts: [name(cd.s), nw('has_corners'), TRY] } : wrongShape(cd.s)) };
    return it;
  }
  function sortItem(lv, c) {
    return novel(c, () => {
      const kind = c.easy ? 'shape' : c.pick(['shape', 'shape', 'shape', 'corners', 'all']);
      if (kind !== 'all') return sortOdd(lv, c, kind);
      return findAll(c, { key: 'sort:all:corners', yes: CORNERED, no: ['circle'], caption: NEW.all_corners, prompt: [nw('all_corners')], target: qt('corners'),
        hint2: [nw('corners_clue')], hint2Caption: NEW.corners_clue, hint3: [], hint3Caption: 'This one has corners. Can you tap it?',
        wrong: wrongShape, done: () => ({ caption: 'You found them all!', parts: [ALLFOUND] }) });
    });
  }

  /* ---- size and length: bigger / smaller, longer / shorter, taller / shorter, and three in a row ----
     Every picture sits in a group that can slide (--dx / --dy) onto a shared line: that is hint step 2 ("Let's line them up."). An easier question starts lined up. */
  const BOTTOM = { apple: 90, cookie: 88, star: 88, cupcake: 90, bear: 90 };   // where each art-more picture's lower edge is
  const sizedPic = (inner, bot, k) => mk(`<path class="spy-base" d="M4 94H96"/><g class="spy-szg" style="--dy:${(92 - (50 + (bot - 50) * k)).toFixed(1)}px"><g transform="translate(50 50) scale(${k}) translate(-50 -50)">${inner}</g></g>`);
  const TALL = {
    tower: (H, col) => { let w = ''; for (let y = 92 - H + 20; y < 78; y += 14) w += `<rect class="ns" x="40" y="${y}" width="7" height="8" fill="#fff"/><rect class="ns" x="53" y="${y}" width="7" height="8" fill="#fff"/>`;
      return `<rect x="34" y="${92 - H + 12}" width="32" height="${H - 12}" fill="${col}"/><path d="M29 ${92 - H + 12}L50 ${92 - H}L71 ${92 - H + 12}Z" fill="#ff5a5f"/>${w}`; },
    flower: (H, col) => `<path d="M50 92V${92 - H + 18}" fill="none" stroke="#3fa34d" stroke-width="5"/><path d="M50 ${(92 - H * 0.3).toFixed(1)}q11 -9 17 -3q-8 7 -17 3z" fill="#5fc85f"/><circle cx="50" cy="${92 - H + 11}" r="11" fill="${col}"/><circle class="ns" cx="50" cy="${92 - H + 11}" r="4.5" fill="#fff4cc"/>`,
    bar: (H, col) => `<rect x="38" y="${92 - H}" width="24" height="${H}" rx="2" fill="${col}"/>`,
  };
  const tallPic = (kind, H, col, up) => mk(`<path class="spy-base" d="M4 93H96"/><g class="spy-szg" style="--dy:${up}px"><g transform="translate(0 ${-up})">${TALL[kind](H, col)}</g></g>`);
  const LONG = {
    pencil: (L, col) => `<rect x="12" y="20" width="${L - 26}" height="20" fill="${col}"/><rect x="0" y="20" width="12" height="20" rx="3" fill="#ff8fc7"/><path d="M${L - 14} 20L${L} 30L${L - 14} 40Z" fill="#ffe0b8"/><path class="ns" d="M${L - 5} 26.5L${L} 30L${L - 5} 33.5Z" fill="${INK}"/>`,
    snake: (L, col) => `<rect x="0" y="19" width="${L}" height="22" rx="11" fill="${col}"/>${M.eye(L - 13, 27, 2.8)}<path d="M${L - 16} 35q4 3 8 0" fill="none" stroke-width="2"/>`,
    ribbon: (L, col) => `<rect x="0" y="21" width="${L}" height="18" fill="${col}"/>`,
  };
  const longPic = (kind, L, col, x) => mk(`<path class="spy-base" d="M9 3V57"/><g class="spy-szg" style="--dx:${10 - x}px"><g transform="translate(${x} 0)">${LONG[kind](L, col)}</g></g>`, '0 0 200 60', 'art spy-lenart');
  /* question -> [what is drawn, which one is right, the word asked for]; ROLEW names the one that was tapped */
  const SZ = { bigger: ['big', 'big', 'bigger'], smaller: ['big', 'small', 'smaller'], longer: ['len', 'big', 'longer'], shortL: ['len', 'small', 'shorter'], taller: ['tall', 'big', 'taller'], shortT: ['tall', 'small', 'shorter'],
    biggest: ['three', 'big', 'biggest'], smallest: ['three', 'small', 'smallest'], middle: ['three', 'mid', 'middle'] };
  const ROLEW = { big: { big: 'bigger', small: 'smaller' }, len: { big: 'longer', small: 'shorter' }, tall: { big: 'taller', small: 'shorter' }, three: { big: 'biggest', mid: 'middle', small: 'smallest' } };
  function sizeItem(lv, c) {
    const q = fresh(c, c.easy ? ['bigger', 'smaller', 'longer', 'taller', 'biggest'] : Object.keys(SZ), 'size:'), [kind, role, word] = SZ[q], col = c.pick(COLORS), easy = !!c.easy;
    const roles = kind === 'three' ? ['big', 'mid', 'small'] : ['big', 'small']; let m, pic, thing;
    if (kind === 'big' || kind === 'three') {
      m = kind === 'three' ? { big: 0.95, mid: 0.66, small: 0.43 } : { big: 0.95, small: easy ? 0.45 : c.pick([0.5, 0.58, 0.66]) };
      thing = c.pick(FLAT_B.concat(Object.keys(BOTTOM)));
      const v = FLAT_B.includes(thing) ? pv(c, thing) : null, inner = v ? shapeIn(thing, col, 0, v) : M.PIC[thing]();
      const bot = !v ? BOTTOM[thing] : thing === 'circle' ? 86 : Math.max(...ptsOf(thing, v).map(p => p[1]));
      pic = r => sizedPic(inner, bot, m[r]);
    } else if (kind === 'tall') {
      m = { big: 80, small: easy ? 40 : c.pick([48, 54, 58]) }; thing = c.pick(Object.keys(TALL));
      const up = { big: 0, small: easy ? 0 : 6 + c.rnd(10) };   // the shorter one starts a little off the ground, never so high that it looks taller
      pic = r => tallPic(thing, m[r], col, up[r]);
    } else {
      m = { big: 172, small: easy ? 86 : c.pick([104, 116, 128]) }; thing = c.pick(Object.keys(LONG));
      const xb = easy ? 10 : 10 + c.rnd(8), x = { big: xb, small: easy ? 10 : xb + 14 + c.rnd(m.big - m.small - 13) };   // the shorter one starts further in and never sticks out past the longer one
      pic = r => longPic(thing, m[r], col, x[r]);
    }
    const cards = c.shuffle(roles).map(r => ({ id: r, label: 'picture', ok: r === role, m: m[r], html: pic(r) }));
    const lineUp = () => { const g = q$('.game.k-spy'); if (g) g.classList.add('spy-lined'); };
    const asked = [nw('which_is'), nw(word)], text = NEW[word];
    return { key: 'size:' + q, type: 'size', kind, thing, answer: role, cards, cls: (kind === 'len' ? 'spy-len-item' : 'n' + cards.length) + (easy ? ' spy-lined' : ''),
      caption: `Which one is ${text}?`, prompt: asked, target: qt(text.replace(/^the /, '').replace(/ one$/, '')),
      onHint(k) { if (k >= 2) lineUp(); },
      hint2: [nw('lineup')].concat(asked), hint2Caption: `Let's line them up. Which one is ${text}?`, hint2Drop: true,
      hint3Replace: [nw('this_is'), nw(word), TAPIT], hint3Caption: 'This one! Can you tap it?',
      right: () => ({ caption: `Yes! This one is ${text}.`, parts: [YES, nw('this_is'), nw(word)] }),
      wrong: cd => ({ caption: `This one is ${NEW[ROLEW[kind][cd.id]]}.`, parts: [nw('this_is'), nw(ROLEW[kind][cd.id]), TRY] }) };
  }

  /* ---- position words: a box (two for "between") with shapes around it; she taps the shape that is above / below / next to / inside / between ---- */
  function whereItem(lv, c) {
    const w = fresh(c, c.easy ? ['above', 'below', 'inside', 'nextto'] : ['above', 'below', 'nextto', 'inside', 'between'], 'where:'), two = w === 'between', jx = () => c.rnd(9) - 4, sd = () => c.rnd(2);
    const boxes = two ? [[30, 56, 48], [122, 56, 48]] : [[72, 52, 56]];   // x, y, size in a 200 x 150 picture
    const spot = two
      ? { between: () => [100, 80, 28], above: () => [[54, 146][sd()] + jx(), 30, 28], below: () => [[54, 146][sd()] + jx(), 128, 28], inside: () => [[54, 146][sd()], 80, 24], nextto: () => [[13, 187][sd()], 80, 22] }
      : { above: () => [100 + jx(), 26, 30], below: () => [100 + jx(), 130, 30], inside: () => [100, 80, 26], nextto: () => [[40, 160][sd()], 80, 30] };
    const rels = c.shuffle([w].concat(c.shuffle(['above', 'below', 'inside', 'nextto'].filter(r => r !== w)).slice(0, c.easy ? 2 : 3)));
    const sh = c.shuffle(FLAT_K), cols = c.shuffle(COLORS);
    const objs = rels.map((r, i) => { const [x, y, sz] = spot[r](); return { id: 'w' + i, rel: r, x, y, sz, s: sh[i], col: cols[i], ok: r === w }; });
    const box = ([x, y, z]) => `<g class="spy-box"><rect x="${x}" y="${y}" width="${z}" height="${z}" rx="5" fill="#e0a35c"/><rect class="ns" x="${x + 6}" y="${y + 6}" width="${z - 12}" height="${z - 12}" rx="3" fill="#fff4dc"/></g>`;
    const obj = o => `<g class="spy-wobj" role="button" tabindex="0" data-act="k-card" data-id="${o.id}" aria-label="${o.s}"><circle class="hit" cx="${o.x}" cy="${o.y}" r="${(o.sz * 0.62).toFixed(1)}"/><g transform="translate(${o.x - o.sz / 2} ${o.y - o.sz / 2}) scale(${o.sz / 100})" stroke-width="${(220 / o.sz).toFixed(1)}">${shapeIn(o.s, o.col)}</g></g>`;
    const short = NEW[w].replace(/ the box(es)?$/, '');
    return { key: 'where:' + w, type: 'where', word: w, boxes, objs, answer: objs.find(o => o.ok).id, cls: 'spy-where-item', cards: objs.map(o => ({ id: o.id, label: o.s, ok: o.ok, rel: o.rel })),
      caption: `${NEW.tap_shape} ${NEW[w]}.`, prompt: [nw('tap_shape'), nw(w)], target: qt(short),
      board: () => `<div class="spy-whereb">${mk(boxes.map(box).join('') + objs.map(obj).join(''), '0 0 200 150', 'art spy-where')}</div>`,
      /* Step 2 says what the word means while the box blinks (the box is where to start looking), and one wrong shape goes away. */
      onHint(k) { if (k === 2) { const b = q$('.spy-where'); if (b) b.classList.add('clue'); } },
      hint2: [nw('def_' + w)], hint2Caption: NEW['def_' + w], hint2Drop: true,
      hint3Replace: [nw('this_is'), nw(w), TAPIT], hint3Caption: 'This one! Can you tap it?',
      right: () => ({ caption: `Yes! This one is ${NEW[w]}.`, parts: [YES, nw('this_is'), nw(w)] }),
      wrong: cd => ({ caption: `This one is ${NEW[cd.rel]}.`, parts: [nw('this_is'), nw(cd.rel), TRY] }) };
  }

  /* ================= 1st to 3rd grade (SPY-007/008/011/012/013/016) ================= */
  const NP = n => LG.kit.api.numParts(n);
  Object.assign(FACT, { pentagon: 'A pentagon has five sides.', octagon: 'An octagon has eight sides.', quadrilateral: 'A quadrilateral has four sides.', rhombus: 'A rhombus has four equal sides.',
    trapezoid: 'A trapezoid has one pair of parallel sides.', parallelogram: 'A parallelogram has two pairs of parallel sides.', prism: 'A rectangular prism is like a cereal box.' });
  const ngon = (n, r = 42, jit = 0, c) => Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + Math.PI / n + (2 * Math.PI * i) / n, rr = r * (1 - (jit && c ? c.rnd(jit) / 100 : 0)); return [50 + rr * Math.cos(a), 50 + rr * Math.sin(a)]; });
  const PTS = {
    triangle: () => [[50, 10], [92, 84], [8, 84]], square: () => [[14, 14], [86, 14], [86, 86], [14, 86]], rectangle: () => [[4, 26], [96, 26], [96, 74], [4, 74]],
    rhombus: () => [[50, 4], [86, 50], [50, 96], [14, 50]], parallelogram: () => [[30, 24], [96, 24], [70, 76], [4, 76]], trapezoid: () => [[30, 24], [70, 24], [96, 76], [4, 76]],
    quadrilateral: () => [[18, 16], [80, 28], [90, 82], [10, 70]], pentagon: c => ngon(5, 44, 0, c), hexagon: c => ngon(6, 44, 0, c), octagon: c => ngon(8, 44, 0, c),
  };
  const SIDES = { triangle: 3, quadrilateral: 4, pentagon: 5, hexagon: 6, octagon: 8 };
  const pts2 = P => P.map(p => p.map(v => (+v).toFixed(1)).join(' ')).join(' ');
  const polyArt = (sh, col, rot = 0, c) => LG.art.mk(`<g transform="rotate(${rot} 50 50)"><polygon points="${pts2(PTS[sh](c))}" fill="${S().shade(col, .45)}" stroke="${col}" stroke-width="4" stroke-linejoin="round"/></g>`, '-4 -4 108 108');
  const anyShape = (sh, col, rot, c) => (PTS[sh] && !['triangle', 'square', 'rectangle', 'hexagon'].includes(sh) ? polyArt(sh, col, rot, c) : flatPic(sh, col, rot));
  const word = (t, small) => `<span class="spy-word${small ? ' sm' : ''}"><b>${t}</b></span>`;
  const CHECK = () => `<button type="button" class="spy-check" data-act="k-check" aria-label="Check">${LG.kit.api.UI.check}</button>`;

  /* --- 1st: defining vs non-defining attributes --- */
  const DEF = { triangle: ['spy_a_tri', 'three straight sides'], square: ['spy_a_sq', 'four equal sides'], rectangle: ['spy_a_rect', 'four square corners'], hexagon: ['spy_a_hex', 'six sides'], circle: ['spy_a_circ', 'round, with no corners'] };
  const NONDEF = [['color', 'spy_a_color', 'the color'], ['size', 'spy_a_size', 'the size'], ['turn', 'spy_a_turn', 'the way it turns']];
  const NOND = { k: 'spy_nondef', t: 'Color, size and turning do not change a shape.' };
  const ACOL = ['#ff5a5f', '#4d96ff', '#3fc46a', '#ffb020', '#b79bff'];
  const ATURN = { circle: [0], square: [0, 45, 22], triangle: [0, 180, 90, 25], rectangle: [0, 90, 35, -35], hexagon: [0, 20, 40] };
  function attrs(c) {
    const s = fresh(c, Object.keys(DEF), 'attrs:'), cols = c.shuffle(ACOL);
    /* The three examples always differ in colour, in size and in turn, so "the way it turns" cannot be what they share. The turns come from ATURN,
       where no two look alike once the shape's own symmetry is allowed for (a triangle turned 90 looks like one turned -30). The colours come from
       ACOL, which leaves out the look-alike pairs (green and teal, the two oranges, red and pink). A circle cannot show a turn, so that choice is
       not offered for circles. */
    const turns = c.shuffle(ATURN[s]).slice(0, 3);
    const ex = [0, 1, 2].map(i => `<span class="spy-ex" style="width:${[24, 34, 18][i]}%">${flatPic(s, cols[i], turns[i] || 0)}</span>`).join('');
    const opts = [['def', DEF[s][0], DEF[s][1]]].concat(c.shuffle(NONDEF.filter(x => s !== 'circle' || x[0] !== 'turn')).slice(0, 2).map(x => [x[0], x[1], x[2]]));
    const cards = c.shuffle(opts).map(([id, k, t]) => ({ id, label: t, ok: id === 'def', hear: [{ k, t }], html: word(t) }));
    const q = [{ k: 'spy_attr_q', t: 'What makes these shapes the same?' }];
    return { key: 'attrs:' + s, type: 'attrs', answer: 'def', cards, cls: 'n3 spy-words',
      caption: `These are all ${PLURAL[s]}. What makes these shapes the same?`, prompt: q, promptShort: q,
      target: `<span class="spy-exs">${ex}</span>`,
      right: () => ({ caption: `Yes! ${FACT[s]} ${NOND.t}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, fact(s), NOND] }),
      wrong: () => ({ caption: NOND.t, parts: [NOND, TRY] }),
      hint2: [fact(s)], hint2Caption: FACT[s], hint2Drop: true, hint3: [{ k: DEF[s][0], t: DEF[s][1] }], hint3Caption: `${DEF[s][1]}! Can you tap it?` };
  }
  /* --- 1st: composing shapes --- */
  const half = (up, col) => `<path d="M8 50A42 42 0 0 1 92 50Z" fill="${col}" stroke="#3b2f63" stroke-width="2.5" transform="${up ? '' : 'rotate(180 50 50)'}"/>`;
  const pg = (P, col) => `<polygon points="${pts2(P)}" fill="${col}" stroke="#3b2f63" stroke-width="2.5" stroke-linejoin="round"/>`;
  const COMPOSE = [
    { id: 'tri2sq', res: 'square', pcs: [[c1 => pg([[14, 14], [86, 14], [14, 86]], c1), -6, -6], [c2 => pg([[86, 14], [86, 86], [14, 86]], c2), 6, 6]] },
    { id: 'sq2rect', res: 'rectangle', pcs: [[c1 => pg([[4, 28], [50, 28], [50, 72], [4, 72]], c1), -6, 0], [c2 => pg([[50, 28], [96, 28], [96, 72], [50, 72]], c2), 6, 0]] },
    { id: 'half2circle', res: 'circle', pcs: [[c1 => half(true, c1), 0, -6], [c2 => half(false, c2), 0, 6]] },
    { id: 'tri2rect', res: 'rectangle', pcs: [[c1 => pg([[4, 26], [96, 26], [4, 74]], c1), -5, -5], [c2 => pg([[96, 26], [96, 74], [4, 74]], c2), 5, 5]] },
    { id: 'trap2hex', res: 'hexagon', pcs: [[c1 => pg([[8, 50], [29, 13.6], [71, 13.6], [92, 50]], c1), 0, -6], [c2 => pg([[92, 50], [71, 86.4], [29, 86.4], [8, 50]], c2), 0, 6]] },
    { id: 'sq4sq', res: 'square', pcs: [[c1 => pg([[14, 14], [50, 14], [50, 50], [14, 50]], c1), -4, -4], [c2 => pg([[50, 14], [86, 14], [86, 50], [50, 50]], c2), 4, -4], [c1 => pg([[14, 50], [50, 50], [50, 86], [14, 86]], c1), -4, 4], [c2 => pg([[50, 50], [86, 50], [86, 86], [50, 86]], c2), 4, 4]] },
  ];
  function compose(c) {
    const k = fresh(c, COMPOSE.map(x => x.id), 'compose:'), cm = COMPOSE.find(x => x.id === k), cols = c.shuffle(COLORS);
    const pieces = cm.pcs.map(([f, dx, dy], i) => `<g class="pc" style="transform:translate(${dx}px,${dy}px)">${f(cols[i % 2])}</g>`).join('');
    const others = c.shuffle(['square', 'rectangle', 'circle', 'triangle', 'hexagon'].filter(x => x !== cm.res)).slice(0, 2);
    const cards = c.shuffle([cm.res].concat(others)).map((x, i) => ({ id: x, label: x, ok: x === cm.res, hear: [name(x)], html: wrap(flatPic(x, cols[i + 2]), 0.8) }));
    const q = [{ k: 'spy_compose_q', t: 'Put the pieces together. What shape do they make?' }];
    return { key: 'compose:' + k, type: 'compose', answer: cm.res, cards, cls: 'n3',
      caption: q[0].t, prompt: q, promptShort: q,
      target: `<span class="qpic spy-pcs">${LG.art.mk(pieces, '-8 -8 116 116')}</span>`,
      onHint(n) { if (n >= 2) { const t = document.querySelector('.spy-pcs'); if (t) t.classList.add('joined'); } },
      right: () => { const t = document.querySelector('.spy-pcs'); if (t) t.classList.add('joined'); return { caption: `Yes! They make ${an(cm.res)} ${cm.res}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, name(cm.res), fact(cm.res)] }; },
      wrong: cd => wrongShape(cd.id), hint2: [fact(cm.res)], hint2Caption: 'Look! The pieces slide together.', hint2Drop: true, hint3: [name(cm.res)], hint3Caption: `${an(cm.res)} ${cm.res}! Can you tap it?` };
  }
  /* --- parts of a shape: columns or grid of a rectangle, sectors of a circle --- */
  function partPaths(shape, n, widths) {
    if (shape === 'circle') {
      if (n === 1) return ['M8 50A42 42 0 1 1 92 50A42 42 0 1 1 8 50Z'];
      return Array.from({ length: n }, (_, i) => { const a0 = -Math.PI / 2 + (2 * Math.PI * i) / n, a1 = a0 + (2 * Math.PI) / n, p = a => `${(50 + 42 * Math.cos(a)).toFixed(2)} ${(50 + 42 * Math.sin(a)).toFixed(2)}`;
        return `M50 50L${p(a0)}A42 42 0 0 1 ${p(a1)}Z`; });
    }
    const x0 = 6, W = 88, y0 = 22, H = 56;
    if (!widths && (n === 4 || n === 6 || n === 8) && shape === 'grid') { const cols = n / 2; return Array.from({ length: n }, (_, i) => { const cx = i % cols, cy = Math.floor(i / cols); return `M${x0 + W * cx / cols} ${y0 + H * cy / 2}h${W / cols}v${H / 2}h${-W / cols}Z`; }); }
    const ws = widths || Array(n).fill(1 / n); let x = x0;
    return ws.map(w => { const d = `M${x.toFixed(2)} ${y0}h${(W * w).toFixed(2)}v${H}h${(-W * w).toFixed(2)}Z`; x += W * w; return d; });
  }
  const partsSVG = (paths, col, tap, shaded = []) => LG.art.mk(paths.map((d, i) => tap ? `<path class="spy-pt" role="button" tabindex="0" data-act="k-card" data-id="q${i}" aria-label="part ${i + 1}" d="${d}" style="--f:${col}"/>`
    : `<path d="${d}" fill="${shaded.includes(i) ? col : '#fff'}" stroke="#3b2f63" stroke-width="2.5" stroke-linejoin="round"/>`).join(''), '0 0 100 100', 'art spy-parts');
  const DENW = { 2: ['nw_half', 'half', 'nw_halves', 'halves'], 3: ['nw_third', 'third', 'nw_thirds', 'thirds'], 4: ['nw_fourth', 'fourth', 'nw_fourths', 'fourths'], 6: ['nw_sixth', 'sixth', 'nw_sixths', 'sixths'], 8: ['nw_eighth', 'eighth', 'nw_eighths', 'eighths'] };
  const denOne = d => ({ k: DENW[d][0], t: DENW[d][1] }), denMany = d => ({ k: DENW[d][2], t: DENW[d][3] });
  const fracHTML = (a, b) => `<span class="spy-fr"><i>${a}</i><i>${b}</i></span>`;
  /* color k of n equal parts (SPY-007; 1st grade says "half of", "one fourth of", "one quarter of") */
  function colorParts(c, lv, skill) {
    const shape = c.pick(['circle', 'rectangle', 'grid']), n = lv === '1' ? c.pick([2, 4]) : c.pick([2, 3, 4]), nn = shape === 'grid' && n !== 4 ? 4 : n, k = lv === '1' || nn === 2 ? 1 : 1 + c.rnd(nn - 1);
    const quarter = lv === '1' && nn === 4 && c.rnd(2) === 0;
    const amt = nn === 2 ? [{ k: 'nw_half', t: 'half' }] : [num(k)].concat(k === 1 ? [quarter ? { k: 'nw_quarter', t: 'quarter' } : denOne(nn)] : [denMany(nn)]);
    const amtT = nn === 2 ? 'half' : `${W[k]} ${quarter ? 'quarter' : k === 1 ? DENW[nn][1] : DENW[nn][3]}`;
    const q = [{ k: 'spy_tapcolor', t: 'Tap to color' }].concat(amt, [{ k: 'spy_ofshape', t: 'of the shape.' }, { k: 'spy_thencheck', t: 'Then tap the check.' }]);
    const col = c.pick(COLORS), paths = partPaths(shape, nn);
    const it = { key: `color:${shape}${nn}:${k}`, type: 'color', skill, on: [], cls: 'spy-cut-item',
      cards: paths.map((_, i) => ({ id: 'q' + i, label: 'part' })), answer: 'q0',
      caption: `Tap to color ${amtT} of the shape. Then tap the check.`, prompt: q, promptShort: q,
      target: `<span class="spy-q">${k === nn ? '' : fracHTML(k, nn)}</span>`,
      board: () => `<div class="spy-cutb">${partsSVG(paths, col, true)}${CHECK()}</div>`,
      hintEl: () => (it.on.length < k ? document.querySelector(`[data-act="k-card"][data-id="q${paths.findIndex((_, i) => !it.on.includes(i))}"]`) : document.querySelector('.spy-check')),
      hint2: [{ k: 'spy_sameparts', t: 'Count the parts. Are they all the same size?' }].concat(Array.from({ length: nn }, (_, i) => num(i + 1))), hint2Caption: `Count the parts: ${nn} equal parts.`,
      hint3: amt, hint3Caption: `Color ${k} part${k > 1 ? 's' : ''}, then tap the check.`,
      solve: () => Array.from({ length: k }, (_, i) => `[data-act="k-card"][data-id="q${i}"]`).filter((_, i) => !it.on.includes(i)).concat(['[data-act="k-check"]']),
      solveWrong: () => ['[data-act="k-check"]'],
      tap(id, api) { const i = +id.slice(1), e = api.el(id); if (!e) return; const j = it.on.indexOf(i); if (j >= 0) it.on.splice(j, 1); else it.on.push(i); e.classList.toggle('on', j < 0); api.sfx('pop'); },
      act(a, t, api) {
        if (a !== 'k-check' || api.K.lock || api.K.done) return;
        if (it.on.length === k) return api.right(t, { caption: `Yes! You colored ${amtT} of the shape.`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(amt) }, { a: it.on.length });
        api.wrong(t, { caption: `You colored ${it.on.length}. Color ${k} of the ${nn} equal parts.`, parts: [num(it.on.length), { k: 'fb_try', t: "Let's try another one." }] }, { a: it.on.length });
      } };
    return it;
  }
  /* cut a shape into equal parts by tapping lines (SPY-007, SPY-016: each part within 10% of the equal share) */
  function cutLines(c, lv, skill) {
    const shape = lv === '1' ? c.pick(['circle', 'rectangle']) : 'rectangle', n = lv === '1' ? c.pick([2, 4]) : c.pick([2, 3, 4]);
    let lines;   // {id, d, f: (fraction position for rectangle columns) }
    if (lv === '1') {
      lines = shape === 'circle' ? [{ id: 'v', d: 'M50 6V94' }, { id: 'h', d: 'M6 50H94' }, { id: 'o', d: 'M26 14V86' }, { id: 'o2', d: 'M14 70H86' }]
        : [{ id: 'v', d: 'M50 22V78' }, { id: 'h', d: 'M6 50H94' }, { id: 'o', d: 'M30 22V78' }, { id: 'o2', d: 'M6 38H94' }];
    } else lines = Array.from({ length: 11 }, (_, i) => ({ id: 'x' + (i + 1), f: (i + 1) / 12, d: `M${(6 + 88 * (i + 1) / 12).toFixed(2)} 22V78` }));
    const goodSet = lv === '1' ? (n === 2 ? [['v'], ['h']] : [['v', 'h']]) : null;
    const ok = sel => {
      if (goodSet) return goodSet.some(g => g.length === sel.length && g.every(x => sel.includes(x)));
      if (sel.length !== n - 1) return false;
      const xs = [0].concat(sel.map(id => lines.find(l => l.id === id).f).sort((a, b) => a - b), [1]);
      return xs.slice(1).every((x, i) => Math.abs((x - xs[i]) - 1 / n) <= 0.1 / n + 1e-9);
    };
    const want = goodSet ? goodSet[0] : Array.from({ length: n - 1 }, (_, i) => 'x' + Math.round((12 * (i + 1)) / n));
    const q = [{ k: 'spy_cutinto', t: 'Cut the shape into' }, denMany(n), { k: 'spy_thencheck', t: 'Then tap the check.' }];
    const col = c.pick(COLORS), base = shape === 'circle' ? 'M8 50A42 42 0 1 1 92 50A42 42 0 1 1 8 50Z' : 'M6 22H94V78H6Z';
    const it = { key: `cut:${shape}${n}`, type: 'cut', skill, sel: [], cls: 'spy-cut-item', answer: want[0],
      cards: lines.map(l => ({ id: l.id, label: 'line' })),
      caption: `Cut the shape into ${DENW[n][3]}. Tap the lines, then tap the check.`, prompt: q, promptShort: q,
      target: `<span class="spy-q"><b>${n}</b><small>${DENW[n][3]}</small></span>`,
      board: () => `<div class="spy-cutb">${LG.art.mk(`<path d="${base}" fill="${S().shade(col, .5)}" stroke="${col}" stroke-width="3"/>${lines.map(l => `<g class="spy-cut ${lv === '1' ? '' : 'fine'}" role="button" tabindex="0" data-act="k-card" data-id="${l.id}" aria-label="line"><path class="hit" d="${l.d}"/><path class="ln" d="${l.d}"/></g>`).join('')}`, '0 0 100 100', 'art spy-parts')}${CHECK()}</div>`,
      hintEl: () => { const m = want.find(x => !it.sel.includes(x)); return m ? document.querySelector(`[data-act="k-card"][data-id="${m}"]`) : document.querySelector('.spy-check'); },
      hint2: [{ k: 'spy_sameparts', t: 'Count the parts. Are they all the same size?' }], hint2Caption: `${n} parts, all the same size.`,
      hint3: [{ k: 'spy_cutinto', t: 'Cut the shape into' }, denMany(n)], hint3Caption: 'Tap the line that wiggles.',
      solve: () => it.sel.filter(x => !want.includes(x)).concat(want.filter(x => !it.sel.includes(x))).map(x => `[data-act="k-card"][data-id="${x}"]`).concat(['[data-act="k-check"]']),
      solveWrong: () => ['[data-act="k-check"]'],
      tap(id, api) { const e = api.el(id); if (!e) return; const j = it.sel.indexOf(id); if (j >= 0) it.sel.splice(j, 1); else it.sel.push(id); e.classList.toggle('on', j < 0); api.sfx('pop'); },
      act(a, t, api) {
        if (a !== 'k-check' || api.K.lock || api.K.done) return;
        if (ok(it.sel)) return api.right(t, { caption: `Yes! ${n} equal parts. ${DENW[n][3][0].toUpperCase() + DENW[n][3].slice(1)}!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, num(n), denMany(n)] }, { a: it.sel.join(',') });
        api.wrong(t, { caption: 'Those parts are not equal. Count the parts. Are they all the same size?', parts: [{ k: 'spy_notequal', t: 'Those parts are not equal.' }, { k: 'spy_sameparts', t: 'Count the parts. Are they all the same size?' }] }, { a: it.sel.join(',') });
      } };
    return it;
  }
  /* --- 2nd: which picture shows halves / thirds / fourths --- */
  function whichShows(c) {
    const n = c.pick([2, 3, 4]), shape = c.pick(['circle', 'rectangle']), col = c.pick(COLORS);
    const uneq = { 2: [0.3, 0.7], 3: [0.2, 0.3, 0.5], 4: [0.15, 0.2, 0.3, 0.35] }[n];
    const alt = n === 4 ? 3 : n + 1;
    const opts = [['eq', partPaths(shape === 'circle' ? 'circle' : 'rect', n)], ['uneq', partPaths('rect', n, uneq)], ['other', partPaths(shape === 'circle' ? 'circle' : 'rect', alt)]];
    const cards = c.shuffle(opts).map(([id, P]) => ({ id, label: id === 'eq' ? `${n} equal parts` : id === 'uneq' ? `${n} parts, not equal` : `${alt} equal parts`, ok: id === 'eq', html: partsSVG(P, col, false, [0]) }));
    const q = [{ k: 'spy_which_shows', t: 'Which one shows' }, denMany(n)];
    return { key: `shows:${n}${shape}`, type: 'shows', answer: 'eq', cards, cls: 'n3',
      caption: `Which one shows ${DENW[n][3]}?`, prompt: q, promptShort: q, target: `<span class="spy-q"><b>${n}</b><small>${DENW[n][3]}</small></span>`,
      right: () => ({ caption: `Yes! ${n} equal parts.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, num(n), denMany(n)] }),
      wrong: cd => (cd.id === 'uneq' ? { caption: 'Those parts are not equal.', parts: [{ k: 'spy_notequal', t: 'Those parts are not equal.' }, TRY] } : { caption: `That one has ${alt} parts.`, parts: [num(alt), denMany(alt), TRY] }),
      hint2: [{ k: 'spy_sameparts', t: 'Count the parts. Are they all the same size?' }], hint2Caption: 'Count the parts. Are they all the same size?', hint2Drop: true, hint3: [num(n), denMany(n)], hint3Caption: 'This one! Can you tap it?' };
  }
  /* --- 2nd: name shapes by sides and angles --- */
  function sidesAngles(c) {
    const pool = Object.keys(SIDES), s = fresh(c, pool, 'sa:'), n = SIDES[s], cols = c.shuffle(COLORS), rev = c.rnd(2) === 0;
    const others = c.shuffle(pool.filter(x => x !== s)).slice(0, 2);
    const art = (x, i) => polyArt(x === 'quadrilateral' ? c.pick(['quadrilateral', 'trapezoid', 'parallelogram']) : x, cols[i], c.pick([0, 0, 15, -20, 180]), c);
    const cards = c.shuffle([s].concat(others)).map((x, i) => ({ id: x, label: x, ok: x === s, hear: [name(x)], html: rev ? word(x, x.length > 9) : wrap(art(x, i), 0.85) }));
    const q = rev ? [{ k: 'spy_name_q', t: 'What is this shape called?' }] : [{ k: 'spy_has', t: 'Which shape has' }, num(n), { k: 'spy_sides_and', t: 'sides and' }, num(n), { k: 'spy_x_angles', t: 'angles?' }];
    return { key: 'sa:' + s, type: 'sa', answer: s, cards, cls: 'n3' + (rev ? ' spy-words' : ''),
      caption: rev ? 'What is this shape called?' : `Which shape has ${n} sides and ${n} angles?`, prompt: q, promptShort: q,
      target: rev ? `<span class="qpic">${art(s, 3)}</span>` : `<span class="spy-q"><b>${n}</b><small>sides</small><b>${n}</b><small>angles</small></span>`,
      right: () => ({ caption: `Yes! ${FACT[s] || ''}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, fact(s)] }),
      wrong: cd => wrongShape(cd.id), hint2: rev ? [{ k: 'spy_hm_sides', t: 'How many sides?' }] : [fact(s)], hint2Caption: rev ? 'Count the sides. How many?' : FACT[s], hint2Drop: true,
      hint3: [name(s)], hint3Caption: `${an(s)} ${s}! Can you tap it?` };
  }
  /* --- 2nd: faces, edges, vertices of a cube or rectangular prism --- */
  const prismArt = (col, hidden) => LG.art.mk(`<path d="M10 42h56v42H10z" fill="${col}"/><path d="M10 42l22-20h56L66 42z" fill="${S().shade(col, .35)}"/><path d="M66 42l22-20v42L66 84z" fill="${S().shade(col, -.25)}"/>
    <path class="ns spy-hid" d="M32 22v42M32 64H88M32 64L10 84" stroke="#3b2f63" stroke-width="2" stroke-dasharray="4 3" fill="none" opacity="${hidden ? 1 : 0}"/>`);
  const cubeArt = (col, hidden) => LG.art.mk(`${S().SOLID.cube(col)}<path class="ns spy-hid" d="M36 22v46M36 68h46M36 68L18 86" stroke="#3b2f63" stroke-width="2" stroke-dasharray="4 3" fill="none" opacity="${hidden ? 1 : 0}"/>`);
  function faces(c) {
    const sol = c.pick(['cube', 'prism']), what = fresh(c, ['faces', 'edges', 'vertices'], 'fev:' + sol + ':'), n = { faces: 6, edges: 12, vertices: 8 }[what], col = c.pick(COLORS);
    const opts = c.shuffle([n].concat(c.shuffle([4, 5, 6, 8, 12].filter(x => x !== n)).slice(0, 2)));
    const cards = opts.map(x => ({ id: 'n' + x, label: String(x), ok: x === n, hear: [num(x)], html: `<span class="spy-bignum">${x}</span>` }));
    const sname = sol === 'cube' ? name('cube') : { k: 'spy_prism', t: 'rectangular prism' };
    const q = [sname, { k: 'spy_' + what + '_q', t: `How many ${what}?` }];
    const pic = h => (sol === 'cube' ? cubeArt(col, h) : prismArt(col, h));
    return { key: `fev:${sol}:${what}`, type: 'fev', answer: 'n' + n, cards, cls: 'n3 spy-nums3',
      caption: `${sol === 'cube' ? 'A cube' : 'A rectangular prism'}. How many ${what}?`, prompt: q, promptShort: q,
      target: `<span class="qpic spy-solidq">${pic(false)}</span><span class="qsm">${what}</span>`,
      onHint(k) { if (k >= 2) document.querySelectorAll('.spy-solidq .spy-hid').forEach(e => e.setAttribute('opacity', '1')); },
      right: () => ({ caption: `Yes! ${n} ${what}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, num(n), fact(sol === 'cube' ? 'cube' : 'prism')] }),
      wrong: cd => ({ caption: `Not ${cd.id.slice(1)}. Count the ones at the back too.`, parts: [{ k: 'spy_back', t: 'Count the ones at the back too.' }, TRY] }),
      hint2: [{ k: 'spy_back', t: 'Count the ones at the back too.' }], hint2Caption: 'The dashed lines show the back.', hint2Drop: true, hint3: [num(n)], hint3Caption: `${n}! Can you tap it?` };
  }
  /* --- 2nd: tile a rectangle with unit squares, row by row (SPY-008) --- */
  function tiles(c) {
    const r = 2 + c.rnd(3), k = 2 + c.rnd(4), tot = r * k;
    const opts = [tot]; [tot + k, tot - r, r + k, tot + 1].forEach(x => { if (x > 0 && !opts.includes(x) && opts.length < 3) opts.push(x); });
    const nums = c.shuffle(opts);
    const cell = Math.min(88 / k, 56 / r), w = cell * k, h = cell * r, x0 = 50 - w / 2, y0 = 50 - h / 2;
    const it = { key: `tile:${r}x${k}`, type: 'tile', rows: 0, r, k, phase: 1, cls: 'spy-cut-item',
      cards: nums.map(x => ({ id: 'n' + x, label: String(x), ok: x === tot })), get answer() { return it.phase === 1 ? 'none' : 'n' + tot; },
      caption: 'Tap to cover the rectangle with rows of squares.', prompt: [{ k: 'spy_tile_q', t: 'Tap to cover the rectangle with rows of squares.' }], promptShort: [{ k: 'spy_tile_q', t: 'Tap to cover the rectangle with rows of squares.' }],
      target: `<span class="spy-q"><b>?</b><small>squares</small></span>`,
      board: () => `<div class="spy-cutb spy-tileb"><button type="button" class="spy-rect" data-act="k-tile" aria-label="Add a row of squares">${LG.art.mk(`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="#fff" stroke="#3b2f63" stroke-width="2.5"/><g class="spy-tiles"></g>`, '0 0 100 100', 'art')}</button>
        <div class="cards spy-nums" hidden>${nums.map(x => `<div class="card spy-num" role="button" tabindex="0" data-act="k-card" data-id="n${x}" aria-label="${x}"><span class="pic"><span class="word">${x}</span></span></div>`).join('')}</div></div>`,
      hintEl: () => (it.phase === 1 ? document.querySelector('.spy-rect') : document.querySelector(`[data-act="k-card"][data-id="n${tot}"]`)),
      get hint2() { return it.phase === 1 ? [{ k: 'spy_tile_q', t: 'Tap to cover the rectangle with rows of squares.' }] : [num(r), { k: 'spy_rowsof', t: 'rows of' }, num(k)]; },
      get hint2Caption() { return it.phase === 1 ? 'Tap the rectangle.' : `${r} rows of ${k}.`; },
      get hint3() { return it.phase === 1 ? [] : NP(tot); }, get hint3Caption() { return it.phase === 1 ? 'Tap the rectangle.' : `${tot}! Can you tap it?`; },
      solve: () => (it.phase === 1 ? Array(r - it.rows).fill('[data-act="k-tile"]') : []).concat([`[data-act="k-card"][data-id="n${tot}"]`]),
      solveWrong: () => null,
      act(a, t, api) {
        if (a !== 'k-tile' || it.phase !== 1) return;
        const g = document.querySelector('.spy-tiles'); if (!g) return;
        const y = y0 + cell * it.rows; let sq = ''; for (let j = 0; j < k; j++) sq += `<rect x="${(x0 + cell * j + 1).toFixed(2)}" y="${(y + 1).toFixed(2)}" width="${(cell - 2).toFixed(2)}" height="${(cell - 2).toFixed(2)}" rx="2" fill="${COLORS[it.rows % COLORS.length]}" stroke="#3b2f63" stroke-width="1.2"/>`;
        g.insertAdjacentHTML('beforeend', sq); it.rows++; api.sfx('pop'); api.setCap(`${it.rows} ${it.rows === 1 ? 'row' : 'rows'}`);
        if (it.rows === r) { it.phase = 2; api.K.hint = Math.min(api.K.hint, 1);
          api.say([num(r), { k: 'spy_rowsof', t: 'rows of' }, num(k)]).then(() => { const n = document.querySelector('.spy-nums'); if (n) n.hidden = false; api.setCap(`${r} rows of ${k}. How many squares in all?`); return api.say([{ k: 'spy_hm_squares', t: 'How many squares in all?' }], { instr: true }); }).then(ok => { if (ok) api.armIdle(); });
        } else api.say([num(it.rows)]).then(ok => { if (ok) api.armIdle(); });
      },
      tap(id, api) {
        if (it.phase !== 2) return; const x = +id.slice(1), e = api.el(id);
        if (x === tot) api.right(e, { caption: `Yes! ${r} rows of ${k} is ${tot} squares.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, num(r), { k: 'spy_rowsof', t: 'rows of' }, num(k)].concat(NP(tot)) }, { a: x });
        else api.wrong(e, { caption: `Count the squares: ${r} rows of ${k}.`, parts: [num(r), { k: 'spy_rowsof', t: 'rows of' }, num(k), TRY] }, { a: x });
      } };
    return it;
  }
  /* --- 3rd: classify quadrilaterals --- */
  const QUADS = ['square', 'rectangle', 'rhombus', 'parallelogram', 'trapezoid'];
  const ISA = { square: ['rectangle', 'rhombus', 'parallelogram', 'quadrilateral'], rectangle: ['parallelogram', 'quadrilateral'], rhombus: ['parallelogram', 'quadrilateral'], parallelogram: ['quadrilateral'], trapezoid: ['quadrilateral'] };
  const qArt = (x, col, rot, c) => (x === 'square' || x === 'rectangle' ? flatPic(x, col, rot) : polyArt(x, col, rot, c));
  function quad(c) {
    const v = c.pick(['pick', 'pick', 'notq', 'also']), cols = c.shuffle(COLORS);
    if (v === 'notq') {
      const odd = c.pick(['triangle', 'pentagon', 'hexagon']), qs = c.shuffle(QUADS.concat(['quadrilateral'])).slice(0, 2);
      const cards = c.shuffle([odd].concat(qs)).map((x, i) => ({ id: x, label: x, ok: x === odd, hear: [name(x)], html: wrap(anyShape(x, cols[i], c.pick([0, 20, -15]), c), 0.85) }));
      return { key: 'notq:' + odd, type: 'quad', answer: odd, cards, cls: 'n3', caption: 'Which one is not a quadrilateral?', prompt: [{ k: 'spy_notquad', t: 'Which one is not a quadrilateral?' }],
        target: `<span class="spy-q"><b>4</b><small>sides?</small></span>`,
        right: () => ({ caption: `Yes! ${FACT[odd]} ${FACT.quadrilateral}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, fact(odd), fact('quadrilateral')] }),
        wrong: cd => ({ caption: `That's ${an(cd.id)} ${cd.id}. ${FACT.quadrilateral}`, parts: [name(cd.id), fact('quadrilateral'), TRY] }),
        hint2: [fact('quadrilateral')], hint2Caption: FACT.quadrilateral, hint2Drop: true, hint3: [name(odd)], hint3Caption: `The ${odd}! Can you tap it?` };
    }
    if (v === 'also') {
      const s = c.pick(['square', 'rectangle', 'rhombus']), good = c.pick(ISA[s]), bad = c.shuffle(['triangle', 'pentagon', 'hexagon', 'circle', 'octagon']).slice(0, 2);
      const cards = c.shuffle([good].concat(bad)).map(x => ({ id: x, label: x, ok: x === good, hear: [name(x)], html: word(x, x.length > 9) }));
      return { key: 'also:' + s + good, type: 'quad', answer: good, cards, cls: 'n3 spy-words', caption: `This is ${an(s)} ${s}. Which other name fits this shape?`, prompt: [name(s), { k: 'spy_alsofits', t: 'Which other name fits this shape?' }],
        target: `<span class="qpic">${qArt(s, cols[0], 0, c)}</span><span class="qsm">${s}</span>`,
        right: () => ({ caption: `Yes! ${an(s)[0].toUpperCase() + an(s).slice(1)} ${s} is also ${an(good)} ${good}. ${FACT[good]}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, name(good), fact(good)] }),
        wrong: cd => wrongShape(cd.id), hint2: [fact(s)], hint2Caption: FACT[s], hint2Drop: true, hint3: [name(good)], hint3Caption: `${good}! Can you tap it?` };   // the clue is about the shape shown: the other name's fact would read out the answer
    }
    const s = fresh(c, QUADS, 'qpick:'), pool = QUADS.filter(x => x !== s && !(ISA[x] || []).includes(s) && !(ISA[s] || []).includes(x));
    const others = c.shuffle(pool.length >= 2 ? pool : pool.concat(['triangle', 'pentagon'])).slice(0, 2);
    const cards = c.shuffle([s].concat(others)).map((x, i) => ({ id: x, label: x, ok: x === s, html: wrap(anyShape(x, cols[i], c.pick([0, 0, 15, -15]), c), 0.85) }));   // no name speaker: the name is the answer
    return { key: 'qpick:' + s, type: 'quad', answer: s, cards, cls: 'n3', caption: `Can you spy the ${s}?`, prompt: [{ k: 'spy_find', t: 'Can you spy the' }, name(s)],
      target: `<span class="qpic">${glass}</span><span class="qsm">${s}</span>`,
      right: () => ({ caption: `Yes! ${FACT[s]}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, fact(s)] }),
      wrong: cd => wrongShape(cd.id), hint2: [fact(s)], hint2Caption: FACT[s], hint2Drop: true, hint3: [name(s)], hint3Caption: `The ${s}! Can you tap it?` };
  }
  /* --- 3rd: area and perimeter of rectangles (SPY-AC-005: 6 by 4 = 24 square units, grid overlay as a hint) --- */
  function rectBoard(w, h, grid, labels) {
    const cell = Math.min(84 / w, 60 / h), W2 = cell * w, H2 = cell * h, x0 = 50 - W2 / 2, y0 = 46 - H2 / 2;
    let g = ''; for (let i = 1; i < w; i++) g += `<path style="stroke:#3b2f63;stroke-width:.8;stroke-dasharray:2 1.5" d="M${(x0 + cell * i).toFixed(2)} ${y0}v${H2.toFixed(2)}"/>`; for (let j = 1; j < h; j++) g += `<path style="stroke:#3b2f63;stroke-width:.8;stroke-dasharray:2 1.5" d="M${x0} ${(y0 + cell * j).toFixed(2)}h${W2.toFixed(2)}"/>`;
    const lab = labels ? `<text x="50" y="${(y0 - 3).toFixed(1)}" class="spy-len ns">${w}</text><text x="50" y="${(y0 + H2 + 8).toFixed(1)}" class="spy-len ns">${w}</text><text x="${(x0 - 4).toFixed(1)}" y="${(y0 + H2 / 2 + 2.5).toFixed(1)}" class="spy-len ns" text-anchor="end">${h}</text><text x="${(x0 + W2 + 4).toFixed(1)}" y="${(y0 + H2 / 2 + 2.5).toFixed(1)}" class="spy-len ns" text-anchor="start">${h}</text>`
      : `<text x="50" y="${(y0 + H2 + 8).toFixed(1)}" class="spy-len ns">${w}</text><text x="${(x0 - 4).toFixed(1)}" y="${(y0 + H2 / 2 + 2.5).toFixed(1)}" class="spy-len ns" text-anchor="end">${h}</text>`;
    return LG.art.mk(`<rect x="${x0}" y="${y0}" width="${W2}" height="${H2}" fill="#ffe7a3" stroke="#3b2f63" stroke-width="2"/><g class="spy-grid ${grid ? 'show' : ''}" stroke="#3b2f63" stroke-width=".8" stroke-dasharray="2 1.5">${g}</g>${lab}`, '0 0 100 100', 'art spy-rectq');
  }
  function numCards(c, ans, cand) {
    const opts = [ans]; cand.forEach(x => { if (x > 0 && !opts.includes(x) && opts.length < 3) opts.push(x); });
    for (let d = 1; opts.length < 3; d++) if (!opts.includes(ans + d)) opts.push(ans + d);
    return c.shuffle(opts).map(x => ({ id: 'n' + x, label: String(x), ok: x === ans, hear: NP(x), html: `<span class="spy-bignum">${x}</span>` }));
  }
  function area(c) {
    const w = 3 + c.rnd(6), h = 2 + c.rnd(5), a = w * h, grid = a <= 20;
    const q = [{ k: 'spy_area_q', t: 'What is the area?' }];
    return { key: `area:${w}x${h}`, type: 'area', answer: 'n' + a, cards: numCards(c, a, [2 * (w + h), w + h, a + w]), cls: 'n3 spy-nums3',
      caption: `What is the area? ${w} by ${h}.`, prompt: q.concat(NP(w), [{ k: 'spy_by', t: 'by' }], NP(h)), promptShort: q,
      target: `<span class="qpic spy-rect-t">${rectBoard(w, h, grid, false)}</span>`,
      onHint(k) { if (k >= 2) document.querySelectorAll('.spy-grid').forEach(e => e.classList.add('show')); },
      right: () => ({ caption: `Yes! ${w} by ${h} is ${a} square units.`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(NP(w), [{ k: 'spy_by', t: 'by' }], NP(h), [{ k: 'nw_equals', t: 'equals' }], NP(a), [{ k: 'spy_squnits', t: 'square units' }]) }),
      wrong: cd => ({ caption: +cd.id.slice(1) === 2 * (w + h) ? 'That is the perimeter. Area counts the squares inside.' : 'Count the squares, or multiply the rows by the columns.', parts: [{ k: 'spy_mult', t: 'Multiply the rows by the columns.' }, TRY] }),
      hint2: [{ k: 'spy_mult', t: 'Multiply the rows by the columns.' }], hint2Caption: 'Count the squares, or multiply the rows by the columns.', hint2Drop: true, hint3: NP(a).concat([{ k: 'spy_squnits', t: 'square units' }]), hint3Caption: `${a} square units! Can you tap it?` };
  }
  function perimeter(c) {
    const w = 2 + c.rnd(8), h = 2 + c.rnd(5), p = 2 * (w + h);
    const q = [{ k: 'spy_per_q', t: 'What is the perimeter?' }];
    return { key: `per:${w}x${h}`, type: 'per', answer: 'n' + p, cards: numCards(c, p, [w * h, w + h, p + 2]), cls: 'n3 spy-nums3',
      caption: 'What is the perimeter?', prompt: q, promptShort: q,
      target: `<span class="qpic spy-rect-t">${rectBoard(w, h, false, true)}</span>`,
      right: () => ({ caption: `Yes! ${w} + ${h} + ${w} + ${h} = ${p} units.`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(NP(p), [{ k: 'spy_units', t: 'units' }]) }),
      wrong: cd => ({ caption: +cd.id.slice(1) === w * h ? 'That is the area. Perimeter goes all the way around: add all the sides.' : 'Add all the sides.', parts: [{ k: 'spy_addsides', t: 'Add all the sides.' }, TRY] }),
      hint2: [{ k: 'spy_addsides', t: 'Add all the sides.' }], hint2Caption: `Add all the sides: ${w} + ${h} + ${w} + ${h}.`, hint2Drop: true, hint3: NP(p).concat([{ k: 'spy_units', t: 'units' }]), hint3Caption: `${p}! Can you tap it?` };
  }
  /* --- 3rd: unit fractions --- */
  function unitFrac(c) {
    const d = fresh(c, [2, 3, 4, 6, 8], 'uf:'), shape = c.pick(['circle', 'rect', d % 2 === 0 && d > 2 ? 'grid' : 'rect']), col = c.pick(COLORS);
    const P = partPaths(shape, d), others = c.shuffle([2, 3, 4, 6, 8].filter(x => x !== d)).slice(0, 2);
    const cards = c.shuffle([d].concat(others)).map(x => ({ id: 'f' + x, label: `1/${x}`, ok: x === d, hear: [num(1), denOne(x)], html: `<span class="spy-bignum">${fracHTML(1, x)}</span>` }));
    const q = [{ k: 'spy_frac_q', t: 'What fraction is shaded?' }];
    return { key: `uf:${d}:${shape}`, type: 'uf', answer: 'f' + d, cards, cls: 'n3 spy-nums3',
      caption: q[0].t, prompt: q, promptShort: q, target: `<span class="qpic">${partsSVG(P, col, false, [c.rnd(d)])}</span>`,
      right: () => ({ caption: `Yes! One ${DENW[d][1]}. 1 of ${d} equal parts.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, num(1), denOne(d)] }),
      wrong: cd => ({ caption: `That is 1/${cd.id.slice(1)}. Count the equal parts.`, parts: [num(1), denOne(+cd.id.slice(1)), { k: 'spy_sameparts', t: 'Count the parts. Are they all the same size?' }] }),
      hint2: [{ k: 'spy_sameparts', t: 'Count the parts. Are they all the same size?' }], hint2Caption: 'Count the equal parts.', hint2Drop: true, hint3: [num(1), denOne(d)], hint3Caption: `1/${d}! Can you tap it?` };
  }
  const SKILLS = {
    B: [{ id: 'name4', label: 'Name circle, square, triangle, rectangle' }, { id: 'same', label: 'Match the same shape' }, { id: 'find', label: 'Spy mission: find all of one shape' },
      { id: 'pattern', label: 'Patterns: what comes next' }, { id: 'sort', label: 'Sorting: which one does not belong, corners or no corners' }, { id: 'size', label: 'Bigger, smaller, longer, shorter, taller' }],
    K: [{ id: 'name2d', label: 'Name flat shapes (turned, real or not-quite)' }, { id: 'solid', label: '3D shapes and flat vs solid' }, { id: 'sides', label: 'Count sides and corners' }, { id: 'orient', label: 'Spy mission with turned shapes' },
      { id: 'pattern2', label: 'Longer patterns and the one that does not fit' }, { id: 'where', label: 'Position words: above, below, next to, inside, between' }],
    1: [{ id: 'attrs', label: 'What makes a shape (defining attributes)' }, { id: 'compose', label: 'Put shapes together' }, { id: 'halves', label: 'Halves and fourths: cut and color' }],
    2: [{ id: 'sidesangles', label: 'Name shapes by sides and angles' }, { id: 'faces', label: 'Faces, edges, vertices' }, { id: 'partition', label: 'Halves, thirds, fourths' }, { id: 'tiles', label: 'Cover a rectangle with squares' }],
    3: [{ id: 'quad', label: 'Quadrilaterals' }, { id: 'area', label: 'Area' }, { id: 'perimeter', label: 'Perimeter' }, { id: 'unitfrac', label: 'Unit fractions' }],
  };
  LG.kit.register({
    id: 'spy',
    how: [{ k: 'spy_how_ollie', t: 'Look closely, and tap the shape Ollie says.' }], readHow: 'Look closely. Read the question, then tap the shape.',
    shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    skills: SKILLS, total: lv => (lv === 'B' ? 6 : 7), newLines: NEW,
    make(lv, c) {
      const sk = c.skill && SKILLS[lv].some(s => s.id === c.skill) ? c.skill : c.pick(SKILLS[lv]).id, r2 = () => c.rnd(2) === 0;
      const F = {
        name4: () => pick(lv, c, FLAT_B), same: () => same(lv, c), find: () => scene(lv, c),
        pattern: () => patNext(lv, c, c.easy ? ['AB'] : ['AB', 'AB', 'AAB', 'ABB']), sort: () => sortItem(lv, c), size: () => sizeItem(lv, c),
        name2d: () => (r2() ? pick(lv, c, FLAT_K) : real(lv, c)), solid: () => (r2() ? solid3d(lv, c) : flat(lv, c)), sides: () => count(lv, c), orient: () => scene(lv, c),
        pattern2: () => (c.easy ? patNext(lv, c, ['ABC']) : r2() ? patNext(lv, c, ['ABC', 'AABB']) : patOdd(lv, c)), where: () => whereItem(lv, c),
        attrs: () => attrs(c), compose: () => compose(c), halves: () => (r2() ? colorParts(c, lv, 'halves') : cutLines(c, lv, 'halves')),
        sidesangles: () => sidesAngles(c), faces: () => faces(c), partition: () => [colorParts, cutLines, whichShows][c.rnd(3)](c, lv, 'partition'), tiles: () => tiles(c),
        quad: () => quad(c), area: () => area(c), perimeter: () => perimeter(c), unitfrac: () => unitFrac(c),
      };
      const it = F[sk](); it.skill = sk; return it;
    },
    check(it, lv) {
      if (lv === 'B') { if (!['pick', 'same', 'scene', 'pattern', 'sort', 'size'].includes(it.type)) return 'B type ' + it.type;
        const ids = it.type === 'scene' ? it.objs.map(o => o.s) : it.type === 'sort' ? it.cards.map(c => c.s) : it.type === 'pick' || it.type === 'same' ? it.cards.map(c => c.id) : [];
        if (ids.some(s => !FLAT_B.includes(s))) return 'B shape outside circle/square/triangle/rectangle'; }
      if (it.type === 'scene' && it.objs.filter(o => o.ok).length !== it.need) return 'scene count';
      if (it.type === 'count' && it.cards.filter(c => c.ok).length !== 1) return 'count answer';
    },
  });
})(window.LG = window.LG || {});
