/* Silly Sentences: generated items for every level and skill, plus one check per December 2026 fix.  node tools/t-ss.js */
const assert = require('assert'), fs = require('fs'), path = require('path');
const h = require('./harness')(), { LG, S, kit } = h;
const G = kit.games.ss, PACK = LG.audioPack, NEW = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'ss.json'), 'utf8'));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[rnd(a.length)];
const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' });
const N = 400, usedNew = new Set();
const keyOk = (k, where) => { assert.ok(k && (PACK[k] || NEW[k]), `clip key "${k}" (${where}) is neither recorded nor listed in new-clips/ss.json`); if (NEW[k]) usedNew.add(k); };
const keysOf = (parts, where) => (parts || []).forEach(x => { assert.ok(x && typeof x.t === 'string' && x.t.length, `spoken part without words (${where})`); keyOk(x.k, where); });
const wordsOf = t => t.replace(/[.,!?]/g, '').trim().split(/\s+/);
const ks = parts => (parts || []).map(x => x.k).join(' ');
const fromId = id => { const [a, pp, b, n, adj, tm, f] = id.split('|'); return { a, p: pp, b, n: +n, adj, tm, f: f || '' }; };
const READING = ['ss_r3', 'ss_r6', 'ss_t4'];
const W = G.__words, K_WORDS = new Set(W.K_SIGHT.concat(W.K_NOUN, W.K_OBJ.on, W.K_OBJ.in));
const CVC = /^[bcdfghjklmnprstvwxyz][aeiou][bcdfghjklmnprstvwxyz]$/;
W.K_NOUN.concat(W.K_OBJ.on, W.K_OBJ.in).forEach(w => assert.ok(CVC.test(w), `Kindergarten word "${w}" is a consonant-vowel-consonant word`));

const seen = {};   // facts gathered over all generated items
const note = (k, v) => { (seen[k] = seen[k] || new Set()).add(v); };
let made = 0, sayMade = 0;

