/* Adventure questions: the picture questions every trail of Ollie's Adventure Map is built from (js/map.js).
   A trail registers one kit game made of skills; each skill makes questions from one of two templates, with its own pictures
   (painted pictures in img/map/<id>.webp) and its own lines (keys new_am_<trail>_<k>, listed in tools/new-clips/<trail>.json):
     pick  - "Who looks happy?": one right picture and two or three others from the wrong groups.
     scene - a big picture of what happened, then "How does she feel?": the answers are pictures with words.
   Hints follow the kit: 1 the question again slowly, 2 a clue and one wrong picture goes away, 3 Ollie shows and says the answer.
   The questions never come from another game: the Adventure Map stands on its own.
   Three more templates are hands-on (see "hands-on questions" below; css/hands.css): things are moved, not just tapped:
     sort  - picture tokens go into two labelled bins;   order - cards go into numbered places;   build - counters go into a ten frame.
   A trail game registered with pair2: true asks its two-card questions in pairs (js/kit.js). */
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

  /* a trail's game: def = { id, how (line), level, skills: [{ id, label, make(c) }], newLines, pair2 }
     pair2: true = a two-card question gives its star only when a second one of the same skill is right too (js/kit.js) */
  function game(def) {
    const lv = def.level || 'K', list = def.skills.map(s => ({ id: s.id, label: s.label })), SK = { B: list, K: list }, F = {};   // the kit wants Beginner and Kindergarten in every game; the map always plays K
    def.skills.forEach(s => { F[s.id] = s.make; });
    LG.kit.register({
      id: def.id, how: [def.how], readHow: 'Read the question, then tap the answer.', skills: SK, total: 6, newLines: def.newLines, pair2: def.pair2 !== false,   // readHow: the how-to in reading mode (js/kit.js)
      make(l, c) { const sk = c.skill && F[c.skill] ? c.skill : c.pick(SK[lv]).id; const it = F[sk](c); it.skill = sk; return it; },
      check(it) {
        if (it.hx) return it.check();   // a hands-on question checks itself
        if (it.cards.filter(x => x.ok).length !== 1) return 'one right answer';
        if (new Set(it.cards.map(x => x.id)).size !== it.cards.length) return 'card ids unique';
        if (!it.cards.some(x => x.id === it.answer && x.ok)) return 'answer is the right card';
      },
    });
  }
  /* ---------- hands-on questions: sort, order, build ----------
     Things are moved, not just tapped. Every one works in two ways, with big targets and no hovering:
       tap to pick, tap to place - tap a token (it lifts), then tap where it goes;
       drag                     - press a token and drag it there (pointer events: finger, pen or mouse).
     Each form returns a kit item like pick and scene do (key, caption, prompt, board, the hint ladder), and answers through the kit's
     api.right and api.wrong, so stars, the answer history, the hints and "the question comes back" work as for every other question:
       - a thing put in the wrong place bounces back and is a wrong tap: logged, and the question no longer earns its star;
       - the question is right (one record, ok) when everything is in place;
       - hint 1 the question again slowly; hint 2 a clue on the board; hint 3 Ollie does one step and says why.
     The item holds its own state (item.st) and draws the board from it, so a question can be played without a page:
       item.tap(id, api)                what a tap does: id is a token, a bin or slot, a box ('c0'...), 'tray' or 'check'
       item.drop(tokenId, placeId, api) what a finished drag does (placeId null = dropped on nothing)
       item.right(), item.wrong(x)      the feedback { caption, parts } it gives the kit;   item.check() a problem in words, or undefined
     In a test: const it = LG.aq.sort(ctx, {...}); it.tap('w_cat', kit.api); it.tap('animal', kit.api);  (see tools/t-hands.js)
     Lines are { k: clip key, t: words } as everywhere; "line(s)" means one line or a list. The forms themselves only say recorded lines. */
  const list = x => (x == null ? [] : [].concat(x)), words = p => p.map(x => x.t).join(' ');
  const att = s => String(s == null ? '' : s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const HINT3 = { k: 'hint3', t: 'This one.' }, TAPIT = { k: 'hint3b', t: 'Can you tap it?' }, THAT_IS = { k: 'new_nn_that_is', t: 'That is' };
  const numSay = n => LG.kit.numParts(n);
  const code = str => { let h = 5381; for (let i = 0; i < str.length; i++) h = ((h * 33) ^ str.charCodeAt(i)) >>> 0; return h.toString(36); };
  const keyOf = (pre, what) => pre + ':' + (what.length <= 28 ? what : code(what));   // keys are kept with every answer: long ones are shortened
  function paint(it) { const b = q$('.hx-board'); if (b && it && it.inner) b.innerHTML = it.inner(); }
  const speaker = (id, label) => `<button type="button" class="hear hx-hear" data-act="k-hear" data-id="${att(id)}" aria-label="Hear ${att(label)}">${LG.kit.api.UI.speaker}</button>`;

  /* What sort and order share: tokens that each belong in one place.
       toks  [{ id, html, label, fits: [place ids], says: [lines], why: [lines] }]
       zones [{ id, label, html, cap (how many it holds; none = any number), hear: [lines] }] */
  function placer(c, o, type, toks, zones, what) {
    const q = list(o.ask), cap = o.cap || words(q), clue = list(o.clue), why = list(o.why), whyCap = o.whyCap || words(why);
    const st = { at: {}, sel: null, bounce: null, clue: null, shown: null, nudge: false };
    const T = id => toks.find(t => t.id === String(id)), Z = id => zones.find(z => z.id === String(id));
    const inZone = z => toks.filter(t => st.at[t.id] === z.id), room = z => z.cap == null || inZone(z).length < z.cap;
    const left = () => toks.filter(t => !st.at[t.id]), home = t => zones.find(z => t.fits.includes(z.id) && room(z));
    const tokHTML = t => (st.at[t.id] ? '<span class="hx-tok hx-gone" aria-hidden="true"></span>'
      : `<div class="hx-tok${st.sel === t.id ? ' hx-sel' : ''}${st.bounce === t.id ? ' hx-bounce' : ''}${st.clue && st.clue.tok === t.id ? ' hx-wig' : ''}${st.nudge ? ' hx-nudge' : ''}" role="button" tabindex="0" data-act="k-card" data-id="${att(t.id)}" data-drag="${att(t.id)}" aria-label="${att(t.label)}"${st.sel === t.id ? ' aria-pressed="true"' : ''}>${t.html}</div>`);
    const put = z => inZone(z).map(t => `<span class="hx-put${st.shown === t.id ? ' hx-new' : ''}" data-tok="${att(t.id)}">${t.html}</span>`).join('');
    const zoneCls = z => `${st.clue && st.clue.zone === z.id ? (st.clue.strong ? ' hx-pulse hx-glow' : ' hx-pulse') : ''}${st.sel && room(z) ? ' hx-ready' : ''}`;
    const zoneAttr = z => `role="button" tabindex="0" data-act="k-card" data-id="${att(z.id)}" data-drop="${att(z.id)}" aria-label="${att(z.label)}"`;
    const zoneHTML = type === 'sort'
      ? z => `<div class="hx-bin${zoneCls(z)}" ${zoneAttr(z)}><div class="hx-lab">${z.html}${z.hear && z.hear.length ? speaker(z.id, z.label) : ''}</div><div class="hx-in">${put(z)}</div></div>`
      : z => `<div class="hx-slot${zoneCls(z)}${inZone(z).length ? ' hx-full' : ''}" ${zoneAttr(z)}><b class="hx-lab hx-n">${z.html}</b>${put(z)}</div>`;
    const inner = () => `<div class="hx-tray">${toks.map(tokHTML).join('')}</div><div class="hx-zones hx-z${zones.length}">${zones.map(zoneHTML).join('')}</div>`;
    const it = {
      key: keyOf(o.key, what),
      type, hx: type, st, toks, zones, m: o.m || {}, desc: o.desc, cls: `aq hx hx-${type}${o.cls ? ' ' + o.cls : ''}`,
      caption: cap, prompt: q, target: '<span class="aq-ask">?</span>',
      hint2: clue.concat(q), hint2Caption: o.clueCap || (clue.length ? words(clue) : cap), hint3: why, hint3Caption: whyCap || 'This one goes here.',
      inner, board: () => `<div class="hx-board hx-${type}-board n${toks.length}">${inner()}</div>`,
      hintEl: () => null, demoEl: () => q$('.hx-tok:not(.hx-gone)'),
      left: () => left().map(t => t.id), home: id => { const t = T(id), z = t && home(t); return z ? z.id : null; },
      hear: id => { const z = Z(id); return z && z.hear && z.hear.length ? z.hear : null; },
      right: () => ({ caption: ('Yes! ' + whyCap).trim(), parts: [YES].concat(why) }),
      wrong: t => { t = (t && t.id ? T(t.id) : T(t)) || { says: [] }; return { caption: t.says.length ? words(t.says) : 'Not there. Try again.', parts: t.says.concat([TRY]) }; },
      tap(id, api) {
        const t = T(id), z = Z(id); st.bounce = null; st.shown = null;
        if (t) { if (st.at[t.id]) return; st.sel = st.sel === t.id ? null : t.id; api.sfx('pop'); paint(it); api.armIdle(); return; }
        if (!z) return;
        if (!st.sel) { st.nudge = true; paint(it); st.nudge = false; api.armIdle(); return; }   // a place tapped with nothing picked up: the tokens wiggle
        it.place(st.sel, z.id, api);
      },
      drop(tok, zone, api) { if (zone != null && Z(zone) && T(tok)) return it.place(tok, zone, api); st.sel = null; st.bounce = null; paint(it); api.armIdle(); return false; },
      /* put a token in a place: true when it stays there */
      place(tok, zone, api) {
        const t = T(tok), z = Z(zone); if (!t || !z || st.at[t.id]) return false;
        st.sel = null; st.bounce = null; st.shown = null;
        if (!room(z)) { paint(it); api.armIdle(); return false; }   // a place that is taken: nothing happens
        if (t.fits.includes(z.id)) {
          st.at[t.id] = z.id; st.shown = t.id; if (st.clue && st.clue.tok === t.id) st.clue = null;
          paint(it);
          if (!left().length) api.right(null, it.right(), { n: toks.length }); else { api.sfx('pop'); api.armIdle(); }
          return true;
        }
        st.bounce = t.id; paint(it);
        api.wrong(null, it.wrong(t), { pic: t.id, to: z.id });
        return false;
      },
      /* hint 2: one token wiggles and the label of its place pulses. hint 3: Ollie puts one in its place and says why; the last one is
         never placed for her: its place lights up and she puts it there herself. */
      onHint(h) {
        const rest = left(); if (!rest.length || h < 2) return;
        const t = (st.clue && !st.at[st.clue.tok] && T(st.clue.tok)) || c.pick(rest), z = home(t); if (!z) return;
        st.sel = null; st.bounce = null;
        if (h === 2) st.clue = { tok: t.id, zone: z.id };
        else {
          const say = t.why.length ? t.why : why;
          if (rest.length > 1) { st.at[t.id] = z.id; st.shown = t.id; st.clue = null; it.hint3Replace = [HINT3].concat(say); it.hint3Caption = say.length ? words(say) : 'This one goes here.'; }
          else { st.clue = { tok: t.id, zone: z.id, strong: true }; it.hint3Replace = [HINT3].concat(say, [TAPIT]); it.hint3Caption = (say.length ? words(say) + ' ' : '') + 'Can you put it there?'; }
        }
        paint(it);
      },
      check() {
        const ids = toks.map(t => t.id).concat(zones.map(z => z.id));
        if (new Set(ids).size !== ids.length) return 'token and place ids unique';
        if (toks.length < 2) return 'at least two things to move';
        if (!toks.every(t => t.html && t.label && t.fits.length && t.fits.every(Z))) return 'every token has a picture, a label and a place';
        if (!zones.every(z => z.html && z.label)) return 'every place has a label';
        if (type === 'order' && toks.length !== zones.length) return 'one card for every place';
        if (type === 'order' && toks.every((t, i) => t.fits.includes(zones[i].id))) return 'the cards do not start in order';
        if (type === 'sort' && !zones.every(z => toks.some(t => t.fits.includes(z.id)))) return 'something goes into every bin';
      },
    };
    return it;
  }

  /* sort: 4 to 6 tokens and two labelled bins (three work too). She moves every token into its bin.
     A token in the wrong bin bounces back; Ollie says the line (says) of the group the token belongs to, then "Let's try another one."
       LG.aq.sort(c, {
         key:    'sortalive',               the skill id: the item's key is key + ':' + the tokens
         ask:    line(s),  cap: words       "Put each one where it belongs."  (cap defaults to the words of ask)
         groups: {                          the bins, in the order they are shown
           animal: { word: 'Animals',       the label's word (and the name for screen readers)
                     pic: 'w_bin_animal',   optional painted picture on the label (img/map/<id>.webp);  html: optional label drawing instead
                     name: line,            optional: the bin's speaker button says it
                     says: line(s),         said when one of ITS tokens goes in the wrong bin, and when Ollie places one (hint 3)
                     pics: ['w_cat', ...],  the tokens: painted pictures ...
                     items: [{ id, html, label, says, why }] },   ... and/or drawn ones (says and why default to the group's)
           plant:  { ... } },
         n:      how many tokens: 4 when c.easy, else 6; never more than there are. Every bin gets at least one; the split changes.
         clue, clueCap:  hint 2 line(s) (one token wiggles and the label of its bin pulses)
         why, whyCap:    said after "Yes!" when all are placed
         desc:   the question in plain words for the grown-up report;   m: facts for the tests;   cls: extra class })
     e.g. LG.aq.sort(c, { key: 'sortalive', ask: L('sort_q'), groups: { animal: { word: 'Animals', says: L('is_animal'), pics: ANIMALS }, plant: { word: 'Plants', says: L('is_plant'), pics: PLANTS } } }) */
  function sort(c, o) {
    const names = Object.keys(o.groups), pool = {};
    names.forEach(g => { const G = o.groups[g], says = list(G.says);
      pool[g] = c.shuffle((G.pics || []).map(p => ({ id: String(p), html: img(p, G.word), label: G.word || g, fits: [g], says, why: says }))
        .concat((G.items || []).map(x => ({ id: String(x.id), html: x.html, label: String(x.label != null ? x.label : x.id), fits: [g], says: x.says ? list(x.says) : says, why: x.why ? list(x.why) : x.says ? list(x.says) : says })))); });
    const all = names.reduce((s, g) => s + pool[g].length, 0), n = Math.max(names.length, Math.min(o.n || (c.easy ? 4 : 6), all));
    const first = names.map(g => pool[g][0]).filter(Boolean), more = c.shuffle(names.flatMap(g => pool[g].slice(1))).slice(0, Math.max(0, n - first.length));
    const zones = names.map(g => { const G = o.groups[g], w = G.word || g;
      return { id: g, label: w, hear: list(G.name), html: (G.html || (G.pic ? img(G.pic, w) : '')) + (G.word ? `<span class="hx-word">${att(G.word)}</span>` : '') }; });
    const toks = c.shuffle(first.concat(more));
    return placer(c, o, 'sort', toks, zones, toks.map(t => t.id).sort().join('+'));
  }

  /* order: 3 or 4 cards to put in order into numbered places (numbers small to big, sizes, first / next / last of a story).
     She may fill the places in any order. A card in the wrong place bounces back; Ollie says the card's says, then "Let's try another one."
       LG.aq.order(c, {
         key, ask, cap, clue, clueCap, why, whyCap, desc, m, cls     as for sort
         items:  the cards in the RIGHT order, first to last. Each is one of
                   { num: 7 }                          a numeral (id 'n7'; says "That is 7.")
                   { id, pic: 'st_seed', label }       a painted picture (img/map/<id>.webp)
                   { id, html, label }                 any drawing
                 with optional says / why line(s), and v: cards with the same v may swap places (two things of one size)
         n:      how many cards: 3 when c.easy, else 4; with more items than that, some are left out (the order is kept)
         slots:  optional labels for the places (default 1, 2, 3, 4), e.g. ['first', 'next', 'last'] })
     e.g. LG.aq.order(c, { key: 'ordnum', ask: L('small_big'), items: [2, 5, 7, 9].map(n => ({ num: n })) }) */
  function order(c, o) {
    const n = Math.max(2, Math.min(o.n || (c.easy ? 3 : 4), o.items.length));
    const keep = c.shuffle(o.items.map((_, i) => i)).slice(0, n).sort((a, b) => a - b).map(i => o.items[i]);
    const zones = keep.map((_, i) => { const lab = o.slots && o.slots[i] != null ? String(o.slots[i]) : String(i + 1); return { id: 's' + (i + 1), label: 'Place ' + (i + 1), html: lab, cap: 1 }; });
    const sorted = keep.map((x, i) => { const num = x.num != null, id = String(x.id != null ? x.id : num ? 'n' + x.num : 'i' + i), says = x.says ? list(x.says) : num ? [THAT_IS].concat(numSay(x.num)) : [];
      return { id, v: x.v != null ? x.v : num ? x.num : '#' + i, html: x.html || (num ? `<span class="hx-num">${x.num}</span>` : img(x.pic || id, x.label)), label: String(x.label != null ? x.label : num ? x.num : id), says, why: x.why ? list(x.why) : says }; });
    sorted.forEach(t => { t.fits = zones.filter((_, j) => sorted[j].v === t.v).map(z => z.id); });
    let toks = c.shuffle(sorted);
    for (let i = 0; i < 12 && toks.every((t, j) => t.fits.includes(zones[j].id)); i++) toks = c.shuffle(sorted);
    if (toks.every((t, j) => t.fits.includes(zones[j].id))) toks = sorted.slice().reverse();   // the shuffle kept the order: turn it round
    return placer(c, o, 'order', toks, zones, sorted.map(t => t.id).join('-'));
  }

  /* build: "Make 7." An empty ten frame and a pile of counters. She taps boxes to fill them (or taps the pile, or drags a counter in),
     taps a counter to take it back, and taps the big green check when she is done. It is checked once, on the check:
     the right number is right; another number is a wrong tap and Ollie says how many there are ("That is 5."), then she fixes it.
     Hint 2 numbers the counters she has put in; hint 3 Ollie fills the frame while counting, and she taps the check.
       LG.aq.build(c, {
         key, ask, cap, clue, clueCap, why, whyCap, desc, m, cls     as for sort ("Make 7." is ask; why defaults to "That is 7.")
         n:      how many to make, 1 to 20
         frame:  5, 10 or 20 boxes (default: 20 for more than ten, a five frame for up to 5 when c.easy, else 10)
         have:   counters that are already there and stay (default 0): "Here are 5. Make 8."
         pic:    a painted thing as the counter (img/map/<id>.webp; default a red counter) })
     e.g. LG.aq.build(c, { key: 'make', n: 7, ask: [L('make'), Q.num(7)], cap: 'Make 7.' })
     Ids for item.tap: 'c0', 'c1'... the boxes in reading order, 'tray' the pile (fills the next empty box), 'check'. item.count() = how many are in. */
  function build(c, o) {
    const n = o.n, size = o.frame || (n > 10 ? 20 : c.easy && n <= 5 ? 5 : 10), have = Math.max(0, Math.min(o.have || 0, size));
    const q = list(o.ask), cap = o.cap || words(q), clue = list(o.clue), why = o.why ? list(o.why) : [THAT_IS].concat(numSay(n)), whyCap = o.whyCap || (o.why ? words(why) : `That is ${n}.`);
    const st = { cells: Array.from({ length: size }, (_, i) => i < have), nums: false, bad: false, glow: false, hi: -1, shown: -1 };
    const count = () => st.cells.filter(Boolean).length, free = () => st.cells.indexOf(false), ix = id => (/^c\d+$/.test(String(id)) ? +String(id).slice(1) : -1);
    const ctr = (i, k) => `<span class="hx-ctr${o.pic ? ' hx-pic' : ''}${i === st.shown || i === st.hi ? ' hx-new' : ''}"${i >= have || i === 'tray' ? ` data-drag="${i === 'tray' ? 'tray' : 'c' + i}"` : ''}>${o.pic ? img(o.pic) : ''}${k ? `<b>${k}</b>` : ''}</span>`;
    const cell = i => { const on = st.cells[i], k = on ? st.cells.slice(0, i + 1).filter(Boolean).length : 0;
      return `<div class="hx-cell${on ? ' hx-on' : ''}${i < have ? ' hx-lock' : ''}${i === st.hi ? ' hx-hi' : ''}" role="button" tabindex="0" data-act="k-card" data-id="c${i}" data-drop="c${i}" aria-label="Box ${i + 1}, ${on ? 'full' : 'empty'}">${on ? ctr(i, st.nums ? k : 0) : ''}</div>`; };
    const frame = f => `<div class="hx-frame" data-drop="frame">${Array.from({ length: Math.min(10, size - f * 10) }, (_, i) => cell(f * 10 + i)).join('')}</div>`;
    const inner = () => `<div class="hx-frames f${size}${st.bad ? ' hx-bad' : ''}">${Array.from({ length: Math.ceil(size / 10) }, (_, f) => frame(f)).join('')}</div>
      <div class="hx-side"><div class="hx-supply" role="button" tabindex="0" data-act="k-card" data-id="tray" data-drop="tray" aria-label="Add a counter">${ctr('tray', 0)}</div>
      <button type="button" class="hx-check${st.glow ? ' hx-glow' : ''}" data-act="k-card" data-id="check" aria-label="Done">${LG.kit.api.UI.check}</button></div>`;
    const touched = () => { st.bad = false; st.glow = false; st.hi = -1; };
    const it = {
      key: keyOf(o.key, n + (have ? 'h' + have : '')), type: 'build', hx: 'build', st, n, size, have, m: Object.assign({ n, size, have }, o.m), desc: o.desc, cls: `aq hx hx-build${o.cls ? ' ' + o.cls : ''}`,
      caption: cap, prompt: q, target: '<span class="aq-ask">?</span>',
      hint2: clue.concat(q), hint2Caption: o.clueCap || (clue.length ? words(clue) : 'Count them. ' + cap), hint3: why, hint3Caption: `Count with me: 1 to ${n}. Then tap the check.`,
      inner, board: () => `<div class="hx-board hx-build-board">${inner()}</div>`,
      hintEl: () => null, demoEl: () => q$('.hx-cell:not(.hx-on)'), count,
      right: () => ({ caption: ('Yes! ' + whyCap).trim(), parts: [YES].concat(why) }),
      wrong: k => ({ caption: `That is ${k}.`, parts: [THAT_IS].concat(numSay(k)) }),
      tap(id, api) {
        id = String(id);
        if (id === 'check') { const k = count(); st.hi = -1; st.shown = -1;
          if (k === n) { st.bad = false; paint(it); return api.right(null, it.right(), { n: k }); }
          st.bad = true; st.glow = false; paint(it); return api.wrong(null, it.wrong(k), { n: k }); }
        let i = id === 'tray' ? free() : ix(id); if (i < 0 || i >= size || i < have) { api.armIdle(); return; }
        touched(); st.cells[i] = !st.cells[i]; st.shown = st.cells[i] ? i : -1;
        api.sfx('pop'); paint(it); api.armIdle();
      },
      /* a drag: from the pile into a box (or anywhere on the frame: the next empty box); a counter from its box to another box, or off the frame to take it back */
      drop(from, to, api) {
        from = String(from); const a = from === 'tray' ? -1 : ix(from); let b = to == null ? -1 : ix(to); if (to === 'frame') b = free();
        const ok = j => j >= 0 && j < size && !st.cells[j];
        if (from === 'tray') { if (!ok(b)) { paint(it); api.armIdle(); return false; } touched(); st.cells[b] = true; st.shown = b; }
        else { if (a < have || a >= size || !st.cells[a] || a === b) { paint(it); api.armIdle(); return false; }
          if (to != null && to !== 'tray' && !ok(b)) { paint(it); api.armIdle(); return false; }   // onto a full box: it goes back
          touched(); st.cells[a] = false; st.shown = -1; if (ok(b)) { st.cells[b] = true; st.shown = b; } }
        api.sfx('pop'); paint(it); api.armIdle(); return true;
      },
      onHint(h) { if (h === 2) { st.nums = true; st.bad = false; paint(it); } },
      /* hint 3: the frame is emptied and filled again, one counter for each number Ollie says; then the check lights up */
      async hint3Run(api) {
        const K = api.K, mine = () => api.live() && api.K === K && K.item === it;
        K.lock = true; st.nums = true; st.bad = false; st.glow = false; st.shown = -1; st.cells = st.cells.map((_, i) => i < have);
        let ok = true;
        for (let i = 0; i < n && ok; i++) { st.cells[i] = true; st.hi = i; paint(it); if (i >= have) api.sfx('pop'); ok = !!(await api.say(numSay(i + 1))) && mine(); }
        if (!mine()) return false;
        st.cells = st.cells.map((_, i) => i < n); st.hi = -1; st.glow = true; K.lock = false; paint(it);   // cut short (she asked to hear the question): the frame is still finished
        return ok ? api.say([TAPIT]) : false;
      },
      check() { if (!(n >= 1 && n <= size && size <= 20 && [5, 10, 20].includes(size))) return 'a number that fits the frame'; if (have >= n) return 'something is left to add'; if (!q.length) return 'a question'; },
    };
    return it;
  }

  /* Dragging (pointer events). A drag starts on anything with data-drag and ends on what has data-drop; the item's drop() decides.
     A press that does not move is left alone: the click that follows is the tap. After a real drag that click is swallowed. */
  function handsDrop(from, to) { const K = LG.kit.state; if (!K || !K.item || !K.item.hx || K.lock || K.done) return false; K.item.st.sel = null; return K.item.drop(from, to, LG.kit.api); }
  (function () {
    if (typeof document === 'undefined' || !document.getElementById) return;
    const $app = document.getElementById('app'); if (!$app || !$app.addEventListener) return;
    let d = null, ended = 0, over = null;
    const lit = e => { if (over !== e) { if (over) over.classList.remove('hx-over'); over = e; if (over) over.classList.add('hx-over'); } };
    const under = e => { const x = document.elementFromPoint ? document.elementFromPoint(e.clientX, e.clientY) : null; return x && x.closest ? x.closest('[data-drop]') : null; };
    const stop = () => { if (!d) return null; const x = d; d = null; lit(null); x.el.classList.remove('hx-drag'); x.el.style.transform = ''; try { x.el.releasePointerCapture(x.pid); } catch (err) {} return x; };
    $app.addEventListener('pointerdown', e => {
      const K = LG.kit && LG.kit.state; if (d || !K || !K.item || !K.item.hx || K.lock || K.done || e.button) return;
      const el = e.target && e.target.closest ? e.target.closest('[data-drag]') : null; if (!el) return;
      d = { el, id: el.dataset.drag, pid: e.pointerId, x: e.clientX, y: e.clientY, on: false, item: K.item };
    });
    $app.addEventListener('pointermove', e => {
      if (!d || e.pointerId !== d.pid) return; const dx = e.clientX - d.x, dy = e.clientY - d.y;
      if (!d.on) { if (dx * dx + dy * dy < 144) return; d.on = true; d.el.classList.add('hx-drag'); try { d.el.setPointerCapture(d.pid); } catch (err) {} LG.kit.api.clearIdle(); }
      d.el.style.transform = `translate(${dx}px, ${dy}px) scale(1.08)`; lit(under(e)); e.preventDefault();
    });
    const up = e => {
      if (!d || e.pointerId !== d.pid) return; const to = d.on && e.type === 'pointerup' ? under(e) : null, x = stop();
      if (!x.on) return; ended = Date.now();
      const K = LG.kit.state; if (!K || K.item !== x.item) return;
      handsDrop(x.id, to ? to.dataset.drop : null);
    };
    $app.addEventListener('pointerup', up); $app.addEventListener('pointercancel', up);
    $app.addEventListener('click', e => { if (Date.now() - ended < 300) { ended = 0; e.stopPropagation(); e.preventDefault(); } }, true);
  })();

  LG.aq = { pick, scene, game, img, fresh, sort, order, build, hands: { drop: handsDrop, paint } };
})(window.LG = window.LG || {});
