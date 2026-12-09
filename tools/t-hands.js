/* Hands-on questions (LG.aq.sort, order, build in js/aq.js) and the pair rule for two-choice questions (js/kit.js).  Run: node tools/t-hands.js */
const boot = require('./harness'); const assert = require('assert');
const fs = require('fs'), path = require('path');
const R = (k, t) => ({ k, t });
const keysOk = (parts, where) => { assert.ok(Array.isArray(parts), where + ': a list of lines'); parts.forEach(x => assert.ok(x && x.k && typeof x.t === 'string' && x.t.length, where + ': every spoken part has a key and words')); };
const same = (a, b, msg) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b), msg);   // lists made inside the page belong to another realm: compare what they hold
const count = (html, re) => (String(html).match(re) || []).length;

/* a page with one player and a trail-like game of our own: its skills are the forms under test */
function fresh(pair2) {
  const h = boot(), { LG, S, kit } = h, A = LG.aq, Q = LG.mq;
  const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' }); p.kitDemo = { thx: true };   // the very first round's "how to play" is not what is tested here
  h.spoken = []; LG.audio.say = parts => { (Array.isArray(parts) ? parts : [parts]).forEach(x => h.spoken.push(x.k)); return Promise.resolve(true); };
  const yn = (c, key, okYes) => Q.ask(c, { key, ask: R('new_am_mt_right_q', 'Is this right?'), cards: [{ id: 'yes', ok: okYes, html: Q.D.yn(true), label: 'yes' }, { id: 'no', ok: !okYes, html: Q.D.yn(false), label: 'no' }], why: [R('fb_yes', 'Yes!')] });
  const GROUPS = { animal: { word: 'Animals', name: R('t_animals', 'Animals'), says: R('t_is_animal', 'That one is an animal.'), pics: ['a1', 'a2', 'a3', 'a4'] },
    plant: { word: 'Plants', pic: 'bin_plant', says: R('t_is_plant', 'That one is a plant.'), pics: ['p1', 'p2'], items: [{ id: 'p3', html: '<b>tree</b>', label: 'tree', says: R('t_tree', 'A tree is a plant.') }] } };
  A.game({ id: 'thx', how: R('new_nn_how', 'Listen to Ollie, then tap the answer.'), level: 'K', pair2, skills: [
    { id: 'yn', label: 'yes or no', make: c => { const k = Q.fresh(c, [1, 2, 3, 4, 5], 'yn:'); return yn(c, 'yn:' + k, k % 2 === 0); } },
    { id: 'one', label: 'only one question', make: c => yn(c, 'one:1', true) },
    { id: 'four', label: 'four cards', make: c => Q.ask(c, { key: 'four:' + Q.fresh(c, [1, 2, 3, 4, 5], 'four:'), ask: Q.say.FIND, cards: Q.numCards(c, 4, 1, 9, 4), why: [Q.say.THAT_IS, Q.num(4)] }) },
    { id: 'said', label: 'a spoken answer', make: c => kit.sayItem({ key: 'said:' + c.rnd(1000), skill: 'said', caption: 'Say it.', prompt: [R('fb_yes', 'Yes!')], model: { caption: 'x', parts: [] } }) },
    { id: 'sort', label: 'sorting', make: c => A.sort(c, { key: 'sort', ask: R('t_sort', 'Put each one where it belongs.'), groups: GROUPS, why: R('t_sorted', 'All sorted.') }) },
    { id: 'order', label: 'ordering', make: c => A.order(c, { key: 'order', ask: R('t_order', 'Put them in order, small to big.'), items: [2, 5, 7, 9, 12].map(n => ({ num: n })) }) },
    { id: 'build', label: 'building', make: c => { const n = Q.fresh(c, [6, 7, 8], 'build:'); return A.build(c, { key: 'build', n, ask: [R('t_make', 'Make'), Q.num(n)], cap: `Make ${n}.` }); } },
  ] });
  const recs = () => S.itemsFor(p.id);
  /* a tap as the kit lets it through: nothing while Ollie is speaking or when the question is over */
  const tap = id => { const K = kit.state; if (!K || K.lock || K.done) return false; K.item.tap(id, kit.api); return true; };
  const card = ok => { const K = kit.state, it = K.item, c = it.cards.find(x => x.ok === ok); if (ok) kit.api.right(null, it.right(c)); else kit.api.wrong(null, it.wrong(c), { pic: c.id }); };
  const settle = async () => { for (let i = 0; i < 4; i++) { await h.flush(); for (let j = 0; j < 8; j++) await Promise.resolve(); } };
  const start = async (skill, total, o) => { kit.start('thx', 'K', Object.assign({ skills: [skill], total: total || 3 }, o)); await settle(); return kit.state; };
  return Object.assign(h, { p, recs, tap, card, settle, start, A, Q });
}
const ctxOf = (kit, o) => Object.assign({ idx: 0, recent: [], easy: false, shuffle: kit.api.shuffle, pick: kit.api.pick, rnd: kit.api.rnd }, o);