function checkPlain(level, sk, it, ctx) {
  const where = `${level}/${sk} ${it.key}`;
  assert.ok(Array.isArray(it.cards) && it.cards.length >= 3, 'has cards: ' + where);
  assert.strictEqual(new Set(it.cards.map(c => String(c.id))).size, it.cards.length, 'card ids are unique: ' + where);
  assert.strictEqual(it.cards.filter(c => c.ok).length, 1, 'exactly one right card: ' + where);
  assert.strictEqual(String(it.cards.find(c => c.ok).id), String(it.answer), 'answer points at the right card: ' + where);
  assert.strictEqual(G.check(it), '', 'game check: ' + where);
  assert.strictEqual(it.cards.length, level === 'K' ? (ctx.easy ? 3 : 4) : 3, 'number of choices: ' + where);
  it.cards.forEach(c => { assert.ok(c.html && !/undefined|NaN/.test(c.html), 'picture drawn: ' + where + ' ' + c.id); assert.ok(!c.hear, 'no speaker that reads a picture out: ' + where); });
  if (it.scene) assert.ok(!/undefined|NaN/.test(it.scene), 'scene drawn: ' + where);
  // spoken lines
  ['prompt', 'promptShort', 'hint1', 'hint2', 'hint2Replace', 'hint3', 'hint3Replace'].forEach(f => keysOf(it[f], where + ' ' + f));
  (it.extraKeys || []).forEach(k => keyOk(k, where + ' extraKeys'));
  const r = it.right(it.cards.find(c => c.ok)); assert.ok(r.caption, 'right caption'); keysOf(r.parts, where + ' right');
  it.cards.filter(c => !c.ok).forEach(c => { const w = it.wrong(c); assert.ok(w.caption, 'wrong caption'); keysOf(w.parts, where + ' wrong'); });
  assert.ok(/^[A-Z]/.test(it.read.text) && /[.!?]$/.test(it.read.text), 'capital letter and end mark: ' + it.read.text);
  // step 2 is a clue: one wrong picture can go, and what Pip says is less than the whole sentence
  assert.strictEqual(it.hint2Drop, true, 'step 2 drops a wrong choice: ' + where);
  assert.ok(!it.hint2Replace, 'no step-2 line that replaces the clue: ' + where);
  if (it.hint2 && sk !== 'comp') {
    const full = ks(it.read.parts).split(' ');
    assert.ok(it.hint2.length && it.hint2.length < full.length, 'the clue is only part of the sentence: ' + where);
    if (it.spec) assert.ok(it.hint2.length <= 2 && it.hint2.map(x => x.t.split(' ').length).reduce((a, b) => a + b, 0) <= 4, 'the clue is one small part (who, where, or what): ' + ks(it.hint2));
  }
  assert.ok(!/wiggle|glow/i.test((it.hint2Caption || '') + (it.hint1Caption || '')), 'no caption relies on a glow: ' + where);

  if (level === 'B') {
    // Pip reads the sentence: the prompt is the sentence itself, and no line says she read it
    assert.strictEqual(ks(it.prompt), ks(it.read.parts), 'Beginner: Pip reads the sentence aloud');
    for (let i = 0; i < 12; i++) {
      assert.ok(!it.right(it.cards.find(c => c.ok)).parts.some(x => READING.includes(x.k)), 'Beginner praise never says she read it');
      it.cards.filter(c => !c.ok).forEach(c => assert.ok(!it.wrong(c).parts.some(x => READING.includes(x.k)), 'Beginner feedback never says "read it"'));
    }
    const s = it.spec; assert.ok(['on', 'in'].includes(s.p) && !s.adj && s.n === 1 && !s.tm, 'Beginner sentence is plain on / in');
    const kinds = it.cards.filter(c => !c.ok).map(c => { const x = fromId(c.id); return x.a !== s.a ? 'who' : 'where'; });
    assert.ok(kinds.every(k => k === (sk === 'b_who' ? 'who' : 'where')), `${sk}: the wrong pictures change only ${sk === 'b_who' ? 'the animal' : 'the place'}`);
  } else {
    // silent first: the prompt does not read the sentence; Pip reads it only as the first hint
    if (sk === 'comp') assert.ok(!it.prompt.concat(it.hint2).some(x => x.k === 'name_' + it.answer), 'who/where: the spoken question does not name the answer: ' + where);
    else assert.ok(!it.prompt.some(x => /^name_/.test(x.k)), 'silent level: the prompt does not read the sentence: ' + where);
  }
  if (level === 'K') {
    const ws = wordsOf(it.read.text);
    assert.ok(ws.length >= 4 && ws.length <= 5, `Kindergarten sentence has 4 or 5 words: "${it.read.text}"`);
    ws.forEach(w => assert.ok(K_WORDS.has(w.toLowerCase()), `Kindergarten word "${w}" in "${it.read.text}" is decodable or a sight word`));
    ws.forEach(w => assert.ok(PACK['name_' + w.toLowerCase()] || PACK['sw_w_' + w.toLowerCase()], `"${w}" has a recorded clip`));
    assert.strictEqual(it.prompt.length, 1); assert.strictEqual(it.prompt[0].k, 'ss_read');
    assert.strictEqual(it.hint1[0].k, 'ss_letme'); assert.strictEqual(ks(it.hint1.slice(1)), ks(it.read.parts), 'step 1: "Let me read it with you" + the sentence');
    assert.strictEqual(it.caption, it.read.text);
    note('K-len-' + sk, ws.length);
    // first-letter look-alikes among the wrong pictures (not when easing off)
    const s = it.spec, alike = it.cards.filter(c => !c.ok).filter(c => { const x = fromId(c.id); return (x.a !== s.a && x.a[0] === s.a[0]) || (x.b !== s.b && x.b && x.b[0] === s.b[0]); }).length;
    const twin = (w, pool) => pool.some(y => y !== w && y[0] === w[0]);
    const can = sk === 'k_big' ? twin(s.a, W.K_NOUN.concat(W.LOOK_AN, W.LOOK_TH)) : sk === 'k_has' ? twin(s.a, W.K_AN.concat(W.LOOK_AN)) || twin(s.b, W.K_HAS.concat(W.LOOK_TH)) : twin(s.b, it.cards.some(c => fromId(c.id).p !== s.p) ? W.K_OBJ.on.filter(x => W.K_OBJ.in.includes(x)) : W.K_OBJ[s.p]);
    // four pictures are a two-by-two set: every animal, thing, size and place in them is seen exactly twice (or, for four things, once)
    if (!ctx.easy) { const xs = it.cards.map(c => fromId(c.id)); ['a', 'p', 'b', 'adj'].forEach(f => { const n = {}; xs.forEach(x => { n[x[f]] = (n[x[f]] || 0) + 1; }); assert.ok(Object.values(n).every(v => v === xs.filter(x => x[f] === s[f]).length), `no odd one out in ${f}: ${it.cards.map(c => c.id).join(' ; ')}`); }); }
    if (!ctx.easy && can) assert.ok(alike >= 1, `a wrong picture shares the first letter (${it.key}: ${it.cards.map(c => c.id).join(' ; ')})`);
    if (ctx.easy && sk !== 'k_where') assert.strictEqual(alike, 0, 'easing off: no look-alike first letters: ' + where);
    note('K-twin-' + sk + (ctx.easy ? '-easy' : ''), can ? 'y' : 'n'); if (!ctx.easy) { seen.twinN = (seen.twinN || 0) + 1; seen.twinY = (seen.twinY || 0) + (alike ? 1 : 0); }
    note('K-alike-' + sk + (ctx.easy ? '-easy' : ''), alike > 0);
  }
  if (sk === 'comp') {
    assert.ok(!it.scene, 'who/where: the picture of the sentence is not shown');
    assert.ok(!G.board(it).includes('ss-bigscene'), 'who/where: no scene on the board');
    it.cards.forEach(c => assert.ok(!c.html.includes('class="scene'), 'who/where choices are single pictures'));
    if (!ctx.easy) { const s = it.spec, other = it.answer === s.a ? s.b : s.a; assert.ok(it.cards.some(c => c.id === other), 'who/where: the other thing in the sentence is a choice'); }
    note('comp-' + (/\|who$/.test(it.key) ? 'who' : 'where'), true);
  }
  if (sk === 'joined') {
    const [s1, s2] = it.pair.map(x => [x.a, x.p, x.b, x.n, x.adj, x.tm, x.f].join('|'));
    const truth = it.cards.filter(c => { const [x, y] = c.id.slice(2).split('#'); return (x === s1 && y === s2) || (x === s2 && y === s1); });
    assert.strictEqual(truth.length, 1, 'joined sentence: exactly one picture is true (no left/right swap offered)');
    assert.ok(truth[0].ok);
    assert.ok(wordsOf(it.read.text).length >= 8 && wordsOf(it.read.text).length <= 16, `joined sentence has 8 to 16 words: "${it.read.text}"`);
    assert.ok(!/left|right/i.test(it.wrong(it.cards.find(c => !c.ok)).caption), 'joined feedback does not talk about left and right');
  }
  if (sk === 'plural') {
    const s = it.spec; note('plural-n', s.n); assert.ok(s.n === 2 || s.n === 3);
    assert.ok(new RegExp('^(' + ['At night ', 'In the morning ', 'On a rainy day ', ''].join('|') + ')?' + (s.n === 2 ? 'two' : 'three'), 'i').test(it.read.text), 'plural sentence names its number: ' + it.read.text);
    assert.ok(it.cards.some(c => !c.ok && fromId(c.id).n === (s.n === 2 ? 3 : 2)), 'plural: the other number (two / three) is one of the wrong pictures');
  }
  if (sk === 'cloze') {
    assert.ok(!it.hint1, 'word choice: step 1 repeats the question and does not read the missing word');
    assert.ok(!it.caption.includes(' ' + it.cards.find(c => c.ok).label + ' the'), 'word choice: the caption keeps the blank');
  }
}
function checkSay(level, sk, it, ctx) {
  const where = `${level}/${sk} ${it.key}`;
  assert.ok(ctx.adult, 'a read-aloud question only when a grown-up is alongside: ' + where);
  assert.notStrictEqual(level, 'B', 'no read-aloud question at Beginner');
  assert.ok(ctx.idx > 0, 'never the first question of a round');
  assert.ok(/^R\|/.test(it.key) && it.answer === 'say_yes' && it.say === true);
  const board = it.board(); assert.ok(board.includes('say-stim') && board.includes(it.read.text), 'the sentence is shown big');
  assert.ok(!/\b(she|her)\b/i.test(board), 'the grown-up line has no she/her');
  ['prompt', 'hint1', 'hint2Replace', 'hint3Replace'].forEach(f => keysOf(it[f], where + ' ' + f));
  keysOf(it.fb.right.parts, where + ' right'); keysOf(it.fb.again.parts, where + ' again'); (it.extraKeys || []).forEach(k => keyOk(k, where));
  assert.strictEqual(it.prompt[0].k, 'new_ss_aloud');
  const full = ks(it.read.parts), clue = ks(it.hint2Replace.slice(1));
  assert.strictEqual(it.hint2Replace[0].k, 'ss_letme'); assert.ok(clue.length && full.startsWith(clue) && clue.length < full.length, 'clue: Pip reads the first part only: ' + where);
  assert.strictEqual(ks(it.hint3Replace), full + ' sw_echo', 'model: Pip reads the sentence, then "Say it with me!"');
  if (level === 'K') { const ws = wordsOf(it.read.text); assert.ok(ws.length >= 4 && ws.length <= 5); ws.forEach(w => assert.ok(K_WORDS.has(w.toLowerCase()), `read-aloud word "${w}"`)); }
}

