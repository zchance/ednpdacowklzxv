/* Sight Word Hopscotch (games/js/games/sw.js): generated items and whole simulated rounds.  Run: node tools/t-sw.js */
const boot = require('./harness'); const assert = require('assert'); const fs = require('fs'), path = require('path');
const h = boot(), { LG, S, kit } = h, G = kit.games.sw, D = G.dbg;
const NEW = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'sw.json'), 'utf8'));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[rnd(a.length)];
const eq = (a, b, m) => assert.deepStrictEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);   // the game runs in its own realm: compare plain copies
const LEVELS = ['B', 'K', '1', '2', '3'], F = { shuffle, rnd, pick, easy: false };
const usedKeys = new Set();
const keysOK = (parts, where) => (parts || []).forEach(p => { assert.ok(p && p.k && typeof p.t === 'string' && p.t, `${where}: a spoken part needs k and t`); usedKeys.add(p.k); assert.ok(LG.audioPack[p.k] || p.k in NEW, `${where}: clip key "${p.k}" is neither recorded nor in new-clips/sw.json`); });
const CAPS = new Set(['Hop on the word that looks the same!', 'Hop on the sentence you hear!', 'Hop on the words you hear!', 'Hop on the word you hear!', 'One is gone. Listen to the sounds.', 'One is gone. Look again.', 'One is gone. Listen again.', 'This one! Can you hop on it?', 'Listen to how it is said. Hop on the one that matches!']);
let now = 0, pid = 0;
const rec = (hist, o) => hist.push(Object.assign({ p: 'x', g: 'sw', d: 'day' + now, ok: true, ft: true, h: 0 }, o));

/* every check that can be made on one item, whatever made it */
function checkItem(it, level, skill, ctx, where) {
  const declared = kit.skillsOf(G, level).map(s => s.id);
  assert.strictEqual(it.skill, skill, `${where}: skill`); assert.ok(declared.includes(it.skill), `${where}: skill is declared for the level`);
  assert.ok(it.key && /^[mwpsx]:/.test(it.key), `${where}: key`);
  assert.strictEqual(it.key[0] === 'm', skill === 'match', `${where}: only matching logs under m:`);
  keysOK(it.prompt, where + ' prompt'); keysOK(it.promptShort, where + ' promptShort'); keysOK(it.hint1, where + ' hint1'); keysOK(it.hint2, where + ' hint2');
  keysOK(it.hint2Replace, where + ' hint2Replace'); keysOK(it.hint3, where + ' hint3'); keysOK(it.hint3Replace, where + ' hint3Replace');
  assert.ok(it.prompt && it.prompt.length, `${where}: has a prompt`);
  if (it.say) {
    assert.ok(ctx.adult, `${where}: a read-aloud question without a grown-up`); assert.ok(ctx.idx > 0, `${where}: read-aloud as the first question`);
    assert.notStrictEqual(skill, 'match', `${where}: matching is never read aloud`);
    keysOK(it.right().parts, where + ' say right'); keysOK(it.wrong().parts, where + ' say again');
    const html = it.board(); assert.ok(html.includes('say-stim') && html.includes(LG.kit.api.esc(it.label)), `${where}: the thing to read is shown`);
    assert.ok(it.hint3Replace.some(p => /^sw_[wpsx]_/.test(p.k)), `${where}: the model says it`);
    return;
  }
  const ids = it.cards.map(c => c.id); assert.strictEqual(new Set(ids).size, ids.length, `${where}: card ids are unique`);
  assert.strictEqual(it.cards.filter(c => c.ok).length, 1, `${where}: exactly one right square`);
  assert.ok(it.cards.find(c => c.id === it.answer).ok, `${where}: answer points at the right square`);
  assert.strictEqual(new Set(it.cards.map(c => c.label)).size, it.cards.length, `${where}: the same word twice on one board`);
  assert.strictEqual(G.check(it, level), undefined, `${where}: game check`);
  it.cards.forEach(c => { keysOK(c.hear, where + ' hear'); keysOK(c.ok ? it.right(c).parts : it.wrong(c).parts, where + ' feedback'); });
  [it.caption, it.hint2Caption, it.hint3Caption].forEach(t => { if (t) assert.ok(CAPS.has(t), `${where}: caption "${t}" is not one of the fixed ones (it must never print the answer)`); });
  const html = G.board(it);
  assert.ok(!/sw-n\b/.test(html), `${where}: no numbers on the squares`); assert.ok(!/\bused\b/.test(html), `${where}: hopped squares are not greyed out`);
  if (it.mode === 'board') {
    assert.strictEqual(it.cards.length, level === 'B' ? 6 : 8, `${where}: a full board`);
    assert.ok(it.cards.filter(c => !c.gone).length >= 3, `${where}: three live choices`);
    assert.ok(it.cards.filter(c => !c.gone && (!c.hop || c.ok)).length >= 3, `${where}: three squares that are not hopped yet (or are the answer)`);
    assert.ok(it.cards.filter(c => !c.hop).length >= 3, `${where}: three un-hopped squares`);
    assert.strictEqual(it.hint2Drop, true, `${where}: step 2 drops a wrong square`); assert.ok(it.hint1 && it.hint1.length, `${where}: step 1 repeats the word`);
    const a = it.cards.find(c => c.ok), snd = skill !== 'match' && D.SOUND[a.label];
    if (snd) eq(it.hint2.map(p => p.k), ['new_sw_sounds'].concat(snd.map(x => 'ph_' + x)), `${where}: step 2 sounds out "${a.label}"`);
    else assert.strictEqual(it.hint2, undefined, `${where}: no sounding out for "${a.label}"`);
    assert.ok(it.hint3.length === 1 && it.hint3[0].t === a.label, `${where}: step 3 says the word`);
    if (!ctx.easy) assert.ok(!it.cards.some(c => c.gone), `${where}: squares only go away in an easier question`);
  }
}

