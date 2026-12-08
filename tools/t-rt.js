/* Rhyme Time checks. Run: node tools/t-rt.js
   Generates at least 300 questions for every level, skill, easy/normal and adult/alone combination and checks the rules in
   kit-contract.md plus one assertion per fixed audit finding. */
const boot = require('./harness'); const assert = require('assert'); const fs = require('fs'), path = require('path');
const h = boot(), { LG, S, kit } = h;
const game = kit.games.rt, T = game._t, P = LG.audioPack;
const NEW = JSON.parse(fs.readFileSync(path.join(__dirname, 'new-clips', 'rt.json'), 'utf8'));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[rnd(a.length)];
const LV = ['B', 'K', '1', '2', '3'];
const p = S.addProfile({ nick: 'T', avatar: 'cat', level: 'B' });

/* keep what the game hands to sayItem, so the grown-up strip and the right/again lines can be checked too */
const realSay = kit.sayItem;
kit.sayItem = o => { const it = realSay(o); it._o = o; return it; };

const usedNew = new Set();
function checkParts(list, where) {
  assert.ok(Array.isArray(list), where + ': parts is a list');
  for (const x of list) {
    assert.ok(x && typeof x.k === 'string' && typeof x.t === 'string' && x.t.length, where + ': part has k and t ' + JSON.stringify(x));
    assert.ok(P[x.k] || x.k in NEW, `${where}: key ${x.k} is neither recorded nor in new-clips/rt.json`);
    if (x.k in NEW) { assert.strictEqual(x.t, NEW[x.k], where + ': words of ' + x.k + ' match the new-clips list'); usedNew.add(x.k); }
    assert.ok(!/^new_/.test(x.k) || x.k in NEW, where + ': new key listed ' + x.k);
  }
}
const SMALLWORDS = [...new Set(T.FAM_B.concat(T.FAM_K).flatMap(f => f.slice(1)))];
const WORD_RE = new RegExp('\\b(' + SMALLWORDS.join('|') + ')\\b');
const strip = s => String(s || '').replace(/<[^>]*>/g, ' ');
const famIn = (fams, w) => fams.find(f => f.slice(1).includes(w));

