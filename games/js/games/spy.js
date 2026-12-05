/* Shape Spy (spec 5.5). Item types:
   Beginner (SPY-009): only circle, square, triangle, rectangle, mostly upright.
     pick  - "Can you spy the triangle?" 3 choices
     same  - "Which one is the same shape as this?" (matching)
     scene - spy mission in the park: "Find all the circles!" (2-3 to find among other shapes)
   Kindergarten (SPY-010): adds hexagon, turned shapes, not-quite shapes, counting sides and corners, 3D solids.
     pick (4 choices, turned), real ("Which one is a real triangle?" vs gap / curvy side), count (tap each side or
     corner, each one is marked as it is counted, then "How many sides?"), solid3d ("Can you spy the cylinder?" with
     drawn solids and real objects: box, can, ball, party hat), flat ("Which one is solid, not flat?"), scene.
   A wrong tap names the shape and one attribute (SPY-017). */
(function (LG) {
  const M = LG.art.more, S = () => LG.art.spy;
  const FLAT_B = ['circle', 'square', 'triangle', 'rectangle'], FLAT_K = FLAT_B.concat(['hexagon']), SOLIDS = ['cube', 'cone', 'cylinder', 'sphere'];
  const COLORS = ['#ff5a5f', '#4d96ff', '#3fc46a', '#ffb020', '#b79bff', '#ff9f43', '#2ec4b6', '#ff8fc7'];
  const ROT = { circle: [0], square: [0, 15, -20, 45], triangle: [0, 25, -30, 180, 90], rectangle: [0, 90, 20, -15], hexagon: [0, 30, 15] };
  const FACT = { circle: 'A circle is round. It has no corners.', square: 'A square has four sides, all the same.', triangle: 'A triangle has three sides.',
    rectangle: 'A rectangle has two long sides and two short sides.', hexagon: 'A hexagon has six sides.',
    cube: 'A cube is like a box.', cone: 'A cone is like a party hat.', cylinder: 'A cylinder is like a can.', sphere: 'A sphere is like a ball.' };
  const PLURAL = { circle: 'circles', square: 'squares', triangle: 'triangles', rectangle: 'rectangles', hexagon: 'hexagons' };
  const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  const num = n => ({ k: 'num_' + n, t: W[n] });
  const name = s => ({ k: 'spy_' + s, t: s });
  const fact = s => ({ k: 'spy_fact_' + s, t: FACT[s] });
  const TRY = { k: 'fb_try', t: "Let's try another one." };
  const glass = `<svg viewBox="0 0 100 100" class="art"><circle cx="42" cy="42" r="28" fill="#d6efff"/><path d="M62 62l26 26" stroke="#a9744f" stroke-width="12" fill="none"/><circle cx="42" cy="42" r="28" fill="none" stroke-width="6"/><text class="ns" x="42" y="54" font-size="34" font-weight="700" text-anchor="middle" fill="#2f6fd6" font-family="Kid Reader,sans-serif">?</text></svg>`;
  const wrap = (html, sc = 1) => `<span style="display:block;width:100%;height:100%;transform:scale(${sc})">${html}</span>`;
  const flatPic = (s, col, rot = 0) => M.shape(s, col, rot);
  const isSolid = s => SOLIDS.includes(s);
  const anyPic = (s, col, c, K) => isSolid(s) ? (c.rnd(2) ? S().solid(s, col) : LG.art.pic(S().OBJ[s])) : flatPic(s, col, K ? c.pick(ROT[s]) : 0);
  const wrongShape = s => ({ caption: `That's ${/^[aeiou]/.test(s) ? 'an' : 'a'} ${s}. ${FACT[s]}`, parts: [name(s), fact(s), TRY] });

  function pick(lv, c, pool) {
    const K = lv === 'K', fresh = pool.filter(s => !c.recent.includes('pick:' + s)), ans = c.pick(fresh.length ? fresh : pool);
    const others = c.shuffle(pool.filter(s => s !== ans)).slice(0, K ? 3 : 2), cols = c.shuffle(COLORS);
    const cards = c.shuffle([ans].concat(others)).map((s, i) => ({ id: s, label: s, ok: s === ans, hear: [name(s)],
      html: wrap(flatPic(s, cols[i], K ? c.pick(ROT[s]) : 0), K ? 0.62 + c.rnd(38) / 100 : 0.8 + c.rnd(20) / 100) }));
    return { key: 'pick:' + ans, type: 'pick', answer: ans, cards, cls: 'n' + cards.length,
      caption: `Can you spy the ${ans}?`, prompt: [{ k: 'spy_find', t: 'Can you spy the' }, name(ans)],
      target: `<span class="qpic">${glass}</span><span class="qsm">${ans}</span>`,
      right: () => ({ caption: `Yes! ${FACT[ans]}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, fact(ans)] }),
      wrong: cd => wrongShape(cd.id), hint2: [fact(ans)], hint2Caption: FACT[ans],
      hint3: [name(ans)], hint3Caption: `The ${ans}! Can you tap it?` };
  }
  function same(lv, c) {
    const ans = fresh(c, FLAT_B, 'same:'), cols = c.shuffle(COLORS);
    const others = c.shuffle(FLAT_B.filter(s => s !== ans)).slice(0, 2);
    const cards = c.shuffle([ans].concat(others)).map((s, i) => ({ id: s, label: s, ok: s === ans, hear: [name(s)], html: wrap(flatPic(s, cols[i + 1]), 0.6 + c.rnd(35) / 100) }));
    return { key: 'same:' + ans, type: 'same', answer: ans, cards, cls: 'n3',
      caption: 'Which one is the same shape as this?', prompt: [{ k: 'spy_same_q', t: 'Which one is the same shape as this?' }],
      target: `<span class="qpic">${flatPic(ans, cols[0])}</span>`,
      right: () => ({ caption: `Yes! They are both ${PLURAL[ans]}.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, name(ans), fact(ans)] }),
      wrong: cd => wrongShape(cd.id), hint2: [name(ans)], hint2Caption: `It's a ${ans}.`,
      hint3: [name(ans)], hint3Caption: `The ${ans}! Can you tap it?` };
  }
  function real(lv, c) {
    const ans = c.pick(['triangle', 'square']), col = c.pick(COLORS), rot = c.pick([0, 0, 15, -15]);
    const kinds = c.shuffle(['real', 'gap', 'curvy']);
    const cards = kinds.map(k => ({ id: k, label: k === 'real' ? ans : k === 'gap' ? `${ans} with a gap` : `${ans} with a curvy side`, ok: k === 'real', html: wrap(S().outline(ans, k, col, rot), 0.85) }));
    return { key: 'real:' + ans, type: 'real', answer: 'real', cards, cls: 'n3',
      caption: `Which one is a real ${ans}?`, prompt: [{ k: 'spy_real_' + ans, t: `Which one is a real ${ans}?` }],
      target: `<span class="qpic">${glass}</span><span class="qsm">${ans}</span>`,
      right: () => ({ caption: `Yes! ${FACT[ans]} It is closed, with straight sides.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, fact(ans), { k: 'spy_closed', t: 'It is closed, with straight sides.' }] }),
      wrong: cd => cd.id === 'gap' ? { caption: 'That one has a gap. A real shape is closed.', parts: [{ k: 'spy_gap', t: 'That one has a gap. A real shape is closed.' }, TRY] }
                                    : { caption: 'That one has a curvy side.', parts: [{ k: 'spy_curvy', t: 'That one has a curvy side.' }, TRY] },
      hint2: [{ k: 'spy_closed', t: 'It is closed, with straight sides.' }], hint2Caption: 'Closed, with straight sides.',
      hint3: [], hint3Caption: 'This one! Can you tap it?' };
  }
  function solid3d(lv, c) {
    const ans = fresh(c, SOLIDS, '3d:'), others = c.shuffle(SOLIDS.filter(s => s !== ans)).slice(0, 2), cols = c.shuffle(COLORS);
    const cards = c.shuffle([ans].concat(others)).map((s, i) => ({ id: s, label: s, ok: s === ans, hear: [name(s)], html: wrap(anyPic(s, cols[i], c, true), 0.85) }));
    return { key: '3d:' + ans, type: '3d', answer: ans, cards, cls: 'n3',
      caption: `Can you spy the ${ans}?`, prompt: [{ k: 'spy_find', t: 'Can you spy the' }, name(ans)],
      target: `<span class="qpic">${glass}</span><span class="qsm">${ans}</span>`,
      right: () => ({ caption: `Yes! ${FACT[ans]}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, fact(ans)] }),
      wrong: cd => wrongShape(cd.id), hint2: [fact(ans)], hint2Caption: FACT[ans],
      hint3: [name(ans)], hint3Caption: `The ${ans}! Can you tap it?` };
  }
  function flat(lv, c) {
    const s3 = c.pick(SOLIDS), fl = c.shuffle(FLAT_K).slice(0, 2), cols = c.shuffle(COLORS);
    const cards = c.shuffle([s3].concat(fl)).map((s, i) => ({ id: s, label: s, ok: s === s3, hear: [name(s)], html: wrap(anyPic(s, cols[i], c, true), 0.85) }));
    return { key: 'flat:' + s3, type: 'flat', answer: s3, cards, cls: 'n3',
      caption: 'Which one is solid, not flat?', prompt: [{ k: 'spy_solid_q', t: 'Which one is solid, not flat?' }],
      target: `<span class="qpic">${S().solid('cube', '#ffb020')}</span>`,
      right: () => ({ caption: `Yes! ${FACT[s3]}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, fact(s3)] }),
      wrong: cd => ({ caption: `That's a ${cd.id}. That one is flat.`, parts: [name(cd.id), { k: 'spy_flat', t: 'That one is flat.' }, TRY] }),
      hint3: [name(s3)], hint3Caption: `The ${s3}! Can you tap it?` };
  }

  /* ---- spy mission scene: find all of one shape ---- */
  function fresh(c, arr, pre) { const f = arr.filter(x => !c.recent.includes(pre + x)); return c.pick(f.length ? f : arr); }
  function scene(lv, c) {
    const K = lv === 'K', pool = K ? FLAT_K : FLAT_B, fresh = pool.filter(s => !c.recent.includes('scene:' + s)), tgt = c.pick(fresh.length ? fresh : pool), n = 2 + c.rnd(2);
    const others = []; for (let i = 0; i < 6 - n; i++) others.push(c.pick(pool.filter(s => s !== tgt)));
    const slots = c.shuffle([[6, 8], [28, 6], [52, 10], [72, 16], [8, 44], [32, 40], [56, 46], [76, 50], [18, 74], [44, 76], [66, 78]]).slice(0, n + others.length);
    const objs = c.shuffle(Array(n).fill(tgt).concat(others)).map((s, i) => ({ id: 'o' + i, s, ok: s === tgt, x: slots[i][0], y: slots[i][1], size: 11 + c.rnd(8), col: c.pick(COLORS), rot: K || c.rnd(3) === 0 ? c.pick(ROT[s]) : 0 }));
    const it = { key: 'scene:' + tgt, type: 'scene', answer: objs.find(o => o.ok).id, objs, found: [], need: n, cls: 'spy-scene-item', cards: objs.map(o => ({ id: o.id, label: o.s, ok: o.ok })),
      caption: `Find all the ${PLURAL[tgt]}!`, prompt: [{ k: 'spy_all_' + tgt, t: `Find all the ${PLURAL[tgt]}!` }],
      target: `<span class="qpic">${glass}</span><span class="qsm">${PLURAL[tgt]}</span>`,
      demoEl: () => document.querySelector(`[data-act="k-card"][data-id="${objs.find(o => o.ok).id}"]`),
      hintEl: () => { const o = objs.find(o => o.ok && !it.found.includes(o.id)); return o && document.querySelector(`[data-act="k-card"][data-id="${o.id}"]`); },
      hint2: [fact(tgt)], hint2Caption: FACT[tgt], hint3: [name(tgt)], hint3Caption: `A ${tgt}! Can you tap it?`,
      extraKeys: ['spy_more', 'spy_allfound', 'num_1', 'num_2', 'num_3'],
      board: () => `<div class="spy-park"><svg class="spy-bg" viewBox="0 0 100 60" preserveAspectRatio="none"><rect width="100" height="60" fill="#d6efff"/><path d="M0 40q25-8 50 0t50 0v20H0z" fill="#9be15d"/></svg><span class="spy-sun"></span>
        ${objs.map(o => `<div class="spy-obj" role="button" tabindex="0" data-act="k-card" data-id="${o.id}" aria-label="${o.s}" style="left:${o.x}%;top:${o.y}%;width:${o.size}%;"><span class="pic">${flatPic(o.s, o.col, o.rot)}</span><span class="fnd">${LG.art.star('#ffd93d')}</span></div>`).join('')}</div>`,
      tap(id, api) {
        const o = objs.find(x => x.id === id), e = api.el(id); if (!o || it.found.includes(id)) return;
        if (!o.ok) { api.wrong(e, wrongShape(o.s), { pic: o.s }); return; }
        it.found.push(id); e.classList.add('found'); e.classList.remove('glow', 'arrow'); api.sfx('pop'); api.burst(e);
        if (it.found.length >= n) api.right(e, { caption: 'You found them all!', parts: [{ k: 'spy_allfound', t: 'You found them all!' }, num(n), { k: 'spy_' + PLURAL[tgt], t: PLURAL[tgt] }] });
        else api.say([num(it.found.length), { k: 'spy_more', t: 'Keep looking!' }]).then(ok => { if (ok) api.armIdle(); });
      },
    };
    it.extraKeys.push('spy_' + PLURAL[tgt]);
    return it;
  }

  /* ---- count sides or corners (SPY-002/003/019) ---- */
  function count(lv, c) {
    const s = fresh(c, ['triangle', 'square', 'rectangle', 'hexagon'], 'count:'), what = c.rnd(2) ? 'sides' : 'corners';
    const pts = S().POLY[s], n = pts.length, rot = c.pick(ROT[s]), col = c.pick(COLORS);
    const near = c.shuffle([n - 1, n + 1, n + 2].filter(x => x >= 2 && x <= 7)).slice(0, 2);
    const nums = c.shuffle([n].concat(near));
    const it = { key: 'count:' + s, type: 'count', what, n, marked: [], phase: 1, answer: what === 'sides' ? 'p0' : 'p0', cls: 'spy-count-item',
      cards: pts.map((_, i) => ({ id: 'p' + i, label: what === 'sides' ? 'side' : 'corner' })).concat(nums.map(x => ({ id: 'n' + x, label: String(x), ok: x === n }))),
      caption: what === 'sides' ? 'Tap each side to count it.' : 'Tap each corner to count it.',
      prompt: [{ k: 'spy_' + what + '_q', t: what === 'sides' ? 'Tap each side to count it.' : 'Tap each corner to count it.' }],
      target: `<span class="qpic">${glass}</span><span class="qsm">${what}</span>`,
      demoEl: () => document.querySelector('[data-act="k-card"][data-id="p0"]'),
      hintEl: () => it.phase === 1 ? document.querySelector(`[data-act="k-card"][data-id="p${pts.findIndex((_, i) => !it.marked.includes('p' + i))}"]`) : document.querySelector(`[data-act="k-card"][data-id="n${n}"]`),
      get hint3() { return it.phase === 1 ? [] : [num(n)]; }, get hint3Caption() { return it.phase === 1 ? 'This one! Can you tap it?' : `${n}! Can you tap it?`; },
      extraKeys: ['spy_counted', 'spy_hm_sides', 'spy_hm_corners', 'spy_sides', 'spy_corners', 'spy_countagain'].concat([2, 3, 4, 5, 6, 7].map(x => 'num_' + x)),
      board: () => {
        const P = pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' ');
        let marks = '';
        pts.forEach((p, i) => {
          if (what === 'sides') { const q = pts[(i + 1) % n]; marks += `<g class="spy-part" role="button" data-act="k-card" data-id="p${i}" aria-label="side"><line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="hit"/><line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="ln"/><text class="lab" x="${(p[0] + q[0]) / 2}" y="${(p[1] + q[1]) / 2 + 3}"></text></g>`; }
          else marks += `<g class="spy-part" role="button" data-act="k-card" data-id="p${i}" aria-label="corner"><circle cx="${p[0]}" cy="${p[1]}" r="9" class="hit"/><circle cx="${p[0]}" cy="${p[1]}" r="4.5" class="dot"/><text class="lab" x="${p[0]}" y="${p[1] + 3}"></text></g>`;
        });
        return `<div class="spy-countb"><svg viewBox="-12 -12 124 124" class="spy-big ${what}"><g transform="rotate(${rot} 50 50)"><polygon points="${P}" fill="${S().shade(col, .45)}" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>${marks}</g></svg>
          <div class="cards spy-nums" hidden>${nums.map(x => `<div class="card spy-num" role="button" tabindex="0" data-act="k-card" data-id="n${x}" aria-label="${x}"><span class="pic"><span class="word">${x}</span></span></div>`).join('')}</div></div>`;
      },
      tap(id, api) {
        const e = api.el(id);
        if (id[0] === 'p') {
          if (it.phase !== 1) return;
          if (it.marked.includes(id)) { api.say([{ k: 'spy_counted', t: 'We counted that one already.' }]).then(ok => { if (ok) api.armIdle(); }); return; }
          it.marked.push(id); e.classList.add('on'); e.classList.remove('glow', 'arrow'); e.querySelector('.lab').textContent = it.marked.length; api.sfx('pop');
          document.querySelectorAll('.glow,.arrow').forEach(x => x.classList.remove('glow', 'arrow'));
          if (it.marked.length === n) {
            it.phase = 2; it.answer = 'n' + n; api.K.hint = Math.min(api.K.hint, 1);
            api.say([num(n)]).then(() => { document.querySelector('.spy-nums').hidden = false; api.setCap(what === 'sides' ? 'How many sides?' : 'How many corners?');
              return api.say([{ k: 'spy_hm_' + what, t: what === 'sides' ? 'How many sides?' : 'How many corners?' }]); }).then(ok => { if (ok) api.armIdle(); });
          } else api.say([num(it.marked.length)]).then(ok => { if (ok) api.armIdle(); });
          return;
        }
        if (it.phase !== 2) return;
        const x = +id.slice(1);
        if (x === n) api.right(e, { caption: `Yes! A ${s} has ${n} ${what}!`, parts: [{ k: 'fb_yes', t: 'Yes!' }, num(n), { k: 'spy_' + what, t: what + '!' }] }, { a: x });
        else api.wrong(e, { caption: "Let's count the marks together.", parts: [{ k: 'spy_countagain', t: "Let's count the marks together." }].concat(Array.from({ length: n }, (_, i) => num(i + 1))) }, { a: x });
      },
    };
    return it;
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
  const fresh2 = (c, arr, pre) => fresh(c, arr, pre);
  const an = w => (/^[aeiou]/.test(w) ? 'an' : 'a');

  /* --- 1st: defining vs non-defining attributes --- */
  const DEF = { triangle: ['spy_a_tri', 'three straight sides'], square: ['spy_a_sq', 'four equal sides'], rectangle: ['spy_a_rect', 'four square corners'], hexagon: ['spy_a_hex', 'six sides'], circle: ['spy_a_circ', 'round, with no corners'] };
  const NONDEF = [['color', 'spy_a_color', 'the color'], ['size', 'spy_a_size', 'the size'], ['turn', 'spy_a_turn', 'the way it turns']];
  const NOND = { k: 'spy_nondef', t: 'Color, size and turning do not change a shape.' };
  function attrs(c) {
    const s = fresh(c, Object.keys(DEF), 'attrs:'), cols = c.shuffle(COLORS);
    const ex = [0, 1, 2].map(i => `<span class="spy-ex" style="width:${[24, 34, 18][i]}%">${flatPic(s, cols[i], c.pick(ROT[s] || [0]))}</span>`).join('');
    const opts = [['def', DEF[s][0], DEF[s][1]]].concat(c.shuffle(NONDEF).slice(0, 2).map(x => [x[0], x[1], x[2]]));
    const cards = c.shuffle(opts).map(([id, k, t]) => ({ id, label: t, ok: id === 'def', hear: [{ k, t }], html: word(t) }));
    const q = [{ k: 'spy_attr_q', t: 'What makes these shapes the same?' }];
    return { key: 'attrs:' + s, type: 'attrs', answer: 'def', cards, cls: 'n3 spy-words',
      caption: `These are all ${PLURAL[s]}. What makes these shapes the same?`, prompt: q, promptShort: q,
      target: `<span class="spy-exs">${ex}</span>`,
      right: () => ({ caption: `Yes! ${FACT[s]} ${NOND.t}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, fact(s), NOND] }),
      wrong: () => ({ caption: NOND.t, parts: [NOND, TRY] }),
      hint2: [fact(s)], hint2Caption: FACT[s], hint3: [{ k: DEF[s][0], t: DEF[s][1] }], hint3Caption: `${DEF[s][1]}! Can you tap it?` };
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
      wrong: cd => wrongShape(cd.id), hint2: [fact(cm.res)], hint2Caption: 'Look! The pieces slide together.', hint3: [name(cm.res)], hint3Caption: `${an(cm.res)} ${cm.res}! Can you tap it?` };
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
      hint2: [{ k: 'spy_sameparts', t: 'Count the parts. Are they all the same size?' }].concat(Array.from({ length: nn }, (_, i) => num(i + 1))), hint2Caption: `There are ${nn} equal parts. Color ${k}.`,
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
      hint2: [{ k: 'spy_sameparts', t: 'Count the parts. Are they all the same size?' }], hint2Caption: 'Count the parts. Are they all the same size?', hint3: [num(n), denMany(n)], hint3Caption: 'This one! Can you tap it?' };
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
      wrong: cd => wrongShape(cd.id), hint2: [fact(s)], hint2Caption: FACT[s], hint3: [name(s)], hint3Caption: `${an(s)} ${s}! Can you tap it?` };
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
      hint2: [{ k: 'spy_back', t: 'Count the ones at the back too.' }], hint2Caption: 'The dashed lines show the back.', hint3: [num(n)], hint3Caption: `${n}! Can you tap it?` };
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
          api.say([num(r), { k: 'spy_rowsof', t: 'rows of' }, num(k)]).then(() => { const n = document.querySelector('.spy-nums'); if (n) n.hidden = false; api.setCap(`${r} rows of ${k}. How many squares in all?`); return api.say([{ k: 'spy_hm_squares', t: 'How many squares in all?' }]); }).then(ok => { if (ok) api.armIdle(); });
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
        hint2: [fact('quadrilateral')], hint2Caption: FACT.quadrilateral, hint3: [name(odd)], hint3Caption: `The ${odd}! Can you tap it?` };
    }
    if (v === 'also') {
      const s = c.pick(['square', 'rectangle', 'rhombus']), good = c.pick(ISA[s]), bad = c.shuffle(['triangle', 'pentagon', 'hexagon', 'circle', 'octagon']).slice(0, 2);
      const cards = c.shuffle([good].concat(bad)).map(x => ({ id: x, label: x, ok: x === good, hear: [name(x)], html: word(x, x.length > 9) }));
      return { key: 'also:' + s + good, type: 'quad', answer: good, cards, cls: 'n3 spy-words', caption: `This is ${an(s)} ${s}. Which other name fits this shape?`, prompt: [name(s), { k: 'spy_alsofits', t: 'Which other name fits this shape?' }],
        target: `<span class="qpic">${qArt(s, cols[0], 0, c)}</span><span class="qsm">${s}</span>`,
        right: () => ({ caption: `Yes! ${an(s)[0].toUpperCase() + an(s).slice(1)} ${s} is also ${an(good)} ${good}. ${FACT[good]}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, name(good), fact(good)] }),
        wrong: cd => wrongShape(cd.id), hint2: [fact(good)], hint2Caption: FACT[good], hint3: [name(good)], hint3Caption: `${good}! Can you tap it?` };
    }
    const s = fresh(c, QUADS, 'qpick:'), pool = QUADS.filter(x => x !== s && !(ISA[x] || []).includes(s) && !(ISA[s] || []).includes(x));
    const others = c.shuffle(pool.length >= 2 ? pool : pool.concat(['triangle', 'pentagon'])).slice(0, 2);
    const cards = c.shuffle([s].concat(others)).map((x, i) => ({ id: x, label: x, ok: x === s, hear: [name(x)], html: wrap(anyShape(x, cols[i], c.pick([0, 0, 15, -15]), c), 0.85) }));
    return { key: 'qpick:' + s, type: 'quad', answer: s, cards, cls: 'n3', caption: `Can you spy the ${s}?`, prompt: [{ k: 'spy_find', t: 'Can you spy the' }, name(s)],
      target: `<span class="qpic">${glass}</span><span class="qsm">${s}</span>`,
      right: () => ({ caption: `Yes! ${FACT[s]}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, fact(s)] }),
      wrong: cd => wrongShape(cd.id), hint2: [fact(s)], hint2Caption: FACT[s], hint3: [name(s)], hint3Caption: `The ${s}! Can you tap it?` };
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
      hint2: [{ k: 'spy_mult', t: 'Multiply the rows by the columns.' }], hint2Caption: 'Count the squares, or multiply the rows by the columns.', hint3: NP(a).concat([{ k: 'spy_squnits', t: 'square units' }]), hint3Caption: `${a} square units! Can you tap it?` };
  }
  function perimeter(c) {
    const w = 2 + c.rnd(8), h = 2 + c.rnd(5), p = 2 * (w + h);
    const q = [{ k: 'spy_per_q', t: 'What is the perimeter?' }];
    return { key: `per:${w}x${h}`, type: 'per', answer: 'n' + p, cards: numCards(c, p, [w * h, w + h, p + 2]), cls: 'n3 spy-nums3',
      caption: 'What is the perimeter?', prompt: q, promptShort: q,
      target: `<span class="qpic spy-rect-t">${rectBoard(w, h, false, true)}</span>`,
      right: () => ({ caption: `Yes! ${w} + ${h} + ${w} + ${h} = ${p} units.`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(NP(p), [{ k: 'spy_units', t: 'units' }]) }),
      wrong: cd => ({ caption: +cd.id.slice(1) === w * h ? 'That is the area. Perimeter goes all the way around: add all the sides.' : 'Add all the sides.', parts: [{ k: 'spy_addsides', t: 'Add all the sides.' }, TRY] }),
      hint2: [{ k: 'spy_addsides', t: 'Add all the sides.' }], hint2Caption: `Add all the sides: ${w} + ${h} + ${w} + ${h}.`, hint3: NP(p).concat([{ k: 'spy_units', t: 'units' }]), hint3Caption: `${p}! Can you tap it?` };
  }
  /* --- 3rd: unit fractions --- */
  function unitFrac(c) {
    const d = fresh(c, [2, 3, 4, 6, 8], 'uf:'), shape = c.pick(['circle', 'rect', d % 2 === 0 && d > 2 ? 'grid' : 'rect']), col = c.pick(COLORS);
    const P = partPaths(shape, d), others = c.shuffle([2, 3, 4, 6, 8].filter(x => x !== d)).slice(0, 2);
    const cards = c.shuffle([d].concat(others)).map(x => ({ id: 'f' + x, label: `1/${x}`, ok: x === d, hear: [num(1), denOne(x)], html: `<span class="spy-bignum">${fracHTML(1, x)}</span>` }));
    const q = [{ k: 'spy_frac_q', t: 'What fraction is shaded?' }];
    return { key: `uf:${d}${shape}`, type: 'uf', answer: 'f' + d, cards, cls: 'n3 spy-nums3',
      caption: q[0].t, prompt: q, promptShort: q, target: `<span class="qpic">${partsSVG(P, col, false, [c.rnd(d)])}</span>`,
      right: () => ({ caption: `Yes! One ${DENW[d][1]}. 1 of ${d} equal parts.`, parts: [{ k: 'fb_yes', t: 'Yes!' }, num(1), denOne(d)] }),
      wrong: cd => ({ caption: `That is 1/${cd.id.slice(1)}. Count the equal parts.`, parts: [num(1), denOne(+cd.id.slice(1)), { k: 'spy_sameparts', t: 'Count the parts. Are they all the same size?' }] }),
      hint2: Array.from({ length: d }, (_, i) => num(i + 1)), hint2Caption: `Count the equal parts: ${d}.`, hint3: [num(1), denOne(d)], hint3Caption: `1/${d}! Can you tap it?` };
  }
  const SKILLS = {
    B: [{ id: 'name4', label: 'Name circle, square, triangle, rectangle' }, { id: 'same', label: 'Match the same shape' }, { id: 'find', label: 'Spy mission: find all of one shape' }],
    K: [{ id: 'name2d', label: 'Name flat shapes (turned, real or not-quite)' }, { id: 'solid', label: '3D shapes and flat vs solid' }, { id: 'sides', label: 'Count sides and corners' }, { id: 'orient', label: 'Spy mission with turned shapes' }],
    1: [{ id: 'attrs', label: 'What makes a shape (defining attributes)' }, { id: 'compose', label: 'Put shapes together' }, { id: 'halves', label: 'Halves and fourths: cut and color' }],
    2: [{ id: 'sidesangles', label: 'Name shapes by sides and angles' }, { id: 'faces', label: 'Faces, edges, vertices' }, { id: 'partition', label: 'Halves, thirds, fourths' }, { id: 'tiles', label: 'Cover a rectangle with squares' }],
    3: [{ id: 'quad', label: 'Quadrilaterals' }, { id: 'area', label: 'Area' }, { id: 'perimeter', label: 'Perimeter' }, { id: 'unitfrac', label: 'Unit fractions' }],
  };
  /* Round plans make sure every round mixes the item types (and has a not-quite shape at Kindergarten, SPY-AC-002). */
  LG.kit.register({
    id: 'spy',
    how: [{ k: 'spy_how', t: 'Look closely, and tap the shape Pip says.' }],
    shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    skills: SKILLS, total: lv => (lv === 'B' ? 6 : 7),
    make(lv, c) {
      const sk = c.skill || c.pick(SKILLS[lv]).id, r2 = () => c.rnd(2) === 0;
      const F = {
        name4: () => pick(lv, c, FLAT_B), same: () => same(lv, c), find: () => scene(lv, c),
        name2d: () => (r2() ? pick(lv, c, FLAT_K) : real(lv, c)), solid: () => (r2() ? solid3d(lv, c) : flat(lv, c)), sides: () => count(lv, c), orient: () => scene(lv, c),
        attrs: () => attrs(c), compose: () => compose(c), halves: () => (r2() ? colorParts(c, lv, 'halves') : cutLines(c, lv, 'halves')),
        sidesangles: () => sidesAngles(c), faces: () => faces(c), partition: () => [colorParts, cutLines, whichShows][c.rnd(3)](c, lv, 'partition'), tiles: () => tiles(c),
        quad: () => quad(c), area: () => area(c), perimeter: () => perimeter(c), unitfrac: () => unitFrac(c),
      };
      const it = F[sk](); it.skill = sk; return it;
    },
    check(it, lv) {
      if (lv === 'B') { if (!['pick', 'same', 'scene'].includes(it.type)) return 'B type ' + it.type;
        const ids = it.type === 'scene' ? it.objs.map(o => o.s) : it.cards.map(c => c.id); if (ids.some(s => !FLAT_B.includes(s))) return 'B shape outside circle/square/triangle/rectangle'; }
      if (it.type === 'scene' && it.objs.filter(o => o.ok).length !== it.need) return 'scene count';
      if (it.type === 'count' && it.cards.filter(c => c.ok).length !== 1) return 'count answer';
    },
  });
})(window.LG = window.LG || {});