/* a made-up answer log for one level: some words known (first try on two days), some in progress, some that just needed help */
function seasoned(level) {
  const hist = [], sks = kit.skillsOf(G, level).map(s => s.id).filter(s => D.KIND[s] && s !== 'match');
  sks.forEach(sk => D.KIND[sk].pool.forEach(x => {
    const r = Math.random(), q = D.KIND[sk].pre + ':' + x, s = 'sw:' + sk;
    if (r < 0.45) { rec(hist, { q, s, d: 'd1' }); rec(hist, { q, s, d: 'd2' }); } else if (r < 0.65) rec(hist, { q, s, d: 'd2' }); else if (r < 0.75) { rec(hist, { q, s, d: 'd2', ok: false, ft: false, a: 0 }); rec(hist, { q, s, d: 'd2', ft: false, h: 2, w: 1 }); }
  }));
  return shuffle(hist);
}

/* ---- 1. every level, every skill: 320 one-off items each (no round board), with and without a grown-up, easy or not ---- */
let made = 0, says = 0;
for (const level of LEVELS) for (const sk of kit.skillsOf(G, level).map(s => s.id)) {
  for (let i = 0; i < 320; i++) {
    const ctx = { idx: i % 8, recent: [], p: { id: 'x' }, shuffle, pick, rnd, round: {}, history: i % 3 ? seasoned(level) : [], skill: sk, easy: i % 4 === 3, adult: i % 2 === 1 };
    const it = G.make(level, ctx); made++; if (it.say) says++;
    checkItem(it, level, sk, ctx, `${level}/${sk} #${i}`);
  }
}
assert.ok(says > 100, 'read-aloud questions do appear with a grown-up');

