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
  // step 2 is a clue: one wrong picture can go, and what Ollie says is less than the whole sentence
  assert.strictEqual(it.hint2Drop, true, 'step 2 drops a wrong choice: ' + where);
  assert.ok(!it.hint2Replace, 'no step-2 line that replaces the clue: ' + where);
  if (it.hint2 && sk !== 'comp') {
    const full = ks(it.read.parts).split(' ');
    assert.ok(it.hint2.length && it.hint2.length < full.length, 'the clue is only part of the sentence: ' + where);
    if (it.spec) assert.ok(it.hint2.length <= 2 && it.hint2.map(x => x.t.split(' ').length).reduce((a, b) => a + b, 0) <= 4, 'the clue is one small part (who, where, or what): ' + ks(it.hint2));
  }
  assert.ok(!/wiggle|glow/i.test((it.hint2Caption || '') + (it.hint1Caption || '')), 'no caption relies on a glow: ' + where);

  if (level === 'B') {
    // Ollie reads the sentence: the prompt is the sentence itself, and no line says she read it
    assert.strictEqual(ks(it.prompt), ks(it.read.parts), 'Beginner: Ollie reads the sentence aloud');
    for (let i = 0; i < 12; i++) {
      assert.ok(!it.right(it.cards.find(c => c.ok)).parts.some(x => READING.includes(x.k)), 'Beginner praise never says she read it');
      it.cards.filter(c => !c.ok).forEach(c => assert.ok(!it.wrong(c).parts.some(x => READING.includes(x.k)), 'Beginner feedback never says "read it"'));
    }
    const s = it.spec; assert.ok(['on', 'in'].includes(s.p) && !s.adj && s.n === 1 && !s.tm, 'Beginner sentence is plain on / in');
    const kinds = it.cards.filter(c => !c.ok).map(c => { const x = fromId(c.id); return x.a !== s.a ? 'who' : 'where'; });
    assert.ok(kinds.every(k => k === (sk === 'b_who' ? 'who' : 'where')), `${sk}: the wrong pictures change only ${sk === 'b_who' ? 'the animal' : 'the place'}`);
  } else {
    // silent first: the prompt does not read the sentence; Ollie reads it only as the first hint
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
  assert.strictEqual(it.hint2Replace[0].k, 'ss_letme'); assert.ok(clue.length && full.startsWith(clue) && clue.length < full.length, 'clue: Ollie reads the first part only: ' + where);
  assert.strictEqual(ks(it.hint3Replace), full + ' sw_echo', 'model: Ollie reads the sentence, then "Say it with me!"');
  if (level === 'K') { const ws = wordsOf(it.read.text); assert.ok(ws.length >= 4 && ws.length <= 5); ws.forEach(w => assert.ok(K_WORDS.has(w.toLowerCase()), `read-aloud word "${w}"`)); }
}

