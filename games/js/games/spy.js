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
  const W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven'];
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

  /* Round plans make sure every round mixes the item types (and has a not-quite shape at Kindergarten, SPY-AC-002). */
  LG.kit.register({
    id: 'spy', total: lv => (lv === 'K' ? 7 : 6),
    how: [{ k: 'spy_how', t: 'Look closely, and tap the shape Pip says.' }],
    round(K) { K.plan = K.level === 'K' ? ['pick'].concat(K.game.shuffle(['real', 'count', '3d', 'scene', 'flat', 'count'])) : ['pick'].concat(K.game.shuffle(['same', 'scene', 'pick', 'same', 'scene'])); },
    shuffle: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    make(lv, c) {
      const plan = (c.round && c.round.plan) || [], t = plan[c.idx] || c.pick(lv === 'K' ? ['pick', 'real', 'count', '3d', 'scene', 'flat'] : ['pick', 'same', 'scene']);
      const K = lv === 'K';
      if (t === 'same') return same(lv, c);
      if (t === 'scene') return scene(lv, c);
      if (t === 'real') return real(lv, c);
      if (t === 'count') return count(lv, c);
      if (t === '3d') return solid3d(lv, c);
      if (t === 'flat') return flat(lv, c);
      return pick(lv, c, K ? FLAT_K : FLAT_B);
    },
    check(it, lv) {
      if (lv === 'B') { if (!['pick', 'same', 'scene'].includes(it.type)) return 'B type ' + it.type;
        const ids = it.type === 'scene' ? it.objs.map(o => o.s) : it.cards.map(c => c.id); if (ids.some(s => !FLAT_B.includes(s))) return 'B shape outside circle/square/triangle/rectangle'; }
      if (it.type === 'scene' && it.objs.filter(o => o.ok).length !== it.need) return 'scene count';
      if (it.type === 'count' && it.cards.filter(c => c.ok).length !== 1) return 'count answer';
    },
  });
})(window.LG = window.LG || {});
