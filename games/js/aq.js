/* Adventure questions: the picture questions every trail of Ollie's Adventure Map is built from (js/map.js).
   A trail registers one kit game made of skills; each skill makes questions from one of two templates, with its own pictures
   (painted pictures in img/map/<id>.webp) and its own lines (keys new_am_<trail>_<k>, listed in tools/new-clips/<trail>.json):
     pick  - "Who looks happy?": one right picture and two or three others from the wrong groups.
     scene - a big picture of what happened, then "How does she feel?": the answers are pictures with words.
   Hints follow the kit: 1 the question again slowly, 2 a clue and one wrong picture goes away, 3 Ollie shows and says the answer.
   The questions never come from another game: the Adventure Map stands on its own. */
(function (LG) {
  const YES = { k: 'fb_yes', t: 'Yes!' }, TRY = { k: 'fb_try', t: "Let's try another one." };
  const img = (id, alt) => `<img class="aq-img" src="img/map/${id}.webp" alt="${alt ? String(alt).replace(/"/g, '&quot;') : ''}" draggable="false">`;
  const q$ = s => (typeof document !== 'undefined' && document.querySelector ? document.querySelector(s) : null);
  /* pick from a list, skipping what was asked lately (c.recent holds the last keys) */
  const fresh = (c, list, pre) => { const r = new Set(c.recent || []), ok = list.filter(x => !r.has(pre + x)); return c.pick(ok.length ? ok : list); };
  const take = (c, list, n, not) => c.shuffle(list.filter(x => !(not || []).includes(x))).slice(0, n);

  /* pick: groups = { name: { pics: [ids], says: line, word } }; right = group names that are right; ask = line. */
  function pick(c, o) {
    const n = o.n || (c.easy ? 3 : 4), right = [].concat(o.right), wrongG = Object.keys(o.groups).filter(g => !right.includes(g) && !(o.not || []).includes(g));   // o.not: groups too close to the answer to be fair
    const okG = c.pick(right), okPic = fresh(c, o.groups[okG].pics, o.key + ':');
    const others = c.shuffle(wrongG).slice(0, n - 1).map(g => ({ g, pic: c.pick(o.groups[g].pics) }));
    while (others.length < n - 1) { const g = c.pick(wrongG); const pic = c.pick(o.groups[g].pics.filter(p => !others.some(x => x.pic === p)) || []); if (!pic) break; others.push({ g, pic }); }
    const say = g => o.groups[g].says ? [o.groups[g].says] : [];
    const cards = c.shuffle([{ g: okG, pic: okPic, ok: true }].concat(others)).map(x => ({ id: x.pic, g: x.g, label: o.groups[x.g].word || x.g, ok: !!x.ok, cls: 'aq-card', html: img(x.pic, o.groups[x.g].word) + (o.words ? `<span class="aq-word">${o.groups[x.g].word}</span>` : ''), hear: o.words && o.groups[x.g].says ? say(x.g) : null }));   // a spoken word on a face would give the answer away
    return { key: o.key + ':' + okPic, type: 'pick', answer: okPic, cards, cls: 'aq n' + cards.length,
      caption: o.ask.t, prompt: [o.ask], target: o.target || '<span class="aq-ask">?</span>',
      hint2: o.clue ? [o.clue, o.ask] : [o.ask], hint2Caption: o.clue ? o.clue.t : 'One is gone. ' + o.ask.t, hint2Drop: true,
      hint3: o.why ? [o.why] : say(okG), hint3Caption: (o.why ? o.why.t : 'This one!') + ' Can you tap it?',
      right: () => ({ caption: 'Yes! ' + (o.why ? o.why.t : ''), parts: [YES].concat(o.why ? [o.why] : say(okG)) }),
      wrong: cd => { const grp = o.groups[(cards.find(x => x.id === cd.id) || {}).g];
        return { caption: grp && grp.says ? grp.says.t : 'Not that one.', parts: (grp && grp.says ? [grp.says] : []).concat([TRY]) }; } };
  }

  /* scene: one big picture of what happened, the answers are group pictures with their words.
     o.scene = { pic, ask (line), ok (group), why (line) }; o.groups as in pick; o.n answers. */
  function scene(c, o) {
    const s = o.scene, n = o.n || (c.easy ? 3 : 4), wrongG = take(c, Object.keys(o.groups), n - 1, [s.ok].concat(s.not || []));   // s.not: answers too close to the right one to be fair
    const cards = c.shuffle([s.ok].concat(wrongG)).map(g => ({ id: g, label: o.groups[g].word || g, ok: g === s.ok, cls: 'aq-card', html: img(c.pick(o.groups[g].pics), o.groups[g].word) + `<span class="aq-word">${o.groups[g].word}</span>`, hear: o.groups[g].says ? [o.groups[g].says] : null }));
    const okSay = o.groups[s.ok].says ? [o.groups[s.ok].says] : [];
    return { key: o.key + ':' + s.pic, type: 'scene', answer: s.ok, cards, cls: 'aq aq-scene n' + cards.length,
      board: it => `<div class="aq-board"><div class="aq-stage">${img(s.pic)}</div><div class="cards">${it.cards.map(x => LG.kit.api.cardHTML(x)).join('')}</div></div>`,
      caption: s.ask.t, prompt: [s.ask], target: '<span class="aq-ask">?</span>',
      onHint(h) { if (h >= 2) { const e = q$('.aq-stage'); if (e) e.classList.add('aq-look'); } },
      hint2: o.clue ? [o.clue, s.ask] : [s.ask], hint2Caption: o.clue ? o.clue.t : 'Look at the picture again.', hint2Drop: true,
      hint3: [s.why || okSay[0]].filter(Boolean), hint3Caption: (s.why || okSay[0] || { t: 'This one!' }).t + ' Can you tap it?',
      right: () => ({ caption: 'Yes! ' + (s.why ? s.why.t : ''), parts: [YES].concat(s.why ? [s.why] : okSay) }),
      wrong: () => ({ caption: 'Look at the picture again.', parts: [TRY] }) };
  }

  /* a trail's game: def = { id, how (line), level, skills: [{ id, label, make(c) }], newLines } */
  function game(def) {
    const lv = def.level || 'K', list = def.skills.map(s => ({ id: s.id, label: s.label })), SK = { B: list, K: list }, F = {};   // the kit wants Beginner and Kindergarten in every game; the map always plays K
    def.skills.forEach(s => { F[s.id] = s.make; });
    LG.kit.register({
      id: def.id, how: [def.how], skills: SK, total: 6, newLines: def.newLines,
      make(l, c) { const sk = c.skill && F[c.skill] ? c.skill : c.pick(SK[lv]).id; const it = F[sk](c); it.skill = sk; return it; },
      check(it) {
        if (it.cards.filter(x => x.ok).length !== 1) return 'one right answer';
        if (new Set(it.cards.map(x => x.id)).size !== it.cards.length) return 'card ids unique';
        if (!it.cards.some(x => x.id === it.answer && x.ok)) return 'answer is the right card';
      },
    });
  }
  LG.aq = { pick, scene, game, img, fresh };
})(window.LG = window.LG || {});