for (const level of kit.LV) {
  const skills = kit.skillsOf(G, level); assert.ok(skills && skills.length, `ss ${level} declares skills`);
  const total = G.total(level, p);
  for (const sk of skills.map(s => s.id)) for (const easy of [false, true]) for (const adult of [false, true]) {
    const round = { item: null }; let recent = [], says = 0, prevSay = false;
    for (let i = 0; i < N; i++) {
      const idx = i % total; if (idx === 0) { recent = []; round.item = null; prevSay = false; }
      const ctx = { idx, recent, p, shuffle, pick, rnd, round, history: [], skill: sk, easy, adult };
      const it = G.make(level, ctx); made++;
      assert.strictEqual(it.skill, sk, `item carries the requested skill (${level}/${sk})`);
      assert.ok(skills.some(s => s.id === it.skill), 'skill is declared for the level');
      assert.ok(it.key && typeof it.target === 'string' && it.caption, 'key, target, caption');
      if (it.say) { checkSay(level, sk, it, ctx); says++; sayMade++; assert.ok(!prevSay, 'never two read-aloud questions in a row'); }
      else checkPlain(level, sk, it, ctx);
      if (!adult) assert.ok(!it.say, 'no say item without a grown-up');
      prevSay = !!it.say; round.item = it; recent.push(it.key); if (recent.length > 6) recent.shift();
    }
    if (adult && level !== 'B') assert.ok(says / N > 0.2 && says / N < 0.42, `read-aloud is about one question in three (${level}/${sk}: ${(says / N).toFixed(2)})`);
    else assert.strictEqual(says, 0);
  }
}
// what the runs must have covered
assert.deepStrictEqual([...seen['plural-n']].sort(), [2, 3], 'plural targets are both "two" and "three"');
assert.deepStrictEqual([...seen['K-len-k_big']], [4]); assert.deepStrictEqual([...seen['K-len-k_has']], [5]); assert.deepStrictEqual([...seen['K-len-k_where']], [5]);
assert.ok(seen['K-alike-k_where'].has(true), 'on / in sentences also get same-first-letter pictures (bed / box / bus)');
assert.ok(seen.twinY / seen.twinN > 0.75, `most Kindergarten questions have a same-first-letter wrong picture (${(seen.twinY / seen.twinN).toFixed(2)})`);
assert.ok(seen['comp-who'] && seen['comp-where']);
// with no skill asked for, the first skill of the level is used
['B', 'K', '1', '2', '3'].forEach(lv => { const it = G.make(lv, { idx: 0, recent: [], p, shuffle, pick, rnd, round: {}, history: [], skill: null, easy: false, adult: false }); assert.strictEqual(it.skill, kit.skillsOf(G, lv)[0].id); });

