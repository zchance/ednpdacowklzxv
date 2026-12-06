/* Sight Word Hopscotch: Samara says a sight word (or phrase, or sentence); hop on (tap) the square that shows it.
   Every round is one hopscotch board (6 squares at Beginner, 8 after). Pip tosses the marker first: that square is skipped
   and read last, "on the way back" (SWH-005). Reaching the end of the board finishes the round (SWH-006).
   No more than 3 new words a round, taken in a fixed teaching order (Dolch lists, most frequent first); the rest of the
   board is words she has already met (SWH-007, SWH-011). Words that needed a hint come back on the next board (SWH-019).
   Beginner: matching (hop to the word that looks the same) and first words, each echoed with "Say it with me!" (SWH-010).
   Kindergarten: Dolch pre-primer and primer. 1st: Dolch 1st grade plus two- to four-word phrases (SWH-012).
   2nd: Dolch 2nd grade plus short sentences on one square (SWH-013). 3rd: Dolch 3rd grade plus expression: the same sentence
   ending in . ? or !, Samara reads it one way and she hops on the one that matches (SWH-014, tap form).
   The squares have no speaker buttons on purpose: reading the word is the skill. */
(function (LG) {
  const BW = ['I', 'a', 'the', 'see', 'go', 'me', 'my', 'up', 'can', 'we'];
  const PP = 'a and away big blue can come down find for funny go help here I in is it jump little look make me my not one play red run said see the three to two up we where yellow you'.split(' ');
  const PR = 'all am are at ate be black brown but came did do eat four get good have he into like must new no now on our out please pretty ran ride saw say she so soon that there they this too under want was well went what white who will with yes'.split(' ');
  const G1 = 'after again an any as ask by could every fly from give going had has her him his how just know let live may of old once open over put round some stop take thank them then think walk were when'.split(' ');
  const G2 = "always around because been before best both buy call cold does don't fast first five found gave goes green its made many off or pull read right sing sit sleep tell their these those upon us use very wash which why wish work would write your".split(' ');
  const G3 = 'about better bring carry clean cut done draw drink eight fall far full got grow hold hot hurt if keep kind laugh light long much myself never only own pick seven shall show six small start ten today together try warm'.split(' ');
  const PHR = ['up and down', 'look at me', 'I can see', 'go away', 'come here', 'the big one', 'play with me', 'we like it', 'here it is', 'I can run', 'you and me', 'look at that', 'come and play', 'help me', 'she said yes', 'a little red one'];
  const SEN = ['I can see you.', 'We like to play.', 'Come and help me.', 'She said yes.', 'They went away.', 'Look at the big one.', 'I want to go now.', 'He can jump and run.', 'This is my red one.', 'Please come with me.', 'We ate it all.', 'It is cold today.'];
  const EXS = ['You can sit', 'It is hot', 'We did it', 'She is here', 'They are big', 'It is your turn'];
  const slug = s => s.toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  // what a square holds, by skill: a pool in teaching order, the clip for each entry, and the prompt that goes before it
  const KIND = {
    match: { pool: BW, pre: 'w', clip: x => ({ k: 'sw_w_' + slug(x), t: x }) },
    words10: { pool: BW, pre: 'w', clip: x => ({ k: 'sw_w_' + slug(x), t: x }) },
    preprimer: { pool: PP, pre: 'w', clip: x => ({ k: 'sw_w_' + slug(x), t: x }) },
    primer: { pool: PR, pre: 'w', clip: x => ({ k: 'sw_w_' + slug(x), t: x }) },
    first: { pool: G1, pre: 'w', clip: x => ({ k: 'sw_w_' + slug(x), t: x }) },
    phrases: { pool: PHR, pre: 'p', clip: x => ({ k: 'sw_p_' + slug(x), t: x }) },
    second: { pool: G2, pre: 'w', clip: x => ({ k: 'sw_w_' + slug(x), t: x }) },
    sentences: { pool: SEN, pre: 's', clip: x => ({ k: 'sw_s_' + slug(x), t: x }) },
    third: { pool: G3, pre: 'w', clip: x => ({ k: 'sw_w_' + slug(x), t: x }) },
  };
  const REVIEW = { match: [], words10: [], preprimer: BW, primer: PP, first: PR, phrases: PP, second: G1, sentences: PHR, third: G2 };
  const HOP = { w: { k: 'sw_hop', t: 'Hop on the word' }, p: { k: 'sw_hop_p', t: 'Hop on the words.' }, s: { k: 'sw_hop_s', t: 'Hop on the sentence.' } };
  const COLORS = ['#ff8fc7', '#4d96ff', '#9be15d', '#ffd93d', '#b79bff', '#ff9f43', '#5fd3c6', '#ff6b6b'];
  const DEF = { B: 'words10', K: 'preprimer', 1: 'first', 2: 'second', 3: 'third' };
  const ENDS = { d: ['.', 'sw_tell', 'That one tells something.'], q: ['?', 'sw_q', 'That one asks a question.'], e: ['!', 'sw_ex', 'That one is exciting!'] };
  const ear = `<span class="sw-ear"><svg viewBox="0 0 100 100" class="art"><path d="M50 12c-20 0-34 15-34 33 0 12 6 18 11 23 4 4 6 8 6 14 0 7 6 12 13 12s12-5 12-11" fill="#ffd2b0" stroke-width="5"/><path d="M38 46c0-8 6-14 13-14s13 6 13 13c0 6-4 9-8 12" fill="none" stroke-width="5"/></svg></span>`;
  const marker = `<svg viewBox="0 0 40 40" class="sw-mk"><path d="M20 4 36 20 20 36 4 20z" fill="#ff5a5f" stroke="#3a2f5b" stroke-width="3"/></svg>`;

  /* SWH-007/011/019: which entries go on this board for one skill. history = this player's sw items. */
  function choose(sk, n, hist, shuffle, rnd) {
    const K = KIND[sk], pre = K.pre + ':';
    const seen = new Set(hist.map(i => i.q).filter(q => q && q.startsWith(pre)).map(q => q.slice(pre.length)));
    const known = K.pool.filter(x => seen.has(x));
    // words that needed a hint (or a wrong hop) on the last board come back first
    const last = hist.slice(-12), redo = [...new Set(last.filter(i => i.q && i.q.startsWith(pre) && (i.h > 0 || !i.ok)).map(i => i.q.slice(pre.length)))].filter(x => K.pool.includes(x));
    const fresh = K.pool.filter(x => !seen.has(x)).slice(0, K.pre === 'w' ? 3 : n);   // teaching order; at most 3 new words (phrases and sentences are built from known words)
    let out = [...new Set(redo.concat(fresh))].slice(0, n);
    for (const x of shuffle(known)) { if (out.length >= n) break; if (!out.includes(x)) out.push(x); }
    for (const x of shuffle(REVIEW[sk])) { if (out.length >= n) break; if (!out.includes(x) && K.pool.includes(x)) out.push(x); }
    // very first boards: not enough known words yet, so the board is topped up from the review list of the level below
    for (const x of shuffle(REVIEW[sk])) { if (out.length >= n) break; if (!out.includes(x) && KIND[sk].pre === 'w') out.push(x); }
    for (const x of K.pool) { if (out.length >= n) break; if (!out.includes(x)) out.push(x); }   // Beginner's very first board
    return { picks: out, nNew: out.filter(x => !seen.has(x) && K.pool.includes(x)).length };
  }

  /* Build the whole board for the round from the skill plan. Expression items (3rd grade) are separate three-card items. */
  function build(level, plan, hist, shuffle, rnd) {
    const n = plan.length, sq = plan.map((sk, i) => ({ i, sk })).filter(x => x.sk !== 'expression');
    const bySkill = {};
    sq.forEach(x => { (bySkill[x.sk] = bySkill[x.sk] || []).push(x); });
    const squares = [];
    let newCount = 0;
    Object.keys(bySkill).forEach(sk => {
      const want = bySkill[sk].length, allowed = KIND[sk].pre === 'w' ? Math.max(0, 3 - newCount) : want;
      const ch = choose(sk, want, hist, shuffle, rnd);
      let picks = ch.picks;
      if (ch.nNew > allowed) {   // keep the whole board at 3 new words or fewer
        const pre = KIND[sk].pre + ':', seen = new Set(hist.map(i => i.q).filter(q => q && q.startsWith(pre)).map(q => q.slice(pre.length)));
        let extra = ch.nNew - allowed; picks = picks.filter(x => { if (!seen.has(x) && KIND[sk].pool.includes(x) && extra > 0) { extra--; return false; } return true; });
        for (const x of shuffle(REVIEW[sk].concat(KIND[sk].pool.filter(y => seen.has(y))))) { if (picks.length >= want) break; if (!picks.includes(x)) picks.push(x); }
        while (picks.length < want) picks.push(KIND[sk].pool.find(x => !picks.includes(x)));
      }
      if (KIND[sk].pre === 'w') newCount += Math.min(allowed, ch.nNew);
      picks.forEach((x, j) => squares.push({ sk, x, pre: KIND[sk].pre, slot: bySkill[sk][j].i }));
    });
    const board = shuffle(squares).map((s, j) => Object.assign(s, { id: 'q' + j, color: COLORS[j % COLORS.length], done: false }));
    // SWH-005: the marker lands on one square (not the first); it is skipped and read last on the way back
    const mk = board.length > 2 ? 1 + rnd(board.length - 1) : -1;
    const order = board.map((s, j) => j).filter(j => j !== mk).concat(mk >= 0 ? [mk] : []);
    // expression items sit at their planned places; board squares fill the other places in hop order
    const seqn = []; let o = 0;
    for (let i = 0; i < n; i++) seqn.push(plan[i] === 'expression' ? { expr: true } : { sq: order[o++] });
    return { board, mk, seq: seqn, level };
  }

  function boardItem(R, step, c) {
    const s = R.board[step.sq], K = KIND[s.sk], clip = K.clip(s.x), isMk = step.sq === R.mk;
    const ask = s.sk === 'match' ? [{ k: 'sw_match', t: 'Hop on the word that looks the same.' }] : [HOP[s.pre], clip];
    const intro = (c.idx === 0 && R.mk >= 0) ? [{ k: 'sw_toss', t: 'Toss the marker!' }] : [];
    const back = isMk ? [{ k: 'sw_marker', t: 'Pick up your marker on the way back!' }] : [];
    const cards = R.board.map(b => ({ id: b.id, label: b.x, ok: b.id === s.id, color: b.color, done: b.done, kind: b.pre }));
    const echo = s.sk === 'words10' ? [{ k: 'sw_echo', t: 'Say it with me!' }, clip] : [];
    return {
      key: s.pre + ':' + s.x, skill: s.sk, answer: s.id, cards, mode: 'board', sq: s, marker: isMk,
      cls: 'sw swb n' + R.board.length + (s.pre !== 'w' ? ' sw-long' : '') + (s.sk === 'match' ? ' sw-matchq' : ''),
      caption: s.sk === 'match' ? 'Hop on the word that looks the same!' : isMk ? 'Pick up your marker on the way back!' : s.pre === 's' ? 'Hop on the sentence you hear!' : s.pre === 'p' ? 'Hop on the words you hear!' : 'Hop on the word you hear!',
      prompt: intro.concat(back, ask), promptShort: s.sk === 'match' ? ask : back.concat([clip]),
      target: s.sk === 'match' ? `<span class="sw-look">${LG.kit.api.esc(s.x)}</span>` : ear,
      right: () => ({ caption: s.sk === 'words10' ? `Yes! "${s.x}". Say it with me!` : `Yes! That says "${s.x}".`, parts: [{ k: 'fb_yes', t: 'Yes!' }].concat(echo.length ? echo : [{ k: 'sw_says', t: 'That says' }, clip]), wait: 9000 }),
      wrong: card => { const o = R.board.find(b => b.id === card.id); return { caption: `That says "${o.x}". Let's try another one.`, parts: [{ k: 'sw_says', t: 'That says' }, KIND[o.sk].clip(o.x), { k: 'fb_try', t: "Let's try another one." }] }; },
      hint3: [clip], hint3Caption: `"${s.x}"! Can you hop on it?`,
      extraKeys: ['sw_echo', 'sw_toss', 'sw_marker'],
    };
  }

  function exprItem(c) {
    const stems = EXS.filter(x => !c.recent.some(r => r.startsWith('x:' + x)));
    const st = c.pick(stems.length ? stems : EXS), e = c.pick(['d', 'q', 'e']);
    const clip = x => ({ k: `sw_x_${slug(st)}_${x}`, t: st + ENDS[x][0] });
    const cards = c.shuffle(['d', 'q', 'e']).map((x, j) => ({ id: 'x' + x, label: st + ENDS[x][0], ok: x === e, color: COLORS[(j * 3) % COLORS.length], kind: 'x' }));
    return {
      key: `x:${st}:${e}`, skill: 'expression', answer: 'x' + e, cards, mode: 'expr', cls: 'sw swx n3',
      caption: 'Listen to how Samara says it. Hop on the one that matches!',
      prompt: [{ k: 'sw_expr', t: 'Listen to how I say it. Hop on the one that matches.' }, clip(e)], promptShort: [clip(e)],
      target: ear,
      right: () => ({ caption: `Yes! ${ENDS[e][2]}`, parts: [{ k: 'fb_yes', t: 'Yes!' }, { k: ENDS[e][1], t: ENDS[e][2] }, clip(e)] }),
      wrong: card => { const x = card.id.slice(1); return { caption: `${ENDS[x][2]} Listen again.`, parts: [{ k: ENDS[x][1], t: ENDS[x][2] }, { k: 'fb_try', t: "Let's try another one." }, clip(e)] }; },
      hint2Drop: true, hint3: [clip(e)], hint3Caption: `"${st}${ENDS[e][0]}" Can you hop on it?`,
    };
  }

  LG.kit.register({
    id: 'sw', total: lv => (lv === 'B' ? 6 : 8),
    skills: {
      B: [{ id: 'match', label: 'Matching words that look the same' }, { id: 'words10', label: 'First words, echoed' }],
      K: [{ id: 'preprimer', label: 'Pre-primer words' }, { id: 'primer', label: 'Primer words' }],
      1: [{ id: 'first', label: '1st grade words' }, { id: 'phrases', label: 'Short phrases' }],
      2: [{ id: 'second', label: '2nd grade words' }, { id: 'sentences', label: 'Short sentences' }],
      3: [{ id: 'third', label: '3rd grade words' }, { id: 'expression', label: 'Reading with expression (. ? !)' }],
    },
    how: [{ k: 'sw_how', t: 'Pip says a word. Hop on the square that shows it!' }],
    round(K, p) {
      const hist = LG.store.db.items.filter(i => i.p === p.id && i.g === 'sw');
      K.sw = build(K.level, K.skillPlan.length ? K.skillPlan : Array(K.total).fill(DEF[K.level]), hist, LG.kit.api.shuffle, LG.kit.api.rnd);
    },
    make(level, c) {
      let R = c.round && c.round.sw, idx = c.idx;
      if (!R || !R.seq || !R.seq[idx]) {   // no round board (item checks): build a one-off board for the wanted skill
        const sk = c.skill || DEF[level], n = level === 'B' ? 6 : 8;
        R = build(level, Array(n).fill(sk), c.history || [], c.shuffle, c.rnd); idx = (c.idx || 0) % n;
        if (sk === 'expression') return exprItem(c);
        if (R.seq[idx].expr) return exprItem(c);
      }
      const step = R.seq[idx];
      return step.expr ? exprItem(c) : boardItem(R, step, c);
    },
    board(it) {
      if (it.mode === 'expr') return `<div class="sw-board swx-board"><div class="sw-hop swx-hop">${it.cards.map((c, i) => `<div class="card sw-sq sw-x" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="${LG.kit.api.esc(c.label)}" style="--sc:${c.color}"><span class="pic"><span class="word">${LG.kit.api.esc(c.label)}</span></span><span class="fnd"></span></div>`).join('')}</div></div>`;
      const n = it.cards.length;
      const sq = (c, i) => `<div class="card sw-sq sq${i + 1} k-${c.kind}${c.done ? ' used' : ''}" role="button" tabindex="0" data-act="k-card" data-id="${c.id}" aria-label="${LG.kit.api.esc(c.label)}" style="--sc:${c.color}"><span class="pic"><span class="word">${LG.kit.api.esc(c.label)}</span></span><span class="sw-n">${i + 1}</span>${LG.kit.state && LG.kit.state.sw && LG.kit.state.sw.mk === i && !c.done ? `<span class="sw-marker">${marker}</span>` : ''}${c.done ? '<span class="sw-feet"></span>' : ''}<span class="fnd"></span></div>`;
      return `<div class="sw-board"><div class="sw-hop sw${n}">${it.cards.map(sq).join('')}</div></div>`;
    },
    tap(id, api) {
      const it = api.K.item, c = it.cards.find(x => x.id === id), e = api.el(id);
      if (!c || !e || e.classList.contains('gone')) return;
      if (it.mode === 'board' && c.done) return;   // squares already hopped are just the path
      if (c.ok) { if (it.mode === 'board') it.sq.done = true; api.right(e, it.right(c)); }
      else api.wrong(e, it.wrong(c), { pic: id });
    },
    check(it, lv) {
      if (it.mode === 'board' && it.cards.filter(c => c.ok).length !== 1) return 'right answers';
      if (it.mode === 'expr' && new Set(it.cards.map(c => c.label)).size !== 3) return 'expr cards';
    },
  });
})(window.LG = window.LG || {});