/* ---------- card piles: a sentence she builds, then one scored question about it ---------- */
const BD = G.__build, FIELDS = ['a', 'act', 'p', 'b', 'adj', 'tm'];
const specOf = id => { const [a, act, pp, b, adj, tm] = String(id).split('|'); return { a, act, p: pp, b, adj, tm }; };
// QA-1 (2026-12-07, see QA_LEDGER.md): an animal IN an open thing (box, cup, can, net) is drawn INSIDE it, never behind it.
// The whole thing with its opening painted dark is the back layer, then the animal, then only the front of the thing on top.
// With I (the places from BD.inside) the animal also fits the opening, its feet are at or below the near edge, and most of it shows above.
const layers = html => [...html.matchAll(/<span class="(sc-i[^"]*)" style="([^"]*)"/g)].map(m => { const st = {}; m[2].replace(/(?:^|;)([a-z-]+):(-?[0-9.]+)/g, (x, k, v) => { st[k] = +v; }); return { cls: m[1], l: st.left, t: st.top, w: st.width, h: st.height, z: st['z-index'] }; });
const insideErr = (html, I) => {
  const L = layers(html), bi = L.findIndex(x => /sc-back/.test(x.cls)), fi = L.findIndex(x => /sc-front/.test(x.cls)), wi = L.findIndex(x => !/sc-back|sc-front|ss-fx/.test(x.cls));
  if (bi < 0 || fi < 0 || wi < 0) return 'needs a back layer, the animal and a front layer';
  const K = L[bi], F = L[fi], W = L[wi];
  if (!(bi < wi && wi < fi && K.z < W.z && W.z < F.z)) return 'the order must be back, animal, front';
  if (K.l !== F.l || K.t !== F.t || K.w !== F.w || K.h !== F.h) return 'the two layers of the thing must sit exactly on each other';
  if (!I) return '';
  if (W.l < I.x0 - 0.6 || W.l + W.w > I.x1 + 0.6) return 'the animal is wider than the opening';
  if (W.t + W.h < I.rim - 0.11) return 'the feet are above the near edge (it floats over the thing)';
  if (W.t + W.h * 0.5 > I.rim) return 'less than half of the animal shows above the near edge';
  return '';
};
const drawn = (html, where) => { assert.ok(typeof html === 'string' && html.length > 40 && !/undefined|NaN|null/.test(html), 'picture drawn: ' + where); html.split('<span class="scene').filter(x => /sc-back|sc-front/.test(x)).forEach(x => assert.strictEqual(insideErr(x), '', 'picture of IN: ' + where)); };
const BUILD_LEVEL = { b_who: 'B', b_where: 'B', k_where: 'K', comp: '1', time: '2' };
assert.deepStrictEqual(Object.keys(BD.Q).sort(), Object.keys(BUILD_LEVEL).sort(), 'the skills that get a build question');
let buildMade = 0, comboMade = 0;
function checkBuild(level, sk, it, ctx) {
  const where = `${level}/${sk} ${it.key}`, P = it.pile, st = P.state();
  assert.ok(BD.Q[sk] && BUILD_LEVEL[sk] === level, 'a build question only for a skill it can test: ' + where);
  assert.ok(!ctx.check, 'no build question in a warm-up check');
  assert.ok(ctx.idx > 0, 'a build question is never the first question of a round');
  assert.ok(/^B\|/.test(it.key) && it.build === true && !it.say && BD.Q[sk].includes(it.kind), 'build item: ' + where);
  assert.strictEqual(st.phase, 1); assert.strictEqual(it.cards.length, 0, 'nothing to answer while she is choosing');
  // the piles: Who, Did What, Where; from 2nd grade also Describing Word and When
  assert.strictEqual(P.shown.join(), ['who', 'act', 'where'].concat(level === '2' || level === '3' ? ['adj', 'when'] : []).join(), 'piles: ' + where);
  assert.strictEqual(P.need.join(), ['who', 'act', 'where'].concat(it.kind === 'when' ? ['when'] : []).join(), 'piles she must choose from: ' + where);
  assert.strictEqual(P.askRead, !!ctx.adult && level !== 'B', 'she is asked to read it aloud only with a grown-up, from Kindergarten: ' + where);
  ['who', 'act', 'where'].forEach(k => { assert.strictEqual(P.piles[k].length, 3, `three ${k} cards`); assert.strictEqual(new Set(P.piles[k]).size, 3, `${k} cards are different`); });
  const board = it.board(); drawn(board, where + ' piles');
  const count = re => (board.match(re) || []).length, nCards = P.shown.reduce((n, k) => n + P.piles[k].length, 0);
  assert.strictEqual(count(/class="ss-pile /g), P.shown.length, 'one column per pile');
  assert.strictEqual(count(/data-act="ss-pick"/g), nCards, 'every pile card can be picked');
  assert.strictEqual(count(/data-act="ss-hear"/g), nCards, 'every pile card has a speaker');
  assert.ok(board.includes('data-act="ss-spin"') && board.includes('data-act="ss-go"'), 'spin and check buttons');
  assert.ok(!board.includes('data-act="k-card"'), 'pile cards are free choices, not answers');
  if (level === 'B') assert.ok(!board.includes('ss-lab'), 'Beginner pile cards are pictures, with no word to read');
  P.shown.forEach(k => P.piles[k].forEach(id => { const cd = P.cardOf(k, id); drawn(cd.html, where + ' ' + k + ' ' + id); assert.ok(cd.hear.length && cd.label, 'card speaks'); keysOf(cd.hear, where + ' card ' + id); }));
  ['prompt', 'promptShort', 'hint2Replace', 'hint3Replace'].forEach(f => { assert.ok(it[f] && it[f].length, f + ' while choosing'); keysOf(it[f], where + ' ' + f); });
  assert.ok(!it.hint2Drop && !it.hint2 && !it.hint3, 'while choosing, a hint only says what to do');
  it.extraKeys.forEach(k => keyOk(k, where + ' extraKeys'));
  assert.ok(/^Built a silly sentence/.test(it.desc), 'desc before the sentence exists');
  // every sentence she can make from these piles
  const combos = P.combos();
  assert.strictEqual(combos.length, 27 * (P.shown.length === 5 ? 3 * (it.kind === 'when' ? 3 : 4) : 1), 'every combination is listed');
  assert.strictEqual(new Set(combos.map(s => FIELDS.map(f => s[f]).join('|'))).size, combos.length);
  combos.forEach(s => {
    assert.ok(BD.drawable(s) && BD.canDo(s.act, s.p), `can be drawn: ${JSON.stringify(s)}`);
    const B = BD.built(s);
    assert.ok(/^[A-Z]/.test(B.text) && /\.$/.test(B.text) && B.text.includes(' is '), 'capital letter and end mark: ' + B.text);
    assert.strictEqual(B.words.length, B.parts.length, 'one word group per spoken part'); keysOf(B.parts, where + ' sentence');
    assert.strictEqual(B.words.join(' ') + '.', B.text);
    assert.ok(!/\b(she|her)\b/i.test(B.text));
  });
  combos.forEach(s => {
    comboMade++;
    const pic = BD.scene(s, { live: true }); drawn(pic, where + ' scene'); assert.ok(pic.includes('ss-live') && pic.includes('ss-a-' + s.act) && pic.includes('ss-fx-' + s.act), 'the picture shows the action, moving and still');
    const Q = P.ask(s), id0 = FIELDS.map(f => s[f]).join('|');
    assert.strictEqual(Q.cards.length, 3, 'three pictures to choose from');
    assert.strictEqual(new Set(Q.cards.map(c => c.id)).size, 3, 'card ids are unique: ' + where);
    assert.strictEqual(Q.cards.filter(c => c.ok).length, 1, 'exactly one right picture'); assert.strictEqual(Q.cards.find(c => c.ok).id, id0); assert.strictEqual(Q.answer, id0);
    Q.cards.forEach(c => { drawn(c.html, where + ' answer ' + c.id); assert.ok(!c.hear && !c.html.includes('ss-live'), 'answer pictures have no speaker and do not move'); assert.ok(BD.drawable(specOf(c.id)), 'answer picture can be drawn: ' + c.id); });
    Q.cards.filter(c => !c.ok).forEach(c => {
      const x = specOf(c.id), diff = FIELDS.filter(f => x[f] !== s[f]);
      assert.strictEqual(diff.length, 1, `a wrong picture differs in one thing (${id0} / ${c.id})`);
      assert.ok((it.kind === 'who' ? ['a'] : it.kind === 'where' ? ['p', 'b'] : ['tm']).includes(diff[0]), `${it.kind} question: the wrong picture changes ${diff[0]}`);
      const w = Q.wrong(c); assert.ok(w.caption && !w.caption.includes(B(s).text)); keysOf(w.parts, where + ' wrong');
    });
    const r = Q.right(Q.cards.find(c => c.ok)); assert.ok(r.caption); keysOf(r.parts, where + ' right'); assert.ok(!r.parts.some(x => READING.includes(x.k)), 'no "great reading": Ollie read it');
    keysOf(Q.prompt, where + ' question'); keysOf(Q.hint2, where + ' clue'); keysOf(Q.hint3, where + ' model');
    // the question and its clue caption never print the answer
    const ans = it.kind === 'who' ? s.a : it.kind === 'where' ? s.b : null;
    if (ans) { assert.ok(!new RegExp('\\b' + ans + '\\b').test(Q.caption), 'the question does not print the answer: ' + Q.caption); assert.ok(!Q.prompt.some(x => x.k === 'name_' + ans), 'the spoken question does not say the answer'); }
    assert.ok(!/night|morning|rain/i.test(Q.caption + Q.hint2Caption) && !new RegExp('\\b(' + s.a + '|' + s.b + ')\\b').test(Q.hint2Caption), 'the clue caption does not print the answer');
    note('build-kind-' + sk, it.kind); note('build-act', s.act); note('build-prep-' + level, s.p);
  });
  function B(s) { return BD.built(s); }
  buildMade++;
}

for (const level of kit.LV) {
  const skills = kit.skillsOf(G, level); assert.ok(skills && skills.length, `ss ${level} declares skills`);
  const total = G.total(level, p);
  for (const sk of skills.map(s => s.id)) for (const easy of [false, true]) for (const adult of [false, true]) for (const check of [false, true]) {
    const round = { item: null }; let recent = [], says = 0, builds = 0, inRound = 0, prevSay = false, prevBuild = false;
    for (let i = 0; i < N; i++) {
      const idx = i % total; if (idx === 0) { recent = []; round.item = null; prevSay = false; inRound = 0; }
      const ctx = { idx, recent, p, shuffle, pick, rnd, round, history: [], skill: sk, easy, adult, check };
      const it = G.make(level, ctx); made++;
      assert.strictEqual(it.skill, sk, `item carries the requested skill (${level}/${sk})`);
      assert.ok(skills.some(s => s.id === it.skill), 'skill is declared for the level');
      assert.ok(it.key && typeof it.target === 'string' && it.caption, 'key, target, caption');
      assert.ok(typeof it.desc === 'string' && it.desc.length > 12 && !/she|her/i.test(it.desc) && !/undefined|NaN/.test(it.desc), `desc is a plain line for the parent report: "${it.desc}"`);
      if (check) assert.ok(!it.build && !it.say, 'a warm-up check gets plain picture questions only');
      if (it.say) { checkSay(level, sk, it, ctx); says++; sayMade++; assert.ok(!prevSay, 'never two read-aloud questions in a row'); assert.ok(!prevBuild, 'no read-aloud question straight after a build question'); }
      else if (it.build) { checkBuild(level, sk, it, ctx); builds++; inRound++; assert.ok(!prevBuild, 'never two build questions in a row'); assert.strictEqual(inRound, 1, 'one build question a round'); }
      else checkPlain(level, sk, it, ctx);
      if (!adult) assert.ok(!it.say, 'no say item without a grown-up');
      prevSay = !!it.say; prevBuild = !!it.build; round.item = it; recent.push(it.key); if (recent.length > 6) recent.shift();
    }
    const canBuild = !check && !!BD.Q[sk];
    if (canBuild) assert.ok(Math.abs(builds - N / total) <= 1, `one build question in every round (${level}/${sk}: ${builds} in ${N})`); else assert.strictEqual(builds, 0, `no build question for ${level}/${sk}${check ? ' in a check' : ''}`);
    if (adult && level !== 'B' && !check) assert.ok(says / N > (canBuild ? 0.12 : 0.2) && says / N < 0.42, `read-aloud is about one question in three (${level}/${sk}: ${(says / N).toFixed(2)})`);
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
st.maxHint = 1; for (let i = 0; i < 200; i++) assert.ok(!st.item.right(okCard).parts.some(x => READING.includes(x.k)), 'no "great reading" after Ollie read the sentence as a hint');
// read-aloud praise: reading praise unless Ollie read part of it first
const sayIt = (() => { for (let i = 0; i < 500; i++) { const it = G.make('K', { idx: 1, recent: [], p, shuffle, pick, rnd, round: {}, history: [], skill: 'k_has', easy: false, adult: true }); if (it.say) return it; } })();
assert.ok(sayIt, 'a read-aloud item was made');
st.maxHint = 0; for (let i = 0; i < 50; i++) assert.ok(READING.includes(sayIt.fb.right.parts[0].k));
st.maxHint = 2; for (let i = 0; i < 50; i++) assert.ok(!READING.includes(sayIt.fb.right.parts[0].k));
kit.stop();

// ---------- card piles: what the runs covered, what is blocked, every picture, favourites ----------
const list = k => [...(seen[k] || [])].sort().join();
assert.strictEqual(list('build-kind-b_who'), 'who'); assert.strictEqual(list('build-kind-b_where'), 'where'); assert.strictEqual(list('build-kind-k_where'), 'where');
assert.strictEqual(list('build-kind-comp'), 'where,who', '1st grade who / where skill asks both questions'); assert.strictEqual(list('build-kind-time'), 'when');
assert.strictEqual(list('build-act'), 'dance,jump,sing,sleep,spin', 'every action turns up');
assert.strictEqual(list('build-prep-B'), 'in,on'); assert.strictEqual(list('build-prep-K'), 'in,on'); assert.strictEqual(list('build-prep-1'), 'in,next,on,under'); assert.strictEqual(list('build-prep-2'), 'in,next,on,under');
// SS-008: what cannot be drawn is never offered, and is refused if it ever turns up in saved data
assert.ok(!BD.canDo('spin', 'in') && !BD.canDo('spin', 'under') && !BD.canDo('jump', 'under') && BD.canDo('jump', 'in') && BD.canDo('sleep', 'under') && BD.canDo('spin', 'on'));
assert.ok(!BD.drawable({ a: 'pig', act: 'spin', p: 'in', b: 'box', adj: '', tm: '' }) && !BD.drawable({ a: 'pig', act: 'jump', p: 'on', b: 'boat', adj: '', tm: '' }) && !BD.drawable({ a: 'bed', act: 'jump', p: 'on', b: 'box', adj: '', tm: '' }));
// every sentence that can be made at any level draws, moving and still, and every word of it has a clip or a listed new line
let scenes = 0;
['cat', 'dog', 'pig', 'hen', 'mouse', 'frog', 'duck', 'bear', 'fox', 'cow', 'goat', 'bug', 'bat'].forEach(a => BD.ACTS.forEach(act => ['on', 'in', 'under', 'next'].forEach(pp => ['box', 'bed', 'chair', 'car', 'boat', 'cup', 'tree', 'can', 'bus', 'van', 'log', 'net'].forEach(b => ['', 'big', 'little'].forEach(adj => ['', 'night', 'morning', 'rain'].forEach(tm => {
  const s = { a, act, p: pp, b, adj, tm }; if (!BD.drawable(s)) return;
  const pic = BD.scene(s, { flip: scenes % 2 === 0, live: scenes % 3 === 0 });
  if (pp === 'in') assert.ok(pic.includes('sc-back') && pic.includes('sc-front'), 'QA-1: anything an animal can be IN is drawn in two layers: ' + JSON.stringify(s));
  scenes++; drawn(pic, JSON.stringify(s)); keysOf(BD.built(s).parts, 'sentence ' + JSON.stringify(s));
}))))));
assert.ok(scenes > 10000, 'all the pictures were drawn (' + scenes + ')');
BD.ACTS.forEach(act => { const still = BD.scene({ a: 'pig', act, p: 'on', b: 'bed', adj: '', tm: '' }); assert.ok(still.includes('ss-fx-' + act) && !still.includes('ss-live'), `"${act}" has still marks, so it reads without movement`); });
assert.strictEqual(new Set(BD.ACTS.map(act => BD.scene({ a: 'pig', act, p: 'on', b: 'bed', adj: '', tm: '' }))).size, BD.ACTS.length, 'the still pictures of the actions all differ');
// QA-1: every animal IN every open thing, still and acting, every size: inside, never behind (both ways a picture is made)
{
  assert.deepStrictEqual(BD.OPEN.slice().sort(), ['box', 'can', 'cup', 'net'], 'the things an animal can be in all have an opening');
  let n = 0;
  ['cat', 'dog', 'pig', 'hen', 'mouse', 'frog', 'duck', 'bear', 'fox', 'cow', 'goat', 'bug', 'bat'].forEach(a => BD.OPEN.forEach(b => ['', 'big', 'little'].forEach(adj => {
    const I = BD.inside(a, b, adj === 'big' ? 1.3 : adj === 'little' ? 0.68 : 1), plain = BD.pic(a, 'in', b, false, { adj });
    assert.strictEqual(insideErr(plain, I), '', `${adj} ${a} in the ${b} (plain picture)`); n++;
    ['', 'sleep', 'jump', 'sing', 'dance'].forEach(act => { assert.strictEqual(insideErr(BD.scene({ a, act, p: 'in', b, adj, tm: '' }), I), '', `${adj} ${a} ${act} in the ${b}`); n++; });
    // controls that must fail: the old picture (animal first, the whole thing on top of it) and an animal that floats over the thing
    if (!adj) { assert.notStrictEqual(insideErr(plain.replace(/<span class="sc-i sc-back".*?<.span>/s, ''), I), '', 'control: no back layer is caught'); assert.notStrictEqual(insideErr(plain, Object.assign({}, I, { rim: I.rim + 30 })), '', 'control: floating is caught'); assert.notStrictEqual(insideErr(plain, Object.assign({}, I, { x1: I.x0 + 5 })), '', 'control: too wide is caught'); }
  })));
  assert.ok(n >= 13 * 4 * 3 * 6, 'every IN picture was checked (' + n + ')');
  assert.ok(!/sc-back|sc-front/.test(BD.pic('pig', 'on', 'box', false, {})) && !/sc-back|sc-front/.test(BD.scene({ a: 'pig', act: '', p: 'next', b: 'box', adj: '', tm: '' })), 'on and next to keep the one-piece drawing');
  // what an animal stands ON is closed (no open flaps, no dark opening), so ON the box never looks like IN the box
  [BD.pic('pig', 'on', 'box', false, {}), BD.scene({ a: 'pig', act: 'jump', p: 'on', b: 'box', adj: '', tm: '' })].forEach(on => assert.ok(on.includes('sc-shut') && !on.includes('M14 40L4 28') && !on.includes('#8a5a30'), 'ON the box: the box is shut'));
  assert.ok(!BD.pic('pig', 'in', 'box', false, {}).includes('sc-shut') && BD.pic('pig', 'in', 'box', false, {}).includes('#8a5a30'), 'IN the box: the box is open and dark inside');
  console.log('ss: ' + n + ' pictures of IN checked (QA-1)');
}
// SS-007 favourites: plain objects made of card words, newest first, never more than 12, saved on the device
{
  const h3 = require('./harness')(), k3 = h3.kit, B3 = k3.games.ss.__build, p3 = h3.S.addProfile({ nick: 'F', avatar: 'cat', level: 'B' }), g3 = () => k3.gp(p3, 'ss');
  const idOf = s => FIELDS.map(f => s[f] || '').join('|'), pool = [];
  ['cat', 'dog', 'pig', 'hen', 'fox'].forEach(a => ['jump', 'sing', 'sleep', 'dance'].forEach(act => ['box', 'bed', 'cup'].forEach(b => pool.push({ a, act, p: 'on', b, adj: '', tm: '' }))));
  assert.strictEqual(B3.favs(p3).length, 0); assert.strictEqual(B3.FAV_MAX, 12);
  pool.forEach((s, i) => {
    assert.strictEqual(B3.fav(p3, s), true);
    assert.ok(g3().favs.length <= 12, 'never more than 12 favourites'); assert.strictEqual(g3().favs.length, Math.min(i + 1, 12)); assert.strictEqual(idOf(g3().favs[0]), idOf(s), 'newest first');
  });
  const saved = JSON.parse(h3.store['lg.v1']).profiles.find(x => x.id === p3.id).games.ss.favs;
  assert.strictEqual(saved.length, 12, 'favourites are saved'); assert.strictEqual(idOf(saved[0]), idOf(pool[pool.length - 1]));
  assert.strictEqual(B3.fav(p3, pool[pool.length - 1]), false, 'the heart again takes it out'); assert.strictEqual(g3().favs.length, 11);
  B3.fav(p3, Object.assign({ note: 'typed text', nick: 'someone' }, pool[0]));
  g3().favs.forEach(f => { assert.strictEqual(Object.keys(f).sort().join(), 'a,act,adj,b,p,tm', 'only the card words are kept'); assert.ok(B3.drawable(f)); Object.values(f).forEach(v => assert.ok(typeof v === 'string' && v.length < 10)); });
  const n = g3().favs.length; assert.strictEqual(B3.fav(p3, { a: 'my cat Tom', act: 'jump', p: 'on', b: 'bed', adj: '', tm: '' }), false, 'free text is never stored'); assert.strictEqual(g3().favs.length, n);
  g3().favs = ['typed text', null, { a: '<img>', act: 'jump', p: 'on', b: 'bed' }, { a: 'pig', act: 'spin', p: 'in', b: 'box' }, pool[1]];
  assert.strictEqual(B3.favs(p3).length, 1, 'anything that is not a card sentence is ignored');
  const it = B3.make('B', { idx: 1, recent: [], p: p3, shuffle, pick, rnd, round: {}, history: [], skill: 'b_who', easy: false, adult: false }, 'b_who');
  assert.strictEqual((it.board().match(/data-act="ss-favplay"/g) || []).length, 1, 'saved sentences are shown on the pile screen');
}

// ---------- one build question played from start to end, three ways ----------
const boot = require('./harness'), settle = async () => { for (let i = 0; i < 300; i++) await null; }, tapOn = d => ({ dataset: d || {} });
/* answers the plain questions of the round (the way a tap on the right card ends them) until the build question comes */
async function playToBuild(hh, kk) {
  const K = kk.state; assert.ok(K && K.item && !K.item.build, 'the first question of a round is never a build question');
  for (let i = 0; i < 8 && kk.state === K && !K.item.build; i++) { kk.api.right(null, { caption: 'Yes!', parts: [] }); await hh.flush(); }
  assert.ok(kk.state === K && K.item.build, 'the round has a build question'); return K;
}
(async () => {
  /* A. Beginner, alone: choose from each pile, see and hear the sentence, save it, the question comes by itself, wrong then right */
  {
    const hA = boot(), kA = hA.kit, SA = hA.S, pA = SA.addProfile({ nick: 'E', avatar: 'cat', level: 'B' }), recsOf = () => SA.db.items.filter(i => i.p === pA.id);
    kA.start('ss', 'B'); await hA.flush();
    const K = await playToBuild(hA, kA), it = K.item, api = kA.api, P = it.pile, n0 = recsOf().length, stars0 = K.stars;
    assert.strictEqual(it.skill, 'b_who'); assert.strictEqual(it.kind, 'who');
    it.act('ss-go', tapOn(), api); assert.strictEqual(P.state().phase, 1, 'the check does nothing until a card is chosen from each pile');
    const want = { who: P.piles.who[1], act: P.piles.act[0], where: P.piles.where[2] };
    it.act('ss-pick', tapOn({ pile: 'who', id: P.piles.who[0] }), api); it.act('ss-pick', tapOn({ pile: 'who', id: want.who }), api);   // she changes her mind
    it.act('ss-pick', tapOn({ pile: 'who', id: 'dragon' }), api); it.act('ss-pick', tapOn({ pile: 'when', id: 'night' }), api);   // not cards on this screen: ignored
    it.act('ss-hear', tapOn({ pile: 'act', id: P.piles.act[2] }), api); it.act('ss-head', tapOn({ pile: 'where' }), api);   // speakers choose nothing
    assert.strictEqual(JSON.stringify(P.state().sel), JSON.stringify({ who: want.who }));
    assert.ok(!it.board().includes('ss-go ready')); assert.strictEqual(it.promptShort[0].k, 'new_ss_pick');
    it.act('ss-pick', tapOn({ pile: 'act', id: want.act }), api); it.act('ss-pick', tapOn({ pile: 'where', id: want.where }), api);
    assert.ok(it.board().includes('ss-go ready'), 'the check lights up'); assert.strictEqual(it.promptShort[0].k, 'spy_thencheck');
    assert.strictEqual((it.board().match(/class="ss-pc on"/g) || []).length, 3, 'her three cards are marked');
    it.act('ss-go', tapOn(), api);
    let s = P.state(); assert.strictEqual(s.phase, 2);
    const [wp, wb] = want.where.split(':'); assert.strictEqual(FIELDS.map(f => s.spec[f]).join('|'), [want.who, want.act, wp, wb, '', ''].join('|'), 'the sentence is made of her cards');
    const text = s.sentence.text, scr = it.board();
    assert.ok(scr.includes('ss-bigscene') && scr.includes('ss-live') && scr.includes('ss-a-' + want.act), 'the picture acts the sentence out');
    s.sentence.words.forEach(w => assert.ok(scr.toLowerCase().includes('>' + w.toLowerCase()), 'the sentence is shown: ' + w));
    assert.strictEqual((scr.match(/class="ss-w"/g) || []).length, s.sentence.parts.length, 'one word group to light up for each spoken part');
    assert.ok(scr.includes('data-act="ss-read"') && scr.includes('data-act="ss-fav"') && scr.includes('data-act="ss-next"') && !scr.includes('say-strip'));
    assert.strictEqual(ks(it.prompt), ks(s.sentence.parts), 'Ollie reads the sentence'); assert.strictEqual(it.caption, text); assert.strictEqual(it.cards.length, 0);
    await settle();
    it.act('ss-fav', tapOn(), api); assert.strictEqual(kA.games.ss.__build.favs(pA).length, 1, 'the heart saves the sentence'); assert.ok(it.board().includes('ss-heart on'));
    it.act('ss-fav', tapOn(), api); assert.strictEqual(kA.games.ss.__build.favs(pA).length, 0); it.act('ss-fav', tapOn(), api);
    assert.strictEqual(FIELDS.map(f => kA.gp(pA, 'ss').favs[0][f]).join('|'), FIELDS.map(f => s.spec[f]).join('|'));
    assert.strictEqual(P.state().phase, 2); assert.strictEqual(recsOf().length, n0, 'choosing, building and saving log nothing');
    await hA.flush();   // the wait after the reading is over
    s = P.state(); assert.strictEqual(s.phase, 3, 'the question comes by itself');
    assert.strictEqual(it.cls, 'ss n3'); assert.strictEqual(it.cards.length, 3); assert.strictEqual((it.board().match(/data-act="k-card"/g) || []).length, 3, 'the answers are kit cards');
    assert.ok(it.target.includes(text), 'her sentence stays on screen'); assert.strictEqual(it.caption, `Who is ${wp} the ${wb}?`); assert.ok(!it.caption.includes(want.who));
    assert.strictEqual(ks(it.prompt), ['ss_who', 'ss_' + wp, 'name_' + wb].join(' ')); assert.strictEqual(K.hint, 0);
    assert.ok(it.hint1 === undefined && it.hint2Drop === true && !it.hint2Replace && !it.hint3Replace, 'ladder: repeat, then a clue with one wrong picture gone, then the model');
    assert.strictEqual(ks(it.hint2), ks(s.sentence.parts), 'the clue is her sentence read again'); assert.strictEqual(it.answer, it.cards.find(c => c.ok).id);
    const bad = it.cards.find(c => !c.ok), good = it.cards.find(c => c.ok);
    it.tap('nothing', api); it.tap(bad.id, api);
    assert.strictEqual(K.lock, true, 'the pictures are locked while Ollie answers a wrong tap');
    await settle(); assert.strictEqual(K.lock, false); assert.strictEqual(K.hint, 1, 'a wrong tap starts the hint ladder');
    it.tap(good.id, api);
    const recs = recsOf().slice(n0);
    assert.strictEqual(recs.length, 2, 'two records: the wrong tap, then the right one');
    assert.ok(recs[0].ok === false && recs[0].a === 0 && SA.isMiss(recs[0]) && recs[0].pic === bad.id, 'the first record is one miss');
    assert.ok(recs[1].ok === true && recs[1].ft === false && recs[1].w === 1, 'the second is right, not first try');
    recs.forEach(r => { assert.strictEqual(r.s, 'ss:b_who'); assert.strictEqual(r.g, 'ss'); assert.strictEqual(r.l, 'B'); assert.strictEqual(r.q, it.key); });
    assert.strictEqual(K.stars, stars0, 'no star after a wrong tap');
    assert.strictEqual(it.desc, `Built "${text}" then: who was in it?`);
  }
  /* B. Kindergarten with a grown-up: spin, she is asked to read it aloud, the grown-up ticks, right on the first try */
  {
    const hB = boot(), kB = hB.kit, SB = hB.S, pB = SB.addProfile({ nick: 'G', avatar: 'dog', level: 'K' }), recsOf = () => SB.db.items.filter(i => i.p === pB.id);
    pB.settings.withAdult = true; pB.overrides = { 'ss:k_big': 'mastered', 'ss:k_has': 'mastered' };   // so the round practises on / in
    kB.start('ss', 'K'); await hB.flush();
    const K = await playToBuild(hB, kB), it = K.item, api = kB.api, P = it.pile, n0 = recsOf().length, stars0 = K.stars;
    assert.strictEqual(it.skill, 'k_where'); assert.strictEqual(P.askRead, true);
    assert.ok(it.board().includes('ss-lab'), 'from Kindergarten the pile cards also carry their word');
    it.act('ss-spin', tapOn(), api);
    let s = P.state(); ['who', 'act', 'where'].forEach(k => assert.ok(P.piles[k].includes(s.sel[k]), 'the spin picks a card from the ' + k + ' pile'));
    it.act('ss-go', tapOn(), api); s = P.state(); assert.strictEqual(s.phase, 2);
    const scr = it.board();
    assert.ok(scr.includes('say-strip') && scr.includes('data-act="ss-heard"') && scr.includes('data-act="ss-again"') && scr.includes('data-act="ss-read"') && !scr.includes('data-act="ss-next"'));
    assert.ok(!/\b(she|her)\b/i.test(scr.replace(/<svg[\s\S]*?<\/svg>/g, '')), 'the grown-up line has no she/her');
    assert.strictEqual(it.prompt[0].k, 'new_ss_aloud', 'she is asked to read it aloud'); assert.strictEqual(it.hint2Replace[0].k, 'ss_letme');
    await settle(); await hB.flush(); assert.strictEqual(P.state().phase, 2, 'with a grown-up the question waits for the tick');
    it.act('ss-again', tapOn(), api); await settle(); it.act('ss-read', tapOn(), api); await settle(); assert.strictEqual(P.state().phase, 2, 'Ollie reads it; nothing is scored');
    assert.strictEqual(recsOf().length, n0);
    it.act('ss-heard', tapOn(), api); assert.strictEqual(P.state().phase, 3);
    assert.strictEqual(it.caption, `Where is the ${s.spec.a}?`); assert.ok(!it.caption.includes(s.spec.b));
    it.tap(it.answer, api);
    const recs = recsOf().slice(n0); assert.strictEqual(recs.length, 1);
    assert.ok(recs[0].ok === true && recs[0].ft === true && recs[0].s === 'ss:k_where' && recs[0].l === 'K' && !recs[0].say, 'right on the first try');
    assert.strictEqual(K.stars, stars0 + 1, 'a first-try answer earns the star');
    assert.strictEqual(it.desc, `Built "${s.sentence.text}" then: which place?`);
  }
  /* C. 2nd grade: the two extra piles; the time question needs a When card; the lightbulb walks the ladder */
  {
    const hC = boot(), kC = hC.kit, SC = hC.S, pC = SC.addProfile({ nick: 'H', avatar: 'pig', level: 'B' }), recsOf = () => SC.db.items.filter(i => i.p === pC.id);
    kC.start('ss', '2'); await hC.flush();
    const K = await playToBuild(hC, kC), it = K.item, api = kC.api, P = it.pile, n0 = recsOf().length, stars0 = K.stars;
    assert.strictEqual(it.skill, 'time'); assert.strictEqual(it.kind, 'when'); assert.strictEqual(P.shown.join(), 'who,act,where,adj,when');
    ['who', 'act', 'where'].forEach(k => it.act('ss-pick', tapOn({ pile: k, id: P.piles[k][0] }), api));
    it.act('ss-go', tapOn(), api); assert.strictEqual(P.state().phase, 1, 'a question about the time word needs a When card');
    it.act('ss-pick', tapOn({ pile: 'adj', id: 'big' }), api); assert.strictEqual(P.state().sel.adj, 'big');
    it.act('ss-pick', tapOn({ pile: 'adj', id: 'big' }), api); assert.ok(!P.state().sel.adj, 'an extra card can be put back');
    it.act('ss-pick', tapOn({ pile: 'adj', id: 'little' }), api); it.act('ss-pick', tapOn({ pile: 'when', id: P.piles.when[0] }), api);
    it.act('ss-go', tapOn(), api);
    const s = P.state(); assert.strictEqual(s.phase, 2); assert.strictEqual(s.spec.adj, 'little'); assert.strictEqual(s.spec.tm, P.piles.when[0]);
    assert.ok(/^(At night|In the morning|On a rainy day) the little /.test(s.sentence.text), s.sentence.text);
    it.act('ss-next', tapOn(), api); assert.strictEqual(P.state().phase, 3); assert.strictEqual(it.prompt[0].k, 'ss_read');
    assert.strictEqual(new Set(it.cards.map(c => c.id.split('|').slice(0, 5).join('|'))).size, 1, 'the three pictures differ only in the time');
    api.nextHint(true); assert.strictEqual(K.hint, 1); await settle(); api.nextHint(true); assert.strictEqual(K.hint, 2); await settle(); api.nextHint(true); assert.strictEqual(K.hint, 3); assert.strictEqual(K.modelled, true);
    it.tap(it.answer, api);
    const recs = recsOf().slice(n0); assert.strictEqual(recs.length, 1); assert.ok(recs[0].ok && !recs[0].ft && recs[0].h === 3 && recs[0].s === 'ss:time', 'right after the model is practice, not first try');
    assert.strictEqual(K.stars, stars0, 'no star after a clue');
  }

  // every line in new-clips/ss.json is used, and the shared rule still holds: each level can be planned
  Object.keys(NEW).forEach(k => { assert.ok(/^new_ss_/.test(k)); assert.ok(usedNew.has(k), `new line ${k} is used`); });
  kit.LV.forEach(lv => { const pl = kit.planSkills(p, 'ss', G, lv, G.total(lv, p)); assert.strictEqual(pl.plan.length, G.total(lv, p), `ss ${lv} can be planned`); });
  console.log(`ss: ${made} items checked (${sayMade} read-aloud, ${buildMade} build questions with ${comboMade} sentences and their questions), ${scenes} pictures drawn, ${Object.keys(NEW).length} new line(s)`);
  console.log('ss checks passed');
})().catch(e => { console.error(e); process.exit(1); });