// praise in a running round: "great reading" only when she read it herself (no hint yet)
p.settings.withAdult = false; kit.start('ss', 'K');
const st = kit.state; assert.ok(st && st.item && !st.item.say, 'a Kindergarten round is running');
const okCard = st.item.cards.find(c => c.ok); let sawReading = false;
st.maxHint = 0; for (let i = 0; i < 200; i++) if (st.item.right(okCard).parts.some(x => READING.includes(x.k))) sawReading = true;
assert.ok(sawReading, 'reading praise is used when she read the sentence herself');
st.maxHint = 1; for (let i = 0; i < 200; i++) assert.ok(!st.item.right(okCard).parts.some(x => READING.includes(x.k)), 'no "great reading" after Pip read the sentence as a hint');
// read-aloud praise: reading praise unless Pip read part of it first
const sayIt = (() => { for (let i = 0; i < 500; i++) { const it = G.make('K', { idx: 1, recent: [], p, shuffle, pick, rnd, round: {}, history: [], skill: 'k_has', easy: false, adult: true }); if (it.say) return it; } })();
assert.ok(sayIt, 'a read-aloud item was made');
st.maxHint = 0; for (let i = 0; i < 50; i++) assert.ok(READING.includes(sayIt.fb.right.parts[0].k));
st.maxHint = 2; for (let i = 0; i < 50; i++) assert.ok(!READING.includes(sayIt.fb.right.parts[0].k));
kit.stop();

// every line in new-clips/ss.json is used, and the shared rule still holds: each level can be planned
Object.keys(NEW).forEach(k => { assert.ok(/^new_ss_/.test(k)); assert.ok(usedNew.has(k), `new line ${k} is used`); });
kit.LV.forEach(lv => { const pl = kit.planSkills(p, 'ss', G, lv, G.total(lv, p)); assert.strictEqual(pl.plan.length, G.total(lv, p), `ss ${lv} can be planned`); });
console.log(`ss: ${made} items checked (${sayMade} read-aloud), ${Object.keys(NEW).length} new line(s)`);
console.log('ss checks passed');