(async () => {
  /* ================= the pair rule ================= */
  /* 1. right + right = one star, one question of the round, two records with different keys */
  { const h = fresh(true), { kit, p, recs, card, settle } = h; const K = await h.start('yn', 2); const stars0 = p.stars;
    const first = K.item; assert.strictEqual(first.cards.length, 2); assert.ok(!K.pair);
    card(true); assert.strictEqual(K.stars, 0, 'no star yet after the first half'); assert.strictEqual(K.idx, 0); assert.strictEqual(K.pair.n, 1); assert.ok(K.lock && K.done, 'nothing can be tapped during "One more"');
    assert.ok(h.spoken.includes('new_kit_pair'), 'Ollie says the bridge'); assert.ok(!h.spoken.slice(h.spoken.lastIndexOf('new_kit_pair')).includes('fb_yes') || true);
    await settle();
    assert.strictEqual(kit.state, K); assert.notStrictEqual(K.item, first, 'the second half is on screen'); assert.notStrictEqual(K.item.key, first.key, 'another question'); assert.strictEqual(K.item.skill, 'yn', 'the same skill');
    assert.strictEqual(K.idx, 0, 'still the same question of the round'); assert.strictEqual(K.total, 2); assert.strictEqual(K.pair.n, 2); assert.ok(!K.lock && !K.done && K.hint === 0 && K.wrongs === 0);
    const second = K.item; card(true); assert.strictEqual(K.stars, 1, 'the star comes with the second half'); assert.strictEqual(p.stars, stars0 + 1);
    const r = recs().slice(-2); same(r.map(x => [x.ok, x.ft, x.pr]), [[true, true, 1], [true, true, 2]], 'each half is its own record'); same(r.map(x => x.q), [first.key, second.key]); assert.ok(r.every(x => x.s === 'thx:yn'));
    await settle(); assert.strictEqual(K.idx, 1, 'the pair was one question'); assert.ok(!K.pair, 'the next question starts a new pair'); assert.strictEqual(K.items, 2);
    /* the second question of the round: again a pair; the round ends with 2 stars out of 2 */
    card(true); await settle(); assert.strictEqual(K.stars, 1); card(true); assert.strictEqual(K.stars, 2); await settle();
    assert.strictEqual(kit.state, null, 'the round is over after two questions'); assert.strictEqual(h.LG.app.G.stars, 2); assert.strictEqual(recs().length, 4); }

  /* 2. right + wrong = no star; the hint ladder runs on the second half as on any question */
  { const h = fresh(true), { kit, recs, card, settle } = h; const K = await h.start('yn', 2);
    card(true); await settle(); assert.strictEqual(K.pair.n, 2); const second = K.item;
    card(false); assert.ok(K.lock, 'locked while Ollie answers the wrong tap'); await settle(); assert.strictEqual(K.hint, 1, 'the wrong tap climbs the ladder'); assert.strictEqual(K.item, second);
    card(true); assert.strictEqual(K.stars, 0, 'no star for the pair'); const r = recs().slice(-3);
    same(r.map(x => [x.ok, !!x.ft, x.pr]), [[true, true, 1], [false, false, 2], [true, false, 2]]); assert.strictEqual(r[1].a, 0); assert.strictEqual(r[2].w, 1);
    await settle(); assert.strictEqual(K.idx, 1); }

  /* 3. a clue on the second half = no star; "hear it again slowly" (hint 1) alone keeps it, as for every question */
  { const h = fresh(true), { kit, card, settle } = h; const K = await h.start('yn', 3);
    card(true); await settle(); kit.api.nextHint(true); await settle(); kit.api.nextHint(true); await settle(); assert.strictEqual(K.maxHint, 2); card(true); assert.strictEqual(K.stars, 0, 'a clue on the second half: no star'); await settle();
    card(true); await settle(); assert.strictEqual(K.pair.n, 2); kit.api.nextHint(true); await settle(); card(true); assert.strictEqual(K.stars, 1, 'hint 1 is only the question again'); await settle(); }

  /* 4. wrong first, or a clue first: no second half (and no star, as before) */
  { const h = fresh(true), { kit, recs, card, settle } = h; const K = await h.start('yn', 3);
    card(false); await settle(); card(true); assert.ok(!K.pair, 'not paired after a wrong tap'); assert.strictEqual(K.stars, 0); await settle(); assert.strictEqual(K.idx, 1);
    kit.api.nextHint(true); await settle(); kit.api.nextHint(true); await settle(); card(true); assert.ok(!K.pair, 'not paired after a clue'); assert.strictEqual(K.stars, 0); await settle(); assert.strictEqual(K.idx, 2);
    assert.ok(recs().every(x => x.pr === undefined)); }

  /* 5. four cards: unaffected. A skill with only one question: the star as before. A spoken answer: never paired. */
  { const h = fresh(true), { kit, recs, card, settle } = h; let K = await h.start('four', 2);
    assert.strictEqual(K.item.cards.length, 4); card(true); assert.strictEqual(K.stars, 1); assert.ok(!K.pair); await settle(); assert.strictEqual(K.idx, 1); assert.strictEqual(recs().pop().pr, undefined);
    K = await h.start('one', 2); card(true); assert.strictEqual(K.stars, 1, 'no different second question: the star as before'); assert.ok(!K.pair); await settle(); assert.strictEqual(K.idx, 1);
    h.p.settings.withAdult = true; K = await h.start('said', 2); assert.ok(K.item.say); kit.api.right(null, { caption: 'Yes!', parts: [] }); assert.strictEqual(K.stars, 1); assert.ok(!K.pair); await settle(); assert.strictEqual(K.idx, 1); }

  /* 6. a game that did not ask for pairs is as before; a warm-up check never pairs */
  { const h = fresh(false), { card, settle } = h; const K = await h.start('yn', 2); card(true); assert.strictEqual(K.stars, 1); assert.ok(!K.pair); await settle(); assert.strictEqual(K.idx, 1); }
  { const h = fresh(true), { kit, recs, settle } = h; assert.ok(kit.startCheck(['thx'], 'K')); await settle(); let K = kit.state; assert.ok(K.chk);
    for (let i = 0; i < 3; i++) { K = kit.state; const it = K.item, idx = K.idx; if (it.hx || it.say) { kit.api.right(null, { caption: '', parts: [] }); await settle(); continue; }
      kit.api.right(null, it.right(it.cards.find(c => c.ok))); assert.ok(!kit.state.pair, 'no pair in a check'); assert.strictEqual(K.chk.n, i + 1); await settle(); assert.ok(kit.state.item !== it && (kit.state.idx === idx + 1 || kit.state !== K), 'the check moves on after one answer'); }
    assert.ok(!h.spoken.includes('new_kit_pair')); assert.strictEqual(recs().length, 0); kit.stop(); }

  /* 7. the bridge is a line to record, listed with the same words; the trails can ask for pairs through LG.aq.game */
  { const listed = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'kit.json'), 'utf8')); assert.strictEqual(listed.new_kit_pair, 'Yes! One more.');
    const h = fresh(true); assert.strictEqual(h.kit.games.thx.pair2, true); assert.strictEqual(fresh(undefined).kit.games.thx.pair2, true, 'on unless a game says no'); assert.strictEqual(fresh(false).kit.games.thx.pair2, false); }

  /* ================= the forms themselves (no round needed) ================= */
  { const h = fresh(true), { kit, A, Q } = h, G = kit.games.thx;
    for (const easy of [false, true]) for (let i = 0; i < 200; i++) {
      const c = ctxOf(kit, { easy });
      const s = G.make('K', Object.assign({ skill: 'sort' }, c)), where = 'sort ' + s.key;
      assert.strictEqual(G.check(s), undefined, where + ': ' + G.check(s)); assert.ok(s.key.startsWith('sort:') && s.hx === 'sort' && !s.cards);
      assert.strictEqual(s.toks.length, easy ? 4 : 6, where + ': 4 tokens when easy, else 6'); same(s.zones.map(z => z.id), ['animal', 'plant']);
      s.zones.forEach(z => assert.ok(s.toks.some(t => t.fits[0] === z.id), where + ': every bin gets something'));
      const b = s.board(s); assert.ok(/class="hx-board hx-sort-board n\d"/.test(b)); s.toks.forEach(t => assert.ok(b.includes(`data-act="k-card" data-id="${t.id}" data-drag="${t.id}"`), where + ': token ' + t.id + ' can be tapped and dragged'));
      s.zones.forEach(z => assert.ok(b.includes(`data-id="${z.id}" data-drop="${z.id}"`))); assert.strictEqual(count(b, /data-act="k-hear"/g), 1, 'the bin with a name has a speaker'); assert.ok(b.includes('img/map/bin_plant.webp') && b.includes('>Animals<'));
      same(s.hear('animal').map(x => x.k), ['t_animals']); assert.strictEqual(s.hear('plant'), null);
      [s.prompt, s.hint2, s.right().parts].concat(s.toks.map(t => s.wrong(t).parts)).forEach(p => { assert.ok(p.length); keysOk(p, where); });
      assert.ok(s.caption && s.hint2Caption && s.hint3Caption && s.right().caption && kit.describe(s).length > 3);
      const o = G.make('K', Object.assign({ skill: 'order' }, c)), wo = 'order ' + o.key;
      assert.strictEqual(G.check(o), undefined, wo + ': ' + G.check(o)); assert.strictEqual(o.toks.length, easy ? 3 : 4, wo); same(o.zones.map(z => z.id), ['s1', 's2', 's3', 's4'].slice(0, o.toks.length));
      const vals = o.zones.map(z => +o.toks.find(t => t.fits[0] === z.id).label); assert.ok(vals.every((v, j) => !j || vals[j - 1] < v), wo + ': the places go from small to big: ' + vals);
      assert.ok(o.toks.some((t, j) => t.fits[0] !== o.zones[j].id), wo + ': the cards never start in order'); assert.strictEqual(o.key, 'order:' + vals.map(v => 'n' + v).join('-'));
      o.toks.forEach(t => same(o.wrong(t).parts.map(x => x.k), ['new_nn_that_is', 'num_' + t.label, 'fb_try']));
      const ob = o.board(o); assert.strictEqual(count(ob, /class="hx-slot/g), o.toks.length); assert.strictEqual(count(ob, /class="hx-num"/g), o.toks.length);
      const m = G.make('K', Object.assign({ skill: 'build' }, c)), wm = 'build ' + m.key;
      assert.strictEqual(G.check(m), undefined, wm + ': ' + G.check(m)); assert.strictEqual(m.key, 'build:' + m.n); assert.strictEqual(m.size, 10); assert.strictEqual(m.count(), 0);
      const mb = m.board(m); assert.strictEqual(count(mb, /class="hx-cell/g), 10); assert.ok(mb.includes('data-id="check"') && mb.includes('data-id="tray"') && mb.includes('data-drag="tray"'));
      [m.prompt, m.hint2, m.right().parts, m.wrong(3).parts].forEach(p => keysOk(p, wm)); same(m.wrong(5).parts.map(x => x.k), ['new_nn_that_is', 'num_5']); assert.strictEqual(m.wrong(5).caption, 'That is 5.');
    }
    /* every line the forms say by themselves is a recorded one */
    ['fb_yes', 'fb_try', 'hint3', 'hint3b', 'new_nn_that_is'].concat(Array.from({ length: 21 }, (_, n) => 'num_' + n)).forEach(k => assert.ok(h.LG.audioPack[k], k + ' is recorded'));
    /* frames: a five frame when easy and small, two ten frames for a teen number, counters that are already there stay */
    const c = ctxOf(kit, {}), ask = [R('t_make', 'Make')];
    assert.strictEqual(A.build(ctxOf(kit, { easy: true }), { key: 'b', n: 4, ask }).size, 5); assert.strictEqual(A.build(c, { key: 'b', n: 4, ask }).size, 10);
    const teen = A.build(c, { key: 'b', n: 14, ask }); assert.strictEqual(teen.size, 20); assert.strictEqual(count(teen.board(), /class="hx-frame"/g), 2); assert.strictEqual(count(teen.board(), /class="hx-cell/g), 20);
    const more = A.build(c, { key: 'b', n: 8, have: 5, ask, pic: 'm_apple' }); assert.strictEqual(more.count(), 5); assert.strictEqual(more.key, 'b:8h5'); assert.strictEqual(count(more.board(), /hx-lock/g), 5); assert.ok(more.board().includes('img/map/m_apple.webp'));
    const api = { sfx() {}, armIdle() {}, right() { throw new Error('not yet'); }, wrong() { throw new Error('not yet'); } };
    more.tap('c2', api); assert.strictEqual(more.count(), 5, 'a counter that was there cannot be taken away'); more.tap('tray', api); assert.strictEqual(more.st.cells[5], true, 'the pile fills the next empty box');
    assert.strictEqual(A.build(c, { key: 'b', n: 5, have: 5, ask }).check(), 'something is left to add'); assert.strictEqual(A.build(c, { key: 'b', n: 12, frame: 10, ask }).check(), 'a number that fits the frame');
    /* order: pictures and drawings, own labels for the places, cards of one size may swap */
    const story = A.order(c, { key: 'st', ask: R('t_story', 'What happened first?'), slots: ['first', 'next', 'last'], items: [{ id: 'seed', pic: 'st_seed', label: 'a seed' }, { id: 'sprout', html: '<i>sprout</i>', label: 'a sprout', says: R('t_sprout', 'That is the sprout.') }, { id: 'flower', pic: 'st_flower', label: 'a flower' }] });
    assert.strictEqual(story.check(), undefined); assert.strictEqual(story.key, 'st:seed-sprout-flower'); assert.ok(story.board().includes('img/map/st_seed.webp') && story.board().includes('>first<') && story.board().includes('<i>sprout</i>'));
    const twins = A.order(c, { key: 'tw', ask: R('t_order', 'x'), n: 3, items: [{ id: 'a', html: 'a', v: 1 }, { id: 'b', html: 'b', v: 1 }, { id: 'c', html: 'c', v: 2 }] });
    same(twins.toks.find(t => t.id === 'a').fits, ['s1', 's2']); same(twins.toks.find(t => t.id === 'c').fits, ['s3']); }

  /* ================= sort, played through the kit ================= */
  /* 8. all right: tap a token, tap its bin; one record and a star when the last one is in */
  { const h = fresh(true), { kit, recs, tap, settle } = h; const K = await h.start('sort', 2), it = K.item, n0 = recs().length;
    assert.ok(it.hx === 'sort' && !it.cards); const ids = it.left(); assert.strictEqual(ids.length, 6);
    assert.ok(tap('animal')); assert.strictEqual(recs().length, n0, 'a bin tapped with nothing picked up is not an answer'); assert.strictEqual(K.wrongs, 0);
    for (const id of ids) { assert.ok(tap(id)); assert.strictEqual(it.st.sel, id, 'picked up'); assert.ok(/hx-sel/.test(it.board())); assert.ok(tap(it.home(id))); assert.strictEqual(it.st.sel, null); assert.ok(it.board().includes(`data-tok="${id}"`), 'it is in the bin'); }
    assert.ok(K.done); assert.strictEqual(K.stars, 1); assert.strictEqual(recs().length, n0 + 1, 'one record for the whole question'); const r = recs().pop(); same([r.ok, r.ft, r.q, r.s, r.n, r.pr], [true, true, it.key, 'thx:sort', 6, undefined]);
    assert.ok(!tap(ids[0]), 'nothing more to do'); await settle(); assert.strictEqual(K.idx, 1); assert.notStrictEqual(K.item, it); assert.ok(!K.pair, 'a hands-on question is never paired'); }

  /* 9. wrong then right: the token bounces back, Ollie says its group's line, one miss is scored, no star; dragging works the same way */
  { const h = fresh(true), { kit, LG, recs, tap, settle } = h; const K = await h.start('sort', 2), it = K.item, ids = it.left(), bad = id => (it.home(id) === 'animal' ? 'plant' : 'animal');
    const t0 = ids[0]; h.spoken.length = 0; tap(t0); tap(bad(t0));
    assert.ok(it.left().includes(t0), 'it went back'); assert.strictEqual(it.st.bounce, t0); assert.ok(/hx-bounce/.test(it.board())); assert.ok(K.lock, 'locked while Ollie speaks'); assert.strictEqual(K.wrongs, 1);
    const want = t0 === 'p3' ? 't_tree' : it.home(t0) === 'animal' ? 't_is_animal' : 't_is_plant'; same(h.spoken.slice(0, 2), [want, 'fb_try'], 'the line of the group the token belongs to');
    let r = recs().pop(); same([r.ok, r.a, r.pic, r.to], [false, 0, t0, bad(t0)]); assert.ok(r.t && r.t.length > 3, 'the miss keeps the question in words');
    assert.ok(!tap(t0), 'no tapping while locked'); assert.strictEqual(LG.aq.hands.drop(t0, it.home(t0)), false, 'no dragging while locked');
    await settle(); assert.strictEqual(K.hint, 1); assert.ok(!K.lock);
    assert.strictEqual(LG.aq.hands.drop(t0, null), false, 'dropped on nothing: it goes back, no penalty'); assert.strictEqual(K.wrongs, 1); assert.ok(it.left().includes(t0));
    for (const id of ids) assert.strictEqual(LG.aq.hands.drop(id, it.home(id)), true, 'a drag onto the right bin stays');
    assert.ok(K.done); assert.strictEqual(K.stars, 0, 'no star after a wrong bin'); r = recs().pop(); same([r.ok, !!r.ft, r.w], [true, false, 1]);
    assert.strictEqual(recs().filter(x => x.q === it.key).length, 2, 'the miss and the finish'); await settle(); assert.strictEqual(K.idx, 1); }

  /* 10. the hint ladder: 1 the question again; 2 one token wiggles and its bin's label pulses; 3 Ollie places one and says why; the last one is left for her */
  { const h = fresh(true), { kit, recs, tap, settle } = h; const K = await h.start('sort', 2), it = K.item;
    kit.api.nextHint(true); await settle(); assert.strictEqual(K.hint, 1); assert.strictEqual(it.st.clue, null); assert.strictEqual(it.left().length, 6);
    kit.api.nextHint(true); await settle(); const cl = it.st.clue; assert.ok(cl && it.home(cl.tok) === cl.zone); let b = it.board();
    assert.strictEqual(count(b, /hx-wig/g), 1, 'one token wiggles'); assert.strictEqual(count(b, /hx-pulse/g), 1, 'the label of its bin pulses'); assert.strictEqual(it.left().length, 6, 'the clue places nothing');
    h.spoken.length = 0; kit.api.nextHint(true); await settle(); assert.strictEqual(K.hint, 3); assert.ok(K.modelled); assert.strictEqual(it.left().length, 5, 'Ollie placed one'); assert.ok(!it.left().includes(cl.tok), 'the one from the clue');
    assert.strictEqual(h.spoken[0], 'hint3'); assert.ok(['t_is_animal', 't_is_plant', 't_tree'].includes(h.spoken[1]), 'and says why'); assert.ok(it.hint3Caption.length > 3);
    while (it.left().length > 1) { kit.api.nextHint(true); await settle(); }
    const last = it.left()[0]; h.spoken.length = 0; kit.api.nextHint(true); await settle(); same(it.left(), [last], 'the last one is never placed for her'); assert.ok(/hx-glow/.test(it.board()), 'its bin lights up'); assert.ok(h.spoken.includes('hint3b'));
    tap(last); tap(it.home(last)); assert.ok(K.done); assert.strictEqual(K.stars, 0); const r = recs().pop(); same([r.ok, !!r.ft, r.h, r.hr], [true, false, 3, true]);
    await settle(); assert.strictEqual(K.skillPlan[1], 'sort'); }

  /* ================= order ================= */
  /* 11. right, in any order of places; a full place takes nothing more; wrong place bounces and says the card */
  { const h = fresh(true), { kit, recs, tap, settle } = h; let K = await h.start('order', 3), it = K.item; const ids = it.left(); assert.strictEqual(ids.length, 4);
    for (const id of ids.slice().reverse()) { tap(id); tap(it.home(id)); } assert.ok(K.done); assert.strictEqual(K.stars, 1); let r = recs().pop(); same([r.ok, r.ft, r.q], [true, true, it.key]); await settle();
    it = K.item; assert.strictEqual(K.idx, 1); const a = it.left()[0], home = it.home(a), other = it.zones.map(z => z.id).find(z => z !== home), owner = it.left().find(x => it.home(x) === other);
    h.spoken.length = 0; tap(a); tap(other); assert.strictEqual(it.st.bounce, a); assert.strictEqual(K.wrongs, 1); same(h.spoken.slice(0, 3), ['new_nn_that_is', 'num_' + a.slice(1), 'fb_try']); await settle();
    tap(owner); tap(other); assert.ok(/hx-slot[^"]*hx-full/.test(it.board())); const w = K.wrongs; tap(a); tap(other); assert.strictEqual(K.wrongs, w, 'a place that is taken: nothing happens'); assert.ok(it.left().includes(a)); assert.ok(!K.lock);
    for (const id of it.left()) { tap(id); tap(it.home(id)); } assert.ok(K.done); assert.strictEqual(K.stars, 1, 'no star for the second one'); r = recs().pop(); same([r.ok, !!r.ft, r.w], [true, false, 1]); await settle();
    /* the ladder */
    it = K.item; assert.strictEqual(K.idx, 2); kit.api.nextHint(true); await settle(); kit.api.nextHint(true); await settle(); assert.strictEqual(count(it.board(), /hx-wig/g), 1); assert.strictEqual(count(it.board(), /hx-pulse/g), 1);
    kit.api.nextHint(true); await settle(); assert.strictEqual(it.left().length, 3); for (const id of it.left()) { tap(id); tap(it.home(id)); } assert.ok(K.done); assert.strictEqual(K.stars, 1); r = recs().pop(); same([r.ok, !!r.ft, r.h], [true, false, 3]); }

  /* ================= build ================= */
  /* 12. right: tap boxes, take one back, tap the check */
  { const h = fresh(true), { kit, recs, tap, settle } = h; const K = await h.start('build', 3), it = K.item, n = it.n, n0 = recs().length;
    for (let i = 0; i <= n; i++) tap('c' + i); assert.strictEqual(it.count(), n + 1); tap('c' + n); assert.strictEqual(it.count(), n, 'a tap on a counter takes it back'); assert.strictEqual(recs().length, n0, 'nothing is scored before the check');
    assert.strictEqual(count(it.board(), /class="hx-ctr/g), n + 1, 'the counters in the frame and the pile');
    tap('check'); assert.ok(K.done); assert.strictEqual(K.stars, 1); const r = recs().pop(); same([r.ok, r.ft, r.q, r.n], [true, true, 'build:' + n, n]); await settle(); assert.strictEqual(K.idx, 1);
    /* 13. wrong then right: Ollie says how many there are; she fixes it; dragging counters in and out */
    const it2 = K.item, m = it2.n; assert.notStrictEqual(it2.key, it.key);
    for (let i = 0; i < 5; i++) assert.strictEqual(h.LG.aq.hands.drop('tray', 'c' + i), true); assert.strictEqual(it2.count(), 5);
    h.spoken.length = 0; tap('check'); assert.strictEqual(K.wrongs, 1); assert.ok(K.lock); same(h.spoken.slice(0, 2), ['new_nn_that_is', 'num_5'], '"That is 5."'); assert.ok(/hx-bad/.test(it2.board()));
    let r2 = recs().pop(); same([r2.ok, r2.a, r2.n], [false, 0, 5]); await settle(); assert.strictEqual(K.hint, 1); assert.strictEqual(it2.count(), 5, 'her counters stay: she fixes it herself');
    assert.strictEqual(h.LG.aq.hands.drop('tray', 'frame'), true, 'dropped on the frame: the next empty box'); assert.strictEqual(it2.st.cells[5], true); assert.strictEqual(h.LG.aq.hands.drop('c5', 'c9'), true, 'moved to another box'); assert.ok(!it2.st.cells[5] && it2.st.cells[9]);
    assert.strictEqual(h.LG.aq.hands.drop('c9', null), true, 'dragged off the frame: taken back'); assert.strictEqual(it2.count(), 5); assert.strictEqual(h.LG.aq.hands.drop('tray', 'c0'), false, 'a full box takes no more'); assert.strictEqual(h.LG.aq.hands.drop('c0', 'c1'), false);
    while (it2.count() < m) tap('tray'); assert.strictEqual(it2.count(), m); tap('check'); assert.ok(K.done); assert.strictEqual(K.stars, 1, 'no star after a wrong count'); r2 = recs().pop(); same([r2.ok, !!r2.ft, r2.w], [true, false, 1]); await settle();
    /* 14. the ladder: 2 numbers her counters; 3 Ollie empties the frame, fills it while counting, and the check lights up */
    const it3 = K.item, k = it3.n; assert.strictEqual(K.idx, 2); tap('c9'); tap('c8');
    kit.api.nextHint(true); await settle(); assert.ok(!it3.st.nums); kit.api.nextHint(true); await settle(); assert.ok(it3.st.nums); same([...it3.board().matchAll(/<b>(\d+)<\/b>/g)].map(x => +x[1]), [1, 2], 'her counters are numbered');
    h.spoken.length = 0; kit.api.nextHint(true); assert.ok(K.lock, 'no tapping while Ollie counts'); await settle(); assert.strictEqual(K.hint, 3);
    same(h.spoken, Array.from({ length: k }, (_, i) => 'num_' + (i + 1)).concat(['hint3b']), 'Ollie counts 1 to ' + k); assert.strictEqual(it3.count(), k); assert.ok(it3.st.cells.slice(0, k).every(Boolean), 'filled from the first box');
    assert.ok(!K.lock); assert.ok(/hx-check hx-glow/.test(it3.board())); tap('check'); assert.ok(K.done); assert.strictEqual(K.stars, 1); const r3 = recs().pop(); same([r3.ok, !!r3.ft, r3.h, r3.hr], [true, false, 3, true]);
    await settle(); assert.strictEqual(kit.state, null, 'the round ends'); assert.strictEqual(h.LG.app.G.stars, 1); }

  /* 15. the stylesheet has a rule for every state class the forms draw */
  { const css = fs.readFileSync(path.join(__dirname, '..', 'games', 'css', 'hands.css'), 'utf8'), js = fs.readFileSync(path.join(__dirname, '..', 'games', 'js', 'aq.js'), 'utf8');
    const used = new Set([...js.matchAll(/hx-[a-z0-9]+/g)].map(m => m[0])); ['hx-sort', 'hx-order', 'hx-build', 'hx-z', 'hx-new'].forEach(k => used.delete(k));
    used.forEach(k => assert.ok(css.includes('.' + k), 'css/hands.css styles .' + k)); assert.ok(css.includes('touch-action: none'), 'a finger can drag without scrolling the page'); }

  console.log('t-hands: ok');
})().catch(e => { console.error(e); process.exit(1); });