/* every check that can be made from one generated item */
function checkItem(it, lv, want, ctx) {
  const where = `rt ${lv} ${want} (${it.key})`, small = lv === 'B' || lv === 'K';
  assert.ok(kit.skillsOf(game, lv).some(s => s.id === it.skill), where + ': skill is declared for the level: ' + it.skill);
  assert.strictEqual(it.skill, want, where + ': item is for the requested skill');
  assert.strictEqual(game.check(it, lv), '', where + ': game self-check');
  assert.ok(ctx.adult || !it.say, where + ': no say item without a grown-up');
  const caps = [it.caption, it.hint1Caption, it.hint2Caption, it.hint3Caption];
  checkParts(it.prompt, where + ' prompt');
  for (const f of ['promptShort', 'hint1', 'hint2', 'hint2Replace', 'hint3', 'hint3Replace']) if (it[f] !== undefined) checkParts(it[f], where + ' ' + f);
  if (it.say) {
    const o = it._o;
    assert.strictEqual(want, T.PICK[lv], where + ': spoken answers are logged under the pick skill');
    assert.ok(ctx.idx > 0, where + ': never the first question');
    for (const f of ['clue', 'model', 'right', 'again']) { assert.ok(o[f] && typeof o[f].caption === 'string', where + ' has ' + f); checkParts(o[f].parts, where + ' ' + f); caps.push(o[f].caption); }
    assert.ok(/class="say-stim/.test(o.stim), where + ': stim is a say-stim');
    assert.ok(/^Grown-up: /.test(o.ask) && !/\b(she|her|he|him|his)\b/i.test(o.ask), where + ': the grown-up line names no she/her');
    assert.ok(o.model.parts.length >= 2 && o.model.parts.every(x => !/^rt_end_/.test(x.k)), where + ': the model is a real rhyming word');
    if (small) {
      const word = o.prompt[1].t, fam = famIn(lv === 'K' ? T.FAM_K : T.FAM_B, word), mate = o.model.parts[1].t;
      assert.ok(fam && fam.includes(mate) && mate !== word, where + ': model word rhymes with the target');
      assert.ok(o.clue.parts.some(x => x.k === 'rt_end_' + fam[0]), where + ': the clue is the rime');
      assert.ok(/made-up word counts/.test(o.ask) && /only starts the same does not/.test(o.ask), where + ': strip says silly rhymes count and same-start words do not');
      const eg = /\("(\w+)" is fine\)/.exec(o.ask); assert.ok(eg && eg[1].endsWith(fam[0]) && !SMALLWORDS.includes(eg[1]), where + ': made-up example ends with the rime');
      assert.ok(!WORD_RE.test(strip(o.stim)), where + ': no printed word in the stim');
    } else {
      assert.ok(/real word/.test(o.ask), where + ': from 1st grade a real word is asked for (RT-004)');
    }
  } else {
    const ids = it.cards.map(c => String(c.id));
    assert.strictEqual(new Set(ids).size, ids.length, where + ': card ids are unique');
    const ok = it.cards.filter(c => c.ok);
    assert.strictEqual(ok.length, it.type === 'chain' ? 3 : 1, where + ': number of right cards');
    assert.ok(it.cards.find(c => c.id === it.answer && c.ok), where + ': answer points at a right card');
    for (const c of it.cards) {
      if (c.hear) checkParts(c.hear, where + ' hear ' + c.id);
      const fb = c.ok ? it.right(c) : it.wrong(c); checkParts(fb.parts, where + ' feedback ' + c.id); caps.push(fb.caption);
    }
  }
  if (small) {
    for (const t of caps) if (t !== undefined) assert.ok(!WORD_RE.test(t), `${where}: Beginner/Kindergarten caption prints a word: "${t}"`);
    assert.ok(!WORD_RE.test(strip(it.target)), where + ': no printed word in the question button');
  }
}

/* ---------- 1. every level, every skill, normal/easy, alone/with a grown-up: at least 300 each ---------- */
const seen = {};
const fullK = Array.from({ length: 60 }, () => ({ g: 'rt', l: 'K', ok: true, ft: true }));
for (const lv of LV) for (const sk of kit.skillsOf(game, lv)) for (const easy of [false, true]) for (const adult of [false, true]) {
  const recent = []; let says = 0, lastSay = false;
  for (let n = 0; n < 320; n++) {
    const ctx = { idx: n % 6, recent, p, shuffle, pick, rnd, round: {}, history: lv === 'K' ? fullK : [], skill: sk.id, easy, adult };
    const it = game.make(lv, ctx); checkItem(it, lv, sk.id, ctx);
    if (it.say) { says++; assert.ok(!lastSay, `rt ${lv}: two say items in a row`); }
    lastSay = !!it.say;
    recent.push(it.key); if (recent.length > 6) recent.shift();
    const tag = lv + ':' + sk.id + ':' + easy; (seen[tag] = seen[tag] || []).push(it);
  }
  if (!adult) assert.strictEqual(says, 0);
  else if (sk.id === T.PICK[lv]) assert.ok(says / 320 > 0.2 && says / 320 < 0.42, `rt ${lv} ${sk.id}: about one in three is spoken with a grown-up (${says}/320)`);
  else assert.strictEqual(says, 0, `rt ${lv} ${sk.id}: only pick questions become spoken ones`);
}
for (const lv of LV) checkParts(game.how(lv), 'how ' + lv);
const tapped = tag => seen[tag].filter(it => !it.say);

/* ---------- 2. the fixed findings ---------- */
// Beginner pick: three pictures, two only when easing off
assert.ok(tapped('B:pick:false').every(it => it.type === 'pick' && it.cards.length === 3), 'Beginner pick shows three pictures');
assert.ok(tapped('B:pick:true').every(it => it.cards.length === 2), 'Beginner pick shows two pictures when easy');
assert.ok(tapped('B:yn:false').every(it => it.type === 'yn' && it.cards.length === 2));
// Kindergarten: three choices; one wrong choice starts like the target whenever such a word exists (not when easing off)
assert.ok(tapped('K:pick3:false').concat(tapped('K:pick3:true')).every(it => it.type === 'pick' && it.cards.length === 3), 'Kindergarten pick shows three');
assert.ok(tapped('K:odd:false').every(it => it.type === 'odd' && it.cards.length === 3));
let trap = 0;
for (const it of tapped('K:pick3:false')) {
  const word = it.prompt[1].t, fam = famIn(T.FAM_K, word), could = T.FAM_K.filter(f => f !== fam).flatMap(f => f.slice(1)).some(w => T.INIT[w] === T.INIT[word]);
  const has = it.cards.some(c => !c.ok && T.INIT[c.id] === T.INIT[word]); if (could) { assert.ok(has, 'same-first-sound distractor kept: ' + word); trap++; }
}
assert.ok(trap > 50);
// Kindergarten family order: -an -en -un first, one more family per K_STEP first-try answers, everything open in the end; easy rounds go back to the first three
assert.strictEqual(T.FAM_K.slice(0, 3).map(f => f[0]).join(), 'an,en,un', 'continuant endings come first');   // (arrays from the game live in another realm: compare as text)
assert.strictEqual(T.FAM_K.length, 11); assert.ok(T.FAM_K.length >= 10, 'RT-010: at least 10 CVC families');
const famIdx = it => T.FAM_K.findIndex(f => f[0] === it.key.split(':')[0]);
for (const sk of ['pick3', 'odd']) for (const n of [0, 2, 3, 7, 12, 24, 40]) {
  const hist = Array.from({ length: n }, () => ({ l: 'K', ok: true, ft: true })).concat(Array.from({ length: 30 }, () => ({ l: 'B', ok: true, ft: true })), Array.from({ length: 9 }, () => ({ l: 'K', ok: true, ft: false })));
  const open = Math.min(11, T.K_START + Math.floor(n / T.K_STEP)), got = new Set();
  for (let i = 0; i < 400; i++) { const it = game.make('K', { idx: 1, recent: [], p, shuffle, pick, rnd, round: {}, history: hist, skill: sk, easy: false, adult: false }); assert.ok(famIdx(it) < open, `K ${sk}: family ${it.key} asked before it is open (${n} first-try answers)`); got.add(famIdx(it)); }
  assert.strictEqual(got.size, open, `K ${sk}: all ${open} open families are used`);
  for (let i = 0; i < 100; i++) assert.ok(famIdx(game.make('K', { idx: 1, recent: [], p, shuffle, pick, rnd, round: {}, history: hist, skill: sk, easy: true, adult: false })) < 3, 'easy K round stays on the first three families');
}
// in the first Kindergarten rounds the wrong choices do not share the target's vowel or its ending (no pan/pen, no fan/sun)
for (let i = 0; i < 400; i++) {
  const it = game.make('K', { idx: 1, recent: [], p, shuffle, pick, rnd, round: {}, history: [], skill: 'pick3', easy: false, adult: false }), r = it.key;
  for (const c of it.cards.filter(c => !c.ok)) { const q = famIn(T.FAM_K, c.id)[0]; assert.ok(q[0] !== r[0] && q.slice(1) !== r.slice(1), `early K distractor too close: -${r} with ${c.id}`); }
}
// 1st grade "printed" (and the other family skills): the two wrong choices never come from one family
for (const [lv, sk, fams] of [['1', 'printed', T.FP], ['1', 'blends', T.FB], ['1', 'cvce', T.FC], ['2', 'teams', T.FT]]) for (const e of [false, true]) {
  for (const it of tapped(`${lv}:${sk}:${e}`)) { const w = it.cards.filter(c => !c.ok).map(c => famIn(fams, c.id)[0]); assert.strictEqual(w.length, 2); assert.notStrictEqual(w[0], w[1], `${sk}: wrong choices rhyme with each other in ${it.key}`); }
}
{ let n = 0; for (let i = 0; i < 4000; i++) { const it = game.make('1', { idx: 1, recent: [], p, shuffle, pick, rnd, round: {}, history: [], skill: 'printed', easy: false, adult: false }); const w = it.cards.filter(c => !c.ok).map(c => famIn(T.FP, c.id)[0]); if (w[0] === w[1]) n++; } assert.strictEqual(n, 0, 'printed: 0 of 4,000 with both wrong choices from one family (was 11%)'); }
// chain, multi, spellings: wrong choices come from different rhyme groups too
for (const it of tapped('1:chain:false')) { const all = T.FP.concat(T.FB, T.FC), w = it.cards.filter(c => !c.ok).map(c => famIn(all, c.id)[0]); assert.strictEqual(new Set(w).size, 3, 'chain: wrong words from three families'); }
for (const it of tapped('3:multi:false')) { const w = it.cards.filter(c => !c.ok).map(c => T.ML.findIndex(g => g.includes(c.id))); assert.notStrictEqual(w[0], w[1], 'multi: wrong words rhyme with each other'); }
for (const [tag, groups] of [['2:spellings:false', T.SP2], ['3:spelling:false', T.SP3]]) for (const it of tapped(tag)) {
  const w = it.cards.filter(c => !c.ok).map(c => groups.findIndex(g => g[0].includes(c.id))); assert.ok(w[0] === -1 || w[1] === -1 || w[0] !== w[1], tag + ': wrong words rhyme with each other in ' + it.key);
}
// content: the two odd poems
const allPoems = T.CP[2].concat(T.CP[3]);
assert.ok(!allPoems.some(x => x.slice(3).includes('thing')), 'c7: "flap its thing" is gone');
assert.ok(!allPoems.some(x => x.slice(3).includes('wagging')), 'd2: the sensible non-rhyme "wagging" is gone');
for (const x of allPoems) { assert.strictEqual(new Set(x.slice(3)).size, 3); assert.ok(P['rt_cp_' + x[0]], 'poem clip ' + x[0]); }
for (const it of tapped('2:couplet:false').concat(tapped('3:poem:false'))) assert.ok(!it.cards.some(c => c.id === 'thing' || c.id === 'wagging'));
// hint ladder (RT-017): step 2 says the rime and may drop a choice, and never names or marks the answer; step 3 says the rhyming word
for (const tag of ['B:pick:false', 'B:pick:true', 'K:pick3:false']) for (const it of tapped(tag)) {
  assert.ok(it.hint2Replace.some(x => x.k === 'rt_end_' + it.key), tag + ': step 2 says the rime'); assert.strictEqual(it.hint2Drop, true);
  assert.ok(!it.hint2Replace.some(x => x.t === it.answer), tag + ': step 2 does not say the answer');
  assert.strictEqual(it.hint3.map(x => x.t).join(), it.answer, tag + ': step 3 says the rhyming word');
  assert.strictEqual(it.hintEl, undefined);
}
for (const it of tapped('K:odd:false')) { assert.ok(it.hint2Replace.some(x => /^rt_end_/.test(x.k)) && !it.hint2Replace.some(x => x.t === it.answer), 'odd: step 2 is the rime, not the answer'); assert.ok(!it.hint2Drop); }
for (const it of tapped('B:yn:false')) { assert.strictEqual(it.hint2Replace.filter(x => /^rt_end_/.test(x.k)).length, 2, 'thumbs: step 2 says both endings'); assert.ok(!it.hint2Drop, 'thumbs: nothing to drop'); }

/* ---------- 3. the round plan: thumbs stay a minority at Beginner; spoken questions with a grown-up ---------- */
function planRound(lv, who, adult, redo) {
  const sp = kit.planSkills(who, 'rt', game, lv, 6), K = { id: 'rt', game, level: lv, total: 6, skillPlan: sp.plan, easy: sp.easy, focus: sp.focus, prev: sp.prev, adult, recent: [] };
  if (redo) K.skillPlan[0] = redo;
  game.round(K, who); return K;
}
/* play a planned round the way kit.next() asks for questions */
function playRound(lv, K, who) {
  const out = [];
  for (let idx = 0; idx < K.total; idx++) {
    const want = K.skillPlan[idx], ctx = { idx, recent: K.recent, p: who, shuffle, pick, rnd, round: K, history: [], skill: want, easy: false, adult: K.adult };
    let it = game.make(lv, ctx); for (let t = 0; want && it.skill && it.skill !== want && t < 30; t++) it = game.make(lv, ctx);
    checkItem(it, lv, want, ctx); out.push(it); K.recent.push(it.key); if (K.recent.length > 6) K.recent.shift();
  }
  return out;
}
const fresh = S.addProfile({ nick: 'F', avatar: 'dog', level: 'B' });                                   // has never seen the demo
const midB = S.addProfile({ nick: 'M', avatar: 'dog', level: 'B' }); midB.kitDemo = { rt: true }; midB.overrides = { 'rt:pick': 'mastered' };   // thumbs is the skill in focus
const doneB = S.addProfile({ nick: 'D', avatar: 'dog', level: 'B' }); doneB.kitDemo = { rt: true }; doneB.overrides = { 'rt:pick': 'mastered', 'rt:yn': 'mastered' };
for (const who of [fresh, midB, doneB]) for (const adult of [false, true]) for (const redo of [null, 'yn']) for (let r = 0; r < 300; r++) {
  const K = planRound('B', who, adult, redo), plan = K.skillPlan, yn = plan.filter(s => s === 'yn').length;
  assert.ok(plan.every(s => s === 'pick' || s === 'yn') && plan.length === 6);
  assert.ok(yn >= 1 && yn <= 2, `Beginner: thumbs questions are at most one in three (got ${yn} of 6)`);
  if (who === fresh) assert.strictEqual(plan[0], 'pick', "a player's first question is a pick (Ollie's demo)");
  if (who !== fresh && redo) assert.strictEqual(plan[0], 'yn', 'a thumbs question owed from last round stays first');
  if (!adult) assert.strictEqual(K.rtSay.length, 0);
  const its = playRound('B', K, who), says = its.filter(it => it.say).length;
  assert.ok(its.filter(it => it.type === 'yn').length <= 2, 'Beginner: at most two thumbs questions in a round of six');
  assert.strictEqual(says, adult ? 2 : 0, 'Beginner: two spoken questions in six with a grown-up, none without');
  assert.ok(!its[0].say, 'never the first question'); its.forEach((it, i) => assert.ok(!(it.say && i && its[i - 1].say), 'never two spoken questions in a row'));
}
for (const lv of ['K', '1', '2', '3']) for (const who of [fresh, doneB]) for (const adult of [false, true]) for (let r = 0; r < 200; r++) {
  const K = planRound(lv, who, adult), its = playRound(lv, K, who), says = its.filter(it => it.say).length;
  assert.strictEqual(says, adult ? 2 : 0, `${lv}: two spoken questions in six with a grown-up, none without (got ${says})`);
  assert.ok(!its[0].say); its.forEach((it, i) => assert.ok(!(it.say && i && its[i - 1].say), 'never two spoken questions in a row'));
  if (who === fresh && lv === 'K') assert.strictEqual(K.skillPlan[0], 'pick3');
}
// a question the kit puts back (FB-009) into a slot planned for speaking is asked as that skill, not swallowed by a say item
{ const K = planRound('K', doneB, true); K.skillPlan[K.rtSay[0]] = 'odd'; const its = playRound('K', K, doneB); assert.strictEqual(its[K.rtSay[0]].type, 'odd'); }
// no skill asked for (outside a planned round): first question is a pick, thumbs stay under one in three
{ let yn = 0, n = 0; for (let i = 0; i < 6000; i++) { const it = game.make('B', { idx: i % 6, recent: [], p, shuffle, pick, rnd, round: {}, history: [], skill: null, easy: false, adult: false }); if (i % 6 === 0) assert.strictEqual(it.type, 'pick'); n++; if (it.type === 'yn') yn++; assert.ok(it.skill === 'pick' || it.skill === 'yn'); } assert.ok(yn / n < 0.34, 'thumbs share ' + yn / n); }

/* ---------- 4. the kit really calls round() and both early levels can be planned ---------- */
for (const lv of ['B', 'K']) { const sp = kit.planSkills(fresh, 'rt', game, lv, 6); assert.strictEqual(sp.plan.length, 6, lv + ' has a skill plan'); assert.strictEqual(sp.focus, T.PICK[lv]); }
S.setCurrent ? S.setCurrent(fresh.id) : (S.db.current = fresh.id);
fresh.settings.withAdult = true; kit.start('rt', 'B');
assert.ok(kit.state && kit.state.id === 'rt' && Array.isArray(kit.state.rtSay) && kit.state.rtSay.length === 2, 'kit.start runs the round plan');
assert.strictEqual(kit.state.item.skill, 'pick'); assert.ok(!kit.state.item.say && kit.state.item.cards.length === 3);
assert.strictEqual(kit.state.skillPlan.filter(s => s === 'yn').length <= 2, true);
kit.stop();

/* ---------- 5. rhyme chain: one scored record for the whole chain, a star for each word ---------- */
{
  const it = game.make('1', { idx: 1, recent: [], p, shuffle, pick, rnd, round: {}, history: [], skill: 'chain', easy: false, adult: false });
  const n = { log: 0, right: 0, wrong: 0, star: 0 }, mk = () => ({ classList: { add() {}, contains: () => false } });
  const api = { K: { item: it }, el: mk, log: () => n.log++, right: () => n.right++, wrong: () => n.wrong++, addStar: () => n.star++, say: () => Promise.resolve(true), armIdle() {}, defaultTap() { throw new Error('chain uses its own tap'); } };
  const good = it.cards.filter(c => c.ok).map(c => c.id), bad = it.cards.find(c => !c.ok).id;
  game.tap(good[0], api); game.tap(good[0], api); game.tap(bad, api); game.tap(good[1], api); game.tap(good[2], api);
  assert.deepStrictEqual(n, { log: 0, right: 1, wrong: 1, star: 2 }, 'chain: finds on the way are not logged as separate first-try answers');
}

assert.deepStrictEqual([...usedNew].sort(), Object.keys(NEW).sort(), 'every line in new-clips/rt.json is used');
const count = Object.values(seen).reduce((s, a) => s + a.length, 0);
console.log(`rt: ${count} generated questions checked over ${Object.keys(seen).length / 2} level/skill pairs (normal and easy, alone and with a grown-up)`);
console.log(`rt: new spoken lines: ${Object.keys(NEW).length}`);
console.log('rt checks passed');