/* ---- 2. the lists: same words as before, every one recorded, most frequent first ---- */
const L = D.lists;
eq([L.BW, L.PP, L.PR, L.G1, L.G2, L.G3].map(a => a.length), [10, 40, 52, 41, 46, 41], 'list sizes unchanged');
[L.BW, L.PP, L.PR, L.G1, L.G2, L.G3].forEach(a => {
  a.forEach(w => { assert.ok(w in D.RANK, `"${w}" has a frequency rank`); assert.ok(LG.audioPack['sw_w_' + w.toLowerCase().replace(/'/g, '')], `"${w}" has a recorded clip`); });
  eq(a, a.slice().sort((x, y) => D.RANK[x] - D.RANK[y]), 'a list is in frequency order');
  assert.strictEqual(new Set(a).size, a.length);
});
eq(L.BW.slice(0, 3), ['the', 'a', 'I']); assert.strictEqual(L.PP[0], 'the'); assert.notStrictEqual(L.PP.join(' '), L.PP.slice().sort().join(' '), 'not alphabetical any more');
L.PHR.forEach(x => assert.ok(LG.audioPack['sw_p_' + x.toLowerCase().replace(/[^a-z0-9]+/g, '_')], x)); L.SEN.forEach(x => assert.ok(LG.audioPack['sw_s_' + x.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/_$/, '')], x));
/* a new Kindergarten player meets the eight most frequent pre-primer words first */
eq(D.build('K', Array(8).fill('preprimer'), [], F).board.map(b => b.x).sort(), L.PP.slice(0, 8).sort(), 'teaching order: most frequent first');

/* ---- 3. a board never holds a word twice (audit bug 3: 2,433 of 5,000 Beginner boards, 477 of 5,000 primer boards) ---- */
const uniq = (R, why) => { const xs = R.board.map(b => b.x.toLowerCase()); assert.strictEqual(new Set(xs).size, xs.length, why + ': ' + xs.join(' ')); };
const matchOld = []; L.BW.forEach(x => { rec(matchOld, { q: 'w:' + x, s: 'sw:match', d: 'd1' }); rec(matchOld, { q: 'm:' + x, s: 'sw:match', d: 'd2' }); });
for (let i = 0; i < 5000; i++) {
  const R = D.build('B', ['words10', 'words10', 'match', 'words10', 'words10', 'words10'], i % 2 ? matchOld : seasoned('B'), F); uniq(R, 'Beginner, first words with a matching slot'); assert.strictEqual(R.board.length, 6);
  const R2 = D.build('K', ['primer', 'primer', 'preprimer', 'primer', 'primer', 'primer', 'primer', 'primer'], i % 2 ? [] : seasoned('K'), F); uniq(R2, 'K, primer with a pre-primer slot'); assert.strictEqual(R2.board.length, 8);
}
for (const lv of LEVELS) for (let i = 0; i < 400; i++) { const ss = kit.skillsOf(G, lv).map(s => s.id); uniq(D.build(lv, Array(lv === 'B' ? 6 : 8).fill(0).map(() => pick(ss)), seasoned(lv), { shuffle, rnd, pick, easy: i % 2 === 0 }), 'mixed plan ' + lv); }

/* ---- 4. matching is not "meeting" a word (audit bug 4) ---- */
eq(Object.keys(D.study(matchOld)), [], 'matching answers leave no word met');
{ const R = D.build('B', Array(6).fill('words10'), matchOld, F); assert.ok(R.board.every(b => !b.met), 'after matching only, every first word is still new'); assert.ok(['the', 'a', 'I'].every(x => R.board.some(b => b.x === x)), 'and they start with the most frequent three'); }

/* ---- 5. known = first try on two different days; new words are paced by it (SWH-007/015) ---- */
{
  const hist = []; rec(hist, { q: 'w:the', s: 'sw:words10', d: 'd1' }); rec(hist, { q: 'w:the', s: 'sw:words10', d: 'd1' }); rec(hist, { q: 'w:a', s: 'sw:words10', d: 'd1' }); rec(hist, { q: 'w:a', s: 'sw:words10', d: 'd2' });
  rec(hist, { q: 'w:up', s: 'sw:words10', d: 'd1', ft: false, h: 2 }); rec(hist, { q: 'w:up', s: 'sw:words10', d: 'd2', ft: false, h: 1 });
  const st = D.study(hist); assert.strictEqual(st['w:the'].days.size, 1, 'twice on one day is one day'); assert.strictEqual(st['w:a'].days.size, 2); assert.strictEqual(st['w:up'].days.size, 0, 'hinted answers do not make a word known');
  const six = L.BW.slice(0, 6), day1 = []; six.forEach(x => rec(day1, { q: 'w:' + x, s: 'sw:words10', d: 'd1' }));
  for (let i = 0; i < 200; i++) { const R = D.build('B', Array(6).fill('words10'), day1, F); assert.strictEqual(R.nNew, 0, 'six words in progress: no new word yet'); eq(R.board.map(b => b.x).sort(), six.slice().sort()); assert.ok(R.board.every(b => b.met && !b.known)); }
  const day2 = day1.slice(); six.forEach(x => rec(day2, { q: 'w:' + x, s: 'sw:words10', d: 'd2' }));
  for (let i = 0; i < 200; i++) { const R = D.build('B', Array(6).fill('words10'), day2, F); assert.strictEqual(R.nNew, 3, 'all known: three new words'); assert.ok(['can', 'see', 'my'].every(x => R.board.some(b => b.x === x && !b.met)), 'the next three by frequency'); assert.strictEqual(R.board.filter(b => b.known).length, 3); }
  /* SWH-AC-001: never more than 3 new words once there are enough met words to fill the board */
  for (const lv of ['K', '1', '2', '3']) for (let i = 0; i < 300; i++) {
    const sk = kit.skillsOf(G, lv)[0].id, pool = D.KIND[sk].pool, hist2 = [], nMet = 8 + rnd(10);
    shuffle(pool).slice(0, nMet).forEach(x => { rec(hist2, { q: 'w:' + x, s: 'sw:' + sk, d: 'd1' }); if (rnd(2)) rec(hist2, { q: 'w:' + x, s: 'sw:' + sk, d: 'd2' }); });
    const R = D.build(lv, Array(8).fill(sk), hist2, F), learning = Object.values(D.study(hist2)).filter(r => r.days.size < 2).length;
    assert.ok(R.nNew <= 3, `${lv}: at most 3 new words (got ${R.nNew})`); if (learning >= 6) assert.strictEqual(R.nNew, 0, 'no new word while six are in progress');
    const R3 = D.build(lv, Array(8).fill(sk), hist2, { shuffle, rnd, pick, easy: true }); assert.strictEqual(R3.nNew, 0, 'an easier round brings no new word');
  }
}

/* ---- 6. look-alikes are put on the board together, except in an easier round ---- */
{
  const hist = []; shuffle(L.PR.filter(x => x !== 'was' && x !== 'saw')).slice(0, 15).concat(['saw']).forEach(x => { rec(hist, { q: 'w:' + x, s: 'sw:primer', d: 'd1' }); rec(hist, { q: 'w:' + x, s: 'sw:primer', d: 'd2' }); });
  rec(hist, { q: 'w:was', s: 'sw:primer', d: 'd3', ok: false, ft: false, a: 0 }); rec(hist, { q: 'w:was', s: 'sw:primer', d: 'd3', ft: false, h: 2, w: 1 });
  let both = 0, bothEasy = 0;
  for (let i = 0; i < 300; i++) {
    const xs = D.build('K', Array(8).fill('primer'), hist, F).board.map(b => b.x); assert.ok(xs.includes('was'), 'a word that needed help comes back (SWH-019)'); if (xs.includes('saw')) both++;
    if (D.build('K', Array(8).fill('primer'), hist, { shuffle, rnd, pick, easy: true }).board.some(b => b.x === 'saw')) bothEasy++;
  }
  assert.strictEqual(both, 300, 'was brings saw'); assert.ok(bothEasy < 290, 'not forced in an easier round');
  let mm = 0; for (let i = 0; i < 300; i++) { const xs = D.build('B', Array(6).fill('match'), [], F).board.map(b => b.x); if (['me', 'my', 'we'].filter(x => xs.includes(x)).length >= 2) mm++; }
  assert.ok(mm > 240, 'matching boards hold me/my/we look-alikes (' + mm + ' of 300)');
}

/* ---- 7. whole rounds through the live path (round board, hopping, the answer log) ---- */
function playRound(level, plan, o) {
  const p = { id: 'p' + (o.pid || ++pid) }, total = G.total(level), K = { level, total, skillPlan: plan.slice(), easy: !!o.easy };
  const hist = () => S.db.items.filter(i => i.p === p.id && i.g === 'sw');
  const put = r => S.db.items.push(Object.assign({ p: p.id, d: 'day' + now, g: 'sw', l: level }, r));
  G.round(K, p);
  const out = { K, items: [], fts: [], met: [], pics: [] }; let prevSay = false;
  for (let idx = 0; idx < total; idx++) {
    const ctx = { idx, recent: out.items.slice(-6).map(i => i.key), p, shuffle, pick, rnd, round: K, history: hist(), skill: K.skillPlan[idx], easy: !!o.easy, adult: !!o.adult };
    const it = G.make(level, ctx); assert.strictEqual(G.make(level, ctx), it, 'asking twice for the same place gives the same question');
    checkItem(it, level, K.skillPlan[idx], ctx, `round ${level} #${idx}`);
    if (idx) assert.notStrictEqual(it.key, out.items[idx - 1].key, 'never the same word twice in a row');
    assert.ok(!(it.say && prevSay), 'never two read-aloud questions in a row'); prevSay = !!it.say;
    const base = { s: 'sw:' + it.skill, q: it.key }; out.met.push(ctx.history.filter(i => i.q === it.key).length);
    if (it.say) { put(Object.assign({ ok: true, ft: true, h: 0, say: 1 }, base)); out.fts.push(true); }
    else {
      const first = o.tap ? o.tap(it, idx) : it.answer; let wrongs = 0;
      const api = { K: { item: it }, el: id => ({ classList: { contains: c => c === 'gone' && !!it.cards.find(x => x.id === id).gone } }),
        right: () => { put(Object.assign({ ok: true, ft: !wrongs, h: wrongs ? 1 : 0 }, base, wrongs ? { w: wrongs } : {})); out.fts.push(!wrongs); },
        wrong: (e, fb, extra) => { keysOK(fb.parts, 'wrong feedback'); put(Object.assign({ ok: false, ft: false, a: wrongs }, base, extra)); out.pics.push([extra.pic, it.cards.find(x => x.id === first).label]); wrongs++; } };
      G.tap(first, api); if (first !== it.answer && !it.cards.find(x => x.id === first).gone) { assert.strictEqual(wrongs, 1, 'a hopped or wrong square is still a (wrong) choice'); G.tap(it.answer, api); }
      else if (first !== it.answer) G.tap(it.answer, api);
    }
    out.items.push(it);
  }
  return out;
}
const plans = { B: [Array(6).fill('match'), Array(6).fill('words10'), ['words10', 'words10', 'match', 'words10', 'words10', 'words10']], K: [Array(8).fill('preprimer'), ['primer', 'primer', 'preprimer', 'primer', 'primer', 'primer', 'primer', 'primer']],
  1: [Array(8).fill('first'), ['phrases', 'phrases', 'first', 'phrases', 'phrases', 'phrases', 'phrases', 'phrases']], 2: [Array(8).fill('second'), ['sentences', 'sentences', 'second', 'sentences', 'sentences', 'sentences', 'sentences', 'sentences']],
  3: [Array(8).fill('third'), ['expression', 'expression', 'third', 'expression', 'expression', 'expression', 'expression', 'expression'], Array(8).fill('expression'), ['third', 'expression', 'third', 'expression', 'expression', 'third', 'third', 'expression']] };
/* the old exploit: tap the first square that has no footprints and no marker, never reading (audit bugs 1 and 2) */
const lowest = it => (it.cards.find(c => !c.hop && !c.mk && !c.gone) || it.cards.find(c => !c.gone)).id;
const anyOpen = it => pick(it.cards.filter(c => !c.hop && !c.gone)).id;
let q = 0, ftLow = 0, ftOpen = 0, qOpen = 0, lastOK = 0, lastN = 0, mkAsked = 0, mkRounds = 0, reasks = 0, rounds = 0, pos = {};
for (const level of LEVELS) for (const plan of plans[level]) for (let r = 0; r < 150; r++) {
  S.db.items = []; now = r % 3;
  const a = playRound(level, plan, { tap: lowest }); rounds++;
  a.items.forEach((it, idx) => { if (it.mode !== 'board') return; q++; pos[it.cards.findIndex(c => c.ok)] = 1; if (it.again) reasks++; });
  ftLow += a.items.filter((it, i) => it.mode === 'board' && a.fts[i]).length;
  const last = a.items[a.items.length - 1]; if (last.mode === 'board') { lastN++; if (lowest(last) === last.answer) lastOK++; }
  const b = playRound(level, plan, { tap: anyOpen }); b.items.forEach((it, i) => { if (it.mode === 'board') { qOpen++; if (b.fts[i]) ftOpen++; } });
  a.pics.concat(b.pics).forEach(([pic, label]) => { assert.strictEqual(pic, label, 'a wrong hop is logged as the tapped word (audit bug 5)'); assert.ok(!/^q\d+$/.test(pic)); });
  if (plan.every(s => s === plan[0]) && plan[0] !== 'expression') {   // one skill all round: the marker is picked up, on the way back
    mkRounds++; const mi = a.items.findIndex(it => it.marker); if (mi >= 0) { mkAsked++; assert.ok(mi * 2 >= a.K.total, 'the marker square is left for the second half'); assert.ok(a.items[mi].right(a.items[mi].cards.find(c => c.ok)).parts.some(p => p.k === 'sw_marker')); }
    assert.strictEqual(a.items.filter(it => it.again).length >= 2, true, 'a full round goes back to two hopped squares');
  }
  if (level === '3') { assert.strictEqual(a.K.sw.board.length, 8, '3rd grade: the board is full whatever the plan (audit bug 6)'); a.items.forEach(it => { if (it.mode === 'board') assert.strictEqual(it.cards.length, 8); }); }
}
assert.ok(ftLow / q < 0.5, `"lowest open square" must not score well: ${(100 * ftLow / q).toFixed(0)}% first try`);
assert.ok(ftOpen / qOpen < 0.45, `"any square without feet" must not score well: ${(100 * ftOpen / qOpen).toFixed(0)}%`);
assert.ok(lastOK / lastN < 0.6, `the last question is not a free one: ${(100 * lastOK / lastN).toFixed(0)}%`);
assert.ok(Object.keys(pos).length >= 8, 'the answer turns up on every square'); assert.ok(mkAsked / mkRounds > 0.95, 'the marker is picked up in (nearly) every round');
/* the order is random: over many rounds the first three answers are not the first three squares */
{ let path = 0; for (let r = 0; r < 300; r++) { S.db.items = []; const a = playRound('B', Array(6).fill('words10'), {}); if (a.items.slice(0, 3).every((it, i) => it.cards.findIndex(c => c.ok) === i)) path++; } assert.ok(path < 30, 'squares are not asked along the path (' + path + ' of 300)'); }

/* ---- 8. a word that needed help comes back two questions later in the same round (SWH-019, FB-009) ---- */
for (let r = 0; r < 200; r++) {
  S.db.items = []; const lv = r % 2 ? 'K' : 'B', a = playRound(lv, lv === 'K' ? plans.K[0] : plans.B[1], { tap: (it, idx) => (idx === 0 ? it.cards.find(c => !c.ok).id : it.answer) });
  assert.strictEqual(a.items[2].key, a.items[0].key, 'missed on question 1: asked again on question 3'); assert.ok(a.items[2].again && a.items[2].cards.find(c => c.ok).hop);
}

/* ---- 9. with a grown-up: about one question in three is read aloud, never first, never twice running, never matching, only met words ---- */
{
  let n = 0, sy = 0, kinds = {}, clues = { snd: 0, first: 0, word: 0, none: 0 };
  for (const level of LEVELS) for (const plan of plans[level]) for (let r = 0; r < 120; r++) {
    S.db.items = []; now = 0; const id = ++pid;
    for (let d = 0; d < 3; d++) {   // three days of play by the same player
      now = d; const a = playRound(level, plan, { adult: true, pid: id });
      if (d < 2 || plan.includes('match')) continue;
      a.items.forEach((it, idx) => {
        n++; if (!it.say) return; sy++; kinds[it.mode + ':' + it.skill] = 1;
        if (it.mode !== 'read') return;
        if (/^w:/.test(it.key)) {
          const w = it.label;
          assert.ok(a.met[idx] > 0, `"${w}" is read aloud only after it has been met`);
          if (D.sound(w)) { clues.snd++; eq(it.hint2Replace.map(p => p.k), ['new_sw_sounds'].concat(D.SOUND[w].map(x => 'ph_' + x))); }
          else if (D.firstSound(w)) { clues.first++; eq(it.hint2Replace.map(p => p.k), ['fb_starts', D.firstSound(w).k]); }
          else { clues.none++; assert.ok(!it.hint2Replace); }
        } else { clues.word++; assert.strictEqual(it.hint2Replace[0].t.toLowerCase(), it.label.split(' ')[0].toLowerCase(), 'a phrase gets its first word as the clue'); }
        assert.strictEqual(it.hint3Replace[0].t, it.label, 'the model is the recorded word');
      });
    }
  }
  assert.ok(sy / n > 0.2 && sy / n < 0.4, `about one in three read aloud with a grown-up: ${(100 * sy / n).toFixed(0)}%`);
  ['read:words10', 'read:preprimer', 'read:primer', 'read:first', 'read:phrases', 'read:second', 'read:sentences', 'read:third', 'readx:expression'].forEach(k => assert.ok(kinds[k], 'read-aloud happens for ' + k));
  assert.ok(clues.snd && clues.first && clues.word, 'all clue kinds are used');
}

/* ---- 10. an easier question (FB-010 / LVL-009): fewer squares, look-alikes of the answer go first, still three open ---- */
{ let gone = 0, n = 0; for (let r = 0; r < 200; r++) { S.db.items = []; const a = playRound(r % 2 ? 'K' : 'B', plans[r % 2 ? 'K' : 'B'][1], { easy: true }); a.items.forEach(it => { n++; gone += it.cards.filter(c => c.gone).length; assert.ok(!it.cards.find(c => c.ok).gone); }); } assert.ok(gone / n >= 1.5, 'easier questions drop squares'); }

/* ---- 11. every new line is used, and nothing else is new ---- */
Object.keys(NEW).forEach(k => { assert.ok(/^new_sw_/.test(k)); assert.ok(usedKeys.has(k), k + ' is listed but never spoken'); assert.ok(!/\b(buh|puh|tuh|duh|kuh|guh)\b|\//i.test(NEW[k]), 'no bare speech sound in a new line'); });
[...usedKeys].filter(k => !LG.audioPack[k]).forEach(k => assert.ok(k in NEW, k));

console.log(`sw: ${made} one-off items, ${rounds * 2} simulated rounds; "lowest open square" ${(100 * ftLow / q).toFixed(0)}% first try, "any open square" ${(100 * ftOpen / qOpen).toFixed(0)}%, last question ${(100 * lastOK / lastN).toFixed(0)}%; ${(reasks / rounds).toFixed(1)} re-asks a round`);
console.log('sw checks passed');
